# Microship Schematic Notation

**MSN 2.1.0 · Pins, wrappers and traffic**

Render and Live accept the same schematic. A developer can draw a boundary with pins, trace a request through a wrapper and evaluate a backlog without maintaining a second source file. This edition defines the document and its analysis. Editors choose their own layout, interaction and playback controls. MSP 0.1.1 remains the independent protocol baseline.

## 1. Read a schematic

The caller below sends a request through a named pin. The family exposes the other end of that connection. Inside the family, the same pin starts a second edge to a service. Following the two edges crosses one boundary and traverses exactly two hops.

~~~msn
msn "2.1.0"
grid board {
  shape: [10, 6]
  c caller {
    at: [0, 2]
    kind: service
    pin request { side: east offset: 500 }
  }
  family core {
    at: [3, 1]
    span: [4, 4]
    shape: [6, 6]
    scale: iso
    pin ingress { side: west offset: 500 }
    c service { at: [2, 2] kind: service }
    ingress -> service geometry { from: east to: west }
  }
  caller.request -> core.ingress geometry { from: east to: west }
}
~~~

![Two edges meet at one pin on the core boundary](assets/universal-pins-v210.svg)

The first declaration selects the edition. Use exactly **msn "2.1.0"** for new documents. Optional named packets precede one root. Braces delimit declarations. Fields use a name and value separated by a colon. Whitespace and normal line and block comments have no semantic role. Names are case-sensitive identifiers. Double quotes delimit strings. A dot separates names in a qualified reference.

## 2. Space and ownership

A local space has a rectangular matrix of cells. In **shape**, the first integer counts columns and the second counts rows. Each dimension ranges from 1 through 1000. The top left cell is [0, 0], x increases toward the right and y increases downward. The root owns the first space and has no parent allocation.

A child declares **at** in its parent. Its **span** defaults to [1, 1]. Both span dimensions must be positive. A child at [x, y] with span [w, h] covers cells from x through x + w − 1 and y through y + h − 1. Its entire allocation must fit inside its parent. Exclusive siblings cannot overlap. A child may refine one cell into a much larger internal matrix.

| Declaration | Coordinate system | Boundary |
| --- | --- | --- |
| grid | Own shape | Optional generic pins |
| area with space local | Equivalent to grid | Optional generic pins |
| family | Own shape, nested domains | Optional generic pins |
| ship | Own shape, private internals | Declared input and output contracts |
| area with space shared | Inherits parent space | Optional generic pins |
| i, c or f with shape | Own local refinement | Optional generic pins on the outer component |

A shared area is a non-owning selection of parent cells. Its members are the exclusive siblings fully enclosed by its rectangle. It may overlap other allocations. It has no shape, scale, children or internal traces. Moving the boundary changes membership without reparenting any object. A grid, family, ship or area can carry an optional **nature** of i, c or f. This classification has no implicit effect on routing or capacity.

~~~msn
msn "2.1.0"
area app {
  space: local
  shape: [4, 2]
  c api { at: [0, 0] kind: handler }
  c db { at: [2, 0] kind: database }
  area domain {
    space: shared
    at: [0, 0]
    span: [3, 1]
    nature: c
    pin audit { side: south offset: 600 }
  }
  api -> db
  api -> domain.audit
}
~~~

A nested local space may declare **scale**. Use **iso** to preserve cell proportions, **aniso** to fill the allocation independently on each axis, **expand** for natural expansion and **identity** when shape equals span. Write the scale explicitly when presentation matters. Render sizes the printed board, while Live projects a movable canvas. Cell addresses, connectivity and packet times are independent of display size.

## 3. Interface, Concrete and Flow Control

An interface (i) describes a contract. A concrete component (c) performs work or stores state. A flow control component (f) regulates passage or execution. Use **kind** to select a role within the family. The tables give the conventional letter marks and representative symbols. A viewer can simplify the artwork at low zoom.

### Interface (`i`)

| Identifier | Letter | Vector symbol | Semantic role |
| --- | --- | --- | --- |
| `repository` | R | Persistence cylinder | A contract for accessing stored domain information |
| `client` | C | Outbound socket and arrow | An outbound contract to another component or service |
| `command` | M | Forward triangle | A contract for requesting a change |
| `query` | Q | Precision probe | A contract for requesting information |
| `event` | E | Lightning impulse | A contract for announcing an occurrence |

### Concrete (`c`)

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

### Flow Control (`f`)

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


### Metadata

An ICF component can carry a short **label** of up to three Unicode characters and a **sub** title of up to 28 characters. An area title uses its label. The **effect** letters r, w and x describe read, write and execute effects. The **entity** names their subject in up to 20 characters. An interface may use **port** in or out. A root **symbols** boolean and a component **symbol** boolean guide glyph selection. These are presentation preferences.

## 4. Wrappers

