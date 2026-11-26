# dsh-plugin-floating-editor

A floating text/code editor for the **DeepSeek Harness Web GUI**: browse the
workspace, edit files in place, and leave highlights and annotations that the
agent can read and act on.

- A floating editor panel above the conversation — the chat, its right column and
  the session never unmount, so closing the editor returns you exactly where you were.
- Workspace folder browser, in-place editing, `Ctrl/Cmd+S`, `Tab` indent, new files.
- Highlights and annotations with an editable highlight layer: marked passages stay
  visible while you type.
- An annotation strip above the composer: list, insert, copy, or drag a note into
  the composer so the agent receives the exact passage and your note.
- The model-facing tool **`file_annotations`** (`list` / `add` / `update` /
  `resolve`) reads the same annotations, with line numbers and anchor state.

## Install

Marketplace (recommended): install **Floating File Editor** from the DeepSeek
Harness plugin market.

From npm into a profile:

```bash
# in the DeepSeek Harness profile that should carry the plugin
plugin_manager install_bundle "@gene12532/dsh-file-editor"
```

From a local checkout:

```bash
plugin_manager install_bundle "/absolute/path/to/dsh-plugin-floating-editor"
```

After enabling, reload the Web page once (`F5`).

## Use

| Entry point | Where |
|---|---|
| Composer 「文件编辑」 | left of the message composer |
| Sidebar foot | icon beside Settings |
| Right Sidebar | 「文件编辑」 in the Files tab, 「编辑此文件」 in a file preview |

Inside the editor: pick a workspace, open a file, edit it, `Ctrl+S` to save.
Select text and press 「添加批注」 to write a note (or tick 「仅高亮」 to mark the
passage only). The annotations rail lists the file's notes, jumps to a passage,
edits, resolves or deletes one; drag its left edge to resize it. Drag a note into
the composer — or use the annotation strip — to hand the passage to the agent.

Close with `←`, `Esc`, or a click on the dimmed background.

## Agent side

`file_annotations` reports every annotation with:

- the exact quoted passage and its 1-based line range,
- your note, its status (`open` / `resolved`) and author (`user` / `ai`),
- an anchor state: `exact`, `moved` (relocated after edits), `lost` (the passage no
  longer occurs), `file-missing`, or `file-too-large`.

A typical loop: mark the weak sentences, ask the agent to work through the
annotations; it calls `list`, reads context with its own file tools, edits, then
`resolve`s each note with a closing line.

## Data and security

- Annotations live outside the repository, in
  `<DSH_HOME>/file-editor/annotations.json`, keyed by the file's resolved path and
  written atomically. Deleting a file leaves its notes readable as `file-missing`.
- Every Host route is loopback-fenced (socket address, `Host` header, no forwarding
  header, same-origin markers) and refuses any path outside a registered workspace
  folder — in its spelled form and through the real path of its nearest existing
  ancestor. Reads cap at 2 MiB, writes at 8 MiB, NUL bytes are treated as binary.
- A new annotation anchors to the **saved** file, so adding one on a dirty buffer
  saves first: the offsets always describe text the agent can actually read.

## Development

Plain JavaScript, no build step. The Host half (`index.js`, `annotations.js`) runs
under the profile's Node process; the Client half (`client.js`) is a browser bundle
served by the Harness module system.

```bash
node --check index.js
node --check annotations.js
node --check client.js
```

## License

MIT © Gene12532
