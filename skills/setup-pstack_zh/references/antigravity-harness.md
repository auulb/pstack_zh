# 在 Antigravity 中运行 pstack_zh

`pstack_zh` 忠实保留了上游 Cursor 插件的方法论与术语。在 Antigravity 中运行任意 `pstack_zh` 技能时，每次会话通读本适配表一次，按下方映射表将技能中的 Cursor 原语转换为 Antigravity 等价工具与路径。若遇到表中未列出的 Cursor 专属字段，直接省略并简要说明；切勿向工具传入其 schema 不接受的参数。

## 工具映射（Tools）

| Cursor 原语 | Antigravity 等价用法 |
| --- | --- |
| `Task` | `invoke_subagent`（发起新子代理）或 `send_message`（向已启动的子代理续发消息）。 |
| `AskQuestion` | `ask_question`（多选/单选结构化澄清）；简单的“是/否”或开放问题直接用纯文本提问。 |
| 打开 todolist / 将步骤写入 todolist 工具 | `update_steps`（展示并持续更新实时步骤清单）配合 `update_focus`（更新阶段状态）。 |
| 调用另一个 pstack 技能（`/<name>_zh` 或“遵循 **`<name>_zh`** 技能”） | 使用 `read_file` 直接读取同级目录下的 `../<name>_zh/SKILL.md` 并遵循其指令。全部 60 个 `pstack_zh` 技能均设置 `disable-model-invocation: true`，不会常驻 `<skills>` 清单，因此必须显式读取文件。提示用户手动触发时，写 `/<name>_zh`（注意冲突消解后的 `/pstack-tdd_zh` 与 `/pstack-teach_zh`）。 |
| `Grep`、`Glob`、`Read`、`Edit`、`Write`、`Shell` | 分别对应 Antigravity 内置的文件读取（`read_file`）、编辑（`edit_file`）、写入（`write_file`）与命令执行（`run_command`，配合 `rg`/`fd`/`find`）。 |

## 子代理参数映射（Subagent fields）

| Cursor 原语 | Antigravity 等价用法 |
| --- | --- |
| `subagent_type: "generalPurpose"` | `TypeName: "self"`（完整读写与命令执行能力）。 |
| `subagent_type: "poteto-agent"` | `TypeName: "self"`，并在 `Prompt` 开头显式要求子代理先读取 `poteto-mode_zh/references/poteto-agent.md`、`poteto-mode_zh/SKILL.md` 与 `poteto-mode_zh/worker.md`。 |
| `subagent_type: "comment-sicko"` | `TypeName: "self"`（或自定义只读审查子代理），并在 `Prompt` 开头显式要求子代理读取 `no-comments_zh/references/comment-sicko.md` 并严格遵守其只删注释不改业务代码的约束。 |
| `readonly: true` | `TypeName: "research"`（只读调研沙箱），或使用 `TypeName: "self"` 并在 `Prompt` 中明确声明“禁止修改任何文件”，完成后检查 `git status`。 |
| `readonly: false` | `TypeName: "self"`。 |
| `environment: "cloud"` | `Workspace: "branch"` 或 `"share"`（隔离工作区），或在本地使用 `git worktree` 隔离，并在 `Prompt` 中指明目标分支/提交。 |
| `environment: "local"` | `Workspace: "inherit"`（默认值，可省略）。 |
| `cloud_base_branch: <b>` | 在子代理 `Prompt` 中要求先检出 `<b>` 分支或基于 `<b>` 创建 worktree。 |
| `run_in_background: true` | 省略；`invoke_subagent` 默认后台异步运行并在完成后主动唤醒父代理，无需轮询。 |
| `resume` | 使用 `send_message` 发给原 `conversationId` 继续同一子代理上下文，或新建子代理并粘贴前序结果摘要。 |
| `file_attachments` | 在 `Prompt` 中列出相关文件的绝对路径，指示子代理用 `read_file` 读取。 |

## 模型映射（Models）

