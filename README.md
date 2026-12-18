# pstack 中文镜像 (`pstack_zh`)

本仓库是 [`cursor/plugins/pstack`](https://github.com/cursor/plugins/tree/main/pstack)（作者 Lauren Tan `@poteto`）的完整中文镜像，共包含 **60 个技能**（36 个工作流/工具技能 + 24 条工程原则、22 份 Playbook、91 份上游技能/参考 Markdown 文档与 4 份同步内置副本、2 个子代理定义、514 个逐字节原样保留的脚本与形式化验证语料）以及 **Antigravity + Claude Code 双平台中文适配表**。

- **上游基线**：`v0.15.51` · `pstack` 最新提交 [`aa9d1dfe`](https://github.com/cursor/plugins/commit/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb)（`main` @ `8519d086` · `2026-12-03 20:00:21 -0600`）
- **与 `matt_zh` 零冲突共存**：与 `matt_zh` 重名的 2 个技能已独立命名为 `pstack-tdd_zh`（原 `tdd`）和 `pstack-teach_zh`（原 `teach`），其余 58 个统一采用 `<原名>_zh`。
- **零常驻上下文消耗**：全部 60 个技能均设置 `disable-model-invocation: true`，仅在输入 `/<skill>_zh` 或由 `/poteto-mode_zh` 按需通过同级相对路径 `../<name>_zh/SKILL.md` 加载时生效。
- **Antigravity 平台适配**：忠实保留上游方法论，同时提供 [Antigravity 适配表](docs/harness/antigravity.md)（并同步内置于 `poteto-mode_zh` 与 `setup-pstack_zh` 的 `references/` 中，确保软链模式下 100% 可达）。

## 快速使用

```bash
# 1. 一键将全部 60 个技能以符号链接安装到 ~/.gemini/config/skills/（幂等、绝不覆盖已有目录）
./scripts/install.sh

# 2. 执行全量 60/60 自动化校验（Frontmatter、YAML、闭环链接、副本一致性、本地软链与 matt_zh 隔离保护）
node scripts/verify.mjs --check-install

# 3. 安全卸载（仅清理指向本仓库的符号链接，绝不碰 matt_zh 或其他本地技能）
./scripts/uninstall.sh
```

可通过环境变量覆盖安装目标目录（例如在临时目录沙箱验证：`TARGET_DIR=/tmp/pstack-test ./scripts/install.sh`）。

## 仓库结构

```text
pstack_zh/
├── skills/                    # 全部 60 个扁平存放的中文镜像技能（含 22 份 playbooks 与 514 个原样脚本/语料）
├── agents/                    # 2 个子代理中文定义（poteto-agent.md、comment-sicko.md，与对应 skill 内置副本保持同步）
├── docs/harness/              # 平台适配对照表（antigravity.md + claude-code.md）
├── scripts/                   # install.sh / uninstall.sh / verify.mjs
├── plugin.json                # agent-plugins.org v1.0.0 插件清单（兼容整包插件加载）
├── manifest.json              # 上游基线、重命名映射、双份副本与全部 60 个技能清单
├── LICENSE                    # MIT License（保留上游 Lauren Tan 版权署名）
└── README.md                  # 本速查手册
```

## 常用入口与指南

- **不知道从哪开始？** 输入 `/poteto-help_zh` 获取中文交互向导，或直接用 `/poteto-mode_zh` 进入核心主模式。
- **Antigravity 平台映射**：见 [docs/harness/antigravity.md](docs/harness/antigravity.md)（工具、子代理、模型档位、路径与仅限 Cursor 功能的跳过协议）。
- **Claude Code 平台映射**：见 [docs/harness/claude-code.md](docs/harness/claude-code.md)。
- **上游英文 10 章深度指南（未翻译，保留原版参考链接）**：[`cursor/plugins/pstack/docs/guide/`](https://github.com/cursor/plugins/tree/main/pstack/docs/guide)。

## 36 个工作流与工具技能速查表

| 斜杠命令 | 上游原名 | 说明 | 文档 / 脚本 |
| :--- | :--- | :--- | :---: |
| `/architect_zh` | `architect` | 在动笔写代码前先勾勒类型、函数签名与模块结构，并在实现补全期间持续把关。用于 /architect_zh、“设计一下这个架构”“先做架构设计”，或任何直接写代码容易锁死错误形态的非平凡任务。 | 1 md |
| `/arena_zh` | `arena` | 针对同一任务并行派生 N 个候选方案，选定基准方案，再把落选方案中最出色的部分嫁接进来。用于 /arena_zh、“用 arena 跑一下”“扔进竞技场”，或单次尝试容易锁死错误形态的非平凡产出物。 | 1 md |
| `/automate-me_zh` | `automate-me` | 适用于“automate me”、“创建/更新/刷新我的 -mode 技能”、“把我的偏好或工作风格沉淀为技能”，或希望代理按用户习惯工作。通过 create-skill + unslop_zh 起草或修订个人专属的 -mode 技能，并可选地从近期对话记录中提取新鲜证据。 | 1 md |
| `/benchmark-checklist_zh` | `benchmark-checklist` | 在汇报或采信任何性能测量结果前，逐项核查（瓶颈限制器、调优状态、物理上限、错误率、可复现性、端到端相关性以及工作是否真的发生）。运行基准测试或报告测得的提速/回退时使用。 | 1 md |
| `/blast-radius_zh` | `blast-radius` | 在变更上线前，超越 diff 本身排查它可能在其他地方破坏什么，并通过运行真实代码（而非纸上谈兵）来证明其所依赖的唯一安全事实。适用于“X 的爆炸半径”、“这会破坏什么”或审查你不放心的小型 diff。 | 1 md |
| `/bro_zh` | `bro` | 用平实直白的人话重述上一条消息，去掉所有行话与术语。 | 1 md |
| `/correct_zh` | `correct` | 找出代理在本仓库中反复犯的同类错误，并让每一类错误变得无法发生。优先级依次为：架构消除、类型约束、报错中指明替代方案的 lint、行为测试，最后才写文档。证明每条新检查能在真实历史错误上失败。每次被操作者纠正时重复此流程。适用于 /correct_zh。 | 1 md |
| `/create-formal-verification-skill_zh` | `create-formal-verification-skill` | 为项目生成本地形式化验证技能，用最合适的验证工具对 Bug 成本最高且测试最难覆盖的代码进行验证（支持任意语言）。用于 /create-formal-verification-skill_zh、“对这个竞态做模型检测”、“证明这个不变量”，或当并发、重试、状态机、解析器或不安全代码需要超越常规测试的保障时。 | 1 md |
| `/create-verification-skill_zh` | `create-verification-skill` | 为项目生成本地验证技能（.cursor/skills/verify-<app>/），像真实用户一样驱动应用并捕获证据——适用于任何语言、框架或平台。用于 /create-verification-skill_zh、“为这个仓库做一个控制技能”，或当项目缺乏脚本化方式来证明 UI/CLI/服务行为时。 | 4 md |
| `/figure-it-out_zh` | `figure-it-out` | 当没有更窄的现成剧本适配时，设计一套可审计的工作剧本：适用于大型迁移、雄心勃勃的多部分变更，或人类离开后再回来审查的工作。按任务缩放严谨度、运行假设验证循环并记录决策。适用于 /figure-it-out_zh 或“自己想办法搞定（figure it out）”。 | 1 md |
| `/how_zh` | `how` | 用于回答“X 是如何运作的”、修改代码前的代码走读，以及代码归属/分层/放置位置问题（“这段代码该放哪”“哪个包负责这个”“这层对不对”）。解释子系统架构、运行时流程与上手心智模型。如需了解设计动机，请使用 why_zh。 | 1 md |
| `/in-your-own-words_zh` | `in-your-own-words` | 用你自己的话复述你所理解的用户目标，以及用户真正想解决的问题。用于 /in-your-own-words_zh。 | 1 md |
| `/interrogate_zh` | `interrogate` | 适用于“interrogate”、“对抗式审查”、“多模型审查”、“挑刺/质疑这个方案”、“压力测试这段代码”、“寻找盲点”或“把这东西拆穿”。由对抗者尝试击破变更或设计，只有经实际运行证实的发现才能保留。 | 1 md |
| `/ketchup_zh` | `ketchup` | 用平实直白的语言和精简图示，向用户同步本对话自其上次发言以来的所有变化。列出每一项等待用户拍板的事项，并提供仅凭本条回复即可做决定所需的全部信息。用于 /ketchup_zh。 | 1 md |
| `/ketchup-video_zh` | `ketchup-video` | 与 /ketchup_zh 类似地向用户同步进展，但用一段带字幕的幻灯片短视频呈现发生了什么，并在下方以文字展示等待拍板的事项。用于 /ketchup-video_zh。 | 1 md |
| `/maintain-formal-verification-skill_zh` | `maintain-formal-verification-skill` | 在代码变更后让项目的形式化验证重新与代码对齐：定位触及已验证代码的提交，更新模型、验证框架或性质以反映当前代码，重新运行并判定每个失败是验证漂移还是代码 Bug。用于 /maintain-formal-verification-skill_zh、“模型是否还与代码一致”，或在合入或重构触及已验证代码却未重跑验证之后。 | 1 md |
| `/maintain-verification-skill_zh` | `maintain-verification-skill` | 定期巡检并保持项目验证技能与功能地图真实可靠：按功能并行阅读源码、用单一实时会话驱动全部功能，最多提交一个经过实证修正的 PR。用于 /maintain-verification-skill_zh 或“审计验证技能”。 | 1 md |
| `/make-bot-ui_zh` | `make-bot-ui` | 在构建自定义 UI（页面、仪表盘、按钮）以通过 Webhook 唤醒 Grok Bot、需要用户提供 Webhook sender key，或将该 UI 暴露到 Tailscale 网络时使用。 | 1 md |
| `/no-comments_zh` | `no-comments` | 启动 Comment Sicko 子代理，修复被采纳的发现，并为声称存在的约束提供代码化编码方案。 | 1 md |
| `/no-prose_zh` | `no-prose` | 审计面向代理的非结构化散文说明，将可强制执行的规则替换为代码、类型、lint 和测试，并通过盲测消融（blinded ablation）裁剪剩余文本。适用于 /no-prose_zh。 | 1 md |
| `/poteto-help_zh` | `poteto-help` | 引导用户完成 pstack 配置、使用 /poteto-mode_zh，并为当前任务挑选合适的技能、Playbook 或原则。输入 /poteto-help_zh 并附上问题即可使用。 | 3 md |
| `/poteto-mode_zh` | `poteto-mode` | poteto 的代理工作风格：简洁详实的回复、审慎的子代理委派、去 AI 味文字、简洁代码与实证验证。用于 /poteto-mode_zh、poteto 风格或要求按此风格开展工作。 | 25 md + 16 脚本/语料 |
| `/recall_zh` | `recall` | 从你的个人对话历史、实时状态与共享记录（用户反馈、历史修复、线上事故）中重建近期工作上下文，并交回一份精炼的现状简报。适用于开工或恢复工作前的“帮我回忆 X 的进展”“给我同步一下”“我最近在做啥”“上次做到哪了”。 | 1 md |
| `/reflect_zh` | `reflect` | 从当前活动对话记录中挖掘可长期复用的经验教训，并将每条教训落到某个现有技能的具体修改上。当用户说 reflect（复盘/反思）时使用。 | 1 md |
| `/reframe_zh` | `reframe` | 教操作者掌握他们正在构建事物的专业术语，从解决过同构问题的邻近领域借用术语，并用这些术语重写他们的描述。用于 /reframe_zh。 | 1 md |
| `/setup-pstack_zh` | `setup-pstack` | 配置 pstack 各角色使用的模型与推理预算：检测本机可用模型并写入常驻规则以覆盖技能默认值。用于 /setup-pstack_zh、配置 pstack 模型、调整推理预算或修改角色模型选择。 | 1 md |
| `/sharpen_zh` | `sharpen` | 把一项任务打磨得更有深度而非更庞大，然后据此重写提示词。用于 /sharpen_zh。 | 1 md |
| `/show-me-your-work_zh` | `show-me-your-work` | 为长时间运行或无人值守的工作保留可审阅的决策轨迹：一份每条决策占一行的 TSV 日志（做了什么、为什么、证据、结果）。默认保留在本地；当审稿人需要轨迹才能信任结果时提交入库。适用于 /show-me-your-work_zh、自主或多阶段运行，或人类离开后回来审查的工作。 | 1 md + 2 脚本/语料 |
| `/statechart_zh` | `statechart` | 使用 TLC 检测 TLA+ 模型或检查 Lean 4 证明，并将其绘制为 Mermaid 图表。为 TLA+ 报告最短缺陷路径，为 Lean 4 生成通俗易懂的引理依赖图、证明树、缺口、失败步骤、原生代码与自定义公理报告。用于 /statechart_zh。 | 2 md + 496 脚本/语料 |
| `/swarm_zh` | `swarm` | 并行扇出 N 个 worker，全部回收汇总后返回一份统一报告。用于 /swarm_zh、“用 swarm 跑一下”，或并行分片覆盖、多路竞速、连环压力测试与并行探索。 | 1 md |
| `/pstack-tdd_zh` | `tdd` *(冲突改名)* | 仅在用户明确要求 TDD、失败测试或回归测试，或 Bug 具有明显且低成本的本地测试目标时使用（对应命令 /pstack-tdd_zh）。当测试路径不明确、成本过高、重度依赖集成环境或未被要求时跳过。 | 1 md |
| `/pstack-teach_zh` | `teach` *(冲突改名)* | 用平实直白的语言把一整块工作讲透，让人真正理解。调用 `how_zh` 与 `why_zh` 技能，并将二者的发现融合成一份清晰讲解。适用于“给我讲懂这个”“帮我真正理解 X”“把这项改动或这个子系统讲给我听”。 | 1 md |
| `/technical-writing_zh` | `technical-writing` | 分层技术写作标准：Diátaxis 文档结构、Google 开发者风格句子规范、STE 操作指令规则、Global English 句法清晰度（兼顾中英文技术文档）。适用于 /technical-writing_zh 或撰写、评审文档、RFC、README、PR 描述及提交信息。 | 1 md |
| `/typescript-best-practices_zh` | `typescript-best-practices` | TypeScript 最佳实践。阅读或编辑任意 .ts 或 .tsx 文件时使用。 | 2 md |
| `/unslop_zh` | `unslop` | 清除任何文本中的 AI 味套话与模板痕迹。 | 1 md |
| `/why_zh` | `why` | 用于回答“X 为什么这样设计”“为什么选了 Y”、设计动机、回归原因、事故复盘或有数据支撑的阈值来源。返回附带引用的决策与权衡解读。如需了解运行时行为，请使用 how_zh。 | 1 md |

## 24 条工程原则技能速查表（`principle-*_zh`）

这 24 条原子原则由 `/poteto-mode_zh` 按需索引与调度，也可以直接通过斜杠命令单独触发。

| 斜杠命令 | 上游原名 | 说明 |
| :--- | :--- | :--- |
| `/principle-attack-the-premise_zh` | `principle-attack-the-premise` | 当两个及以上共享同一前提的修复方案在同一关卡（gate）上接连失败时适用。在编写下一个基于该前提的修复前，先把该前提写下来并直接验证它。 |
| `/principle-boundary-discipline_zh` | `principle-boundary-discipline` | 在编写数据校验、错误处理或框架适配器时适用。将防御性检查集中在系统边界（CLI、配置、网络、外部 API）；内部信任类型系统，并将业务逻辑保持在纯函数中。 |
| `/principle-build-the-lever_zh` | `principle-build-the-lever` | 适用于任何非琐碎的工作，而不限于批量工作：编辑、迁移、分析、检查。构建能自动执行或证明结果的工具（codemod、脚本、生成器，或供子代理遵循的 skill），而非手工硬做。这个工具本身就是评审者可复跑的交付物。 |
| `/principle-encode-lessons-in-structure_zh` | `principle-encode-lessons-in-structure` | 当你发现自己在重复写同一条指令，或反复遇到同类纠正时适用。把规则编码为 lint、元数据标记、运行时检查或脚本，而不是继续堆砌文字说明。 |
| `/principle-exhaust-the-design-space_zh` | `principle-exhaust-the-design-space` | 面对代码库中尚无先例的新颖 UI 交互或架构决策时适用。在定案前构建 2–3 个竞争原型并排对比。 |
| `/principle-experience-first_zh` | `principle-experience-first` | 当面临产品、UX 或功能范围的权衡时适用。选择用户愉悦度而非实现便利性；宁可交付少量打磨精致的功能，也不要交付一堆粗糙半成品。 |
| `/principle-explain-the-number_zh` | `principle-explain-the-number` | 在测量之前，以及在信任、汇报或依据测得数字（加速比、性能回退、吞吐量、延迟或 Eval 结果）做决策之前适用。找出限制它的瓶颈，并排除它测到的其实是别的而非你以为的工作。 |
| `/principle-fix-root-causes_zh` | `principle-fix-root-causes` | 调试排错时适用。将每个症状一路回溯到系统最初出错的位置并在那里修复。防御性判断（guard）只有在所处理的状态本身合法时才算真正的修复。 |
| `/principle-foundational-thinking_zh` | `principle-foundational-thinking` | 在编写逻辑之前适用：选择核心类型与数据结构、安排脚手架与业务功能的先后顺序、审视并发执行体之间共享了什么。先把数据结构做对，下游代码自然水到渠成。 |
| `/principle-guard-the-context-window_zh` | `principle-guard-the-context-window` | 当上下文窗口正在被填满时适用：大段输出、长文件、重复读取、扇出规划。把大块工作路由给子代理；主线程只保留摘要，不保留原始载荷。 |
| `/principle-laziness-protocol_zh` | `principle-laziness-protocol` | 在重构、评估 diff 体积，或蠢蠢欲动想加抽象、加分层、跨层透传信号时适用。偏向删除代码，以及能解决问题的最小改动。 |
| `/principle-make-operations-idempotent_zh` | `principle-make-operations-idempotent` | 设计会在崩溃、重启和重试环境中运行的命令、生命周期步骤或处理循环时适用。无论之前中断在何处，都能收敛到同一个终态。 |
| `/principle-migrate-callers-then-delete-legacy-apis_zh` | `principle-migrate-callers-then-delete-legacy-apis` | 在引入新的内部 API 而旧调用方仍存在时适用。在同一轮改动中迁移调用方并直接删除旧 API，而不是保留兼容层。 |
| `/principle-minimize-reader-load_zh` | `principle-minimize-reader-load` | 在评审或塑形难以追踪的代码时适用。数清从问题到答案之间隔了多少层、读者脑中需要记住多少隐蔽状态；折叠只有一个调用方的包装层，并收紧可变状态的作用域。 |
| `/principle-model-the-domain_zh` | `principle-model-the-domain` | 在编写有状态逻辑，或代码里充斥大量条件分支、跨文件重复假设同一数据形态时适用。 |
| `/principle-never-block-on-the-human_zh` | `principle-never-block-on-the-human` | 当面对可逆工作却忍不住想问“我应该做 X 吗？”时适用。 |
| `/principle-outcome-oriented-execution_zh` | `principle-outcome-oriented-execution` | 在具有明确阶段边界的计划性重写和迁移中适用。直接向目标架构收敛，不要用一次性兼容代码硬撑平滑的中间状态。 |
| `/principle-prove-it-works_zh` | `principle-prove-it-works` | 在完成任务之后、宣告完工之前适用。直接对着真实产物做验证（实际跑起功能、读取真实值、检查 diff），而不是凭代理指标、自我汇报或“能编译过”。 |
| `/principle-redesign-from-first-principles_zh` | `principle-redesign-from-first-principles` | 将新需求融入既有设计时适用。 |
| `/principle-separate-before-serializing-shared-state_zh` | `principle-separate-before-serializing-shared-state` | 当多个并发执行体可能写入同一个文件、分支、键或状态对象时适用。优先消除共享；只有在“单一共享写入目标”确属真正的不变量时，才通过结构化机制串行化访问。 |
| `/principle-sequence-verifiable-units_zh` | `principle-sequence-verifiable-units` | 适用于多步骤工作（批量清理、迁移、成批相似改动）以及组织 commit 与 PR 栈的方式。把工作拆成每个都终结于可验证状态的小单元，每步验证通过再进下一步，并以能让评审者一眼看清证明链的顺序交付。 |
| `/principle-subtract-before-you-add_zh` | `principle-subtract-before-you-add` | 在安排新增功能、重构或重写的顺序时适用。先清除死代码、冗余校验器和空壳占位引用，再在更简洁的地基上构建。 |
| `/principle-test-behavior-not-implementation_zh` | `principle-test-behavior-not-implementation` | 在编写、修改或决定是否保留测试时适用。断言代码的使用者能够观测到的行为，使测试在行为被破坏时失败，而在仅调整内部实现时保持通过。 |
| `/principle-type-system-discipline_zh` | `principle-type-system-discipline` | 在设计类型、评审函数签名或使用任何静态类型语言编写代码时适用。让非法状态无法表示、为语义原始类型加品牌标记（brand）、在边界解析外部数据、穷举所有变体，并从权威 schema 派生类型。 |

## 翻译与本地化约定

- **忠实还原**：全部 91 份上游技能/参考 `.md` 文档（另含 4 份同步内置副本）完整译为地道技术中文；`poteto-mode_zh/scripts/`、`show-me-your-work_zh/scripts/` 与 `statechart_zh/scripts/` 共 514 个脚本/语料文件与上游逐字节一致。
- **双语写作增强**：`unslop_zh` 严格保留全部 28 条稳定规则编号（`3, 5, 7..33`）与英文例词，同时与 `technical-writing_zh` 一并补充中文常见表达示例，兼顾中英双语写作。
- **软链自包含**：`poteto-agent.md`、`comment-sicko.md` 与 `antigravity.md` 除保留在标准根目录外，同步内置于消费它们的技能 `references/` 中并由 `verify.mjs` 强制校验哈希一致。
- **外部非本包命令保持原样**：`/deslop`、`control-cli`、`control-ui`、`/create-skill`、`/loop`、`/autopilot`、Bugbot 等上游外部依赖均保留原名。

## License

基于上游 [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（MIT License，Copyright (c) 2026 Lauren Tan）制作中文镜像，详见 [LICENSE](LICENSE)。
