<link rel="stylesheet" href="assets/reference.css">

# Microship Schematic Notation

<div class="edition">MSN 2.1.1 · Reference for language 2.1.0</div>

<nav class="contents" aria-label="Jump to a topic">
<a href="#1-read-a-schematic">Nodes</a><a href="#one-pin-two-faces">I/O</a><a href="#2-space-and-ownership">Space</a><a href="#3-symbols">Symbols</a><a href="#ports-and-adapters">Ports</a><a href="#4-wrappers">Wrappers</a><a href="#5-pins-and-traces">Traces</a><a href="#6-packets-and-channels">Channels</a><a href="#7-walks-and-flows">Traffic</a><a href="#8-exchange-and-migration">Exchange</a><a href="#9-notation-api"><strong>Notation API</strong></a>
</nav>

<label class="motion"><input type="checkbox" id="stop-motion"> Pause animations</label>
<img alt="MSN vector symbol definitions" src="assets/roles-v210.svg">

## 1. Read a schematic

This edition explains the notation and adds a practical API. Use `msn "2.1.0"` in source files for Render 2.1.0 and Live 2.2.0. The proposed pin discipline and composite contours are design guidance. The grammar is unchanged.

### The tree of nodes

Start with one root. Open it to see its children. Repeat until you reach a leaf. Every child has one parent. The lines of this tree mean **contains**.

![Explanatory tree and nested view of the same nodes](assets/ownership.svg)

- **Leaf** — a component drawn at the smallest level of detail in this view.
- **Composite** — an area that owns a local space. Its children can be leaves or further composites.

$$
N = L \,\dot\cup\, C,\qquad
\operatorname{parent}:N\setminus\{r\}\to C
$$

Here $r$ is the root, $L$ the leaves and $C$ the composites. In the figure, `board` owns `caller` and `core`. Only `core` owns `reader`. A shared area can group existing nodes without giving them a second parent.

### What does the node do?

![Explanatory ICF symbols and proposed composite contours](assets/nature.svg)

| Shape | Nature | Responsibility |
| --- | --- | --- |
| Circle | **I** · Interface | Specify a contract, such as a reader port. |
| Square | **C** · Concrete | Perform work or store state. |
| Diamond | **F** · Flow control | Govern execution, such as limiting calls. |

A composite can have any of these roles or simply group related parts. The lower row proposes curved, right-angled and diagonal outlines. A renderer may draw a rectangular area for all three. Read `nature` for the declared role. Section 3 gives the individual marks.

### One pin, two faces

**Proposed design rule.** A leaf or composite must expose an I/O pin to communicate across its boundary. Each pin belongs to exactly one node and has exactly one role, determined by who initiates the interaction.

$$
P(v)=I_v\,\dot\cup\,O_v
$$

| Role at $v$ | Who initiates? | Incidence at the boundary |
| --- | --- | --- |
| **Entry** $I_v$ | Another node calls $v$. | Incoming · contributes to in-degree |
| **Exit** $O_v$ | $v$ calls another node. | Outgoing · contributes to out-degree |

<fieldset class="scope-choice"><legend>Follow the request through core</legend>
<label><input type="radio" name="face" id="face-both" checked> Both faces</label>
<label><input type="radio" name="face" id="face-outer"> Outside</label>
<label><input type="radio" name="face" id="face-inner"> Inside</label>
</fieldset>

![Explanatory view of the same entry pin in the parent and child scopes](assets/pin-faces.svg)

1. **Outside** · `caller.request → core.ingress`. The caller uses its exit. The request reaches the entry of `core`.
2. **Inside** · `ingress → service.receive`. The same pin now starts the inner trace. Its owner is still `core`, so its role remains **entry**.
3. **Reply** · data can travel back through the same pins. An independent callback needs its own initiating exit and receiving entry.

Each trace is one hop. Crossing between faces of a pin adds zero hops. At 1.14 seconds per hop, the two traces take

$$
t_{\mathrm{travel}}=2\times1.14\,\mathrm{s}=2.28\,\mathrm{s}.
$$

