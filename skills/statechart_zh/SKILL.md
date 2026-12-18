---
name: statechart_zh
description: "[中文] 使用 TLC 检测 TLA+ 模型或检查 Lean 4 证明，并将其绘制为 Mermaid 图表。为 TLA+ 报告最短缺陷路径，为 Lean 4 生成通俗易懂的引理依赖图、证明树、缺口、失败步骤、原生代码与自定义公理报告。用于 /statechart_zh。"
disable-model-invocation: true
---

# Statechart（状态图与证明图）

用操作者（operator）的语言，绘制 TLA+ 系统如何在各状态间转移，或绘制 Lean 4 证明的结构与推导过程。

## 运行方式

`scripts/statechart` 会通过 Node 22.18 至 22.x、Node 23.6 及以上、Bun 1.1.5 及以上，或 Deno 2.0 及以上来运行 `scripts/statechart.ts`。在原生 Windows 环境下，请使用 Node 22.18 至 22.x 或 Node 23.6 及以上运行 `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts`。第一个位置参数决定进入 TLA+ 模式还是 Lean 4 模式。两种模式下，`--out DIR` 都必须是新建目录或空目录。

### TLA+ 模型

在仓库之外的临时文件夹中工作，编写 TLA+ 规约及其配置文件，然后运行：

```sh
<skill dir>/scripts/statechart SPEC.tla [--config FILE] [--view FILE] [--out DIR]
```

首次运行 TLA+ 模式会通过 `mise` 安装 TLC 与 Java，需要网络访问权限。`--tactics` 仅适用于 `.lean` 文件，传入 `.tla` 输入时会以退出码 2 退出。

### Lean 4 证明

针对固定在 Lean `v4.34.1` 的 `.lean` 文件，或不带 `lean-toolchain` 的独立 `.lean` 文件运行：

```sh
<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]
```

- `THEOREM` 接受 `FILE.lean` 中的完整声明名或唯一的点分后缀。`unsafe` 声明与非定理定义会以退出码 2 退出。
- 将 `--out` 指向仓库之外的临时目录，避免图表产物混入工作区检出目录。若不指定 `--out`，输出会写入 `FILE.lean` 同级目录下的 `<short-theorem>-proof`。
- `--view FILE` 将通俗语言视图模块应用于 `lemmas.mmd` 和 `proof.mmd`。
- `--tactics` 在 `proof.mmd` 方框内显示原始 Lean tactic 代码行。
- `--config` 仅适用于 TLA+ 规约，传入 `.lean` 输入时会以退出码 2 退出。
- 工具链查找顺序为：先检查 `LEAN_SYSROOT`，再从包根目录检查 `PATH` 中的 `lean` 和 `lake`，最后回退到固定版本 `v4.34.1` 的 `mise` `http:lean` 安装。解析出的每个二进制文件都必须报告版本 `v4.34.1`；其他任何锁定版本或实际版本均以退出码 2 退出。
- 在 Lake 包上运行会就地调用 `lake setup-file`。`lake setup-file` 会生成被 git 忽略的 `.lake/` 目录，并在包内原本不存在时可能创建 `lake-manifest.json`。请先将 Lake 包复制到临时文件夹，避免 `.lake/` 污染你的检出目录。

## TLA+ 工作流

### 编写规约

- 将操作者认可的每一条规则写成 `INVARIANT`。一条规则可以检查界面状态、返回结果、存储值或消息。补齐规则所需的任何变量，且绝不为了满足检查而削弱规则。
- 将 `Next` 写成多个动作的析取，例如 `YouPressPlay \/ YouPressStop`；否则 TLC 会把每一步都命名为 `Next`。
- 没有任何后继步骤的状态会违反 `NoDeadlock`，即使它是合法的终态。如果已有 `INVARIANT` 或 `PROPERTY` 占用了 `NoDeadlock` 名称，则该规则名称为 `CHECK_DEADLOCK`。请向 `Next` 添加一个空操作终态动作，例如 `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`，并在 `step()` 中为其命名。

