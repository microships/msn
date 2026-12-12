# Microship Schematic Notation

**MSN 1.2.0 · Quantized Walks and Flow · Reference engine v1.2.0**

Software engineered as circuitry.

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.

<style>
  .msd-chapter p > .msd-svg:only-child { display:block; width:fit-content; margin-inline:auto; }
</style>

> **Edition boundary.** This document describes the MSN 1.2.0 implementation. MSP 0.1.1 remains the historical protocol baseline. The reference engine renders the figures from their schematic sources.

## 1. Ontology from first principles

A schematic describes three parts of a software architecture: its functional nodes, the edges that connect them, and the areas that organize them. MSN gives each part a text notation that the engine can check, analyze, and render at multiple scales.

$$
\mathcal{M} = (V,E,A)
$$

- $V$: functional nodes — the entities that expose contracts, perform computation or control flow.
- $E$: communication edges — relations between endpoints, with optional packet and capacity metadata.
- $A$: structural areas — the recursive spatial and contractual organization of the system.

Let $P$ denote the set of declared Ship boundary pins. The endpoint domain of an edge is $X=V\sqcup P$. Pins are boundary features of areas, not a fourth functional-node family. An area is not itself a trace endpoint. This notation is an explanatory model of the implemented language, not a new normative MSP axiom.

~~~text
MSN
├── Node (V)
│   ├── Interface     i  ○
│   ├── Concrete      c  □
│   └── Flow Control  f  ◇
├── Edge (E)
└── Area (A)
    ├── Grid          grid
    ├── Ship          ship    ── boundary pins (P)
    └── Family        family
~~~

The containment structure is recursive; the communication graph need not be acyclic. Geometry, identity, semantics and traffic are distinct concerns. The same underlying model can be rendered in multiple palettes without changing its architectural meaning.

$$
\text{MSN} \xrightarrow{\text{parse + validate}}
\text{model} \xrightarrow{\text{measure + place + route}}
\text{SVG} \;+\; \text{analysis}
$$

The reference implementation is the zero-external-dependency Go engine, compiled to WebAssembly for Studio and used by MSU. The language is declarative: a schematic neither executes business logic nor simulates a running application.

### 1.1 Communication edges

The operator records timing and which endpoint can initiate the exchange.

| Operator | Timing | Initiation |
| --- | --- | --- |
| `->` | Synchronous | Left initiates |
| `--` | Synchronous | Either endpoint may initiate |
| `..>` | Asynchronous | Left initiates |
| `..` | Asynchronous | Either endpoint may initiate |

Synchronous initiation does not imply one-way traffic. Physical routing, bends, hop bridges, pads and crossings are rendering choices, not additional communication edges. A crossing does not imply a logical junction.

### 1.2 Area kinds

| Keyword | Family | Purpose |
| --- | --- | --- |
| `grid` | Grid | Spatial layout without additional domain semantics |
| `ship` | Ship | Spatial composition with an explicit contractual perimeter |
| `family` | Family | Semantic grouping and namespace without a Ship boundary |

### 1.3 The smallest useful Ship

```text
msn "1.2.0"
ship hello {
  shape: [1, 1]
  input request
  output result
  c handler { at: [0, 0] kind: handler effect: x }
  request -> handler -> result
}
```

![Minimal Ship: IO boundary, handler and traces.](assets/minimal-v120.svg)

*Minimal Ship: IO boundary, handler and traces.*

The Ship is an area with a declared boundary. Its internal handler is a node. The arrows are edges. Even this small example expresses all three fundamental categories without an obligatory orchestration layer.

## 2. Node families and subkinds (ICF)

| Keyword | Family | Atomic glyph | Semantic role |
| --- | --- | --- | --- |
| `i` | Interface | Circle | Contract, abstraction, endpoint capability |
| `c` | Concrete | Square | Computation, behavior, implementation |
| `f` | Flow Control | Diamond | Regulation, coordination, control of flow |

The geometry identifies the family. A letter or vector symbol inside it identifies the semantic subkind. Optional indices add operational and domain context. The subkind is optional.

```text
msn "1.2.0"
grid nodes {
  shape: [4, 3]
  i repository { at: [0, 0] kind: repository effect: r entity: User }
  i client { at: [1, 0] kind: client }
  i command { at: [2, 0] kind: command }
  i event { at: [3, 0] kind: event }
  c handler { at: [0, 1] kind: handler effect: rx }
  c service { at: [1, 1] kind: service effect: rwx entity: Order }
  c rule { at: [2, 1] kind: rule effect: x }
  c adapter { at: [3, 1] kind: adapter effect: rw }
  f timeout { at: [0, 2] kind: timeout }
  f retry { at: [1, 2] kind: retry }
  f router { at: [2, 2] kind: router }
  f limiter { at: [3, 2] kind: rate_limiter }
}
```

![ICF geometry and single-letter subkind marks.](assets/nodes-v120.svg)

*ICF geometry and single-letter subkind marks.*

### 2.1 Semantic subkinds

A node’s semantic identity is the pair (family, subkind). The `kind` property takes a semantic identifier. Write full identifiers in new schematics. The renderer uses single-letter marks that are unique within a family. The surrounding circle, square, or diamond distinguishes families that reuse the same letter.

The reference engine still accepts historical aliases such as `repo`, `rate_limit`, and `tx`. The model reports the canonical identifiers `repository`, `rate_limiter`, and `transaction`. Subkinds describe design intent and carry no execution behavior.

#### Interface (`i`)

| Identifier | Letter | Vector symbol | Semantic role |
| --- | --- | --- | --- |
| `repository` | R | Persistence cylinder | A contract for accessing stored domain information |
| `client` | C | Outbound socket and arrow | An outbound contract to another component or service |
| `command` | M | Forward triangle | A contract for requesting a change |
| `query` | Q | Precision probe | A contract for requesting information |
| `event` | E | Lightning impulse | A contract for announcing an occurrence |

#### Concrete (`c`)

