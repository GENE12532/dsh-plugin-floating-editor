/**
 * Annotation store for the file editor.
 *
 * A highlight or annotation is a passage of a workspace text file plus the
 * person's (or the agent's) note about it. Notes live outside the repository,
 * in `<DSH_HOME>/file-editor/annotations.json`, keyed by the file's resolved
 * path, so annotating a project never writes into it.
 *
 * Every read re-anchors a note against the CURRENT file text: the recorded
 * offsets are believed only while `text.slice(start, end)` still equals the
 * quote, otherwise the quote is located again (near the old position, matching
 * the recorded surrounding context when the quote repeats) and reported as
 * `moved`; a quote that no longer occurs reports `lost` instead of silently
 * pointing at the wrong passage.
 *
 * Offsets are TEXTAREA OFFSETS: a browser normalizes CRLF (and lone CR) to LF
 * in a textarea's value, so the editor buffer — and therefore every offset the
 * Client reports — is LF. The store normalizes every text it reads and every
 * quote it receives (including records written by older versions, whose quotes
 * still carry `\r\n`) to that same coordinate system; a CRLF file rewritten by
 * the editor keeps its own line endings on disk.
 *
 * @module @local/dsh-file-editor/annotations
 */

import { promises as fs } from 'node:fs'
import path from 'node:path'
import { homedir } from 'node:os'
import { randomUUID } from 'node:crypto'

/** Files larger than this are not re-anchored; notes still list as unreadable. */
const MAX_TEXT_BYTES = 4 * 1024 * 1024

/** Characters of surrounding context kept with each note for re-anchoring. */
const CONTEXT_CHARS = 60

/** Longest accepted note text. */
const MAX_NOTE_CHARS = 4000

/** Longest accepted quoted passage. */
const MAX_QUOTE_CHARS = 4000

/** One entry of the durable store. */
const STORE_VERSION = 1

/**
 * Normalize text to the coordinate system a browser textarea exposes: CRLF and
 * lone CR become LF. Every offset in this module is an offset into the
 * normalized text, which is exactly what the editor's `selectionStart` /
 * `selectionEnd` report for the same file.
 * @param {unknown} value - text from disk, the store, or a caller.
 * @returns {string} LF text, or '' for a non-string.
 */
function normalizeText(value) {
  return typeof value === 'string' ? value.replace(/\r\n?/g, '\n') : ''
}

/**
 * A refusal the routes and the tool both turn into a value the caller can act
 * on: the code is stable, the message is a short technical explanation.
 */
export class NoteError extends Error {
  /**
   * @param {string} code - stable reason, surfaced to the Client and the model.
   * @param {string} message - short technical explanation.
   */
  constructor(code, message) {
    super(message)
    this.name = 'NoteError'
    this.code = code
  }
}

/**
 * DSH home directory: `DSH_HOME` wins, the platform home fallback follows
 * (the same resolution the harness itself uses).
 * @returns {string} absolute home path.
 */
function dshHome() {
  const raw = process.env.DSH_HOME
  if (typeof raw === 'string' && raw.trim() !== '') return path.resolve(raw.trim())
  return path.join(homedir(), '.dsh')
}

/** The annotation store file. */
function storeFile() {
  return path.join(dshHome(), 'file-editor', 'annotations.json')
}

/**
 * Normalized store key for one file: the resolved path, case-folded on
 * Windows so `E:\A\b.txt` and `e:\a\B.TXT` share one record.
 * @param {string} target - any spelling of the path.
 * @returns {string} the store key.
 */