### From the model to MSN 2.1.0

The design rule above is stricter than the released grammar. MSN 2.1.0 accepts generic pins and direct node endpoints. A trace with no arrowhead allows either participant to initiate. To make both initiation rights explicit in the proposed model, draw two directed connections with separate pin pairs.

![Explanatory two-hop example using a direct service endpoint in MSN 2.1.0](assets/hops.svg)

In this released example `ingress -> service` addresses the leaf directly. To express the same handoff with an explicit pin, declare `pin receive { side: west offset: 500 }` on `service` and connect `ingress -> service.receive`.

### File structure

- Start with `msn "2.1.0"`. Declare optional named packets, then one root.
- Use `{ … }` for blocks, `field: value` for properties and `"…"` for strings.
- Names are case-sensitive. A dot qualifies a reference.
- Whitespace, line comments and block comments carry no meaning.

<details>
<summary>Compare the two-hop source with Render</summary>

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

![Render output of two edges meeting at the core boundary](assets/universal-pins-v210.svg)

</details>

## 2. Space and ownership

The parent sets the rectangle. The child chooses its subdivision. Here the first local cell begins at parent coordinate $(2,1)$. Each local step spans one third of a parent cell.

![Explanatory diagram of a 2 by 2 allocation with a 6 by 6 local grid](assets/space.svg)

- **shape** counts columns and rows, each from 1 to 1000.
- **at** locates a child in its parent. The root has no allocation.
- **span** defaults to `[1,1]`. Exclusive siblings cannot overlap.
- **Origin** is the top left. $x$ increases rightward and $y$ downward.

### Fit inside a parent of size $W\times H$

$$
\begin{aligned}
0\le x &< x+w\le W\\
0\le y &< y+h\le H
\end{aligned}
$$

The last occupied cell is $(x+w-1,\,y+h-1)$.

### Who owns the cells?

Use a `family` to name a related group with its own space. A `grid` or local `area` can enclose a circuit and expose it through pins. Give it a `nature` to describe its role. A wrapper applies a policy to a target (section 4).

| Declaration | Coordinates | Boundary |
| --- | --- | --- |
| `grid`, `area` with `space: local` | Own | Generic pins |
| `family` | Own, nested domains | Generic pins |
| `ship` | Own, private | Inputs and outputs |
| `area` with `space: shared` | Parent | Generic pins |
| `i`, `c` or `f` with `shape` | Own | Outer pins |

- A shared rectangle groups fully enclosed exclusive siblings. It can overlap other allocations.
- Moving it changes membership. Children and traces stay in the parent.
- Omit `shape`, `scale`, children and internal traces on shared areas.
- Optional `nature` on a grid, family, ship or area assigns `i`, `c` or `f` without changing routing or capacity.

<details class="print-page">
<summary>Open a shared area with an audit pin</summary>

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

</details>

### Scale

Take the **same** $8\times4$ allocation and give it a $4\times4$ local grid. The highlighted cell shows one unit on each axis.

![Explanatory comparison of isotropic and anisotropic subdivisions](assets/projection.svg)

For a rectangle of size $w\times h$ with local shape $n\times m$, the cell sizes for a proportional fit and an independent stretch are

$$
\begin{aligned}
s&=\min(w/n,h/m)\\
\text{iso}\quad(\Delta x,\Delta y)&=(s,s)\\
\text{aniso}\quad(\Delta x,\Delta y)&=(w/n,h/m).
\end{aligned}
$$

With projected grid origin $(x_0,y_0)$, local point $(u,v)$ lies at $(x_0+u\Delta x,\,y_0+v\Delta y)$. Apply this mapping again inside each child.

| Mode | Projection |
| --- | --- |
| `iso` | Preserve cell proportions |
| `aniso` | Fill width and height independently |
| `identity` | Require `shape` = `span` |
| `expand` | Allow natural expansion |

Declare `scale` on nested local spaces. Zoom and layout leave addresses, connectivity and packet times unchanged.

## 3. Symbols