| Identifier | Letter | Vector symbol | Semantic role |
| --- | --- | --- | --- |
| `handler` | H | Entry bracket and arrow | Receives and handles an incoming request or message |
| `service` | S | Silicon die | Groups related application operations |
| `rule` | R | Logic fork | Expresses a domain decision or invariant |
| `adapter` | A | Opposing terminals | Connects components with different interfaces |
| `factory` | F | Construction stem | Creates instances using a construction policy |
| `builder` | B | Stacked layers | Assembles an object in successive steps |
| `mapper` | M | Mapping arrow | Transforms information between representations |
| `worker` | W | Rotor | Performs a unit of background work |
| `validator` | V | Checkmark | Checks information against declared constraints |
| `database` | D | Persistence cylinder | Stores and retrieves persistent information |
| `job` | J | Calendar | Represents a scheduled unit of work |
| `flow` | O | Origin terminal and arrow | Coordinates steps in an application operation |

#### Flow Control (`f`)

| Identifier | Letter | Vector symbol | Semantic role |
| --- | --- | --- | --- |
| `timeout` | T | Clock | Bounds the time allowed for an operation |
| `retry` | R | Circular retry arrow | Allows another attempt after a failure |
| `rate_limiter` | L | Threshold gauge | Constrains the rate at which work is admitted |
| `circuit_breaker` | B | Open switch | Interrupts calls to a failing dependency |
| `lock` | K | Padlock | Grants exclusive access to a resource |
| `cache` | C | Memory plates | Reuses previously retrieved or computed information |
| `dispatcher` | D | Directed branches | Hands work or messages to recipients |
| `router` | O | Destination switch | Chooses a destination for a message |
| `fanin` | I | Converging paths | Converges multiple incoming paths into one |
| `fanout` | F | Diverging paths | Branches one incoming path into multiple paths |
| `transaction` | X | Opposing arrows | Groups changes under an atomic outcome |
| `auth` | A | Key | Applies an authentication or authorization policy |
| `semaphore` | S | Permit slots | Grants access through a bounded set of permits |
| `idempotency` | Y | Deduplication mark | Suppresses duplicate effects of equivalent operations |
| `bulkhead` | H | Isolation partitions | Isolates groups of work or resources |
| `recover` | V | Shield | Contains or handles a failure |
| `mux` | M | Input selector | Selects one of several inputs |
| `demux` | U | Output selector | Selects which output receives a single input |

### 2.2 Visual representation

Set `symbols: true` on the root Grid, Ship, or Family to use SVG vector symbols throughout the schematic. The default is `false`. A node's `symbol: true` or `symbol: false` overrides the root setting for that node. This applies to ICF nodes in nested areas, each layer of an inline wrapper, and composite nodes and their children. Both properties take the literal booleans `true` or `false`.

The renderer chooses the mark in this order.

1. An explicit `label` supplies the text. An empty label suppresses the mark.
2. An enabled vector symbol is used when the standard subkind has one.
3. A standard subkind uses its canonical single letter.
4. A custom subkind uses its first character in uppercase. A node with no subkind, or with `kind: generic`, has an empty interior mark.

The visual setting leaves family geometry, layout, routing, packet annotations, and capacity analysis intact. The model and inspector can use the full semantic identifier for either presentation.

```text
msn "1.2.0"
grid representations {
  shape: [3, 1]
  symbols: true
  c handler { at: [0, 0] kind: handler symbol: false }
  c service { at: [1, 0] kind: service }
  i repository { at: [2, 0] kind: repository }
  handler -> service -> repository
}
```

![A letter override alongside inherited vector symbols.](assets/representations-v120.svg)

The ontology laboratory shows all 35 subkinds in both representations. The engine renders the atlas from the official example source.

![ICF vector atlas with paired letter and symbol rows.](assets/ontology-lab-v120.svg)

### 2.3 Reading marks and annotations

A node may carry an optional operational effect $\omega$ and an optional entity $\epsilon$:

$$
v = (\text{family}, \text{kind}, \omega, \epsilon),
\qquad \omega \subseteq \{r,w,x\}.
$$

| Effect | Interpretation |
| --- | --- |
| `r` | Read |
| `w` | Write |
| `x` | Execute or compute |
| `rw`, `rx`, `wx`, `rwx` | Combinations |

Effects are declared metadata, not permissions, runtime enforcement, inferred side effects, or edge directions. Execute does not imply Read. The parser accepts identifier or quoted values, lowercases and deduplicates the letters, and emits them in canonical `rwx` order. For example `xwr` becomes `rwx`. An omitted annotation is unspecified, not a proof of purity.

`entity` describes the relevant domain entity, e.g. `User` or `"Booking Item"`. It is not a type declaration, schema, or foreign-key reference. Its maximum length is 20 Unicode characters.

On a composite frame, the upper left gives the node's identity. The family badge carries the symbol or letter, with its caption alongside. The upper right gives the effect (`r`, `w`, `x`) and the lower right carries the entity. These positions keep the annotations outside the internal circuit.

### 2.4 Common node properties

| Property | Syntax | Meaning |
| --- | --- | --- |
| `at` | `[x,y]` | Required placement in an enclosing layout |
| `span` | `[w,h]` | Cell span, default `[1,1]` |
| `kind` | identifier | Semantic specialization |
| `label` | string | Override the letter or symbol, at most 3 runes |
| `symbol` | `true` or `false` | Override the root visual setting for this node |
| `sub` | string | Optional subtitle, at most 28 runes |
| `effect` | identifier or string | Optional RWX annotation |
| `entity` | identifier or string | Optional domain annotation |
| `cap` | nonnegative number | Optional receive allocation ceiling on c/f |
| `shape` | `[cols,rows]` | Direct composite refinement |
| `scale` | `iso`, `aniso`, `expand` | Composite coordinate mapping |
| `stack` | `left`, `right`, `top`, `bottom` | Inline wrapper stack orientation |
| `port` | `in` or `out` | Interface-only, retained for exposed legacy composite ports |
| `wraps` | qualified name | Flow-control reference wrapper, distinct from inline nesting |

Not all combinations are valid. In particular, atomic nodes have no independent scale, an inline wrapped child has no at/span, and an inline wrapper cannot also define its own composite children.

## 3. Wrappers

