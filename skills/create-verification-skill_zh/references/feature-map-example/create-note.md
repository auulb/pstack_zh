# 创建笔记

创建笔记允许用户通过浏览器或 CLI 保存一条带标题的笔记、取消未完成的草稿，并从另一个面向用户的视图确认笔记已持久保存。

## Sub-features

- `create-open`：从每个浏览器入口打开空白编辑器。
- `create-save`：持久化保存标题和正文。
- `create-cancel`：丢弃未完成的浏览器草稿。
- `create-cli`：从终端创建相同结构的笔记。

## How to get to it (user POV)

- 点击浏览器工具栏中的 `New note` 按钮。
- 在浏览器焦点位于可编辑区域之外时按下 `n`。
- 在终端运行 `notes create --title <title> --body <body>`。

## Driving it with control-notes

Preconditions:

- Notes 在 `http://127.0.0.1:4173` 运行健康。
- 当前不存在标题为 `Release checklist` 的笔记。
- `control-notes doctor` 报告预期的 URL 和一次性数据目录。

- **打开编辑器。** 选择 `New note`。运行 `control-notes browser click --role button --name "New note"`。出现名为 `Note editor` 的表单，焦点落在 `Title` 文本框中。
- **输入内容。** 填写标题和正文。运行 `control-notes browser fill --role textbox --name "Title" --value "Release checklist"` 与 `control-notes browser fill --role textbox --name "Body" --value "Tag and publish"`。`Save note` 按钮变为可用状态。
- **保存笔记。** 选择 `Save note`。运行 `control-notes browser click --role button --name "Save note"`。出现名为 `Note saved` 的状态提示，且标题显示为 `Release checklist`。
- **确认持久化。** 返回笔记列表并重新打开该笔记。运行 `control-notes browser click --role link --name "All notes"` 与 `control-notes browser click --role link --name "Release checklist"`。编辑器中同时显示已保存的标题和正文。
- **取消草稿。** 打开一条新笔记，输入 `Discard me`，然后选择 `Cancel`。运行 `control-notes browser click --role button --name "New note"`、`control-notes browser fill --role textbox --name "Title" --value "Discard me"` 以及 `control-notes browser click --role button --name "Cancel"`。视图返回笔记列表，且不存在名为 `Discard me` 的链接。
- **CLI 入口。** 创建第二条笔记。运行 `control-notes cli -- notes create --title "CLI note" --body "Created from terminal" --format json`。退出码为 `0`，stdout 包含新笔记的 ID 和标题。
- **留存证明。** 从 `All notes` 重新打开两条已保存的笔记。运行 `control-notes browser snapshot --aria --path artifacts/create-note/list.aria.txt` 与 `control-notes browser screenshot --path artifacts/create-note/list.png`。两份产物均展示 `Release checklist` 和 `CLI note`。

## Gotchas

- 当焦点在文本框内时按下 `n` 会输入字符 `n`，而不会打开新编辑器。
- 保存时会对标题首尾去空白；断言时应检查渲染后的标题，而不是草稿输入框中的值。
- 仅凭保存成功提示不足以作为证明；必须从列表中重新打开该笔记。
- 在夹具（fixture）清理阶段删除 `Release checklist` 和 `CLI note`，但保留它们的证明产物。
