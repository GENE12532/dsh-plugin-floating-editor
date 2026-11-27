/**
 * Host half of `@local/dsh-file-editor`.
 *
 * Serves one loopback-only JSON route family that browses, reads and writes
 * text files inside the workspaces the profile has registered. The browser
 * half (`client.js`) renders the sidebar panel and calls these routes
 * document-relatively, so the same code works under a sub-path deployment.
 *
 * Policy: a request may only touch a path that resolves inside a registered
 * workspace root. The spelled path is checked first, then the real path of the
 * nearest existing ancestor, so a symlink or junction cannot lead the actual
 * I/O outside the fence.
 *
 * @module @local/dsh-file-editor
 */

import { promises as fs } from 'node:fs'
import path from 'node:path'
import {
  addNote,
  buildAnnotationsTool,
  deleteNote,
  failureOf,
  listAll,
  listForFile,
  reanchorFile,
  updateNote,
} from './annotations.js'

export const name = 'dsh-file-editor'

/** The route family needs the browser HTTP carrier; without it the row stays idle. */
export const inject = ['webServer']

/** Route prefix the Client half calls. */
const API_PREFIX = '/api/dsh-file-editor'

/** Largest file the panel will open into its textarea. */
const MAX_READ_BYTES = 2 * 1024 * 1024

/** Largest payload one save may push back. */
const MAX_WRITE_BYTES = 8 * 1024 * 1024

/** One directory listing stops here so a huge folder cannot stall the page. */
const MAX_DIR_ENTRIES = 2000

const SEP = path.sep
const IS_WINDOWS = process.platform === 'win32'

/**
 * Write one JSON response.
 * @param {import('node:http').ServerResponse} res - the response to finish.
 * @param {number} status - HTTP status code.
 * @param {unknown} body - JSON-serializable payload.
 */
function sendJson(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'referrer-policy': 'no-referrer',
  })
  res.end(JSON.stringify(body))
}

/**
 * Answer a failed request with a stable code the Client half localizes.
 * @param {import('node:http').ServerResponse} res - the response to finish.
 * @param {number} status - HTTP status code.
 * @param {string} code - machine-readable failure class.
 * @param {string} [detail] - short technical detail (never user copy).
 */
function sendFailure(res, status, code, detail) {
  sendJson(res, status, detail === undefined ? { ok: false, code } : { ok: false, code, detail })
}

/**
 * HTTP status for one failure class.
 * @param {string} code - failure class.
 * @returns {number} the status to answer with.
 */
function statusOf(code) {
  switch (code) {
    case 'missing-path':
    case 'bad-body':
    case 'missing-id':
    case 'missing-quote':
    case 'quote-not-found':
    case 'quote-too-long':
    case 'empty-note':
    case 'not-a-directory':
    case 'not-a-file':
      return 400
    case 'forbidden':
      return 403
    case 'not-found':
      return 404
    case 'method':
      return 405
    case 'too-large':
      return 413
    case 'binary':
      return 415
    default:
      return 500
  }
}

/**
 * Shorten a thrown value for a log-free diagnostic detail.
 * @param {unknown} error - the caught value.
 * @returns {string} at most 200 characters.
 */
function shortMessage(error) {
  if (error instanceof Error) return error.message.slice(0, 200)
  return String(error).slice(0, 200)
}

/**
 * Whether a socket address names the loopback range (127/8, ::1, IPv4-mapped).
 * @param {string | undefined} address - `socket.remoteAddress`.
 * @returns {boolean} true for a loopback peer.
 */
function isLoopbackAddress(address) {
  if (typeof address !== 'string') return false
  let normalized = address.toLowerCase()
  if (normalized === '::1') return true
  if (normalized.startsWith('::ffff:')) normalized = normalized.slice('::ffff:'.length)
  const parts = normalized.split('.')
  return parts.length === 4
    && parts[0] === '127'
    && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
}