Read the **shape** first and the **mark** second. The letter R means repository inside a circle, rule inside a square and retry inside a diamond. The `kind` field selects the mark. These symbols come from Render 2.1.0.

### Ports and adapters

![Explanatory view of a reader interface, a SQL adapter and the orderStore exit](assets/port-adapter.svg)

- **Port** · A contract for an interaction. An I/O pin marks where a node exposes that port. An `i` node can represent the contract inside the circuit.
- **Adapter** · A concrete component that translates between the port and a particular technology. Here `c` with `kind: adapter` implements the reader using SQL. Other concrete nodes can implement business logic.

### Interface (`i`)

| Mark | Kind | Role |
| --- | --- | --- |
| <svg class="role i" aria-hidden="true"><use href="#msn-role-i-repository"/></svg> R | `repository` | Read or write a store |
| <svg class="role i" aria-hidden="true"><use href="#msn-role-i-client"/></svg> C | `client` | Call another service |
| <svg class="role i" aria-hidden="true"><use href="#msn-role-i-command"/></svg> M | `command` | Request a change |
| <svg class="role i" aria-hidden="true"><use href="#msn-role-i-query"/></svg> Q | `query` | Ask for data |
| <svg class="role i" aria-hidden="true"><use href="#msn-role-i-event"/></svg> E | `event` | Announce an event |

### Concrete (`c`)

| Mark | Kind | Role |
| --- | --- | --- |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-handler"/></svg> H | `handler` | Handle a request |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-service"/></svg> S | `service` | Run an operation |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-rule"/></svg> R | `rule` | Decide a policy |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-adapter"/></svg> A | `adapter` | Bridge interfaces |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-factory"/></svg> F | `factory` | Create an instance |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-builder"/></svg> B | `builder` | Assemble in steps |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-mapper"/></svg> M | `mapper` | Transform data |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-worker"/></svg> W | `worker` | Run background work |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-validator"/></svg> V | `validator` | Check constraints |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-database"/></svg> D | `database` | Persist data |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-job"/></svg> J | `job` | Schedule work |
| <svg class="role c" aria-hidden="true"><use href="#msn-role-c-flow"/></svg> O | `flow` | Coordinate steps |

### Flow control (`f`)

| Mark | Kind | Role |
| --- | --- | --- |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-timeout"/></svg> T | `timeout` | Bound the wait |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-retry"/></svg> R | `retry` | Try again |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-rate_limiter"/></svg> L | `rate_limiter` | Limit admissions |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-circuit_breaker"/></svg> B | `circuit_breaker` | Stop failing calls |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-lock"/></svg> K | `lock` | Enforce exclusive access |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-cache"/></svg> C | `cache` | Reuse a result |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-dispatcher"/></svg> D | `dispatcher` | Assign recipients |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-router"/></svg> O | `router` | Choose a destination |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-fanin"/></svg> I | `fanin` | Merge paths |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-fanout"/></svg> F | `fanout` | Branch paths |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-transaction"/></svg> X | `transaction` | Commit atomically |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-auth"/></svg> A | `auth` | Check identity or rights |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-semaphore"/></svg> S | `semaphore` | Bound concurrency |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-idempotency"/></svg> Y | `idempotency` | Suppress duplicate effects |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-bulkhead"/></svg> H | `bulkhead` | Isolate resources |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-recover"/></svg> V | `recover` | Contain failure |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-mux"/></svg> M | `mux` | Select an input |
| <svg class="role f" aria-hidden="true"><use href="#msn-role-f-demux"/></svg> U | `demux` | Select an output |

### Metadata

| Field | Meaning |
| --- | --- |
| `label` | Up to 3 Unicode characters on ICF components. Area labels supply titles. |
| `sub` | Subtitle, up to 28 characters |
| `effect` | `r` read · `w` write · `x` execute |
| `entity` | Subject of the effect, up to 20 characters |
| `port` | Interface direction, `in` or `out`. Individual pins have their own roles relative to their owner. |
| `symbols` / `symbol` | Boolean glyph preference at root / component |

## 4. Wrappers