The ICF family tells you what a node represents. Its morphology tells you how it is built. A wrapper encloses one child with a distinct layer. A spatial composite provides a coordinate system for its positioned children.

| Morphology | Definition | Layout |
| --- | --- | --- |
| Atomic | No internal children | Native ICF glyph |
| Wrapped | One nested ICF child, optionally recursively | Directional onion stack |
| Composite | Own positive shape with positioned children | Internal layout and a family badge |
| Micro-composite | Scaled composite with a single-cell span | Atomic-sized die containing a scaled circuit |

The last row is a specialized layout of a composite, not a fourth functional family.

### 3.1 Inline wrapping

An inline wrapper is declared by nesting one ICF node inside another without placing the nested child in a cell. Multiple layers form an ordered chain with the outermost wrapper farthest from the core. The layers belong to the same routed node. In MSN 1.2.0, an inline chain ends in an interface or a concrete implementation. A flow-control node can act as a layer around that core or stand on its own as a diamond.

```text
msn "1.2.0"
ship stackLab {
  shape: [2, 2]
  input in
  output out

  f toLeft {
    at: [0, 0]
    kind: timeout
    stack: left
    c ad { kind: adapter i rp { kind: repository } }
  }
  f toRight {
    at: [1, 0]
    kind: retry
    stack: right
    c sv { kind: service }
  }
  f toTop {
    at: [0, 1]
    kind: lock
    stack: top
    c hd { kind: handler }
  }
  f toDown {
    at: [1, 1]
    kind: cache
    stack: down
    c db { kind: database }
  }

  in -> toLeft -> toRight -> out
  toLeft -> toTop -> toDown -> toRight
}
```

![Directional ICF onion stacks: left, right, top and bottom.](assets/wrappers-v120.svg)

*Directional ICF onion stacks: left, right, top and bottom.*

Use `stack: left` (default), `right`, `top` or `bottom`; `up` and `down` normalize to top and bottom. The orientation is visual, not execution semantics. The inline wrapper accepts at most one child and must not mix that child with positioned composite children or `wraps:`. External traces use the wrapper as their endpoint. The legacy reference form `f guard { at: [0,0] kind: timeout wraps: target }` links separate nodes and accepts concrete or flow-control targets.

### 3.2 Circular interface wrappers

A wrapped atomic interface keeps its circular core. Each layer draws as a semicircular band on the side selected by `stack`. The layer keeps the glyph and mark of its own family. A concrete core keeps its square and rectangular wrapper bands.

In this example, a timeout and retry wrap an Order repository, an adapter wraps an event interface, and an interface wraps a query interface. The protection layer around the handler uses the rectangular form. The dispatcher stands on its own.

![Semicircular bands on all four sides of interface cores, a rectangular handler wrapper, and a standalone flow-control diamond.](assets/interface-wrappers-v120.svg)

In Studio, select **Interface Wrappers** in the examples catalog and play **Request through interface wrappers** to see which endpoints the traces reach.

## 4. Composites

### 4.1 Direct composite refinement

A node may itself own a grid-like internal coordinate space. A positive shape and explicit child positions make this a composite rather than an inline wrapper. The node remains an ICF endpoint, while its internal components have their own identities and relations.

```text
msn "1.2.0"

family platform {
  label: "FAMILY · 2×2"
  shape: [2, 2]

  f timeout {
    at: [0, 0]
    kind: timeout

    f retry {
      kind: retry

      f lock {
        kind: lock

        c handler {
          kind: handler
          effect: xwr
          entity: Order
        }
      }
    }
  }

  c checkout {
    at: [1, 0]
    kind: service
    effect: rwx
    entity: Order
    sub: "Checkout"
    shape: [2, 1]

    c val { at: [0, 0] kind: validator }
    i repo { at: [1, 0] kind: repository }
    val -> repo
  }

  f router {
    at: [0, 1]
    kind: router
  }

  grid workers {
    at: [1, 1]
    shape: [8, 8]
    scale: iso

    c w1 { at: [1, 1] label: "W1" }
    c w2 { at: [6, 1] label: "W2" }
    c w3 { at: [1, 6] label: "W3" }
    c w4 { at: [6, 6] label: "W4" }
  }

  timeout -> router {
    tau: cmd(Order)
    send: 200
    recv: 150
  }
}
```

![Nested wrappers, direct composite Checkout and an ISO worker grid.](assets/fractal-v120.svg)

*Nested wrappers, direct composite Checkout and an ISO worker grid.*

Expanded composites render their internal circuit inside the frame. The identity, effect, and entity stay at the corners described in the node annotations. The internal layout can contain further composites, and a wrapper can enclose an interface or concrete composite.

The validator enforces perimeter rules at Ship boundaries and bypass rules at inline wrappers. The older refined-concrete form with an internal grid also checks external access to exposed interfaces marked `port: in` or `port: out`.

### 4.2 Atomic-sized micro-composites

A nested composite with `scale: iso` or `scale: aniso` and a single-cell span renders as an atomic-sized micro-composite. The internal vector circuit scales into its shell.

```text
msn "1.2.0"
ship demo {
  shape: [3, 1]
  input in
  output out

  c scorer { at: [0, 0] kind: rule effect: x entity: Score }

  c ml_adapter {
    at: [1, 0]
    kind: adapter
    effect: r
    entity: Model
    scale: iso
    shape: [2, 1]

    c enc { at: [0, 0] kind: mapper effect: x entity: Tensor }
    c rpc { at: [1, 0] kind: adapter effect: r entity: Model }
    enc -> rpc
  }

  c store { at: [2, 0] kind: database effect: w entity: Score }

  in -> scorer -> ml_adapter -> store -> out
}
```

![Atomic-sized micro-composite between two atomic nodes; zoom into ML adapter.](assets/micro-v120.svg)

*Atomic-sized micro-composite between two atomic nodes; zoom into ML adapter.*

The outer die is 50 by 50 native SVG units, or 60 by 60 when effect/entity annotations select the indexed glyph size. Internal composition no longer expands the parent tracks merely to fit the native size of this single-cell circuit. Other layout constraints can still enlarge the parent track; the die itself remains atomic-sized. The family badge and indices are drawn in the parent coordinate system and the inner circuit in its local scaled coordinate system. Zooming reveals live vector detail, not a raster thumbnail. The reference regression test is `TestV040MicroCompositeAtomicSizedFractalDie`.