function keyOf(target) {
  const resolved = path.resolve(target)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

/**
 * Read the durable store, tolerating a missing or unreadable file.
 * @returns {Promise<{ version: number, files: Record<string, { path: string, items: unknown[] }> }>} the store.
 */
async function readStore() {
  let text
  try {
    text = await fs.readFile(storeFile(), 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') {
      return { version: STORE_VERSION, files: {} }
    }
    throw error
  }
  try {
    const parsed = JSON.parse(text)
    if (parsed !== null && typeof parsed === 'object' && parsed.files !== null && typeof parsed.files === 'object' && !Array.isArray(parsed.files)) {
      return { version: STORE_VERSION, files: parsed.files }
    }
  } catch {
    // Fall through: a corrupt store is set aside, never silently reused.
  }
  const aside = `${storeFile()}.corrupt-${Date.now()}`
  try {
    await fs.rename(storeFile(), aside)
  } catch {
    // A failed quarantine is not fatal; the next write replaces the file.
  }
  return { version: STORE_VERSION, files: {} }
}

/**
 * Replace the store atomically (temp file + rename) so a crash mid-write never
 * leaves a half-written JSON document.
 * @param {{ files: Record<string, unknown> }} store - the store to persist.
 */
async function writeStore(store) {
  const target = storeFile()
  await fs.mkdir(path.dirname(target), { recursive: true })
  const temp = `${target}.${process.pid}.tmp`
  await fs.writeFile(temp, JSON.stringify({ version: STORE_VERSION, files: store.files }, null, 2), 'utf8')
  await fs.rename(temp, target)
}

/** Serializes read-modify-write cycles across concurrent route calls. */
let queue = Promise.resolve()

/**
 * Run one read-modify-write cycle after every earlier cycle settled.
 * @template T
 * @param {(store: { files: Record<string, any> }) => Promise<T> | T} mutate - the cycle.
 * @returns {Promise<T>} the cycle's result.
 */
function cycle(mutate) {
  const run = async () => {
    const store = await readStore()
    const result = await mutate(store)
    await writeStore(store)
    return result
  }
  const next = queue.then(run, run)
  queue = next.then(() => undefined, () => undefined)
  return next
}

/**
 * Read one file's text for anchoring.
 * @param {string} target - absolute file path.
 * @returns {Promise<{ text: string | null, exists: boolean, tooLarge: boolean, mtimeMs: number | null }>} the reading.
 */
async function readText(target) {
  let stat
  try {
    stat = await fs.stat(target)
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') {
      return { text: null, exists: false, tooLarge: false, mtimeMs: null }
    }
    throw error
  }
  if (!stat.isFile()) return { text: null, exists: false, tooLarge: false, mtimeMs: stat.mtimeMs }
  if (stat.size > MAX_TEXT_BYTES) return { text: null, exists: true, tooLarge: true, mtimeMs: stat.mtimeMs }
  const buffer = await fs.readFile(target)
  return { text: normalizeText(buffer.toString('utf8')), exists: true, tooLarge: false, mtimeMs: stat.mtimeMs }
}

/** Offsets at which each line starts, for line/column reporting. */
function lineStarts(text) {
  const starts = [0]
  for (let index = 0; index < text.length; index++) {
    if (text.charCodeAt(index) === 10) starts.push(index + 1)
  }
  return starts
}

/**
 * 1-based line and column of one offset.
 * @param {number[]} starts - ascending line start offsets.
 * @param {number} offset - character offset.
 * @returns {{ line: number, column: number }} the position.
 */
function positionOf(starts, offset) {
  let low = 0
  let high = starts.length - 1
  while (low < high) {
    const middle = (low + high + 1) >> 1
    if (starts[middle] <= offset) low = middle
    else high = middle - 1
  }
  return { line: low + 1, column: offset - starts[low] + 1 }
}

/**
 * Find one occurrence of a quote.
 * @param {string} text - file text.
 * @param {string} quote - passage to find.
 * @param {unknown} occurrence - 1-based occurrence to pick.
 * @returns {number | undefined} the offset, or undefined when absent.
 */
function findQuote(text, quote, occurrence) {
  if (text === '' || quote === '') return undefined
  const wanted = Number.isInteger(occurrence) && occurrence > 0 ? occurrence : 1
  let from = 0
  let seen = 0
  for (;;) {
    const at = text.indexOf(quote, from)
    if (at < 0) return undefined
    seen += 1
    if (seen === wanted) return at
    from = at + Math.max(1, quote.length)
  }
}

/**
 * Place a stored note on the current text.
 * @param {string} text - current file text.
 * @param {{ start?: number, end?: number, quote?: string, prefix?: string, suffix?: string }} item - the stored note.
 * @returns {{ start: number, end: number, state: 'exact' | 'moved' | 'lost' }} placement.
 */
