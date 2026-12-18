---
name: principle-laziness-protocol_zh
description: "[中文] 在重构、评估 diff 体积，或蠢蠢欲动想加抽象、加分层、跨层透传信号时适用。偏向删除代码，以及能解决问题的最小改动。"
disable-model-invocation: true
---

# 懒惰协议（Laziness Protocol）

- **收敛决策点。** 不要在多处重复做同一个判断。把它收拢到单一事实来源（source of truth）之后，只把结果作为一个简单标记传递出去。
- **最小化 diff。** 做能解决问题的最小改动。更少的代码行数胜过“看似优雅”的样板代码。