The shell reserves top and bottom annotation bands; the internal scale is computed against that reduced rectangle, rather than the entire parent cell. A larger span or `scale: expand` uses the ordinary composite layout. No separate footprint property is required or supported in this edition. Arbitrary user-defined fixed cell dimensions are not part of the language.

## 5. Areas (GSF)

All three inherit the same coordinate vocabulary: shape, placement, span and scale. A Family or Ship does not require a redundant Grid simply to hold nodes. An explicit Grid is useful when a separate geometric subdivision is required, including a miniature subdivision within a cell.

The root of a document is one area and must have a positive shape. It can set `symbols` for the entire schematic. Placement, span, and scale belong to nested areas. Area labels can exceed three characters. A nested area may contain other areas or ICF nodes.

### 5.1 Families and recursive Ships

A Family groups components by concern. It does not perform computation or establish a mandatory contractual interface. A Ship, by contrast, creates a scope with an explicit perimeter.

```text
msn "1.2.0"

ship auth {
  shape: [2, 1]

  input login
  output database

  family core {
    at: [0, 0]
    shape: [1, 1]

    f timeout {
      at: [0, 0]
      kind: timeout

      c handler {
        kind: handler
        effect: rx
        entity: User
      }
    }
  }

  family persistence {
    at: [1, 0]
    shape: [2, 1]

    i repository {
      at: [0, 0]
      kind: repository
      effect: rw
      entity: User
    }

    c adapter {
      at: [1, 0]
      kind: adapter
      effect: rw
      entity: User
    }

    repository -> adapter
  }

  login -> core.timeout

  core.timeout -> persistence.repository {
    tau: qry("User")
    send: 100
    recv: 200
  }

  persistence.adapter -> database
}
```

![Auth Ship, families, inline wrapper and query channel.](assets/auth-v120.svg)

*Auth Ship, families, inline wrapper and query channel.*

In this example, the two families organize behavior and persistence. The handler is wrapped by a timeout. The repository is an interface; the SQL-facing adapter is concrete. The query has an offered rate of 100 and an allocated receive capacity of 200 packets/s, hence a positive normalized capacity margin.

### 5.2 Boundary pins

Ship declarations use `input name` and `output name`, optionally followed by a property block containing label, sub, effect and entity. The renderer draws a filled circular perimeter pin with the text IO. Input pins are positioned on the left, output pins on the right. The invocation arrows represent initiation, not all packet directions; a response can travel in the opposite direction. The role does not force every trace to point one way.

Pins are not independently positioned grid children and do not consume a grid cell. Names share the Ship's local namespace with other children. Traces crossing into a Ship from outside must use its declared pins; nested Ships do not expose their internals transitively. A Ship area itself cannot be a trace endpoint.

```text
msn "1.2.0"

ship application {
  shape: [2, 2]

  input ingress
  output egress

  ship auth {
    at: [0, 0]
    shape: [2, 1]
    input in
    output out

    f guard {
      at: [0, 0]
      kind: timeout
      c hd { kind: handler }
    }
    c sv { at: [1, 0] kind: service }

    in -> guard -> sv -> out
  }

  ship booking {
    at: [1, 0]
    shape: [2, 1]
    input in
    output out

    f lim {
      at: [0, 0]
      kind: rate_limit
      c hd { kind: handler }
    }
    c sv { at: [1, 0] kind: service }

    in -> lim -> sv -> out
  }

  ship payment {
    at: [0, 1]
    span: [2, 1]
    shape: [2, 1]
    input in
    output out

    f brk {
      at: [0, 0]
      kind: breaker
      c hd { kind: handler }
    }
    c ad { at: [1, 0] kind: adapter }

    in -> brk -> ad -> out
  }

  ingress -> auth.in
  auth.out -> booking.in
  booking.out -> payment.in
  payment.out -> egress
}
```

![Recursive application Ship with boundary-to-boundary communication.](assets/recursive-v120.svg)

*Recursive application Ship with boundary-to-boundary communication.*

The same abstraction works for an application, service, module, or smaller contractual subsystem. There is no mandatory one-input rule in the MSN engine, and no imposed microservice deployment size.

## 6. Spatial geometry and fractal scales

A parent area with shape $(W,H)$ accepts positioned children with $0\le x$, $0\le y$, positive spans $(w,h)$ and $x+w\le W$, $y+h\le H$. Siblings must not overlap. Coordinates are zero-based, column then row, with origin at the top-left.

$$
(x_u+w_u\le x_v)\lor(x_v+w_v\le x_u)\lor
(y_u+h_u\le y_v)\lor(y_v+h_v\le y_u)
$$

Logical cell count is distinct from SVG extent. Tracks can grow to accommodate labels, nodes, and natural-scale children.

| Scale | Behavior |
| --- | --- |
| `expand` | Natural 1:1 child layout; parent tracks may expand |
| `iso` | Uniform aspect-preserving fit into available box |
| `aniso` | Adjust child track proportions to fill available box while using a uniform glyph scale |

Nested Families, Ships, and direct composite nodes default to `expand`. Ordinary nested Grids default to `iso` in this edition. Declare scale explicitly for portable intent.

```text
msn "1.2.0"
family scaleLab {
  shape: [3, 1]
  grid isoBox {
    at: [0, 0] shape: [4, 2] scale: iso
    c a { at: [0, 0] kind: handler }
    c b { at: [3, 1] kind: service }
    a -> b
  }
  grid anisoBox {
    at: [1, 0] shape: [2, 4] scale: aniso
    c a { at: [0, 0] kind: handler }
    c b { at: [1, 3] kind: service }
    a -> b
  }
  grid expandBox {
    at: [2, 0] shape: [2, 1] scale: expand
    c a { at: [0, 0] kind: handler }
    c b { at: [1, 0] kind: service }
    a -> b
  }
  isoBox.b -> anisoBox.a
  anisoBox.b -> expandBox.a
}
```

![ISO, ANISO and EXPAND layouts with cross-scale traces.](assets/scales-v120.svg)