function reanchor(text, item) {
  const quote = normalizeText(item.quote)
  const recordedStart = Number.isInteger(item.start) ? item.start : 0
  const recordedEnd = Number.isInteger(item.end) ? item.end : 0
  const clamp = (value) => Math.max(0, Math.min(value, text.length))
  if (quote === '') {
    return { start: clamp(recordedStart), end: clamp(recordedEnd), state: 'lost' }
  }
  if (recordedStart >= 0 && recordedEnd >= recordedStart && text.slice(recordedStart, recordedEnd) === quote) {
    return { start: recordedStart, end: recordedEnd, state: 'exact' }
  }
  const candidates = []
  let from = 0
  for (;;) {
    const at = text.indexOf(quote, from)
    if (at < 0) break
    candidates.push(at)
    from = at + Math.max(1, quote.length)
    if (candidates.length > 500) break
  }
  if (candidates.length === 0) {
    return { start: clamp(recordedStart), end: clamp(recordedEnd), state: 'lost' }
  }
  if (candidates.length === 1) {
    return { start: candidates[0], end: candidates[0] + quote.length, state: 'moved' }
  }
  // Repeated passage: prefer one whose recorded surrounding context still
  // matches, then the one nearest the recorded position.
  const prefix = normalizeText(item.prefix)
  const suffix = normalizeText(item.suffix)
  let best = candidates[0]
  let bestScore = Number.POSITIVE_INFINITY
  for (const at of candidates) {
    let score = Math.abs(at - recordedStart)
    if (prefix !== '' && text.slice(Math.max(0, at - prefix.length), at) === prefix) score -= 10_000
    if (suffix !== '' && text.slice(at + quote.length, at + quote.length + suffix.length) === suffix) score -= 10_000
    if (score < bestScore) {
      bestScore = score
      best = at
    }
  }
  return { start: best, end: best + quote.length, state: 'moved' }
}

/**
 * Public view of one stored note, placed on the current text.
 * @param {string | null} text - current file text, or null when unreadable.
 * @param {boolean} exists - whether the file exists.
 * @param {boolean} tooLarge - whether the file was too large to read.
 * @param {any} item - the stored record.
 * @returns {Record<string, unknown>} the view.
 */
function viewOf(text, exists, tooLarge, item) {
  const quote = normalizeText(item.quote)
  let anchor = 'file-missing'
  let start = 0
  let end = 0
  if (typeof text === 'string') {
    const placed = reanchor(text, item)
    start = placed.start
    end = placed.end
    anchor = placed.state
  } else if (exists && tooLarge) {
    anchor = 'file-too-large'
    start = Number.isInteger(item.start) ? item.start : 0
    end = Number.isInteger(item.end) ? item.end : start
  }
  const starts = typeof text === 'string' ? lineStarts(text) : [0]
  const from = positionOf(starts, Math.min(start, end))
  const to = positionOf(starts, Math.max(start, end) > 0 ? Math.max(start, end) - 1 : 0)
  return {
    id: String(item.id ?? ''),
    start,
    end,
    startLine: from.line,
    startColumn: from.column,
    endLine: to.line,
    endColumn: to.column + 1,
    quote,
    note: typeof item.note === 'string' ? item.note : '',
    kind: item.kind === 'highlight' ? 'highlight' : 'note',
    status: item.status === 'resolved' ? 'resolved' : 'open',
    author: item.author === 'ai' ? 'ai' : 'user',
    anchor,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : '',
  }
}

/** Newest-first by position within a file. */
function byPosition(left, right) {
  return (left.start ?? 0) - (right.start ?? 0)
}

/**
 * Every annotation of one file, re-anchored on the current text.
 * @param {string} target - absolute file path.
 * @returns {Promise<{ path: string, exists: boolean, mtimeMs: number | null, items: Record<string, unknown>[] }>} the file's notes.
 */
export async function listForFile(target) {
  const resolved = path.resolve(target)
  const key = keyOf(resolved)
  const store = await readStore()
  const record = store.files[key]
  const reading = await readText(resolved)
  const items = record !== undefined && Array.isArray(record.items) ? record.items : []
  return {
    path: resolved,
    exists: reading.exists,
    mtimeMs: reading.mtimeMs,
    items: items.map((item) => viewOf(reading.text, reading.exists, reading.tooLarge, item)).sort(byPosition),
  }
}

/**
 * Every note in the store, optionally filtered by path and status.
 * @param {{ path?: string, status?: 'open' | 'resolved' }} [filter] - filter.
 * @returns {Promise<Array<{ path: string, items: Record<string, unknown>[] }>>} annotated files.
 */
