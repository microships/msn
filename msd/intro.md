# Microship Schematic Notation

**MSN 2.0.0 — Spatial Incidence · Specification draft**

Software engineered as circuitry.

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.

> **Status.** This is a proposed common language specification for the Render and Live engines, not an implemented or released edition. The canonical syntax, validation and migration rules below are targets for both implementations. Neither existing engine is claimed to accept this edition. Engine, Studio and MSN releases remain independently versioned. MSP 0.1.1 is the historical protocol baseline; this draft does not amend that protocol. The complete previous descriptive reference is preserved in [MSN 1.2.0](https://github.com/microships/msn-specs/blob/a376b0f158ebf773c685c2ef48eb59bf04bb7cd7/msd/intro.md); its generated figures are historical, not evidence of 2.0.0 support.

## 1. Ontology from first principles

MSN describes software as spatially situated entities and explicit relations. Space is not a node family. Containment is not communication. The geometric representation of a component is not its operational behavior.

The model separates coordinate spaces, cell allocations, areas, functional vertices, pins and edges.

$$
\mathcal M=(\mathcal S,\mathcal A,\mathcal V,\mathcal P,\mathcal E)
$$

| Concept | Meaning |
| --- | --- |
| Space | Discrete coordinate frame in which cells exist |
| Cell | Unit of allocation in a particular space |
| Area | Named allocation of cells; may be empty, shared or independently subdivided |
| Vertex | Functional identity classified as I, C or F; may be atomic or realized by an area |
| Pin | Named potential incidence point attached to an entity |
| Edge | Actual relation between endpoints in a scope |

A cell is a spatial unit, not a graph vertex. An area's cells exist whether or not occupied. A vertex occupies a nonempty allocation; an area can enclose other allocations or become a functional vertex itself. The sets of area identities and functional vertex identities are not disjoint: an ICF area has both capabilities without duplicating its identity.

$$
\nu:\mathcal A\cup\mathcal V\longrightarrow\{\bot,I,C,F\}
$$

Here $\bot$ denotes neutral spatial organization. Atomic vertices must have ICF nature; areas may be neutral or typed. A neutral area with pins has an explicit connectivity boundary but is not thereby assigned an ICF nature.

![Cells, vertices and areas](assets/spatial-cells-draft.svg)

There is no fundamental Ship, Grid, Family or Composite family in this model. Grid is a coordinate representation. A family is an organizational use of an area. A ship is an area used as a contractual boundary. Composite is a derived capability of an area with local space, including an empty local space; a typed composite vertex is a local area with ICF nature.

## 2. Spaces, cells and areas

### 2.1 Discrete coordinates and allocation

A finite two-dimensional space is the integer lattice

$$
S(W,H)=\{(x,y)\in\mathbb Z^2:0\le x<W,\ 0\le y<H\}.
$$

The origin is top-left; x is column, y is row. A rectangular allocation at $(x,y)$ with span $(w,h)$ contains all cells in $[x,x+w)\times[y,y+h)$. Positive integer spans are required. The default span is $[1,1]$; the root has no parent allocation.

Exclusive allocations of atomic vertices and independently owned local areas cannot overlap in the same space. Their rectangles must lie within the parent shape. Shared areas are non-exclusive overlays, may overlap occupied cells or other shared areas, and must remain within the parent shape. A shared area is not a second owner of its members.

For two exclusive allocations u and v, validity requires at least one separating axis:

$$
(x_u+w_u\le x_v)\lor(x_v+w_v\le x_u)
\lor(y_u+h_u\le y_v)\lor(y_v+h_v\le y_u).
$$

This edition's canonical spatial profile uses rectangular cell sets. Curved and diagonal contours do not imply nonrectangular occupancy. Arbitrary cell masks are outside this draft.

### 2.2 Shared and local space

An area has a spatial mode independent of its nature, label, pin count and occupancy.

| Capability | Shared area | Local area |
| --- | --- | --- |
| Parent allocation | Non-exclusive | Exclusive (except root) |
| Coordinate frame | Parent | Own integer space |
| Membership | Derived full containment of direct non-shared siblings | Explicit owned children |
| Shape | Inherited from parent; no independent shape | Required positive shape |
| Transform | Parent projection, no additional map | Identity, iso or aniso |
| Pins | Parent-scope face | Inner and outer faces (root: inner only) |
| Routing obstacle | No | Conservative parent allocation |

![Shared area and independently subdivided area](assets/spatial-spaces-draft.svg)

Shared membership is geometric, non-owning and potentially overlapping. Partial overlap does not make a member. Shared areas cannot own positioned children or scoped traces. Move/resize changes membership, not member coordinates; deleting the shared area does not delete its members. A shared area is a named object in its parent's namespace and can itself carry pins or ICF nature.

A local area owns a coordinate frame and can recursively contain any number of positioned entities, including zero. A single parent cell can therefore contain a new space of many microcells. Local containment is a rooted tree; shared membership is an additional derived relation, not a second tree. Edge cycles do not imply containment cycles.

The root is exactly one local area and establishes the document's coordinate frame.

### 2.3 Canonical syntax

The keyword `area` introduces the same entity in either spatial mode. Its independent `nature` property is optional. Atomic vertices use `i`, `c` or `f` and cannot own a shape; to refine one spatially, use an area with the corresponding nature. The following examples are proposed 2.0.0 source, not generated from an existing engine.

~~~msn
msn "2.0.0"
area board {
  space: local
  shape: [8, 6]

  area group {
    at: [0, 0]
    span: [3, 3]
    space: shared
  }

  c handler { at: [1, 1] kind: handler }
  i repository { at: [2, 1] kind: repository }
  handler -> repository

  area checkout {
    at: [4, 0]
    span: [3, 3]
    space: local
    shape: [8, 8]
    scale: iso
    nature: c
    kind: service

    c validator { at: [1, 1] kind: validator }
    f retry { at: [4, 1] kind: retry }
    validator -> retry
  }
}
~~~

The shared area groups handler and repository without reparenting either. Checkout is a typed local area, hence a concrete composite vertex. Both areas have an independent identity. Omitting every member from checkout leaves a valid empty composite.

For canonical 2.0.0, declare the space mode explicitly, the shape on a local area, and scale on every nested local area. Shared areas prohibit shape and scale. Root prohibits at, span and scale. No default expansion or implicit change of coordinate frame is inferred from ICF nature.

## 3. Functional nature (ICF)

### 3.1 Nature and morphology are orthogonal

| Nature | Meaning | Canonical visual convention |
| --- | --- | --- |
| I | Interface, contract or abstraction | Curved |
| C | Concrete computation or implementation | Orthogonal |
| F | Flow regulation or control | Diagonal |
| Neutral | Unclassified area | Rectangular neutral boundary |

![ICF nature on atomic vertices and areas](assets/spatial-icf-draft.svg)

ICF determines semantic classification, not whether an entity contains cells or has pins. Atomic forms use a circle, square or diamond; area forms use an ellipse, rectangular contour or diamond within the allocation. A square diamond has diagonal sides at 45 degrees to local axes; an anisotropic projection can distort those screen angles. An identity local area retains a rectangular spatial boundary for exact cell correspondence; a semantic badge or outline accent identifies its nature. Semantic identity is never inferred from pixels.

A typed area has the same semantic metadata vocabulary as an atomic vertex of its nature. It may be shared, local, empty or populated. A local area with no nature remains a spatial composite but is not a functional ICF vertex. A shared typed area is a vertex with non-owning membership, not an independent coordinate space.

### 3.2 Semantic subkinds

A node’s semantic identity is the pair (family, subkind). The `kind` property takes a semantic identifier. Write full identifiers in new schematics. The renderer uses single-letter marks that are unique within a family. The surrounding circle, square, or diamond distinguishes families that reuse the same letter.

Historical aliases such as `repo`, `rate_limit`, and `tx` migrate to `repository`, `rate_limiter`, and `transaction`; canonical 2.0.0 source uses full identifiers. Subkinds describe design intent and carry no execution behavior.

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

### 3.3 Metadata and representation

The existing ICF subkind vocabulary is retained. A vertex's optional effect is a subset of {r,w,x} and denotes declared Read, Write and Execute behavior. Effects are not permissions or inferred side effects. Entity is a domain annotation, not a schema. A kind is a semantic identifier, independent of visual representation. Custom kinds are permitted without implying runtime behavior.

| Property | Applies to | Meaning |
| --- | --- | --- |
| kind | Typed vertex or area | Optional semantic specialization |
| effect | Typed vertex or area | Canonical lowercase rwx subset |
| entity | Typed vertex or area | Domain annotation (up to 20 Unicode characters) |
| label | Entity or pin | Presentation text; vertex mark up to 3 Unicode characters, area/pin label up to 80 |
| sub | Entity or pin | Subtitle (up to 28 Unicode characters) |
| symbol | Typed vertex or area | Optional Boolean symbol override |
| symbols | Root | Default Boolean symbol selection, false if absent |
| cap, back, delay, limit | Eligible typed vertices | Traffic profile metadata |

Label overrides symbol; an explicitly empty label suppresses the mark. Otherwise an enabled standard vector symbol, canonical letter or custom-kind initial can be used. Nature and kind remain accessible without relying on colors or glyphs.

## 4. Spatial transformations and wrapping

### 4.1 The local-to-parent map

A local area is embedded in its parent by an axis-aligned affine map. Let the parent allocation have origin $(x,y)$ and span $(w,h)$; child shape is $(m,n)$.

$$
T(p)=t+D p,\qquad D=\operatorname{diag}(s_x,s_y),\quad s_x,s_y>0.
$$

Identity is exact: $m=w$, $n=h$, $D=I$, $t=(x,y)$. No padding or rescaling is allowed in the spatial map. ISO uses one scalar in parent-local axes; ANISO uses independent factors.

For ISO/ANISO, start from the allocated rectangle. Define the available content rectangle R by centering an inscribed rectangle with width/height factors (1,1) for neutral/C, $(1/\sqrt2,1/\sqrt2)$ for I, and $(1/2,1/2)$ for F. Inset R on each side by 8% of its smaller dimension. These are the canonical spatial embedding conventions proposed from Live's current layout; themes, labels and glyph sizes cannot alter the cell transform. For the resulting origin $(r_x,r_y)$ and dimensions $(r_w,r_h)$:

$$
\begin{aligned}
\text{iso: }&s_x=s_y=\min(r_w/m,r_h/n),\\
\text{aniso: }&s_x=r_w/m,\qquad s_y=r_h/n,\\
&t=(r_x+(r_w-ms_x)/2,\ r_y+(r_h-ns_y)/2).
\end{aligned}
$$

The inscribed rectangle protects all child cells from clipping at curved/diagonal boundaries. The parent occupancy remains rectangular even when the rendered contour is not. Shared areas have no child transform.

![Identity, isotropic and anisotropic local embeddings](assets/spatial-transforms-draft.svg)

For a chain of nested local spaces, compose maps in order from root to leaf:

$$
T_{\mathrm{root}\leftarrow k}=T_1\circ T_2\circ\cdots\circ T_k,
\qquad D_{\mathrm{root}\leftarrow k}=D_1D_2\cdots D_k.
$$

Camera zoom is a separate presentation transform. An ISO child of an ANISO ancestor can look anisotropic at screen scale. Finite precision, nesting depth and implementation resource limits must be diagnosed rather than described as literally infinite geometry.

### 4.2 Spatial wrapping is an explicit edit

Wrapping is the transformation of a shared area into an independently owned local area. It is not a new syntax family. The resulting source is an ordinary local area.

1. Select fully contained direct non-shared siblings. Reject partially intersecting exclusive allocations; shared overlays remain in the original scope.
2. Reparent selected entities, translating their origins by subtracting the area origin. Validate their new local shape and allocation.
3. Move internal edges to the new owner. Split crossing edges through explicit named boundary pins; preserve operator, endpoint direction, and channel metadata without silently duplicating traffic or capacities.
4. Revalidate references, pin incidence, manual routes, walks and flows. If a migration cannot preserve their meaning, reject it and require an explicit edit.

Wrapping is transactional. A neutral area can remain neutral or acquire ICF nature independently. Changing scale alone does not reparent anything. Flattening is a separate potential inverse editing operation; it is only safe where transformed allocations, boundary incidence and semantic metadata can be represented in the parent without ambiguity. Neither operation is required of a read-only renderer.

### 4.3 Behavioral wrappers are distinct

The 1.x inline onion stack expresses a behavioral layer around one underlying vertex. It is not a geometric grouping overlay and is not automatically equivalent to spatial wrapping. Preserve the ordered wrapper chain and the outer endpoint identity. In the optional Wrapper profile a typed atomic vertex may contain one explicitly marked `wrapped` ICF child, recursively, without at/span; no independent shape is introduced. An inline chain ends in an interface or concrete vertex. The outer layer remains the routed endpoint. The side of its stack is a visual preference, not an execution order. Reference wrappers retain a separate `wraps` relation to an eligible local concrete or flow-control vertex and must be acyclic; they cannot coexist with inline wrapping. An engine that lacks this profile must reject these constructs or preserve them losslessly without claiming behavioral analysis.

## 5. Pins and incidence

A pin is a named potential point of incidence, not an edge, not a cell, and not necessarily a functional vertex. It can exist with no incident edges. Every area or atomic vertex can declare pins.

$$
\deg(p)=d_{\mathrm{in}}(p)+d_{\mathrm{out}}(p)+d_{\mathrm{undirected}}(p).
$$

The incidence counts of a local area's inner and outer faces are distinct. A named local-area pin is **one logical identity with two scoped faces**; it is not two separate pins or an implicit extra communication edge. Root pins have no modeled outer face. Shared-area pins and atomic pins have only a parent-scope face.

![Pin identity and scoped incidence](assets/spatial-incidence-draft.svg)

| Role | Meaning |
| --- | --- |
| generic | No declared input/output contractual role (default) |
| input | Contract provided to the environment |
| output | Contract required from the environment |

Roles classify the boundary contract; they do not force every invocation arrow or packet to point one way. Responses can travel opposite initiation, as in 1.x. The generic role does not infer contract polarity. A Ship-like composition is a local area with explicit input/output pins; no mandatory one-input rule is imposed by MSN. MSP conformance is a distinct validation concern.

### 5.1 Pin syntax and placement

~~~msn
pin request { role: input side: west offset: 500 }
pin result { role: output side: east offset: 500 }
pin monitor { role: generic side: north offset: 250 }
~~~

A pin may omit its property block or individual placement fields. Side is north, east, south or west. Offset is an integer 1..999 in thousandths along the selected face; north/south measure left-to-right, east/west top-to-bottom in owner-local coordinates. If side/offset are omitted, placement is derived, and must not be treated as an extra edge or change pin identity. Input defaults west, output east; generic has no semantic side constraint. Explicit duplicate side/offset on one owner is invalid; geometric coincidence at contour seams may require renderer disambiguation. Named pin movement changes presentation intent, not its incident endpoint identity.

The inner face is on the local rectangular grid. The outer face uses the owner contour; conservative routing may use an additional lead to the rectangular envelope. A visual stub connecting faces represents identity, not an additional graph relation.

### 5.2 Names and scope

Names are case-sensitive identifiers. Each local scope has one namespace for its direct children and its own pins; each atomic/shared object has its own pin namespace. A trace is declared in a local area and references only endpoints visible in that area:

- A bare name resolves to the scope's own pin, or a direct typed vertex with no declared pins.
- A two-part name `child.pin` resolves to a direct child's declared pin (inner in the child scope, outer in the parent).
- A local typed area without declared pins may be referenced as a black-box vertex by its parent. This does not imply any connection to its interior. Once it has declared pins, use them explicitly, avoiding an ambiguous default endpoint.
- A neutral area is not a bare functional endpoint. Its named pins can be endpoints.
- Deep descendant references, implicit ancestor/global lookup, and bypassing a local boundary are not canonical 2.0.0 edge references.

Changing the coordinate scale does not change the scope. Shared membership does not introduce a namespace for its members. A child pin is visible only one boundary outward. Multiple levels require explicit incidence at each boundary. Paths used by an explorer or walk are not unrestricted edge endpoint references.

## 6. Edges and the communication graph

An edge belongs to the local area in whose coordinate space its endpoints are visible. Its operator encodes timing and initiation, not all information-flow directions.

| Operator | Timing | Initiation |
| --- | --- | --- |
| -> | Synchronous | Left initiates |
| -- | Synchronous | Either initiates |
| ..> | Asynchronous | Left initiates |
| .. | Asynchronous | Either initiates |

A synchronous request may have a reverse response channel. Named pins can participate in many incidences, subject to explicit contract or traffic constraints. A crossing is not a junction. A bend, anchor, bridge or visual boundary stub is not a semantic edge. Distinct parallel edges are possible with distinct explicit channel identities; indistinguishable duplicate trace declarations are rejected. Self-edges between identical endpoint faces are rejected; different pins of the same entity are distinct endpoints.

~~~msn
msn "2.0.0"
area application {
  space: local
  shape: [6, 3]
  pin request { role: input }
  pin result { role: output }

  area auth {
    at: [1, 0]
    span: [3, 3]
    space: local
    shape: [4, 2]
    scale: iso
    nature: c
    kind: service

    pin in { role: input side: west offset: 500 }
    pin out { role: output side: east offset: 500 }
    c handler { at: [0, 0] kind: handler }
    i repository { at: [2, 0] kind: repository }
    in -> handler -> repository -> out
  }

  request -> auth.in
  auth.out -> result
}
~~~

This source has three local traces inside auth and two in application. The in/out faces identify the same logical pins across both scopes. No direct reference to auth.handler is permitted from application.

## 7. Presentation and routing

A conforming implementation separates the document graph and local geometry from derived projection. An orthogonal router may use conservative exclusive allocations, symbol envelopes, pin leads, obstacle avoidance, channel spacing and hop bridges. Shared areas do not block routing. Different automatic paths do not change edge semantics; unresolved routing is a visible diagnostic, not grounds for deleting an edge.

An optional Geometry profile preserves explicit side selection on bare typed endpoints and manually authored orthogonal routes in a structured `geometry` trace block. Waypoints are integer pairs in eighth-cell coordinates in the owning area, including route terminals at their envelope/face coordinates when representable. Boundary leads and exact pin projection remain derived. Invalid manual geometry is diagnosed and may have an automatic visual fallback; its stored intent must not be dropped. Editors must either retain manual routes or explicitly reject edits that would lose them. Themes, zoom, toolbar and selection are host preferences, not language semantics.

The canonical model is equally useful to a declarative SVG renderer and an interactive editor. Render and Live may differ in rendering strategy, zoom, and optional supported profiles, but they must agree on core syntax, coordinate frames, identity, scope and incidence.

## 8. Traffic and analysis profiles

The 1.x traffic vocabulary remains part of the proposed language, rather than being discarded by the spatial reorganization. It is optional for a spatial-only implementation. A renderer/editor declaring profile support must preserve its fields and validate its rules. Unsupported profiles must be reported; an engine may retain an opaque/lossless construct for round trip only, explicitly without analysis. Silent stripping, including in comments, is not conformance.

### 8.1 Packets and directional channels

The unit $\tau$ is a logical information quantity, not a byte size. Preserve req/res, cmd/qry, de/ie, data/msg/sig packet kinds and named/custom packets. Named definitions are document-scoped. A label/parameter is at most 28 Unicode characters. A trace can use direct tau/send/recv metadata (directed operator) or explicit fwd/rev channel blocks, never both. A headless edge with directional rates requires explicit channels. Send and receive are nonnegative quantities per second; omission is different from zero. Explicit channels define traversability; for a directed edge a reverse traversal needs a rev channel.

~~~msn
area channels {
  space: local
  shape: [3, 1]
  c caller { at: [0, 0] kind: service }
  c handler { at: [1, 0] kind: handler cap: 200 }
  caller -> handler {
    fwd { tau: cmd("Book") send: 200 recv: 150 }
    rev { tau: res("Booking") send: 100 recv: 200 }
  }
}
~~~

### 8.2 Walk

A walk defines an ordered sequence of existing traversable traces; it does not create edges. Consecutive waypoints must be connected in the declared direction. Parallel ambiguous traces require a via operator or a uniquely matching packet. Scoped paths in a Walk may descend into local areas only through the same pin identity shared by its faces; they cannot bypass a boundary. A fully qualified waypoint path is resolved relative to the declaring local area; its individual hops must resolve to existing edges in their owning scopes. A bare typed area without pins is a black box, not an implied internal route. Pin face transition does not add a communication hop.

The step-by-step syntax uses path with at least two waypoints. The timed variant declares named paths with at least two waypoints and one or more named packets; each packet has positive integer quantity and nonnegative launch time (default zero). The variants cannot be mixed. Paths may revisit vertices/edges. As in MSN 1.2.0, the nominal playback hop duration is 1.14 seconds, independent of geometric length and display scale; a modeled pin transition adds zero duration. Processing at a capacity-limited concrete or flow-control vertex is $q/\mu$ seconds for an admitted whole batch. Without cap there is no additional processing delay; cap zero cannot process. Shared capacity uses arrival order across paths, with declaration order breaking exact ties. Back bounds the quantity waiting, excluding service; delay bounds wait and rejection releases queue space. Batch arrival that would exceed back rejects the whole packet. Each limit applies when declared. No runtime throughput is measured.

### 8.3 Flow

A flow declares named paths with nonnegative continuous current in $\tau/s$; all active paths in a scenario form an acyclic directed network. Paths follow the same scoped traversal and pin rules as Walk. The engine shares processing capacity across active paths and divides outgoing current proportionally to incoming rates.

| Property | Unit | Rule |
| --- | --- | --- |
| cap | $\tau/s$ | Processing ceiling for a concrete or flow-control vertex |
| back | $\tau$ | Waiting quantity limit |
| delay | seconds | Maximum wait; defaults to 2 s for Flow |
| limit | $\tau/s$ | Immediate admission limit for f with kind rate_limiter |

With cap, effective waiting capacity is $\min(\mathrm{back},\mathrm{cap}\cdot\mathrm{delay})$ (omitted back uses the second term). Zero cap/back/delay means no waiting buffer. If offered current exceeds processing capacity, forwarded current is bounded, backlog grows at the excess rate, then excess is rejected when the buffer/wait limit is reached. A limiter rejects above its admission limit immediately, before a wrapped core's processing. A neutral area or boundary pin does not imply extra processing or capacity. Capacity of a typed area is modeled on its explicit black-box vertex; no automatic attribution of its capacity to descendants or duplicate charging at both faces is inferred. A traffic profile must diagnose a path with ambiguous typed-composite processing policy rather than invent a scheduler.

### 8.4 Capacity mathematics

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

Compare only allocations in compatible units and for a genuinely shared resource. An absent cap means there is no declared shared ceiling. This static channel calculation does not propagate demand through the graph, infer queue evolution, prove end-to-end throughput, or implement a scheduler. The separate Flow profile defines steady scenario propagation. The reported accumulation is a potential rate deficit, not a measured number of queued items.

Warnings include `capacity_deficit`, `capacity_blocked` and `vertex_capacity_exceeded`. They are non-fatal engine analysis results; MSU may treat them as failures with `--strict-capacity`.

## 9. Canonical grammar (draft)

The following EBNF specifies the core and optional profile syntax together. Semantic checks enforce the applicability of properties and uniqueness. Whitespace separates tokens, braces delimit scopes, strings use double-quoted Go-style escapes, comments use // or /* */. Identifiers start with a Unicode letter or underscore, followed by letters, digits or underscores. Integers and finite numbers use decimal notation. Coordinates are integer pairs; capacity values are nonnegative. A 2.0.0 document begins with the explicit version directive. No implicit legacy version is permitted.

~~~ebnf
document       = "msn", '"2.0.0"', { tau-definition }, area, EOF ;
area           = "area", identifier, "{", { area-item }, "}" ;
area-item      = area | vertex | pin | trace | walk | flow | area-property ;
area-property  = placement | "space", ":", ("shared" | "local")
               | "shape", ":", pair | "scale", ":", scale
               | "nature", ":", nature | "symbols", ":", boolean
               | semantic-property ;
vertex         = nature, identifier, "{", { vertex-item }, "}" ;
vertex-item    = placement | semantic-property | pin | wrapped
               | "wraps", ":", reference | "stack", ":", side ;
wrapped        = "wrapped", nature, identifier, "{", { vertex-item }, "}" ;
nature         = "i" | "c" | "f" ;
placement      = ("at" | "span"), ":", pair ;
scale          = "identity" | "iso" | "aniso" ;
semantic-property = "kind", ":", identifier
               | ("label" | "sub"), ":", string
               | ("effect" | "entity"), ":", scalar
               | "symbol", ":", boolean
               | ("cap" | "back" | "delay" | "limit"), ":", number ;
pin            = "pin", identifier, [ "{", { pin-property }, "}" ] ;
pin-property   = "role", ":", ("generic" | "input" | "output")
               | "side", ":", side | "offset", ":", integer
               | ("label" | "sub"), ":", string
               | ("effect" | "entity"), ":", scalar ;
side           = "north" | "east" | "south" | "west" ;
trace          = reference, trace-step, { trace-step } ;
trace-step     = operator, reference, [ ":", string ],
                 [ "{", { trace-property }, "}" ] ;
operator       = "->" | "--" | "..>" | ".." ;
trace-property = "label", ":", string | channel-property | channel | geometry ;
geometry       = "geometry", "{", { geometry-property }, "}" ;
geometry-property = ("from" | "to"), ":", side
               | "route", ":", "[", pair, ",", pair, { ",", pair }, "]" ;
channel        = ("fwd" | "rev"), "{", { channel-property }, "}" ;
channel-property = "tau", ":", packet | ("send" | "recv"), ":", number ;
tau-definition = "tau", identifier, "{", { tau-property }, "}" ;
tau-property   = "kind", ":", identifier | ("label" | "param"), ":", string ;
packet         = identifier, [ "(", [ scalar ], ")" ] ;
walk           = "walk", identifier, "{", { walk-property }, "}" ;
walk-property  = "label", ":", string | "tau", ":", packet
               | "path", ":", waypoints | named-path ;
named-path     = "path", identifier, "{", { path-item }, "}" ;
path-item      = "waypoints", ":", waypoints | quantized-packet ;
quantized-packet = "packet", identifier, "{", { packet-property }, "}" ;
packet-property = "quantity", ":", integer | "at", ":", number
               | "tau", ":", packet ;
waypoints      = "[", reference, ",", waypoint, { ",", waypoint }, [ "," ], "]" ;
waypoint       = reference, [ "via", operator ] ;
flow           = "flow", identifier, "{", { flow-item }, "}" ;
flow-item      = "label", ":", string | flow-path ;
flow-path      = "path", identifier, "{", { flow-property }, "}" ;
flow-property  = "waypoints", ":", waypoints | "current", ":", number ;
reference      = identifier, { ".", identifier } ;
pair           = "[", integer, ",", integer, "]" ;
scalar         = identifier | string ;
boolean        = "true" | "false" ;
~~~

Declaration ordering of properties is not semantic. A property can occur at most once per applicable block, apart from repeated named child/pin/edge/path declarations. Wrapped children have no placement, own pins or direct external references; wrapper stack is applicable only with an inline child (west default). Walk, Flow and trace chains are normalized into explicit hops/edges. The document's root is local; only local areas may own traces, walks or flows. A bare root has no parent span. A trace label is at most 24 Unicode characters. A route must be orthogonal and contain no adjacent duplicate points; implementations may impose and document resource limits.

## 10. Validation and interoperability

| Invalid state | Required result |
| --- | --- |
| Missing/unknown edition | Reject or explicit historical edition selection |
| Missing/nonpositive local shape, out-of-bounds allocation | Reject |
| Overlap of exclusive siblings | Reject |
| Shared area with own shape, scale, owned children or edges | Reject |
| Identity with shape different from span | Reject |
| Atomic vertex with local shape | Use a typed area instead |
| Duplicate scoped identifier | Reject |
| Unknown pin, deep/bypassed boundary endpoint, ambiguous bare endpoint | Reject |
| Neutral area as a bare endpoint | Declare and reference a pin |
| Explicit duplicate pin face and offset | Reject |
| Distinct entity shapes with coincident visual pins | Diagnose or disambiguate presentation |
| Unsupported profile | Explicit diagnostic; no lossy conversion |
| Invalid manual geometry | Diagnostic; preserve route intent |
| Invalid traffic metadata, unresolved path, ambiguous hop | Reject analysis of affected declaration |
| Visual routing failure | Diagnostic; preserve semantic edge |

Implementation-specific limits (grid size, depth, memory, routing budget, precision) must be declared and reported. The existing Live engine limits dimensions to 1000 and nesting to 128; those are implementation limits, not claims that this draft has been implemented. Core source must be round-trippable semantically: parse, serialize, parse preserves identities, ownership, nature, pins, scoped edges and local transforms; formatting and ordinary nonsemantic comments need not be preserved.

### 10.1 Profiles and shared fixtures

| Profile | Capability |
| --- | --- |
| Spatial Core | Areas, ICF, cells, transforms, universal pins and scoped edges |
| Geometry | Explicit attachment and manual route intent |
| Wrapper | Inline and reference behavioral wrappers |
| Traffic | Packet/channel metadata and static capacity analysis |
| Walk | Traversable paths and quantized packet timeline; depends on Traffic |
| Flow | Continuous scenario analysis; depends on Traffic |

Spatial Core is the common target for both Render and Live. A build must advertise the edition and supported profiles independently of its commercial product name. Render and Live should share language conformance fixtures for canonical syntax, valid/invalid allocations, pin incidence, transforms, reference resolution and round trips; their rendering screenshots and interaction tests can remain separate. They need not share a rendering implementation or use the same release numbers.

### 10.2 Migration from 1.x

| Historical form | Proposed 2.0.0 representation |
| --- | --- |
| grid/family with independent shape | Neutral local area |
| family used only as visual group | Shared area, only if original coordinates and ownership can be preserved |
| ship | Local area with named input/output pins |
| c composite with shape | Local area, nature c |
| Atomic i/c/f | Same atomic spelling |
| Legacy expand | Explicit identity only when shape equals span; otherwise choose explicit iso/aniso or revise parent allocation |
| Legacy input/output declarations | pin with role input/output |
| Pro @pro-group | Shared area with equivalent allocation, nature and pins |
| Pro @pro-pin / @pro-edge | Native pin and scoped edge declarations |
| Pro @pro-nature | Native nature or identity scale |
| Pro @pro-ports / manual route | Geometry profile |
| Legacy deep or ancestor lookup | Explicit scoped pins and edges; requires semantic review |
| Inline onion stack | Explicit wrapped chain in Wrapper profile |

Conversion is not guaranteed lossless when legacy natural track expansion, implicit deep access, wrappers, or crossing traffic metadata cannot be mapped unambiguously. Reject ambiguous conversions instead of inventing contracts, capacity or endpoint equivalences. Historical edition readers remain independent and immutable. The 1.2.0 reference, including complete historical grammar, simulation examples and figures, is retained in [legacy-1.2.0.md](https://github.com/microships/msn-specs/blob/a376b0f158ebf773c685c2ef48eb59bf04bb7cd7/msd/intro.md). Existing 1.2.1 implementations may have additional behavior not captured by that historical reference.

## 11. Implementation boundary and publication

MSN 2.0.0 is a **draft**, not the version of either executable. Render currently supports the 1.x language with SVG rendering and analysis; Live currently supports a strict subset of 1.2.1 plus Pro annotations and interactive editing. Neither currently implements this canonical core. Both must be migrated, tested against shared fixtures, and release compatible editions before claiming 2.0.0 support. Live-specific edit operations, local persistence, themes and camera controls are not required of Render.

This specification owns the common model and syntax, not product-specific rendering and distribution. Product-specific documentation and examples may be maintained alongside their respective versioned engines. The shared specification remains the authority for language conformance once ratified.

The figures in this draft are explanatory SVG diagrams adapted from the Live ontology, not executable engine renderings. Existing 1.2.0 figures remain unchanged. Generate HTML/PDF with MSD independently of engine assets; do not regenerate 2.0.0 engine figures or publish this as a released edition before a compatible implementation exists.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
