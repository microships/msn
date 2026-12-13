<link rel="stylesheet" href="assets/reference.css">

# Microship Schematic Notation

<div class="edition">MSN 2.1.0  ·  Render + Live  ·  MSP 0.1.1</div>

<nav class="contents" aria-label="Jump to a topic">
<a href="#1-read-a-schematic">Start</a><a href="#2-space-and-ownership">Space</a><a href="#3-symbols">Symbols</a><a href="#4-wrappers">Wrappers</a><a href="#5-pins-and-traces">Pins</a><a href="#6-packets-and-channels">Channels</a><a href="#7-walks-and-flows">Traffic</a><a href="#8-exchange-and-migration">Exchange</a>
</nav>

<label class="motion"><input type="checkbox" id="stop-motion"> Pause animations</label>
<img alt="MSN vector symbol definitions" src="assets/roles-v210.svg">

## 1. Read a schematic

### Two hops, one boundary

![Explanatory diagram of two hops through one pin](assets/hops.svg)

1. `caller.request → core.ingress` reaches the boundary.
2. `ingress → service` continues inside `core`.

**One pin, two names.** Crossing between its faces adds zero hops.

$$
t_{\mathrm{travel}}=2\times1.14\,\mathrm{s}=2.28\,\mathrm{s}
$$

### File structure

- Start with `msn "2.1.0"`. Declare optional named packets, then one root.
- Use `{ … }` for blocks, `field: value` for properties and `"…"` for strings.
- Names are case-sensitive. A dot qualifies a reference.
- Whitespace, line comments and block comments carry no meaning.

<details class="print-page">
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

| Mode | Projection |
| --- | --- |
| `iso` | Preserve cell proportions |
| `aniso` | Fill width and height independently |
| `identity` | Require `shape` = `span` |
| `expand` | Allow natural expansion |

Declare `scale` on nested local spaces. Zoom and layout leave addresses, connectivity and packet times unchanged.

## 3. Symbols

- **I** defines a contract. **C** does work or stores state. **F** controls execution.
- Choose a `kind` within its family. Render 2.1.0 supplies the marks below.
- At low zoom a viewer may show the letter alone.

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
| `port` | Interface direction, `in` or `out` |
| `symbols` / `symbol` | Boolean glyph preference at root / component |

## 4. Wrappers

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

| Operator | Timing | Initiator |
| --- | --- | --- |
| `->` | Synchronous | Left |
| `--` | Synchronous | Either |
| `..>` | Asynchronous | Left |
| `..` | Asynchronous | Either |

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

<details>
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
- MSP 0.1.1 remains the independent protocol baseline.

---

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved.