export async function listAll(filter = {}) {
  const store = await readStore()
  const wantedPath = typeof filter.path === 'string' && filter.path.trim() !== ''
    ? filter.path.trim().replaceAll('\\', '/').toLowerCase()
    : undefined
  const out = []
  for (const [key, record] of Object.entries(store.files)) {
    if (record === null || typeof record !== 'object' || !Array.isArray(record.items) || record.items.length === 0) continue
    const resolved = typeof record.path === 'string' ? record.path : key
    if (wantedPath !== undefined) {
      const haystack = resolved.replaceAll('\\', '/').toLowerCase()
      if (haystack !== wantedPath && !haystack.endsWith(wantedPath) && !haystack.endsWith('/' + wantedPath)) continue
    }
    const reading = await readText(resolved)
    const items = record.items
      .map((item) => viewOf(reading.text, reading.exists, reading.tooLarge, item))
      .filter((item) => filter.status === undefined || item.status === filter.status)
      .sort(byPosition)
    if (items.length === 0) continue
    out.push({ path: resolved, exists: reading.exists, mtimeMs: reading.mtimeMs, items })
  }
  out.sort((left, right) => left.path.localeCompare(right.path))
  return out
}

/**
 * Create one annotation on a file.
 *
 * The passage is taken from `quote` when given, otherwise from the recorded
 * offsets; either way the stored offsets are placed on the current text so the
 * AI reads the same passage the person marked.
 * @param {string} target - absolute file path.
 * @param {{ start?: unknown, end?: unknown, quote?: unknown, note?: unknown, kind?: unknown, occurrence?: unknown }} input - the request.
 * @param {{ author?: 'user' | 'ai' }} [meta] - who is annotating.
 * @returns {Promise<Record<string, unknown>>} the created note view.
 */
export async function addNote(target, input, meta = {}) {
  const resolved = path.resolve(target)
  const key = keyOf(resolved)
  const reading = await readText(resolved)
  const text = typeof reading.text === 'string' ? reading.text : ''
  const note = typeof input.note === 'string' ? input.note.slice(0, MAX_NOTE_CHARS) : ''
  const kind = input.kind === 'highlight' ? 'highlight' : 'note'
  if (kind === 'note' && note.trim() === '') {
    throw new NoteError('empty-note', 'a note needs note text; use kind=highlight to mark without one')
  }
  let quote = normalizeText(input.quote)
  let start = Number.isInteger(input.start) ? input.start : -1
  let end = Number.isInteger(input.end) ? input.end : -1
  if (quote === '' && text !== '' && start >= 0 && end > start) quote = text.slice(start, end)
  if (quote === '') throw new NoteError('missing-quote', 'the annotation needs a quoted passage or a start/end offset')
  if (quote.length > MAX_QUOTE_CHARS) throw new NoteError('quote-too-long', `the quoted passage exceeds ${MAX_QUOTE_CHARS} characters`)
  if (!(start >= 0 && end > start && text.slice(start, end) === quote)) {
    const at = findQuote(text, quote, input.occurrence)
    if (at === undefined) {
      throw new NoteError('quote-not-found', 'the quoted passage does not occur in the saved file; quote existing text or save the file first')
    }
    start = at
    end = at + quote.length
  }
  const now = new Date().toISOString()
  const item = {
    id: `n_${randomUUID()}`,
    start,
    end,
    quote,
    prefix: start > 0 ? text.slice(Math.max(0, start - CONTEXT_CHARS), start) : '',
    suffix: text.slice(end, end + CONTEXT_CHARS),
    note,
    kind,
    status: 'open',
    author: meta.author === 'ai' ? 'ai' : 'user',
    createdAt: now,
    updatedAt: now,
  }
  const view = await cycle((store) => {
    const record = store.files[key]
    if (record === undefined || record === null || typeof record !== 'object' || !Array.isArray(record.items)) {
      store.files[key] = { path: resolved, items: [item] }
    } else {
      record.path = resolved
      record.items.push(item)
    }
    return viewOf(text === '' ? null : text, reading.exists, reading.tooLarge, item)
  })
  return view
}

/**
 * Update one annotation's note, status, kind, or anchored passage.
 * @param {string} target - absolute file path.
 * @param {string} id - annotation id.
 * @param {{ note?: unknown, status?: unknown, kind?: unknown, quote?: unknown, start?: unknown, end?: unknown }} patch - changes.
 * @returns {Promise<Record<string, unknown> | undefined>} the updated view.
 */
