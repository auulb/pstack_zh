---
name: show-me-your-work_zh
description: "[中文] 为长时间运行或无人值守的工作保留可审阅的决策轨迹：一份每条决策占一行的 TSV 日志（做了什么、为什么、证据、结果）。默认保留在本地；当审稿人需要轨迹才能信任结果时提交入库。适用于 /show-me-your-work_zh、自主或多阶段运行，或人类离开后回来审查的工作。"
disable-model-invocation: true
---

# 展示你的工作过程（Show me your work）

只维护一份权威日志。

## 格式（The format）

单个 TSV 文件，每条决策占一行。单元格保持单行。证据栏填指针，不要写大段散文。

复制 `references/decision-log-template.tsv`（表头行）来初始化一份干净的日志。各列定义如下：

- **ts.** ISO8601 时间戳。
- **phase.** 所属阶段或工作流分支。
- **decision.** 选择或执行了什么，限一行。
- **why.** 用直白的话说明原因。如果受某条工程原则驱动，请直接把道理讲清楚，不要甩一个黑话标签。
- **evidence.** 能证明该结论的链接或路径：commit SHA、PR 编号、`file:line`，或产物、trace、截图路径。绝不写成一段话。
- **result.** 结果或谓词状态：`tests green`、`reverted`、`pixel-diff 0`、`INCONCLUSIVE`、`open`。

下方示例语言直白，审稿人一眼就能读懂：

```
ts	phase	decision	why	evidence	result
2026-05-24T09:02:00Z	frame	counted the work first, about 100 components and roughly 75 hours	wanted to know the size before starting a long run	commit 3a9f1c2	found 5 things to sort out before starting
2026-05-24T09:40:00Z	harness	took screenshots of the old version before changing anything	so we can compare old against new and catch any visual change	scripts/snapshot.sh, baseline/	saved 120 reference screenshots
2026-05-24T11:15:00Z	widget	moved the widget styles over without changing how it looks	keep the change small and the result identical	commit 7c21e0a, pixel-diff 0	looks identical, tests pass
2026-05-24T12:30:00Z	widget	threw out a helper's work because its screenshots were blank	checked the real files instead of trusting its summary	worktree reset	reverted, tightened the instructions for next time
```

## 记录一行（Logging a row）

像跟队友口头同步那样写每一条记录：大白话、具体动作、拒绝 AI 套话与抽象黑话（日志文本同样适用 **`unslop_zh`** 技能，[`../unslop_zh/SKILL.md`](../unslop_zh/SKILL.md)）。

使用辅助脚本 `scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`。它会自动打上 `ts` 时间戳、首次使用时写入表头、清理多余的制表符与换行符，并在任何以 `=`、`+`、`-` 或 `@` 开头的单元格前加上单引号以防表格公式注入。直接用 `printf` 追加一行也可以，但如果单元格来自生成内容或用户输入，务必同样处理上述特殊字节。

记录决策点与检查点，而不是事无巨细记下每个动作：选定了某条分支路径、完成了某个单元及其验证结果、转向或回滚及其触发原因、暴露了阻塞项、修复了某个关卡。对于循环运行，每轮迭代记一行。跳过琐碎且不言自明的操作。

一次运行（run）指同一个代理对话，包含其后续轮次以及对话摘要后的延续。接手工作、更换代理或新开对话都算一次新的运行。当一次运行向已有记录的日志追加内容时，它的第一行必须使用 phase `start`；在另一轮运行的 `start` 行之后首次写入时也同样如此。因此，在后续轮次回到日志时，先读取日志末尾几行，确认期间是否有其他运行写入过内容。`start` 行的内容需写明其之前非本次运行所写记录的 `ts` 时间范围，并在 `evidence` 中标明本次运行标识（如代理 ID）。不要把 phase `start` 用作其他用途。

## 存放位置（Where it lives）

默认情况下日志属于本地工作产物，不提交入库。保存在工作目录的 `decisions.tsv`，或在多项任务并行时保存于 `.audit/<task-slug>.tsv`，并排除在 git 追踪之外。

只有当工作规模足够大、审稿人需要借助决策轨迹才能信任结果时，才将日志提交入库。

## 规则（Rules）

- 仅追加（Append-only）。做错了决定，就新增一行来取代它。绝不编辑或删除历史记录。
- 优先采用已入库脚本生成的证据，而不是手搓一次性产物（参见 **`principle-encode-lessons-in-structure_zh`** 原则技能，[`../principle-encode-lessons-in-structure_zh/SKILL.md`](../principle-encode-lessons-in-structure_zh/SKILL.md)）。

## 对照对话记录审计日志（Audit the log against the transcript）

在运行结束、交付结果之前，核查日志是否句句属实。读取当前工作区 `agent-transcripts/` 目录下本次运行的对话记录（系统提示词会标明路径）。不要跨 `~/.cursor/projects/*/` 做 glob 扫描，那会读到无关的私密对话。逐条对照实际发生的过程核查本次运行的日志行——本次运行的每一段区间始于本次运行的某条 `start` 行（若日志由本次运行创建，则始于首行），止于另一次运行的下一条 `start` 行：

- 核对每一行是否都对应一次真实的决策或动作。
- 核对每一行的证据指针是否可解析，且确实证明了该行所声称的内容。
- 凡是影响了工作走向的分叉、转向或放弃方案若未记录，即为缺漏，需补记。

修正日志，而不是篡改故事。审计绝不编辑或删除任何已有行，哪怕是凭空捏造的行。当某一行既未记录真实决策也未记录真实动作，或其主张/证据有误时，新增一行予以取代，写明实际发生的情况并附上可解析的证据指针。本次审计不核查属于其他运行区间的行；但如果本次运行自身的工作证明了其中某行有误，则按常规错误决策那样新增一行取代它。

## 跨模型审阅轨迹（Cross-model review of the trail）

在交付之前，启动一个与干活模型不同厂商的子代理进行复核——自我审查不能替代跨模型复核。该子代理阅读审计轨迹与本次运行的对话记录，标出用户应该重点留意的事项。它不是重做一遍工作，而是扫描次优或有风险的地方。按 **`poteto-mode_zh`** 技能（[`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)）的 Subagents（子代理）章节，为该任务挑选合适的子代理推理档位。

- 证据薄弱或缺失的决策记录。
- 在对话记录中跳过、或声称完成却缺乏证明的验证步骤。
- 事后看存在风险的选择（过早决策、范围蔓延、只掩盖症状）。
- 人类粗略扫一眼容易漏掉的缺口。

凡是产出了审计轨迹的运行，最终回复末尾必须附带一节 “Attention”（重点关注）。首行单独写出审阅模型名称（`reviewed by <model>`），随后逐条列出指向具体日志行或时间点的警示项。“No flags”（无警示项）是合法值，但审阅模型名称不可省略。

## 审阅轨迹（Reviewing the trail）

从上到下阅读，顺着证据指针点开抽查。GitHub 会自动将提交入库的 TSV 渲染为表格；在终端中可用 `column -s$'\t' -t decisions.tsv` 对齐查看。

## 组合使用本技能（Composing this skill）

其他技能应直接把审计轨迹路由到本技能，而不是各自另造格式。按名称引用本技能，由它统一拥有格式定义，不要重复复述各列。
