# Microship Schematic Notation

MSN 0.1.0 · Public beta · Aligned with MSP 0.1.1

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.

<style>
  .msd-chapter p > .msd-svg:only-child {
    display: block;
    width: fit-content;
    margin-inline: auto;
  }
</style>

## 1. What is MSN?

**Microship Schematic Notation (MSN)** is the declarative plain-text language for authoring [Microship Protocol (MSP)](https://microships.org/protocol/) schematics and rendering them into deterministic, theme-aware SVG diagrams.

An MSN document describes three explicit structures:

1. **Spatial grids** (`grid`) that partition an mship into nested two-dimensional areas such as **IN**, **CORE**, and **OUT**.
2. **Typed leaf components** (`i`, `c`, `a`, `ct`, `f`, `b`) placed at explicit cell coordinates with optional multi-cell spans.
3. **Behavioral relations** — MSP 0.1.1 **flow traces** (`->`, `--`, `..>`, `..`) and **controller wrappers** (`wraps:`).

$$
\text{MSN source} + \text{Palette}
\xrightarrow{\text{Parse / Validate}}
\text{AST}
\xrightarrow{\text{Layout}}
\text{Schematic}
\xrightarrow{\text{Render}}
\text{SVG} \;\mid\; \text{Diagnostic}
$$

The reference engine (`msn-engine`) is implemented once in Go and compiles to both a native Go library and a paired WebAssembly module (`msn.wasm`), ensuring byte-for-byte parity between terminal tooling (`msu`), embedded microfrontends (`msn-studio`), and hosted Studio Live (`studio.microships.org/live/`).

### A minimal schematic

Every valid MSN file declares a single root `grid` with a positive `shape: [cols, rows]`, places leaf components inside it with `at: [x, y]`, and optionally connects leaves with flow traces:

```text
grid hello {
  label: "Minimal mship"
  shape: [2, 1]
  i entry { at: [0, 0] label: "I" }
  c flow { at: [1, 0] label: "fl" }
  entry -> flow
}
```

![Minimal two-cell MSN schematic connecting entry interface I to flow fl with a synchronous directed trace.](assets/minimal.svg)

---

## 2. Lexical structure

MSN uses Go-style lexical tokens (`text/scanner`):

| Token class | Syntax | Notes |
| --- | --- | --- |
| **Identifier** | `[A-Za-z_][A-Za-z0-9_]*` | Used for kinds, component names, property keys, and trace/wrapper targets. |
| **Integer** | Optional `-` followed by decimal digits | Parsed as signed 32-bit integers (`int32`); used inside `[x, y]` pairs. |
| **String** | Double-quoted Go string `"..."` | Unquoted with Go string escapes (`\n`, `\"`, `\\`, UTF-8 runes). Used for `label`. |
| **Comments** | `// line comment` and `/* block comment */` | Skipped anywhere between tokens. |
| **Punctuation** | `{` `}` `:` `[` `]` `,` | Whitespace and newlines are insignificant separators. |
| **Trace operators** | `->` `--` `..>` `..` | Characters inside an operator must be adjacent (no spaces inside `- >` or `. .`). |

All component names (`grid` and leaf nodes alike) share one **schematic-wide namespace**: every declared name in a document must be unique, regardless of nesting depth.

---

## 3. Component kinds

MSN defines one container kind (`grid`) and six leaf component kinds matching the MSP 0.1.1 component toolkit:

| Kind | Role | SVG glyph | Default label | Allowed properties |
| --- | --- | --- | --- | --- |
| `grid` | Spatial container (area or nested group) | Rounded rectangle with header & cell dividers | Component name | `label`, `shape`, `at` *(non-root)*, `span` *(non-root)* |
| `i` | Interface / port (entry $I$, outro $O$, client $S$, event $E$) | Circle | `"i"` | `label`, `at`, `span` |
| `c` | Concrete implementation (`fl`, `cr`, concrete service) | Square | `"c"` | `label`, `at`, `span` |
| `a` | Adapter (HTTP handler `h`, SQL adapter `a`, broker adapter `R`) | Triangle | `"a"` | `label`, `at`, `span` |
| `ct` | Controller (timeout `T`, rate limiter `L`, circuit breaker) | Diamond | `"ct"` | `label`, `at`, `span`, `wraps` |
| `f` | Factory (constructs concrete OUT implementations) | Square | `"f"` | `label`, `at`, `span` |
| `b` | Builder (assembles multi-step dependencies) | Square | `"b"` | `label`, `at`, `span` |

```text
grid toolkit {
  label: "Component kinds"
  shape: [3, 2]
  i port { at: [0, 0] label: "i" }
  c impl { at: [1, 0] label: "c" }
  a adapter { at: [2, 0] label: "a" }
  ct ctrl { at: [0, 1] label: "ct" }
  f factory { at: [1, 1] label: "f" }
  b builder { at: [2, 1] label: "b" }
}
```

![All six MSN leaf component kinds rendered on a 3 by 2 grid: circle i, square c, triangle a, diamond ct, square f, and square b.](assets/nodes.svg)

### Label rules

- **Grid labels** are arbitrary UTF-8 strings (defaults to the grid's identifier when `label:` is omitted). The grid expands horizontally if needed so its header text never clips.
- **Leaf labels** may contain **at most 2 Unicode runes** (e.g. `"I"`, `"h"`, `"fl"`, `"cr"`, `"ct"`). Longer labels are rejected during validation to guarantee legibility inside the $32 \times 32$ glyph frame.

---

## 4. Grid geometry and nesting

Every `grid` divides its interior into $W$ columns and $H$ rows declared by `shape: [W, H]` with $W \ge 1$ and $H \ge 1$.

- The **root grid** must not declare `at` or `span`.
- Every **child** (whether a leaf or a nested `grid`) must declare `at: [x, y]` in zero-based `(column, row)` coordinates, where `[0, 0]` is the top-left cell.
- `span: [w, h]` is optional and defaults to `[1, 1]`.

### Bounds and non-overlap invariants

For a parent grid with shape $(W, H)$, every child placed at $(x, y)$ with span $(w, h)$ must satisfy:

$$
0 \le x < x + w \le W,
\qquad
0 \le y < y + h \le H,
\qquad
w \ge 1,\; h \ge 1.
$$

For any two distinct siblings $u$ and $v$ in the same parent grid, their cell rectangles must be strictly disjoint:

$$
(x_u + w_u \le x_v) \;\lor\; (x_v + w_v \le x_u) \;\lor\;
(y_u + h_u \le y_v) \;\lor\; (y_v + h_v \le y_u).
$$

```text
grid layoutDemo {
  label: "Nested grids & span"
  shape: [3, 2]
  grid input {
    label: "IN" at: [0, 0] shape: [1, 1]
    i api { at: [0, 0] label: "I" }
  }
  grid core {
    label: "CORE" at: [1, 0] span: [2, 1] shape: [2, 1]
    c flow { at: [0, 0] label: "fl" }
    c rules { at: [1, 0] label: "cr" }
  }
  grid output {
    label: "OUT" at: [0, 1] span: [3, 1] shape: [2, 1]
    i store { at: [0, 0] label: "O" }
    a sql { at: [1, 0] label: "a" }
  }
}
```

![Nested IN, CORE, and OUT grids using at and span allocations inside a 3 by 2 root grid.](assets/nesting.svg)

<details>
<summary>Engine sizing constants (`msn-engine` v0.1.0)</summary>

Layout runs bottom-up (`measure`) then top-down (`place`) with fixed deterministic geometry:

| Constant | Value (SVG units) | Role |
| --- | --- | --- |
| Leaf glyph box | $32 \times 32$ ($r = 16$) | Uniform bounding box for all leaf shapes before stroke |
| Minimum cell size | $82 \times 72$ | Guaranteed spacing for labels, wrappers, and orthogonal routing lanes |
| Cell inset | $6$ | Padding between grid divider lines and child frame |
| Grid padding / header | $14$ / $34$ | Inner margin around cells and header strip for grid label |
| Canvas padding | $16$ | Outer margin around the root grid |
| Maximum SVG extent | $2^{24}$ | Guards float32 SVG renderers against extreme coordinate overflow |

</details>

---

## 5. Flow traces (MSP 0.1.1)

Inside any `grid { ... }` block, flow traces connect leaf components across the entire schematic (including across sibling or nested grids). Leaf blocks cannot contain traces.

| Operator | Timing | Initiation | Visual encoding |
| --- | --- | --- | --- |
| `u -> v` | Synchronous | One initiator ($u \to v$, return implied) | Solid stroke + arrowhead at $v$ |
| `u -- v` | Synchronous | Either endpoint can initiate | Solid stroke, headless |
| `u ..> v` | Asynchronous | One initiator ($u \to v$ handoff) | Dotted stroke + arrowhead at $v$ |
| `u .. v` | Asynchronous | Either endpoint can initiate | Dotted stroke, headless |

### Chaining and validation

Traces may be chained on a single statement: `a -> b -> c` is equivalent to declaring `a -> b` and `b -> c`, and operators may be mixed in one chain (for example `caller -> flow -- peer`).

```text
grid flowTraces {
  label: "MSP 0.1.1 flow traces"
  shape: [3, 2]
  i caller { at: [0, 0] label: "I" }
  c flow { at: [1, 0] label: "fl" }
  i peer { at: [2, 0] label: "P" }
  i events { at: [0, 1] label: "E" }
  a broker { at: [1, 1] label: "R" }
  i stream { at: [2, 1] label: "S" }

  caller -> flow -- peer
  flow ..> events ..> broker
  broker .. stream
}
```

![All four MSP 0.1.1 flow trace operators: solid directed, solid headless, dotted directed, and dotted headless.](assets/traces.svg)

All trace declarations are checked against four rules:

1. **Leaf endpoints only:** both source and target must resolve to declared leaf components (connecting a `grid` fails validation).
2. **No self-loops:** `u -> u` is rejected.
3. **No duplicates:** repeating the same `(from, to, operator)` fails validation. For headless traces (`--`, `..`), `u -- v` and `v -- u` are treated as identical duplicates.
4. **Obstacle-avoiding routing:** traces exit and enter node outlines orthogonally with rounded corners, route around intervening nodes, and separate opposing directed traces (`u -> v` and `v -> u`) into parallel lanes so neither overwrites the other.

---

## 6. Controller wrappers (`wraps`)

Controller nodes (`ct`) represent cross-cutting policies such as timeouts, rate limiters, retries, or circuit breakers. A `ct` node binds to its target leaf via `wraps: <target>`.

- Only `ct` nodes may declare `wraps`.
- The target must be a declared **leaf** component (never a `grid`).
- Wrapper chains must be **acyclic**: $T[L[c]]$ is valid (`timeout` wraps `limiter`, `limiter` wraps `store`), whereas `a wraps b` with `b wraps a` (or `a wraps a`) fails validation with a cycle diagnostic.
- Wrapper edges render in the palette's **accent** color so control wrapping stays visually distinct from data/call flow traces.

```text
grid wrapperChain {
  label: "Controller wrappers T[L[c]]"
  shape: [3, 1]
  ct timeout { at: [0, 0] label: "T" wraps: limiter }
  ct limiter { at: [1, 0] label: "L" wraps: store }
  c store { at: [2, 0] label: "c" }
}
```

![Controller wrapper chain T wraps L wraps c rendered with accent arrows.](assets/wrappers.svg)

---

## 7. Complete example: Records mship

This complete MSN document reproduces the canonical MSP 0.1.1 **Records mship** schematic: HTTP handler `h` invokes entry interface `I`, enters timeout controller `T` wrapping `readFlow` (`fl`), calls domain rules `cr` and persistence port `O` adapted by `a` to SQL client `S`, and publishes asynchronous events through `E` to RabbitMQ adapter `R`.

```text
grid records {
  label: "Records mship"
  shape: [3, 2]

  grid input {
    label: "IN" at: [0, 0] shape: [2, 1]
    a handler { at: [0, 0] label: "h" }
    i read { at: [1, 0] label: "I" }
  }
  grid core {
    label: "CORE" at: [1, 0]
    span: [2, 1] shape: [3, 1]
    ct timeout { at: [0, 0] label: "T" wraps: readFlow }
    c readFlow { at: [1, 0] label: "fl" }
    c rules { at: [2, 0] label: "cr" }
  }
  grid output {
    label: "OUT" at: [0, 1]
    span: [3, 1] shape: [5, 1]
    i store { at: [0, 0] label: "O" }
    a sql { at: [1, 0] label: "a" }
    i sqlClient { at: [2, 0] label: "S" }
    i events { at: [3, 0] label: "E" }
    a mq { at: [4, 0] label: "R" }
  }

  handler -> read -> timeout
  readFlow -> rules
  readFlow -> store -> sql -> sqlClient
  readFlow ..> events ..> mq
}
```

![Complete MSP 0.1.1 Records mship schematic with IN, CORE, and OUT grids, timeout wrapper, and synchronous and asynchronous flow traces.](assets/records.svg)

---

## 8. Themes and SVG palettes

`msn-engine` supports three built-in rendering themes:

| Theme | Intended use | Background | Surface | Text | Muted | Accent | Border |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `dark` *(default)* | Standalone dark SVG export (`copper-dark`) | `#151311` | `#1d1916` | `#f8f0e7` | `#c2b4a7` | `#f2b483` | `#3e342c` |
| `light` | Standalone light / print SVG export (`copper-light`) | `#f6f2ec` | `#fffcf7` | `#211b17` | `#64564d` | `#8b4728` | `#d8c9bb` |
| `inherited` | Inline HTML / MSD embedding via CSS variables | `var(--background)` | `var(--surface)` | `var(--text)` | `var(--muted)` | `var(--accent)` | `var(--border)` |

Every SVG emitted by the engine is self-contained (zero external font fetches or script tags), sets an accessible `role="img"` and `<title>`, and exposes semantic classes (`msn-grid`, `msn-node`, `msn-trace`, `msn-wrap`) plus `data-*` attributes for inspection and testing.

---

## 9. Validation rules and diagnostics

Parsing and validation stop on the first error and return a structured `Diagnostic` containing the file name, 1-based line and column, and an actionable message:

| Category | Rule enforced | Example diagnostic |
| --- | --- | --- |
| Root | Top-level block must be `grid` without `at` or `span` | `the root must be a grid` / `the root grid cannot have at or span` |
| Kinds & properties | Unknown kind, unknown property, or duplicate property in a block | `unknown component kind "x"` / `duplicate property "at"` |
| Property scope | `shape` only on `grid`; `wraps` only on `ct` | `shape is a grid property` / `wraps is a controller property` |
| Containers | Leaves cannot hold child blocks or traces | `c "flow" cannot contain child components` |
| Names | Every component name is unique across the schematic | `name "read" is already used at records.msn:7:5` |
| Labels | Leaf labels have at most 2 Unicode runes | `a leaf label can use at most two characters` |
| Grid bounds | Positive `shape` and `span`; child fits inside parent without overlap | `"core" extends outside grid "records"` / `"b" overlaps "a" in grid "core"` |
| Wrappers | Target must exist, be a leaf, and form no cycle | `unknown wrapper target "x"` / `wrapper cycle at "timeout"` |
| Traces | Endpoints must exist, be distinct leaves, and not duplicate | `trace target "core" must be a leaf` / `duplicate trace a -> b` |

---

## 10. Formal grammar (EBNF)

The grammar below matches `msn-engine` v0.1.0 (`parse.go`):

```ebnf
schematic   = grid_block , EOF ;

grid_block  = "grid" , ident , "{" , { grid_item } , "}" ;
grid_item   = property | child_block | trace_stmt ;

child_block = grid_block | leaf_block ;
leaf_block  = leaf_kind , ident , "{" , { property } , "}" ;
leaf_kind   = "i" | "c" | "a" | "ct" | "f" | "b" ;

property    = "label" , ":" , string
            | "shape" , ":" , pair
            | "at"    , ":" , pair
            | "span"  , ":" , pair
            | "wraps" , ":" , ident ;

pair        = "[" , integer , "," , integer , "]" ;

trace_stmt  = ident , trace_op , ident , { trace_op , ident } ;
trace_op    = "->" | "--" | "..>" | ".." ;
```

---

## 11. Tooling and status

- **Engine:** `msn-engine` (`github.com/microships/msn-engine`) — Go stdlib parser, validator, layout solver, SVG renderer, and paired WebAssembly bundle (`msn.wasm` + `wasm_exec.js`).
- **Microfrontend:** `msn-studio` (`@microships/msn-studio`) — reusable 3×1 workbench (`MSN editor | Render → | SVG preview`) with CodeMirror highlighting for MSN keywords and flow traces.
- **CLI & Hosted Studio:** `msu` (local Live & Static CLI commands) and hosted Studio Live at `https://studio.microships.org/live/`.
- **Status:** MSN 0.1.0 is the public beta authoring language paired with MSP 0.1.1 and `msn-engine` v0.1.0. Normative methodology conformance remains governed by the tagged MSP specification.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