/**
 * Request-level trust fence: a loopback socket address, a loopback `Host`
 * header, no forwarding header, and same-origin browser markers. The route
 * family writes files on disk, so a tunnel, a LAN client, or a cross-site page
 * never reaches it.
 * @param {import('node:http').IncomingMessage} req - the incoming request.
 * @returns {boolean} true when the request came from this machine's own page.
 */
function isLoopbackRequest(req) {
  if (!isLoopbackAddress(req.socket === undefined ? undefined : req.socket.remoteAddress)) return false
  if (req.headers['cf-connecting-ip'] !== undefined || req.headers['x-forwarded-for'] !== undefined) return false
  const host = req.headers.host
  if (typeof host !== 'string') return false
  let hostUrl
  try {
    hostUrl = new URL('http://' + host)
  } catch {
    return false
  }
  const hostname = hostUrl.hostname
  if (hostname !== 'localhost' && hostname !== '[::1]' && !isLoopbackAddress(hostname)) return false
  if (req.headers['sec-fetch-site'] === 'cross-site') return false
  const origin = req.headers.origin
  if (origin === undefined) return true
  try {
    return new URL(origin).host === hostUrl.host
  } catch {
    return false
  }
}

/**
 * Case-insensitive on Windows path containment.
 * @param {string} child - candidate path.
 * @param {string} parent - the containing directory.
 * @returns {boolean} true when `child` is `parent` or sits below it.
 */
function within(child, parent) {
  const normalize = IS_WINDOWS ? (value) => value.toLowerCase() : (value) => value
  const left = normalize(child)
  const right = normalize(parent)
  if (left === right) return true
  const prefix = right.endsWith(SEP) ? right : right + SEP
  return left.startsWith(prefix)
}

/**
 * Read one request body as JSON, bounded.
 * @param {import('node:http').IncomingMessage} req - the request.
 * @param {number} maxBytes - hard cap.
 * @returns {Promise<unknown | undefined>} the parsed body, or undefined when
 *   it was absent, over the cap, or not JSON.
 */
async function readJsonBody(req, maxBytes) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > maxBytes) {
      req.destroy()
      return undefined
    }
    chunks.push(chunk)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return undefined
  }
}

/**
 * The workspaces this profile has registered, plus their canonical paths.
 *
 * Read per request from the live registry so a workspace created while the
 * page is open is immediately editable, and a workspace absent from the
 * composition simply yields no root instead of blocking activation.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @returns {Promise<Array<{ id: string, title: string, path: string, real: string }>>} roots.
 */
async function allowedRoots(ctx) {
  const registry = ctx.get('workspaceRegistry')
  const roots = []
  if (registry !== undefined && registry !== null && typeof registry.list === 'function') {
    let listed = []
    try {
      listed = registry.list()
    } catch {
      listed = []
    }
    for (const workspace of Array.isArray(listed) ? listed : []) {
      if (workspace === null || typeof workspace !== 'object') continue
      const root = typeof workspace.path === 'string' ? workspace.path : ''
      if (root === '') continue
      const title = typeof workspace.title === 'string' && workspace.title !== '' ? workspace.title : path.basename(root)
      roots.push({ id: typeof workspace.id === 'string' ? workspace.id : root, title, path: path.resolve(root) })
    }
  }
  return await Promise.all(roots.map(async (root) => {
    let real = root.path
    try {
      real = await fs.realpath(root.path)
    } catch {
      // A workspace whose directory vanished keeps its spelled path; I/O below
      // then answers not-found instead of silently widening the fence.
    }
    return { ...root, real }
  }))
}

/**
 * Resolve a requested path, proving it stays inside one root.
 * @param {unknown} rawPath - the client-supplied path.
 * @param {Array<{ path: string, real: string }>} roots - allowed roots.
 * @returns {Promise<{ path: string } | { error: string }>} the resolved path
 *   or the failure class.
 */
