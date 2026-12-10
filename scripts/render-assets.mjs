import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const version = JSON.parse(readFileSync(join(root, 'version.json'), 'utf8')).version;
const versioned = resolve(root, '../msn-engine/dist/versions/v' + version);
const engineDist = process.env.MSN_ENGINE_DIST
  ? resolve(root, process.env.MSN_ENGINE_DIST)
  : existsSync(join(versioned, 'msn.wasm')) ? versioned : resolve(root, '../msn-engine/dist');
const assetsDir = join(root, 'msd', 'assets');

for (const name of ['msn.wasm', 'wasm_exec.js']) {
  if (!existsSync(join(engineDist, name))) throw new Error('Missing engine artifact ' + name + ' at ' + engineDist + '. Build msn-engine first.');
}
await import(pathToFileURL(join(engineDist, 'wasm_exec.js')).href);
const go = new globalThis.Go();
const { instance } = await WebAssembly.instantiate(readFileSync(join(engineDist, 'msn.wasm')), go.importObject);
go.run(instance).catch(error => { console.error(error); process.exit(1); });
if (globalThis.msnEngineVersion !== version) {
  throw new Error('Expected engine ' + version + ', got ' + globalThis.msnEngineVersion + ' at ' + engineDist);
}

const figures = {
  "minimal-v040": "msn \"0.4.0\"\nship hello {\n  shape: [1, 1]\n  input request\n  output result\n  c handler { at: [0, 0] kind: handler effect: x }\n  request -> handler -> result\n}",
  "nodes-v040": "msn \"0.4.0\"\ngrid nodes {\n  shape: [4, 3]\n  i repository { at: [0, 0] kind: repository effect: r entity: User }\n  i client { at: [1, 0] kind: client }\n  i command { at: [2, 0] kind: command }\n  i event { at: [3, 0] kind: event }\n  c handler { at: [0, 1] kind: handler effect: rx }\n  c service { at: [1, 1] kind: service effect: rwx entity: Order }\n  c rule { at: [2, 1] kind: rule effect: x }\n  c adapter { at: [3, 1] kind: adapter effect: rw }\n  f timeout { at: [0, 2] kind: timeout }\n  f retry { at: [1, 2] kind: retry }\n  f router { at: [2, 2] kind: router }\n  f limiter { at: [3, 2] kind: rate_limiter }\n}",
  "auth-v040": "msn \"0.4.0\"\n\nship auth {\n  shape: [2, 1]\n\n  input login\n  output database\n\n  family core {\n    at: [0, 0]\n    shape: [1, 1]\n\n    f timeout {\n      at: [0, 0]\n      kind: timeout\n\n      c handler {\n        kind: handler\n        effect: rx\n        entity: User\n      }\n    }\n  }\n\n  family persistence {\n    at: [1, 0]\n    shape: [2, 1]\n\n    i repository {\n      at: [0, 0]\n      kind: repository\n      effect: rw\n      entity: User\n    }\n\n    c adapter {\n      at: [1, 0]\n      kind: adapter\n      effect: rw\n      entity: User\n    }\n\n    repository -> adapter\n  }\n\n  login -> core.timeout\n\n  core.timeout -> persistence.repository {\n    tau: qry(\"User\")\n    send: 100\n    recv: 200\n  }\n\n  persistence.adapter -> database\n}",
  "recursive-v040": "msn \"0.4.0\"\n\nship application {\n  shape: [2, 2]\n\n  input ingress\n  output egress\n\n  ship auth {\n    at: [0, 0]\n    shape: [2, 1]\n    input in\n    output out\n\n    f guard {\n      at: [0, 0]\n      kind: timeout\n      c hd { kind: handler }\n    }\n    c sv { at: [1, 0] kind: service }\n\n    in -> guard -> sv -> out\n  }\n\n  ship booking {\n    at: [1, 0]\n    shape: [2, 1]\n    input in\n    output out\n\n    f lim {\n      at: [0, 0]\n      kind: rate_limit\n      c hd { kind: handler }\n    }\n    c sv { at: [1, 0] kind: service }\n\n    in -> lim -> sv -> out\n  }\n\n  ship payment {\n    at: [0, 1]\n    span: [2, 1]\n    shape: [2, 1]\n    input in\n    output out\n\n    f brk {\n      at: [0, 0]\n      kind: breaker\n      c hd { kind: handler }\n    }\n    c ad { at: [1, 0] kind: adapter }\n\n    in -> brk -> ad -> out\n  }\n\n  ingress -> auth.in\n  auth.out -> booking.in\n  booking.out -> payment.in\n  payment.out -> egress\n}",
  "fractal-v040": "msn \"0.4.0\"\n\nfamily platform {\n  label: \"FAMILY · 2×2\"\n  shape: [2, 2]\n\n  f timeout {\n    at: [0, 0]\n    kind: timeout\n\n    f retry {\n      kind: retry\n\n      f lock {\n        kind: lock\n\n        c handler {\n          kind: handler\n          effect: xwr\n          entity: Order\n        }\n      }\n    }\n  }\n\n  c checkout {\n    at: [1, 0]\n    kind: service\n    effect: rwx\n    entity: Order\n    sub: \"Checkout\"\n    shape: [2, 1]\n\n    c val { at: [0, 0] kind: validator }\n    i repo { at: [1, 0] kind: repository }\n    val -> repo\n  }\n\n  f router {\n    at: [0, 1]\n    kind: router\n  }\n\n  grid workers {\n    at: [1, 1]\n    shape: [8, 8]\n    scale: iso\n\n    c w1 { at: [1, 1] label: \"W1\" }\n    c w2 { at: [6, 1] label: \"W2\" }\n    c w3 { at: [1, 6] label: \"W3\" }\n    c w4 { at: [6, 6] label: \"W4\" }\n  }\n\n  timeout -> router {\n    tau: cmd(Order)\n    send: 200\n    recv: 150\n  }\n}",
  "wrappers-v040": "msn \"0.4.0\"\nship stackLab {\n  shape: [2, 2]\n  input in\n  output out\n\n  f toLeft {\n    at: [0, 0]\n    kind: timeout\n    stack: left\n    c ad { kind: adapter i rp { kind: repository } }\n  }\n  f toRight {\n    at: [1, 0]\n    kind: retry\n    stack: right\n    c sv { kind: service }\n  }\n  f toTop {\n    at: [0, 1]\n    kind: lock\n    stack: top\n    c hd { kind: handler }\n  }\n  f toDown {\n    at: [1, 1]\n    kind: cache\n    stack: down\n    c db { kind: database }\n  }\n\n  in -> toLeft -> toRight -> out\n  toLeft -> toTop -> toDown -> toRight\n}",
  "micro-v040": "msn \"0.4.0\"\nship demo {\n  shape: [3, 1]\n  input in\n  output out\n\n  c scorer { at: [0, 0] kind: rule effect: x entity: Score }\n\n  c ml_adapter {\n    at: [1, 0]\n    kind: adapter\n    effect: r\n    entity: Model\n    scale: iso\n    shape: [2, 1]\n\n    c enc { at: [0, 0] kind: mapper effect: x entity: Tensor }\n    c rpc { at: [1, 0] kind: adapter effect: r entity: Model }\n    enc -> rpc\n  }\n\n  c store { at: [2, 0] kind: database effect: w entity: Score }\n\n  in -> scorer -> ml_adapter -> store -> out\n}",
  "channels-v040": "msn \"0.4.0\"\ntau booked { kind: de label: \"BookingCreated\" }\ngrid channels {\n  shape: [3, 2]\n  c caller { at: [0, 0] kind: service }\n  c booking { at: [1, 0] kind: handler cap: 200 }\n  i events { at: [2, 0] kind: event }\n  c peer { at: [0, 1] kind: service }\n  f dispatch { at: [1, 1] kind: dispatcher }\n  c sink { at: [2, 1] kind: worker }\n  caller -> booking {\n    fwd { tau: cmd(\"Book\") send: 200 recv: 150 }\n    rev { tau: res(\"Booking\") send: 100 recv: 200 }\n  }\n  booking ..> events { tau: booked send: 100 recv: 100 }\n  peer -- dispatch { fwd { tau: qry(\"Order\") send: 50 recv: 75 } }\n  dispatch .. sink { fwd { tau: msg(\"Job\") send: 20 recv: 0 } }\n}",
  "scales-v040": "msn \"0.4.0\"\nfamily scaleLab {\n  shape: [3, 1]\n  grid isoBox {\n    at: [0, 0] shape: [4, 2] scale: iso\n    c a { at: [0, 0] kind: handler }\n    c b { at: [3, 1] kind: service }\n    a -> b\n  }\n  grid anisoBox {\n    at: [1, 0] shape: [2, 4] scale: aniso\n    c a { at: [0, 0] kind: handler }\n    c b { at: [1, 3] kind: service }\n    a -> b\n  }\n  grid expandBox {\n    at: [2, 0] shape: [2, 1] scale: expand\n    c a { at: [0, 0] kind: handler }\n    c b { at: [1, 0] kind: service }\n    a -> b\n  }\n  isoBox.b -> anisoBox.a\n  anisoBox.b -> expandBox.a\n}",
  "microshop-v040": "msn \"0.4.0\"\n\nship microshop {\n  label: \"SHIP · MICROSHOP (ICF + GSF)\"\n  shape: [3, 2]\n\n  input requests\n  input webhooks\n  output events\n  output metrics\n\n  family api {\n    at: [0, 0]\n    shape: [2, 1]\n\n    f timeout {\n      at: [0, 0]\n      kind: timeout\n      stack: left\n\n      f retry {\n        kind: retry\n\n        c handler {\n          kind: handler\n          effect: rx\n          entity: Order\n        }\n      }\n    }\n\n    i contract {\n      at: [1, 0]\n      kind: command\n      effect: x\n      entity: Order\n    }\n\n    timeout -> contract {\n      tau: cmd(Order)\n      send: 120\n      recv: 120\n    }\n  }\n\n  c checkout {\n    at: [1, 0]\n    kind: service\n    effect: rwx\n    entity: Order\n    sub: \"Checkout\"\n    shape: [2, 1]\n\n    c rules {\n      at: [0, 0]\n      kind: rule\n      effect: x\n      entity: Price\n    }\n\n    i repo {\n      at: [1, 0]\n      kind: repository\n      effect: rw\n      entity: Order\n    }\n\n    rules -> repo\n  }\n\n  ship billing {\n    at: [2, 0]\n    shape: [2, 1]\n\n    input charge\n    output ledger\n\n    f breaker {\n      at: [0, 0]\n      kind: breaker\n      stack: left\n\n      c gateway {\n        kind: adapter\n        effect: w\n        entity: Charge\n      }\n    }\n\n    f cache {\n      at: [1, 0]\n      kind: cache\n      stack: right\n\n      c store {\n        kind: database\n        effect: rw\n        entity: Ledger\n      }\n    }\n\n    charge -> breaker -> cache -> ledger\n  }\n\n  f guard {\n    at: [0, 1]\n    kind: lock\n    stack: top\n\n    f bus {\n      kind: dispatcher\n      sub: \"Event Bus\"\n    }\n  }\n\n  grid workers {\n    at: [1, 1]\n    span: [2, 1]\n    label: \"GRID · 8×8\"\n    shape: [8, 8]\n    scale: iso\n\n    c w1 { at: [1, 2] label: \"W1\" }\n    c w2 { at: [6, 2] label: \"W2\" }\n    c w3 { at: [1, 5] label: \"W3\" }\n    c w4 { at: [6, 5] label: \"W4\" }\n\n    w1 -> w2\n    w3 -> w4\n  }\n\n  requests -> api.timeout\n  webhooks -> guard\n\n  api.contract -> checkout {\n    tau: req(Order)\n    send: 200\n    recv: 150\n  }\n\n  checkout -> billing.charge {\n    tau: cmd(Charge)\n    send: 100\n    recv: 200\n  }\n\n  checkout ..> guard {\n    tau: de(Order)\n    send: 80\n    recv: 80\n  }\n\n  guard ..> workers.w1\n  billing.ledger -> events\n  workers.w4 ..> metrics\n}"
};
const aliases = { 'fractal.svg': 'fractal-v040', 'records.svg': 'auth-v040' };
const rendered = new Map();
for (const [name, source] of Object.entries(figures)) {
  const result = globalThis.msnRender(name + '.msn', source + '\n', 'inherited');
  if (result.diagnostic || typeof result.svg !== 'string') {
    throw new Error('Failed rendering ' + name + ': ' + JSON.stringify(result.diagnostic));
  }
  rendered.set(name, result.svg);
}
// Do not write partial figure sets if any source fails.
mkdirSync(assetsDir, { recursive: true });
for (const [name, svg] of rendered) {
  writeFileSync(join(assetsDir, name + '.svg'), svg, 'utf8');
  console.log('Rendered ' + name + '.svg (' + svg.length + ' bytes)');
}
for (const [alias, key] of Object.entries(aliases)) {
  writeFileSync(join(assetsDir, alias), rendered.get(key), 'utf8');
  console.log('Updated Studio Overview alias ' + alias);
}
process.exit(0);
