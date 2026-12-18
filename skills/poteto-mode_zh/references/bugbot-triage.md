# Bugbot 分诊指南（Bugbot triage）

当 Babysit Playbook（[`../playbooks/babysit.md`](../playbooks/babysit.md)）需要处理 Bugbot 或自动化代码审查评论时，使用本参考文档。目标不是默认无视 Bugbot，而是杜绝把每条评论都当成必须改代码的硬性任务。

## 判定量表（Decision rubric）

动手之前先对每条 Bugbot 讨论串分类：

- `fix`：评论指出了站得住脚的正确性、安全、隐私、数据丢失、认证鉴权、计费、数据迁移、幂等性、竞态或线上行为问题。在最底层归属 PR 中修复，然后回复提交 SHA 并关闭（resolve）该讨论串。
- `dismiss`：评论命中了已归档的低风险噪声模式，且当前代码/上下文能证明该顾虑无需改动代码。回复简短理由并关闭该讨论串。
- `ask`：评论属于全新场景、高严重级别、涉及安全/隐私/数据，或含义模糊。直接询问用户，不要猜测。

拿不准时就问。误判跳过一条低噪声代码质量评论成本很低，漏掉一个真实数据或安全漏洞则代价极高。

## 沉淀模式格式（Learned pattern format）

新增后续模式时统一按此结构记录：

```markdown
### <简短模式名>

- 置信度（Confidence）：candidate | recurring | strong
- 何时跳过（Skip when）：<必须同时满足的条件>
- 何时不可跳过（Do not skip when）：<风险红线>
- 示例信号（Example signal）：<识别该模式的措辞或代码特征>
- 来源（Source）：<PR/评论 URL 或简短历史备注>
```

有一两个实例时标为 `candidate`；经多次真实驳回验证后升为 `recurring`；只有模式边界清晰、反复验证且低风险时才标为 `strong`。

## 反复出现的跳过候选模式（Recurring skip candidates）

### 刻意为之的 UI 或设计系统视觉改动

- Confidence：candidate
- Skip when：PR 描述、截图、设计评审或相邻代码已明确表明该视觉改动是有意为之，而 Bugbot 评论只是在复述某项共享视觉默认值发生了变化。
- Do not skip when：评论指向了无障碍性、焦点可见性、键盘导航、色彩对比度，或 PR 并未打算改动的组件 API 契约。
- Example signal：关于焦点轮廓、按钮尺寸、间距或共享组件视觉默认值的评论，而作者回复“intentional”或“intended”。

### Bugbot 看不到的上层 PR 栈或栈内局部引用

- Confidence：candidate
- Skip when：Bugbot 将某个导出、组件、辅助函数或文件标为未使用，但当前代码托管平台的 PR 列表与 diff、上层栈 diff 或 PR 上下文证实后续 PR 已在使用它。
- Do not skip when：当前 PR 不在 PR 栈中、该符号属于公开 API，或所谓上层栈引用无法得到核实。
- Example signal：类似“Exported component is never used”，人类作者回复“used upstack”。

### 并行实现过渡期的临时重复代码

- Confidence：candidate
- Skip when：PR 有意复制少量代码，以便在旧路径被删除、替换或验证完毕之前让新旧路径并行存在。
- Do not skip when：重复代码涉及安全、计费、数据访问、API 行为，或抽成长期共享抽象显然能降低风险。
- Example signal：类似“Significant duplication”或“duplicated validation logic”，作者解释旧路径即将删除或重复逻辑刻意限定在局部。

### 现有框架或组件不变量已覆盖该告警

- Confidence：candidate
- Skip when：当前 diff 或相邻代码中可见的共享组件、框架契约、类型不变量或单一事实源已经保证该顾虑不会发生。
- Do not skip when：该不变量只是口头假设而未强制约束、依赖时序，或跨越了值可能分叉的异步/状态边界。
- Example signal：质疑内层 popover 缺少 max-height，而共享 popover 已强制视口边界；或质疑可空值，但本地校验值与传入值来自同一事实源。

### 作者明示的后续事项或延后清理

- Confidence：candidate
- Skip when：PR 作者明确说明该问题属于已知后续任务，当前 PR 并未使行为恶化，且评论不涉及高风险领域。
- Do not skip when：代理在没有作者表态的情况下擅自行动、问题属于中高严重级产品行为，或延后处理会合入新的回归。
- Example signal：类似“I'll worry about that later”或“we'll delete this eventually”。

### 自行撤回或显式误报的规则评论

- Confidence：recurring
- Skip when：评论正文或后续 Bugbot 回复明确写着该发现已撤回、已合规或属误报，且代理能在本地核实相关规则。
- Do not skip when：唯一依据只是人类在高风险问题上毫无解释地写了一句“false positive”。
- Example signal：某条文件命名规则评论的正文里自己就写着该文件已经合规。

