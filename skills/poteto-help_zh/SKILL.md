---
name: poteto-help_zh
description: "[中文] 引导用户完成 pstack 配置、使用 /poteto-mode_zh，并为当前任务挑选合适的技能、Playbook 或原则。输入 /poteto-help_zh 并附上问题即可使用。"
disable-model-invocation: true
---

# Poteto 帮助（Poteto help）

回答用户关于 pstack 的问题，给出一句可直接发送的提示词，并附上答案来源文件的链接。面对咨询类问题时，不要直接开始执行任务。用户只是在问“怎么用”，而一次 pstack 运行会消耗真实的 token，因此应由用户自己决定是否发送提示词。

如果消息是在请求执行实际工作（例如“用 pstack 修一下这个 bug”），则不属于帮助咨询。此时应读取 [`poteto-mode_zh`](../poteto-mode_zh/SKILL.md)，在其规范下直接开展工作，并顺带提醒一次：设为自定义模式（Custom Mode）可以让它持续生效。

本文件将各类问题映射到包含详细答案的技能与指南页面。具体细节以对应文件为准。在引用前先读取你路由到的文件；当该文件与本映射表存在出入时，以该文件为准。这里的相对链接指向已安装的插件目录，用户可能无法直接打开，因此请向用户提供该文件的公开副本链接：`https://github.com/cursor/plugins/blob/main/pstack/` 后接其路径。

## 弄清用户的需求

结合当前消息和上下文推断需求。对于明确指出的场景（例如“哪个技能用来审查 PR？”），直接跳到对应章节回答。如果需求仍不明确，提出一个包含以下选项的多选题，然后只回答用户选中的章节：

- 完成初始化配置
- 使用 `/poteto-mode_zh` 开始一项任务
- 为特定场景挑选合适的技能
- 排查跑偏或出错的运行
- 将 pstack 定制为个人专属工具

检查会影响答案的本地状态，但只在确实影响结论时才提及：

- 若不存在 `~/.gemini/config/rules/pstack-models.md`（Antigravity）或 `~/.cursor/rules/pstack-models.mdc`（Cursor），说明当前用户尚未运行过 `/setup-pstack_zh`，因此所有角色都会使用默认模型。
- 若项目中没有 `verify-*` 技能或其他应用测试驱动框架（app harness），说明代理无法以脚本化方式驱动应用。当问题涉及证明改动生效时，提及 [`/create-verification-skill_zh`](../create-verification-skill_zh/SKILL.md)。
- 若项目中没有形式化验证技能，说明没有任何性质在测试覆盖之外得到检验。当问题涉及竞态条件、不变量或其他测试极难触达的场景时，提及 [`/create-formal-verification-skill_zh`](../create-formal-verification-skill_zh/SKILL.md)。如果已存在形式化验证技能，且其覆盖的代码在它记录的“上次同步提交”之后发生了变更，那么当问题触及这部分代码时，提及 [`/maintain-formal-verification-skill_zh`](../maintain-formal-verification-skill_zh/SKILL.md)。

当模型规则缺失且此事重要时，询问用户是否现在就为各角色选择模型与推理预算（reasoning budget）。在以下情况下此事重要：用户是新手、问题涉及配置或成本，或答案取决于具体运行哪些模型。每次对话最多询问一次。如果需求同样不明确，把两个问题合并在一起问。提供两个选项：

- 现在配置：给出可直接输入的 `/setup-pstack_zh`，并同时回答他们原来的问题。
- 稍后再说：回答他们的问题，并附带一句说明——在运行 `/setup-pstack_zh` 之前，所有角色都会保持默认模型。

## 完成初始化配置

1. 在聊天中输入 `/add-plugin pstack` 安装，或从侧边栏的 Customize 中安装。
2. 运行 [`/setup-pstack_zh`](../setup-pstack_zh/SKILL.md)。它会询问推理预算、为每个角色映射模型并写入规则文件。该规则会在新对话中生效。随后，除非项目中已经存在对应技能，否则它会分别提议一次：为项目生成验证技能（verification skill）与形式化验证技能（formal verification skill）。
3. 用 `/poteto-mode_zh` 配合明确目标以及可判定通过/失败的验收检查，开始一项真实任务。

