/**
 * End-to-end regression test for annotation anchoring.
 *
 * The bug reported from the field: select a passage in a CRLF file, write a
 * note, and the stored annotation quotes the *previous* paragraph instead of
 * the selection; while the note composer is open the selection highlight also
 * disappears.
 *
 * The test mounts the real Host routes and the real browser component in
 * jsdom, so the textarea performs the same CRLF -> LF value normalization a
 * real browser does. It runs the scenario three ways:
 *   - against git revision `checkpoint/pre-annotation-fix^` (the pre-fix code),
 *     where it must reproduce the field report, and
 *   - against the working tree, where it must pass.
 *   - a refreshed Client against the pre-fix Host still resident in the
 *     profile's Node process (editing Host files needs a restart, not an F5),
 *     which is what produced the false "save the file first" error.
 */

import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { REPO_ROOT, mountEditor, snapshotRevision, waitFor } from './harness.mjs'

const LINES = Array.from({ length: 60 }, (_, index) => `row ${String(index + 1).padStart(3, '0')} | 第${index + 1}行 | value-${index + 1}`)
/** The buffer a textarea exposes for a CRLF file: CRLF normalized to LF. */
const LF = `${LINES.join('\n')}\n`
/** The bytes on disk: the same document with CRLF line endings. */
const CRLF = LF.replace(/\n/g, '\r\n')
/** A multi-line selection on the 40th and 41st rows. */
const INTENDED = LINES.slice(39, 41).join('\n')
const START = LF.indexOf(INTENDED)
const END = START + INTENDED.length
/** How many CRLFs precede the selection in the file. */
const CRS_BEFORE = (CRLF.slice(0, START).match(/\r\n/g) ?? []).length

/**
 * Create one scenario directory with a CRLF document and an isolated
 * `DSH_HOME` (so the test never touches the real annotation store).
 * @param {string} prefix - temp directory prefix.
 * @returns {Promise<{ baseDir: string, workspaceDir: string, homeDir: string, filePath: string }>} the scenario.
 */
async function makeScenario(prefix) {
  const baseDir = await mkdtemp(path.join(tmpdir(), prefix))
  const workspaceDir = path.join(baseDir, 'workspace')
  const homeDir = path.join(baseDir, 'home')
  await mkdir(workspaceDir, { recursive: true })
  await mkdir(homeDir, { recursive: true })
  const filePath = path.join(workspaceDir, 'crlf-rows.txt')
  await writeFile(filePath, CRLF, 'utf8')
  return { baseDir, workspaceDir, homeDir, filePath }
}

/**
 * Open the fixture file through the real editor UI.
 * @param {Awaited<ReturnType<typeof mountEditor>>} editor - mounted editor.
 * @param {string} filePath - absolute path of the fixture.
 * @returns {Promise<any>} the textarea node.
 */
async function openFixture(editor, filePath) {
  const row = await waitFor(
    () => [...editor.document.querySelectorAll('.dsh-fe-row')].find((node) => node.getAttribute('title') === filePath),
    { label: 'file row' },
  )
  await editor.act(async () => {
    row.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
  })
  const textarea = await waitFor(() => editor.document.querySelector('.dsh-fe-textarea'), { label: 'editor textarea' })
  await waitFor(() => editor.document.querySelector('.dsh-fe-textarea')?.value === LF, { label: 'editor buffer' })
  return textarea
}

/**
 * Select the fixture passage and press 添加批注.
 * @param {Awaited<ReturnType<typeof mountEditor>>} editor - mounted editor.
 * @param {any} textarea - the editor textarea.
 * @returns {Promise<any>} the composer card.
 */
async function selectAndAddNote(editor, textarea) {
  await editor.act(async () => {
    textarea.focus()
    textarea.setSelectionRange(START, END)
    textarea.dispatchEvent(new editor.window.Event('select', { bubbles: true }))
    textarea.dispatchEvent(new editor.window.MouseEvent('mouseup', { bubbles: true }))
  })
  const addButton = await waitFor(
    () => [...editor.document.querySelectorAll('.dsh-fe-editorhead .dsh-fe-btn')].find((node) => node.textContent.trim() === '添加批注' && !node.disabled),
    { label: 'add-annotation button' },
  )
  await editor.act(async () => {
    addButton.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
  })
  return await waitFor(() => editor.document.querySelector('.dsh-fe-composer'), { label: 'note composer' })
}