## 默认询问类别（Ask by default）

即便过往 PR 曾驳回过类似评论，以下类别也绝不自动跳过：

- 安全、隐私、认证鉴权、计费、数据留存、训练数据与权限边界相关发现。
- 高严重级别（High-severity）发现。
- 数据迁移、Schema、幂等性、并发与跨系统行为相关发现。
- 建议改动很小且能在不改变产品意图的前提下明显降低风险的评论。

历史数据显示人类有时会驳回安全/数据流评论。应把那些视为作者本人的个案裁量，而不能上升为团队级跳过规则。

## 近期 Babysit 沉淀的候选经验（Candidate learnings from recent babysits）

在 Babysit 期间或结束后，若发现对团队有价值但尚未完全成熟的模式，可追加到此处。经多个 PR 印证后，优先将其晋升至上方章节。

### 手工重实现浏览器原生行为

- Confidence：candidate
- Skip when：几乎从不跳过。当 diff 用手工方案替代浏览器原生行为时（原生 sticky → JS 定位克隆体、原生滚动目标 → 转发 wheel/touch 事件、绘制顺序遮挡 → mask/clip-path），Bugbot 针对这类代码提出的逻辑 Bug 发现一贯高度准确。
- Do not skip when：发现涉及这类代码中的事件转发缺口（wheel `deltaMode`、触控平移、边缘滚动链、点击容差 tap slop）、mask/clip 命中测试偏差，或 Observer 与 React 状态间的时序竞态。默认按 `fix` 处理。
- 示例信号（Example signal）：例如“masks do not affect hit-testing”、“overlay blocks wheel scroll”、“ignores deltaMode”、“runs in the IntersectionObserver callback before React applies state”。
- Source：一次 sticky-occlusion PR：6 轮 Bugbot 扫描、约 18 条发现，全部修复而非驳回。

### 契约测试漂移声明可低成本验证——先跑测试

- Confidence：candidate
- Skip when：永远不要跳过验证本身，跑一次只要一条命令。当 PR 包含用于锚定协议或文档措辞的契约测试（对 `SKILL.md` 做正则校验、文档措辞快照），且 Bugbot 声称“测试不再匹配文档”（或反之）时，先在 PR 顶端提交上运行该测试再做分类。跑红即实证确认该声明；跑绿即构成驳回回复的具体反证。
- Do not skip when：不适用——这是一条验证捷径，而非驳回模式。注意“多轮复查倾向驳回”的启发式在此会误判：锚定文字的测试恰恰是因为前几轮修复改动了文档措辞才发生漂移。
- Example signal：“Contract test omits the pre-fix wait”，出现在前几轮修复提交刚改写了被锚定段落的 PR 上；在 PR 顶端运行测试，恰好挂在所指断言处。
- Source：一次文档锚定测试 PR，共 8 轮 Bugbot 扫描；尽管此前每轮都已修复关闭，第 7 轮的新发现依然属实。

### 已被同一 PR 后续提交修复的过时安全审查发现

- Confidence：candidate
- Skip when：自动化安全审查（或同类工具）声称缺少鉴权/校验调用，但当前 PR 顶端提交已经清晰包含该精确门禁（且附带测试），通常是在审查触发之后追加的加固提交所补。
- Do not skip when：所引用的辅助函数对讨论中的主体其实是空操作、检查执行在它所保护的副作用之后，或缺少针对所指主体的测试覆盖。
- Example signal：报出 HIGH 级别的“missing authorization check”，而顶端提交已在副作用之前调用了该精确守卫。
- Source：一次 Webhook 端点 PR，其加固提交晚于安全审查的运行时间。

### 放宽刻意收窄的错误条件会掩盖真实错误

- Confidence：candidate
- Skip when：发现要求把一个窄错误条件（特定 `errno`、错误码或状态类）放宽成兜底捕获，而该收窄本身编码着真实语义区分。典型形态是仅在 `ENOENT` 时触发的依赖回退：“二进制未安装”与“命令执行了但失败”是两种截然不同的情况。只要非零退出就重试，会把正常业务失败（找不到目标、认证过期、网络故障）拿到回退工具上再跑一遍，进而上报回退工具的报错，把真正根因掩盖掉。
- Do not skip when：窄条件漏掉了同一大类的情形（例如另一个表示“二进制不可用”的 `errno` 如 `EACCES`，或另一类传输层故障）、未处理路径会丢数据或留下半截状态，或重试本身幂等且原始错误仍会被完整暴露。
- Example signal：“only retries when X fails with ENOENT … never tries the fallback even when a working Y exists”，而所指代码的回退本来就是为缺失依赖准备的，而非为失败命令兜底。
- Source：一次 CLI 更名 PR，其回退逻辑针对的是缺失二进制文件，而非命令执行失败。
