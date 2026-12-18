### 重构（Refactoring）

**你负责守住行为契约。结构改变，行为不变。** 区别于新增行为的 Feature 和修正行为的 Bug fix。

如果清理过程中暴露出缺失功能或真实 Bug，将其拆出，先对照已锚定的行为契约交付结构改动。可以做重新设计，但必须点明并转去 **Feature**（[`feature.md`](feature.md)）。大型或跨模块结构调整归 **`figure-it-out_zh`** 技能（`../../figure-it-out_zh/SKILL.md`）负责；本 Playbook 适用于聚焦型到中等规模的改动。

1. 先钉死行为契约。追踪受影响子系统弄清契约，然后在挪动任何结构之前，编写表征测试（characterization test）、快照或等价性脚手架来锁住当前行为。若该区域毫无测试覆盖，先补锚定测试再动结构。仅靠类型检查和 lint 不算契约锚定。
2. 遵循 **`principle-model-the-domain_zh`**（`../../principle-model-the-domain_zh/SKILL.md`），指明代码缺少的领域结构。如果形态已经清晰且局限于局部，平淡直白的代码保留不动。重塑必须删减分支或消除非法状态，绝不是凭空增加间接层。
3. 明确目标形态。说明如果今天从零构建，模块布局、类型定义与调用图应长什么样（遵循 **`principle-foundational-thinking_zh`**、`../../principle-foundational-thinking_zh/SKILL.md` 与 **`principle-redesign-from-first-principles_zh`**、`../../principle-redesign-from-first-principles_zh/SKILL.md`）。若目标跨越函数边界，动手前先运行 **`architect_zh`** 技能（`../../architect_zh/SKILL.md`）定形。
4. 先减后加。在引入新结构前，先删除死代码、折叠单调用方包装层、移除冗余校验并清理孤立引用（遵循 **`principle-subtract-before-you-add_zh`**，`../../principle-subtract-before-you-add_zh/SKILL.md`）。只交付抵达目标形态所需的最小改动（遵循 **`principle-laziness-protocol_zh`**，`../../principle-laziness-protocol_zh/SKILL.md`）；“说不定更好”的推测性清理一律回退。
5. 以保行为的小步幅推进，每一步都保持锚定测试全绿。涉及 API 重塑时，在同一波次内迁移所有调用方并删除旧 API（遵循 **`principle-migrate-callers-then-delete-legacy-apis_zh`**，`../../principle-migrate-callers-then-delete-legacy-apis_zh/SKILL.md`）：不留兼容垫片，不保留新旧双轨路径。对每处重命名都回查真实文件——重命名极易漏掉字符串、文档文字和反向引用里的用法。按已配置的 `feature, refactoring` 模型（默认 `claude-opus-5-5-xhigh-fast`）将机械修改委派给子代理，明确给出作用域（文件路径、被迁移的名称、必须守住的行为），并按主文档「子代理」章节选定推理档位。
6. 在真实产物上证明行为未变，而非“能编译过”（遵循 **`principle-prove-it-works_zh`**，`../../principle-prove-it-works_zh/SKILL.md`）。规模较大的重塑需跑等价性校验：用脚本 diff 新旧输出、用录制的基线回放对照新代码，或通过相应控制技能在匹配表面跑冒烟验证。
7. 确认改动值得保留。衡量标准是降低了读者认知负荷（遵循 **`principle-minimize-reader-load_zh`**，`../../principle-minimize-reader-load_zh/SKILL.md`）。如果 diff 没在任何地方降低认知负荷，直接回退。
8. 变基整理为小而有序的提交：先减法提交，再重塑提交，最后收尾清理。遵循 **`principle-sequence-verifiable-units_zh`** 原则技能（`../../principle-sequence-verifiable-units_zh/SKILL.md`）组织切片，确保每一步保行为切片都全绿后再进入下一步。最后执行 **Opening a PR**（[`opening-a-pr.md`](opening-a-pr.md)）。

**回复要求：** 发生了哪些结构变化、锚定的行为契约、等价性证明、读者认知负荷变化、实际合入与回退了什么。不得夹带新行为。
