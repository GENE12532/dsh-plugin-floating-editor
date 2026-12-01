window.__ModuleLoader__.load({
  id: '@gene12532/dsh-file-editor',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace this bundle registers. */
    const NS = 'dsh-file-editor'
    /** Panel id shared by the sidebar row and the `main` occupant. */
    const PANEL_ID = 'file-editor'
    /** Row order among the shell's global panel rows (Plugins 0, Schedules 10, Task board 20). */
    const PANEL_ORDER = 30
    /**
     * Document-relative route prefix: the page is served with `<base href="./">`,
     * so a leading slash would escape a sub-path deployment (same rule the
     * shipped panels follow).
     */
    const API = 'api/dsh-file-editor'

    const zh = {
      'entry.label': '文件编辑',
      'panel.title': '文件编辑器',
      'btn.refresh': '刷新',
      'btn.new': '新建文件',
      'btn.save': '保存',
      'btn.reload': '重新载入',
      'btn.up': '上级目录',
      'btn.open': '打开',
      'btn.cancel': '取消',
      'btn.discard': '放弃修改',
      'editor.empty': '从左侧选择一个文件开始编辑',
      'editor.noRoot': '当前配置里没有已注册的工作区',
      'editor.noRootHint': '先在侧边栏添加一个工作区，插件只能编辑工作区目录里的文件。',
      'placeholder.filter': '过滤当前目录',
      'placeholder.newName': '输入新文件名，回车创建',
      'state.dirty': '未保存',
      'state.loading': '加载中…',
      'state.saving': '保存中…',
      'state.truncated': '目录条目过多，只显示前 {n} 项',
      'state.emptyDir': '此目录为空',
      'state.noMatch': '没有匹配的文件',
      'state.newFile': '新文件',
      'state.pending': '当前文件有未保存的修改',
      'meta.size': '{size}',
      'meta.modified': '修改于 {time}',
      'notice.saved': '已保存 {name}',
      'notice.newFileHint': '输入内容后保存即可创建该文件',
      'error.forbidden': '路径在工作区之外，已拒绝访问',
      'error.missing-path': '缺少有效的路径',
      'error.not-found': '文件或目录不存在',
      'error.not-a-file': '该路径不是文件',
      'error.not-a-directory': '该路径不是目录',
      'error.binary': '这是二进制文件，无法作为文本编辑',
      'error.too-large': '文件超过大小上限',
      'error.bad-body': '请求内容无效',
      'error.method': '请求方式不支持',
      'error.io': '读写失败：{detail}',
      'error.bad-name': '文件名不能包含路径分隔符',
      'error.unreachable': '无法连接 Harness 主机',
      'error.unexpected': '请求失败（HTTP {status}）',
      'btn.preview': '预览',
      'btn.edit': '编辑',
      'btn.addNote': '添加批注',
      'btn.saveNote': '保存批注',
      'btn.locate': '定位',
      'btn.resolve': '标记已处理',
      'btn.reopen': '重新打开',
      'btn.remove': '删除',
      'notes.title': '批注',
      'notes.count': '{n} 条',
      'notes.empty': '在正文中选中一段文字，再点「添加批注」。',
      'notes.adding': '新建批注',
      'notes.editing': '编辑批注',
      'notes.highlightOnly': '仅高亮，不写批注',
      'notes.ai': 'AI',
      'notes.resolved': '已处理',
      'notes.moved': '位置已迁移',
      'notes.lost': '原文已不存在',
      'notes.fileMissing': '文件不存在',
      'notes.close': '收起批注栏',
      'placeholder.note': '写下这条批注…',
      'notice.noteSaved': '批注已保存',
      'notice.noteRemoved': '批注已删除',
      'error.empty-note': '批注内容不能为空，或勾选「仅高亮」',
      'error.quote-not-found': '选中的内容不在已保存的文件里，请先保存文件再添加批注',
      'error.missing-quote': '请先在正文中选中要批注的文字',
      'error.quote-too-long': '选中的内容太长，请缩小范围',
      'error.host-stale': '编辑器宿主仍是旧版本，请重启 DeepSeek Harness 后再添加批注（仅刷新页面不会更新宿主）',
      'error.missing-id': '这条批注已不存在',
      'notes.dragHint': '把批注卡片拖到底部对话框，即可把它连同原文发给 AI',
      'btn.editFile': '编辑此文件',
      'dock.empty': '还没有任何批注。在编辑器里选中文字后点「添加批注」。',
      'dock.insert': '插入',
      'dock.copy': '复制',
      'dock.inserted': '已插入输入框',
      'dock.copied': '已复制到剪贴板，粘贴到输入框即可',
      'dock.copyFailed': '复制失败，请手动选中卡片文字',
      'annotations.button': '批注',
      'annotations.panelTitle': '批注',
      'annotations.count': '{n} 条',
      'annotations.empty': '还没有任何批注。在编辑器里选中文字后点「添加批注」。',
      'annotations.refresh': '刷新',
      'annotations.close': '关闭',
      'annotations.insertCard': '插入卡片',
      'annotations.cardAdded': '已加入输入框，可随消息发送',
      'annotations.cardFailed': '无法加入输入框',
      'annotations.copied': '已复制批注描述，可粘贴给模型',
      'annotations.copyFailed': '复制失败，请手动重试',
      'annotations.openFile': '打开文件',
      'annotations.stale': '编辑器宿主仍是旧版本，请重启 DeepSeek Harness 后再插入批注卡（仅刷新页面不会更新宿主）',
      'annotations.noSession': '当前没有可用会话，无法加入输入框',
      'annotations.noteEmpty': '（无批注文字）',
      'annotations.loadFailed': '批注加载失败：{detail}',
      'annotations.tabLabel': '文件编辑',
      'annotations.tabTitle': '打开文件编辑器',
      'annotations.tabAria': '打开文件编辑器',
      'annotations.range': 'L{start}:{sc}–L{end}:{ec}',
      'btn.back': '返回对话',
      'notes.resize': '拖动调整批注栏宽度',
      'sidebar.failed': '这个文件暂时无法用编辑器打开，已退回只读。',
      'editor.crashed': '编辑器渲染失败。关闭后可以重试，对话和其他界面不受影响。',
    }

    const en = {
      'entry.label': 'File Editor',
      'panel.title': 'File Editor',
      'btn.refresh': 'Refresh',
      'btn.new': 'New file',
      'btn.save': 'Save',
      'btn.reload': 'Reload',
      'btn.up': 'Parent folder',
      'btn.open': 'Open',
      'btn.cancel': 'Cancel',
      'btn.discard': 'Discard changes',
      'editor.empty': 'Select a file on the left to start editing',
      'editor.noRoot': 'No workspace is registered in this profile',
      'editor.noRootHint': 'Add a workspace from the sidebar first; this panel edits files inside workspace folders only.',
      'placeholder.filter': 'Filter this folder',
      'placeholder.newName': 'New file name, Enter to create',
      'state.dirty': 'Unsaved',
      'state.loading': 'Loading…',
      'state.saving': 'Saving…',
      'state.truncated': 'Too many entries; showing the first {n}',
      'state.emptyDir': 'This folder is empty',
      'state.noMatch': 'No matching files',
      'state.newFile': 'New file',
      'state.pending': 'This file has unsaved changes',
      'meta.size': '{size}',
      'meta.modified': 'Modified {time}',
      'notice.saved': 'Saved {name}',
      'notice.newFileHint': 'Type the content, then save to create the file',
      'error.forbidden': 'That path is outside the workspace and was refused',
      'error.missing-path': 'A valid path is required',
      'error.not-found': 'File or folder not found',
      'error.not-a-file': 'That path is not a file',
      'error.not-a-directory': 'That path is not a folder',
      'error.binary': 'This is a binary file and cannot be edited as text',
      'error.too-large': 'The file is over the size limit',
      'error.bad-body': 'The request body was invalid',
      'error.method': 'Unsupported request method',
      'error.io': 'Read/write failed: {detail}',
      'error.bad-name': 'A file name cannot contain path separators',
      'error.unreachable': 'Cannot reach the Harness host',
      'error.unexpected': 'Request failed (HTTP {status})',
      'btn.preview': 'Preview',
      'btn.edit': 'Edit',
      'btn.addNote': 'Add annotation',
      'btn.saveNote': 'Save annotation',
      'btn.locate': 'Locate',
      'btn.resolve': 'Mark handled',
      'btn.reopen': 'Reopen',
      'btn.remove': 'Delete',
      'notes.title': 'Annotations',
      'notes.count': '{n} notes',
      'notes.empty': 'Select a passage in the text, then press "Add annotation".',
      'notes.adding': 'New annotation',
      'notes.editing': 'Edit annotation',
      'notes.highlightOnly': 'Highlight only, no note',
      'notes.ai': 'AI',
      'notes.resolved': 'Handled',
      'notes.moved': 'Anchor moved',
      'notes.lost': 'Passage no longer present',
      'notes.fileMissing': 'File is missing',
      'notes.close': 'Hide annotations',
      'placeholder.note': 'Write the note for this passage…',
      'notice.noteSaved': 'Annotation saved',
      'notice.noteRemoved': 'Annotation deleted',
      'error.empty-note': 'A note needs text, or tick "Highlight only"',
      'error.quote-not-found': 'The selected passage is not in the saved file; save the file first',
      'error.missing-quote': 'Select a passage in the text first',
      'error.quote-too-long': 'The selected passage is too long; narrow it down',
      'error.host-stale': 'The editor Host is still the old version; restart DeepSeek Harness before adding annotations (a page refresh does not reload the Host)',
      'error.missing-id': 'That annotation no longer exists',
      'notes.dragHint': 'Drag a note card into the composer to send its passage and note to the agent',
      'btn.editFile': 'Edit this file',
      'dock.empty': 'No annotations yet. Select text in the editor and press "Add annotation".',
      'dock.insert': 'Insert',
      'dock.copy': 'Copy',
      'dock.inserted': 'Inserted into the composer',
      'dock.copied': 'Copied to the clipboard; paste it into the composer',
      'dock.copyFailed': 'Copy failed; select the card text manually',
      'annotations.button': 'Annotations',
      'annotations.panelTitle': 'Annotations',
      'annotations.count': '{n} notes',
      'annotations.empty': 'No annotations yet. Select text in the editor and press "Add annotation".',
      'annotations.refresh': 'Refresh',
      'annotations.close': 'Close',
      'annotations.insertCard': 'Insert card',
      'annotations.cardAdded': 'Added to the composer; send it with your message',
      'annotations.cardFailed': 'Could not add the card to the composer',
      'annotations.copied': 'Annotation descriptor copied; paste it to the model',
      'annotations.copyFailed': 'Copy failed; try again',
      'annotations.openFile': 'Open file',
      'annotations.stale': 'The editor Host is still the old version; restart DeepSeek Harness before inserting annotation cards (a page refresh does not reload the Host)',
      'annotations.noSession': 'No Session is available, so the card cannot be added to the composer',
      'annotations.noteEmpty': '(no note text)',
      'annotations.loadFailed': 'Could not load annotations: {detail}',
      'annotations.tabLabel': 'File Editor',
      'annotations.tabTitle': 'Open the file editor',
      'annotations.tabAria': 'Open the file editor',
      'annotations.range': 'L{start}:{sc}–L{end}:{ec}',
      'btn.back': 'Back to chat',
      'notes.resize': 'Drag to resize the annotations column',
      'sidebar.failed': 'This file could not be opened in the editor; showing it read-only.',
      'editor.crashed': 'The editor failed to render. Close it and try again; the chat and the rest of the UI are unaffected.',
    }

    /** Inline glyph paths shared by the panel's icon buttons (16×16 grid). */
    const ICON = {
      plus: 'M8 3.4v9.2M3.4 8h9.2',
      close: 'M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6',
      note: 'M3.2 2.6h9.6v10.8H3.2zM5.6 5.8h5M5.6 8.2h5M5.6 10.6h3',
      reload: 'M13.1 8a5.1 5.1 0 1 1-1.6-3.7M13.3 2.7v3.4h-3.4',
      back: 'M7.4 3.2 3 8l4.4 4.8M3.4 8h9.2',
    }

    /**
     * Split a text into plain runs and highlighted marks for one annotation set.
     * Shared by the editable backdrop and the read-only preview, so both draw
     * exactly the same passages.
     *
     * A range that overlaps an earlier one is clipped instead of dropped, so
     * the passage being annotated (`pending`) always keeps a highlight even when
     * an existing annotation starts inside it.
     * @param {string} text - the buffer text.
     * @param {Array<Record<string, any>>} notes - placed annotations.
     * @param {string | null} activeId - the annotation drawn as active.
     * @param {(id: string) => void} onPick - called when a mark is clicked.
     * @param {{ start: number, end: number } | null} [pending] - the passage the
     *   composer is anchored to, drawn as a pending (not yet saved) mark.
     * @returns {Array<string | object>} renderable children.
     */
    function markedNodes(text, notes, activeId, onPick, pending) {
      const ranges = notes
        .filter((item) => item.end > item.start && (item.anchor === 'exact' || item.anchor === 'moved'))
        .map((item) => ({ ...item, pending: false }))
      if (pending !== null && pending !== undefined && pending.end > pending.start) {
        ranges.push({ id: '__pending__', start: pending.start, end: pending.end, quote: '', note: '', pending: true })
      }
      ranges.sort((left, right) => left.start - right.start)
      const nodes = []
      let cursor = 0
      let key = 0
      for (const range of ranges) {
        const start = Math.max(range.start, cursor)
        const end = Math.min(range.end, text.length)
        if (end <= start) continue
        if (start > cursor) nodes.push(text.slice(cursor, start))
        nodes.push(h('mark', {
          key: `mark-${key++}`,
          className: range.pending ? 'dsh-fe-mark dsh-fe-mark-pending' : 'dsh-fe-mark',
          'data-active': !range.pending && activeId === range.id ? 'true' : 'false',
          'data-pending': range.pending ? 'true' : undefined,
          title: range.pending ? undefined : range.note === '' ? range.quote : `${range.quote}\n\n${range.note}`,
          onClick: range.pending ? undefined : () => onPick(range.id),
        }, text.slice(start, end)))
        cursor = end
      }
      if (cursor < text.length) nodes.push(text.slice(cursor))
      return nodes
    }

    /**
     * File the next mounted editor should open, set by the right Sidebar's
     * files/document actions so browsing a file there leads straight into it.
     */
    let pendingFile = null
    const pendingListeners = new Set()

    /** Session the editor was opened from: the back control re-enters it. */
    let lastSessionId = null

    /**
     * Ask the editor to open one file and notify any mounted instance.
     * @param {string} target - absolute file path.
     */
    function requestOpenFile(target) {
      pendingFile = target
      for (const listener of [...pendingListeners]) {
        try {
          listener()
        } catch {
          // One panel's failure must not starve the others.
        }
      }
    }

    /**
     * Best-effort file path of whatever subject a right-Sidebar slot passes.
     * The shipped slots hand the previewed file through their own props; the
     * candidates are probed in order so an unknown shape degrades to "hidden
     * action" instead of a broken one.
     * @param {unknown} props - the slot props.
     * @returns {string | null} an absolute path, or null.
     */
    function findPathInProps(props) {
      const looksLikePath = (value) => typeof value === 'string'
        && value.length > 1
        && !value.includes('\n')
        && (/^[a-zA-Z]:[\\/]/.test(value) || value.startsWith('/') || value.includes('\\'))
      if (props === null || typeof props !== 'object') return null
      for (const key of ['path', 'filePath', 'hostPath', 'absolutePath']) {
        if (looksLikePath(props[key])) return props[key]
      }
      for (const key of ['file', 'document', 'subject', 'tab', 'entry', 'node']) {
        const value = props[key]
        if (looksLikePath(value)) return value
        if (value !== null && typeof value === 'object') {
          for (const inner of ['path', 'filePath', 'hostPath', 'absolutePath']) {
            if (looksLikePath(value[inner])) return value[inner]
          }
        }
      }
      for (const value of Object.values(props)) {
        if (looksLikePath(value)) return value
      }
      return null
    }

    /**
     * Active translate seat, wired by `apply` through `ctx.locale.bind(NS)`. It
     * resolves the CURRENT language at call time, so a language switch needs no
     * re-registration; the fallback keeps identifiers readable before wiring.
     */
    let translate = null
    function translateText(key, params) {
      if (translate !== null) return translate(key, params)
      let text = typeof en[key] === 'string' ? en[key] : key
      if (params !== undefined) {
        for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
      }
      return text
    }

    /**
     * Build one translate function over the locale service, falling back to the
     * bundled dictionaries when the service does not know this namespace (or is
     * absent). A raw translation key never reaches the user as a label.
     * @param {unknown} rawBound - `ctx.locale.bind(NS)`, or anything else.
     * @returns {(key: string, params?: Record<string, unknown>) => string} translate.
     */
    function makeTranslate(rawBound) {
      const bound = typeof rawBound === 'function' ? rawBound : null
      return (key, params) => {
        let text = bound === null ? undefined : bound(key)
        if (typeof text !== 'string' || text === key) {
          text = typeof zh[key] === 'string' ? zh[key] : typeof en[key] === 'string' ? en[key] : key
        }
        if (params !== undefined) {
          for (const [name, value] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(value))
        }
        return text
      }
    }

    /** The translate seat a slot registration injects as `props.t`. */
    function panelTranslate(props) {
      return makeTranslate(props !== null && typeof props === 'object' && typeof props.t === 'function' ? props.t : translate)
    }

    /** Remembered workspace root, so the panel reopens where the user left it. */
    const ROOT_STORAGE_KEY = 'dsh.file-editor.root'
    function readStoredRoot() {
      try {
        return window.localStorage.getItem(ROOT_STORAGE_KEY) ?? ''
      } catch {
        return ''
      }
    }
    function storeRoot(value) {
      try {
        window.localStorage.setItem(ROOT_STORAGE_KEY, value)
      } catch {
        // Private mode or a blocked origin: the choice simply does not persist.
      }
    }

    /**
     * Turn a refused request into one line of copy. The Host answers a failure
     * class instead of a sentence so the text follows the active language.
     * @param {unknown} error - the value `call` threw.
     * @returns {string} localized failure text.
     */
    function messageOf(error) {
      const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : undefined
      if (code !== undefined) {
        const key = 'error.' + code
        const text = translateText(key, { detail: error !== null && typeof error === 'object' && typeof error.detail === 'string' ? error.detail : '' })
        if (text !== key) return text
      }
      const status = error !== null && typeof error === 'object' && typeof error.status === 'number' ? error.status : undefined
      if (status !== undefined) return translateText('error.unexpected', { status: String(status) })
      return translateText('error.unreachable')
    }

    /** Locale-change subscribers outside the slot render path. */
    const localeListeners = new Set()
    function notifyLocale() {
      for (const listener of [...localeListeners]) {
        try {
          listener()
        } catch {
          // One panel's failed re-render must not starve the others.
        }
      }
    }

    /** Re-render the calling panel when the active language changes. */
    function useLocaleSync() {
      const [, bump] = React.useReducer((value) => value + 1, 0)
      React.useEffect(() => {
        localeListeners.add(bump)
        return () => {
          localeListeners.delete(bump)
        }
      }, [bump])
    }

    /** Human byte size for the open file's metadata. */
    function formatBytes(value) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return ''
      if (value < 1024) return `${value} B`
      if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
      return `${(value / (1024 * 1024)).toFixed(1)} MB`
    }

    /** Last segment of a Windows or POSIX path. */
    function baseName(value) {
      const parts = String(value).split(/[\\/]/)
      return parts[parts.length - 1] === '' ? String(value) : parts[parts.length - 1]
    }

    /** Join one name onto a directory using that directory's own separator. */
    function joinPath(directory, name) {
      const trimmed = String(directory).replace(/[\\/]+$/, '')
      return trimmed + (trimmed.includes('\\') ? '\\' : '/') + name
    }

    /**
     * Same-origin JSON call. Never throws a raw fetch/parse error: callers
     * receive an Error carrying `code` and/or `status` for `messageOf`.
     */
    async function call(path, init) {
      let response
      try {
        response = await fetch(path, {
          ...(init === undefined ? {} : init),
          headers: { 'content-type': 'application/json', ...(init === undefined || init.headers === undefined ? {} : init.headers) },
          cache: 'no-store',
        })
      } catch {
        const error = new Error('unreachable')
        error.code = 'unreachable'
        throw error
      }
      const text = await response.text()
      let body
      try {
        body = text === '' ? undefined : JSON.parse(text)
      } catch {
        body = undefined
      }
      if (!response.ok) {
        const error = new Error('request-failed')
        error.status = response.status
        if (body !== null && typeof body === 'object') {
          if (typeof body.code === 'string') error.code = body.code
          if (typeof body.detail === 'string') error.detail = body.detail
        }
        throw error
      }
      return body
    }

    /**
     * Whether the Host half in memory predates the LF coordinate contract.
     *
     * The Host half runs in the profile's Node process and is only loaded when
     * that process starts (or the plugin reloads), while the Client half is
     * served fresh on every page refresh. Updating `annotations.js` on disk and
     * pressing F5 therefore leaves an OLD Host behind. Its `/version` route is
     * missing; a CRLF file then fails with the misleading "save the file first"
     * message because that Host slices the raw (CRLF) text with LF offsets.
     * Detecting it up front lets the panel say what actually has to happen:
     * restart DeepSeek Harness.
     * @type {boolean | null}
     */
    let hostIsLegacy = null

    /**
     * Ask the Host which offsets it speaks. A missing `/version` route is the
     * pre-fix Host, so the answer is cached either way.
     * @returns {Promise<boolean>} true when the Host still anchors on raw text.
     */
    async function hostIsStale() {
      if (hostIsLegacy !== null) return hostIsLegacy
      try {
        const data = await call(`${API}/version`)
        hostIsLegacy = !(data !== null && typeof data === 'object' && data.coordinates === 'lf')
      } catch {
        hostIsLegacy = true
      }
      return hostIsLegacy
    }

    /** Stylesheet owned by this panel; rendered as an element so unmounting removes it. */
    const PANEL_CSS = `
.dsh-fe-root { position: relative; display: flex; flex-direction: column; box-sizing: border-box; width: 100%; height: 100%; min-width: 0; min-height: 0; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; }
.dsh-fe-header { display: flex; align-items: center; gap: 10px; flex: none; padding: 14px 16px 12px; }
.dsh-fe-title { margin: 0; font-size: 16px; font-weight: 700; white-space: nowrap; }
.dsh-fe-tools { display: flex; align-items: center; gap: 8px; margin-left: auto; min-width: 0; }
.dsh-fe-select { height: 30px; max-width: 260px; box-sizing: border-box; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 13px; outline: none; }
.dsh-fe-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 10px; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 13px; font-family: inherit; white-space: nowrap; cursor: pointer; }
.dsh-fe-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dsh-fe-btn:disabled { opacity: 0.45; cursor: default; }
.dsh-fe-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-fe-btn-accent { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dsh-fe-btn-icon { width: 30px; padding: 0; }
.dsh-fe-body { display: flex; flex: 1 1 auto; min-height: 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.dsh-fe-side { display: flex; flex-direction: column; flex: none; width: 288px; min-width: 0; min-height: 0; border-right: 1px solid var(--dsw-alias-border-l1); }
.dsh-fe-nav { display: flex; align-items: center; gap: 6px; flex: none; padding: 10px 12px 8px; }
.dsh-fe-path { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; direction: ltr; }
.dsh-fe-filter { flex: none; padding: 0 12px 8px; }
.dsh-fe-input { box-sizing: border-box; width: 100%; height: 28px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; outline: none; }
.dsh-fe-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsh-fe-input:focus { border-color: var(--dsw-alias-brand-primary); }
.dsh-fe-list { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 0 6px 10px; }
.dsh-fe-row { display: flex; align-items: center; gap: 7px; padding: 5px 8px; border-radius: 6px; color: var(--dsw-alias-label-primary); cursor: pointer; user-select: none; }
.dsh-fe-row:hover { background: var(--dsw-alias-bg-layer-2); }
.dsh-fe-row[data-active="true"] { background: var(--dsw-alias-bg-layer-2); }
.dsh-fe-row-glyph { display: inline-flex; flex: none; color: var(--dsw-alias-label-tertiary); }
.dsh-fe-row-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-fe-row[data-dir="true"] .dsh-fe-row-name { color: var(--dsw-alias-label-primary); font-weight: 500; }
.dsh-fe-main { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; min-height: 0; }
.dsh-fe-editorhead { display: flex; align-items: center; gap: 8px; flex: none; padding: 9px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-fe-filename { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-fe-badge { flex: none; padding: 1px 6px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-state-warn-primary); font-size: 11px; }
.dsh-fe-meta { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; white-space: nowrap; }
.dsh-fe-editorhead .dsh-fe-tools { gap: 6px; }
.dsh-fe-textarea { flex: 1 1 auto; width: 100%; min-height: 0; box-sizing: border-box; resize: none; border: 0; outline: none; padding: 12px 16px 28px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 12.5px; line-height: 1.7; tab-size: 2; }
.dsh-fe-empty { display: flex; flex: 1 1 auto; align-items: center; justify-content: center; flex-direction: column; gap: 6px; padding: 24px; color: var(--dsw-alias-label-tertiary); text-align: center; }
.dsh-fe-notice { display: flex; align-items: center; gap: 8px; flex: none; min-height: 30px; padding: 4px 14px; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 12px; }
.dsh-fe-notice[data-kind="ok"] { color: var(--dsw-alias-state-success-primary); }
.dsh-fe-notice[data-kind="error"] { color: var(--dsw-alias-state-error-primary); }
.dsh-fe-notice[data-kind="info"] { color: var(--dsw-alias-label-secondary); }
.dsh-fe-pending { display: flex; align-items: center; gap: 8px; flex: none; padding: 6px 14px; background: var(--dsw-alias-bg-layer-2); border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 12px; }
.dsh-fe-pending-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsh-fe-hint { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dsh-fe-notes { display: flex; flex: none; flex-direction: column; width: 264px; min-width: 0; min-height: 0; border-left: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); position: relative; }
.dsh-fe-resizer { position: absolute; left: -3px; top: 0; bottom: 0; width: 6px; cursor: col-resize; z-index: 5; }
.dsh-fe-resizer:hover { background: var(--dsw-alias-brand-primary); opacity: 0.35; }
.dsh-fe-noteshead { display: flex; align-items: center; gap: 6px; flex: none; padding: 9px 10px 9px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-fe-notescount { font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-primary); white-space: nowrap; }
.dsh-fe-noteslist { display: flex; flex: 1 1 auto; flex-direction: column; gap: 8px; min-height: 0; overflow: auto; padding: 8px; }
.dsh-fe-notesempty { padding: 14px 12px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.6; }
.dsh-fe-note { display: flex; flex-direction: column; gap: 5px; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; }
.dsh-fe-note:hover { border-color: var(--dsw-alias-border-l2); }
.dsh-fe-note[data-active="true"] { border-color: var(--dsw-alias-brand-primary); }
.dsh-fe-note[data-status="resolved"] { opacity: 0.7; }
.dsh-fe-noterow { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.dsh-fe-noteline { font-size: 11px; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
.dsh-fe-chip { padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 16px; }
.dsh-fe-chip-warn { color: var(--dsw-alias-state-warn-primary); }
.dsh-fe-chip-error { color: var(--dsw-alias-state-error-primary); }
.dsh-fe-notequote { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
.dsh-fe-notetext { color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }
.dsh-fe-noteactions { display: flex; flex-wrap: wrap; gap: 2px; }
.dsh-fe-linkbtn { height: 22px; padding: 0 6px; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-tertiary); font-family: inherit; font-size: 11px; cursor: pointer; }
.dsh-fe-linkbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-fe-linkbtn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.dsh-fe-composer { display: flex; flex: none; flex-direction: column; gap: 6px; margin: 8px; padding: 9px; border: 1px solid var(--dsw-alias-brand-primary); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.dsh-fe-composerhead { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.dsh-fe-noteinput { box-sizing: border-box; width: 100%; min-height: 64px; padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12.5px; line-height: 1.5; outline: none; resize: vertical; }
.dsh-fe-noteinput:focus { border-color: var(--dsw-alias-brand-primary); }
.dsh-fe-composerrow { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.dsh-fe-check { display: flex; align-items: center; gap: 4px; margin-right: auto; color: var(--dsw-alias-label-tertiary); font-size: 11px; cursor: pointer; }
.dsh-fe-preview { flex: 1 1 auto; min-height: 0; margin: 0; overflow: auto; padding: 12px 16px 28px; color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 12.5px; line-height: 1.7; white-space: pre-wrap; word-break: break-word; }
.dsh-fe-mark { border-radius: 2px; background: rgba(31, 111, 235, 0.18); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); border-bottom: 2px solid var(--dsw-alias-brand-primary); color: inherit; padding: 1px 0; cursor: pointer; }
.dsh-fe-mark[data-active="true"] { background: rgba(31, 111, 235, 0.36); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent); }
.dsh-fe-mark-pending { background: rgba(31, 111, 235, 0.3); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, transparent); border-bottom: 2px dashed var(--dsw-alias-brand-primary); cursor: default; }
.dsh-fe-stack { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; }
.dsh-fe-stack .dsh-fe-backdrop, .dsh-fe-stack .dsh-fe-textarea { position: absolute; top: 0; left: 0; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 12px 16px 28px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 12.5px; line-height: 1.7; letter-spacing: 0; tab-size: 2; white-space: pre; }
.dsh-fe-backdrop { overflow: hidden; color: var(--dsw-alias-label-primary); pointer-events: none; }
.dsh-fe-stack .dsh-fe-textarea { border: 0; outline: none; resize: none; background: transparent; color: transparent; caret-color: var(--dsw-alias-label-primary); overflow: auto; }
.dsh-fe-stack .dsh-fe-textarea::selection { background: rgba(31, 111, 235, 0.28); }
.dsh-fe-notesfoot { flex: none; padding: 6px 10px 8px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.5; }
`

    /** Small folder/page glyph for one listing row. */
    function EntryIcon(props) {
      return h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        props.dir
          ? h('path', { d: 'M1.8 4.2h4.1l1.3 1.6h7v7.2H1.8z' })
          : h('path', { d: 'M3.6 1.9h5.2l3.6 3.6v8.6H3.6zM8.6 1.9v3.7h3.7' })
      )
    }

    /** The sidebar row glyph the shell draws at its own size. */
    function PanelIcon(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? props.size : 16
      return h('svg', {
        viewBox: '0 0 16 16', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M2.8 2.4h6l3.6 3.6v7.6H2.8z' }),
        h('path', { d: 'M8.6 2.4v3.8h3.8' }),
        h('path', { d: 'M5 9.2h4.4M5 11.4h2.8' })
      )
    }

    /** How many characters of the passage head/tail the card carries. */
    const CARD_HEAD_CHARS = 10
    const CARD_TAIL_CHARS = 10

    /** 1-based, inclusive range a person reads: `L40:1–L41:11`. */
    function annotationRangeLabel(item, t) {
      const startLine = Number.isInteger(item.startLine) ? item.startLine : 1
      const startColumn = Number.isInteger(item.startColumn) ? item.startColumn : 1
      const endLine = Number.isInteger(item.endLine) ? item.endLine : startLine
      const endColumn = Math.max(1, (Number.isInteger(item.endColumn) ? item.endColumn : 1) - 1)
      return t('annotations.range', {
        start: startLine,
        sc: startColumn,
        end: endLine,
        ec: endColumn,
      })
    }

    /**
     * The hidden descriptor carried by one annotation card. It intentionally
     * omits the full quote: the agent gets the exact range, a short head/tail
     * for matching, and the note, while the composer only shows a card.
     * @param {string} target - absolute file path.
     * @param {Record<string, any>} item - annotation view from `/notes/all`.
     * @returns {Record<string, any>} the descriptor.
     */
    function annotationCardOf(target, item) {
      const quote = typeof item.quote === 'string' ? item.quote : ''
      const chars = Array.from(quote)
      const head = chars.slice(0, CARD_HEAD_CHARS).join('')
      const tail = chars.length > CARD_HEAD_CHARS ? chars.slice(-CARD_TAIL_CHARS).join('') : ''
      const startLine = Number.isInteger(item.startLine) ? item.startLine : 1
      const startColumn = Number.isInteger(item.startColumn) ? item.startColumn : 1
      const endLine = Number.isInteger(item.endLine) ? item.endLine : startLine
      const endColumn = Number.isInteger(item.endColumn) ? item.endColumn : startColumn + 1
      return {
        kind: 'dsh-annotation',
        version: 1,
        annotationId: typeof item.id === 'string' ? item.id : String(item.id ?? ''),
        path: target,
        file: baseName(target),
        start: { line: startLine, column: startColumn },
        end: { line: endLine, column: endColumn },
        endInclusive: { line: endLine, column: Math.max(1, endColumn - 1) },
        offsets: {
          start: Number.isInteger(item.start) ? item.start : 0,
          end: Number.isInteger(item.end) ? item.end : 0,
        },
        head,
        tail,
        note: typeof item.note === 'string' ? item.note : '',
        anchor: typeof item.anchor === 'string' ? item.anchor : 'unknown',
        annotationKind: item.kind === 'highlight' ? 'highlight' : 'note',
        status: item.status === 'resolved' ? 'resolved' : 'open',
        author: item.author === 'ai' ? 'ai' : 'user',
      }
    }

    /** Markdown body of the hidden annotation descriptor. */
    function annotationCardText(card) {
      return [
        '# DSH annotation card',
        '',
        '```json',
        JSON.stringify(card, null, 2),
        '```',
        '',
        `Target: ${card.path}`,
        `Range: L${card.start.line}:${card.start.column}–L${card.endInclusive.line}:${card.endInclusive.column}`,
        '',
        'This card points at a passage in the target file. Read that range and use the head/tail hints to confirm the passage; the card does not repeat the full text.',
        '',
      ].join('\n')
    }

    /**
     * Visible attachment name for one card. The native rail shows the file name,
     * so it stays deliberately generic: the path and line range live only inside
     * the descriptor, behind the card, where the model reads them.
     */
    function annotationCardFileName(card) {
      const suffix = String(card.annotationId).replace(/[^a-zA-Z0-9]/g, '').slice(-4) || 'note'
      return `批注卡-${suffix}.md`.slice(0, 120)
    }

    /** Copy text without letting a missing clipboard reject the caller. */
    async function copyPlainText(text) {
      try {
        if (typeof navigator === 'undefined' || navigator.clipboard === undefined) return false
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        return false
      }
    }

    /**
     * Composer entry: the annotation list that used to be a permanent strip.
     * The button takes the old file-editor seat; the panel is a fixed popover
     * anchored to it, so it never competes with the composer dock.
     */
    function AnnotationsLauncher(props) {
      const t = panelTranslate(props)
      useLocaleSync()
      const [open, setOpen] = React.useState(false)
      const [files, setFiles] = React.useState([])
      const [busy, setBusy] = React.useState(false)
      const [message, setMessage] = React.useState('')
      const [stale, setStale] = React.useState(false)
      const [inserting, setInserting] = React.useState('')
      const [panelStyle, setPanelStyle] = React.useState({ left: 12, top: 12, width: 380, visibility: 'hidden' })
      const alive = React.useRef(true)
      const buttonRef = React.useRef(null)
      const panelRef = React.useRef(null)

      const load = React.useCallback(async () => {
        setBusy(true)
        try {
          const data = await call(`${API}/notes/all`)
          if (!alive.current) return
          setFiles(Array.isArray(data.files) ? data.files : [])
          setMessage('')
        } catch (error) {
          if (alive.current) setMessage(translateText('annotations.loadFailed', { detail: messageOf(error) }))
        } finally {
          if (alive.current) setBusy(false)
        }
      }, [])

      React.useEffect(() => {
        alive.current = true
        void load()
        void hostIsStale().then((value) => {
          if (alive.current) setStale(value)
        })
        return () => {
          alive.current = false
        }
      }, [load])

      React.useEffect(() => {
        if (open) void load()
      }, [open, load])

      const place = React.useCallback(() => {
        const button = buttonRef.current
        if (button === null || typeof window === 'undefined') return
        const rect = button.getBoundingClientRect()
        const viewportWidth = window.innerWidth || 1024
        const viewportHeight = window.innerHeight || 768
        const width = Math.min(420, Math.max(280, viewportWidth - 24))
        const height = panelRef.current?.offsetHeight || 360
        const left = Math.max(12, Math.min(rect.left, viewportWidth - width - 12))
        let top = rect.top - height - 8
        if (top < 12) top = Math.min(viewportHeight - height - 12, rect.bottom + 8)
        if (top < 12) top = 12
        setPanelStyle({ left, top, width, visibility: 'visible' })
      }, [])

      React.useLayoutEffect(() => {
        if (!open) return undefined
        place()
        const frame = window.requestAnimationFrame(place)
        return () => window.cancelAnimationFrame(frame)
      }, [open, files, busy, message, place])

      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (buttonRef.current?.contains(target) === true || panelRef.current?.contains(target) === true) return
          setOpen(false)
        }
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false)
        }
        const onReposition = () => place()
        document.addEventListener('mousedown', onPointerDown)
        document.addEventListener('keydown', onKeyDown)
        window.addEventListener('resize', onReposition)
        window.addEventListener('scroll', onReposition, true)
        return () => {
          document.removeEventListener('mousedown', onPointerDown)
          document.removeEventListener('keydown', onKeyDown)
          window.removeEventListener('resize', onReposition)
          window.removeEventListener('scroll', onReposition, true)
        }
      }, [open, place])

      const total = files.reduce((sum, file) => sum + (Array.isArray(file.items) ? file.items.length : 0), 0)

      const toggle = () => {
        if (typeof props.sessionId === 'string' && props.sessionId !== '') lastSessionId = props.sessionId
        setOpen((value) => !value)
      }

      const openFile = (target) => {
        if (typeof props.sessionId === 'string' && props.sessionId !== '') lastSessionId = props.sessionId
        if (typeof props.openEditor === 'function') props.openEditor(target)
        setOpen(false)
      }

      const insertCard = async (target, item) => {
        if (stale) {
          setMessage(t('annotations.stale'))
          return
        }
        const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
        if (sessionId === '') {
          setMessage(t('annotations.noSession'))
          return
        }
        const card = annotationCardOf(target, item)
        const api = typeof props.draftApi === 'function' ? props.draftApi() : null
        const fallback = async () => {
          const ok = await copyPlainText(annotationCardText(card))
          setMessage(ok ? t('annotations.copied') : t('annotations.copyFailed'))
        }
        if (api === null || typeof api.createDrafts !== 'function' || props.inputActions === undefined || typeof props.inputActions.addAttachments !== 'function') {
          await fallback()
          return
        }
        const FileCtor = typeof window !== 'undefined' && typeof window.File === 'function'
          ? window.File
          : typeof File === 'function' ? File : undefined
        if (typeof FileCtor !== 'function') {
          await fallback()
          return
        }
        const file = new FileCtor([annotationCardText(card)], annotationCardFileName(card), { type: 'text/markdown' })
        setInserting(`${target}#${item.id}`)
        try {
          const drafts = api.createDrafts(sessionId, [file])
          const ids = (Array.isArray(drafts) ? drafts : []).map((draft) => draft.id).filter((id) => typeof id === 'string')
          if (ids.length === 0) {
            await fallback()
            return
          }
          if (!props.inputActions.addAttachments(ids)) {
            if (typeof api.releaseDraftAttachments === 'function') api.releaseDraftAttachments(drafts)
            setMessage(t('annotations.cardFailed'))
            return
          }
          setMessage(t('annotations.cardAdded'))
          setOpen(false)
        } catch {
          setMessage(t('annotations.cardFailed'))
        } finally {
          setInserting('')
        }
      }

      const head = h('div', { className: 'dsh-ann-head' },
        h('span', { className: 'dsh-ann-title' }, t('annotations.panelTitle')),
        h('span', { className: 'dsh-ann-count' }, t('annotations.count', { n: total })),
        h('span', { className: 'dsh-ann-spacer' }),
        h('button', { type: 'button', className: 'dsh-ann-link', disabled: busy, onClick: () => { void load() } }, t('annotations.refresh')),
        h('button', { type: 'button', className: 'dsh-ann-link', onClick: () => setOpen(false), 'aria-label': t('annotations.close') }, '×'))

      const rows = files.map((file) => {
        const items = Array.isArray(file.items) ? file.items : []
        return h('div', { key: file.path, className: 'dsh-ann-group' },
          h('div', { className: 'dsh-ann-group-head', title: file.path }, baseName(file.path)),
          items.map((item) => {
            const key = `${file.path}#${item.id}`
            return h('div', {
              key,
              className: 'dsh-ann-row',
              role: 'button',
              tabIndex: 0,
              title: t('annotations.openFile'),
              onClick: () => openFile(file.path),
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  openFile(file.path)
                }
              },
            },
            h('div', { className: 'dsh-ann-row-head' },
              h('span', { className: 'dsh-ann-range' }, annotationRangeLabel(item, t)),
              h('span', { className: 'dsh-ann-actions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-ann-link dsh-ann-insert',
                  disabled: stale || inserting !== '',
                  onClick: (event) => {
                    event.stopPropagation()
                    void insertCard(file.path, item)
                  },
                }, inserting === key ? t('state.loading') : t('annotations.insertCard')),
                h('button', {
                  type: 'button',
                  className: 'dsh-ann-link',
                  onClick: (event) => {
                    event.stopPropagation()
                    openFile(file.path)
                  },
                }, t('annotations.openFile')))),
            h('div', { className: 'dsh-ann-note' }, typeof item.note === 'string' && item.note !== '' ? item.note : t('annotations.noteEmpty')))
          }))
      })

      const body = [
        stale ? h('div', { key: 'stale', className: 'dsh-ann-warn' }, t('annotations.stale')) : null,
        h('div', { key: 'list', className: 'dsh-ann-list' },
          busy && files.length === 0 ? h('div', { className: 'dsh-ann-empty' }, t('state.loading')) : null,
          !busy && total === 0 ? h('div', { className: 'dsh-ann-empty' }, t('annotations.empty')) : null,
          rows),
        message === '' ? null : h('div', { key: 'message', className: 'dsh-ann-msg' }, message),
      ]

      const panel = !open ? null : h('div', {
        ref: panelRef,
        className: 'dsh-ann-panel',
        role: 'dialog',
        'aria-label': t('annotations.panelTitle'),
        tabIndex: -1,
        style: panelStyle,
      }, head, body)

      return h('div', { className: 'dsh-ann' },
        h('style', { key: 'dsh-ann-style' }, ANNOTATIONS_CSS),
        h('button', {
          ref: buttonRef,
          type: 'button',
          className: 'dsh-ann-button',
          title: t('annotations.button'),
          'aria-label': t('annotations.button'),
          'aria-haspopup': 'dialog',
          'aria-expanded': open ? 'true' : 'false',
          onClick: toggle,
        },
        h('svg', {
          viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        },
          h('path', { d: 'M3.2 2.6h9.6v10.8H3.2zM5.6 5.8h5M5.6 8.2h5M5.6 10.6h3' })),
        h('span', null, t('annotations.button')),
        total > 0 ? h('span', { className: 'dsh-ann-badge' }, String(total)) : null),
        panel)
    }

    /** Keep one broken composer entry from taking down the whole input bar. */
    class EntryBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { failed: false }
      }

      static getDerivedStateFromError() {
        return { failed: true }
      }

      componentDidCatch(error) {
        console.warn('dsh-file-editor: composer entry failed', error)
      }

      render() {
        if (this.state.failed) return null
        return this.props.children
      }
    }

    /** Composer annotation presentation (self-contained). */
    const ANNOTATIONS_CSS = `
.dsh-ann { position: relative; display: inline-flex; align-items: center; flex: none; }
.dsh-ann-button { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 12px; line-height: 1; white-space: nowrap; cursor: pointer; flex: none; }
.dsh-ann-button:hover, .dsh-ann-button[aria-expanded="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-ann-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 8px; background: var(--dsw-alias-state-business-primary, #2563eb); color: #fff; font-size: 10px; line-height: 1; box-sizing: border-box; }
.dsh-ann-panel { position: fixed; z-index: 80; display: flex; flex-direction: column; box-sizing: border-box; max-height: min(62vh, 460px); overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1)); box-shadow: 0 12px 40px rgba(15, 23, 42, 0.18); color: var(--dsw-alias-label-primary); }
.dsh-ann-head { display: flex; align-items: center; gap: 8px; flex: none; padding: 8px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-ann-title { font-size: 13px; font-weight: 600; }
.dsh-ann-count { color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dsh-ann-spacer { flex: 1 1 auto; }
.dsh-ann-link { height: 22px; padding: 0 6px; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-tertiary); font-family: inherit; font-size: 11px; cursor: pointer; }
.dsh-ann-link:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-ann-link:disabled { opacity: .5; cursor: default; }
.dsh-ann-warn { flex: none; margin: 8px 10px 0; padding: 7px 8px; border-radius: 7px; background: rgba(180, 83, 9, .10); color: #b45309; font-size: 11px; line-height: 1.45; }
.dsh-ann-list { display: flex; flex-direction: column; gap: 10px; min-height: 0; padding: 8px; overflow: auto; }
.dsh-ann-group { display: flex; flex-direction: column; gap: 5px; }
.dsh-ann-group-head { padding: 0 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.dsh-ann-row { display: flex; flex-direction: column; gap: 4px; padding: 8px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; }
.dsh-ann-row:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.dsh-ann-row:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #2563eb); outline-offset: 1px; }
.dsh-ann-row-head { display: flex; align-items: center; gap: 6px; }
.dsh-ann-range { flex: 1 1 auto; min-width: 0; color: #1d4ed8; font-family: Consolas, var(--dsw-font-family-mono, monospace); font-size: 10.5px; white-space: nowrap; }
.dsh-ann-actions { display: flex; align-items: center; gap: 2px; flex: none; }
.dsh-ann-insert { color: #1d4ed8; font-weight: 600; }
.dsh-ann-note { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; white-space: pre-wrap; word-break: break-word; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dsh-ann-empty { padding: 12px 4px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.5; }
.dsh-ann-msg { flex: none; padding: 7px 10px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.45; }
`

    /**
     * Shared compact toolbar button used by the right Sidebar's seats, so the
     * file browser and the document preview both lead into the editor.
     */
    function ToolbarAction(props) {
      const t = panelTranslate(props)
      useLocaleSync()
      const [hover, setHover] = React.useState(false)
      const label = typeof props.label === 'string' ? props.label : t('entry.label')
      return h('button', {
        type: 'button',
        title: label,
        'aria-label': label,
        onClick: () => {
          if (typeof props.onActivate === 'function') props.onActivate()
        },
        onMouseEnter: () => setHover(true),
        onMouseLeave: () => setHover(false),
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          height: 26,
          padding: '0 8px',
          border: '1px solid var(--dsw-alias-border-l2)',
          borderRadius: 6,
          background: hover ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
          color: 'var(--dsw-alias-label-secondary)',
          fontFamily: 'inherit',
          fontSize: 12,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          cursor: 'pointer',
          flex: 'none',
        },
      },
      h('svg', {
        viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M2.6 13.4l.9-3.1 7.1-7.1 2.2 2.2-7.1 7.1zM9.7 4.1l2.2 2.2' })),
      h('span', null, label))
    }

    /** Files-tab header action: open the editor panel as-is. */
    function OpenEditorAction(props) {
      const t = panelTranslate(props)
      return h(ToolbarAction, { t, label: t('entry.label'), onActivate: props.open })
    }

    /**
     * Document-preview action: open the previewed file in the editor. Renders
     * nothing when the slot's props carry no recognizable path, so an unknown
     * contract degrades to an absent button rather than a dead one.
     */
    function EditFileAction(props) {
      const t = panelTranslate(props)
      const target = findPathInProps(props)
      if (target === null) return null
      return h(ToolbarAction, { t, label: t('btn.editFile'), onActivate: () => {
        if (typeof props.open === 'function') props.open(target)
      } })
    }

    /**
     * Decode a document resource address into a filesystem path.
     * @param {unknown} address - the renderer's `resourceAddress`.
     * @returns {string | null} a path the Host routes accept, or null.
     */
    function pathFromAddress(address) {
      if (typeof address !== 'string' || address === '') return null
      let value = address.trim()
      if (/^file:\/\//i.test(value)) {
        value = value.replace(/^file:\/\//i, '')
        if (/^\/[a-zA-Z]:/.test(value)) value = value.slice(1)
      } else if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value)) {
        const rest = value.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '')
        const slash = rest.indexOf('/')
        value = slash >= 0 ? rest.slice(slash) : rest
      }
      try {
        value = decodeURIComponent(value)
      } catch {
        // Keep the raw form when it is not valid percent-encoding.
      }
      if (/^\/[a-zA-Z]:/.test(value)) value = value.slice(1)
      return value === '' ? null : value
    }

    /** Best-effort plain text of a document body's `content` prop. */
    function contentText(content) {
      if (typeof content === 'string') return content
      if (content !== null && typeof content === 'object') {
        if (typeof content.text === 'string') return content.text
        if (typeof content.value === 'string') return content.value
        if (typeof content.chunks === 'object' && content.chunks !== null) return ''
      }
      return ''
    }

    /**
     * Editable body for the right Sidebar's document tab (text and code
     * renderers). It replaces the read-only preview for those two types: the
     * file is read through the editor's Host routes, edited in place with the
     * annotations highlighted underneath, and saved back with the same routes.
     */
    function SidebarDocumentEditor(props) {
      const t = panelTranslate(props)
      useLocaleSync()
      const target = pathFromAddress(props === null || props === undefined ? undefined : props.resourceAddress) ?? findPathInProps(props)
      const alive = React.useRef(true)
      React.useEffect(() => () => {
        alive.current = false
      }, [])

      const [draft, setDraft] = React.useState('')
      const [saved, setSaved] = React.useState('')
      const [eol, setEol] = React.useState('lf')
      const [meta, setMeta] = React.useState(null)
      const [failure, setFailure] = React.useState('')
      const [busy, setBusy] = React.useState(false)
      const [notes, setNotes] = React.useState([])
      const [selection, setSelection] = React.useState(null)
      const [composer, setComposer] = React.useState(null)
      const [message, setMessage] = React.useState('')
      const textareaRef = React.useRef(null)
      const backdropRef = React.useRef(null)
      const inputRef = React.useRef(null)
      const dirty = meta !== null && draft !== saved

      const loadNotes = async () => {
        if (target === null) return
        try {
          const data = await call(`${API}/notes?path=${encodeURIComponent(target)}`)
          if (!alive.current) return
          setNotes(Array.isArray(data.items) ? data.items : [])
        } catch {
          // Notes are secondary; the editor stays usable without them.
        }
      }

      const load = async () => {
        if (target === null) {
          setFailure(t('editor.noRootHint'))
          return
        }
        setBusy(true)
        setFailure('')
        try {
          const data = await call(`${API}/read?path=${encodeURIComponent(target)}`)
          if (!alive.current) return
          const raw = typeof data.content === 'string' ? data.content : ''
          // Same LF buffer contract as the floating editor: the textarea
          // normalizes line endings, and annotation offsets are LF offsets.
          const text = raw.replace(/\r\n?/g, '\n')
          const fileEol = data.eol === 'crlf' || raw.includes('\r\n') ? 'crlf' : 'lf'
          setDraft(text)
          setSaved(text)
          setEol(fileEol)
          setMeta({ size: data.size, mtimeMs: data.mtimeMs })
          void loadNotes()
        } catch (error) {
          if (!alive.current) return
          setFailure(messageOf(error))
        } finally {
          if (alive.current) setBusy(false)
        }
      }

      React.useEffect(() => {
        void load()
      }, [target])

      const save = async () => {
        if (target === null || busy) return false
        setBusy(true)
        try {
          const payloadText = eol === 'crlf' ? draft.replace(/\n/g, '\r\n') : draft
          const data = await call(`${API}/write`, { method: 'POST', body: JSON.stringify({ path: target, content: payloadText }) })
          if (!alive.current) return false
          setSaved(draft)
          setMeta({ size: data.size, mtimeMs: data.mtimeMs })
          setMessage(t('notice.saved', { name: baseName(target) }))
          void loadNotes()
          return true
        } catch (error) {
          if (alive.current) setMessage(messageOf(error))
          return false
        } finally {
          if (alive.current) setBusy(false)
        }
      }

      const readSelection = () => {
        const node = textareaRef.current
        if (node === null) return null
        const start = node.selectionStart
        const end = node.selectionEnd
        if (typeof start !== 'number' || typeof end !== 'number' || start === end) return null
        return { start: Math.min(start, end), end: Math.max(start, end) }
      }

      const beginAdd = async () => {
        const range = readSelection() ?? selection
        if (range === null) {
          setMessage(t('error.missing-quote'))
          return
        }
        // A Host that has not been restarted still reads the raw file; on a
        // CRLF document that makes every multi-line selection fail later with
        // a misleading "save the file first" message. Say what really helps.
        if (eol === 'crlf' && (await hostIsStale())) {
          setMessage(t('error.host-stale'))
          return
        }
        const quote = draft.slice(range.start, range.end)
        if (quote.trim() === '') {
          setMessage(t('error.missing-quote'))
          return
        }
        setComposer({ start: range.start, end: range.end, quote, note: '' })
        requestAnimationFrame(() => {
          if (inputRef.current !== null) inputRef.current.focus()
        })
      }

      const saveComposer = async () => {
        if (composer === null || target === null || busy) return
        if (composer.note.trim() === '') {
          setMessage(t('error.empty-note'))
          return
        }
        setBusy(true)
        try {
          // The annotation offsets describe the buffer; without the write
          // landing they would describe text the agent cannot read.
          if (dirty && !(await save())) return
          await call(`${API}/notes`, {
            method: 'POST',
            body: JSON.stringify({ path: target, start: composer.start, end: composer.end, quote: composer.quote, note: composer.note, kind: 'note' }),
          })
          if (!alive.current) return
          setComposer(null)
          setMessage(t('notice.noteSaved'))
          await loadNotes()
        } catch (error) {
          if (alive.current) setMessage(messageOf(error))
        } finally {
          if (alive.current) setBusy(false)
        }
      }

      const removeNote = async (item) => {
        if (target === null) return
        try {
          await call(`${API}/notes?path=${encodeURIComponent(target)}&id=${encodeURIComponent(item.id)}`, { method: 'DELETE' })
          if (alive.current) await loadNotes()
        } catch (error) {
          if (alive.current) setMessage(messageOf(error))
        }
      }

      const toggleNote = async (item) => {
        if (target === null) return
        try {
          await call(`${API}/notes`, {
            method: 'POST',
            body: JSON.stringify({ path: target, id: item.id, status: item.status === 'resolved' ? 'open' : 'resolved' }),
          })
          if (alive.current) await loadNotes()
        } catch (error) {
          if (alive.current) setMessage(messageOf(error))
        }
      }

      const locate = (item) => {
        requestAnimationFrame(() => {
          const node = textareaRef.current
          if (node === null) return
          node.focus()
          node.setSelectionRange(item.start, item.end)
          const style = window.getComputedStyle(node)
          const lineHeight = Number.parseFloat(style.lineHeight) || 20
          node.scrollTop = Math.max(0, (Math.max(1, item.startLine) - 1) * lineHeight - node.clientHeight / 3)
          setSelection({ start: item.start, end: item.end })
        })
      }

      const styleTag = h('style', { key: 'dsh-sbe-style' }, SIDEBAR_CSS)

      if (target === null) {
        return h('div', { className: 'dsh-sbe' }, styleTag,
          h('div', { className: 'dsh-sbe-empty' }, failure === '' ? t('editor.noRootHint') : failure))
      }

      if (failure !== '' && meta === null) {
        const fallback = contentText(props === null || props === undefined ? undefined : props.content)
        return h('div', { className: 'dsh-sbe' }, styleTag,
          h('div', { className: 'dsh-sbe-bar' },
            h('span', { className: 'dsh-sbe-meta', title: target }, baseName(target)),
            h('div', { className: 'dsh-sbe-tools' },
              h('button', { type: 'button', className: 'dsh-sbe-btn', onClick: () => { void load() } }, t('btn.reload')))),
          h('div', { className: 'dsh-sbe-msg' }, failure),
          fallback === '' ? null : h('pre', { className: 'dsh-sbe-readonly' }, fallback))
      }

      const marked = markedNodes(draft, notes, null, () => {}, composer === null ? null : { start: composer.start, end: composer.end })

      return h('div', { className: 'dsh-sbe' }, styleTag,
        h('div', { className: 'dsh-sbe-bar' },
          h('span', { className: 'dsh-sbe-meta', title: target }, `${baseName(target)}${dirty ? ' •' : ''}`),
          h('div', { className: 'dsh-sbe-tools' },
            h('button', { type: 'button', className: 'dsh-sbe-btn', disabled: busy || selection === null, onClick: beginAdd }, t('btn.addNote')),
            h('button', { type: 'button', className: 'dsh-sbe-btn', disabled: busy, onClick: () => { void load() } }, t('btn.reload')),
            h('button', { type: 'button', className: 'dsh-sbe-btn dsh-sbe-btn-accent', disabled: busy || !dirty, onClick: () => { void save() } }, busy ? t('state.saving') : t('btn.save')))),
        h('div', { className: 'dsh-sbe-stack' },
          h('div', { className: 'dsh-sbe-backdrop', ref: backdropRef, 'aria-hidden': true }, marked),
          h('textarea', {
            ref: textareaRef,
            className: 'dsh-sbe-textarea',
            value: draft,
            spellCheck: false,
            wrap: 'off',
            autoComplete: 'off',
            autoCorrect: 'off',
            autoCapitalize: 'off',
            onChange: (event) => setDraft(event.target.value),
            onSelect: () => setSelection(readSelection()),
            onMouseUp: () => setSelection(readSelection()),
            onKeyUp: () => setSelection(readSelection()),
            onScroll: (event) => {
              const backdrop = backdropRef.current
              if (backdrop === null) return
              backdrop.scrollTop = event.currentTarget.scrollTop
              backdrop.scrollLeft = event.currentTarget.scrollLeft
            },
            onKeyDown: (event) => {
              if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 's') {
                event.preventDefault()
                void save()
              }
            },
          })),
        composer === null ? null : h('div', { className: 'dsh-sbe-composer' },
          h('div', { className: 'dsh-sbe-notequote', title: composer.quote }, composer.quote.length > 90 ? `${composer.quote.slice(0, 90)}…` : composer.quote),
          h('textarea', {
            ref: inputRef,
            className: 'dsh-sbe-input',
            rows: 2,
            value: composer.note,
            placeholder: t('placeholder.note'),
            spellCheck: false,
            onChange: (event) => setComposer({ ...composer, note: event.target.value }),
            onKeyDown: (event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                setComposer(null)
              }
            },
          }),
          h('div', { className: 'dsh-sbe-row' },
            h('button', { type: 'button', className: 'dsh-sbe-btn dsh-sbe-btn-accent', disabled: busy, onClick: () => { void saveComposer() } }, t('btn.saveNote')),
            h('button', { type: 'button', className: 'dsh-sbe-btn', onClick: () => setComposer(null) }, t('btn.cancel')))),
        notes.length === 0 ? null : h('div', { className: 'dsh-sbe-notes' },
          notes.map((item) => h('div', { key: item.id, className: 'dsh-sbe-note', draggable: true, title: t('notes.dragHint'),
            onDragStart: (event) => {
              const data = event.dataTransfer
              if (data === null) return
              const lines = item.startLine === item.endLine ? `L${item.startLine}` : `L${item.startLine}-${item.endLine}`
              data.setData('text/plain', `@"${target}" ${lines}\n> ${item.quote}${item.note === '' ? '' : `\n批注：${item.note}`}`)
              data.effectAllowed = 'copy'
            } },
          h('span', { className: 'dsh-sbe-notequote', title: `${item.quote}\n\n${item.note}` },
            `${item.startLine === item.endLine ? `L${item.startLine}` : `L${item.startLine}-${item.endLine}`} · ${item.note === '' ? item.quote : item.note}`),
          h('span', { className: 'dsh-sbe-noteactions' },
            h('button', { type: 'button', className: 'dsh-sbe-link', onClick: () => locate(item) }, t('btn.locate')),
            h('button', { type: 'button', className: 'dsh-sbe-link', onClick: () => { void toggleNote(item) } }, item.status === 'resolved' ? t('btn.reopen') : t('btn.resolve')),
            h('button', { type: 'button', className: 'dsh-sbe-link', onClick: () => { void removeNote(item) } }, t('btn.remove')))))),
        message === '' ? null : h('div', { className: 'dsh-sbe-msg' }, message))
    }

    /** Right-Sidebar document body styles (self-contained; the tab may be the only surface). */
    const SIDEBAR_CSS = `.dsh-sbe { display: flex; flex-direction: column; box-sizing: border-box; width: 100%; height: 100%; min-height: 0; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 12.5px; }
.dsh-sbe-bar { display: flex; align-items: center; gap: 6px; flex: none; padding: 6px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.dsh-sbe-meta { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dsh-sbe-tools { display: flex; align-items: center; gap: 5px; flex: none; }
.dsh-sbe-btn { height: 26px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; white-space: nowrap; cursor: pointer; }
.dsh-sbe-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dsh-sbe-btn:disabled { opacity: 0.45; cursor: default; }
.dsh-sbe-btn-accent { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dsh-sbe-stack { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; }
.dsh-sbe-backdrop, .dsh-sbe-textarea { position: absolute; top: 0; left: 0; box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 10px 14px 22px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 12.5px; line-height: 1.65; tab-size: 2; white-space: pre; }
.dsh-sbe-backdrop { overflow: hidden; color: var(--dsw-alias-label-primary); pointer-events: none; }
.dsh-sbe-mark { border-radius: 2px; background: rgba(31, 111, 235, 0.2); border-bottom: 2px solid var(--dsw-alias-brand-primary); }
.dsh-sbe-mark-pending { background: rgba(31, 111, 235, 0.32); border-bottom: 2px dashed var(--dsw-alias-brand-primary); }
.dsh-sbe-textarea { border: 0; outline: none; resize: none; background: transparent; color: transparent; caret-color: var(--dsw-alias-label-primary); overflow: auto; }
.dsh-sbe-textarea::selection { background: rgba(31, 111, 235, 0.28); }
.dsh-fe-mark { border-radius: 2px; background: rgba(31, 111, 235, 0.18); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); border-bottom: 2px solid var(--dsw-alias-brand-primary); color: inherit; }
.dsh-sbe-notes { flex: none; max-height: 34%; overflow: auto; border-top: 1px solid var(--dsw-alias-border-l1); }
.dsh-sbe-note { display: flex; align-items: center; gap: 6px; padding: 5px 10px; border-bottom: 1px solid var(--dsw-alias-border-l1); cursor: grab; }
.dsh-sbe-note:hover { background: var(--dsw-alias-bg-layer-2); }
.dsh-sbe-notequote { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.dsh-sbe-noteactions { display: flex; gap: 3px; flex: none; }
.dsh-sbe-link { height: 20px; padding: 0 5px; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font-family: inherit; font-size: 11px; cursor: pointer; }
.dsh-sbe-link:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.dsh-sbe-composer { display: flex; flex: none; flex-direction: column; gap: 5px; padding: 8px 10px; border-top: 1px solid var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-1); }
.dsh-sbe-input { box-sizing: border-box; width: 100%; min-height: 52px; padding: 5px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 5px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; line-height: 1.5; outline: none; resize: vertical; }
.dsh-sbe-row { display: flex; gap: 6px; align-items: center; }
.dsh-sbe-msg { flex: none; padding: 4px 10px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.dsh-sbe-empty { padding: 18px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.6; }
.dsh-sbe-readonly { flex: 1 1 auto; min-height: 0; margin: 0; overflow: auto; padding: 10px 14px; white-space: pre; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-size: 12.5px; line-height: 1.65; color: var(--dsw-alias-label-primary); }
`

    /**
     * Error boundary around the editable document body. A render failure in the
     * tab must stay inside the tab: the tab shows one line, the shell and every
     * other seat keep rendering.
     */
    class DocumentBodyBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { failed: false }
      }

      static getDerivedStateFromError() {
        return { failed: true }
      }

      render() {
        if (this.state.failed) {
          const message = this.props.message
          return h('div', { className: 'dsh-sbe' },
            h('style', { key: 'dsh-sbe-boundary-style' }, SIDEBAR_CSS),
            h('div', { className: 'dsh-sbe-empty' }, message))
        }
        return this.props.children
      }
    }

    /**
     * `sidebar.right.tab.document` replacement for the `text` implementation:
     * editable body, error-bounded, with the read-only content the preview
     * already fetched as its fallback.
     */
    function SafeTextDocumentBody(props) {
      const t = panelTranslate(props)
      return h(DocumentBodyBoundary, { message: t('sidebar.failed') },
        h(SidebarDocumentEditor, props))
    }

    /**
     * Concave right edge of the vertical file-editor tab. The middle control
     * point sits 8px left of the top/bottom edge, so the edge bows inward while
     * leaving the 12px label comfortably inside the shape.
     */
    const TAB_PATH = 'M1 1 H38 Q30 75 38 149 H1 Z'

    /**
     * The old annotation-strip seat, now a vertical bookmark attached to the
     * composer's left edge. It opens the floating editor; the annotation entry
     * lives in the composer tool row instead.
     */
    function FileEditorTab(props) {
      const t = panelTranslate(props)
      useLocaleSync()
      const [hover, setHover] = React.useState(false)
      const label = t('annotations.tabLabel')
      const open = () => {
        if (typeof props.sessionId === 'string' && props.sessionId !== '') lastSessionId = props.sessionId
        if (typeof props.openEditor === 'function') props.openEditor(undefined)
      }
      return h('div', { className: 'dsh-fe-tab-seat' },
        h('style', { key: 'dsh-fe-tab-style' }, TAB_CSS),
        h('button', {
          type: 'button',
          className: 'dsh-fe-tab',
          title: t('annotations.tabTitle'),
          'aria-label': t('annotations.tabAria'),
          onClick: open,
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
        },
        h('svg', {
          className: 'dsh-fe-tab-svg',
          viewBox: '0 0 40 150',
          width: 40,
          height: 150,
          'aria-hidden': true,
        },
        h('defs', null,
          h('pattern', {
            id: 'dsh-fe-tab-stripes',
            width: 6,
            height: 6,
            patternUnits: 'userSpaceOnUse',
            patternTransform: 'rotate(45)',
          },
          h('rect', { width: 6, height: 6, fill: '#dbeafe' }),
          h('rect', { width: 2.2, height: 6, fill: '#1d4ed8' }))),
        h('path', {
          d: TAB_PATH,
          fill: hover ? '#dbeafe' : '#e8f1ff',
          stroke: 'url(#dsh-fe-tab-stripes)',
          strokeWidth: 2.5,
          strokeLinejoin: 'round',
          vectorEffect: 'non-scaling-stroke',
        })),
        h('span', { className: 'dsh-fe-tab-label' }, label))
      )
    }

    /** Composer file-editor bookmark styles (self-contained). */
    const TAB_CSS = `
.dsh-fe-tab-seat { position: relative; width: 0; height: 0; flex: none; }
.dsh-fe-tab { position: absolute; left: 0; bottom: -6px; display: block; width: 40px; height: 150px; padding: 0; border: 0; background: transparent; cursor: pointer; z-index: 6; }
.dsh-fe-tab:focus-visible { outline: none; }
.dsh-fe-tab:focus-visible .dsh-fe-tab-svg { filter: drop-shadow(0 0 3px rgba(37, 99, 235, .7)); }
.dsh-fe-tab-svg { display: block; overflow: visible; }
.dsh-fe-tab-label { position: absolute; left: 0; top: 0; width: 40px; height: 150px; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 1px; color: #1d4ed8; font-family: inherit; font-size: 12px; font-weight: 700; line-height: 1; pointer-events: none; }
`

    /**
     * Compact sidebar-foot action (beside Settings). This seat is never hidden
     * by the shell's panel pinning, so it is the reliable sidebar entry point
     * for the editor.
     */
    function FooterAction(props) {
      const t = panelTranslate(props)
      useLocaleSync()
      const [hover, setHover] = React.useState(false)
      const label = t('entry.label')
      return h('button', {
        type: 'button',
        title: label,
        'aria-label': label,
        onClick: () => {
          if (typeof props.open === 'function') props.open()
        },
        onMouseEnter: () => setHover(true),
        onMouseLeave: () => setHover(false),
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 28,
          height: 28,
          padding: 0,
          border: 0,
          borderRadius: 6,
          background: hover ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
          color: 'var(--dsw-alias-label-secondary)',
          cursor: 'pointer',
          flex: 'none',
        },
      }, h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M2.8 2.4h6l3.6 3.6v7.6H2.8z' }),
        h('path', { d: 'M8.6 2.4v3.8h3.8' }),
        h('path', { d: 'M5 9.2h4.4M5 11.4h2.8' })
      ))
    }

    /** Overlay open state: the editor floats above the conversation instead of
     * replacing it, so the conversation and its right column never unmount. */
    let overlayOpen = false
    const overlayListeners = new Set()
    function notifyOverlay() {
      for (const listener of [...overlayListeners]) {
        try {
          listener(overlayOpen)
        } catch {
          // One failed listener must not stop the rest.
        }
      }
    }
    function openOverlay(target) {
      if (typeof target === 'string' && target !== '') requestOpenFile(target)
      overlayOpen = true
      notifyOverlay()
    }
    function closeOverlay() {
      overlayOpen = false
      notifyOverlay()
    }

    /**
     * Keeps a rendering failure inside the floating panel: the conversation
     * beneath stays mounted and usable, and the user can close the broken editor
     * instead of reloading the whole page. This is the runtime half of the
     * rollback story — the git checkpoint is the other half.
     */
    class EditorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { failed: false }
      }

      static getDerivedStateFromError() {
        return { failed: true }
      }

      render() {
        if (!this.state.failed) return this.props.children
        return h('div', {
          style: {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            height: '100%',
            padding: 24,
            textAlign: 'center',
            color: 'var(--dsw-alias-label-secondary)',
            fontSize: 13,
            lineHeight: 1.6,
          },
        },
        h('span', null, this.props.message),
        h('button', {
          type: 'button',
          className: 'dsh-fe-btn',
          onClick: this.props.onClose,
        }, this.props.closeLabel))
      }
    }

    /** Floating editor above the conversation; Esc or the back control closes it. */
    function FloatingEditor(props) {
      const t = panelTranslate(props)
      useLocaleSync()
      const [open, setOpen] = React.useState(overlayOpen)
      React.useEffect(() => {
        overlayListeners.add(setOpen)
        return () => {
          overlayListeners.delete(setOpen)
        }
      }, [])
      React.useEffect(() => {
        if (!open) return undefined
        const onKey = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          closeOverlay()
        }
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('keydown', onKey)
        }
      }, [open])
      if (!open) return null
      return h('div', {
        className: 'dsh-fl-backdrop',
        onClick: (event) => {
          if (event.target === event.currentTarget) closeOverlay()
        },
      },
      h('style', { key: 'dsh-fl-style' }, FLOAT_CSS),
      h('div', { className: 'dsh-fl-panel', role: 'dialog', 'aria-label': t('panel.title') },
        h(EditorBoundary, {
          message: t('editor.crashed'),
          closeLabel: t('btn.back'),
          onClose: closeOverlay,
        }, h(FileEditorPanel, { t, onBack: closeOverlay }))))
    }

    /** Floating panel chrome (self-contained). */
    const FLOAT_CSS = `
.dsh-fl-backdrop { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.34); pointer-events: auto; }
.dsh-fl-panel { display: flex; flex-direction: column; width: min(1180px, 92vw); height: min(84vh, 900px); min-width: 0; min-height: 0; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background-color: #ffffff; background-image: linear-gradient(var(--dsw-specific-sidebar-fill), var(--dsw-specific-sidebar-fill)); box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35); }
.dsh-fl-panel > * { min-height: 0; }
/* Opaque surfaces inside the float: skins deliver the theme tokens with alpha,
   so each surface paints an opaque underlay that follows the theme and then
   the token on top of it. */
.dsh-fl-panel .dsh-fe-root,
.dsh-fl-panel .dsh-fe-side,
.dsh-fl-panel .dsh-fe-main,
.dsh-fl-panel .dsh-fe-notes,
.dsh-fl-panel .dsh-fe-stack,
.dsh-fl-panel .dsh-fe-preview,
.dsh-fl-panel .dsh-fe-composer,
.dsh-fl-panel .dsh-fe-noteinput,
.dsh-fl-panel .dsh-fe-select,
.dsh-fl-panel .dsh-fe-input,
.dsh-fl-panel .dsh-fe-btn { background-color: #ffffff; background-image: linear-gradient(var(--dsw-specific-sidebar-fill), var(--dsw-specific-sidebar-fill)); }
.dsh-fl-panel .dsh-fe-btn:hover:not(:disabled) { background-image: linear-gradient(var(--dsw-alias-bg-layer-2), var(--dsw-alias-bg-layer-2)); }
.dsh-fl-panel .dsh-fe-textarea, .dsh-fl-panel .dsh-fe-backdrop { background: transparent; }
html[data-theme='dark'] .dsh-fl-panel,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-root,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-side,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-main,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-notes,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-stack,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-preview,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-composer,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-noteinput,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-select,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-input,
html[data-theme='dark'] .dsh-fl-panel .dsh-fe-btn { background-color: #17181c; }
@media (prefers-color-scheme: dark) {
  html:not([data-theme='light']) .dsh-fl-panel,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-root,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-side,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-main,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-notes,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-stack,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-preview,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-composer,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-noteinput,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-select,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-input,
  html:not([data-theme='light']) .dsh-fl-panel .dsh-fe-btn { background-color: #17181c; }
}
`

    /**
     * The center-column page: a workspace folder browser on the left and a
     * plain-text editor on the right. Everything it shows comes from the Host
     * routes; the panel keeps only view state.
     */
    function FileEditorPanel(props) {
      // The slot registration injects its translate seat; the module-level
      // fallback keeps the panel readable if that face is ever absent.
      const t = panelTranslate(props)
      useLocaleSync()
      const alive = React.useRef(true)
      React.useEffect(() => () => {
        alive.current = false
      }, [])

      const [roots, setRoots] = React.useState([])
      const [rootPath, setRootPath] = React.useState('')
      const [rootBusy, setRootBusy] = React.useState(true)
      const [cwd, setCwd] = React.useState('')
      const [parent, setParent] = React.useState(null)
      const [entries, setEntries] = React.useState([])
      const [truncated, setTruncated] = React.useState(false)
      const [listBusy, setListBusy] = React.useState(false)
      const [filter, setFilter] = React.useState('')
      const [file, setFile] = React.useState(null)
      const [draft, setDraft] = React.useState('')
      const [fileBusy, setFileBusy] = React.useState(false)
      const [notice, setNotice] = React.useState(null)
      const [pendingOpen, setPendingOpen] = React.useState(null)
      const [newName, setNewName] = React.useState(null)
      const [notes, setNotes] = React.useState([])
      const [notesOpen, setNotesOpen] = React.useState(false)
      const [notesBusy, setNotesBusy] = React.useState(false)
      const [composer, setComposer] = React.useState(null)
      const [selection, setSelection] = React.useState(null)
      const [preview, setPreview] = React.useState(false)
      const [activeNote, setActiveNote] = React.useState(null)
      const [railWidth, setRailWidth] = React.useState(264)
      const textareaRef = React.useRef(null)
      const newNameRef = React.useRef(null)
      const noteRef = React.useRef(null)
      const backdropRef = React.useRef(null)

      const dirty = file !== null && draft !== file.content

      /**
       * Load one directory into the left column.
       * @param {string} directory - absolute directory path.
       */
      async function browse(directory) {
        setListBusy(true)
        try {
          const data = await call(`${API}/list?path=${encodeURIComponent(directory)}`)
          if (!alive.current) return
          setCwd(typeof data.path === 'string' ? data.path : directory)
          setParent(typeof data.parent === 'string' ? data.parent : null)
          setEntries(Array.isArray(data.entries) ? data.entries : [])
          setTruncated(Boolean(data.truncated))
          setFilter('')
          setNotice(null)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setListBusy(false)
        }
      }

      /** Resolve the workspace roots once and reopen the remembered one. */
      async function start() {
        setRootBusy(true)
        try {
          const data = await call(`${API}/roots`)
          if (!alive.current) return
          const list = Array.isArray(data.roots)
            ? data.roots.filter((root) => root !== null && typeof root === 'object' && typeof root.path === 'string' && root.path !== '')
            : []
          setRoots(list)
          if (list.length === 0) return
          const remembered = readStoredRoot()
          const initial = list.find((root) => root.path === remembered) ?? list[0]
          setRootPath(initial.path)
          storeRoot(initial.path)
          await browse(initial.path)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setRootBusy(false)
        }
      }

      React.useEffect(() => {
        void start()
      }, [])

      // The right Sidebar's files/document actions hand a file over before the
      // panel mounts; consume it once and keep listening while it stays open.
      React.useEffect(() => {
        const handle = () => {
          if (pendingFile === null) return
          const target = pendingFile
          pendingFile = null
          void openFile(target)
        }
        pendingListeners.add(handle)
        handle()
        return () => {
          pendingListeners.delete(handle)
        }
      }, [])

      /**
       * Read one file into the editor.
       * @param {string} target - absolute file path.
       */
      async function openFile(target) {
        setPendingOpen(null)
        setFileBusy(true)
        try {
          const data = await call(`${API}/read?path=${encodeURIComponent(target)}`)
          if (!alive.current) return
          const raw = typeof data.content === 'string' ? data.content : ''
          // A textarea normalizes CRLF (and lone CR) to LF in its value, so
          // the editing buffer must be LF too — otherwise selection offsets
          // are smaller than the file's offsets and an annotation lands on an
          // earlier passage. The original line ending is restored on save.
          const content = raw.replace(/\r\n?/g, '\n')
          const fileEol = data.eol === 'crlf' || raw.includes('\r\n') ? 'crlf' : 'lf'
          setFile({
            path: data.path,
            name: baseName(data.path),
            content,
            eol: fileEol,
            size: typeof data.size === 'number' ? data.size : content.length,
            mtimeMs: typeof data.mtimeMs === 'number' ? data.mtimeMs : Date.now(),
            isNew: false,
          })
          setDraft(content)
          setNotice(null)
          setComposer(null)
          setSelection(null)
          setPreview(false)
          setActiveNote(null)
          setNotes([])
          setNotesOpen(false)
          void loadNotes(data.path)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setFileBusy(false)
        }
      }

      /** Open a file unless the current buffer guards an unsaved change. */
      function requestOpen(target) {
        if (dirty) {
          setPendingOpen(target)
          return
        }
        void openFile(target)
      }

      /** Write the buffer back through the Host route. */
      async function save() {
        if (file === null || fileBusy) return
        setFileBusy(true)
        setNotice(null)
        try {
          // The buffer is LF (textarea semantics); a CRLF file is written back
          // with its own line endings so the file is not rewritten wholesale.
          const payloadText = file.eol === 'crlf' ? draft.replace(/\n/g, '\r\n') : draft
          const data = await call(`${API}/write`, {
            method: 'POST',
            body: JSON.stringify({ path: file.path, content: payloadText }),
          })
          if (!alive.current) return
          const created = file.isNew === true
          setFile({
            ...file,
            content: draft,
            size: typeof data.size === 'number' ? data.size : draft.length,
            mtimeMs: typeof data.mtimeMs === 'number' ? data.mtimeMs : Date.now(),
            isNew: false,
          })
          setNotice({ kind: 'ok', text: t('notice.saved', { name: file.name }) })
          if (created) void browse(cwd)
          // The Host re-anchored this file's annotations on the written text.
          void loadNotes(file.path)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setFileBusy(false)
        }
      }

      /** Turn the inline name field into an empty buffer in the current folder. */
      function createNamed() {
        const name = (newName === null ? '' : newName).trim()
        if (name === '') {
          setNewName(null)
          return
        }
        if (name.includes('/') || name.includes('\\') || name === '.' || name === '..') {
          setNotice({ kind: 'error', text: t('error.bad-name') })
          return
        }
        const target = joinPath(cwd, name)
        setNewName(null)
        if (dirty) {
          setPendingOpen(target)
          setFile(null)
          setDraft('')
          return
        }
        setFile({ path: target, name, content: '', size: 0, mtimeMs: Date.now(), isNew: true })
        setDraft('')
        setNotes([])
        setNotesOpen(false)
        setComposer(null)
        setSelection(null)
        setPreview(false)
        setActiveNote(null)
        setNotice({ kind: 'info', text: t('notice.newFileHint') })
      }

      /**
       * Load this file's highlights and annotations, re-anchored by the Host.
       * @param {string} target - absolute file path.
       */
      async function loadNotes(target) {
        try {
          const data = await call(`${API}/notes?path=${encodeURIComponent(target)}`)
          if (!alive.current) return
          const items = Array.isArray(data.items) ? data.items : []
          setNotes(items)
          if (items.length > 0) setNotesOpen(true)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        }
      }

      /** Current textarea selection as ordered offsets, or null when collapsed. */
      function readSelection() {
        const node = textareaRef.current
        if (node === null) return null
        const start = node.selectionStart
        const end = node.selectionEnd
        if (typeof start !== 'number' || typeof end !== 'number' || start === end) return null
        return { start: Math.min(start, end), end: Math.max(start, end) }
      }

      /** Mirror the textarea selection so the annotation action knows its range. */
      function rememberSelection() {
        setSelection(readSelection())
      }

      /** Open the composer for the selected passage. */
      async function beginAdd() {
        if (file === null) return
        const range = readSelection() ?? selection
        if (range === null) {
          setNotice({ kind: 'error', text: t('error.missing-quote') })
          return
        }
        // Only the browser half updated on F5; the Host half needs a restart.
        // On a CRLF document the old Host would reject the LF quote later with
        // the misleading "save the file first" message. Explain the real fix
        // before the person types a note that cannot be saved yet.
        if (file.eol === 'crlf' && (await hostIsStale())) {
          setNotice({ kind: 'error', text: t('error.host-stale') })
          return
        }
        const quote = draft.slice(range.start, range.end)
        if (quote.trim() === '') {
          setNotice({ kind: 'error', text: t('error.missing-quote') })
          return
        }
        setComposer({ mode: 'add', start: range.start, end: range.end, quote, note: '', kind: 'note' })
        setNotesOpen(true)
        requestAnimationFrame(() => {
          if (noteRef.current !== null) noteRef.current.focus()
        })
      }

      /**
       * Open the composer on an existing annotation.
       * @param {Record<string, any>} item - the annotation.
       */
      function editNote(item) {
        setActiveNote(item.id)
        setComposer({ mode: 'edit', id: item.id, start: item.start, end: item.end, quote: item.quote, note: item.note, kind: item.kind })
        setNotesOpen(true)
        requestAnimationFrame(() => {
          if (noteRef.current !== null) noteRef.current.focus()
        })
      }

      /**
       * Persist the composer: create the annotation, or update the edited one.
       * A new annotation anchors to the SAVED file, so a dirty buffer is saved
       * first — otherwise the offsets would describe text the agent cannot see.
       */
      async function saveComposer() {
        if (composer === null || file === null || notesBusy) return
        if (composer.kind !== 'highlight' && composer.note.trim() === '') {
          setNotice({ kind: 'error', text: t('error.empty-note') })
          return
        }
        if (composer.mode === 'add' && dirty) {
          // Without the write landing, the offsets would describe a buffer the
          // agent cannot read; stop instead of anchoring to the old text.
          if (!(await save())) return
          if (!alive.current) return
        }
        setNotesBusy(true)
        try {
          const payload = composer.mode === 'edit'
            ? { path: file.path, id: composer.id, note: composer.note, kind: composer.kind }
            : { path: file.path, start: composer.start, end: composer.end, quote: composer.quote, note: composer.note, kind: composer.kind }
          const data = await call(`${API}/notes`, { method: 'POST', body: JSON.stringify(payload) })
          if (!alive.current) return
          setComposer(null)
          // The passage is saved now: the live selection is stale, and the new
          // note becomes the active highlight.
          setSelection(null)
          if (data !== null && typeof data === 'object' && data.item !== null && typeof data.item === 'object' && typeof data.item.id === 'string') {
            setActiveNote(data.item.id)
          }
          setNotice({ kind: 'ok', text: t('notice.noteSaved') })
          await loadNotes(file.path)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setNotesBusy(false)
        }
      }

      /**
       * Delete one annotation.
       * @param {Record<string, any>} item - the annotation.
       */
      async function removeNote(item) {
        if (file === null || notesBusy) return
        setNotesBusy(true)
        try {
          await call(`${API}/notes?path=${encodeURIComponent(file.path)}&id=${encodeURIComponent(item.id)}`, { method: 'DELETE' })
          if (!alive.current) return
          if (activeNote === item.id) setActiveNote(null)
          if (composer !== null && composer.id === item.id) setComposer(null)
          setNotice({ kind: 'ok', text: t('notice.noteRemoved') })
          await loadNotes(file.path)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setNotesBusy(false)
        }
      }

      /**
       * Flip one annotation between open and handled.
       * @param {Record<string, any>} item - the annotation.
       */
      async function toggleNoteStatus(item) {
        if (file === null || notesBusy) return
        setNotesBusy(true)
        try {
          await call(`${API}/notes`, {
            method: 'POST',
            body: JSON.stringify({ path: file.path, id: item.id, status: item.status === 'resolved' ? 'open' : 'resolved' }),
          })
          if (!alive.current) return
          await loadNotes(file.path)
        } catch (error) {
          if (!alive.current) return
          setNotice({ kind: 'error', text: messageOf(error) })
        } finally {
          if (alive.current) setNotesBusy(false)
        }
      }

      /**
       * Select an annotation's passage in the editor and scroll it into view.
       * @param {Record<string, any>} item - the annotation.
       */
      function locateNote(item) {
        setActiveNote(item.id)
        setPreview(false)
        requestAnimationFrame(() => {
          const node = textareaRef.current
          if (node === null) return
          node.focus()
          node.setSelectionRange(item.start, item.end)
          const style = window.getComputedStyle(node)
          const lineHeight = Number.parseFloat(style.lineHeight) || 20
          const paddingTop = Number.parseFloat(style.paddingTop) || 0
          node.scrollTop = Math.max(0, paddingTop + (Math.max(1, item.startLine) - 1) * lineHeight - node.clientHeight / 3)
          setSelection({ start: item.start, end: item.end })
        })
      }

      /** Editor key handling: Ctrl/Cmd+S saves, Tab indents instead of moving
       * focus (a text editor's usual expectation).
       */
      function onEditorKeyDown(event) {
        if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 's') {
          event.preventDefault()
          void save()
          return
        }
        if (event.key === 'Tab') {
          event.preventDefault()
          const node = textareaRef.current
          if (node === null) return
          const start = node.selectionStart
          const end = node.selectionEnd
          const insert = '  '
          setDraft(draft.slice(0, start) + insert + draft.slice(end))
          requestAnimationFrame(() => {
            const next = textareaRef.current
            if (next === null) return
            next.selectionStart = start + insert.length
            next.selectionEnd = start + insert.length
          })
        }
      }

      const needle = filter.trim().toLowerCase()
      const visible = needle === '' ? entries : entries.filter((entry) => String(entry.name).toLowerCase().includes(needle))
      const currentRoot = roots.find((root) => root.path === rootPath) ?? null

      const header = h('div', { className: 'dsh-fe-header' },
        h('button', {
          type: 'button',
          className: 'dsh-fe-btn dsh-fe-btn-icon',
          title: t('btn.back'),
          'aria-label': t('btn.back'),
          onClick: () => {
            if (typeof props.onBack === 'function') props.onBack()
          },
        }, h('svg', {
          viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        }, h('path', { d: ICON.back }))),
        h('h2', { className: 'dsh-fe-title' }, t('panel.title')),
        h('div', { className: 'dsh-fe-tools' },
          roots.length > 1
            ? h('select', {
                className: 'dsh-fe-select',
                value: rootPath,
                title: currentRoot === null ? '' : currentRoot.path,
                onChange: (event) => {
                  const next = event.target.value
                  setRootPath(next)
                  setPendingOpen(null)
                  storeRoot(next)
                  void browse(next)
                },
              }, roots.map((root) => h('option', { key: root.path, value: root.path }, String(root.title ?? root.path))))
            : null,
          h('button', {
            type: 'button',
            className: 'dsh-fe-btn',
            disabled: listBusy || cwd === '',
            onClick: () => {
              void browse(cwd)
            },
          }, t('btn.refresh')),
          h('button', {
            type: 'button',
            className: 'dsh-fe-btn',
            disabled: cwd === '',
            onClick: () => {
              setNewName('')
              requestAnimationFrame(() => {
                if (newNameRef.current !== null) newNameRef.current.focus()
              })
            },
          }, t('btn.new'))
        )
      )

      const nav = h('div', { className: 'dsh-fe-nav' },
        h('button', {
          type: 'button',
          className: 'dsh-fe-btn dsh-fe-btn-icon',
          title: t('btn.up'),
          'aria-label': t('btn.up'),
          disabled: parent === null || listBusy,
          onClick: () => {
            if (parent !== null) void browse(parent)
          },
        }, h('svg', {
          viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        }, h('path', { d: 'M8 12.5V3.8M4.2 7.4 8 3.6l3.8 3.8' }))),
        h('span', { className: 'dsh-fe-path', title: cwd }, cwd === '' ? '' : cwd)
      )

      const newNameField = newName === null ? null : h('div', { className: 'dsh-fe-filter' },
        h('input', {
          ref: newNameRef,
          className: 'dsh-fe-input',
          type: 'text',
          value: newName,
          placeholder: t('placeholder.newName'),
          spellCheck: false,
          onChange: (event) => setNewName(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              createNamed()
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              setNewName(null)
            }
          },
        })
      )

      const filterField = h('div', { className: 'dsh-fe-filter' },
        h('input', {
          className: 'dsh-fe-input',
          type: 'search',
          value: filter,
          placeholder: t('placeholder.filter'),
          spellCheck: false,
          onChange: (event) => setFilter(event.target.value),
        })
      )

      let listBody
      if (roots.length === 0) {
        listBody = h('div', { className: 'dsh-fe-empty' },
          h('span', null, rootBusy ? t('state.loading') : t('editor.noRoot')),
          rootBusy ? null : h('span', { className: 'dsh-fe-hint' }, t('editor.noRootHint'))
        )
      } else if (visible.length === 0) {
        listBody = h('div', { className: 'dsh-fe-empty' }, h('span', null, listBusy ? t('state.loading') : needle === '' ? t('state.emptyDir') : t('state.noMatch')))
      } else {
        listBody = visible.map((entry) => h('div', {
          key: entry.path,
          className: 'dsh-fe-row',
          role: 'button',
          tabIndex: 0,
          'data-dir': entry.dir ? 'true' : 'false',
          'data-active': file !== null && file.path === entry.path ? 'true' : 'false',
          title: entry.path,
          onClick: () => {
            if (entry.dir) void browse(entry.path)
            else requestOpen(entry.path)
          },
          onKeyDown: (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return
            event.preventDefault()
            if (entry.dir) void browse(entry.path)
            else requestOpen(entry.path)
          },
        },
        h('span', { className: 'dsh-fe-row-glyph' }, h(EntryIcon, { dir: Boolean(entry.dir) })),
        h('span', { className: 'dsh-fe-row-name' }, entry.name)))
      }

      const pendingBar = pendingOpen === null ? null : h('div', { className: 'dsh-fe-pending' },
        h('span', { className: 'dsh-fe-pending-text' }, `${t('state.pending')} · ${baseName(pendingOpen)}`),
        h('button', {
          type: 'button',
          className: 'dsh-fe-btn dsh-fe-btn-accent',
          onClick: () => {
            const target = pendingOpen
            setPendingOpen(null)
            void openFile(target)
          },
        }, t('btn.discard')),
        h('button', {
          type: 'button',
          className: 'dsh-fe-btn',
          onClick: () => setPendingOpen(null),
        }, t('btn.cancel'))
      )

      const iconButton = (label, path, onClick, disabled) => h('button', {
        type: 'button',
        className: 'dsh-fe-btn dsh-fe-btn-icon',
        title: label,
        'aria-label': label,
        disabled: Boolean(disabled),
        onClick: (event) => {
          event.stopPropagation()
          onClick()
        },
      }, h('svg', {
        viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: path })))

      // Highlighting: the editable surface draws every placed annotation in a
      // backdrop beneath a transparent-text textarea, so marked passages stay
      // visible while typing (the preview renders the same nodes read-only).
      const focusNote = (id) => {
        setActiveNote(id)
        setNotesOpen(true)
      }
      // While the composer is open the passage it is anchored to stays marked,
      // even though the editor textarea lost focus (and with it the browser's
      // native selection highlight).
      const pendingRange = composer !== null && composer.mode === 'add'
        ? { start: composer.start, end: composer.end }
        : null
      const marked = file === null ? [] : markedNodes(draft, notes, activeNote, focusNote, pendingRange)

      const composerCard = composer === null ? null : h('div', { className: 'dsh-fe-composer' },
        h('div', { className: 'dsh-fe-composerhead' }, composer.mode === 'edit' ? t('notes.editing') : t('notes.adding')),
        composer.quote === '' ? null : h('div', { className: 'dsh-fe-notequote' }, composer.quote.length > 160 ? `${composer.quote.slice(0, 160)}…` : composer.quote),
        h('textarea', {
          ref: noteRef,
          className: 'dsh-fe-noteinput',
          rows: 3,
          value: composer.note,
          placeholder: t('placeholder.note'),
          spellCheck: false,
          onChange: (event) => setComposer({ ...composer, note: event.target.value }),
          onKeyDown: (event) => {
            if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 's') {
              event.preventDefault()
              void saveComposer()
            }
            if (event.key === 'Escape') {
              event.preventDefault()
              setComposer(null)
            }
          },
        }),
        h('div', { className: 'dsh-fe-composerrow' },
          h('label', { className: 'dsh-fe-check' },
            h('input', {
              type: 'checkbox',
              checked: composer.kind === 'highlight',
              onChange: (event) => setComposer({ ...composer, kind: event.target.checked ? 'highlight' : 'note' }),
            }),
            h('span', null, t('notes.highlightOnly'))),
          h('button', {
            type: 'button',
            className: 'dsh-fe-btn dsh-fe-btn-accent',
            disabled: notesBusy,
            onClick: () => {
              void saveComposer()
            },
          }, notesBusy ? t('state.saving') : t('btn.saveNote')),
          h('button', {
            type: 'button',
            className: 'dsh-fe-btn',
            onClick: () => setComposer(null),
          }, t('btn.cancel')))
      )

      const noteCard = (item) => h('div', {
        key: item.id,
        className: 'dsh-fe-note',
        'data-active': activeNote === item.id ? 'true' : 'false',
        'data-status': item.status,
        role: 'button',
        tabIndex: 0,
        draggable: true,
        title: t('notes.dragHint'),
        onDragStart: (event) => {
          const data = event.dataTransfer
          if (data === null) return
          const lines = item.startLine === item.endLine ? `L${item.startLine}` : `L${item.startLine}-${item.endLine}`
          const noteText = item.note === '' ? '' : `\n批注：${item.note}`
          data.setData('text/plain', `@"${file.path}" ${lines}\n> ${item.quote}${noteText}`)
          data.effectAllowed = 'copy'
        },
        onClick: () => locateNote(item),
        onKeyDown: (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          locateNote(item)
        },
      },
      h('div', { className: 'dsh-fe-noterow' },
        h('span', { className: 'dsh-fe-noteline' }, item.startLine === item.endLine ? `L${item.startLine}` : `L${item.startLine}-${item.endLine}`),
        item.author === 'ai' ? h('span', { className: 'dsh-fe-chip' }, t('notes.ai')) : null,
        item.status === 'resolved' ? h('span', { className: 'dsh-fe-chip' }, t('notes.resolved')) : null,
        item.anchor === 'moved' ? h('span', { className: 'dsh-fe-chip dsh-fe-chip-warn', title: t('notes.moved') }, '~') : null,
        item.anchor === 'lost' || item.anchor === 'file-missing' || item.anchor === 'file-too-large'
          ? h('span', { className: 'dsh-fe-chip dsh-fe-chip-error', title: item.anchor === 'file-missing' ? t('notes.fileMissing') : t('notes.lost') }, '!')
          : null),
      h('div', { className: 'dsh-fe-notequote' }, item.quote),
      item.note === '' ? null : h('div', { className: 'dsh-fe-notetext' }, item.note),
      h('div', { className: 'dsh-fe-noteactions' },
        h('button', { type: 'button', className: 'dsh-fe-linkbtn', onClick: (event) => { event.stopPropagation(); locateNote(item) } }, t('btn.locate')),
        h('button', { type: 'button', className: 'dsh-fe-linkbtn', onClick: (event) => { event.stopPropagation(); editNote(item) } }, t('btn.edit')),
        h('button', { type: 'button', className: 'dsh-fe-linkbtn', onClick: (event) => { event.stopPropagation(); void toggleNoteStatus(item) } }, item.status === 'resolved' ? t('btn.reopen') : t('btn.resolve')),
        h('button', { type: 'button', className: 'dsh-fe-linkbtn', onClick: (event) => { event.stopPropagation(); void removeNote(item) } }, t('btn.remove'))))

      /** Drag the rail's left edge to set its width (180–560px). */
      function startResize(event) {
        event.preventDefault()
        const startX = event.clientX
        const startWidth = railWidth
        const onMove = (moveEvent) => {
          setRailWidth(Math.min(560, Math.max(180, startWidth + (startX - moveEvent.clientX))))
        }
        const onUp = () => {
          window.removeEventListener('mousemove', onMove)
          window.removeEventListener('mouseup', onUp)
        }
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup', onUp)
      }

      const rail = file === null || !notesOpen ? null : h('div', { className: 'dsh-fe-notes', 'aria-label': t('notes.title'), style: { width: `${railWidth}px` } },
        h('div', { className: 'dsh-fe-resizer', onMouseDown: startResize, title: t('notes.resize') }),
        h('div', { className: 'dsh-fe-noteshead' },
          h('span', { className: 'dsh-fe-notescount' }, t('notes.title')),
          h('span', { className: 'dsh-fe-meta' }, t('notes.count', { n: String(notes.length) })),
          h('div', { className: 'dsh-fe-tools' },
            iconButton(t('btn.addNote'), ICON.plus, beginAdd, selection === null || preview),
            iconButton(t('notes.close'), ICON.close, () => setNotesOpen(false)))),
        composerCard,
        h('div', { className: 'dsh-fe-noteslist' },
          notes.length === 0 ? h('div', { className: 'dsh-fe-notesempty' }, t('notes.empty')) : notes.map(noteCard)),
        h('div', { className: 'dsh-fe-notesfoot' }, t('notes.dragHint')))

      let mainBody
      if (file === null) {
        mainBody = h('div', { className: 'dsh-fe-empty' },
          h('span', null, t('editor.empty'))
        )
      } else {
        mainBody = h(React.Fragment, null,
          h('div', { className: 'dsh-fe-editorhead' },
            h('span', { className: 'dsh-fe-filename', title: file.path }, file.name),
            dirty ? h('span', { className: 'dsh-fe-badge' }, t('state.dirty')) : null,
            file.isNew ? h('span', { className: 'dsh-fe-badge' }, t('state.newFile')) : null,
            h('span', { className: 'dsh-fe-meta', title: t('meta.modified', { time: new Date(file.mtimeMs).toLocaleString() }) }, formatBytes(file.size)),
            h('div', { className: 'dsh-fe-tools' },
              h('button', {
                type: 'button',
                className: 'dsh-fe-btn',
                disabled: selection === null || preview,
                onClick: beginAdd,
              }, t('btn.addNote')),
              h('button', {
                type: 'button',
                className: 'dsh-fe-btn',
                onClick: () => setPreview(!preview),
              }, preview ? t('btn.edit') : t('btn.preview')),
              iconButton(t('notes.title'), ICON.note, () => setNotesOpen(!notesOpen)),
              iconButton(t('btn.reload'), ICON.reload, () => {
                void openFile(file.path)
              }, fileBusy || file.isNew === true),
              h('button', {
                type: 'button',
                className: 'dsh-fe-btn dsh-fe-btn-accent',
                disabled: fileBusy || !dirty,
                onClick: () => {
                  void save()
                },
              }, fileBusy ? t('state.saving') : t('btn.save')))
          ),
          pendingBar,
          preview
            ? h('pre', { className: 'dsh-fe-preview' }, marked)
            : h('div', { className: 'dsh-fe-stack' },
                h('div', { className: 'dsh-fe-backdrop', ref: backdropRef, 'aria-hidden': true }, marked),
                h('textarea', {
                  ref: textareaRef,
                  className: 'dsh-fe-textarea',
                  value: draft,
                  spellCheck: false,
                  wrap: 'off',
                  autoComplete: 'off',
                  autoCorrect: 'off',
                  autoCapitalize: 'off',
                  onChange: (event) => setDraft(event.target.value),
                  onKeyDown: onEditorKeyDown,
                  onSelect: rememberSelection,
                  onMouseUp: rememberSelection,
                  onKeyUp: rememberSelection,
                  onScroll: (event) => {
                    const backdrop = backdropRef.current
                    if (backdrop === null) return
                    backdrop.scrollTop = event.currentTarget.scrollTop
                    backdrop.scrollLeft = event.currentTarget.scrollLeft
                  },
                }))
        )
      }

      const noticeBar = notice === null ? null : h('div', { className: 'dsh-fe-notice', 'data-kind': notice.kind, role: 'status' }, notice.text)

      return h('div', { className: 'dsh-fe-root', 'data-dsh-file-editor': '' },
        h('style', { key: 'dsh-fe-style' }, PANEL_CSS),
        header,
        h('div', { className: 'dsh-fe-body' },
          h('div', { className: 'dsh-fe-side' }, nav, newNameField, filterField, h('div', { className: 'dsh-fe-list' }, listBody)),
          h('div', { className: 'dsh-fe-main' },
            mainBody,
            noticeBar === null && truncated ? h('div', { className: 'dsh-fe-notice', 'data-kind': 'info' }, t('state.truncated', { n: String(entries.length) })) : noticeBar
          ),
          rail
        )
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        // Dictionaries first, then the translate seat, so a label read at
        // registration time already resolves to real copy.
        ctx.effect(() => ctx.locale.register(NS, 'zh', zh), 'dsh-file-editor: locale zh')
        ctx.effect(() => ctx.locale.register(NS, 'en', en), 'dsh-file-editor: locale en')
        const bound = makeTranslate(ctx.locale.bind(NS))
        translate = bound
        ctx.effect(() => ctx.locale.subscribe(() => notifyLocale()), 'dsh-file-editor: locale change')

        // The editor is a floating overlay: the conversation (and its right
        // column) stay mounted, so nothing has to be restored when it closes.
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'file-editor-overlay',
          order: 40,
          label: () => bound('entry.label'),
          inject: () => ({ t: bound }),
        }, FloatingEditor)), 'dsh-file-editor: floating editor')

        // The editor opens on top of the current panel; it never switches it.
        const openEditor = (target) => {
          openOverlay(target)
        }

        // The composer tool row's old file-editor seat now belongs to the
        // annotation entry: the list is no longer a permanent strip above the
        // composer, but a popover opened from the place people already look.
        ctx.effect(() => ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'file-editor-annotations',
          order: 40,
          label: () => bound('annotations.button'),
          inject: () => ({
            t: bound,
            open: () => openEditor(undefined),
            openEditor: (target) => openEditor(target),
            draftApi: () => ctx.get('conversation'),
          }),
        }, (props) => h(EntryBoundary, null, h(AnnotationsLauncher, props)))), 'dsh-file-editor: composer annotation entry')

        // Right Sidebar integration: the shell's own workspace file browser
        // (the Files tab) and the read-only document preview both lead into the
        // editor, so browsing a workspace file stays one flow.
        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.files.actions', () => ctx.slots.register({
          name: 'sidebar.right.tab.files.actions',
          id: 'file-editor-open',
          order: 40,
          label: () => bound('entry.label'),
          inject: () => ({
            t: bound,
            open: () => openEditor(undefined),
          }),
        }, OpenEditorAction)), 'dsh-file-editor: right files action')

        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register({
          name: 'sidebar.right.tab.document.actions',
          id: 'file-editor-edit',
          order: 40,
          label: () => bound('btn.editFile'),
          inject: () => ({
            t: bound,
            open: (target) => openEditor(target),
          }),
        }, EditFileAction)), 'dsh-file-editor: right document action')

        // The old annotation-strip seat now holds the file editor's vertical
        // bookmark: one visual tab attached to the composer's left edge, so the
        // editor stays reachable without a permanent row of cards.
        ctx.effect(() => ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'file-editor-tab',
          order: 40,
          label: () => bound('annotations.tabLabel'),
          inject: () => ({
            t: bound,
            openEditor: (target) => openEditor(target),
          }),
        }, (props) => h(EntryBoundary, null, h(FileEditorTab, props)))), 'dsh-file-editor: composer file-editor tab')

        // Sidebar-foot action beside Settings: never hidden by the shell's
        // panel pinning, which can hide the navigation row.
        ctx.effect(() => ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'file-editor-foot',
          order: 40,
          label: () => bound('entry.label'),
          inject: () => ({ t: bound, open: () => openEditor(undefined) }),
        }, FooterAction)), 'dsh-file-editor: sidebar foot action')

        ctx.effect(() => () => {
          translate = null
          localeListeners.clear()
        }, 'dsh-file-editor: detach')
      },
      __test: {
        annotationCardOf,
        annotationCardText,
        annotationCardFileName,
        annotationRangeLabel,
        TAB_PATH,
        CARD_HEAD_CHARS,
        CARD_TAIL_CHARS,
      },
    }
  },
})
