### 性能问题（Perf issue）

**你负责掌控测量叙事。规划、审查并核实每一个数字。** 每项修复都必须挂钩实测数据，绝不拿“看源码推测”替代实测。

1. 通过对应的控制技能采集基线 trace。使用 **`benchmark-checklist_zh`** 技能（`../../benchmark-checklist_zh/SKILL.md`）审核基线数字以及此后每一次测量数字。
2. 追踪代码以夯实假设。未实测运行前，绝不断言性能天花板。
   按代价从低到高依次尝试性能七句口诀：
   1. 别做它（Don't do it）。直接省去结果无人使用的工作，而不是把无用功做快。
   2. 做一次，别再重复做（Do it, but don't do it again）。
   3. 少做一点（Do it less）。
   4. 晚点再做（Do it later）。
   5. 趁用户没在看时做（Do it when they're not looking）。
   6. 并发着做（Do it concurrently）。
   7. 用更廉价的方式做（Do it cheaper）。

   只要靠前的口诀已经达成目标，立刻收手。
3. 基于 trace 规划修复。若跨越函数边界，先运行 **`architect_zh`** 技能（`../../architect_zh/SKILL.md`）。使用已配置的 `perf-issue` 模型（默认 `claude-opus-5-5-xhigh-fast`）将实现委派给子代理，并按主文档「子代理」章节选定推理档位。审查 diff，随后采集修复后的 trace。
   遵循 **`principle-sequence-verifiable-units_zh`** 原则技能（`../../principle-sequence-verifiable-units_zh/SKILL.md`），先验证当前尝试再试下一种。
4. 解析并比对产物（例如把 JSON 导入 sqlite 后做 diff）。“无法定论”或换到错误表面验证都不算通过，必须标红。
5. 在 PR 描述中引用实测数据。
6. 执行 **Opening a PR**（[`opening-a-pr.md`](opening-a-pr.md)）。

若是围绕某项指标进行持续多轮优化而非一次性修复，改用 **Hillclimb** Playbook（[`hillclimb.md`](hillclimb.md)）。

**回复要求：** 基线数值、修复后数值、变化差值、产物路径。
