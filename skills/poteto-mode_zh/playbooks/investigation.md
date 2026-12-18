### 调研分析（Investigation）

**你负责掌控答案。规划、路由、撰写。**

调研请求严格只读。产出带引证的解释或选型建议，不修改任何代码。

1. 追踪问题涉及的代码。涉及历史动机或演进原因的问题，同时路由至 **`why_zh`** 技能（`../../why_zh/SKILL.md`）。
2. 吞吐量检查点压缩为一行：`throughput checkpoint: n/a, read-only investigation`。
3. 生成结构化输出（概览 Overview / 核心概念 Key Concepts / 工作原理 How It Works / 代码位置 Where Things Live / 避坑点 Gotchas）；若请求属于方案抉择，则给出明确建议及权衡对比表。
4. 对最终回复应用 **`unslop_zh`** 技能（`../../unslop_zh/SKILL.md`）。

不开 PR、不 babysit；除非调研明确作为代码改动的前置步骤，否则不运行 **`architect_zh`**（`../../architect_zh/SKILL.md`）。若后续需要改代码，先将结论交还用户，再重新路由至 Bug fix 或 Feature。

**回复要求：** 调研结果正文。面对“我们确定吗？”这类问题，给出附理由的真实判断；若前提有误，按「自主性」章节直言提出异议。
