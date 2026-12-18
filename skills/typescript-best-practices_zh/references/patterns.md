# TypeScript 模式示例

本文档为 `SKILL.md` 中每条规则提供代码示例。底层原则与语言无关，详见 **`principle-type-system-discipline_zh`**（[`../../principle-type-system-discipline_zh/SKILL.md`](../../principle-type-system-discipline_zh/SKILL.md)）与 **`principle-boundary-discipline_zh`**（[`../../principle-boundary-discipline_zh/SKILL.md`](../../principle-boundary-discipline_zh/SKILL.md)）原则技能。

## 品牌类型（Branded types）

给基础类型打上品牌标签，避免互相混用。在边界校验一次，下游代码直接信任该类型。

```ts
type AgentId = string & { readonly __brand: "AgentId" };

function isAgentId(input: string): input is AgentId {
  return isUUID(input);
}

function parseAgentId(input: string): AgentId {
  if (!isAgentId(input)) throw new Error(`Invalid agent id: ${input}`);
  return input;
}

function focusAgent(id: AgentId): void {
  /* input is trusted */
}
```

严格采用 `readonly __brand: 'X'` 这一写法，不要另起炉灶发明新约定。

## 判别联合（Discriminated unions）

用字面量判别字段为各个变体建模。每个变体共享同一个字段名且取值唯一，从根源上杜绝非法组合被构造出来。

```ts
// Don't. Boolean + optionals lets contradictory states exist.
type DiffState = { loading: boolean; diff?: GitDiff; error?: string };

// Do. Only valid states exist.
type DiffState =
  | { kind: "loading" }
  | { kind: "ready"; diff: GitDiff }
  | { kind: "error"; error: string };
```

选定一个判别字段名（`kind`、`type` 或 `tag`）并在项目内一以贯之。

## 构造式建模（Constructive modeling）

用本身全部合法的构件拼出类型，而不是先给一个宽松类型再靠运行时检查去拦截。

用可变元组表示非空数组：

```ts
type NonEmpty<T> = [T, ...T[]];

// Don't: T[] plus a length check every caller must repeat
function pickWinner(entries: string[]): string {
  if (entries.length === 0) throw new Error("no entries");
  return entries[Math.floor(Math.random() * entries.length)];
}

// Do: an empty value of the type can't exist
function pickWinner(entries: NonEmpty<string>): string {
  return entries[Math.floor(Math.random() * entries.length)];
}
```

当拿到普通 `T[]` 时，用类型守卫收窄一次，此后这一事实就会随类型一路传递：

```ts
const isNonEmpty = <T>(arr: T[]): arr is NonEmpty<T> => arr.length > 0;
```

用成对元组表示偶数长度：

```ts
type Pairs<T> = [T, T][];
```

用起始时间加持续时长表示时间范围：

```ts
// Don't: a comment holds the invariant
type TimeRange = { start: Date; end: Date }; // start <= end

// Do: a negative range can't be written; derive end when needed
type TimeRange = { start: Date; durationMs: number };
```

保持 `durationMs` 为普通 `number` 即可。只有当裸数字可能被误传到需要时长的位置时，才按“品牌类型”规则为其打品牌，不要条件反射地全打品牌。选择能让非法状态无法构造的底层表示，再在其上暴露你需要的读取方式（如 `pairs.flat()`、`rangeEnd()` 辅助函数）。

## 最简全函数类型（Simplest total type）

不要把所有类型都盲目收紧。只要某个操作对 `T[]` 是全函数，就保留 `T[]`：

```ts
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0); // [] is 0, fine
```

只有当宽松类型逼得调用处不得不撒谎时，才收紧类型。典型信号包括 `!`、`arr[0] as T` 以及“理论上绝不应该发生”的 throw：

```ts
// Don't: partiality smuggled past the compiler
function newestSession(sessions: Session[]): Session {
  return sessions.at(0)!;
}

// Do: strengthen the input; the assertion disappears
function newestSession(sessions: NonEmpty<Session>): Session {
  return sessions[0];
}
```

另一种全函数签名方式是放宽返回值类型为 `Session | undefined`。

## 用 `unknown` 替代 `any`

外部数据永远是 `unknown`，使用前先收窄。

```ts
// Don't
function handle(input: any) {
  return input.foo.bar;
}

// Do
function handle(input: unknown) {
  if (typeof input === "object" && input !== null && "foo" in input) {
    // narrowed; compiler verifies access
  }
}
```

外部来源包括：RPC 载荷、`JSON.parse`、`postMessage`、IPC、文件内容、环境变量和数据库查询结果。

## 优先 Schema 而非手写守卫

为外部数据手写逐属性类型守卫之前，先查看仓库是否已有运行时 Schema 库和现成 Schema。让单一 Schema 负责校验并由它推导出 TypeScript 类型，不要同时维护一份 Schema、一份重复的 interface 和一个容易漂移脱节的手写守卫。

```ts
import { z } from "zod";

const UserSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(["admin", "member"]),
});

type User = z.infer<typeof UserSchema>;

function parseUser(input: unknown): User {
  return UserSchema.parse(input);
}
```

当解析失败属于预期分支时，使用 `safeParse`。如果仓库用的是其他 Schema 库，就使用对应的类型推导辅助工具。不要仅仅为了一个守卫而引入新的 Schema 依赖；本规则优先复用代码库已经信任的 Schema 体系。

