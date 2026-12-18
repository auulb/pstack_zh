# 值得照抄的提示词（Prompts worth copying）

把尖括号里的占位符换成真实路径、技能名和完成判据即可。口语化表达完全没问题。

## 理解与调研

- `/poteto-mode_zh read <thread>. restate the underlying issue in your own words, in plain english.`（阅读 `<thread>`，用你自己的大白话把底层问题复述出来。）
- `/in-your-own-words_zh <又长又杂的原始需求>`
- `/sharpen_zh <你准备发送的提示词>`
- `/reframe_zh <用你自己的话描述正在构建的东西>`
- `/poteto-mode_zh investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`（排查 `<symptom>` 的原因，列出已知事实、所用数据和最佳假设，先别改任何代码。）
- `use /how_zh to understand <subsystem>. then use /why_zh to find out why it broke recently.`（先用 `/how_zh` 搞懂 `<subsystem>`，再用 `/why_zh` 查明它最近为何出错。）
- `/recall_zh my work on <topic> from last week, then read <issue>.`（找回我上周关于 `<topic>` 的工作上下文，再阅读 `<issue>`。）
- `/pstack-teach_zh me why you implemented it this way and not <other way>. what did you trade off?`（给我讲清楚为什么用这种方案实现而不是 `<other way>`，你做了哪些权衡？）
- `/poteto-mode_zh take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`（接手这个分支，先读决策日志，查明哪些已经完成，然后接着做，别重复做已完成的工作。）

## 开发与修复

- Bug：`/poteto-mode_zh <symptom>. repro first, then fix and verify.`（先复现 `<symptom>`，再修复并验证。）
- 应用内 Bug：`/poteto-mode_zh repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.`（用 `/verify-<app>` 复现，若在 main 上能复现，则修复并给我看录屏作为证据。）
- 有低成本测试的 Bug：`/poteto-mode_zh repro <bug> first. if there's a cheap test path, /pstack-tdd_zh it. then fix and rerun.`（先复现 `<bug>`，若有廉价测试路径就走 `/pstack-tdd_zh`，然后修复并重跑。）
- 新功能：`/poteto-mode_zh add <behavior>. <current output> stays byte-identical. verify both.`（新增 `<behavior>`，保证 `<current output>` 逐字节不变，两者都要验证。）
- 重构：`/poteto-mode_zh move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`（把 `<code>` 归拢到一个模块里，零行为变化。先记录当前输出，改动后证明输出完全一致。）
- 性能优化：`/poteto-mode_zh <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`（`<operation>` 在 `<fixture>` 上耗时 `<time>`。做追踪剖析，修复实测根因，展示前后对比数据。）

## 设计与规划

- `/poteto-mode_zh prototype a few options for <feature>. take screenshots or videos for me to compare.`（为 `<feature>` 做几个方案原型，截图或录屏给我对比。）
- `/poteto-mode_zh we need <feature>. /architect_zh it first, and answer open questions with prototypes. let me review before proceeding.`（我们需要 `<feature>`。先用 `/architect_zh` 设计，用原型回答悬而未决的问题，继续前先让我审阅。）
- `/poteto-mode_zh write a tutorial for how i would use <new package> first. then /pstack-teach_zh me why it beats the current one.`（先写一篇 `<new package>` 的使用教程，再用 `/pstack-teach_zh` 给我讲清为什么它比现有方案更好。）
- `ask /arena_zh for a second opinion on this thread and our approach.`（让 `/arena_zh` 对这个讨论串和我们的方案给出独立第二意见。）
- `/poteto-mode_zh turn this design into a plan. small verifiable PRs, each with its own verification steps.`（把这份设计转成实施计划：拆成小而可验证的 PR，每个都带独立验证步骤。）
- `/poteto-mode_zh plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`（规划把 `<library>` 迁移到 `<target>`：拆成小而可验证的 PR，结果必须与原版完全一致，包括原有 bug。）

## 审查与发布

- `/interrogate_zh the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.`（带着怀疑态度审查整个分支，先别改任何代码；除非是真正的 bug 或回归，否则不要吹毛求疵。）——同时别忘了看它的 Dropped（已丢弃项）列表。
- `/no-prose_zh <dir or repo>` 审计面向代理的 Markdown 文档，把可强制执行的规则沉淀为代码和 lint，并通过盲测消融裁掉其余文字。
- `/create-formal-verification-skill_zh prove <property> holds in <module>, even when <steps> interleave or retry.`（证明 `<property>` 在 `<module>` 中始终成立，即使 `<steps>` 并发交错或重试。）在该代码合并或重构后，运行 `/maintain-formal-verification-skill_zh`。
- `/swarm_zh check every package under <dir> against its check script. one worker per package. one report.`（用各自的检查脚本校验 `<dir>` 下的每个包，每个包一个 worker，汇总成一份报告。）
- `/poteto-mode_zh open the pr. small ordered commits, evidence in the description.`（开 PR：小而有序的提交，描述里附上验证证据。）
- `/poteto-mode_zh babysit this pr. get it green.`（看护这个 PR，把它跑绿。）仅查状态：`/poteto-mode_zh check on pr <number>. anything outstanding?`（查一下 PR `<number>`，还有什么未决项吗？）
- `/poteto-mode_zh land the stack.`（合入整叠 PR。）

## 离场与回归

- `/poteto-mode_zh im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. /loop until done. if you're truly stuck after a few hours, stop and write up why.`（我去睡了。基于 `<base>` 切一个新 worktree 完成 `<goal>`。完成判据是 `<checks>`。维护决策日志，提交前不用问我。用 `/loop` 循环直到完成。如果几小时后实在卡死，停下来写清卡在哪。）
- `/show-me-your-work_zh catch me up on what you did last night.`（给我同步一下你昨晚干了什么。）先读其中的 Attention（需关注项）部分。
- `/ketchup_zh` 帮你补齐本对话自你上次发言以来的所有进展，并列出每一项等你拍板的事项。
- `/poteto-mode_zh full autopilot on this queue. each item is independent.`（对这个队列开启全自动托管，每项彼此独立。）
- `/poteto-mode_zh autopilot these changes, but don't merge. i'll land them.`（自动推进这些改动，但别合并，我来合入。）
- `/reflect_zh capture what we learned so the next run doesn't repeat it.`（总结这次的经验教训，避免下次再踩坑。）只批准真正会改变未来决策的修改。
- `/bro_zh` 用平实直白的话把上一条回复重新说一遍。