export async function updateNote(target, id, patch) {
  const resolved = path.resolve(target)
  const key = keyOf(resolved)
  const reading = await readText(resolved)
  const text = typeof reading.text === 'string' ? reading.text : ''
  return await cycle((store) => {
    const record = store.files[key]
    if (record === undefined || record === null || typeof record !== 'object' || !Array.isArray(record.items)) return undefined
    const item = record.items.find((entry) => entry !== null && typeof entry === 'object' && entry.id === id)
    if (item === undefined) return undefined
    if (typeof patch.note === 'string') item.note = patch.note.slice(0, MAX_NOTE_CHARS)
    if (patch.status === 'open' || patch.status === 'resolved') item.status = patch.status
    if (patch.kind === 'highlight' || patch.kind === 'note') item.kind = patch.kind
    const nextQuote = typeof patch.quote === 'string' && patch.quote !== '' ? normalizeText(patch.quote).slice(0, MAX_QUOTE_CHARS) : undefined
    const nextStart = Number.isInteger(patch.start) ? patch.start : undefined
    const nextEnd = Number.isInteger(patch.end) ? patch.end : undefined
    if (nextQuote !== undefined || nextStart !== undefined || nextEnd !== undefined) {
      const quote = nextQuote ?? item.quote
      const start = nextStart ?? item.start
      const end = nextEnd ?? item.end
      if (typeof quote === 'string' && quote !== '') {
        const placed = text.slice(start, end) === quote ? { start, end } : undefined
        const at = placed === undefined ? findQuote(text, quote, 1) : undefined
        item.quote = quote
        item.start = placed !== undefined ? placed.start : at !== undefined ? at : start
        item.end = placed !== undefined ? placed.end : at !== undefined ? at + quote.length : end
        item.prefix = item.start > 0 ? text.slice(Math.max(0, item.start - CONTEXT_CHARS), item.start) : ''
        item.suffix = text.slice(item.end, item.end + CONTEXT_CHARS)
      }
    }
    item.updatedAt = new Date().toISOString()
    return viewOf(text === '' ? null : text, reading.exists, reading.tooLarge, item)
  })
}

/**
 * Delete one annotation.
 * @param {string} target - absolute file path.
 * @param {string} id - annotation id.
 * @returns {Promise<boolean>} whether one was removed.
 */
export async function deleteNote(target, id) {
  const key = keyOf(target)
  return await cycle((store) => {
    const record = store.files[key]
    if (record === undefined || record === null || typeof record !== 'object' || !Array.isArray(record.items)) return false
    const index = record.items.findIndex((entry) => entry !== null && typeof entry === 'object' && entry.id === id)
    if (index < 0) return false
    record.items.splice(index, 1)
    if (record.items.length === 0) delete store.files[key]
    return true
  })
}

/**
 * Re-place a file's notes after the editor saved it, so a later AI read does
 * not report avoidable `moved` anchors.
 * @param {string} target - absolute file path.
 * @returns {Promise<number>} how many notes were re-placed.
 */
export async function reanchorFile(target) {
  const resolved = path.resolve(target)
  const key = keyOf(resolved)
  const store = await readStore()
  const record = store.files[key]
  if (record === undefined || record === null || typeof record !== 'object' || !Array.isArray(record.items) || record.items.length === 0) return 0
  const reading = await readText(resolved)
  if (typeof reading.text !== 'string') return 0
  const text = reading.text
  let placedCount = 0
  for (const item of record.items) {
    if (item === null || typeof item !== 'object') continue
    const placed = reanchor(text, item)
    if (placed.state === 'lost') continue
    // Migrate records written before offsets were LF: the quote follows the
    // normalized text so a later read reports `exact` instead of `moved`.
    item.quote = normalizeText(item.quote)
    item.start = placed.start
    item.end = placed.end
    item.prefix = item.start > 0 ? text.slice(Math.max(0, item.start - CONTEXT_CHARS), item.start) : ''
    item.suffix = text.slice(item.end, item.end + CONTEXT_CHARS)
    placedCount += 1
  }
  if (placedCount === 0) return 0
  await cycle((next) => {
    next.files[key] = record
  })
  return placedCount
}

/**
 * Failure value shared by the routes and the tool.
 * @param {unknown} error - the caught value.
 * @returns {{ ok: false, code: string, message: string }} the failure.
 */
export function failureOf(error) {
  if (error instanceof NoteError) return { ok: false, code: error.code, message: error.message }
  const message = error instanceof Error ? error.message : String(error)
  return { ok: false, code: 'internal', message: message.slice(0, 300) }
}

