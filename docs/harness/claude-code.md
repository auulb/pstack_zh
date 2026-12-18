# 在 Claude Code 中运行 pstack_zh

`pstack_zh` 技能正文沿用 Cursor 原语名称。在 Claude Code 中使用时，每次会话通读本文件一次，然后按下方对照表将技能中的每个 Cursor 名称映射为 Claude Code 等价项。`<pstack>` 表示存放 `skills/` 与 `docs/` 的插件根目录。若某个 Cursor 字段不在表中，直接省略并说明；切勿传递工具 schema 拒绝的字段或取值。

## 工具映射（Tools）

| Cursor | Claude Code |
| --- | --- |
| `Task` | `Agent` |
| `AskQuestion` | `AskUserQuestion`。在 `-p` 模式下该工具不可用，直接以纯文本提问。 |
| 打开 todolist，或将步骤复制到 todolist 工具 | 若当前会话提供 `TodoWrite` 则使用它；否则在回复中维护任务列表并在每个阶段更新。 |
| 运行另一个 pstack 技能（`/<name>_zh` 或“**`<name>_zh`** 技能”） | 使用 `Read` 读取 `<pstack>/skills/<name>_zh/SKILL.md` 并遵循其指令。`Skill` 工具会拒绝大多数带 `disable-model-invocation: true` 的 pstack 技能。提示用户手动输入时，写 `/pstack_zh:<name>_zh`（若以独立技能安装则写 `/<name>_zh`）。 |
| `Grep`、`Glob` | 当会话未提供 `Grep` 或 `Glob` 时，通过 `Bash` 运行 `rg`。 |

## 子代理字段映射（Subagent fields）

| Cursor | Claude Code |
| --- | --- |
| `subagent_type: generalPurpose` | `subagent_type: "general-purpose"` |
| `poteto-agent`、`comment-sicko` | `pstack_zh:poteto-agent`、`pstack_zh:comment-sicko`（或显式读取对应参考文件） |
| `poteto-agent` 文件中的 `model:` 行 | 其中保存的是 Cursor 模型 slug。每次调用 `Agent` 启动 `poteto-agent` 时，按下方“模型映射”表传入 `model` 和 `effort`，确保 Cursor slug 永远不会发往 API。 |
| `readonly: true` | `subagent_type: "Explore"`。该类型仍保留 `Bash`，因此简报中还需注明“禁止编辑任何文件”，事后检查 `git status`。 |
| `readonly: false` | `general-purpose`，保留当前会话的 MCP 服务器。 |
| `environment: "cloud"` | `isolation: "worktree"`，并在简报中指明 worker 需要检出的分支或提交。 |
| `environment: "local"` | 省略。 |
| `cloud_base_branch: <b>` | 指示 worker 先检出分支 `<b>`。 |
| `run_in_background: true` | 省略。子代理默认在后台运行，完成后自动通知。 |
| `resume` | 启动新的子代理，并将前一次执行结果粘贴到其任务简报中。 |
| `file_attachments` | 在任务简报中列出对应文件路径。 |

## 模型映射（Models）

| Cursor | Claude Code |
| --- | --- |
| `claude-<family>-<version>-<effort>[-fast]`（例如 `claude-opus-5-5-xhigh`） | `model: "opus"` 与 `effort: "xhigh"`。`model` 仅接受 `opus`、`sonnet`、`haiku`、`fable`；去掉 `-fast` 后缀。 |
| `gemini-*` 或其他非 Claude 模型 slug | 省略 `model`，让子代理使用当前会话默认模型，并向用户说明。 |
| `auto` 或 `inherit-parent` | 省略 `model`。 |
| `pstack-models.mdc` 规则（`~/.cursor/rules/pstack-models.mdc`） | `~/.claude/rules/pstack-models.md`。Claude Code 会在每次新会话自动加载该目录，因此角色配置行已在上下文中；若不在，手动读取该文件。若文件或对应角色行缺失，回退到技能默认 slug。 |
| 角色值 `<model> <effort>`（例如 `opus high`） | `model: "opus"` 与 `effort: "high"`。 |