An inline chain occupies the allocation of its outermost node. The outer node owns the connection target and any pins. Each layer encloses one unallocated ICF child. The last child must be concrete or an interface. No enclosed child declares at, span, shape or pins. The optional **wrapped** marker before a child makes containment explicit. The **stack** direction may be left, right, top or bottom. It determines the side occupied by successive bands. The outer layer sits farthest from the core. A concrete core uses equal-height strips in a horizontal stack. An interface core uses curved bands around the circle.

~~~msn
msn "2.1.0"
grid policies {
  shape: [2, 1]
  f deadline {
    at: [0, 0] kind: timeout stack: left
    wrapped f retry { kind: retry i store { kind: repository } }
  }
  f transaction {
    at: [1, 0] kind: transaction stack: right
    c write { kind: adapter }
  }
  deadline -> transaction
}
~~~

![Interface and concrete wrappers with a shared external target](assets/interface-wrappers-v210.svg)

The separate **wraps** reference on a flow controller names an already allocated concrete or flow-control target. A reference cannot form a cycle or accompany an inline child or composite layout. Inline policies participate in analysis at their external waypoint. A nested space, a shared area and a behavioral wrapper each have distinct ownership rules.

## 5. Pins and traces

A generic pin declaration takes a name, **side** and **offset**. The optional role is generic. The four sides are north, east, south and west. An integer offset from 1 through 999 gives thousandths of side length. Measure from left to right on a horizontal side and top to bottom on a vertical side. Thus east at 500 means the middle of the right edge. Pin names share a scope with child names. Two pins cannot occupy the same side and offset on one object.

Ships use **input name** and **output name**. Inputs appear on the west face and outputs on the east face. An optional block carries contract metadata. Only the declared pins provide access across a ship boundary.

An inner trace names a local pin directly. An outer trace qualifies a direct child's pin with the child name. Both references denote the same endpoint. The inner face points opposite the outer face. A qualified path can descend through a grid or family to an atomic leaf. A composite boundary requires a declared pin. A trace cannot target private ship internals, an enclosed wrapper child or itself.

| Operator | Timing | Initiation |
| --- | --- | --- |
| -> | Synchronous | Left initiates |
| -- | Synchronous | Either initiates |
| ..> | Asynchronous | Left initiates |
| .. | Asynchronous | Either initiates |

A sequence such as **a -> b -> c** expands to two traces. Each segment may carry a quoted label and a block of channel attributes. Trace labels have at most 24 characters. An edge crossing in the drawing adds no connection.

### Geometry

An optional **geometry** block follows the channel block on a segment. It requires both **from** and **to** sides. A side attached to a pin must match the relevant face. A manual route between unpinned endpoints may contain 2 through 256 points. Each integer coordinate is expressed in eighths of a cell from 0 through 8000. Consecutive points must differ on exactly one axis.

~~~msn
msn "2.1.0"
grid lane {
  shape: [5, 2]
  c sender { at: [1, 0] }
  c receiver { at: [3, 0] }
  sender -> receiver { tau: cmd(Save) }
    geometry { from: east to: west route: [[15, 4], [25, 4]] }
}
~~~

Live can use an obstacle-free manual route and otherwise recomputes the projection. Render retains the route in its model and computes SVG paths for its own layout using the endpoint sides. Route length never changes a traffic result.

## 6. Packets and channels

The unit $\tau$ is a logical information quantity, not a byte size. Preserve req/res, cmd/qry, de/ie, data/msg/sig packet kinds and named/custom packets. Named definitions are document-scoped. A label/parameter is at most 28 Unicode characters. A trace can use direct tau/send/recv metadata (directed operator) or explicit fwd/rev channel blocks, never both. A headless edge with directional rates requires explicit channels. Send and receive are nonnegative quantities per second; omission is different from zero. Explicit channels define traversability; for a directed edge a reverse traversal needs a rev channel.

~~~msn
msn "2.1.0"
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

Declare a reusable packet before the root, for example **tau bookingRequest { kind: req label: "Booking" }**. Reference it with **tau: bookingRequest**. A reverse channel carries traffic from the target back to the source. A static warning describes a channel allocation independently of any timed scenario.

## 7. Walks and flows

A walk follows existing traces. A simple walk declares **path: [a, b, c]** and may include a label and a packet type. Each destination may select a parallel trace with **via** followed by the operator. Consecutive waypoints must be traversable in that direction. A route may revisit the same trace. The path is relative to the declaring scope and may identify internal hops with qualified names. Crossing from one face of a pin to the other consumes no hop.