### 设计 TLA+ 图表视图

将操作者视角的状态标签、箭头标签、阶段分组、配色与标题放入 `--view FILE` 模块中。它导出的 `state(vars)` 决定图表形态：

- 返回字符串绘制扁平状态图：`export const state = (v) => (v.paid ? "Paid" : "Paying");`
- 返回数组绘制层级父子状态图：`export const state = (v) => v.main.split(".");`
- 返回对象为每个键绘制一个并发区域（parallel region）：`export const state = (v) => ({ Playback: v.playback, Volume: v.volume });`

用操作者看得见或关心的表述来标注状态（例如 `"Paying"` 或 `"Lease held, write pending"`），不要出现变量名。在 `vars` 中，TLA+ 序列是从 1 开始索引的对象，因此 `v.pc[1]` 对应 `pc[1]`；集合则表示为数组。

导出 `step(action, from, to)`，依据 TLC 动作名以及转移前后的 `vars` 为箭头命名。写出操作者看到发生的事情（例如 `"you press play"` 或 `"the connect fails"`），不要出现代码标识符或 TLA+ 动作名。当两个动作产生相同的图表转移时，给它们赋予相同的标签，使它们合并为同一条箭头。

当某个步骤需要满足前置条件时，用操作者的语言把条件附在方括号内，例如 `you press play [while the file loads]`。在并发区域图（regions chart）中，不要手写其他区域的条件括号——命令会自动附加其他区域的条件（如 `[when Offline]`），而自定义方括号会覆盖它。当某个未在标签中体现的值决定了目标状态时，在标签中点明结果，例如 `"the roster read fails"`。

视图还可以导出三个可选属性：

- `group(vars)` 返回一个阶段名称。如果同一个图表状态包含归属不同分组的模型状态，则该图表状态不着色。
- `colors` 将每个分组名映射到 `blue`、`orange`、`purple`、`yellow`、`teal`、`tan` 或 `pink`。
- `title` 设置图表标题。

让 `state()`、`group()` 和 `step()` 仅依赖于其入参。命令对每个模型状态最多调用一次 `state()` 和 `group()`，对每一步最多调用一次 `step()`，并将结果同时复用于图表和 `report.md`。

图表会省略停留在同一个状态标签内部的自环步骤。如果操作者必须看到这样的步骤，请拆分状态标签。

目标将箭头数量控制在 20 条以内。优先粗化 `state()` 标签：合并行为一致的值，舍弃操作者不需要的细节（例如返回值不改变任何状态的在途调用）。保留每一个缺陷路径上的状态以及每一个标记（mark）。绝不要把 `breaks` 状态稀释成 `mayBreak`，也不要把违背不同规则的状态合并在一起。如果图表依然过于拥挤，可对无需展示的步骤（例如全局重置或重复箭头）在 `step()` 中返回 `null`。隐藏步骤时必须遵守四条规则：

- 保持每个图表状态都能从起始状态沿箭头到达。
- 保持每个在模型中可以继续推进的图表状态至少保留一条出边箭头。
- 对同一条箭头背后的步骤，要么全部隐藏，要么全部保留，避免悄悄收窄其触发条件。
- 在交付说明中列出所有被隐藏的步骤。

### 解读 TLA+ 报告

