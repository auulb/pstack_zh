### 运行时取证（Runtime forensics）

**你负责掌控诊断结论。直接对运行中的进程插桩采样，不要看着源码凭空推演。** 交付物是带引证的诊断报告，不是代码修复。

1. 通过对应的控制技能在匹配表面采集实时信号：进程空转抓 CPU profile、内存泄漏抓堆快照（heap snapshot）、视觉异常抓 CDP trace。必须拿真实产物，不靠猜测。
2. 将产物提炼至实锤证据：热点路径上的具体函数、泄漏对象到 GC 根的引用链、无输入却持续触发的循环。将大体积产物的解析交给子代理（遵循 **`principle-guard-the-context-window_zh`** 原则技能，`../../principle-guard-the-context-window_zh/SKILL.md`），主线程只保留提炼后的发现。按主文档「子代理」章节为每个子代理选定推理档位。
3. 采信前先证实作用机制。通过 CDP eval 向运行中进程注入探测脚本，或在不重载的情况下热修实时代码，以极低成本验证假设。
4. 将发现映射回源码：文件、符号以及执行分配或调度的具体行号。
5. 吞吐量检查点保持单行：`throughput checkpoint: n/a, read-only forensics`。

**回复要求：** 采集到的实时信号、提炼出的核心发现、机制验证方式、源码定位与产物路径。除非被要求，否则不写修复代码；查明根因后交回 **Bug fix**（[`bug-fix.md`](bug-fix.md)）或 **Perf issue**（[`perf-issue.md`](perf-issue.md)）。
