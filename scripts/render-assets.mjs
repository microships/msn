import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const engineDist = resolve(root, process.env.MSN_ENGINE_DIST || '../msn-engine/dist');
const assetsDir = join(root, 'msd', 'assets');

if (!existsSync(join(engineDist, 'msn.wasm')) || !existsSync(join(engineDist, 'wasm_exec.js'))) {
  throw new Error(`Missing built msn-engine at ${engineDist}. Run node scripts/build-versions.mjs in sdk/toolkit/msn-engine first.`);
}

await import(pathToFileURL(join(engineDist, 'wasm_exec.js')).href);
const go = new globalThis.Go();
const wasmBytes = readFileSync(join(engineDist, 'msn.wasm'));
const { instance } = await WebAssembly.instantiate(wasmBytes, go.importObject);
go.run(instance).catch(() => {});

const figures = {
  'minimal.svg': `msn "0.2.0"

grid hello {
  label: "Minimal mship"
  shape: [2, 1]
  i entry { at: [0, 0] label: "I" }
  c flow  { at: [1, 0] label: "fl" }
  entry -> flow
}
`,

  'nodes.svg': `msn "0.2.0"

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
`,

  'nesting.svg': `msn "0.2.0"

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
`,

  'scales.svg': `msn "0.2.0"

grid scaleModes {
  label: "Scale modes: iso vs aniso vs expand"
  shape: [3, 1]

  grid isoBox {
    label: "Isotropic (uniform fit)"
    at: [0, 0]
    scale: iso
    shape: [4, 2]
    i i1 { at: [0, 0] label: "I" }
    c c1 { at: [1, 0] label: "fl" }
    c c2 { at: [2, 1] label: "cr" }
    i o1 { at: [3, 1] label: "O" }
    i1 -> c1 -> c2 -> o1
  }

  grid anisoBox {
    label: "Anisotropic (100% fill)"
    at: [1, 0]
    scale: aniso
    shape: [2, 4]
    i i2 { at: [0, 0] label: "I" }
    c c3 { at: [1, 1] label: "fl" }
    c c4 { at: [0, 2] label: "cr" }
    i o2 { at: [1, 3] label: "O" }
    i2 -> c3 -> c4 -> o2
  }

  grid expandBox {
    label: "Expand (classic 1:1)"
    at: [2, 0]
    scale: expand
    shape: [2, 1]
    i i3 { at: [0, 0] label: "I" }
    c c5 { at: [1, 0] label: "fl" }
    i3 -> c5
  }

  o1 -> i2 : "bus"
  o2 -> i3 : "bus"
}
`,

  'fractal.svg': `msn "0.2.0"

grid siliconDie {
  label: "Fractal Silicon Die (Macro -> Micro -> Nano 1000x1000)"
  shape: [3, 2]

  a edgeIn { at: [0, 0] label: "h" sub: "Ingress" }
  i apiBus { at: [1, 0] label: "I" sub: "API Bus" }
  a hookIn { at: [2, 0] label: "w" sub: "Webhooks" }

  grid authTile {
    label: "Auth Tile"
    at: [0, 1]
    scale: aniso
    shape: [2, 2]
    ct lim { at: [0, 0] label: "L"  sub: "Limit" wraps: auth }
    c auth { at: [1, 0] label: "fl" sub: "Auth" }
    c iss  { at: [0, 1] label: "Is" sub: "Issuer" }
    i jwks { at: [1, 1] label: "K"  sub: "JWKS" }
    auth -> iss -> jwks
  }

  grid computeCore {
    label: "Compute Core"
    at: [1, 1]
    scale: iso
    shape: [3, 3]
    i busIn  { at: [0, 0] label: "I"  sub: "CoreIn" }
    ct guard { at: [1, 0] label: "T"  sub: "Timeout" wraps: router }
    c router { at: [2, 0] label: "fl" sub: "Router" }

    grid nanoFabric {
      label: "Nano Fabric"
      at: [1, 1]
      scale: iso
      shape: [1000, 1000]
      grid transistorCell {
        label: "Logic Gate [500,500]"
        at: [490, 490]
        span: [20, 20]
        scale: iso
        shape: [3, 1]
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
    at: [2, 1]
    scale: iso
    shape: [2, 2]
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
`,

  'traces.svg': `msn "0.2.0"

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
`,

  'wrappers.svg': `msn "0.2.0"

grid wrapperChain {
  label: "Controller wrappers T[L[c]]"
  shape: [3, 1]
  ct timeout { at: [0, 0] label: "T" wraps: limiter }
  ct limiter { at: [1, 0] label: "L" wraps: store }
  c store    { at: [2, 0] label: "c" }
}
`,

  'records.svg': `msn "0.2.0"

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
`,
};

mkdirSync(assetsDir, { recursive: true });
for (const [name, source] of Object.entries(figures)) {
  const result = globalThis.msnRender(name.replace(/\.svg$/, '.msn'), source, 'inherited');
  if (result.diagnostic) {
    throw new Error(`Failed rendering ${name}: ${result.diagnostic.message}`);
  }
  writeFileSync(join(assetsDir, name), result.svg, 'utf8');
  console.log(`Rendered ${name} (${result.svg.length} bytes)`);
}
process.exit(0);
