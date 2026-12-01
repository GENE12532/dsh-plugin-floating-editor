/**
 * Browser-side integration harness for the File Editor.
 *
 * The plugin has two halves that must agree on one coordinate system:
 * `client.js` (a browser bundle loaded through `window.__ModuleLoader__`) and
 * the Host routes in `index.js` + `annotations.js`. This harness mounts BOTH
 * for real — a real HTTP server for the Host, a real React render inside jsdom
 * for the Client, with the browser's own textarea value normalization — so a
 * test can type in the editor, select a passage and press the real buttons.
 *
 * It is deliberately not a unit test of a copied algorithm: the assertions run
 * against the shipped files.
 */

import { execFileSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { JSDOM } from 'jsdom'

/** Resolve the repository root this test file lives in. */
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Node's own fetch, captured before a scenario replaces the global. */
const NATIVE_FETCH = globalThis.fetch

/**
 * Write the files of one git revision into `destDir`, so the same test can run
 * against the pre-fix code and against the working tree.
 * @param {string} ref - git revision (or any rev expression).
 * @param {string} destDir - destination directory.
 * @returns {Promise<string>} the resolved commit sha.
 */
export async function snapshotRevision(ref, destDir) {
  const sha = execFileSync('git', ['-C', REPO_ROOT, 'rev-parse', ref], { encoding: 'utf8' }).trim()
  await mkdir(destDir, { recursive: true })
  for (const file of ['index.js', 'annotations.js', 'client.js', 'package.json']) {
    const text = execFileSync('git', ['-C', REPO_ROOT, 'show', `${sha}:${file}`], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    await writeFile(path.join(destDir, file), text, 'utf8')
  }
  return sha
}

/**
 * Sleep.
 * @param {number} ms - milliseconds.
 * @returns {Promise<void>} resolves after the delay.
 */
export function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/**
 * Poll until `predicate` is truthy.
 * @template T
 * @param {() => T} predicate - the check.
 * @param {{ timeout?: number, interval?: number, label?: string }} [options] - limits.
 * @returns {Promise<Exclude<T, false | undefined | null | 0 | ''>>} the value.
 */
export async function waitFor(predicate, options = {}) {
  const timeout = options.timeout ?? 10_000
  const interval = options.interval ?? 20
  const started = Date.now()
  for (;;) {
    const value = await predicate()
    if (value) return value
    if (Date.now() - started > timeout) throw new Error(`timeout waiting for ${options.label ?? 'condition'}`)
    await sleep(interval)
  }
}

/**
 * Mount the real Host routes and the real Client component for one scenario.
 *
 * @param {{ repoDir?: string, hostRepoDir?: string, clientRepoDir?: string, workspaceDir: string, homeDir: string }} options - the scenario. `repoDir` is used for both halves; the two halves can be pinned separately to model a refreshed page against a Host process that still runs an older file set.
 * @returns {Promise<{
 *   origin: string,
 *   window: any,
 *   document: any,
 *   act: typeof act,
 *   fetchJson: (route: string, init?: RequestInit) => Promise<any>,
 *   registrations: Map<string, Array<{ definition: any, component: any }>>,
 *   React: any,
 *   clientModule: any,
 *   mountSlot: (name: string, id: string, overrides?: Record<string, any>) => Promise<{ container: any, unmount: () => Promise<void> }>,
 *   unmount: () => Promise<void>,
 * }>} the mounted editor.
 */
export async function mountEditor(options) {
  process.env.DSH_HOME = options.homeDir

  // --- Host half: index.js applies itself to a fake Cordis context. ---------
  const hostRepoDir = options.hostRepoDir ?? options.repoDir
  const clientRepoDir = options.clientRepoDir ?? options.repoDir
  const hostModule = await import(`${pathToFileURL(path.join(hostRepoDir, 'index.js')).href}?scenario=${encodeURIComponent(options.homeDir)}`)
  /** @type {(req: any, res: any) => void} */
  let handler = () => {
    throw new Error('host route handler was never registered')
  }
  hostModule.apply({
    webServer: {
      register(route) {
        handler = route.handler
      },
    },
    effect(fn) {
      const dispose = fn()
      return () => {
        if (typeof dispose === 'function') dispose()
      }
    },
    get(name) {
      if (name !== 'workspaceRegistry') return undefined
      return {
        list: () => [{ id: 'test-workspace', title: 'test', path: options.workspaceDir }],
      }
    },
  })

  const server = http.createServer((req, res) => {
    handler(req, res)
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('no loopback port')
  const origin = `http://127.0.0.1:${address.port}`

  // --- Browser half: jsdom + the real client.js ----------------------------
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: `${origin}/`,
    pretendToBeVisual: true,
  })
  const { window } = dom
  const fetchImpl = (input, init) => {
    const target = typeof input === 'string' ? new URL(input, origin).href : input
    return NATIVE_FETCH(target, init)
  }

  globalThis.window = window
  globalThis.document = window.document
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true, writable: true })
  globalThis.HTMLElement = window.HTMLElement
  globalThis.HTMLTextAreaElement = window.HTMLTextAreaElement
  globalThis.Event = window.Event
  globalThis.MouseEvent = window.MouseEvent
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  globalThis.fetch = fetchImpl
  window.fetch = fetchImpl
  globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window)
  globalThis.cancelAnimationFrame = window.cancelAnimationFrame.bind(window)

  // React DOM caches DOM availability and its input-event support at module
  // load time, so it has to be imported after jsdom installed the globals;
  // otherwise React takes its legacy IE polyfill path and calls attachEvent.
  const React = await import('react')
  const { createRoot } = await import('react-dom/client')
  // jsdom is not an act environment; awaiting the callback and letting
  // waitFor observe the resulting renders is enough for these tests.
  const act = async (callback) => { await callback() }

  let capturedFactory = null
  window.__ModuleLoader__ = {
    load(definition) {
      capturedFactory = definition.factory
    },
  }
  const clientCode = await readFile(path.join(clientRepoDir, 'client.js'), 'utf8')
  vm.runInThisContext(clientCode, { filename: path.join(clientRepoDir, 'client.js') })
  if (capturedFactory === null) throw new Error('client.js did not call __ModuleLoader__.load')
  const clientModule = capturedFactory((name) => {
    if (name === 'react') return React
    throw new Error(`unexpected injected module: ${name}`)
  })

  /** @type {Map<string, Array<{ definition: any, component: any }>>} */
  const registrations = new Map()
  clientModule.apply({
    effect(fn) {
      const dispose = fn()
      return () => {
        if (typeof dispose === 'function') dispose()
      }
    },
    get() {
      return undefined
    },
    locale: {
      register() {},
      subscribe() {
        return () => {}
      },
      bind() {
        return (key) => key
      },
    },
    slots: {
      inject(_name, callback) {
        callback()
      },
      register(definition, component) {
        const entries = registrations.get(definition.name) ?? []
        entries.push({ definition, component })
        registrations.set(definition.name, entries)
      },
    },
  })

  /** @param {string} name - slot name. @param {string} id - registration id. */
  const findExact = (name, id) => (registrations.get(name) ?? []).find((entry) => entry.definition.id === id)
  /** @param {string} name - slot name. @param {string} id - registration id. */
  const findSlot = (name, id) => findExact(name, id) ?? (registrations.get(name) ?? [])[0]

  const overlay = findSlot('shell.overlay', 'file-editor-overlay')
  if (overlay === undefined) throw new Error('shell.overlay was not registered')
  const launcher = findSlot('conversation.input.left', 'file-editor-annotations') ?? findSlot('conversation.input.left', 'file-editor-launcher')
  if (launcher === undefined) throw new Error('conversation.input.left was not registered')
  const launcherProps = launcher.definition.inject()
  // New Client exposes openEditor; the pre-fix Client only had open().
  if (typeof launcherProps.openEditor === 'function') launcherProps.openEditor()
  else launcherProps.open()

  const root = createRoot(window.document.getElementById('root'))
  await act(async () => {
    root.render(React.createElement(overlay.component, { t: launcherProps.t }))
  })
  const extraRoots = []

  /** @type {(route: string, init?: RequestInit) => Promise<any>} */
  const fetchJson = async (route, init) => {
    const response = await fetchImpl(route, init)
    const text = await response.text()
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${route}: ${text}`)
    return text === '' ? undefined : JSON.parse(text)
  }

  /**
   * Render one slot registration into its own jsdom root, for focused UI tests
   * that do not need the full shell around it.
   * @param {string} name - slot name.
   * @param {string} id - registration id.
   * @param {Record<string, any>} [overrides] - props merged over the injected props.
   * @returns {Promise<{ container: any, unmount: () => Promise<void> }>} the mounted node.
   */
  const mountSlot = async (name, id, overrides = {}) => {
    const entry = findExact(name, id)
    if (entry === undefined) throw new Error(`${name}/${id} was not registered`)
    const props = { ...entry.definition.inject(), ...overrides }
    const container = window.document.createElement('div')
    window.document.body.appendChild(container)
    const extraRoot = createRoot(container)
    await act(async () => {
      extraRoot.render(React.createElement(entry.component, props))
    })
    const record = { root: extraRoot, container }
    extraRoots.push(record)
    return {
      container,
      unmount: async () => {
        await act(async () => {
          extraRoot.unmount()
        })
        container.remove()
      },
    }
  }

  return {
    origin,
    window,
    document: window.document,
    act,
    fetchJson,
    registrations,
    React,
    clientModule,
    mountSlot,
    async unmount() {
      for (const record of extraRoots.splice(0)) {
        await act(async () => {
          record.root.unmount()
        })
        record.container.remove()
      }
      await act(async () => {
        root.unmount()
      })
      window.close()
      await new Promise((resolve) => {
        server.close(resolve)
        server.closeAllConnections()
      })
    },
  }
}