*ISO, ANISO and EXPAND layouts with cross-scale traces.*

For ordinary scaled areas, let $(W_c,H_c)$ be native child dimensions and $(W_p,H_p)$ the available parent rectangle. Then

$$
s=\min(1,W_p/W_c,H_p/H_c).
$$

For iso the scaled box is centered. For aniso local track dimensions are recomputed so the uniform scale fills the available rectangle. For micro-composites the available rectangle is the inner die after annotation bands and padding. At deeper levels world scale is the product of local scales:

$$
S_k=\prod_{j=1}^{k}s_j.
$$

The SVG transform hierarchy preserves local coordinates and metadata such as `data-scale-mode`, `data-scale` and `data-world-scale`. The Scale Navigator in Studio uses this hierarchy. Large grids beyond 64 rows or columns use uniform sparse track representation and lightweight pattern guides; the engine still stores and validates actual components and routes. Large sparse geometry is not a promise of unbounded runtime, memory, nesting or numerical precision. These SVG units are abstract, not physical nanometers.

## 7. Edges and traffic

Edges connect nodes or Ship pins. They are declared in an area or a composite scope. A trace can be chained; each pair is a separate edge.

### 7.1 Packets and channels

A trace may contain a label and zero or more declared logical channel annotations. For a simple directed trace, `tau`, `send` and `recv` can be specified directly. For directional channels use `fwd { ... }` and/or `rev { ... }`. A headless trace with rates requires explicit channel blocks. Do not mix the direct metadata form and explicit channel blocks on one trace.

| Packet kind | Meaning |
| --- | --- |
| req / res | Request / response |
| cmd / qry | Command / query |
| de / ie | Domain event / integration event |
| data / msg / sig | Data / message / signal |

The engine accepts aliases and custom packet kinds. A packet can be named at document scope with `tau name { kind: de label: "BookingCreated" }` and referenced later, or declared inline with `tau: cmd("Book")`. The optional parameter may be an identifier or quoted string, at most 28 characters. This identifies the traffic type, not its serialized byte size.

```text
msn "1.2.0"
tau booked { kind: de label: "BookingCreated" }
grid channels {
  shape: [3, 2]
  c caller { at: [0, 0] kind: service }
  c booking { at: [1, 0] kind: handler cap: 200 }
  i events { at: [2, 0] kind: event }
  c peer { at: [0, 1] kind: service }
  f dispatch { at: [1, 1] kind: dispatcher }
  c sink { at: [2, 1] kind: worker }
  caller -> booking {
    fwd { tau: cmd("Book") send: 200 recv: 150 }
    rev { tau: res("Booking") send: 100 recv: 200 }
  }
  booking ..> events { tau: booked send: 100 recv: 100 }
  peer -- dispatch { fwd { tau: qry("Order") send: 50 recv: 75 } }
  dispatch .. sink { fwd { tau: msg("Job") send: 20 recv: 0 } }
}
```

![Directional logical channels, packet labels and signed capacity weights.](assets/channels-v120.svg)

*Directional logical channels, packet labels and signed capacity weights.*

Packet subscripts, endpoint rates, and signed capacity weights render as compact unboxed text. Studio can hide packet and rate annotations independently or enable capacity-state coloring.

### 7.2 Reference scope

Names are unique inside their local containment scope. Siblings and Ship pins cannot share a name. The first segment of a bare or dotted reference resolves from the innermost scope outward, then by unique global name. A local match takes precedence over a same-named root component. Each remaining segment resolves as a member of the preceding one. Ambiguous global names and missing members produce diagnostics.

The root's identifier is registered as the root, but its immediate children's paths are normally root-relative. Legacy refinement and wrapper member forwarding have special handling. Resolution does not grant permission to cross a Ship or wrapper boundary.

### 7.3 Walks

A walk declares an ordered packet route over the schematic's existing traces. Place it inside a `grid`, `family`, or `ship` and give it a unique name within the document. Use at least two node or Ship pin references in `path`. Each consecutive pair must have a traversable trace. A walk can revisit nodes and traces and can return to its first waypoint.

```msn
msn "1.2.0"

grid inventory {
  shape: [2, 1]
  c reserve { at: [0, 0] kind: service }
  i stock { at: [1, 0] kind: repository }

  reserve -- stock {
    fwd { tau: qry(Stock) }
    rev { tau: res(Stock) }
  }

  walk stock_check {
    label: "Stock check and reply"
    path: [reserve, stock, reserve]
  }
}
```

In the example, the outbound hop carries `qry(Stock)` and the return carries `res(Stock)`. The `--` and `..` traces allow either direction. For a directed trace (`->` or `..>`), declare a `rev` channel to use it in reverse. Waypoints follow the same reference scope as trace endpoints.

If parallel traces make a hop ambiguous, put `via` and the trace operator after that hop's destination, as in `[reserve, stock via --, reserve via --]`. You can also add `tau: qry(Stock)` to a walk to identify a packet and help select a uniquely matching channel. With a walk-level `tau`, the player keeps that packet label across hops. Without it, the player shows each hop's channel packet when one is defined.

In Studio, select **MSN v1.2.0**, then load **Walks (Booking and Inventory)** from **Examples** or render your own schematic. Pick a route in the diagram's **Walk** menu. The route highlights in the schematic palette. **Play** moves the packet from the source exit across the trace to the destination entry. Use the previous and next buttons or the slider to inspect each of those three steps per hop.

### 7.4 Quantized packets on a shared timeline

A quantized packet carries a quantity $q$ of logical units $\tau$. One dot can represent 500 requests. A timed walk groups one or more paths $P_i$, each with its own packets $\mathcal{T}_i$. Studio selects one walk at a time. All packets in that walk use the same clock $t$, in seconds, even when they start at different times or follow different paths.

```msn
walk morning_peak {
  label: "Morning peak"

  path checkout {
    waypoints: [web, service.ingress, service.charge, receipt, result]
    packet launch { quantity: 500 at: 0 tau: req(Checkout) }
    packet follow_up { quantity: 80 at: 0.5 }
  }

  path retries {
    waypoints: [retry, service.charge, receipt, result]
    packet retry_batch { quantity: 60 at: 1.4 tau: cmd(RetryPayment) }
  }
}
```