A timed walk instead declares named paths with **waypoints** and named packets. Each packet specifies a positive integer quantity, optional nonnegative start time **at** in seconds (default zero) and optional **tau**. The variants cannot be mixed. Each traversal takes 1.14 seconds. A batch of quantity q at capacity μ takes q/μ seconds to process. Capacity is shared in arrival order, with declaration order breaking ties. Backlog limits apply to waiting quantities. A packet that cannot fit is rejected as a whole. The timeline distinguishes travel, processing, queued, blocked and rejected states.

A flow declares named paths with waypoints and nonnegative **current** per second. Active paths form an acyclic directed network. Their incoming rates share capacity proportionally. A viewer may evaluate different currents without rewriting the scenario.

| Property | Unit | Rule |
| --- | --- | --- |
| cap | $\tau/s$ | Processing ceiling for a concrete or flow-control vertex |
| back | $\tau$ | Waiting quantity limit |
| delay | seconds | Maximum wait; defaults to 2 s for Flow |
| limit | $\tau/s$ | Immediate admission limit for f with kind rate_limiter |

With capacity μ, the effective waiting buffer is the smaller of back and μ times delay. An omitted back uses the time bound. The default Flow delay is two seconds. A rate limiter rejects excess immediately. When input exceeds capacity, the queue grows until it fills. The model reports the limiting node, delivered current, queue growth, time to fill and rejected current as applicable. Boundaries add no implicit service time.

### Worked example

Open **Checkout** in either Studio. A batch passes through a timeout and retry wrapper, then through a service and a transaction. At the declared demand of 8 per second, the service forwards 5 and accumulates 3 per second. Ten waiting places fill in about 3.33 seconds. At 2 per second the service forwards all 2. The packet timeline and the continuous rate estimate describe separate experiments.

~~~msn
msn "2.1.0"

ship checkout {
  shape: [5, 3]
  symbols: true
  input request
  output result

  c caller {
    at: [0, 1]
    kind: handler
    pin submit { side: east offset: 500 }
  }
  area service {
    space: local
    at: [1, 0]
    span: [3, 3]
    shape: [3, 2]
    scale: iso
    nature: c
    pin ingress { side: west offset: 500 }
    pin reply { side: east offset: 500 }

    f guard {
      at: [0, 0]
      kind: timeout
      stack: left
      f retry { kind: retry i store { kind: repository effect: r entity: Order } }
    }
    c process { at: [1, 0] kind: service cap: 5 back: 10 delay: 2 }
    f commit { at: [2, 0] kind: transaction stack: right c save { kind: adapter } }
    ingress -> guard -> process -> commit -> reply
  }
  c receipt { at: [4, 1] kind: builder }

  request -> caller.submit
  caller.submit -> service.ingress { tau: cmd(Checkout) send: 8 recv: 5 }
  service.reply -> receipt -> result

  walk burst {
    label: "Payment burst"
    path purchase {
      waypoints: [request, caller.submit, service.ingress, service.guard, service.process, service.commit, service.reply, receipt, result]
      packet orders { quantity: 12 at: 0 tau: cmd(Checkout) }
      packet late { quantity: 4 at: 0.5 }
    }
  }
  flow peak {
    label: "Peak demand"
    path purchase {
      waypoints: [request, caller.submit, service.ingress, service.guard, service.process, service.commit, service.reply, receipt, result]
      current: 8
    }
  }
}
~~~

![Checkout crosses the service boundary twice and uses both wrapper shapes](assets/checkout-v210.svg)

### Channel capacity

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


## 8. Exchange and migration

MSN 2.1.0 is the common baseline for the two engines and their Studios. A valid round trip preserves the graph, ordered wrapper layers, pins, channels, packet timing and flow results. A writer may normalize whitespace, expand trace chains, omit an explicit generic role, remove the optional wrapped marker or spell a local area as grid. Line comments and formatting are outside the exchange contract.

Both engines read the 1.2.1 example corpus, including the historical Live annotations. Live preserves the source edition when saving a legacy document. Use the following translations when migrating a file. Change the header after translating all annotations. A header change alone risks losing information in older tools.

| Historical construct | MSN 2.1.0 form |
| --- | --- |
| @pro-pin | Named pin with side and offset |
| @pro-edge | Ordinary scoped trace between the same endpoints |
| @pro-group | Shared area with its original at, span, nature and pins |
| @pro-nature | Nature field or identity scale |
| @pro-ports | Geometry block after the segment attributes |
| Ship input and output | Keep the contract declarations |
| Inline wrapper | Keep the nested ICF chain and stack |
| Deep access into private space | Declare boundary pins and split the trace into scoped hops |

Treat invalid geometry, overlap, missing references and untraversable paths as errors. Capacity warnings are analysis results. A failed edit must preserve the previous valid graph. The shared catalog includes ten schematics. The exchange checks import each into Live, export and re-open it, then compare both analysis models and the two SVG renderings from the same Render build.

The 2.0.0 draft remains an archived proposal. This edition defines the implemented syntax above. Engine, Studio and language releases may advance independently.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
