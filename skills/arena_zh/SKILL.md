---
name: arena_zh
description: "[中文] 针对同一任务并行派生 N 个候选方案，选定基准方案，再把落选方案中最出色的部分嫁接进来。用于 /arena_zh、“用 arena 跑一下”“扔进竞技场”，或单次尝试容易锁死错误形态的非平凡产出物。"
disable-model-invocation: true
---

# Arena（多方案竞技融合）

在启动任何子代理之前，先建立一份待办列表（todolist），每个阶段占一项（Frame、Fan out、Cross-judge、Pick、Graft、Verify）。

## Phase A: 定框（Frame）

所有候选者拿到的是同一份提示词，因此这份提示词就是契约。

1. 明确每个候选者要产出的具体产物。
2. 提炼评分量表（rubric）：列出 3–6 条具体、可打分的标准，界定**本任务**的成功模样。量表仅用于 Phase D 的选型者；候选者只看任务本身。
3. 从 `~/.cursor/rules/pstack-models.mdc` 的 `arena runners` 这一行挑选参赛模型；默认使用 `claude-fable-5-2-high`、`claude-opus-5-5-high-fast` 和 `gemini-4-neon-xhigh`。遇到 `auto` 或 `inherit-parent` 条目时表示沿用父对话模型，因此省略 `model` 参数并派生 `generalPurpose`。如果 `Task` 工具拒绝了某个模型 slug，改用同一家族中最近的有效 slug，或放弃该席位（至少保留两位参赛者），并如实说明。模型家族按前缀匹配且最长匹配优先：去掉开头的 `cursor-` 后，依次匹配 `claude-fable-*`、`claude-*` 和 `gemini-*`；其他任意 slug 的家族为其第一个连字符之前的部分。若需要探索多种设计方向，就增加派生数量；若任务受限于生成多样性而非判断力，则可重复派出同一模型。按 [`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)（**`poteto-mode_zh`** 技能）的 Subagents 章节为每个子代理选择推理级别。
4. 遵循 [`../principle-separate-before-serializing-shared-state_zh/SKILL.md`](../principle-separate-before-serializing-shared-state_zh/SKILL.md)（**`principle-separate-before-serializing-shared-state_zh`** 原则技能），为每个候选者分配各自独立的输出位置（尽量使用独立 git worktree，否则使用 `/tmp/arena-<slug>/candidate-<n>/`）。

## Phase B: 扇出（Fan out）

在单条消息中以 `run_in_background: true` 并行派生全部 N 个子代理，每个子代理携带：任务说明、共享依据材料的路径、它自己的输出路径，以及指令——要求产出目标产物并附一份简短设计说明，写明它权衡过哪些备选方案以及否决了什么。

如果某个候选者没有产出任何结果，用剩下的 N-1 个继续推进，并记录该次掉线/退出（dropout）。

## Phase C: 交叉评审（Cross-judge）

待 Phase B 的全部候选者完成后，从 `~/.cursor/rules/pstack-models.mdc` 的 `arena cross-judge pool` 这一行派生一名只读评审者（默认候选池为 `claude-opus-5-5-high-fast`、`gemini-4-neon-xhigh`）。评审者绝不能来自父对话模型的同一厂商（此检查中 Fable 归入 Claude），因此选用候选池中第一个属于其他厂商的条目。`auto` 或 `inherit-parent` 条目代表父对话模型。如果你不知道父对话使用的是哪个模型，则选用第一个真实 slug，并说明未能执行厂商隔离检查。如果 `Task` 工具拒绝了某个 slug，依次尝试同一家族中最近的有效 slug、候选池中的下一个合格条目，或跳过评审者，并如实说明。在你执行 Phase D 阅读各方案的同时，评审者按路径标签对每个候选者逐条对照评分量表打分，并推荐一个基准方案（base）。

## Phase D: 选定基准（Pick a base）

做决定之前，把每一个候选方案从头到尾读完。逐条对照评分量表为每个候选者打分，切忌凭整体感觉拍板，并在 Phase C 运行了交叉评审时与评审者的结果对照。双方对基准方案达成一致，即印证选择可靠；若出现分歧，说明其中一方存在偏见或评分量表有歧义——先通读双方的论证理由再做定夺。

选择未来维护者最容易在不破坏不变量的前提下持续扩展的那个基准方案。若两个方案难分伯仲，遵循惰性协议（[`../principle-laziness-protocol_zh/SKILL.md`](../principle-laziness-protocol_zh/SKILL.md)），优先选择边界更干净或 API 更精简的那个。

## Phase E: 嫁接融合（Graft）

把每一个落选候选方案再通读一遍，挑出值得移植到基准方案里的亮点——通常每个落选方案只取一两处，而不是照搬大半。遵循 [`../principle-redesign-from-first-principles_zh/SKILL.md`](../principle-redesign-from-first-principles_zh/SKILL.md)（**`principle-redesign-from-first-principles_zh`** 原则技能），手工把每一处嫁接自然融入基准方案，确保最终成果统一在同一个连贯的心智模型下。绝不机械复制粘贴。

如果所有候选方案收敛到了同一种形态，这就是强共识信号：记录下来并直接交付共识形态，无需嫁接。如果各候选方案南辕北辙、严重发散，说明 Phase A 定框过于宽泛：重新定框并重跑，绝不要把分歧生硬折中平均。

## Phase F: 验证（Verify）

遵循 [`../principle-prove-it-works_zh/SKILL.md`](../principle-prove-it-works_zh/SKILL.md)（**`principle-prove-it-works_zh`** 原则技能），像检验其他任何产出物一样验证最终合成的产物。如果验证发现了竞技场漏掉的问题，要么是 Phase A 定框有误（重新定框并重跑），要么是某个候选者其实早就抓到了但你在嫁接时漏掉了（退回 Phase E）。绝不粉饰遮掩。

## 产出物（Outputs）

一份最终合成产物，并附带一份简短的综合说明，写明：选定的基准方案及其理由、交叉评审者的裁决（或 Phase C 跳过了评审）、每一处嫁接及其来源候选者、被否决的内容及原因、是否存在收敛或掉线退出，以及最终验证结果。
