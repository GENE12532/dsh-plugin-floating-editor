/**
 * UI-polish regression tests: the composer annotation entry, the hidden
 * annotation card descriptor, and the vertical file-editor tab.
 *
 * These tests mount the real Client half in jsdom. The card test uses a fake
 * draft-attachment service so it can assert exactly what would reach DSH's
 * native attachment rail without uploading anything.
 */

import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { REPO_ROOT, mountEditor, waitFor } from './harness.mjs'

/** Passage long enough for head/tail to be shorter than the quote. */
const PASSAGE = 'SELECTED-PASSAGE-0123456789-ABCDEFGHIJ'
const CONTENT = `before\n${PASSAGE}\nafter\n`

/**
 * Create one isolated workspace with a text file.
 * @returns {Promise<{ workspaceDir: string, homeDir: string, filePath: string }>} the scenario.
 */
/**
 * Read a jsdom File (its Blob lacks text() in this jsdom version).
 * @param {any} window - the jsdom window.
 * @param {any} file - the File.
 * @returns {Promise<string>} the text.
 */
function readFileText(window, file) {
  return new Promise((resolve, reject) => {
    const reader = new window.FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

async function makeScenario() {
  const baseDir = await mkdtemp(path.join(tmpdir(), 'dsh-ui-polish-'))
  const workspaceDir = path.join(baseDir, 'workspace')
  const homeDir = path.join(baseDir, 'home')
  await mkdir(workspaceDir, { recursive: true })
  await mkdir(homeDir, { recursive: true })
  const filePath = path.join(workspaceDir, 'report.txt')
  await writeFile(filePath, CONTENT, 'utf8')
  return { workspaceDir, homeDir, filePath }
}

test('annotation card carries ten-character head/tail and no full quote', async (t) => {
  const scenario = await makeScenario()
  const editor = await mountEditor({ repoDir: REPO_ROOT, workspaceDir: scenario.workspaceDir, homeDir: scenario.homeDir })
  t.after(() => editor.unmount())

  const { annotationCardOf, annotationCardText, annotationCardFileName, TAB_PATH } = editor.clientModule.__test
  const item = {
    id: 'n_7f3a',
    quote: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    startLine: 40,
    startColumn: 3,
    endLine: 41,
    endColumn: 12,
    start: 996,
    end: 1047,
    note: '重点检查这段',
    anchor: 'exact',
    kind: 'note',
    status: 'open',
    author: 'user',
  }
  const card = annotationCardOf('E:\\工作区\\报告.md', item)
  const text = annotationCardText(card)

  assert.equal(card.head, '0123456789')
  assert.equal(card.tail, 'QRSTUVWXYZ')
  assert.equal(card.start.line, 40)
  assert.equal(card.start.column, 3)
  assert.equal(card.end.line, 41)
  assert.equal(card.end.column, 12)
  assert.equal(card.endInclusive.column, 11)
  assert.equal('quote' in card, false)
  assert.equal(text.includes(item.quote), false)
  assert.match(annotationCardFileName(card), /^批注卡-7f3a\.md$/)
  assert.match(TAB_PATH, /Q30 75/)
})

test('the composer entry inserts a card through draft attachments, never text', async (t) => {
  const scenario = await makeScenario()
  const editor = await mountEditor({ repoDir: REPO_ROOT, workspaceDir: scenario.workspaceDir, homeDir: scenario.homeDir })
  t.after(() => editor.unmount())

  const added = await editor.fetchJson('api/dsh-file-editor/notes', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path: scenario.filePath, quote: PASSAGE, note: '重点检查这段' }),
  })
  assert.equal(added.ok, true)

  const drafts = []
  const attachments = []
  const inserted = []
  const fakeConversation = {
    createDrafts(sessionId, files) {
      drafts.push({ sessionId, files })
      return [{ id: 'draft-1' }]
    },
    releaseDraftAttachments() {},
  }
  const fakeActions = {
    addAttachments(ids) {
      attachments.push(ids)
      return true
    },
    insertText(value) {
      inserted.push(value)
      return true
    },
  }

  const view = await editor.mountSlot('conversation.input.left', 'file-editor-annotations', {
    sessionId: 'session-1',
    draftApi: () => fakeConversation,
    inputActions: fakeActions,
    openEditor: () => {},
  })

  const button = await waitFor(() => view.container.querySelector('.dsh-ann-button'), { label: 'annotation button' })
  await editor.act(async () => {
    button.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
  })
  const panel = await waitFor(() => view.container.querySelector('.dsh-ann-panel'), { label: 'annotation panel' })
  assert.equal(panel.textContent.includes(PASSAGE), false)
  const insert = await waitFor(() => view.container.querySelector('.dsh-ann-insert'), { label: 'insert card' })
  await editor.act(async () => {
    insert.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
  })
  await waitFor(() => drafts.length === 1, { label: 'draft created' })

  assert.equal(inserted.length, 0)
  assert.equal(drafts[0].sessionId, 'session-1')
  assert.equal(drafts[0].files.length, 1)
  assert.deepEqual(attachments, [['draft-1']])

  const file = drafts[0].files[0]
  assert.ok(file.name.startsWith('批注卡-'))
  assert.ok(file.name.endsWith('.md'))
  assert.equal(file.name.includes('报告'), false)
  assert.equal(file.name.includes('L2'), false)

  const text = await readFileText(editor.window, file)
  const fenced = text.match(/```json\n([\s\S]*?)\n```/)
  assert.ok(fenced, 'descriptor JSON is present')
  const card = JSON.parse(fenced[1])
  assert.equal(card.path, scenario.filePath)
  assert.equal(card.start.line, 2)
  assert.equal(card.start.column, 1)
  assert.equal(card.end.line, 2)
  assert.equal(card.endInclusive.column, PASSAGE.length)
  assert.equal(card.head, PASSAGE.slice(0, 10))
  assert.equal(card.tail, PASSAGE.slice(-10))
  assert.equal('quote' in card, false)
  assert.equal(text.includes(PASSAGE), false)
})

test('the vertical tab renders the bookmark shape and opens the editor', async (t) => {
  const scenario = await makeScenario()
  const editor = await mountEditor({ repoDir: REPO_ROOT, workspaceDir: scenario.workspaceDir, homeDir: scenario.homeDir })
  t.after(() => editor.unmount())

  let opened = 0
  const view = await editor.mountSlot('conversation.input.dock', 'file-editor-tab', {
    sessionId: 'session-1',
    openEditor: () => {
      opened += 1
    },
  })
  const tab = await waitFor(() => view.container.querySelector('.dsh-fe-tab'), { label: 'file-editor tab' })
  assert.match(tab.textContent, /文件编辑/)
  const shape = tab.querySelector('path')
  assert.equal(shape.getAttribute('d'), editor.clientModule.__test.TAB_PATH)
  await editor.act(async () => {
    tab.dispatchEvent(new editor.window.MouseEvent('click', { bubbles: true }))
  })
  assert.equal(opened, 1)
})
