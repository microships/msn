# Microship Schematic Notation

MSN 0.2.0 · Public beta · Aligned with MSP 0.1.1 & `msn-engine` v0.2.0

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.

<style>
  .msd-chapter p > .msd-svg:only-child {
    display: block;
    width: fit-content;
    margin-inline: auto;
  }
</style>

## 1. What is MSN?

**Microship Schematic Notation (MSN)** is the declarative plain-text language for authoring [Microship Protocol (MSP)](https://microships.org/protocol/) schematics and rendering them into deterministic, theme-aware, electronics-grade SVG diagrams — from macro system architectures down to nanometer-scale nested sub-grids.

An MSN document describes four explicit structures:

1. **Optional engine version directive** (`msn "0.2.0"`) pinning the language edition and engine runtime used to render the file.
2. **Spatial grids** (`grid`) that partition an mship into nested two-dimensional areas — either expanding 1:1 (`scale: expand`) or scaled fractally (`scale: iso` / `scale: aniso`) down to sparse `1000×1000` fabrics.
3. **Typed leaf components** (`i`, `c`, `a`, `ct`, `f`, `b`) placed at explicit cell coordinates with optional multi-cell spans and silkscreen subtitles (`sub:`).
4. **Behavioral relations** — MSP 0.1.1 **flow traces** (`->`, `--`, `..>`, `..`) with optional inline labels (`: "..."`), routed both within a scale and across macro↔micro scale boundaries, plus **controller wrappers** (`wraps:`).

$$
\text{MSN source} + \text{RenderOptions}
\xrightarrow{\text{Parse / Validate}}
\text{AST}
\xrightarrow{\text{Fractal + PCB A*}}
\text{Schematic}
\xrightarrow{\text{Render}}
\text{SVG} \;\mid\; \text{Diagnostic}
$$

The reference engine (`msn-engine`) is implemented once in Go (standard library only) and compiles to both a native Go library and versioned WebAssembly bundles (`v0.1.0`, `v0.2.0`, …), guaranteeing byte-for-byte parity between hosted Studio Live (`studio.microships.org/live/`), embedded microfrontends (`msn-studio`), and terminal tooling (`msu`).

### A minimal schematic

Every valid MSN file declares an optional top-level `msn` version directive followed by a single root `grid` with a positive `shape: [cols, rows]`, places leaf components inside it with `at: [x, y]`, and optionally connects leaves with flow traces:

```text
msn "0.2.0"

grid hello {
  label: "Minimal mship"
  shape: [2, 1]
  i entry { at: [0, 0] label: "I" }
  c flow  { at: [1, 0] label: "fl" }
  entry -> flow
}
```

![Minimal two-cell MSN schematic connecting entry interface I to flow fl with a synchronous directed trace.](assets/minimal.svg)

---

## 2. Version directive & multi-version compatibility

An MSN file may begin with an optional top-level version header before the root `grid`:

```text
msn "0.2.0"
```

- The version string must be a three-part semantic version `MAJOR.MINOR.PATCH` (an optional leading `v`, such as `"v0.2.0"`, is also accepted).
- **Backward compatibility (`msn "0.1.0"`):** files pinned to `0.1.x` default nested child grids to `scale: expand` (preserving exact classic 1:1 layout). In `msn-studio` and Studio Live, opening a file with `msn "0.1.0"` automatically selects the frozen `v0.1.0` WASM engine so historical schematics never drift visually when newer engine versions ship.
- **Current edition (`msn "0.2.0"` or omitted on `v0.2.0`):** nested child grids default to `scale: iso` (isotropic fractal scaling), while `scale: aniso` and `scale: expand` remain explicitly selectable per sub-grid.

---

## 3. Lexical structure

MSN uses Go-style lexical tokens (`text/scanner`):

| Token class | Syntax | Notes |
| --- | --- | --- |
| **Identifier** | `[A-Za-z_][A-Za-z0-9_]*` | Used for directives (`msn`), kinds, component names, property keys, scale modes (`iso`, `aniso`, `expand`), and trace/wrapper targets. |
| **Integer** | Optional `-` followed by decimal digits | Parsed as signed 32-bit integers (`int32`); used inside `[x, y]` pairs. |
| **String** | Double-quoted Go string `"..."` | Unquoted with Go string escapes (`\n`, `\"`, `\\`, UTF-8 runes). Used for `msn` version, `label`, `sub`, and trace labels. |
| **Comments** | `// line comment` and `/* block comment */` | Skipped anywhere between tokens. |
| **Punctuation** | `{` `}` `:` `[` `]` `,` | Whitespace and newlines are insignificant separators. |
| **Trace operators** | `->` `--` `..>` `..` | Characters inside an operator must be adjacent (no spaces inside `- >` or `. .`). |

All component names (`grid` and leaf nodes alike) share one **schematic-wide namespace**: every declared name in a document must be unique, regardless of nesting depth or scale level.

---

## 4. Component kinds

MSN defines one container kind (`grid`) and six leaf component kinds matching the MSP 0.1.1 component toolkit:

| Kind | Role | SVG glyph | Default label | Allowed properties |
| --- | --- | --- | --- | --- |
| `grid` | Spatial container (area or fractal sub-grid) | Rounded frame with silkscreen header, scale badge & guides | Component name | `label`, `shape`, `at` *(non-root)*, `span` *(non-root)*, `scale` *(non-root)* |
| `i` | Interface / port (entry $I$, outro $O$, client $S$, event $E$) | Circle | `"i"` | `label`, `sub`, `at`, `span` |
| `c` | Concrete implementation (`fl`, `cr`, concrete service) | Square | `"c"` | `label`, `sub`, `at`, `span` |
| `a` | Adapter (HTTP handler `h`, SQL adapter `a`, broker adapter `R`) | Triangle | `"a"` | `label`, `sub`, `at`, `span` |
| `ct` | Controller (timeout `T`, rate limiter `L`, circuit breaker) | Accent diamond | `"ct"` | `label`, `sub`, `at`, `span`, `wraps` |
| `f` | Factory (constructs concrete OUT implementations) | Square *(accent corner pin)* | `"f"` | `label`, `sub`, `at`, `span` |
| `b` | Builder (assembles multi-step dependencies) | Square *(accent corner pin)* | `"b"` | `label`, `sub`, `at`, `span` |

```text
msn "0.2.0"

grid toolkit {
  label: "Component kinds"
  shape: [3, 2]
  i port    { at: [0, 0] label: "i"  sub: "Port" }
  c impl    { at: [1, 0] label: "c"  sub: "Concrete" }
  a adapter { at: [2, 0] label: "a"  sub: "Adapter" }
  ct ctrl   { at: [0, 1] label: "ct" sub: "Controller" }
  f factory { at: [1, 1] label: "f"  sub: "Factory" }
  b builder { at: [2, 1] label: "b"  sub: "Builder" }
}
```

![All six MSN leaf component kinds rendered on a 3 by 2 grid: circle i, square c, triangle a, diamond ct, square f, and square b.](assets/nodes.svg)

### Label and silkscreen subtitle rules

- **Grid labels** are arbitrary UTF-8 strings (defaults to the grid's identifier when `label:` is omitted). Classic (`expand`) grids widen horizontally if needed so header text never clips.
- **Leaf labels** (`label:`) may contain **at most 2 Unicode runes** (e.g. `"I"`, `"h"`, `"fl"`, `"cr"`, `"ct"`). Longer labels are rejected during validation to guarantee legibility inside the $32 \times 32$ glyph frame.
- **Leaf silkscreen subtitles** (`sub:`) are optional captions of **at most 28 Unicode runes** rendered below the glyph when `subtitles` is enabled (defaults to the leaf's identifier when omitted).

---

## 5. Grid geometry, nesting, and fractal scaling

Every `grid` divides its interior into $W$ columns and $H$ rows declared by `shape: [W, H]` with $W \ge 1$ and $H \ge 1$.

- The **root grid** must not declare `at`, `span`, or `scale`.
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

### Classic 1:1 nesting (`scale: expand`)

Setting `scale: expand` on child grids reproduces classic 1:1 area composition where parent grid tracks expand horizontally and vertically to match their children's native dimensions:

```text
msn "0.2.0"

grid layoutDemo {
  label: "Nested grids & span (scale: expand)"
  shape: [3, 2]
  grid input {
    label: "IN" at: [0, 0] scale: expand shape: [1, 1]
    i api { at: [0, 0] label: "I" }
  }
  grid core {
    label: "CORE" at: [1, 0] span: [2, 1] scale: expand shape: [2, 1]
    c flow  { at: [0, 0] label: "fl" }
    c rules { at: [1, 0] label: "cr" }
  }
  grid output {
    label: "OUT" at: [0, 1] span: [3, 1] scale: expand shape: [2, 1]
    i store { at: [0, 0] label: "O" }
    a sql   { at: [1, 0] label: "a" }
  }
}
```

![Nested IN, CORE, and OUT grids using at, span, and scale: expand inside a 3 by 2 root grid.](assets/nesting.svg)

### Fractal scale modes (`iso`, `aniso`, `expand`)

In MSN `0.2.0`, every nested `grid` accepts a `scale` property controlling how its internal coordinate space maps into the parent cell rectangle $(W_p, H_p)$:

| Scale mode | Behavior | Use case |
| --- | --- | --- |
| `scale: iso` *(default in 0.2.0)* | Computes uniform scale $s = \min(1, W_p / W_c, H_p / H_c)$ and centers the sub-grid inside the parent cell, preserving exact aspect ratio. | Micro-tiles, fractal cores, and nanometer sub-fabrics with uniform geometry. |
| `scale: aniso` | Adjusts child track proportions to fill **100%** of the parent cell rectangle while keeping leaf glyphs, pads, and labels circular/square via aspect-corrected uniform scale. | Asymmetric sub-boards (e.g. `2×4` inside a `1×1` cell) with zero dead margin. |
| `scale: expand` *(default in 0.1.x)* | Expands the parent cell tracks at $1:1$ native scale so child grids and parent leaves share the same physical scale. | Traditional IN / CORE / OUT mship partitions. |

```text
msn "0.2.0"

grid scaleModes {
  label: "Scale modes: iso vs aniso vs expand"
  shape: [3, 1]

  grid isoBox {
    label: "Isotropic (uniform fit)"
    at: [0, 0] scale: iso shape: [4, 2]
    i i1 { at: [0, 0] label: "I" }
    c c1 { at: [1, 0] label: "fl" }
    c c2 { at: [2, 1] label: "cr" }
    i o1 { at: [3, 1] label: "O" }
    i1 -> c1 -> c2 -> o1
  }

  grid anisoBox {
    label: "Anisotropic (100% fill)"
    at: [1, 0] scale: aniso shape: [2, 4]
    i i2 { at: [0, 0] label: "I" }
    c c3 { at: [1, 1] label: "fl" }
    c c4 { at: [0, 2] label: "cr" }
    i o2 { at: [1, 3] label: "O" }
    i2 -> c3 -> c4 -> o2
  }

  grid expandBox {
    label: "Expand (classic 1:1)"
    at: [2, 0] scale: expand shape: [2, 1]
    i i3 { at: [0, 0] label: "I" }
    c c5 { at: [1, 0] label: "fl" }
    i3 -> c5
  }

  o1 -> i2 : "bus"
  o2 -> i3 : "bus"
}
```

![Side-by-side comparison of isotropic, anisotropic, and expand sub-grid scaling with cross-scale bus routing.](assets/scales.svg)

### Deep nesting & sparse large grids (`1000×1000`)

Scaled grids may be nested arbitrarily deep (Macro → Micro Tile → Nano Fabric → Logic Gate). When a grid declares a large shape (more than 64 columns or rows, such as `shape: [1000, 1000]`), `msn-engine` switches automatically to $\mathcal{O}(1)$ uniform sparse geometry and emits a lightweight SVG `<pattern>` for cell divider guides (~200 bytes regardless of grid size) instead of enumerating individual track lines.

Each scaled child grid is wrapped in a semantic SVG transform group:

```xml
<g class="msn-scale-group" data-name="transistorCell" data-scale-mode="iso"
   data-scale="0.68" data-world-scale="0.000227" transform="translate(...) scale(...)">
```

Outer frames of scaled sub-grids apply `vector-effect="non-scaling-stroke"` so nanometer dies remain visible as crisp hairline outlines at macro `1:1` view while staying razor-sharp under fractional vector zoom (up to `50,000×` in `msn-studio` and Studio Live).

```text
msn "0.2.0"

grid siliconDie {
  label: "Fractal Silicon Die (Macro -> Micro -> Nano 1000x1000)"
  shape: [3, 2]

  a edgeIn { at: [0, 0] label: "h" sub: "Ingress" }
  i apiBus { at: [1, 0] label: "I" sub: "API Bus" }
  a hookIn { at: [2, 0] label: "w" sub: "Webhooks" }

  grid authTile {
    label: "Auth Tile"
    at: [0, 1] scale: aniso shape: [2, 2]
    ct lim { at: [0, 0] label: "L"  sub: "Limit" wraps: auth }
    c auth { at: [1, 0] label: "fl" sub: "Auth" }
    c iss  { at: [0, 1] label: "Is" sub: "Issuer" }
    i jwks { at: [1, 1] label: "K"  sub: "JWKS" }
    auth -> iss -> jwks
  }

  grid computeCore {
    label: "Compute Core"
    at: [1, 1] scale: iso shape: [3, 3]
    i busIn  { at: [0, 0] label: "I"  sub: "CoreIn" }
    ct guard { at: [1, 0] label: "T"  sub: "Timeout" wraps: router }
    c router { at: [2, 0] label: "fl" sub: "Router" }

    grid nanoFabric {
      label: "Nano Fabric"
      at: [1, 1] scale: iso shape: [1000, 1000]
      grid transistorCell {
        label: "Logic Gate [500,500]"
        at: [490, 490] span: [20, 20] scale: iso shape: [3, 1]
        i gateIn   { at: [0, 0] label: "G" sub: "Gate" }
        c alu      { at: [1, 0] label: "c" sub: "ALU" }
        i drainOut { at: [2, 0] label: "D" sub: "Drain" }
        gateIn -> alu -> drainOut
      }
    }

    c rules  { at: [0, 2] label: "cr" sub: "Rules" }
    b result { at: [2, 2] label: "b"  sub: "OutBld" }
    busIn -> guard
    router -> rules
    router -> result
  }

  grid telemetryTile {
    label: "Telemetry"
    at: [2, 1] scale: iso shape: [2, 2]
    i evIn { at: [0, 0] label: "E"  sub: "Events" }
    a mq   { at: [1, 0] label: "R"  sub: "Broker" }
    c agg  { at: [0, 1] label: "cr" sub: "Metrics" }
    a sink { at: [1, 1] label: "a"  sub: "ClickHouse" }
    evIn ..> mq
    evIn -> agg -> sink
  }

  edgeIn -> apiBus -> busIn : "RPC"
  apiBus -> lim : "JWT"
  hookIn -> evIn
  result ..> evIn : "emit"
}
```

![Three-level Fractal Silicon Die combining macro nodes, anisotropic Auth Tile, isotropic Compute Core with a 1000x1000 Nano Fabric containing Logic Gate [500,500], and cross-scale routed buses.](assets/fractal.svg)

<details>
<summary>Engine sizing &amp; density constants (`msn-engine` v0.2.0)</summary>

Layout runs bottom-up (`measure`) then top-down (`place`) with three configurable density presets:

| Density | Minimum cell ($W \times H$) | Grid padding | Cell inset | Subtitle band (when enabled) |
| --- | --- | --- | --- | --- |
| `compact` | $86 \times 74$ *(+12 with subtitles)* | $14$ | $7$ | $15$ |
| `balanced` *(default)* | $104 \times 88$ *(+12 with subtitles)* | $18$ | $10$ | $15$ |
| `spacious` | $128 \times 108$ *(+12 with subtitles)* | $24$ | $14$ | $15$ |

Macro grids hosting scaled (`iso` / `aniso`) children receive an expanded minimum cell budget ($176 \times 156$) so nested tiles remain legible at macro zoom. Fixed invariants: leaf glyph box $32 \times 32$ ($r = 16$), grid header $36$, canvas padding $22$, sparse-uniform threshold $64$ tracks per axis.

</details>

---

## 6. Flow traces (MSP 0.1.1)

Inside any `grid { ... }` block, flow traces connect leaf components across the entire schematic — including across sibling grids and across different fractal scale levels. Leaf blocks cannot contain traces.

| Operator | Timing | Initiation | Visual encoding |
| --- | --- | --- | --- |
| `u -> v` | Synchronous | One initiator ($u \to v$, return implied) | Solid stroke + arrowhead at $v$ |
| `u -- v` | Synchronous | Either endpoint can initiate | Solid stroke, headless |
| `u ..> v` | Asynchronous | One initiator ($u \to v$ handoff) | Dotted stroke + arrowhead at $v$ |
| `u .. v` | Asynchronous | Either endpoint can initiate | Dotted stroke, headless |

### Chaining, inline labels, and hierarchical scoped PCB routing

Traces may be chained on a single statement (`a -> b -> c`), operators may be mixed (`caller -> flow -- peer`), and any edge in a statement or chain may carry an optional inline label (`: "text"`, at most 24 Unicode runes) rendered as a centered silkscreen pill badge:

```text
msn "0.2.0"

grid flowTraces {
  label: "MSP 0.1.1 flow traces"
  shape: [3, 2]
  i caller { at: [0, 0] label: "I" }
  c flow   { at: [1, 0] label: "fl" }
  i peer   { at: [2, 0] label: "P" }
  i events { at: [0, 1] label: "E" }
  a broker { at: [1, 1] label: "R" }
  i stream { at: [2, 1] label: "S" }

  caller -> flow : "req" -- peer
  flow ..> events : "audit" ..> broker
  broker .. stream
}
```

![All four MSP 0.1.1 flow trace operators with inline trace labels, solder pads, and orthogonal PCB channel routing.](assets/traces.svg)

All trace declarations are checked against four rules:

1. **Leaf endpoints only:** both source and target must resolve to declared leaf components (connecting a `grid` fails validation).
2. **No self-loops:** `u -> u` is rejected.
3. **No duplicates:** repeating the same `(from, to, operator)` fails validation. For headless traces (`--`, `..`), `u -- v` and `v -- u` are treated as identical duplicates.
4. **Hierarchical scoped PCB A\* routing:** `msn-engine` partitions every edge by the **Lowest Common Scaled Ancestor** of its endpoints. Local traces route cleanly inside their native sub-grid coordinate system, while cross-scale buses (e.g. macro `apiBus -> busIn` inside `computeCore`) route in the shared ancestor scope with proportional pin radii, solder pads, and arrowheads, supporting configurable corner styles (`rounded`, `chamfer`, `sharp`) and perpendicular wire-crossing bridges (`hop`, `gap`, `plain`).

---

## 7. Controller wrappers (`wraps`)

Controller nodes (`ct`) represent cross-cutting policies such as timeouts, rate limiters, retries, or circuit breakers. A `ct` node binds to its target leaf via `wraps: <target>`.

- Only `ct` nodes may declare `wraps`.
- The target must be a declared **leaf** component (never a `grid`).
- Wrapper chains must be **acyclic**: $T[L[c]]$ is valid (`timeout` wraps `limiter`, `limiter` wraps `store`), whereas `a wraps b` with `b wraps a` (or `a wraps a`) fails validation with a cycle diagnostic.
- Wrapper edges render in the palette's **accent** color as dashed control traces with a hollow origin pad and a dashed accent halo around wrapped targets, keeping control composition visually distinct from data flow traces.

```text
msn "0.2.0"

grid wrapperChain {
  label: "Controller wrappers T[L[c]]"
  shape: [3, 1]
  ct timeout { at: [0, 0] label: "T" wraps: limiter }
  ct limiter { at: [1, 0] label: "L" wraps: store }
  c store    { at: [2, 0] label: "c" }
}
```

![Controller wrapper chain T wraps L wraps c rendered with accent dashed control traces and target halos.](assets/wrappers.svg)

---

## 8. Complete example: Records mship

This complete MSN `0.2.0` document reproduces the canonical MSP 0.1.1 **Records mship** schematic using explicit `scale: expand` on its IN, CORE, and OUT partitions (equivalently, pinning `msn "0.1.0"` applies `scale: expand` automatically without declaring it on each child grid):

```text
msn "0.2.0"

grid records {
  label: "Records mship"
  shape: [3, 2]

  grid input {
    label: "IN" at: [0, 0] scale: expand shape: [2, 1]
    a handler { at: [0, 0] label: "h" }
    i read    { at: [1, 0] label: "I" }
  }
  grid core {
    label: "CORE" at: [1, 0]
    span: [2, 1] scale: expand shape: [3, 1]
    ct timeout { at: [0, 0] label: "T"  wraps: readFlow }
    c readFlow { at: [1, 0] label: "fl" }
    c rules    { at: [2, 0] label: "cr" }
  }
  grid output {
    label: "OUT" at: [0, 1]
    span: [3, 1] scale: expand shape: [5, 1]
    i store     { at: [0, 0] label: "O" }
    a sql       { at: [1, 0] label: "a" }
    i sqlClient { at: [2, 0] label: "S" }
    i events    { at: [3, 0] label: "E" }
    a mq        { at: [4, 0] label: "R" }
  }

  handler -> read -> timeout
  readFlow -> rules
  readFlow -> store : "SQL" -> sql -> sqlClient
  readFlow ..> events : "event" ..> mq
}
```

![Complete MSP 0.1.1 Records mship schematic with IN, CORE, and OUT grids, timeout wrapper, labeled sync and async flow traces, and PCB channel routing.](assets/records.svg)

---

## 9. Themes, palettes, and rendering options

`msn-engine` ships seven built-in palettes plus per-token hex overrides:

| Theme | Aesthetic | Background | Surface | Text | Accent | Trace | Async |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `dark` *(default)* | Copper Dark | `#151311` | `#1d1916` | `#f8f0e7` | `#f2b483` | `#ebd8c5` | `#c8a98d` |
| `light` | Copper Light | `#f6f2ec` | `#fffcf7` | `#211b17` | `#8b4728` | `#2e251f` | `#6e5b4e` |
| `pcb` | Solder Mask Green | `#081711` | `#0e241b` | `#e9f5ee` | `#eab85e` | `#5ce1a6` | `#7ec8ff` |
| `blueprint` | Cobalt Blueprint | `#0a192c` | `#102540` | `#eef6ff` | `#5cd6ff` | `#dbeeff` | `#7dd3fc` |
| `silicon` | Wafer Obsidian | `#0d0f14` | `#151922` | `#eceff4` | `#f0b86c` | `#c8d3e6` | `#88c0d0` |
| `amber` | Oscilloscope Amber | `#120d06` | `#1b1309` | `#ffd38a` | `#ff9f2e` | `#ffbf5c` | `#e59838` |
| `inherited` | Inline HTML / MSD | `var(--background)` | `var(--surface)` | `var(--text)` | `var(--accent)` | `var(--text)` | `var(--muted)` |

### Engine `RenderOptions`

Callers (`msn.RenderWithOptions` in Go, or the optional 4th argument of `msnRender(filename, source, theme, options)` in WebAssembly) may customize output without modifying the `.msn` source:

| Option | Values | Default | Effect |
| --- | --- | --- | --- |
| `theme` | `dark`, `light`, `pcb`, `blueprint`, `silicon`, `amber`, `inherited` | `dark` | Base color palette |
| `routing` | `rounded`, `chamfer`, `sharp` | `rounded` | Quadratic curves, 45° PCB miters, or 90° corners |
| `arrows` | `sleek`, `open`, `classic`, `diamond` | `sleek` | Arrowhead geometry on directed traces and wrappers |
| `crossings` | `hop`, `gap`, `plain` | `hop` | Semicircular wire-jump arcs, halo knockouts, or plain crossings |
| `board` | `pcb`, `dots`, `grid`, `clean` | `pcb` | Fiducial PCB frame, dot matrix, plain grid, or minimal backdrop |
| `density` | `compact`, `balanced`, `spacious` | `balanced` | Cell dimensions, padding, and corridor breathing room |
| `subtitles` | `true` / `false` | `true` | Silkscreen caption (`sub:` or node name) beneath each leaf |
| `pads` | `true` / `false` | `true` | Solder pad terminal dots at trace origins |
| `guides` | `true` / `false` | `true` | Cell divider guide lines inside grids (`<pattern>` for sparse grids) |
| `traceWidth` | `1.0` – `3.5` | `1.9` | Primary trace stroke width (SVG units) |
| `cornerSize` | `4` – `18` | `10` | Corner curve radius or 45° chamfer length |
| `palette` | Hex overrides (`background`, `surface`, `text`, `muted`, `accent`, `border`, `trace`, `async`) | *(none)* | Custom per-token `#RGB` / `#RRGGBB` overrides |

Every SVG emitted by `msn-engine` v0.2.0 is self-contained (zero external font fetches or script tags), stamps `data-engine-version="0.2.0"`, sets an accessible `role="img"` and `<title>`, and exposes semantic classes (`msn-grid`, `msn-scale-group`, `msn-grid-header`, `msn-node`, `msn-trace`, `msn-trace-label`, `msn-wrap`) plus `data-*` attributes for inspection, interactive scale navigation, and automated testing.

---

## 10. Validation rules and diagnostics

Parsing and validation stop on the first error and return a structured `Diagnostic` containing the file name, 1-based line and column, and an actionable message:

| Category | Rule enforced | Example diagnostic |
| --- | --- | --- |
| Version | Optional top-level `msn` directive must be a valid 3-part semver string | `invalid MSN version "foo", expected semantic version like "0.2.0"` |
| Root | Top-level block must be `grid` without `at`, `span`, or `scale` | `the root must be a grid` / `the root grid cannot have at or span` / `the root grid cannot have scale` |
| Kinds & properties | Unknown kind, unknown property, or duplicate property in a block | `unknown component kind "x"` / `duplicate property "at"` |
| Property scope | `shape` and `scale` only on `grid`; `sub` only on leaves; `wraps` only on `ct` | `scale is a grid property` / `unknown scale mode "foo"` / `sub is a leaf property` |
| Containers | Leaves cannot hold child blocks or traces | `c "flow" cannot contain child components` |
| Names | Every component name is unique across the schematic | `name "read" is already used at records.msn:7:5` |
| Labels & subtitles | Leaf `label` $\le 2$ runes; leaf `sub` $\le 28$ runes; trace label $\le 24$ runes | `a leaf label can use at most two characters` / `a leaf subtitle can use at most 28 characters` |
| Grid bounds | Positive `shape` and `span`; child fits inside parent without overlap | `"core" extends outside grid "records"` / `"b" overlaps "a" in grid "core"` |
| Wrappers | Target must exist, be a leaf, and form no cycle | `unknown wrapper target "x"` / `wrapper cycle at "timeout"` |
| Traces | Endpoints must exist, be distinct leaves, and not duplicate | `trace target "core" must be a leaf` / `duplicate trace a -> b` |

---

## 11. Formal grammar (EBNF)

The grammar below matches `msn-engine` v0.2.0 (`parse.go`):

```ebnf
schematic   = [ version_dir ] , grid_block , EOF ;
version_dir = "msn" , string ;

grid_block  = "grid" , ident , "{" , { grid_item } , "}" ;
grid_item   = property | child_block | trace_stmt ;

child_block = grid_block | leaf_block ;
leaf_block  = leaf_kind , ident , "{" , { property } , "}" ;
leaf_kind   = "i" | "c" | "a" | "ct" | "f" | "b" ;

property    = "label" , ":" , string
            | "sub"   , ":" , string
            | "shape" , ":" , pair
            | "at"    , ":" , pair
            | "span"  , ":" , pair
            | "scale" , ":" , scale_mode
            | "wraps" , ":" , ident ;

scale_mode  = "iso" | "aniso" | "expand" ;
pair        = "[" , integer , "," , integer , "]" ;

trace_stmt  = ident , trace_step , { trace_step } ;
trace_step  = trace_op , ident , [ ":" , string ] ;
trace_op    = "->" | "--" | "..>" | ".." ;
```

---

## 12. Tooling and status

- **Engine:** `msn-engine` (`github.com/microships/msn-engine`) — Go stdlib parser, validator, hierarchical fractal layout & scoped PCB A\* channel router, electronics SVG renderer, and multi-version WebAssembly registry (`v0.2.0`, frozen `v0.1.0`).
- **Microfrontend:** `msn-studio` (`@microships/msn-studio`) — reusable 3×1 workbench (`MSN editor + engine version selector | Render → | Infinite vector zoom SVG preview + Scale Navigator + Style popover`) with SVG/PNG export.
- **Hosted Studio:** Studio Live at `https://studio.microships.org/live/` runs `msn-studio` and protected multi-version `msn-engine` binaries from private R2 storage.
- **Status:** MSN 0.2.0 is the current public beta authoring language paired with MSP 0.1.1 and `msn-engine` v0.2.0 (preserving `msn "0.1.0"` backward compatibility with frozen `v0.1.0`). Normative methodology conformance remains governed by the tagged MSP specification.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
