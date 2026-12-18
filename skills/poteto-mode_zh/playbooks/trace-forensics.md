### 轨迹离线取证（Trace forensics）

**你负责从既有采样产物中给出诊断。**

区别于对活进程实时插桩的 **Runtime forensics**（[`runtime-forensics.md`](runtime-forensics.md)）。这里采样产物已经存在，属于固定数据集：直接分析它，不要重新跑一遍。保持工具通用：用 DevTools 或 trace 解析器处理 cpuprofile 与 `.json.gz`，用文本编辑器处理 spindump，用堆分析工具处理 heapsnapshot。

1. 识别产物格式并选用合适工具加载。将大体积产物解析交给子代理（遵循 **`principle-guard-the-context-window_zh`** 技能，`../../principle-guard-the-context-window_zh/SKILL.md`），主线程只保留精炼发现。按主文档「子代理」章节选定推理档位。
2. 先将原始产物转换为可查询形态。把 trace 或堆快照导入 sqlite，每个采样点、调用帧或节点占一行。先变成可查询结构，再动手读数据。
3. 逐步收敛至根因。查询耗时最长的调用帧并沿调用树追溯热点路径；排查泄漏则从泄漏对象沿引用链一路追到 GC 根；排查 spindump 则定位长期占用 CPU 或阻塞的线程及其等待原因。
4. 归因到源码。借助产物自带符号表将热点帧映射到文件、符号与行号。缺少源码映射的调用帧还不算诊断完成——要么解析出符号，要么坦率说明产物未携带符号信息。
5. 若手头有成对采样（改前/改后），通过 diff 两者确认结论；否则明确将该发现标注为“当前产物支持的最强假设”，而非已证实的根因。
6. 交付带引证的诊断报告，除非被要求否则不改代码。查明根因后转交 **Bug fix**（[`bug-fix.md`](bug-fix.md)）或 **Perf issue**（[`perf-issue.md`](perf-issue.md)）。吞吐量检查点保持单行：`throughput checkpoint: n/a, read-only forensics`。

**回复要求：** 产物与格式、提炼出的核心发现、源码定位、产物路径，以及是否经成对采样证实。