- Each named path needs at least two waypoints and one packet. Names are unique within the walk for paths and within the path for packets. Use the same waypoint references and `via` qualifiers as the step-by-step syntax.
- `quantity` is a positive integer. `at` is a launch time in seconds and defaults to zero. The optional packet-level `tau` labels the batch throughout its journey. Walk-level `tau` still disambiguates parallel traces and acts as a fallback packet label. A walk uses either the original `path: [...]` form or named paths.
- A modeled hop takes 1.14 seconds across exit, trace, and entry. The hop duration is a playback convention independent of how long the trace looks. A node without `cap` adds no processing delay.
- A node with positive capacity $\mu$ serves one whole packet at a time for $q/\mu$ seconds. Requests that arrive while it is busy wait in arrival order, across all paths in the selected walk. Exact arrival ties follow path and packet declaration order. A node with `cap: 0` cannot process the packet. Channel `send` and `recv` still describe static design rates.
- Set `back` to bound the sum of the quantities waiting at a node, excluding the packet in service. The node rejects a whole arriving packet if it would overfill that buffer. Set `delay` to reject a queued packet when its maximum wait expires. A packet leaves the queue when it starts processing or times out, freeing its space. In Walk, each limit applies when declared.
- Studio colors each packet separately. Waiting, blocked, and rejected packets appear at the incoming trace and mark the node as a hotspot. Batches in service show their processing time in the timeline. The **Walk time** slider scrubs all packets and highlights together. The arrow buttons jump between events. A rejection is instantaneous in the model. Its short visual cue is part of the playback.

In **Quantized Walks (Checkout Peak)**, `service.charge` has `cap: 250`. The 500-unit packet arrives at $t=2.28$ s and finishes processing at $t=4.28$ s. By $t=3$ s both later packets are queued. The 60-unit retry arrived before the 80-unit follow-up and is served first. Try **Off peak** to compare a 40-unit packet without a hotspot.

In **Admission limits**, the first batch takes 3 s to process. A 60-unit retry times out after 2 s of waiting. While it waits, the 150-unit buffer has too little room for the next batch of 100, which is rejected on arrival. A later batch can use the space released by the timeout.

**Mode** selects Walk or Flow. Walk uses discrete packets and a shared time slider.

### 7.5 Flow and injected current

A `flow` declares a group of named paths carrying continuous logical current. Each path sets a default `current` in $\tau/s$ and uses `waypoints` to follow existing traces. In an HTTP schematic, one $\tau$ can stand for one request. In **Mode → Flow**, enable or disable paths and edit their current to compare scenarios. Moving dashes and arrows show current direction on active traces. At a hotspot, amber tiles stack beside the incoming trace to represent a queue and red tiles drop beside it to represent immediate rejection. These looping indicators illustrate the state of the scenario.

```msn
flow waiting {
  label: "Queue and timeout"
  path website {
    waypoints: [web, ingress, processor, done, queued]
    current: 3
  }
  path retries {
    waypoints: [retry, ingress, processor, done, queued]
    current: 4
  }
}
```

| Property | Unit | Effect |
| --- | --- | --- |
| `cap` | $\tau/s$ | Maximum processing rate at a concrete or flow-control node |
| `back` | $\tau$ | Maximum quantity waiting in the node's buffer |
| `delay` | seconds | Maximum permitted wait before capacity rejection. Defaults to 2 s |
| `limit` | $\tau/s$ | Maximum rate admitted by an `f` node with `kind: rate_limiter`. The excess is rejected immediately |

A node without `cap` adds no processing limit. With `cap`, the effective buffer is the smaller of `back` and `cap × delay`. Omitting `back` uses `cap × delay`. At `cap: 0`, `back: 0`, or `delay: 0`, there is no waiting buffer. A limiter around an inline child applies its admission rate before the child's processing policy.

For a steady arrival rate above capacity, the node forwards at most its capacity. The queue grows at the excess arrival rate until it reaches the effective buffer limit. The hotspot reports the growth rate, maximum wait, time to fill from empty, and the excess rate rejected once the wait limit or buffer is reached. Time to fill is an estimate under constant input. For `7 τ/s` offered at `cap: 5` with an effective buffer of `10 τ`, the queue grows at `2 τ/s`, takes 5 s to fill, and caps the estimated wait at 2 s. A limiter of `5 τ/s` rejects `2 τ/s` immediately at the same offered rate.

Flow shares each node's capacity across all active paths and divides the outgoing current in proportion to the incoming rates. The paths in a single Flow must form an acyclic network. Its inputs are steady scenario values, and its estimates are distinct from Walk's packet-by-packet timeline. Trace-level `send` and `recv` continue to describe static channel rates.

## 8. Capacity mathematics

Capacity metadata is static design information, not measured throughput. For a logical channel let $s$ be the offered send demand and $r$ the allocated receive capacity, expressed in packets per second ($\tau/s$). Both are nonnegative and optional. Missing information is distinct from zero.

When both are declared, the engine computes

$$
\Delta=r-s,\qquad
a=\max(0,s-r),\qquad
u=\max(0,r-s).
$$

$$
w=\begin{cases}0&s=r=0\\(r-s)/\max(r,s)&\text{otherwise}\end{cases}
\qquad -1\le w\le 1.
$$

For $r>0$, utilization $\rho=s/r$. Both zero is idle with $\rho=0$; positive demand and zero receive capacity produces a blocked state with infinite utilization represented explicitly in the model.

| Send | Receive | Weight | State |
| ---: | ---: | ---: | --- |
| omitted | omitted | — | unspecified |
| 100 | omitted | — | partial |
| 0 | 0 | 0 | idle |
| 100 | 100 | 0 | equilibrium |
| 100 | 200 | +0.50 | spare |
| 200 | 150 | −0.25 | deficit |
| 20 | 0 | −1.00 | blocked |

For a concrete or flow-control node with an explicit `cap`, the engine sums incoming declared receive allocations (reversing channel destination for rev) and warns if their sum exceeds the node ceiling.