- 当某个图表状态背后的**每一个**模型状态都违背规则时，该状态获得 `breaks` 标记；当只有**部分**模型状态违背规则时，获得 `mayBreak` 标记。图例（Legend）按标记列出违背的规则，并将多条规则合并到同一标记下，因此在交付时要明确说明哪个状态违背了哪条规则。在并发区域图中，当包含某状态的每一种区域状态组合都可能违背规则时，该状态获得标记；当某个组合可能违背规则但其所有成员状态均无标记时，该组合中的每个状态都会获得标记。
- TLC 会越过已出错的状态继续探索，因此图表会包含缺陷之后的状态，且无界模型可能永远运行下去。请保持常量规模较小，或添加 `CONSTRAINT`。
- 使用 `VIEW` 或 `SYMMETRY` 时，TLC 会将等价状态折叠为一个代表状态。箭头可能指向该代表状态而非该步骤实际抵达的状态，`report.md` 会在出现这种情况时注明。
- TLC 会对超出 `CONSTRAINT` 或 `ACTION_CONSTRAINT` 边界的状态检查规则，但不会继续探索它们，也不会对其检查死锁。图表仅在某条最短缺陷路径终止于超界状态时才绘制该状态，`report.md` 会给出该路径。即便另一条路径也能到达下一状态，TLC 仍会对被 `ACTION_CONSTRAINT` 排除的步骤之后的状态检查规则；图表仅在最短缺陷路径以该排除步骤结尾时才绘制它。
- 命令以单工作线程按原配置文件运行 TLC。当某条规则被违背时，它会移除该规则并重跑 TLC，直至不再有规则被违背。首次发现违背之后的重跑会在达到 100,000 个不同状态时停止。如果某次重跑触发了上限或因错误中止，`report.md` 会在 `"Rules not checked"` 下汇总被跳过的规则，且图表不会对其做标记——这些规则可能成立，也可能被违背。请从配置中移除已知违背的规则或缩小模型以继续检查它们。由于上限包装模块会改变 TLC 的变量顺序，针对 `PROPERTY` 的重跑可能会返回不同的反例。
- `tlc.out` 保存按原配置运行 TLC 的输出。当图表省略了某条被违背规则的缺陷路径时，`tlc-RULE.out` 保存发现该缺陷那次运行的输出。当 Java 使用 `-XX:+UseParallelGC` 运行且 TLC 重复输出其第一条警告时，`tlc.out` 只会记录一次该警告，因为 TLC 在 `-tool` 输出中省略了重复项。

## Lean 4 工作流

单次运行会对 `FILE.lean` 执行一次类型检查与展开（elaboration），并在 `--out` 中写入最多四个文件：

- `lemmas.mmd` 绘制定理依赖关系 `flowchart TD`，上限为 60 个节点。每个引理节点以按词或子句边界截断的文档注释摘要开头，下方附其简短名称，图例注明 `Arrows mean uses`。实线边仅跨越编译器辅助定义；带 `via def` 的虚线边跨越用户定义、opaque 或归纳类型；粗线边追踪最短的未证明路径。
- `proof.mmd` 在定理包含 tactic 步骤时绘制证明树 `flowchart TD`，上限为 40 个块。节点方框省略类型和绑定器前导，并剥离嵌套分支中重复的父前缀（如 `mp.`）。它将标准 Lean 分支标签 `mp`、`mpr`、`inl`、`inr`、`zero`、`succ`、`nil`、`cons`、`true` 和 `false` 翻译为通俗英文表述。在不带 `--tactics` 时，方框不显示原始 tactic 脚本，而是展示论断、新增局部假设、调用的引理以及结论状态：`Proven`、`Unproven gap (sorry)`、`Failing step`、`Open goal` 或 `Depends on unproven gap`。
- `report.md` 列出审计结论、最短未证明路径、完整公理清单、每个块未经截断的假设/目标/tactic 脚本、引理陈述，以及限定在目标定理范围内的 Lean 诊断信息。
- `facts.json` 存储由 `scripts/lean/Extract.lean` 生成的 `format: 1` JSON。

### 编写 Lean 4 视图

在 `--view FILE` 模块中提供通俗易懂的标题、论断摘要、分组名称和分支说明：

