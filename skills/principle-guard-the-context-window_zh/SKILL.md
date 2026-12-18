---
name: principle-guard-the-context-window_zh
description: "[中文] 当上下文窗口正在被填满时适用：大段输出、长文件、重复读取、扇出规划。把大块工作路由给子代理；主线程只保留摘要，不保留原始载荷。"
disable-model-invocation: true
---

# 守护上下文窗口（Guard the Context Window）

**原因：** 上下文溢出会拉低推理质量、制造压缩失真，并拖停整体进展。

**模式：**
- **控制阶段体量并限制范围。** 限制每个阶段涉及的文件数，设定轮次预算（turn budget），并把机制本身的开销算进成本。