$$
\sum_{e\in E_{\mathrm{in}}(v)}r_{v,e}\le\mu_v.
$$

Compare only allocations in compatible units and for a genuinely shared resource. An absent cap means there is no declared shared ceiling. The engine does not propagate demand through the graph, infer queue evolution, prove end-to-end throughput, or implement a scheduler. The reported accumulation is a potential rate deficit, not a measured number of queued items.

Warnings include `capacity_deficit`, `capacity_blocked` and `vertex_capacity_exceeded`. They are non-fatal engine analysis results; MSU may treat them as failures with `--strict-capacity`.

## 9. Complete schematics

### 9.1 Booking

Booking uses a Ship perimeter, a transaction wrapper with a concrete adapter inside it, and synchronous and asynchronous packet edges. The root enables vector symbols and the incoming handler selects its letter. The command from the validator to the service carries both send and receive rates.

![Booking Ship with a letter-marked handler, vector symbols, and a transaction wrapper.](assets/booking-v120.svg)

### 9.2 Walks

The Booking and Inventory demo follows a request across a Ship boundary, into a nested service grid, out to Inventory and back, and finally to the response pin. The second walk repeats the Inventory round trip on the same physical trace. It uses a walk-level packet label throughout.

![Booking and Inventory with the traces used by both walks.](assets/walks-v120.svg)

### 9.3 Quantized Checkout

A checkout service with two entry paths shares the same charge capacity. Load **Quantized Walks (Checkout Peak)** to compare the peak and off-peak schedules.

![Checkout service with an ingress path and a retry path sharing the charge node.](assets/quantized-walks-v120.svg)

### 9.4 Flow checkout

In **Flow (Checkout Current)**, enable both entry paths and compare **Queue and timeout** with **Rate limiter**. In both scenarios the steady current delivered downstream is `5 τ/s`.

![Two checkout scenarios with the same offered current.](assets/flows-v120.svg)

### 9.5 Microshop (historical)

The Microshop schematic shows how the v0.4.0 edition describes a larger architecture. Select the matching engine edition in Studio to explore its interior.

![Microshop architecture: official v0.4.0 example.](assets/microshop-v040.svg)

*Microshop architecture: official v0.4.0 example.*

The example catalog evolves independently of the specification; examples in this edition's tagged source remain reproducible even when the live catalog adds more examples later.

## 10. Lexical and syntactic reference

MSN uses Go's `text/scanner` for identifiers, integers, floats, quoted strings and comments. Whitespace separates tokens; braces delimit scopes. Strings are double-quoted with Go-style escapes; line and block comments are supported. Trace operator characters must be adjacent. Positions use signed integer pairs, with bounds checked semantically. Rates and capacities are nonnegative numbers. The version directive accepts a three-part semantic version with optional leading v.

The EBNF describes the canonical v1.2.0 syntax. The parser also accepts historical syntax and aliases. Validation applies structural constraints including positive shape, positioned children, and wrapper exclusivity.

~~~ebnf
document       = { version | tau-definition }, area, EOF ;
version        = "msn", string ;  (* at most once *)
tau-definition = "tau", identifier, "{", { tau-property }, "}" ;
tau-property   = "kind", ":", identifier
               | ("label" | "param"), ":", string ;

area           = area-kind, identifier, "{", { area-item }, "}" ;
area-kind      = "grid" | "family" | "ship" ;
area-item      = area | node | pin | trace | walk | flow | area-property ;
walk           = "walk", identifier, "{", { walk-property }, "}" ;
walk-property  = "label", ":", string | "tau", ":", packet
               | "path", ":", waypoints | named-path ;
named-path     = "path", identifier, "{", { path-item }, "}" ;
path-item      = "waypoints", ":", waypoints | quantized-packet ;
quantized-packet = "packet", identifier, "{", { packet-property }, "}" ;
packet-property  = "quantity", ":", integer | "at", ":", number | "tau", ":", packet ;
waypoints      = "[", reference, ",", waypoint, { ",", waypoint }, [ "," ], "]" ;
waypoint       = reference, [ "via", operator ] ;
flow           = "flow", identifier, "{", { flow-item }, "}" ;
flow-item      = "label", ":", string | flow-path ;
flow-path      = "path", identifier, "{", { flow-property }, "}" ;
flow-property  = "waypoints", ":", waypoints | "current", ":", number ;
pin            = ("input" | "output"), identifier,
                 [ "{", { pin-property }, "}" ] ;
pin-property   = ("label" | "sub"), ":", string
               | ("effect" | "entity"), ":", scalar ;

node           = node-kind, identifier, "{", { node-item }, "}" ;
node-kind      = "i" | "c" | "f" ;
node-item      = node | area | trace | node-property ;
area-property  = layout-property | "symbols", ":", boolean ;
layout-property = "label", ":", string
               | ("shape" | "at" | "span"), ":", pair
               | "scale", ":", scale ;
node-property  = layout-property
               | "sub", ":", string
               | "kind", ":", identifier
               | "symbol", ":", boolean
               | ("effect" | "entity"), ":", scalar
               | "port", ":", ("in" | "out")
               | "cap", ":", number
               | ("back" | "delay" | "limit"), ":", number
               | "stack", ":", stack
               | "wraps", ":", reference ;

trace          = reference, trace-step, { trace-step } ;
trace-step     = operator, reference, [ ":", string ],
                 [ "{", { trace-property }, "}" ] ;
operator       = "->" | "--" | "..>" | ".." ;
trace-property = "label", ":", string | channel-property | channel ;
channel        = ("fwd" | "rev"), "{", { channel-property }, "}" ;
channel-property = "tau", ":", packet
                 | ("send" | "recv"), ":", number ;
packet         = identifier, [ "(", [ scalar ], ")" ] ;
reference      = identifier, { ".", identifier } ;
pair           = "[", integer, ",", integer, "]" ;
scalar         = identifier | string ;
boolean        = "true" | "false" ;
scale          = "iso" | "aniso" | "expand" ;
stack          = "left" | "right" | "top" | "bottom" | "up" | "down" ;
~~~

