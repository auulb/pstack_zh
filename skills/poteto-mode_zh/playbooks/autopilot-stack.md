### 全自动堆栈交付（Autopilot-stack）

执行 **Autopilot-full** Playbook（[`autopilot-full.md`](autopilot-full.md)），但**不执行合并**。

1. **用“停在已验证”替代第 5 步。** 当每个 PR 在当前 HEAD 上均已通过验证且 CI 全绿时停下，将这批 PR 交还给操作者。交接后，未经操作者明确放行，任何人不得推送。每次 `/loop` 心跳提示词都必须点明本文件，确保每轮心跳都遵守“禁止合并”规则。
2. **仅当某 PR 确实建立在另一 PR 之上时才堆叠（stack）。** 这是第 3 步的唯一例外。按 [`opening-a-pr.md`](opening-a-pr.md) 以父 PR 分支而非主干作为该 PR 的基线。替代第 2 步中的“变基到主干”：每个 PR 变基到其父 PR 的分支，栈底根 PR 变基到主干。下层 PR 产生新 HEAD 时重整上层 PR 栈；凡重整后 `git patch-id` 保持不变的 PR，保留其原有裁决。

**回复要求：** 列出每个 PR 及其裁决结果，以替代“已合并清单”。
