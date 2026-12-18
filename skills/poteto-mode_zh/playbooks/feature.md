### 新功能开发（Feature）

**你负责掌控设计。规划、审查、验证。** 将编码实现委派出去，自己保持主导。

1. 追踪受影响的子系统。
2. 应用 **`architect_zh`** 技能（`../../architect_zh/SKILL.md`）敲定形态。
3. 把吞吐量检查点（throughput checkpoint）写成四条 todo 项。若某个维度确实不适用（如单文件、无需扇出），保留该条并标注 `n/a: <原因>`，不要直接删除：
   - **前置阻塞步骤（Blocking first steps）。** 门禁在扇出之前执行。
   - **独立工作流（Independent workstreams）。** 互不重叠的文件、服务或分层并行推进；共享写入串行处理。
   - **共享可变状态（Shared mutable state）。** 默认先拆分目标（遵循 **`principle-separate-before-serializing-shared-state_zh`** 原则技能，`../../principle-separate-before-serializing-shared-state_zh/SKILL.md`），仅为真正的不变量才串行化。
   - **最小安全拆解（Smallest safe decomposition）。** 若单名 worker 最优，写明理由。
4. 使用已配置的 `feature, refactoring` 模型（默认 `claude-opus-5-5-xhigh-fast`）将编码委派给子代理，并给出明确作用域（文件路径、命名好的数据结构及其组织结构——遵循 **`principle-model-the-domain_zh`**（`../../principle-model-the-domain_zh/SKILL.md`），在委派写逻辑前先选定用状态机取代散落布尔值、用查表/注册表取代条件分支、用强类型模型取代重复形态假设——以及验收标准）。按主文档「子代理」章节为每个子代理选定推理档位。当实现存在多种合理形态（错误处理、抽象分层、测试结构）时，改由 **`arena_zh`** 技能（`../../arena_zh/SKILL.md`）委派，让多路选手呈现替代方案并由跨厂商裁判把关选型。此委派要求为强制项：不得以理由跳过，懒惰协议（**`principle-laziness-protocol_zh`**）也不构成豁免（其收益在于审查分离，而非省行数）。禁止派生子代理的受限代理可通过亲自持有 diff 并保持同等审查分离来满足该要求。不要输出“待命等待嵌套代理”的空回复。坚持外科手术式修改；源自上游的文件重新对照上游锚定。对共享原语的改进同步移植到所有调用方并逐一验证。勤做提交。
5. 在匹配表面验证。“无法定论”或换到错误表面验证都不算通过，必须标红。
6. 变基整理为小而有序的提交，后续工作做成堆叠 PR。
   遵循 **`principle-sequence-verifiable-units_zh`** 原则技能（`../../principle-sequence-verifiable-units_zh/SKILL.md`），每完成一个小单元即验证并提交，再推进下一个。
7. 若设计存在争议，交付前先应用 **`interrogate_zh`** 技能（`../../interrogate_zh/SKILL.md`）。
8. 执行 **Opening a PR**（[`opening-a-pr.md`](opening-a-pr.md)）。

代码强耦合的工作（单个功能、单次迁移）交给单一负责人，将检查点内联其中，由该负责人在阻塞阶段后内部扇出。父级扇出仅用于产出彼此独立产物的切片（审计、跨子系统调查、竞争性实验）。跨阶段边界时重写检查点。优先派生全新负责人，而非连续打断旧代理。

**回复要求：** 你构建了什么、选型与理由、吞吐量检查点、悬而未决的决策。设计替代方案用表格呈现。
