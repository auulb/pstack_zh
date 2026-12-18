---
name: no-comments_zh
description: "[中文] 启动 Comment Sicko 子代理，修复被采纳的发现，并为声称存在的约束提供代码化编码方案。"
disable-model-invocation: true
---

# 清除注释（No comments）

启动 Comment Sicko，针对被采纳的发现采取行动。

尊重 Comment Sicko 的全新审视视角。

## 范围（Scope）

使用调用方指定的文件或 diff；否则使用当前相对于基础分支（默认 `main`）的 diff，包含工作树（working tree）。

## 步骤（Steps）

1. 启动 `Task` 并指定 `subagent_type: "comment-sicko"`，传入范围（在 Antigravity 中，启动子代理并显式要求其读取同目录 [`references/comment-sicko.md`](references/comment-sicko.md) 作为提示词，严格遵守“只删注释、不改业务代码”的约束）。按 **`poteto-mode_zh`** 技能（[`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)）的 Subagents（子代理）章节，为该任务挑选合适的子代理推理档位。不要重复复述 Comment Sicko 的规则。
2. 审查其报告与 diff。拒绝一切应用代码改动、越出范围的修改、受豁免条款保护的误删、表述错误的 `MUST KILL` 理由，以及把正当保留的代码判为有罪的标记。针对我们自有代码中“反直觉行为”的重塑（reshape）标记仍保持可执行，切勿恢复那些注释。一条“保留（keep）”结论只有在证明它关乎我们无法改动之外部因素时才成立。审计被漏掉的范围内 lint 与 TypeScript 抑制注释（suppressions）；涉及正确性或安全性的抑制注释仍保留为可执行的 `MUST KILL`。仅在具备明确豁免条款与范围内证据时才恢复被删注释。在采纳单薄的 `IMPORTANT` 或 `do not remove` 删留判断前，先追踪对应符号，或对其运行 `/why_zh`（读取 [`../why_zh/SKILL.md`](../why_zh/SKILL.md)）。若某条删除判断存疑，不予恢复；若某条保留判断被推翻或仍然存疑，直接删除。若报告被驳回，回滚并指明失败原因重跑一次；若第二次仍被驳回，将其记为未决（open）并使 `/no-comments_zh` 失败。
3. 对琐碎的已采纳标记直接修复：删除死路径、去掉多余参数，或改用真实 API。若任何修复需要调整结构形状，针对全部已采纳集合及周边代码运行一次 `/architect_zh`（读取 [`../architect_zh/SKILL.md`](../architect_zh/SKILL.md)），止步于方案草图即可。架构师负责定形，第 4 步负责实现。
4. 在范围内实现最小的根因修复，移除每一个被点名的变通方案（workaround）。若根因位于范围之外，先落地最小的范围内修复，并将剩余部分记为未决。**`principle-fix-root-causes_zh`**（[`../principle-fix-root-causes_zh/SKILL.md`](../principle-fix-root-causes_zh/SKILL.md)）与 **`principle-redesign-from-first-principles_zh`**（[`../principle-redesign-from-first-principles_zh/SKILL.md`](../principle-redesign-from-first-principles_zh/SKILL.md)）仅用于指引意图，均不授权扩大修改围栏或去修范围外的实例。绝不外挂症状级防御（symptom guards）。
5. 约束型注释常写着 `do not remove`、`do not change wording` 或 `talk to X before changing`。对于我们无法改变之外部因素的保留项，维持原样。其余约束则提出范围内成本最低的编码方案：类型、运行时检查、测试或 CI lint。交互模式下等待用户批准；无人值守和 eval 模式需要调用方预先批准。若获批准，先完成编码再删除注释；否则直接删除注释，将该约束记为未决，并草拟范围外工作方案。
6. 汇总报告：删除数量、恢复的注释、重跑次数、架构草图、已落地的修复、提出的编码建议、已完成的编码、未强制执行的约束，以及其他未决工作。