async function resolveInside(rawPath, roots) {
  if (typeof rawPath !== 'string' || rawPath.trim() === '' || rawPath.includes('\u0000')) {
    return { error: 'missing-path' }
  }
  if (roots.length === 0) return { error: 'forbidden' }
  const resolved = path.resolve(rawPath)
  const spelledInside = roots.some((root) => within(resolved, root.path) || within(resolved, root.real))
  if (!spelledInside) return { error: 'forbidden' }
  let probe = resolved
  for (;;) {
    try {
      const actual = await fs.realpath(probe)
      const realInside = roots.some((root) => within(actual, root.real) || within(actual, root.path))
      return realInside ? { path: resolved } : { error: 'forbidden' }
    } catch (error) {
      if (error === null || typeof error !== 'object' || error.code !== 'ENOENT') return { error: 'not-found' }
      const parent = path.dirname(probe)
      if (parent === probe) return { error: 'forbidden' }
      probe = parent
    }
  }
}

/**
 * Root a path belongs to, when it belongs to one.
 * @param {string} target - absolute path.
 * @param {Array<{ path: string, real: string }>} roots - allowed roots.
 * @returns {{ path: string, real: string } | undefined} the owning root.
 */
function owningRoot(target, roots) {
  return roots.find((root) => within(target, root.path) || within(target, root.real))
}

/**
 * `GET /roots`: the workspace folders this panel may edit.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @param {import('node:http').ServerResponse} res - the response.
 */
async function handleRoots(ctx, res) {
  const roots = await allowedRoots(ctx)
  sendJson(res, 200, {
    ok: true,
    roots: roots.map((root) => ({ id: root.id, title: root.title, path: root.path })),
  })
}

/**
 * `GET /list?path=`: one directory listing, folders first.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @param {import('node:http').IncomingMessage} req - the request.
 * @param {import('node:http').ServerResponse} res - the response.
 * @param {URL} url - the parsed request URL.
 */
async function handleList(ctx, req, res, url) {
  if (req.method !== 'GET') return sendFailure(res, 405, 'method')
  const roots = await allowedRoots(ctx)
  const target = await resolveInside(url.searchParams.get('path'), roots)
  if (target.error !== undefined) return sendFailure(res, statusOf(target.error), target.error)
  let dirents
  try {
    dirents = await fs.readdir(target.path, { withFileTypes: true })
  } catch (error) {
    const code = error !== null && typeof error === 'object' ? error.code : undefined
    if (code === 'ENOENT') return sendFailure(res, 404, 'not-found')
    if (code === 'ENOTDIR') return sendFailure(res, 400, 'not-a-directory')
    return sendFailure(res, 500, 'io', shortMessage(error))
  }
  const entries = dirents.map((dirent) => ({
    name: dirent.name,
    path: path.join(target.path, dirent.name),
    dir: dirent.isDirectory(),
  }))
  entries.sort((left, right) => {
    if (left.dir !== right.dir) return left.dir ? -1 : 1
    return left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: 'base' })
  })
  const truncated = entries.length > MAX_DIR_ENTRIES
  const root = owningRoot(target.path, roots)
  const atRoot = root !== undefined && (target.path === root.path || target.path === root.real)
  sendJson(res, 200, {
    ok: true,
    path: target.path,
    parent: atRoot ? null : path.dirname(target.path),
    entries: entries.slice(0, MAX_DIR_ENTRIES),
    truncated,
  })
}

/**
 * `GET /read?path=`: one text file's content.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @param {import('node:http').IncomingMessage} req - the request.
 * @param {import('node:http').ServerResponse} res - the response.
 * @param {URL} url - the parsed request URL.
 */