A **wrapper** applies a policy around a target. A timeout around a retry limits the whole operation. Reverse the order and each attempt gets its own timeout.

![Explanatory cross-section of an interface stack and a concrete stack](assets/stack.svg)

### Read from the outside in

- **Deadline** encloses retry, then a repository. Interface cores use curved bands.
- **Transaction** encloses an adapter. Horizontal stacks on concrete cores use equal-height strips.
- **Stack** points `left`, `right`, `top` or `bottom`. The outermost layer sits farthest from the core.

<details>
<summary>Open both stacks in MSN</summary>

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

</details>

### One allocation, one public target

- The outer node owns the allocation, pins and external waypoint.
- Each layer encloses one ICF child. The chain ends in `i` or `c`.
- Omit `at`, `span`, `shape` and pins on enclosed children. The `wrapped` marker is optional.
- Connect to the outer waypoint. Inline policies participate there in traffic analysis.

### Separate reference

- A flow controller can name an allocated concrete or flow-control target with `wraps`.
- Exclude cycles, inline children and composite layouts on that controller.

<details>
<summary>View the Render example with four stack directions</summary>

![Interface and concrete wrappers from the shared catalog](assets/interface-wrappers-v210.svg)

</details>

## 5. Pins and traces

A **trace** joins two endpoints. Its **scope** $s$ determines the visible nodes $V_s$ and pins $P_s$. MSN 2.1.0 records endpoints in declaration order.

$$
A_s=V_s\cup P_s,\qquad
\partial_s:E_s\to A_s\times A_s
$$

Parallel traces keep separate identities. A change to a pin’s position leaves its owner and the initiator unchanged.

### Place a pin

`pin request { side: east offset: 500 }`

$$
p=A+\frac{k}{1000}(B-A),\qquad 1\le k\le999
$$

- $A,B$ are side endpoints. Measure `north` and `south` left to right, `west` and `east` top to bottom.
- Use an integer offset $k$. The example sits halfway down the right edge.
- The role defaults to generic. Pins and children share names in one scope. Each side/offset pair must be unique per object.
- Ships expose `input name` on the west and `output name` on the east. Optional blocks carry contract metadata.

### Follow a trace

![Explanatory legend of solid synchronous and dashed asynchronous traces](assets/timing.svg)

- **Solid** means synchronous. **Dashed** means asynchronous.
- With `->` or `..>` the left endpoint initiates. With `--` or `..` either endpoint may initiate.
- `a -> b -> c` expands into two traces. A visual crossing adds no connection.
- Qualify a child pin with its owner. Inside, use its bare name and the opposite face.
- Descend through grids and families to atomic leaves. Cross composite boundaries at declared pins.
- Exclude self-links, private ship internals and enclosed wrapper children.
- Each segment accepts a quoted label of up to 24 characters, channel attributes, then optional `geometry`.

### Manual geometry

$$
(x,y)=\left(\frac{u}{8},\frac{v}{8}\right),\quad u,v\in\{0,\ldots,8000\}
$$

- Specify both `from` and `to` sides. Match the relevant pin face.
- Between unpinned endpoints, use 2–256 points. Change exactly one axis per step.
- Live uses clear manual routes and recomputes blocked ones. Render preserves geometry and draws its own path from the sides.
- Route length has no effect on travel time.

<details class="route-source">
<summary>Open a two-point manual route</summary>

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

</details>

## 6. Packets and channels

A **packet** describes the information carried during traversal. A **channel** describes one direction of transfer along a trace. Read `fwd` in declaration order and `rev` in the opposite direction. A request and its reply can share one trace even when the two directions have different capacities. A separately initiated callback is a different interaction.

![Explanatory diagram of forward and reverse channel allocations](assets/channels.svg)

### One trace, two directions

- $\tau$ measures logical information. Rates use $\tau/\mathrm{s}$.
- Use `req/res`, `cmd/qry`, `de/ie`, `data/msg/sig` or custom packets. Labels and parameters allow 28 Unicode characters.
- Declare `tau bookingRequest { kind: req label: "Booking" }` before the root. Reuse it with `tau: bookingRequest`.
- Directed traces accept direct `tau`, `send` and `recv` **or** explicit `fwd` and `rev` blocks.
- Explicit channels determine traversal. Use `rev` to return on a directed trace. Headless traces need explicit channels for directional rates.

