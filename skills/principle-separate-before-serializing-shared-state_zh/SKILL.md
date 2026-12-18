---
name: principle-separate-before-serializing-shared-state_zh
description: "[中文] 当多个并发执行体可能写入同一个文件、分支、键或状态对象时适用。优先消除共享；只有在“单一共享写入目标”确属真正的不变量时，才通过结构化机制串行化访问。"
disable-model-invocation: true
---

# 先隔离，再串行化共享状态（Separate Before Serializing Shared State）

当并发执行体（actor）可能写入同一个文件、分支、键或对象时，先问它们是真需要共享同一个对象，还是只是各自发布互不干扰的事实。默认给每个执行体分配独立的文件、键、分支或状态目录，只在读取状态的地方再做归并。两个 worker 各自往同一个 `state.json` 里写自己的字段，本质上依然是共享可变状态。

只有当“单一共享写入目标”本身是真正的不变量时，才通过结构化机制串行化访问（锁文件、单一写入者、串行阶段、compare-and-swap）。口头或文字指令不是并发控制；一旦听到“我们需要加把锁”，先把它当成设计坏味道来审视。
