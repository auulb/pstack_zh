---
name: typescript-best-practices_zh
description: "[中文] TypeScript 最佳实践。阅读或编辑任意 .ts 或 .tsx 文件时使用。"
paths: ["**/*.ts", "**/*.tsx"]
disable-model-invocation: true
---

# TypeScript 最佳实践

先读取 [`../principle-type-system-discipline_zh/SKILL.md`](../principle-type-system-discipline_zh/SKILL.md) 并应用 **`principle-type-system-discipline_zh`** 原则技能。

| 规则 | 摘要 |
|------|------|
| 判别联合（Discriminated unions） | 用字面量判别字段 `kind` 对变体建模，让非法状态根本无法表示。拒绝一堆可选字段拼成的“大杂烩对象”。 |
| 品牌类型（Branded types） | 用 `& { readonly __brand: "X" }` 给基础类型打上品牌标签，防止混用。在边界处校验一次即可。品牌只能由真正执行校验的类型守卫（`input is AgentId`）赋予，绝不能用 `as` 硬转。 |
| 构造式建模（Constructive modeling） | 直接构造只能表达合法值的类型形状：用 `[T, ...T[]]` 表示非空，用 `[T, T][]` 表示偶数长度，用 `start` 加 `duration` 表示时间范围。不靠运行时守卫兜底，也不空等精化类型（refinement types）。 |
| 最简全函数类型（Simplest total type） | 只要对 `T[]` 的所有操作都是全函数（total），就保留 `T[]`。仅当宽松类型迫使使用方写出 `!`、强制类型断言或“理论上绝不可能发生”的 throw 时，才收紧为 `NonEmpty<T>`。 |
| 用 `unknown` 替代 `any` | 所有外部数据一律设为 `unknown`。 |
| 优先 Schema 而非手写守卫 | 在手写逐属性检查的类型守卫之前，优先使用仓库现有的运行时 Schema 库并从中推导类型，例如 `z.infer`。 |
| 禁止 `as` 断言 | 每一个 `as` 都是潜伏的运行时崩溃。仅在校验通过后才允许转换。 |
| 收窄优先级（Narrowing hierarchy） | 判别字段 `switch` > `in` 运算符 > `typeof`/`instanceof` > 用户自定义类型守卫 > `as`。 |
| 类型守卫（Type guards） | 必须真正验证所声称的条件。一个撒谎的守卫比 `as` 更糟，因为它把 Bug 藏在看似安全的名字后面。命名为 `isX` 或 `hasX`。 |
| 穷尽性检查（Exhaustiveness） | 在 `default` 分支内联 `const _exhaustive: never = x;`，这样新增变体时编译器会直接报错。 |
| 用 `satisfies` 替代 `as` | 既校验值符合约束，又不会把字面量类型拓宽（widen）。 |
| 边界校验（Boundary validation） | 在数据跨入系统的边界处解析为具名领域类型。`Record<string, unknown>`（无论换什么写法）止步于该解析层，内部一律信任类型。参见 **`principle-boundary-discipline_zh`** 原则技能（[`../principle-boundary-discipline_zh/SKILL.md`](../principle-boundary-discipline_zh/SKILL.md)）。 |
| 从 Schema 推导类型 | 声明新 interface 前，先用 `Pick` / `Omit` / `Parameters` / `ReturnType` / `Awaited` / `typeof` 推导。 |
| 对象参数（Object args） | 传对象而不是按位置传参，使参数顺序自文档化。热路径（逐帧渲染、词法分析器、解析器）跳过此规则。 |
| 真实测试（Real tests） | 能直接跑就不要 Mock。优先使用框架自带的真实测试原语并附带泄漏/disposable 检查，UI 则在运行中的构建里验证。只 Mock 本地确实跑不了的东西。 |
| 结构化遥测（Structured telemetry） | 优先使用结构化日志诊断，带上足够通过单个 id 就能排查问题的上下文。上线代码中禁止 `console.log`。 |

代码示例见：[`references/patterns.md`](references/patterns.md)。