- `title` 为字符串或 `{ lemmas?: string, proof?: string }`。
- `lemma(info)` 返回通俗说明字符串、`{ label, group?, hide? }`、返回 `null` 以隐藏干净的辅助引理，或返回 `undefined`。
- `group(info)` 返回通俗的子图标题以替代原始模块名，或返回 `null` / `undefined`。
- `branch(info)` 为证明树节点返回通俗说明字符串或 `{ label, detail? }`。`info` 携带稳定的 `id` 值（如 `"root"` 和 `"root.0"`），以及 `goal`、`newHyps`、`tactics`、`lemmas`、`status`、`caseTag`、`rawCaseTag`、`depth`、`isRoot`、`isLeaf` 和 `times`。当 `times > 1` 折叠了具有不同目标的分支时，`info.goal` 为 `""` 且 `info.newHyps` 为空。
- `caseLabel(tag, info)` 为分支拆分边返回通俗标签，或返回 `undefined`。

编译器强制执行三条可靠性（soundness）规则：

- 视图绝不能隐藏目标定理、任何包含 `sorry` 或失败步骤的节点、任何自定义公理、任何原生计算节点，或任何依赖于未证明缺口或公理的引理。若视图试图隐藏其中之一，命令将以退出码 2 退出。
- 视图绝不能更改信任类别，或将未证明的分支染绿。状态样式类、红/琥珀色节点形状、粗边以及信任徽章始终来自 Lean 提取的事实。
- 当视图隐藏一个干净的辅助引理时，编译器会自动桥接跨过它的传递依赖边，保留全部公理以确保 `checkAxioms` 依然与 `Lean.collectAxioms` 一致，并在图表图例和 `report.md` 中记录隐藏数量。

### 退出码与信任边界

- 退出码 `0`：表示证明已闭合，且至多使用了 `propext`、`Classical.choice` 和 `Quot.sound`。
- 退出码 `1`：表示存在审计发现：`sorry`、目标定理中的失败步骤、未闭合目标（open goal）、未经检验的原生代码（如 `native_decide` 或 `Lean.ofReduceBool`），或自定义公理。
- 退出码 `2`：表示参数无效、损坏的 `--view` 导出或可靠性违规、不受支持的 Lean 版本锁定、带 `module` 文件头的文件、缺失或存在歧义的定理名，或 `checkAxioms` / `checkTree` 不变量失败。
- 退出码 `130` 或 `143`：表示 `SIGINT` 或 `SIGTERM` 中止了运行，终止了工作进程组，且未写入任何输出。

Tactic 提取会直接展开（elaborate）包代码，因此 Lean 图表用于解释证明结构，不能替代独立的构建流程或公理校验门禁。

## 展示图表

对于 TLA+，以 `mermaid` 代码块展示 `chart.mmd`；对于 Lean 4，优先展示 `lemmas.mmd`，并将 `proof.mmd` 作为可选的下钻视图。

对于 TLA+，图表预算为按原配置运行 TLC 计数的 500 个状态。超过 500 个状态时，命令只绘制缺陷路径；若没有规则被违背，则不生成 `chart.mmd`。此时它仍会检查全部规则，并在 `report.md` 中给出状态总数和每条缺陷路径。如需绘制完整状态图，请缩小模型规模。

当操作者要求输出图片，或图表过大不便于纯文本阅读时，按 [`references/render.md`](references/render.md) 使用 Pele 渲染图表。除非操作者明确要求，不要改用其他渲染器。

## 交付

向操作者提供每一张图表、其 Mermaid 源码，以及可在新的 `--out` 目录重新生成这些文件的命令。

- 对于 TLA+：为每个缺陷附上一行说明，包含规则名、操作者对该规则的一句话描述，以及来自 `report.md` 的带编号步骤路径。说明模型省略了哪些内容，以及 `--view` 隐藏了哪些步骤。
- 对于 Lean 4：先给出通俗易懂的引理依赖图 `lemmas.mmd`，再附上 `proof.mmd` 作为可选下钻视图。列出每条未证明路径与来自 `report.md` 的退出判定，并注明 `--view` 隐藏了哪些辅助引理。

当 TLA+ 模型描述的是真实代码时，务必将每条缺陷路径在真实代码上以测试或实时复现的形式逐步回放（一个动作对应一步）。如果缺陷在真实代码中并不发生，在你证明并非如此之前，一律先视为模型写错了。
