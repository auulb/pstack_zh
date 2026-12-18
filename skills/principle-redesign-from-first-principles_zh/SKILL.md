---
name: principle-redesign-from-first-principles_zh
description: "[中文] 将新需求融入既有设计时适用。"
disable-model-invocation: true
---

# 从第一性原理重新设计（Redesign From First Principles）

在集成一项变更时，不要把它硬生生外挂到现有设计上。要像“这个需求从一开始就是基础前提”一样重新审视并设计。

- 通读所有受影响的文件，彻底理解现有设计
- 追问：“如果带着这个新需求从零开始写，我们会怎么设计？”
- 将变更一路传导到每一处相关引用：类型、文档、示例、设计依据（rationale）章节
- 从整体上思考重设计方案，再分步渐进交付

这是把新变更融入既有设计时，保住未来演进空间（option value）的方法。
