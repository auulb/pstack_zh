### 编写或修改技能（Authoring or modifying a skill）

**你负责掌控技能的语调与表达。**

1. 使用 **create-skill** 技能（Cursor 内置的 `SKILL.md` 编写技能）。
2. 校验技能完整性：frontmatter 包含 `name` 与 `description`，所有引用文件存在，跨技能链接均可解析。
3. 若属结构化行为则补充测试用例；若偏主观判断则跳过。
4. 执行 **Opening a PR**（[`opening-a-pr.md`](opening-a-pr.md)）。

拿不准就删。只保留真正会改变决策的文字。直接下达动作，省去说理；只有不解释就会令人困惑的规则才说明原因。语气与作用范围相称。遵循 **`principle-encode-lessons-in-structure_zh`** 原则技能（`../../principle-encode-lessons-in-structure_zh/SKILL.md`），指向结构化事实源（类型定义、README、配置文件）。通过路径委派给其他技能，不要重复复述。如果你反复遇到某条工作流但尚未沉淀成文档 → 提议新建一个技能。

**回复要求：** 技能摘要、关键设计决策、校验说明。