async function handleRead(ctx, req, res, url) {
  if (req.method !== 'GET') return sendFailure(res, 405, 'method')
  const roots = await allowedRoots(ctx)
  const target = await resolveInside(url.searchParams.get('path'), roots)
  if (target.error !== undefined) return sendFailure(res, statusOf(target.error), target.error)
  let stat
  try {
    stat = await fs.stat(target.path)
  } catch (error) {
    const code = error !== null && typeof error === 'object' ? error.code : undefined
    if (code === 'ENOENT') return sendFailure(res, 404, 'not-found')
    return sendFailure(res, 500, 'io', shortMessage(error))
  }
  if (!stat.isFile()) return sendFailure(res, 400, 'not-a-file')
  if (stat.size > MAX_READ_BYTES) return sendFailure(res, 413, 'too-large', String(stat.size))
  let buffer
  try {
    buffer = await fs.readFile(target.path)
  } catch (error) {
    return sendFailure(res, 500, 'io', shortMessage(error))
  }
  if (buffer.subarray(0, 8192).includes(0)) return sendFailure(res, 415, 'binary')
  const content = buffer.toString('utf8')
  sendJson(res, 200, {
    ok: true,
    path: target.path,
    content,
    size: buffer.length,
    mtimeMs: stat.mtimeMs,
    eol: content.includes('\r\n') ? 'crlf' : 'lf',
  })
}

/**
 * `POST /write`: replace one text file's content, creating it when absent.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @param {import('node:http').IncomingMessage} req - the request.
 * @param {import('node:http').ServerResponse} res - the response.
 */
async function handleWrite(ctx, req, res) {
  if (req.method !== 'POST') return sendFailure(res, 405, 'method')
  if (req.headers['content-type'] === undefined || !String(req.headers['content-type']).includes('application/json')) {
    return sendFailure(res, 400, 'bad-body')
  }
  const roots = await allowedRoots(ctx)
  const body = await readJsonBody(req, MAX_WRITE_BYTES + 64 * 1024)
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return sendFailure(res, 400, 'bad-body')
  const content = body.content
  if (typeof content !== 'string') return sendFailure(res, 400, 'bad-body')
  const bytes = Buffer.byteLength(content, 'utf8')
  if (bytes > MAX_WRITE_BYTES) return sendFailure(res, 413, 'too-large', String(bytes))
  const target = await resolveInside(body.path, roots)
  if (target.error !== undefined) return sendFailure(res, statusOf(target.error), target.error)
  try {
    await fs.mkdir(path.dirname(target.path), { recursive: true })
    await fs.writeFile(target.path, content, 'utf8')
  } catch (error) {
    return sendFailure(res, 500, 'io', shortMessage(error))
  }
  let stat
  try {
    stat = await fs.stat(target.path)
  } catch {
    stat = undefined
  }
  // Keep this file's highlights and annotations placed on the text the user
  // just wrote, so the agent's next read does not report avoidable `moved`.
  try {
    await reanchorFile(target.path)
  } catch {
    // Anchoring is derived state; a failure here must not fail the save.
  }
  sendJson(res, 200, {
    ok: true,
    path: target.path,
    size: stat === undefined ? bytes : stat.size,
    mtimeMs: stat === undefined ? Date.now() : stat.mtimeMs,
  })
}

/**
 * `/notes`: read, create, update or delete the highlights and annotations of
 * one workspace text file. The panel and the `file_annotations` tool share this
 * store, so the person and the agent see the same passages.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @param {import('node:http').IncomingMessage} req - the request.
 * @param {import('node:http').ServerResponse} res - the response.
 * @param {URL} url - the parsed request URL.
 */