## `setup-pstack_zh`

Claude Code 会将 `~/.claude/rules/` 下的所有 `.md` 文件自动加载到每个新会话中，因此 `setup-pstack_zh` 应将规则写入该目录。按其步骤执行并做如下调整：

- **检测（Detect）**：可用模型取自 `Agent` 工具 schema 列出的 `model` 值，并与 `effort` 取值组合。真实模型写作 `<model> <effort>`（例如 `opus xhigh`），推理档位位于末尾，这样预算换算步骤可直接沿用。
- **默认值（Defaults）**：按上表映射默认 slug：`claude-opus-5-5-xhigh-fast` 映射为 `opus xhigh`，`claude-opus-5-5-high-fast` 映射为 `opus high`，`claude-fable-5-2-high` 映射为 `fable high`，`gemini-4-neon-xhigh` 映射为 `inherit-parent`。
- **写入（Write）**：写入 `~/.claude/rules/pstack-models.md`，不带 frontmatter，依次写入注释行、`# budget` 行以及第 5 步中每个角色的配置行，整文件覆写。切勿将角色行写入 `CLAUDE.md` 或 `AGENTS.md`。

## 路径映射（Paths）

| Cursor | Claude Code |
| --- | --- |
| `.cursor/skills/`、`~/.cursor/skills/` | `.claude/skills/`、`~/.claude/skills/` |
| `~/.cursor/plugins/`、`.cursor-plugin/plugin.json` | `~/.claude/plugins/`、`.claude-plugin/plugin.json` |
| `.cursor/rules/*.mdc`、always-applied 规则 | `CLAUDE.md`，若无 `CLAUDE.md` 则写入 `AGENTS.md`。Claude Code 不读取 `.mdc` 文件（模型规则文件除外，见“模型映射”）。 |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | 若本地存在 `<pstack>/<path>` 则优先读取本地副本，不要远程抓取；仅在用户需要外链时给出 URL。 |
| `~/.cursor/projects/<slug>/agent-transcripts/` 下的会话记录 | `~/.claude/projects/<slug>/<session>.jsonl`。`<slug>` 是将工作区路径中的所有 `/` 与 `.` 替换为 `-` 后的结果（如 `/Users/you/proj` 变为 `-Users-you-proj`）。该目录下最新的 `.jsonl` 即当前会话，其 `<session>/subagents/` 子目录保存子代理记录。仅读取当前工作区对应的目录。 |

## 仅限 Cursor 的功能（Cursor-only features）

Claude Code 没有 Cursor Automations、Bugbot、Cursor Cloud Agents 或内置 PR 工具。当某一步需要这些功能时，在回复中输出一行 `Skipped in Claude Code: <step>. <reason>.`（或中文等价提示），然后继续下一步。不要停下、不要追问、不要重试。若后续步骤依赖被跳过步骤生成的产物（例如 URL 或密钥），保留占位符并在该行中说明。

| Cursor | Claude Code |
| --- | --- |
| Cursor Automations：routines、`update_state` 调用、`api2.cursor.sh/automations` webhook、routine 唤醒与 `SendToUser` 密钥请求 | 输出跳过行并继续。 |
| Bugbot | GitHub PR 上的 Bugbot 评论属于普通审查线程，按步骤给出的 Forge CLI 命令正常分诊。若 PR 上没有 Bugbot 检查项或评论，跳过启动、等待或配置 Bugbot 的步骤。 |
| Cursor Cloud Agents | `environment: "cloud"` 按“子代理字段映射”表转为 worktree。依赖云端代理本身（如仪表盘状态或专属云端机器）的步骤按跳过协议处理。 |
| 内置 PR 工具 | 使用步骤中给出的 Forge 命令（例如 `gh pr create`）。这不属于跳过，无需输出跳过行。 |