<details>
<summary>Open the Book request and Booking response</summary>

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

</details>

### Static channel capacity

Let $s\ge0$ denote demand and $r\ge0$ the receive allocation.

$$
\Delta=r-s,\quad a=\max(0,-\Delta),\quad u=\max(0,\Delta)
$$

$$
w=\begin{cases}0&s=r=0\\ \Delta/\max(r,s)&\text{otherwise}\end{cases}
$$

$$
\rho=\begin{cases}s/r&r>0\\0&s=r=0\\+\infty&r=0,\ s>0\end{cases}
$$

| Send | Receive | Weight $w$ | State |
| ---: | ---: | ---: | --- |
| — | — | — | Unspecified |
| 100 | — | — | Partial |
| 0 | 0 | 0 | Idle |
| 100 | 100 | 0 | Equilibrium |
| 100 | 200 | +0.50 | Spare |
| 200 | 150 | −0.25 | Deficit |
| 20 | 0 | −1.00 | Blocked |

- $a$ is potential deficit, $u$ spare capacity, $-1\le w\le 1$ the normalized weight and $\rho$ utilization. A dash means omitted.
- At a concrete or flow-control node with explicit `cap`, warn when compatible incoming allocations exceed its shared ceiling. Count `rev` at its receiving end.

$$
\sum_{e\in E_{\mathrm{in}}(v)}r_{v,e}>\mu_v
$$

- Without `cap` there is no declared shared ceiling. Static allocations alone cannot predict queue length or end-to-end throughput.

## 7. Walks and flows

A **walk** follows a sequence of reachable waypoints in time. A **flow** assigns sustained demand to paths and determines how they share service. To investigate a single request, follow its walk. To investigate a growing backlog, compare incoming current with available service. Both analyses can use the same schematic.

### Walk · follow packets in time

- **Simple** — `path: [a, b, c]`. Optional label and packet type. Repeated hops are allowed.
- **Timed** — named paths with `waypoints` and named packets. Choose one walk form.
- Each destination must be reachable. Use qualified names relative to the declaring scope and `via` plus an operator to select a parallel trace.
- A timed packet carries positive integer `quantity`, optional `tau` and nonnegative `at` in seconds, default 0.

$$
t_{\mathrm{travel}}=1.14\,n_{\mathrm{hops}}\ \mathrm{s}
\qquad t_{\mathrm{service}}=\frac{q}{\mu}\quad(\mu>0)
$$

![Explanatory timing diagram of the two Checkout batches at process](assets/burst.svg)

- **Checkout → Payment burst** sends 12 units and then 4, half a second apart.
- The second batch waits $2.4-0.5=1.9$ seconds. Arrival order wins, then declaration order.
- Waiting limits apply to whole batches. A batch that cannot fit is rejected in full.
- Timeline states include travel, processing, queued, blocked and rejected.

### Flow · change the demand

<fieldset><legend>Checkout → Peak demand</legend>
<label><input type="radio" id="low" name="demand"> 2 τ/s</label>
<label><input type="radio" id="even" name="demand"> 5 τ/s</label>
<label><input type="radio" id="high" name="demand" checked> 8 τ/s</label>
</fieldset>

![Explanatory model of a ten-slot buffer at a capacity of five per second](assets/queue.svg)

- Set `current` per named path in $\tau/\mathrm{s}$, starting at zero or above.
- Active paths form an acyclic directed network. They share service proportionally.
- Boundaries add no processing time. Current overrides leave the source unchanged.

| Field | Unit | Meaning |
| --- | --- | --- |
| `cap` | $\tau/\mathrm{s}$ | Concrete or flow-control ceiling $\mu$ |
| `back` | $\tau$ | Waiting limit $b$ |
| `delay` | $\mathrm{s}$ | Maximum wait $d$, default 2 for Flow |
| `limit` | $\tau/\mathrm{s}$ | Immediate admission limit on `f rate_limiter` |

