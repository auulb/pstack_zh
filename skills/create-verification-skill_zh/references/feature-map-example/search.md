# 搜索笔记

搜索功能允许用户按标题或正文文本查找笔记、查看匹配结果，并将“无匹配项”与“搜索不可用”区分开来。

## Sub-features

- `search-open`：从每个受支持的浏览器入口打开搜索。
- `search-match`：在不修改笔记数据的前提下返回标题与正文匹配项。
- `search-open-result`：在笔记编辑器中打开某条搜索结果。
- `search-empty`：对无匹配的查询展示完整的空状态。
- `search-clear`：清空查询并恢复最近笔记视图。
- `search-cli`：从终端返回相同的匹配笔记。

## How to get to it (user POV)

- 点击浏览器工具栏中的 `Search` 按钮。
- 在浏览器焦点位于可编辑区域之外时按下 `/`。
- 在终端运行 `notes search <query>`。

## Driving it with control-notes

Preconditions:

- Notes 在 `http://127.0.0.1:4173` 运行健康。
- 一次性数据目录中包含 `Quarterly plan`，其正文含有 `Draft budget`。
- `control-notes doctor` 报告预期的 URL 和数据目录。

- **工具栏入口。** 选择 `Search` 按钮。运行 `control-notes browser click --role button --name "Search"`。出现名为 `Search notes` 的对话框，且焦点位于其搜索框内。
- **键盘入口。** 关闭对话框，将焦点移回页面并按下 `/`。运行 `control-notes browser press --key "/"`。弹出同一个对话框，且页面不会插入斜杠字符。
- **标题匹配。** 输入 `quarterly`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "quarterly"`。`Search results` 列表包含 `Quarterly plan` 且不包含 `Grocery list`。
- **正文匹配。** 将查询替换为 `budget`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "budget"`。结果 `Quarterly plan` 保持可见，并附带正文匹配摘要。
- **打开结果。** 选择 `Quarterly plan`。运行 `control-notes browser click --role link --name "Quarterly plan"`。对话框关闭，编辑器标题显示为 `Quarterly plan`。
- **空状态。** 重新打开搜索并输入 `volcano`。运行 `control-notes browser fill --role searchbox --name "Search notes" --value "volcano"`。搜索完成后出现名为 `No matching notes` 的状态提示。
- **清空查询。** 选择 `Clear search`。运行 `control-notes browser click --role button --name "Clear search"`。搜索框清空，且 `Recent notes` 区域替代结果列表。
- **CLI 匹配。** 从终端搜索。运行 `control-notes cli -- notes search "quarterly" --format json`。退出码为 `0`，stdout 包含一个标题为 `Quarterly plan` 的对象。
- **CLI 未命中。** 搜索不存在的值。运行 `control-notes cli -- notes search "volcano" --format json`。退出码为 `0`，stdout 为 `[]`。
- **留存证明。** 捕获包含结果的状态。运行 `control-notes browser snapshot --aria --path artifacts/search/results.aria.txt` 与 `control-notes browser screenshot --path artifacts/search/results.png`。两份产物均能识别 Notes、查询词与 `Quarterly plan`。

## Gotchas

- 当编辑器或搜索框获得焦点时按下 `/` 会输入字符，而不会打开搜索。
- 结果会在短暂防抖（debounce）后更新；应等待结果列表或空状态出现，而不是固定 sleep。
- 已归档笔记默认被排除，除非用户启用 `Include archived`。
- CLI 默认输出面向人类阅读的格式；进行稳定断言时请使用 `--format json`。
- 打开搜索结果会改变浏览器状态；证明下一个查询前需重新打开搜索。