/**
 * Type the note and press 保存批注.
 * @param {Awaited<ReturnType<typeof mountEditor>>} editor - mounted editor.
 * @returns {Promise<void>} resolves once the composer closed.
 */
async function saveNote(editor) {
  const input = editor.document.querySelector('.dsh-fe-noteinput')
  const setter = Object.getOwnPropertyDescriptor(editor.window.HTMLTextAreaElement.prototype, 'value').set
  await editor.act(async () => {
    setter.call(input, '这段文字的偏移错了')
    input.dispatchEvent(new editor.window.Event('input', { bubbles: true }))
  })
  const saveButton = editor.document.querySelector('.dsh-fe-composer .dsh-fe-btn-accent')
  await editor.act(async () => {
    saveButton.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
  })
  await waitFor(() => editor.document.querySelector('.dsh-fe-composer') === null, { label: 'composer closed' })
}

/**
 * Read the annotation store of one scenario.
 * @param {string} homeDir - the scenario `DSH_HOME`.
 * @returns {Promise<any>} the parsed store.
 */
async function readStore(homeDir) {
  return JSON.parse(await readFile(path.join(homeDir, 'file-editor', 'annotations.json'), 'utf8'))
}

test('annotation anchoring on CRLF files', async (t) => {
  await t.test('pre-fix code reproduces the field bug: previous paragraph, no pending highlight', async (subtest) => {
    const baselineDir = path.join(await mkdtemp(path.join(tmpdir(), 'dsh-fe-baseline-')), 'repo')
    try {
      await snapshotRevision('checkpoint/pre-annotation-fix^', baselineDir)
    } catch (error) {
      subtest.skip('pre-fix checkpoint revision is not available in this checkout')
      return
    }
    const scenario = await makeScenario('dsh-fe-bug-')
    const editor = await mountEditor({ repoDir: baselineDir, workspaceDir: scenario.workspaceDir, homeDir: scenario.homeDir })
    try {
      const textarea = await openFixture(editor, scenario.filePath)
      assert.equal(textarea.value, LF, 'the browser normalizes the textarea value to LF')

      const composer = await selectAndAddNote(editor, textarea)
      // The selection highlight is only the textarea's native selection: the
      // plugin draws nothing for the passage being annotated, so focusing the
      // note input makes it vanish.
      assert.equal(editor.document.querySelectorAll('.dsh-fe-mark-pending').length, 0, 'no pending highlight is drawn')
      assert.equal(editor.document.querySelectorAll('.dsh-fe-mark').length, 0, 'the editor draws no mark for the selection')
      // The composer preview already shows the wrong passage.
      const preview = composer.querySelector('.dsh-fe-notequote')?.textContent ?? ''
      assert.notEqual(preview, INTENDED, 'the composer preview is the selection')

      await saveNote(editor)
      const store = await readStore(scenario.homeDir)
      const item = Object.values(store.files)[0].items[0]

      // The stored offsets are LF offsets (what the DOM reported)…
      assert.equal(item.start, START)
      assert.equal(item.end, END)
      // …but the quote was sliced out of the CRLF React state, so it is the
      // text a whole paragraph earlier. The Host accepts it as "exact"
      // because it slices its own CRLF text with the same offsets.
      const storedLf = item.quote.replace(/\r\n/g, '\n')
      const logicalStart = LF.indexOf(storedLf)
      assert.equal(logicalStart, START - CRS_BEFORE, 'the quote starts as many characters too early as there were CRLFs')
      const logicalLine = LF.slice(0, logicalStart).split('\n').length
      assert.ok(logicalLine < 40, 'the quote begins on row ' + logicalLine + ', above the selected row 40')
      assert.notEqual(item.quote, INTENDED)

      // The Host reports the CRLF offsets to the Client, which indexes its LF
      // buffer with them — so the highlight sits on yet another passage.
      const notes = await editor.fetchJson(`/api/dsh-file-editor/notes?path=${encodeURIComponent(scenario.filePath)}`)
      const view = notes.items[0]
      assert.equal(view.anchor, 'exact')
      assert.notEqual(LF.slice(view.start, view.end), view.quote, 'the Client buffer at those offsets is a different passage')
    } finally {
      await editor.unmount()
      await assertFileContains(scenario.filePath, 'row 060', 'fixture intact')
    }
  })

  await t.test('fixed code anchors the annotation to the selected passage and keeps it highlighted', async () => {
    const scenario = await makeScenario('dsh-fe-fixed-')
    const editor = await mountEditor({ repoDir: REPO_ROOT, workspaceDir: scenario.workspaceDir, homeDir: scenario.homeDir })
    try {
      const textarea = await openFixture(editor, scenario.filePath)
      assert.equal((await editor.fetchJson('/api/dsh-file-editor/version')).coordinates, 'lf', 'the Host declares the LF contract')
      await selectAndAddNote(editor, textarea)

      // While the note composer holds focus, the selected passage stays marked.
      const pending = await waitFor(
        () => [...editor.document.querySelectorAll('.dsh-fe-mark-pending')].find((node) => node.textContent === INTENDED),
        { label: 'pending highlight' },
      )
      assert.equal(pending.textContent, INTENDED)
      assert.equal(editor.document.querySelector('.dsh-fe-notequote')?.textContent, INTENDED, 'the composer preview shows the selection')

      await saveNote(editor)
      const store = await readStore(scenario.homeDir)
      const item = Object.values(store.files)[0].items[0]
      assert.equal(item.quote, INTENDED)
      assert.equal(item.start, START)
      assert.equal(item.end, END)
      assert.ok(!item.quote.includes('\r'), 'the stored quote is in LF coordinates')

      const notes = await editor.fetchJson(`/api/dsh-file-editor/notes?path=${encodeURIComponent(scenario.filePath)}`)
      const view = notes.items[0]
      assert.equal(view.anchor, 'exact')
      assert.equal(view.quote, INTENDED)
      assert.equal(LF.slice(view.start, view.end), view.quote, 'the highlight covers the selection in the LF buffer')
      assert.equal(view.startLine, 40)
      assert.equal(view.endLine, 41)

      // Saving must not rewrite the document with LF endings.
      const area = editor.document.querySelector('.dsh-fe-textarea')
      const setter = Object.getOwnPropertyDescriptor(editor.window.HTMLTextAreaElement.prototype, 'value').set
      await editor.act(async () => {
        setter.call(area, `${area.value}appended line\n`)
        area.dispatchEvent(new editor.window.Event('input', { bubbles: true }))
      })
      const saveButton = editor.document.querySelector('.dsh-fe-editorhead .dsh-fe-btn-accent')
      await editor.act(async () => {
        saveButton.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
      })
      const written = await waitFor(
        async () => {
          const text = await readFile(scenario.filePath, 'utf8')
          return text.includes('appended line') ? text : undefined
        },
        { label: 'file write' },
      )
      assert.ok(written.includes('\r\nappended line'), 'the CRLF file keeps CRLF endings after save')
      assert.ok(!/(^|[^\r])\n/.test(written), 'no lone LF was written into a CRLF file')

      // The re-anchored annotation still indexes the same passage of the LF buffer.
      const afterSave = await editor.fetchJson(`/api/dsh-file-editor/notes?path=${encodeURIComponent(scenario.filePath)}`)
      const savedView = afterSave.items[0]
      assert.equal(LF.slice(savedView.start, savedView.end), savedView.quote)
      assert.ok(!savedView.quote.includes('\r'))
    } finally {
      await editor.unmount()
    }
  })

  await t.test('a refreshed page detects the stale Host with an actionable message', async (subtest) => {
    const baselineDir = path.join(await mkdtemp(path.join(tmpdir(), 'dsh-fe-skew-')), 'repo')
    try {
      await snapshotRevision('checkpoint/pre-annotation-fix^', baselineDir)
    } catch (error) {
      subtest.skip('pre-fix checkpoint revision is not available in this checkout')
      return
    }
    const scenario = await makeScenario('dsh-fe-skew-')
    const editor = await mountEditor({
      hostRepoDir: baselineDir,
      clientRepoDir: REPO_ROOT,
      workspaceDir: scenario.workspaceDir,
      homeDir: scenario.homeDir,
    })
    try {
      const textarea = await openFixture(editor, scenario.filePath)
      await editor.act(async () => {
        textarea.focus()
        textarea.setSelectionRange(START, END)
        textarea.dispatchEvent(new editor.window.Event('select', { bubbles: true }))
        textarea.dispatchEvent(new editor.window.MouseEvent('mouseup', { bubbles: true }))
      })
      const addButton = await waitFor(
        () => [...editor.document.querySelectorAll('.dsh-fe-editorhead .dsh-fe-btn')].find((node) => node.textContent.trim() === '添加批注' && !node.disabled),
        { label: 'add-annotation button' },
      )
      await editor.act(async () => {
        addButton.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
      })
      const notice = await waitFor(
        () => editor.document.querySelector('.dsh-fe-notice[data-kind="error"]'),
        { label: 'stale-Host notice' },
      )
      // The message must name the real remedy, not send the person to save a
      // file that is already saved.
      assert.match(notice.textContent, /重启 DeepSeek Harness/)
      assert.equal(editor.document.querySelector('.dsh-fe-composer'), null, 'no composer is opened')
      const storePath = path.join(scenario.homeDir, 'file-editor', 'annotations.json')
      await assert.rejects(readFile(storePath, 'utf8'), 'no annotation reached the old Host')
    } finally {
      await editor.unmount()
    }
  })

  await t.test('a legacy annotation stored with CRLF offsets is migrated, not lost', async () => {
    const scenario = await makeScenario('dsh-fe-legacy-')
    const editor = await mountEditor({ repoDir: REPO_ROOT, workspaceDir: scenario.workspaceDir, homeDir: scenario.homeDir })
    try {
      const key = process.platform === 'win32' ? path.resolve(scenario.filePath).toLowerCase() : path.resolve(scenario.filePath)
      const legacyQuote = CRLF.slice(START, END)
      await mkdir(path.join(scenario.homeDir, 'file-editor'), { recursive: true })
      await writeFile(
        path.join(scenario.homeDir, 'file-editor', 'annotations.json'),
        JSON.stringify({
          version: 1,
          files: {
            [key]: {
              path: scenario.filePath,
              items: [{
                id: 'n_legacy',
                start: START,
                end: END,
                quote: legacyQuote,
                prefix: '',
                suffix: '',
                note: '旧记录',
                kind: 'note',
                status: 'open',
                author: 'user',
                createdAt: '',
                updatedAt: '',
              }],
            },
          },
        }),
        'utf8',
      )
      const notes = await editor.fetchJson(`/api/dsh-file-editor/notes?path=${encodeURIComponent(scenario.filePath)}`)
      const view = notes.items[0]
      assert.notEqual(view.anchor, 'lost', 'an old CRLF quote still finds its passage')
      assert.ok(!view.quote.includes('\r'), 'the quote is normalized to LF')
      assert.equal(LF.slice(view.start, view.end), view.quote, 'the reported offsets index the LF buffer')
    } finally {
      await editor.unmount()
    }
  })
})

/**
 * Assert a file contains a marker.
 * @param {string} filePath - file to read.
 * @param {string} marker - expected substring.
 * @param {string} label - assertion label.
 * @returns {Promise<void>} resolves when present.
 */
async function assertFileContains(filePath, marker, label) {
  const text = await readFile(filePath, 'utf8')
  assert.ok(text.includes(marker), label)
}