### When does the queue fill?

Assume constant demand $\lambda$ and an initially empty queue.

$$
B=\min(b,\mu d),\quad g=\max(0,\lambda-\mu)
$$

$$
Q(t)=\min(B,gt),\qquad t_{\mathrm{full}}=\frac{B}{g}\quad(g>0)
$$

- Omitted `back` gives $B=\mu d$. A limiter rejects excess immediately.
- At the Checkout service, $\mu=5$, $b=10$, $d=2$. Demand 8 delivers 5 and grows the queue by 3 per second.
- Once full, excess is rejected. At demand 2 or 5 the queue stays empty.

$$
t_{\mathrm{full}}=\frac{10}{8-5}\,\mathrm{s}\approx3.33\,\mathrm{s}
$$

### Checkout · open in either Studio

![Render output of Checkout with both wrapper shapes](assets/checkout-v210.svg)

<details class="checkout-source">
<summary>Open the complete Checkout example</summary>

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

</details>

## 8. Exchange and migration

### Round trip

- **Preserve** the graph, layer order, pins, channels, packet timing and flow results.
- **Allow** whitespace changes, expanded trace chains, implicit generic roles, optional `wrapped` and `grid` for local areas.
- **Expect** comments and formatting to change. Layout, playback and interaction belong to each editor.
- **Reject** invalid geometry, overlaps between exclusive siblings, missing references and untraversable paths. Failed edits preserve the previous valid graph.
- **Report** capacity warnings separately from validation errors.

### From 1.2.1 to 2.1.0

Both engines read the legacy examples. Live retains their edition on save. Translate annotations before changing the header.

| Historical form | MSN 2.1.0 |
| --- | --- |
| `@pro-pin` | Named pin with side and offset |
| `@pro-edge` | Scoped trace with the same endpoints |
| `@pro-group` | Shared area retaining at, span, nature and pins |
| `@pro-nature` | Nature field or identity scale |
| `@pro-ports` | Geometry after segment attributes |
| Ship inputs and outputs | Preserve the contract |
| Inline wrapper | Preserve chain and stack |
| Private access | Split into scoped hops at boundary pins |

### Compatibility

- The ten shared schematics round-trip through Live and the same Render build. Compare analysis models and SVGs.
- The 2.0.0 draft remains archived. Engine, Studio and language versions advance independently.
- The MSN 2.1.0 release records MSP 0.1.1 as its historical baseline. The MSP methodology and MSM evolve independently of the language.

## 9. Notation API

**MSN 2.1.0 · Render and Live.** Each example is a complete file. Copy one block into either editor. Keep a single version header, optional `tau` declarations and one root.

<nav class="contents" aria-label="Notation recipes">
<a href="#91-leaves-and-pins">Leaves and pins</a><a href="#92-composites">Composites</a><a href="#93-packets-walks-and-flows">Packets, walks and flows</a>
</nav>

### 9.1 Leaves and pins

Choose the family, name the leaf, then set its position and kind. `at` is a zero-based cell in the parent. `span` defaults to `[1, 1]`.

| Declare | Example | What it creates |
| --- | --- | --- |
| ○ Interface | `i reader { at: [2, 0] kind: repository }` | A contract |
| □ Concrete | `c api { at: [0, 0] kind: handler }` | A handler |
| ◇ Flow control | `f gate { at: [1, 0] kind: router }` | A routing decision |

~~~msn
msn "2.1.0"
grid lookup {
  shape: [3, 1]
  c api {
    at: [0, 0] kind: handler
    pin ask { side: east offset: 500 }
  }
  f gate {
    at: [1, 0] kind: router
    pin accept { side: west offset: 500 }
    pin pass { side: east offset: 500 }
  }
  i reader {
    at: [2, 0] kind: repository port: out
    pin read { side: west offset: 500 }
  }
  api.ask -> gate.accept
  gate.pass -> reader.read
}
~~~