async function handleNotes(ctx, req, res, url) {
  const roots = await allowedRoots(ctx)
  if (req.method === 'GET' || req.method === 'DELETE') {
    const target = await resolveInside(url.searchParams.get('path'), roots)
    if (target.error !== undefined) return sendFailure(res, statusOf(target.error), target.error)
    if (req.method === 'GET') {
      const data = await listForFile(target.path)
      return sendJson(res, 200, { ok: true, ...data })
    }
    const id = url.searchParams.get('id') ?? ''
    if (id === '') return sendFailure(res, statusOf('missing-id'), 'missing-id')
    const removed = await deleteNote(target.path, id)
    return sendJson(res, 200, { ok: true, removed })
  }
  if (req.method !== 'POST') return sendFailure(res, 405, 'method')
  if (req.headers['content-type'] === undefined || !String(req.headers['content-type']).includes('application/json')) {
    return sendFailure(res, 400, 'bad-body')
  }
  const body = await readJsonBody(req, 128 * 1024)
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return sendFailure(res, 400, 'bad-body')
  const target = await resolveInside(body.path, roots)
  if (target.error !== undefined) return sendFailure(res, statusOf(target.error), target.error)
  try {
    if (typeof body.id === 'string' && body.id !== '') {
      const item = await updateNote(target.path, body.id, body)
      if (item === undefined) return sendFailure(res, 404, 'not-found')
      return sendJson(res, 200, { ok: true, item })
    }
    const item = await addNote(target.path, body, { author: 'user' })
    return sendJson(res, 200, { ok: true, item })
  } catch (error) {
    const failure = failureOf(error)
    return sendFailure(res, statusOf(failure.code), failure.code, failure.message)
  }
}

/**
 * Dispatch one request in the route family.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 * @param {import('node:http').IncomingMessage} req - the request.
 * @param {import('node:http').ServerResponse} res - the response.
 */
async function handleRequest(ctx, req, res) {
  if (!isLoopbackRequest(req)) {
    sendFailure(res, 403, 'forbidden')
    return
  }
  const url = new URL(req.url === undefined ? '/' : req.url, 'http://localhost')
  const route = url.pathname.slice(API_PREFIX.length)
  switch (route) {
    case '/version':
      // The Client probes this once to learn which offsets this Host speaks.
      // 0.1.0 has no such route, so a refreshed page can detect a Host that
      // still runs old code and ask for a restart instead of failing later.
      if (req.method !== 'GET') return sendFailure(res, 405, 'method')
      return sendJson(res, 200, { ok: true, api: 2, coordinates: 'lf' })
    case '/roots':
      if (req.method !== 'GET') return sendFailure(res, 405, 'method')
      return await handleRoots(ctx, res)
    case '/list':
      return await handleList(ctx, req, res, url)
    case '/read':
      return await handleRead(ctx, req, res, url)
    case '/write':
      return await handleWrite(ctx, req, res)
    case '/notes':
      return await handleNotes(ctx, req, res, url)
    case '/notes/all': {
      // Every annotation across the workspace, for the composer-side list.
      if (req.method !== 'GET') return sendFailure(res, 405, 'method')
      try {
        const files = await listAll({})
        const total = files.reduce((sum, file) => sum + file.items.length, 0)
        return sendJson(res, 200, { ok: true, total, files })
      } catch (error) {
        const failure = failureOf(error)
        return sendFailure(res, 500, failure.code, failure.message)
      }
    }
    default:
      return sendFailure(res, 404, 'not-found')
  }
}

/**
 * Mount the route family; the effect removes it on unload.
 * @param {import('@deepseek-ai/cordis').Context} ctx - plugin context.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    handler: (req, res) => {
      handleRequest(ctx, req, res).catch((error) => {
        try {
          sendFailure(res, 500, 'io', shortMessage(error))
        } catch {
          // The socket is already gone; nothing left to answer.
        }
      })
    },
  }), 'dsh-file-editor: routes')

  // The model-facing reader for the passages a person marked. `ctx.inject`
  // keeps the tool optional: a composition without the tools service still
  // serves the editor panel, it just cannot expose annotations to an agent.
  if (typeof ctx.inject === 'function') {
    ctx.effect(() => {
      const fiber = ctx.inject(['tools'], (toolCtx) => {
        toolCtx.effect(() => toolCtx.tools.register(buildAnnotationsTool()), 'dsh-file-editor: file_annotations tool')
      })
      return () => {
        try {
          if (fiber !== undefined && fiber !== null && typeof fiber.dispose === 'function') fiber.dispose()
        } catch {
          // The owning fiber is already gone with the plugin.
        }
      }
    }, 'dsh-file-editor: annotations tool')
  }
}
