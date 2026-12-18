---
name: principle-migrate-callers-then-delete-legacy-apis_zh
description: "[中文] 在引入新的内部 API 而旧调用方仍存在时适用。在同一轮改动中迁移调用方并直接删除旧 API，而不是保留兼容层。"
disable-model-invocation: true
---

# 先迁移调用方，再删除旧 API（Migrate Callers Then Delete Legacy APIs）

- 更新测试以断言新契约，并删除那些只保护重构前实现细节的测试

**适用场景：**
- 没有外部用户依赖向后兼容性
- 项目能够承受协同进行的破坏性变更（breaking changes）
- 新 API 本身属于简化或重构计划的一部分
