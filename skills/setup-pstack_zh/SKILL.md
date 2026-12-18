---
name: setup-pstack_zh
description: "[中文] 配置 pstack 各角色使用的模型与推理预算：检测本机可用模型并写入常驻规则以覆盖技能默认值。用于 /setup-pstack_zh、配置 pstack 模型、调整推理预算或修改角色模型选择。"
disable-model-invocation: true
---

# 配置 pstack（Setup pstack）

> **Antigravity 运行提示**：在 Antigravity 中执行本技能前，请先阅读同目录下的 [`references/antigravity-harness.md`](references/antigravity-harness.md)，将 Cursor 规则路径与模型档位按适配表映射至 Antigravity（例如写入 `~/.gemini/config/rules/pstack-models.md`）。

写入 `~/.cursor/rules/pstack-models.mdc`（一条 `alwaysApply: true` 常驻规则），为 `pstack_zh` 的每个角色设定所选模型。

## 执行步骤

### 1. 检测可用模型

枚举当前会话中可传给 `Task` 子代理的模型 slug，这是最可靠的来源。如果 Cursor 同时提供了列出用户已授权模型的 API 或 CLI，优先使用以保证完整。如果无法自动检测到任何模型，请让用户直接粘贴其有权限使用的模型 slug。绝不能写入未经确认可用的真实模型 slug。别名 `inherit-parent` 与 `auto` 始终有效，即使它们不会出现在检测列表中。

### 2. 加载当前状态

默认的角色-模型映射以第 5 步给出的规则结构为准。如果 `~/.cursor/rules/pstack-models.mdc` 已存在，先读取它，将其中的 `# budget` 行与各角色值作为当前配置；否则从默认值开始。若某行的角色名称不在第 5 步列表中（例如 `hardest tasks`、`architect runners`、`reflect tooling` 或 `why investigators`），说明它属于已退役角色，直接删除。

较早版本曾将其他 Gemini 模型、之后又将 `gemini-4-neon-high` 设为评审团席位默认值。因此，在任何已有规则中，若评审团角色（`arena runners`、`arena cross-judge pool`、`interrogate reviewers`）中出现 `gemini-4-neon-high`，或出现非 `gemini-4-neon-*` 的 `gemini-4-*` 条目，均视为旧默认值，逐一替换为 `gemini-4-neon-xhigh`。处于其他推理档位的 Gemini 4 Neon 条目属于用户自定义选择，予以保留。向用户列出被替换的条目。

如果规则文件中没有 `# defaults: 3` 这一行，说明它来自更早版本的初始化流程（旧流程为每个角色都写入了配置行，因此其中部分取值其实是旧默认值而非用户主动选择）。在进入第 3 步前，先替换以下取值：

- 若 `arena cross-judge pool` 列表恰好包含一个 `claude-fable-*`、一个 `claude-opus-*` 和一个 `gemini-*`（顺序不限），将其替换为第 5 步的默认列表。因为 Fable 与 Opus 同属一家厂商，Fable 席位能裁判的范围与 Opus 席位完全重叠。
- 若存在 `# budget: unlimited` 行，改为 `large`，因为没有任何角色会运行在 `xhigh` 之上。
- 若规则同时也没有 `# defaults: 2` 行，则将匹配 `grok-*` 的条目视为旧 slug：出现在 `feature, refactoring`、`bug-fix`、`perf-issue`、`hillclimb` 或 `swarm workers` 中时，替换为第 5 步对应的角色默认值；出现在评审团角色（`arena runners`、`arena cross-judge pool`、`interrogate reviewers`）且列表恰好为一个 `claude-opus-*` 加一个旧 slug（顺序不限）时，替换为第 5 步的默认列表；出现在其他任何列表中时，每个旧 slug 替换为 `claude-opus-5-5-high-fast`。

其余所有值均视为用户主动选择并原样保留（包括其他角色中的旧 slug 以及所有 `inherit-parent` / `auto` 配置）。向用户说明本次替换了哪些值。

### 3. 选择预算、映射模型并确认

**(a) 询问推理预算。** 优先使用 `AskQuestion` 而不是让用户自由输入。提供以下三个选项并严格保留其标签；如果现有规则已记录当前预算，顺便点明当前值；若尚无规则，则说明 `large` 对应技能默认值。

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) 应用预算换算。** 基于技能默认值构建工作表；若为重新运行，则保留用户此前按模型家族、列表或别名（`inherit-parent`、`auto`）修改过的角色。模型家族定义见 [`../arena_zh/SKILL.md`](../arena_zh/SKILL.md)（**`arena_zh`** 技能）的阶段 A，其中 Fable 独立算作一个家族。每个角色都有一个目标推理档位，即该角色默认档位按预算下移后的结果：`large` 保持不变，`medium` 下移一档，`small` 下移两档，档位阶梯为 `xhigh` > `high` > `medium` > `low`。没有任何角色高于 `xhigh`，已到阶梯底部的目标档位保持在底部。大多数默认值位于 `xhigh`，各预算标签即标明了它们落点所在。将角色内每个真实模型 slug（含评审团条目）的推理档位词元设为该角色的目标档位。推理档位词元是最后一个词元，或紧邻末尾 `fast` 之前的词元。如果换算后的 slug 不在已检测集合中，则选用同一家族内已检测到的、推理档位不超过目标档位的最高档 slug；若仍无匹配，将该角色标记为需要用户手动选择。`inherit-parent` 与 `auto` 不做改动。据此：`medium` 会把 `claude-opus-5-5-xhigh-fast` 变为 `claude-opus-5-5-high-fast`、把 `claude-opus-5-5-high-fast` 变为 `claude-opus-5-5-medium-fast`；`small` 则分别变为 `claude-opus-5-5-medium-fast` 与 `claude-opus-5-5-low-fast`。Opus 5.5 始终使用 `-fast` 变体，因此所有 Opus 5.5 取值均以 `-fast` 结尾。Fable 5.2 与 Gemini 没有 fast 变体，切勿附加 `-fast`。Gemini 4 Neon 的 slug 范围从 `low` 到 `xhigh`（没有 `max` 或 `fast` 变体），因此其默认席位运行在最高档 `gemini-4-neon-xhigh`。评审团角色中的 Gemini 4 Neon 条目以 `xhigh` 为基准按预算下移：`large` 保持 `gemini-4-neon-xhigh`，`medium` 写入 `gemini-4-neon-high`，`small` 写入 `gemini-4-neon-medium`。