/**
 * The model-facing `file_annotations` tool: read the passages a person marked,
 * and leave or settle a targeted note about one.
 * @returns {Record<string, unknown>} the tool definition.
 */
export function buildAnnotationsTool() {
  return {
    name: 'file_annotations',
    description: [
      'Read the highlights and annotations a person left on workspace text files in the File Editor panel, and leave targeted notes of your own.',
      'Every entry carries the exact quoted passage, its 1-based line range, the note text, its status, and an `anchor` value:',
      '`exact` means the passage is still at the recorded position, `moved` means it was located again after edits, `lost` means the quoted text no longer occurs, and `file-missing`/`file-too-large` means it could not be checked.',
      'Call `list` before answering anything about marked passages, then read the file normally for surrounding context; address the notes with `add`, `update`, or `resolve`.',
    ].join(' '),
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: {
          type: 'string',
          enum: ['list', 'add', 'update', 'resolve'],
          description: 'list reads annotations; add creates one; update changes a note or its status; resolve marks one as handled.',
        },
        path: {
          type: 'string',
          description: 'list: optional filter, an absolute path or a path suffix such as "src/app.ts". add/update/resolve: the annotated file path.',
        },
        status: {
          type: 'string',
          enum: ['open', 'resolved'],
          description: 'list: only annotations with this status. update: the new status.',
        },
        id: {
          type: 'string',
          description: 'update/resolve: the annotation id reported by list.',
        },
        quote: {
          type: 'string',
          description: 'add: the exact passage to annotate; it must occur in the file (use occurrence when it repeats).',
        },
        occurrence: {
          type: 'integer',
          description: 'add: 1-based occurrence of quote to pick when the passage repeats (default 1).',
        },
        note: {
          type: 'string',
          description: 'add/update: the note text. A plain note needs text; use kind=highlight to mark without one.',
        },
        kind: {
          type: 'string',
          enum: ['note', 'highlight'],
          description: 'add: note (default) writes a comment; highlight marks the passage without a comment.',
        },
      },
      required: ['action'],
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    timeoutMs: 30_000,
    async execute(args) {
      const input = args !== null && typeof args === 'object' ? args : {}
      try {
        switch (input.action) {
          case 'list': {
            const status = input.status === 'open' || input.status === 'resolved' ? input.status : undefined
            const files = await listAll({
              path: typeof input.path === 'string' && input.path.trim() !== '' ? input.path : undefined,
              status,
            })
            const total = files.reduce((sum, file) => sum + file.items.length, 0)
            return {
              ok: true,
              total,
              files: files.map((file) => ({
                path: file.path,
                exists: file.exists,
                items: file.items.map((item) => ({
                  id: item.id,
                  lines: item.startLine === item.endLine ? `L${item.startLine}` : `L${item.startLine}-${item.endLine}`,
                  quote: item.quote,
                  note: item.note,
                  kind: item.kind,
                  status: item.status,
                  author: item.author,
                  anchor: item.anchor,
                })),
              })),
            }
          }
          case 'add': {
            if (typeof input.path !== 'string' || input.path.trim() === '') return { ok: false, code: 'missing-path', message: 'add needs the annotated file path' }
            const item = await addNote(input.path, {
              quote: input.quote,
              occurrence: input.occurrence,
              note: input.note,
              kind: input.kind === 'highlight' ? 'highlight' : 'note',
            }, { author: 'ai' })
            return { ok: true, item }
          }
          case 'update':
          case 'resolve': {
            if (typeof input.path !== 'string' || input.path.trim() === '') return { ok: false, code: 'missing-path', message: `${input.action} needs the annotated file path` }
            if (typeof input.id !== 'string' || input.id === '') return { ok: false, code: 'missing-id', message: `${input.action} needs the annotation id from list` }
            const patch = input.action === 'resolve'
              ? { status: 'resolved', ...(typeof input.note === 'string' ? { note: input.note } : {}) }
              : { ...(typeof input.note === 'string' ? { note: input.note } : {}), ...(input.status === 'open' || input.status === 'resolved' ? { status: input.status } : {}) }
            const item = await updateNote(input.path, input.id, patch)
            if (item === undefined) return { ok: false, code: 'not-found', message: 'no annotation with that id in this file' }
            return { ok: true, item }
          }
          default:
            return { ok: false, code: 'invalid-action', message: "action must be one of 'list', 'add', 'update', 'resolve'" }
        }
      } catch (error) {
        return failureOf(error)
      }
    },
  }
}
