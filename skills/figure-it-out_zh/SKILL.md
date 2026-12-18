---
name: figure-it-out_zh
description: "[中文] 当没有更窄的现成剧本适配时，设计一套可审计的工作剧本：适用于大型迁移、雄心勃勃的多部分变更，或人类离开后再回来审查的工作。按任务缩放严谨度、运行假设验证循环并记录决策。适用于 /figure-it-out_zh 或“自己想办法搞定（figure it out）”。"
disable-model-invocation: true
---

# 自行规划并攻克（Figure it out）

当任务不匹配任何现成剧本时，自己设计一套剧本。在动一行代码之前，首要交付物就是工作流本身：一组按任务风险缩放严谨度、遵循科学方法、并留下可供人类事后审计之决策轨迹的阶段序列。

## 启动（Start）

打开一个待办清单（todolist），第一项就是阅读 **`poteto-mode_zh`** 技能（[`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)）的 Principles（原则）章节。然后将下方各阶段添加为待办项。

## 阶段 A：框定问题（Frame）

先扎根现状，再做承诺。在你能清晰陈述以下内容前，不要启动执行：

- 以可证伪谓词表达的完成定义（读取 [`../principle-prove-it-works_zh/SKILL.md`](../principle-prove-it-works_zh/SKILL.md)，遵循 **`principle-prove-it-works_zh`** 原则技能）。
- 量化后的范围：粗略的工作单元数与工作量，外加前期摸底暴露出的阻塞项。
- 偏向从严的严谨度等级。单向门（不可逆决策）和高爆炸半径获得更高严谨度；可逆、低风险步骤采用较低严谨度。严谨度体现在关卡（gates）与产物（artifacts）上，而不是嘴上说“更努力”。

在投入长耗时执行之前，先向用户呈现问题框定与权衡取舍。可逆工作直接推进（参见 **`principle-never-block-on-the-human_zh`** 原则技能，[`../principle-never-block-on-the-human_zh/SKILL.md`](../principle-never-block-on-the-human_zh/SKILL.md)），但耗时数小时的长跑值得设一次检查点确认。

## 阶段 B：设计工作流（Design the workflow）

拆解为原子化、可独立合入的单元。按“风险最高的未知项优先”排序。脚手架与验证体系先于功能开发（参见 **`principle-foundational-thinking_zh`** 原则技能，[`../principle-foundational-thinking_zh/SKILL.md`](../principle-foundational-thinking_zh/SKILL.md)）。

- 在动手改造之前先搭建验证框架，并从变更前状态采集基线，使后续校验直接表现为“旧值 vs 新值”。
- 对于单向门设计决策，读取 [`../architect_zh/SKILL.md`](../architect_zh/SKILL.md) 并运行 **`architect_zh`** 技能（它内部会运行 **`arena_zh`**，[`../arena_zh/SKILL.md`](../arena_zh/SKILL.md)）。对于形态已经明确的机械性工作则跳过它；对已定案的设计再跑第二轮 arena 属于过度设计（参见 **`principle-laziness-protocol_zh`** 原则技能，[`../principle-laziness-protocol_zh/SKILL.md`](../principle-laziness-protocol_zh/SKILL.md)）。
- 决定哪些部分需要扇出并行。仅沿天然接缝（seams）并行，并为每个工作代理分配独立的 worktree 或分支（参见 **`principle-separate-before-serializing-shared-state_zh`** 原则技能，[`../principle-separate-before-serializing-shared-state_zh/SKILL.md`](../principle-separate-before-serializing-shared-state_zh/SKILL.md)）。不要过度扇出。按 **`poteto-mode_zh`** 技能（[`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)）的 Subagents（子代理）章节，为每项任务挑选合适的子代理推理档位。
- 把设计好的阶段清单写下来——这份清单就是人类要审查的对象。

随后执行该设计：将设计出的具体步骤加入待办清单，插在阶段 C 与阶段 D 条目之间。每一步都在阶段 C 的循环纪律下推进，并把阶段 D 的决策日志穿插其中——每落地一步就记一行，而不是留到最后补写整条轨迹。

## 阶段 C：运行验证循环（Run the loop）

每个单元都是一次实验：陈述假设、做最小改动、在真实产物上对照谓词度量；若有推进就保留，否则回滚。读取 [`../principle-sequence-verifiable-units_zh/SKILL.md`](../principle-sequence-verifiable-units_zh/SKILL.md) 并应用 **`principle-sequence-verifiable-units_zh`** 原则技能：先验证完当前单元，再开始下一个，而不是把检查攒到最后批量跑。

- 通过直接检查真实产物来验证，绝不轻信自述报告。当某件事“通过得太轻松”时，先怀疑观测手段，再怀疑系统本身。
- 为委派出去的工作配一位裁判（judge）。如果工作代理在钻关卡空子，重置其工作并加固契约；如果是关卡本身有错，单独提交一次改动来修关卡，绝不绕过关卡。
- 裁决只有三种：`VERIFIED`（已验证）、`NOT VERIFIED`（未验证）或 `INCONCLUSIVE`（无定论）。无定论不是通过。不要掩盖负面结果。

## 阶段 D：维护审计轨迹（Keep the audit trail）

读取 [`../show-me-your-work_zh/SKILL.md`](../show-me-your-work_zh/SKILL.md)，通过 **`show-me-your-work_zh`** 技能记录本次运行。`figure-it-out_zh` 承担的工作通常足够庞大，值得将审计轨迹提交入库，让审稿人能在 PR 中直接审阅。审计轨迹加上 diff，正是让人类离开后再回来依然能信任成果的依据。

## 阶段 E：整体验证与交付（Verify and hand back）

在真实产品（而不仅仅是测试框架）上，对照阶段 A 的完成谓词验证整体结果。将任何反复出现的纠偏编码为关卡、lint 规则、检查项或脚本（参见 **`principle-encode-lessons-in-structure_zh`** 原则技能，[`../principle-encode-lessons-in-structure_zh/SKILL.md`](../principle-encode-lessons-in-structure_zh/SKILL.md)）。

**回复：** 你设计的剧本、所选严谨度等级及原因、决策轨迹路径、对照完成谓词已验证的内容，以及仍未解决的事项。
