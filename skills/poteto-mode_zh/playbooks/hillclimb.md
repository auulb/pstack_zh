### 爬山调优（Hillclimb）

**你负责掌控指标与实验严谨性。监督与审查由你负责，具体尝试委派出去。** 适用于围绕单一可量化指标持续迭代逼近目标的场景。一次性修复走 Bug fix 或 Perf issue，持续迭代循环走本手册。

核心纪律：一次只改一处、一次测量、保留或回退。绝不堆叠未经验证的改动，也绝不凭静态看代码宣告优化成功（遵循 **`principle-prove-it-works_zh`** 原则技能，`../../principle-prove-it-works_zh/SKILL.md`）。

1. 选定指标前先锚定真实工作负载与架构模型。追踪目标路径，列出能左右结果的真实负载维度（数据规模、历史长度、状态、并发度），选出一个能复现用户痛点的用例。若没有任何用例能复现问题，先修复现而不是盲目爬山。随后锁定唯一核心指标、什么方向算更优，以及可校验的停止谓词——将目标值与最低迭代次数配对，防止早期偶然侥幸提前终止（如“相对基线提升至少 50% 且至少完成 10 轮迭代”）。用户已给出数字则沿用，否则先达成一致。
2. 搭建测量脚手架、验证其灵敏度，然后将其冻结（遵循 **`principle-build-the-lever_zh`** 原则技能，`../../principle-build-the-lever_zh/SKILL.md`）。跑几组不同难度的真实负载，确认目标用例复现症状且更轻负载按预期拉开区分度。如果脚手架区分不开，回头修订负载或指标。冻结前先用 **`benchmark-checklist_zh`** 技能（`../../benchmark-checklist_zh/SKILL.md`）核验脚手架，并让它同时打印错误计数与实际完成的工作量计数。冻结后，一条可重复命令即可产出指标，并做足采样以压过噪声（取 N 次中位数，而非单次结果）。动手改任何代码前，先记录基线指标和一次全绿的回归门禁运行结果（必须持续通过的测试集）。
3. 通过 **`show-me-your-work_zh`** 技能（`../../show-me-your-work_zh/SKILL.md`）开启决策日志：一份 `decision.tsv`，每次尝试一行，包含 id、假设、改动、改前、改后、差值、测试、裁决（kept 或 reverted）与备注。每次新尝试前先读一遍。该文件保留在工作树之外（已 gitignore）。
4. 每条假设都锚定在第 1 步建立的架构模型上，指明具体机制（例如“把 X 移出启动路径，因为它阻塞首次绘制”），而不是“试试加个缓存”。对于性能指标，按 **Perf issue** Playbook（[`perf-issue.md`](perf-issue.md)）第 2 步的性能口诀顺序排列假设；只借用其排序，不借用其停止规则。
5. 进入循环，每轮一个假设：
   - 使用已配置的 `hillclimb` 模型（默认 `claude-opus-5-5-xhigh-fast`）将改动委派给子代理并划定窄作用域。按主文档「子代理」章节为每个子代理选定推理档位。亲自监督和审查 diff 而不亲自敲代码（遵循 **`principle-guard-the-context-window_zh`** 原则技能，`../../principle-guard-the-context-window_zh/SKILL.md`）。当多条独立假设同时可行时，扇出给并行子代理，各自独占一个 worktree（遵循 **`principle-separate-before-serializing-shared-state_zh`** 原则技能，`../../principle-separate-before-serializing-shared-state_zh/SKILL.md`）。
   - 用冻结后的脚手架测量改前与改后数值，并跑回归门禁。
   - 只有指标改善显著超过噪声且门禁全绿时才接受；否则全量回退。凡“说不定有点用”的微调一律不留。
   - 每个被接受的优化单独一个提交，且只暂存改动过的文件（`git add <files>`，绝不用 `-A`）。无论保留还是回退，都要记入日志行。
   每轮迭代必须以校验收尾再开启下一轮（遵循 **`principle-sequence-verifiable-units_zh`** 原则技能，`../../principle-sequence-verifiable-units_zh/SKILL.md`）。若无人值守运行，仅借用 **Autonomous run** Playbook（[`autonomous-run.md`](autonomous-run.md)）的唤醒机制，不借用其停止规则。
6. 冲破第一个平台期。遇到停滞（连续多轮被拒）时，切换优化类别、组合险胜方案、重读源码，或尝试更激进的改动，切勿轻易断定已到顶。正确性与简洁度高于指标数字：破坏行为的提速必须回退，守住指标的简化应当保留（遵循 **`principle-laziness-protocol_zh`** 原则技能，`../../principle-laziness-protocol_zh/SKILL.md`）。
7. 当停止谓词满足，或剩余想法收益微薄、得不偿失时停止。不要为了达标而放宽谓词，也不要在尚有低成本未试假设时草率收手。确实卡住时直接上报，不要原地空转。
8. 按被接受提交的落地顺序整理成栈，执行 **Opening a PR**（[`opening-a-pr.md`](opening-a-pr.md)）。

**回复要求：** 核心指标与目标、基线到终值的百分比变化、总迭代次数（保留 vs 回退）、每个已接受优化的一句话说明、`decision.tsv` 路径，以及若继续深入下一步最值得尝试的思路。
