# dsh-plugin-floating-editor

**中文** | [English](#english)

DeepSeek Harness Web GUI 的**浮层文本/代码编辑器**：浏览工作区、就地修改文件，并把勾画与批注留在原文上，供 AI 定点读取和处理。

- 编辑器以**浮层**盖在对话之上：对话、右侧栏、会话本身都不卸载，关闭后回到原样，不会丢状态
- 工作区目录浏览、就地编辑、`Ctrl/Cmd+S` 保存、`Tab` 缩进、新建文件
- 勾画与批注：编辑时高亮可见（透明文字 + 底层高亮层），预览模式可点高亮定位
- 输入框「批注」按钮（原「文件编辑」按钮的位置）：弹出全部批注；「插入卡片」只把一张隐藏描述文件加入输入框，不插入被批注正文
- 输入框左侧竖排「文件编辑」书签：浅蓝底、蓝色条纹边、右侧内凹弧，点击打开浮层编辑器
- 面向模型的工具 **`file_annotations`**（`list` / `add` / `update` / `resolve`）读取同一批批注，带行号与锚点状态

## 安装

推荐从 DeepSeek Harness 插件市场安装 **Floating File Editor**。

从 npm 装入某个 profile：

```bash
plugin_manager install_bundle "@gene12532/dsh-file-editor"
```

从本地目录安装：

```bash
plugin_manager install_bundle "/path/to/dsh-plugin-floating-editor"
```

启用后刷新一次 Web 页面（`F5`）。

> 插件分两半：浏览器半在刷新页面后立即更新；宿主半运行在 profile 的 Node 进程里，只按 `F5` 不会重新加载。只刷新页面就去批注 CRLF 文件时，旧宿主会用 LF 偏移切原始 CRLF 文本，从而误报“选中的内容不在已保存的文件里”。0.1.2 起会探测宿主版本，直接提示**重启 DeepSeek Harness**（重启后宿主侧的修复、旧批注迁移和 `file_annotations` 工具才生效）。LF 文件不受影响，无需重启。

## 使用

| 入口 | 位置 |
|---|---|
| 输入框「批注」 | 消息输入框工具栏左侧（原「文件编辑」位置） |
| 文件编辑器 | 输入框左缘的竖排书签「文件编辑」 |
| 侧边栏底部 | 设置按钮旁的文件图标 |
| 右侧栏 | 文件树头「文件编辑」、文件预览头「编辑此文件」 |

在编辑器里：选工作区 → 打开文件 → 修改 → `Ctrl/Cmd+S` 保存。
选中文字后点「添加批注」写批注（勾「仅高亮」则不写字只标记）；右侧批注栏可定位、编辑、标记已处理、删除，拖左边缘可调宽度。
点输入框的「批注」按钮，在弹出列表里点「插入卡片」：输入框只出现一张卡片，不出现原文；卡片对应的隐藏描述文件带有文件路径、起止行/列、开头/结尾各 10 字和批注内容，发送后 AI 按描述文件读取原文。

关闭：左上角 `←`、`Esc`、或点击浮层外的遮罩。

## AI 侧

`file_annotations` 返回每条批注的：

- 精确引用原文与 1-based 行号区间
- 批注内容、状态（`open` / `resolved`）、作者（`user` / `ai`）
- 锚点状态：`exact`（原位）、`moved`（编辑后重新定位）、`lost`（原文已不存在）、`file-missing`、`file-too-large`

偏移统一为**文本框坐标**（LF）：浏览器会把 CRLF / 单独的 CR 归一成 LF，所以编辑器缓冲区与批注偏移都是 LF；落盘时按文件原有行尾写回（CRLF 文件仍是 CRLF）。旧版本写入的、带 `\r\n` 的批注在读取时会自动重新定位并迁移。

典型流程：勾出需要改的句子 → 让 AI 按批注处理 → 它 `list` 后自行读上下文、用文件工具修改，再对每条批注 `resolve` 并写一句结论。

## 数据与安全

- 批注不写进仓库，存放于 `<DSH_HOME>/file-editor/annotations.json`，按文件真实路径索引、原子写入；文件被删除后批注仍可读（标记为 `file-missing`）
- 所有宿主路由仅限本机回环（socket 地址、`Host` 头、禁止转发头、同源标记），且只允许**已注册工作区目录**内的路径；同时校验最近存在祖先的真实路径，防止符号链接越界
- 读上限 2 MiB、写上限 8 MiB，含 NUL 字节视为二进制
- 新建批注锚定**已保存**的文件内容，脏缓冲区会先保存：保证偏移描述的是 AI 真能读到的文本

## 开发

纯 JavaScript，无构建步骤。宿主半边（`index.js`、`annotations.js`）运行在 profile 的 Node 进程；浏览器半边（`client.js`）由 Harness 模块系统加载。

```bash
node --check index.js
node --check annotations.js
node --check client.js
npm test        # 真实 Host 路由 + jsdom 里的真实 React 组件，跑端到端批注回归
```

### 回滚

这次 UI 调整前打了检查点标签 `checkpoint/pre-ui-polish`；更早的 `checkpoint/pre-annotation-fix` 仍保留。插件由 profile 以 `link:` 方式加载，所以回滚只需还原文件并刷新页面（`F5`），无需重装；本次只改浏览器半，正常更新也不需要重启 Host：

```bash
node scripts/rollback.mjs            # 默认还原 checkpoint/pre-ui-polish，只打印计划
node scripts/rollback.mjs --yes      # 还原 index.js / annotations.js / client.js / package.json
node scripts/rollback.mjs --tag checkpoint/pre-annotation-fix --yes  # 回到更早的修复前状态
```

回滚不会改动 `<DSH_HOME>/file-editor/annotations.json`，已有批注仍可读。浮层和两个输入框入口都包了错误边界：即使渲染失败，也只影响出错的入口，不会让输入框或对话崩溃。

## 许可证

MIT © Gene12532

---

<a id="english"></a>

# dsh-plugin-floating-editor

[中文](#dsh-plugin-floating-editor) | **English**

A **floating text/code editor** for the DeepSeek Harness Web GUI: browse the workspace, edit files in place, and leave highlights and annotations on the text for the agent to read.

- The editor floats above the conversation: the chat, its right column and the session never unmount, so closing it returns you exactly where you were
- Workspace folder browser, in-place editing, `Ctrl/Cmd+S`, `Tab` indent, new files
- Highlights and annotations with an editable highlight layer; the preview mode jumps to a passage
- Composer 「Annotations」 button (the former file-editor seat): the list opens as a popover; 「Insert card」 adds only a hidden descriptor file to the composer, never the quoted passage
- Vertical 「File Editor」 bookmark on the composer's left edge: light blue fill, blue striped border, concave right edge, opens the floating editor
- The model-facing tool **`file_annotations`** (`list` / `add` / `update` / `resolve`) reads the same annotations, with line numbers and anchor state

## Install

Marketplace (recommended): install **Floating File Editor** from the DeepSeek Harness plugin market.

From npm into a profile:

```bash
plugin_manager install_bundle "@gene12532/dsh-file-editor"
```

From a local checkout:

```bash
plugin_manager install_bundle "/absolute/path/to/dsh-plugin-floating-editor"
```

Reload the Web page once (`F5`) after enabling.

> The plugin has two halves. The browser half updates on refresh; the Host half
> runs inside the profile's Node process and is only loaded at startup. Against
> a stale Host, adding an annotation to a CRLF file would fail with the
> misleading "save the file first" message (the old Host slices raw text with LF
> offsets). Since 0.1.2 the Client probes `/version` and tells you to restart
> DeepSeek Harness — a page refresh cannot reload the Host. LF files keep
> working without a restart.

## Use

| Entry point | Where |
|---|---|
| Composer 「Annotations」 | left of the message composer toolbar (the former file-editor seat) |
| File editor | vertical 「File Editor」 bookmark on the composer's left edge |
| Sidebar foot | icon beside Settings |
| Right Sidebar | 「文件编辑」 in the Files tab, 「编辑此文件」 in a file preview |

Pick a workspace, open a file, edit it, `Ctrl/Cmd+S`. Select text and press 「添加批注」 to write a note (tick 「仅高亮」 to mark without one). The annotations rail locates, edits, resolves or deletes a note; drag its left edge to resize. Open the composer's 「Annotations」 popover and press 「Insert card」: the composer shows one card, not the quoted text. The hidden descriptor carries the path, start/end line and column, ten characters of head and tail, and the note; the agent reads the original file from that descriptor.

Close with `←`, `Esc`, or a click on the dimmed background.

## Agent side

`file_annotations` reports, for every annotation: the exact quoted passage and its 1-based line range, the note, its status (`open` / `resolved`), the author (`user` / `ai`), and an anchor state — `exact`, `moved` (relocated after edits), `lost` (the passage no longer occurs), `file-missing`, or `file-too-large`.

Offsets are **textarea coordinates** (LF): a browser normalizes CRLF and lone CR to LF in a textarea value, so both the editor buffer and every annotation offset are LF; a save restores the file's own line endings (a CRLF file stays CRLF). Annotations written by older versions, whose quotes still contain `\r\n`, are re-anchored and migrated on read.

Typical loop: mark the weak sentences, ask the agent to work through them; it calls `list`, reads context with its own file tools, edits, then `resolve`s each note with a closing line.

## Data and security

- Annotations never enter the repository: they live in `<DSH_HOME>/file-editor/annotations.json`, keyed by resolved path, written atomically. A deleted file leaves its notes readable as `file-missing`
- Every Host route is loopback-fenced (socket address, `Host` header, no forwarding header, same-origin markers) and refuses any path outside a registered workspace folder — in its spelled form and through the real path of its nearest existing ancestor
- Reads cap at 2 MiB, writes at 8 MiB; NUL bytes are treated as binary
- A new annotation anchors to the **saved** file, so a dirty buffer is saved first: offsets always describe text the agent can read

## Development

Plain JavaScript, no build step. The Host half (`index.js`, `annotations.js`) runs under the profile's Node process; the Client half (`client.js`) is loaded by the Harness module system.

```bash
node --check index.js
node --check annotations.js
node --check client.js
npm test        # real Host routes + the real React component in jsdom: end-to-end annotation regression
```

### Rollback

A checkpoint tag, `checkpoint/pre-ui-polish`, was created before this composer UI work; the older `checkpoint/pre-annotation-fix` remains available. The profile loads this directory through a `link:` dependency, so rolling back is just restoring the files and refreshing the page (`F5`) — no reinstall. This change is Client-only, so a normal update does not need a Host restart:

```bash
node scripts/rollback.mjs            # print the plan (defaults to checkpoint/pre-ui-polish)
node scripts/rollback.mjs --yes      # restore index.js / annotations.js / client.js / package.json
node scripts/rollback.mjs --tag checkpoint/pre-annotation-fix --yes  # older pre-fix state
```

A rollback never touches `<DSH_HOME>/file-editor/annotations.json`, so existing notes stay readable. The floating panel and the two composer entries are wrapped in error boundaries: a render failure only removes the failing entry, leaving the composer and conversation usable.

## License

MIT © Gene12532