| Cursor 原语 | Antigravity 等价用法 |
| --- | --- |
| `claude-opus-5-5-xhigh-fast`、`claude-opus-5-5-high-fast` 等 Cursor slug | Antigravity 的 `invoke_subagent` 仅接受 `Model: "inherit" | "pro" | "flash" | "flash_lite"`（切勿把 Cursor slug 原样传给 `Model` 参数）。常规编码、审查、架构与核心委派默认用 `"inherit"` 或 `"pro"`；轻量高速扫描用 `"flash"`；极轻量批量机械任务用 `"flash_lite"`。 |
| 异构多模型评审团（`arena_zh`、`interrogate_zh` 中配置的 `claude-*` / `gemini-*` 席位） | 若当前会话未提供跨厂商子代理模型枚举，默认用 `"inherit"` / `"pro"` 并行启动多路独立视角子代理（通过不同角色/初始假设模拟多席位），并在报告中如实标注实际使用的模型档位，不得虚构模型名。 |
| `auto` 或 `inherit-parent` | `Model: "inherit"`（省略亦可）。 |
| `~/.cursor/rules/pstack-models.mdc` 模型规则文件 | `~/.gemini/config/rules/pstack-models.md`（或仓库内 `.agents/rules/pstack-models.md`）。若该文件或对应角色行不存在，则回退到上表默认档位。 |

## `setup-pstack_zh` 在 Antigravity 中的执行调整

Antigravity 会加载 `~/.gemini/config/` 下的全局自定义配置，不会读取 `~/.cursor/rules/*.mdc`。执行 `/setup-pstack_zh` 时做如下等价映射：

- **检测可用模型**：以当前 Antigravity 会话 `invoke_subagent` 支持的 `Model` 枚举（`inherit`、`pro`、`flash`、`flash_lite`）或用户显式声明的本地可用模型为准。
- **预算映射**：`large` 优先使用 `inherit`/`pro`；`medium` 常规任务用 `inherit`/`pro`、高扇出子代理降档至 `flash`；`small` 多数委派使用 `flash`/`flash_lite`。
- **写入路径**：将角色模型配置写入 `~/.gemini/config/rules/pstack-models.md`（纯 Markdown，或带 Antigravity 规则 frontmatter），不写入无关的 `AGENTS.md`/`CLAUDE.md`。

## 路径映射（Paths）

| Cursor 路径 | Antigravity 路径 |
| --- | --- |
| `~/.cursor/skills/`、`.cursor/skills/` | `~/.gemini/config/skills/`、`.agents/skills/` |
| `~/.cursor/plugins/`、`.cursor-plugin/plugin.json` | `~/.gemini/config/plugins/`、`plugin.json` |
| `~/.cursor/rules/*.mdc`（`alwaysApply: true`） | `~/.gemini/config/rules/*.md` 或项目内 `AGENTS.md` / `GEMINI.md` / `.agents/rules/*.md` |
| `~/.cursor/projects/<slug>/agent-transcripts/` | `~/.gemini/antigravity/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`（紧凑版）与 `transcript_full.jsonl`（完整版）。仅在需要回溯历史记录（如 `/recall_zh`、`/automate-me_zh`）时读取。 |

## 仅限 Cursor 的功能（跳过协议）

Antigravity 不包含 Cursor Automations、Bugbot、Cursor Cloud Agents 或内置 PR 面板工具。遇到依赖这些功能的步骤时，在回复中单列一行：

`在 Antigravity 中已跳过：<步骤名>。<原因>。`

然后继续下一步，不要卡住、追问或无意义重试。若后续步骤需要该跳过步骤产生的产物（如 Webhook URL 或密钥），留出明确占位符并在该行点明。

| Cursor 专属功能 | Antigravity 处理方式 |
| --- | --- |
| Cursor Automations（Routines、`update_state`、`api2.cursor.sh/automations`、`SendToUser` 密钥请求） | 按跳过协议记录一行并继续；定时自动化需求可改用 Antigravity 内置 `/schedule` 或 `automation` 技能。 |
| Bugbot | GitHub PR 上的 Bugbot 评论本质是普通 PR Review Thread，可直接用 `gh` CLI 正常分诊；若 PR 上无 Bugbot 检查项或评论，跳过等待/配置 Bugbot 的步骤。 |
| Cursor Cloud Agents | `environment: "cloud"` 映射为 `Workspace: "branch"` 或本地 `git worktree`；依赖云端控制台状态的步骤按跳过协议处理。 |
| Cursor 内置 PR 工具 | 直接使用技能给出的 Forge CLI（如 `gh pr create` / `gh pr view`），不算跳过，无需输出跳过行。 |