- **Pin** · Declare `pin name { side: east offset: 500 }` inside its owner. Use `north`, `east`, `south` or `west` and an offset from 1 to 999. In this example `gate.accept` receives and `gate.pass` initiates.
- **Trace** · Join `owner.pin` endpoints. Replace `->` with `..>` for asynchronous delivery. The arrow gives the initiating direction.
- **Wrapper** · For a timeout around a reader, use `f guard { at: [2, 0] kind: timeout i reader { kind: repository } }`. Put pins on `guard` and connect to them. See section 4 for stacks.

### 9.2 Composites

A nested local area needs two sizes. `span` reserves space in the parent. `shape` divides that space into local cells. A root needs only its own `shape`.

~~~msn
msn "2.1.0"
ship calendar {
  shape: [4, 2]
  input availability
  output readStore

  area core {
    space: local
    at: [0, 0] span: [4, 2]
    shape: [2, 1] scale: iso
    nature: c
    pin query { side: west offset: 500 }
    pin load { side: east offset: 500 }

    c search {
      at: [0, 0] kind: service
      pin start { side: west offset: 500 }
      pin ask { side: east offset: 500 }
    }
    i reader {
      at: [1, 0] kind: repository
      pin read { side: west offset: 500 }
      pin fetch { side: east offset: 500 }
    }
    query -> search.start
    search.ask -> reader.read
    reader.fetch -> load
  }

  availability -> core.query
  core.load -> readStore
}
~~~

**Inside** `core`, use `query`. **Outside**, use `core.query`. They name the same pin. The ship exposes only `availability` and `readStore`.

| Form | How to declare it |
| --- | --- |
| `area core` | Use `space: local` for children and traces. Add `nature: i`, `c` or `f` to assign a role. |
| `grid core` | Use a local grid. Omit `space`. Keep child positions relative to its origin. |
| `family core` | Name a group with its own grid. Set `shape` and, when nested, `scale`. |
| `c core` | Give a component its own `shape` and children. The same pattern applies to `i` and `f`. |
| `area group` | Use `space: shared` with `at` and `span`. Leave children and traces in the parent. |
| `ship calendar` | Declare `input` and `output` for the public boundary. |

### 9.3 Packets, walks and flows

Define `tau` before the root. Connect the endpoints, then list them in traversal order. **Capacity in 2.1.0** applies at the processing node. Target `api` directly here. Ending the path at a named pin on `api` would skip the handler’s service time and queue.

~~~msn
msn "2.1.0"
tau search { kind: qry label: "Availability" }

grid traffic {
  shape: [2, 1]
  c client {
    at: [0, 0] kind: service
    pin ask { side: east offset: 500 }
  }
  c api {
    at: [1, 0] kind: handler cap: 5 back: 10 delay: 2
  }
  client.ask -> api {
    fwd { tau: search send: 5 recv: 5 }
    rev { tau: res(Slots) send: 5 recv: 5 }
  }

  walk roundTrip {
    path: [client.ask, api, client.ask]
  }
  walk burst {
    path requests {
      waypoints: [client.ask, api]
      packet first { quantity: 4 at: 0 tau: search }
      packet next { quantity: 2 at: 0.5 tau: search }
    }
  }
  flow steady {
    path requests {
      waypoints: [client.ask, api]
      current: 3
    }
  }
}
~~~

| Construct | What to change |
| --- | --- |
| Packet type | Reuse `tau: search` or supply an inline type such as `res(Slots)`. |
| Channel | `fwd` follows the declaration. `rev` enables the reply. `send` and `recv` use τ/s. |
| Simple walk | `path: […]` gives one ordered traversal. The return hop here uses `rev`. |
| Timed walk | Add named `path` blocks with `waypoints` and `packet` batches. `quantity` is a positive integer. `at` is the launch time in seconds. |
| Flow | Give each named path a `current` in τ/s. Active paths must be acyclic. |

**Check the result.** In `burst` the second batch waits 0.30 s. In `steady` the handler delivers 3 τ/s. Change `current` to 8 and it delivers 5 τ/s while the queue fills in 3.33 s.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
