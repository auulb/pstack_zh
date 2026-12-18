### 打开 PR（Opening a PR）

在其余所有代码类 Playbook 的末尾调用。

基于主干新建独立的 git worktree 开展工作，避免混入无关改动。变基整理成小而可直接合入的提交。提交前先在 diff 上运行 `cursor-team-kit` 插件的 `/deslop`。

标题格式：`type(scope): subject`，若变更围绕某个真实符号展开，在标题中点明该符号名。正文写成 40 行以内、一分钟可读完的简报，按顺序包含以下 `##` 小节并省略空节：`## Why`、`## What changed`、`## Scope`、`## Tradeoffs`（仅列出审阅者很可能会追问的被拒替代方案）、`## Blast Radius`、`## Verification`。

后续依赖 PR 通过设置 base branch 堆叠。以可审阅状态直接打开 PR：若当前运行环境提供 PR 工具，传 `draft: false`；否则使用不带 `--draft` 的 `gh pr create`，或在 Origin CLI 能解析仓库时使用 `origin pr create --status open`。打开 PR 本身不会自动启动 babysit。