**(c) 展示角色配置并确认。** 向用户展示每个角色及其对应模型，标出任何不在已检测集合中、需要手动选择的真实 slug，同时列出第 2 步删除的所有已退役角色行。询问用户是否按此接受或要修改特定角色，并提供所有不超过 `xhigh` 的已检测模型以及 `inherit-parent` 与 `auto`（二者均表示该角色沿用父对话模型，这也是 Auto 用户保持 Auto 模式的方式）作为候选项。优先使用 `AskQuestion` 而非自由文本。对于评审团角色（`arena runners`、`interrogate reviewers`），配置值为列表，每个条目（含别名条目）都会启动一个子代理，因此列表长度直接决定并行扇出数量。`arena cross-judge pool` 也是列表，但 Arena 只运行一名裁判：它会按列表顺序仅尝试与父对话不同厂商的模型，因此请按偏好排序。Fable 与其他 Claude 模型属于同一厂商。`inherit-parent` 或 `auto` 永远不会担任裁判。`swarm workers` 是所有 worker 的默认模型，除非竞速或对比实验为某条分支单独指定了模型。

### 4. 校验

写入的每一个真实模型 slug 都必须位于已检测集合中，且推理档位不超过 `xhigh`。`inherit-parent` 与 `auto` 始终通过校验。如果用户选择的某个真实 slug 不可用，停下来重新询问。

### 5. 写入规则文件

写入 `~/.cursor/rules/pstack-models.mdc`，包含 `alwaysApply: true`、`# defaults: 3` 行、带有选定标签及对应推理档位的 `# budget` 行，以及与 [`../poteto-mode_zh/SKILL.md`](../poteto-mode_zh/SKILL.md)（`poteto-mode_zh`）一致的逐行角色配置。整文件覆写，保证重复运行完全幂等。格式如下：

```
---
description: pstack per-role model choices (overrides skill defaults)
alwaysApply: true
---
# pstack model configuration. One line per role. Delete a line to fall back to the skill default.
# `inherit-parent` or `auto` as a value: the role runs on the parent chat model (omit Task `model` and spawn `generalPurpose`). Alias entries in a panel list still count toward its fan-out.
# defaults: 3
# budget: large (xhigh)
feature, refactoring: claude-opus-5-5-xhigh-fast
bug-fix: claude-opus-5-5-xhigh-fast
perf-issue: claude-opus-5-5-xhigh-fast
hillclimb: claude-opus-5-5-xhigh-fast
judgment and prose: claude-opus-5-5-xhigh-fast
arena runners: claude-fable-5-2-high, claude-opus-5-5-high-fast, gemini-4-neon-xhigh
arena cross-judge pool: claude-opus-5-5-high-fast, gemini-4-neon-xhigh
swarm workers: claude-opus-5-5-high-fast
interrogate reviewers: claude-fable-5-2-high, claude-opus-5-5-high-fast, gemini-4-neon-xhigh
```

### 6. 确认完成

告知用户规则已写入，并将在新会话中生效；后续随时可重新运行 `/setup-pstack_zh` 更新配置。

### 7. 推荐生成验证技能（可选）

检查当前项目是否已有驱动真实应用以验证改动的方式（例如 `verify-*` 技能或现有验证脚手架）。如果没有，仅提议一次：“是否需要为本项目生成一个本地验证技能，让 Agent 像真实用户一样驱动应用并证明改动有效？我可以运行 `/create-verification-skill_zh` 帮你生成。”若用户同意，读取同级 [`../create-verification-skill_zh/SKILL.md`](../create-verification-skill_zh/SKILL.md) 并按 `create-verification-skill_zh` 执行；若拒绝，直接继续，不要强推。

### 8. 推荐生成形式化验证技能（可选）

检查当前项目是否已有形式化验证技能（即能对代码运行模型检查器、证明器或其他形式化验证工具的项目级技能）。如果没有，仅提议一次：“是否需要生成一个形式化验证技能，让 Agent 证明代码的关键属性在作用域内所有情形下都成立，而不只是测试覆盖到的用例？我可以运行 `/create-formal-verification-skill_zh` 帮你生成。”若用户同意，读取同级 [`../create-formal-verification-skill_zh/SKILL.md`](../create-formal-verification-skill_zh/SKILL.md) 并按 `create-formal-verification-skill_zh` 执行；若拒绝，直接结束，不要强推。