Pins belong to Ships. The root area may set `symbols`, and ICF nodes may set `symbol`. Omit `at` and `span` on the root and inline wrapper children. Shape belongs to areas or composites. Stack requires an inline child. Port belongs to interfaces and cap belongs to concrete or flow-control nodes. Declare a composite's shape before its children. The reference implementation defines the exact lexical forms and diagnostics.

## 11. Validation and diagnostics

Parsing and validation are independent of visual theme. Examples of errors include:

| Invalid design | Reason |
| --- | --- |
| Root with at, span or scale | Root establishes the coordinate system |
| Missing or nonpositive shape | Layout requires positive dimensions |
| Child outside bounds or overlapping sibling | Invalid placement |
| Duplicate name in local scope | Ambiguous identity |
| Unknown or ambiguous reference | Endpoint cannot be resolved |
| Trace to an area or itself | Invalid communication endpoint |
| Duplicate trace identity | Redundant relation with same endpoint/operator/channel signature |
| Walk without a traversable trace between two waypoints | Choose consecutive connected endpoints in the permitted direction |
| Ambiguous walk hop | Use `via` or specify a matching packet to identify one channel |
| Named path without a packet or an explicit positive quantity | Every path must submit at least one quantized packet |
| Mixed step-by-step and named paths in a walk | Choose one walk syntax per declaration |
| External trace directly into a Ship's interior | Violates the perimeter |
| External trace directly to an enclosed wrapper child | Bypasses the wrapper |
| Inline wrapper chain ending in a flow-control node | In MSN 1.2.0, use an interface or concrete core |
| Invalid effect or stack | Unsupported annotation |
| `symbols` outside the root area or `symbol` outside an ICF node | Visual setting is in the wrong scope |
| A non-boolean visual setting | Use `true` or `false` |
| Negative capacity or rate | Invalid capacity metadata |
| Implicit directional rates on a headless trace | Explicit channels required |
| Mixing direct and explicit channel fields | Ambiguous channel declaration |
| Old keywords op, ct, a, b in explicit 0.4 | Use ICF spelling |

Node labels are limited to three Unicode characters, subtitles to 28, entities to 20, trace labels to 24, and packet parameters to 28. Ship pins have their own label/entity checks. A wrapper cycle through reference wrapping is rejected. Diagnostics carry a source position when available. Capacity warnings are returned separately from parsing errors.

## 12. Rendering, inspection and execution

The reference renderer measures and places nested layouts, computes transforms, and routes traces orthogonally with PCB-style routing. SVG carries semantic data attributes for node identity, family, kind, effect, entity, pin role, scale, and edges. Native and WASM builds share the Go implementation. The analysis model includes root, engine and notation versions, nodes, edges, channel analyses, resolved walk hops, packet timelines, and warnings. A standard subkind's node record carries its canonical `kind` and human-readable `kindDescription`.

| Render dimension | Values / default |
| --- | --- |
| routing | rounded (default), chamfer, sharp |
| arrows | sleek (default), open, classic, diamond |
| crossings | hop (default), gap, plain |
| board | pcb (default), dots, grid, clean |
| density | compact, balanced (default), spacious |
| subtitles, pads, guides | enabled by default |
| showPackets, showRates | enabled by default |
| capacityColoring | disabled by default |
| traceWidth | 1.0–3.5, default 1.9 |
| cornerSize | 4–18, default 10 |

These are rendering options, not MSN source properties. The inherited palette used for this specification allows MSD's copper themes to determine presentation.

Studio Live provides version selection, vector zoom, and semantic inspection. To preview the engine checkout before tagging, run the MSU development workflow from `sdk/toolkit/msu`. [Hosted Studio Live](https://studio.microships.org/live/).

~~~sh
node bin/msu.js live --engine-dir ../msn-engine --studio-dir ../msn-studio
node bin/msu.js vet ../msn-examples/v1.2.0/quantized-walks.msn --engine-dir ../msn-engine --json
~~~

Managed installs require an Engine tag and a Studio release that declares support for the edition. With those prerequisites, use `msu tags`, `msu add v1.2.0`, and `msu select v1.2.0`, then `msu render`, `msu vet`, or `msu live`. MSU, Engine, and Studio have independent release versions.

## 13. Edition compatibility and limits

Begin schematics for this edition with `msn "1.2.0"`. The `f` keyword means Flow Control in this edition and in explicit 0.4.x. Earlier notation used it for factories.

| Edition | Canonical model |
| --- | --- |
| 0.1.0 / 0.2.0 | Earlier grid-centric notation, i/c/a/ct/f/b |
| 0.3.0 | i/c/op/ct; typed packets, rates and capacity analysis |
| 0.4.0 | ICF + GSF, IO pins, direct composition, onion stacks, micro-composites |
| 1.0.0 | Canonical subkinds, letter and vector marks, visual settings, and lexical-first references |
| 1.1.0 | Packet walks over existing traces, with route playback in Studio |
| 1.2.0 | Semicircular interface wrappers, quantized Walks, and continuous Flow scenarios with queues, timeouts, and rate limits |

When migrating earlier notation, use `c` with the appropriate kind for adapters, mappers, factories, and builders. Use `f` for controllers and operators that regulate flow. When moving from v0.4.0 to v1.0.0, check references whose first segment is shared by a local component and a root component. Run historical schematics with their exact engine edition. The published documentation selector lists editions with their own documentation tags.

MSN describes architecture. Walk timelines model traffic under the declared quantities and capacities. They do not execute the system or measure runtime traffic. SVG scale is abstract. The code's validation and renderer are authoritative where this descriptive reference and the parser differ. Future protocol formalization, arbitrary perimeter sizing, more detailed behavioral analyses and relation indexing are separate work.

## 14. Reproducibility

- Reference implementation and regression fixtures. [MSN Engine](https://github.com/microships/msn-engine).
- Booking, the ontology laboratory, Walks, and historical schematics. [MSN Examples](https://github.com/microships/msn-examples).
- HTML and PDF compiler. [MSD](https://github.com/microships/msd).

Build the figures using the exact reference engine, then compile with MSD. The version builder generates HTML/PDF for this checkout and previously published documentation tags. Studio Site consumes those static artifacts without modifying its private runtime catalog or database.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
