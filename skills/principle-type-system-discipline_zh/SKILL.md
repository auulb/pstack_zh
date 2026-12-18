---
name: principle-type-system-discipline_zh
description: "[中文] 在设计类型、评审函数签名或使用任何静态类型语言编写代码时适用。让非法状态无法表示、为语义原始类型加品牌标记（brand）、在边界解析外部数据、穷举所有变体，并从权威 schema 派生类型。"
disable-model-invocation: true
---

# 类型系统纪律（Type System Discipline）

让编译器直接拒绝不可能出现的状态、张冠李戴的原始类型和遗漏未处理的变体。

- **为语义原始类型加品牌标记（brand）。** 如果两个参数共享同一个原始类型但业务语义不同，就分别赋予独立类型，并在创建时一次性校验。
- **外部数据在解析前都是无类型的。** JSON、RPC 载荷、CLI 参数、配置、环境变量和数据库行，都必须在边界处经过解析函数，返回带类型的领域模型。
- **从权威 schema 派生类型。** 当一份 schema 文件定义并拥有某种数据结构时，直接从它派生类型，不要手写一份平行的重复定义。

关于 TypeScript 具体写法，请读取 [`../typescript-best-practices_zh/SKILL.md`](../typescript-best-practices_zh/SKILL.md) 并参阅 **`typescript-best-practices_zh`** 技能。