仅安装技能包不会产生任何变化，直到用户主动调用某个技能。详情见 [pstack_zh README](https://github.com/auulb/pstack_zh/blob/main/README.md) 与 [上游指南第 1 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/01-setup.md)。可按 [`references/prompting.md`](references/prompting.md) 主动提出帮用户润色第一条提示词。

如果用户担心成本，说明 token 消耗在哪里以及如何省钱。pstack 额外的 token 主要花在子代理（subagent）和评审小组（review panel）上。重新运行 `/setup-pstack_zh`，选择更小的推理预算或更便宜的模型即可。将角色设为 `auto` 或 `inherit-parent` 会沿用当前对话模型，当对话运行在 Auto 或更便宜的模型上时可显著节省 token。缩短评审小组列表会减少并发子代理数量（列表每项对应一个子代理）。把 `/poteto-mode_zh` 留给确实需要严谨度的任务。

pstack 面向 Cursor 构建，在 Antigravity 中使用时请参考 [Antigravity 适配说明](../poteto-mode_zh/references/antigravity-harness.md)；在 Claude Code 中可通过 `/plugin marketplace add cursor/plugins` 和 `/plugin install pstack@cursor-plugins` 安装（详见 [Claude Code 适配说明](https://github.com/auulb/pstack_zh/blob/main/docs/harness/claude-code.md)）。二者均将 Cursor 名称映射为对应平台工具，并对依赖 Cursor 专属功能（如 Bugbot 或 Automations）的步骤附带一行说明跳过。

由于采用了 Agent Skills 格式，其他工具也能读取这些技能。但大多数工作流技能（包括 `/poteto-mode_zh`、`/how_zh` 和 `/pstack-teach_zh`）会派生 Cursor 子代理（部分指定了按角色分配的模型），且 Custom Modes 和 `/loop` 属于 Cursor 功能，因此这些部分在其他工具中可能无法运行。

## 使用 `/poteto-mode_zh` 开始一项任务

`/poteto-mode_zh` 会将任务匹配到对应的 Playbook，把 Playbook 的步骤复制到待办列表（todo list）中，并在各步骤需要时自动调用其他技能。一条好的提示词只需说明目标和“怎样算完成”，不要手工罗列技能清单——手写的步骤顺序往往会遗漏或打乱 Playbook 原本保留的环节。在帮用户润色提示词之前，先阅读 [`references/prompting.md`](references/prompting.md)。[上游指南第 2 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/02-poteto-mode.md) 提供了示例。

`/poteto-mode_zh` 是否持续生效，取决于用户的启动方式：

- 在 `/poteto-mode_zh` 上按 Enter：只将该技能附加到单条消息上，随着对话推进会逐渐淡出。
- 在 Mac 上按 Option+Enter、在 Windows 上按 Alt+Enter，或在技能条目中选择 Use as Mode：将其设为自定义模式（Custom Mode）。在用户退出该模式之前，它每一轮都会保留在上下文中，且不会干扰日常闲聊。
- Cursor 文档列出了 Agents Window 与 CLI 中的 Custom Modes 支持；在其他入口，每次新任务都用 `/poteto-mode_zh` 开头。

涉及此事时附上 [Cursor 技能文档](https://cursor.com/docs/skills) 链接。对话中途说“新任务（new task）”会让该模式重新匹配一份新的 Playbook。`/poteto-mode_zh` 在其 Playbook 步骤派生子代理时已经默认使用 `poteto-agent`；如果想让你自己派生的子代理也采用同样风格，传入 `subagent_type: "poteto-agent"` 即可。

## 为特定场景挑选合适的技能

默认答案永远是 `/poteto-mode_zh`，它会在步骤需要时自动调度其余大部分技能。只有当用户想在某个环节上比 Playbook 做得更多或更少时，才直接点名某个技能。推荐前先读取目标技能，并给出一条示例提示词。

| 用户想要 | 技能 |
|---|---|
| 严谨地完成任意非平凡任务 | [`/poteto-mode_zh`](../poteto-mode_zh/SKILL.md) |
| 在开工前确认代理真正理解了自己的目标和问题 | [`/in-your-own-words_zh`](../in-your-own-words_zh/SKILL.md) |
| 在发送前把提示词改写得更深而非更庞大：顶级专家会补充什么、他们用的原始材料与方法、以及外部校验手段。只返回改写后的提示词，不执行任务 | [`/sharpen_zh`](../sharpen_zh/SKILL.md) |
| 学习自己正在构建事物的专业术语（包括邻近领域的借用术语），核查每一条引用来源，并用这些术语重写描述 | [`/reframe_zh`](../reframe_zh/SKILL.md) |
| 了解现有代码如何运作，或新代码应该放在哪里 | [`/how_zh`](../how_zh/SKILL.md) |
| 了解代码为何设计成这样，或某个数字从何而来 | [`/why_zh`](../why_zh/SKILL.md) |
| 用大白话彻底搞懂一项改动或某个子系统 | [`/pstack-teach_zh`](../pstack-teach_zh/SKILL.md) |
| 回顾并接上自己最近围绕某个主题的工作上下文 | [`/recall_zh`](../recall_zh/SKILL.md) |
| 用大白话和精简图示补齐本次对话自上次发言以来的所有变化，列出每项等待自己拍板的事项，且仅凭回复本身就能做决定 | [`/ketchup_zh`](../ketchup_zh/SKILL.md) |
| 与 `/ketchup_zh` 相同，但用一段带字幕的幻灯片短视频呈现变化，并在下方以文字展示待拍板事项 | [`/ketchup-video_zh`](../ketchup-video_zh/SKILL.md) |
| 评估一个小型 diff 可能破坏其外部的哪些部分 | [`/blast-radius_zh`](../blast-radius_zh/SKILL.md) |
| 在编写跨函数边界的代码前，先定好类型与模块形态 | [`/architect_zh`](../architect_zh/SKILL.md) |
| 对同一份简报并行发起多次独立尝试，再融合出最佳方案 | [`/arena_zh`](../arena_zh/SKILL.md) |
| 以云端代理方式分片并行检查或让多个 worker 竞速 | [`/swarm_zh`](../swarm_zh/SKILL.md) |
| 让不同模型审查一份 diff 并设法找出破绽 | [`/interrogate_zh`](../interrogate_zh/SKILL.md) |
| 存在廉价本地测试时，以测试先行方式修复 bug | [`/pstack-tdd_zh`](../pstack-tdd_zh/SKILL.md) |
| 在 `.ts` 或 `.tsx` 开发中应用 TypeScript 最佳实践规则 | [`/typescript-best-practices_zh`](../typescript-best-practices_zh/SKILL.md) |
| 在代码审查前由非作者审查者清理多余注释 | [`/no-comments_zh`](../no-comments_zh/SKILL.md) |
| 清除文字中的 AI 腔与套话 | [`/unslop_zh`](../unslop_zh/SKILL.md) |
| 按专业标准撰写文档、RFC、README、PR 描述或提交信息 | [`/technical-writing_zh`](../technical-writing_zh/SKILL.md) |
| 用平实直白的话把上一条回复重新说一遍 | [`/bro_zh`](../bro_zh/SKILL.md) |
| 为代理打造脚本化的应用驱动能力以验证行为 | [`/create-verification-skill_zh`](../create-verification-skill_zh/SKILL.md) |
| 将验证技能及其功能地图重新对齐到当前应用 | [`/maintain-verification-skill_zh`](../maintain-verification-skill_zh/SKILL.md) |
| 对竞态、不变量或测试难触达的性质进行形式化验证 | [`/create-formal-verification-skill_zh`](../create-formal-verification-skill_zh/SKILL.md) |
| 在被覆盖代码变更后重新同步形式化验证，并区分失败源于漂移还是真实 bug | [`/maintain-formal-verification-skill_zh`](../maintain-formal-verification-skill_zh/SKILL.md) |
| 将 TLA+ 模型或 Lean 4 证明可视化为 Mermaid 图表，标出通往每处违规或未证缺口的最短路径 | [`/statechart_zh`](../statechart_zh/SKILL.md) |
| 在汇报或依据性能数据采取行动前，严格核验基准测试数字 | [`/benchmark-checklist_zh`](../benchmark-checklist_zh/SKILL.md) |
| 执行大型、跨模块改动，或离场后再回来审查的任务 | [`/figure-it-out_zh`](../figure-it-out_zh/SKILL.md) |
| 在运行期间维护决策日志，并在事后审阅 | [`/show-me-your-work_zh`](../show-me-your-work_zh/SKILL.md) |
| 为每个角色挑选模型并设置推理预算 | [`/setup-pstack_zh`](../setup-pstack_zh/SKILL.md) |
| 将自己的工作习惯提炼为个人专属模式技能 | [`/automate-me_zh`](../automate-me_zh/SKILL.md) |
| 将已完成任务的经验教训转化为技能修改 | [`/reflect_zh`](../reflect_zh/SKILL.md) |
| 阻止代理在本仓库反复犯同样的错误 | [`/correct_zh`](../correct_zh/SKILL.md) |
| 审计面向代理的文字规范，将可强制执行的规则替换为代码和检查，并通过盲测消融裁剪其余文字 | [`/no-prose_zh`](../no-prose_zh/SKILL.md) |
| 构建点击按钮即可通过 webhook 唤醒 Grok Bot 的页面 | [`/make-bot-ui_zh`](../make-bot-ui_zh/SKILL.md) |
| 熟悉并查找 pstack 各项能力 | `/poteto-help_zh` |

如果同级目录中存在未列在此表的技能，读取其 frontmatter 并根据 `description` 路由。`principle-*_zh` 目录在下方“Playbook 与原则”一节中说明。

易混淆技能辨析：

- `/how_zh` 解释代码怎么运作；`/why_zh` 解释背后的原因；`/pstack-teach_zh` 调用其中一个或两个，再用大白话把结果讲透。
- `/arena_zh` 给每个 worker 同一份简报，再把最佳部分融合在一起；`/swarm_zh` 将工作切分为分片或竞速，返回一份汇总报告。
- `/interrogate_zh` 审查 diff 本身；`/blast-radius_zh` 追查 diff 之外的连带破坏，并证明使该改动安全的那条关键事实。
- `/recall_zh` 跨近期对话重建上下文；`/ketchup_zh` 只覆盖当前对话中自用户上次发言以来的变化；接手某一个特定对话或分支属于 Session pickup Playbook。
- `/figure-it-out_zh` 设计一次严谨的完整运行；Autonomous run Playbook 则负责驱动单项任务直至达成完成条件。
- `/correct_zh` 从反复出现的代理失误出发并固化修复；`/no-prose_zh` 自上而下审计现有文档、规则与技能，并删掉通不过盲测消融的文字。

不属于 pstack 的命令：

- `/deslop`、`control-cli` 和 `control-ui` 由 `cursor-team-kit` 插件提供。
- `/loop` 和 `/create-skill` 是 Cursor 内置功能。
- pstack 没有 `/orchestrate` 技能。如果斜杠菜单里出现 `/orchestrate`，那是由其他插件提供的。

## Playbook 与原则

Playbook 是 `/poteto-mode_zh` 内部的步骤清单，不是独立技能，因此没有斜杠命令。在 `/poteto-mode_zh` 中，直接描述任务就会自动匹配对应 Playbook，下列短语也能直接点名触发：

- “babysit this pr” 或 “check on pr 123” 会运行 Babysit Playbook。它会将 PR 推进到可合并状态并停在那里，除非用户明确要求 merge、land 或 ship，否则不会自动合并。
- “land the stack” 会运行 Shipping Playbook。
- “take over this branch” 会运行 Session pickup Playbook。
- “pause safely” 会运行 Pause safely Playbook。
- “full autopilot on this queue” 会运行 Autopilot-full；“autopilot, don't merge” 会运行 Autopilot-stack。
- “run the eval playbook” 会运行 Eval Playbook。

若未启用 `/poteto-mode_zh`，“babysit this pr” 这类短语可能会触发 Cursor 自带的同名技能。[`poteto-mode_zh`](../poteto-mode_zh/SKILL.md) 的 Playbooks 章节列出了全部 Playbook。[上游指南第 6 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/06-verify-and-ship.md) 介绍了开启、看护（babysit）与合入 PR 的全流程。

pstack 没有专门的规划技能，可与 Cursor 的 Plan Mode 搭配使用。对于跨阶段或堆叠 PR 的工作，在 `/poteto-mode_zh` 中请求制定计划会触发 [多阶段计划 Playbook](../poteto-mode_zh/playbooks/multi-phase-plan.md)，它只写计划、不写实现。对于设计类问题，先用 Prototype Playbook 或 [`/architect_zh`](../architect_zh/SKILL.md) 在代码中敲定方案。

原则（Principles）是 `/poteto-mode_zh` 在回复中会读取并引用的单条规则技能。用户很少直接调用它们，而是用原则名称来纠偏，例如“apply prove it works. show me the real output.”（应用“证明它有效”原则，把真实输出给我看）。输入 `/principle-<name>_zh` 仍可按需加载对应原则。[上游指南第 8 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/08-principles.md) 列出了全部原则。

## 排查跑偏或出错的运行

| 症状 | 修复方式 |
|---|---|
| 几轮对话后模式不再生效 | 当初是用 Enter 启动的。改为 Custom Mode 启动，或每个新任务都以 `/poteto-mode_zh` 开头。 |
| 随口提的问题被当成了上一任务的下一步 | 说明“新任务（new task）”，或告知这一轮不需要走模式。 |
| 刚选的新模型没有生效 | `/setup-pstack_zh` 写入的规则只对新对话生效，请开启新对话。 |
| 运行成本高于预期 | 参见“完成初始化配置”中的成本说明段落。 |
| 技能没有自动加载 | 为保持零常驻上下文占用，`pstack_zh` 的全部 60 个技能（含 `/setup-pstack_zh`）均设置了 `disable-model-invocation: true`，需要用户通过 `/<skill>_zh` 显式触发，或由 `/poteto-mode_zh` 在步骤需要时按同级路径自动加载。 |
| 并行代理互相覆盖了改动 | 给每个代理分配独立的 worktree，或作为云端代理运行（每个云端代理都有独立机器）。 |
| 挂机跑了一夜，一直在动却什么都没完成 | `/loop` 需要一个可判定通过/失败的检查条件，而不是时长。参见 [上游指南第 7 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/07-overnight.md)。 |
| 回复仅凭编译通过就宣称成功 | 要求展示真实命令输出、流程录屏、存储值或性能剖析数据。这就是“证明它有效（prove-it-works）”原则。 |

若运行出现跑偏，[`references/prompting.md`](references/prompting.md) 中提供了一句话纠偏技巧。[上游指南第 10 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/10-recipes-and-pitfalls.md) 收录了更多踩坑指南与值得照抄的配方。

## 将 pstack 定制为个人专属工具

- [`/automate-me_zh`](../automate-me_zh/SKILL.md) 从用户自己的历史记录中起草个人模式技能，与 `/poteto-mode_zh` 配合使用。
- 任务结束后运行 [`/reflect_zh`](../reflect_zh/SKILL.md)，将经验教训转化为待用户审批的技能修改。
- 输入 `/poteto-mode_zh write a skill for <workflow>` 会运行技能编写 Playbook；Eval Playbook 可对技能改动进行盲测评估。
- 修复表现异常的技能时，单独提一个 PR，不要混在它出错的那个功能开发 PR 里。

[上游指南第 9 页](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/09-make-it-yours.md) 详细介绍了上述各项。

## 回复规范

开门见山先给结论。最多在代码块里给出一条示例提示词——如有合适模板，从 [`references/recipes.md`](references/recipes.md) 改编——然后附上来源文件链接。除非用户要求查看完整导览，否则保持简短。