## 禁止 `as` 断言

每一次 `as` 都是潜在的运行时崩溃。只有在类型系统已经核实断言的前提下才做转换。

```ts
import { z } from "zod";

// Don't
const user = data as User;

// Don't
function isUser(data: unknown): data is User {
  return typeof data === "object" && data !== null && "id" in data;
}

// Do
const userSchema = z.object({ id: z.string(), name: z.string() });
type User = z.infer<typeof userSchema>;

function parseUser(data: unknown): User {
  return userSchema.parse(data);
}
```

当类型先行定义时，把校验器标注为它所证明的类型。这样一旦校验器证明的字段少于类型声明，编译器就会直接报错。把下方对象中的 `name` 删掉，赋值就会编译失败。

```ts
type User = { id: string; name: string };

const userSchema: z.ZodType<User> = z.object({ id: z.string(), name: z.string() });
```

从旧代码中重构掉 `as` 时，先查明 TypeScript 无法自动推导的原因：

- 缺少判别字段：补上判别字段，改为判别联合。
- 源类型过宽（例如 `Record<string, unknown>`）：先收窄它。
- 未类型化的边界：用拥有该形状的 Schema 解析；仅在尚不存在 Schema 时新建一个。
- 确实无法直接表达：改用品牌类型或 `satisfies`。

## 收窄优先级（Narrowing hierarchy）

从最优到万不得已：

1. **判别联合 `switch` / `if`。** 编译器自动收窄。
2. **`in` 运算符。** `"key" in obj` 会收窄到包含该键的变体。
3. **`typeof` / `instanceof`。** 用于基础类型与类实例。
4. **用户自定义类型守卫。** 当以上手段都不够用时使用。
5. **`as` 断言。** 仅在校验完成后使用。

```ts
function area(s: Shape): number {
  if ("radius" in s) return Math.PI * s.radius ** 2; // narrowed to circle
  return s.width * s.height; // narrowed to rect
}
```

## 类型守卫（Type guards）

守卫必须真正校验所声称的条件。撒谎的守卫比 `as` 更恶劣。

```ts
function isCircle(s: Shape): s is Shape & { kind: "circle" } {
  return s.kind === "circle";
}
```

尽可能优先使用判别字段收窄。

## 穷尽性检查（Exhaustiveness）

在 `default` 分支中，将判别值赋给一个 `never` 类型的局部变量。

```ts
// Value-returning switch
function area(s: Shape): number {
  switch (s.kind) {
    case "circle":
      return Math.PI * s.radius ** 2;
    case "rect":
      return s.width * s.height;
    default: {
      const _exhaustive: never = s;
      return _exhaustive;
    }
  }
}

// Void switch
function handle(s: Shape): void {
  switch (s.kind) {
    case "circle":
      drawCircle(s);
      break;
    case "rect":
      drawRect(s);
      break;
    default: {
      const _exhaustive: never = s;
      void _exhaustive;
    }
  }
}
```

有返回值的 `switch` 用 `return` 风格，语句型 `switch` 用 `void` 风格。

## 用 `satisfies` 替代 `as`

`satisfies` 会在不拓宽字面量类型的前提下完成校验。

```ts
// Don't. Widens, loses literal types.
const config = { theme: "dark", cols: 3 } as Config;

// Do. Validates AND preserves literal types.
const config = { theme: "dark", cols: 3 } satisfies Config;
// config.theme is "dark" (literal), not string
```

## 边界校验（Boundary validation）

在数据跨入系统的边界处校验一次，内部一律信任类型。参见 **`principle-boundary-discipline_zh`** 原则技能（[`../../principle-boundary-discipline_zh/SKILL.md`](../../principle-boundary-discipline_zh/SKILL.md)）。

- **线协议格式**（proto、JSON-RPC）：使用 `ignoreUnknownFields` 解析，确保前向兼容的变更不会破坏旧客户端。
- **持久化 JSON：** 使用带版本号的数据块，并在解析外层加 `try/catch`。
- **不要在深层调用链中反复校验。**

## 从 Schema 推导类型

当 `.proto`、OpenAPI 规范、GraphQL Schema 或数据库迁移已经定义了数据结构时，直接从生成的类型推导，不要重复手写。

```ts
// Don't. Duplicate shape, drifts when the schema changes.
type CheckSummary = {
  totalCount: number;
  checks: { name: string; status: string }[];
};
function renderChecks(s: CheckSummary) {
  /* ... */
}

// Do. Derive from the generated schema type.
import type { ChecksMessage } from "<generated module>";
function renderChecks(s: Pick<ChecksMessage, "totalCount" | "checks">) {
  /* ... */
}
```

在编写新 interface 之前，先考虑 `Pick`、`Omit`、`Parameters`、`ReturnType`、`Awaited` 和 `typeof`。

## 对象参数（Object args）

```ts
// Don't. Swap two args, still compiles.
openFile(uri, {
  startLineNumber: 10,
  startColumn: 1,
  endLineNumber: 10,
  endColumn: 1,
});

// Do. Order-independent, self-documenting.
openFile({
  uri,
  selection: {
    startLineNumber: 10,
    startColumn: 1,
    endLineNumber: 10,
    endColumn: 1,
  },
});
```

热路径跳过此规则：逐帧渲染、词法分析器（tokenizers）、解析器（parsers），以及任何在紧密循环中对象分配开销敏感的场景。
