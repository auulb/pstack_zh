---
name: swarm_zh
description: "[中文] 并行扇出 N 个 worker，全部回收汇总后返回一份统一报告。用于 /swarm_zh、“用 swarm 跑一下”，或并行分片覆盖、多路竞速、连环压力测试与并行探索。"
disable-model-invocation: true
---

# Swarm（蜂群并行调度）

## 启动

在派出任何 worker 之前，先建立一份待办列表（todolist），每个阶段占一项：

1. Frame（定框）
2. Fan out（扇出）
3. Aggregate（汇总）
4. Report（汇报）

## Phase A: 定框（Frame）

1. 明确完成谓词（done predicate），以及蜂群最终必须交回的产物或报告形态。
2. 选定编排形态：切分为多个分片（slices）、让 N 个 worker 拿完全相同的简报竞速（race），或两者混合。凡涉及竞速或混合形态，在派生前就先声明评选规则：`first pass`、`rank all` 或 `best-of`。
3. 从 `~/.cursor/rules/pstack-models.mdc` 的 `swarm workers` 这一行挑选 worker 模型。如果该规则文件或这一行不存在，默认使用 `claude-opus-5-5-high-fast`。遇到 `auto` 或 `inherit-parent` 时省略 `model` 参数，让 worker 沿用父对话模型。如果 `Task` 工具拒绝了某个模型 slug，改用默认模型并如实说明；如果默认模型也被拒绝，从报错信息中选用同一家族中最接近的有效 slug。若做多模型竞速，提前点明每一路（arm）所用的模型。按 [`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)（**`poteto-mode_zh`** 技能）的 Subagents 章节为每个子代理挑选推理级别。
4. 只要 worker 会写入文件，就给每个 worker 分配独立的可写输出位置。当 worker 负责验证或测量提交时，每份简报都必须点名精确的 commit SHA。测量类简报还必须写明测量方法（样本数、单次样本定义、执行顺序），并要求 worker 在结果中同时记录 SHA 与方法。

## Phase B: 扇出（Fan out）

在单条消息中并行派生全部 N 个 worker，参数设为 `subagent_type: generalPurpose`、`environment: "cloud"`、`run_in_background: true`，以及第 3 步确定的模型（`auto` 或 `inherit-parent` 时留空不设）。只有当 worker 必须访问用户本机上的资源时，才改用 `environment: "local"`。

当 worker 需要从非默认但已推送的分支起步时，传入 `cloud_base_branch`。

每份简报都必须自包含、可独立执行：写清目标、范围、精确的分片或竞速分组、验证方式以及回报格式。回报状态统一使用 `PASS`、`ISSUES` 或 `BLOCKED`，并附证据。凡是能证明存在缺陷的 worker，必须回报 `ISSUES` 并列出它能证明的全部问题，不能只报第一个。

如果某个 worker 掉线退出，用剩余的 N-1 个继续推进并记录在案。

## Phase C: 汇总（Aggregate）

读取全部终态结果。凡是未按简报要求记录 SHA 和测量方法的结果一律作废，并将该 worker 重派一次；若第二次仍漏报，记录为一处缺口（gap）。缺口绝不能算作通过。对于覆盖类任务，每一个必检分片都必须有结果。对于竞速类任务，严格执行事先声明的评选规则（`first pass`、`rank all` 或 `best-of`）。不要直接粘贴原始 worker 日志转储。

## Phase D: 汇报（Report）

在对话中返回一份整合后的统一报告，包含：结果总表、逐条问题单行摘要、缺口或掉线记录，以及若采用竞速形态时的评选规则。
