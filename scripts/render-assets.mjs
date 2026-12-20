import { symbolLibrary } from './symbols.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const metadata = JSON.parse(readFileSync(join(root, 'version.json'), 'utf8'));
if (metadata.status === 'draft') throw new Error('Draft specification: conceptual figures are already committed; build with MSD, not the historical engine renderer.');
const version = metadata.engines.render;
const siblingEngineDist = resolve(root, '../tools/msn-render-engine/dist');
const versioned = join(siblingEngineDist, 'versions', 'v' + version);
const currentManifest = join(siblingEngineDist, 'manifest.json');
const currentMatches = existsSync(currentManifest) && JSON.parse(readFileSync(currentManifest, 'utf8')).version === version;
const engineDist = process.env.MSN_ENGINE_DIST
  ? resolve(root, process.env.MSN_ENGINE_DIST)
  : currentMatches ? siblingEngineDist : versioned;
const assetsDir = join(root, 'msd', 'assets');

for (const name of ['msn.wasm', 'wasm_exec.js']) {
  if (!existsSync(join(engineDist, name))) throw new Error('Missing engine artifact ' + name + ' at ' + engineDist + '. Build msn-engine-render first.');
}
await import(pathToFileURL(join(engineDist, 'wasm_exec.js')).href);
const go = new globalThis.Go();
const { instance } = await WebAssembly.instantiate(readFileSync(join(engineDist, 'msn.wasm')), go.importObject);
go.run(instance).catch(error => { console.error(error); process.exit(1); });
if (globalThis.msnEngineVersion !== version) {
  throw new Error('Expected engine ' + version + ', got ' + globalThis.msnEngineVersion + ' at ' + engineDist);
}

const suffix = '-v' + version.replaceAll('.', '');
const specification = readFileSync(join(root, 'msd', 'intro.md'), 'utf8');
const figures = new Map();
const inlineFigure = /^\x60{3}(?:msn|text)\r?\n(msn "[^\r\n]+"[\s\S]*?)^\x60{3}\r?\n\r?\n!\[[^\r\n\]]*\]\(assets\/([\w-]+)\.svg\)/gm;
for (const [, source, name] of specification.matchAll(inlineFigure)) {
  if (name.endsWith(suffix)) figures.set(name, source);
}

const examplesDir = resolve(root, process.env.MSN_EXAMPLES_DIR || '../tools/msn-render-examples', 'v' + version);
for (const name of ['universal-pins', 'interface-wrappers', 'checkout']) {
  figures.set(name + suffix, readFileSync(join(examplesDir, name + '.msn'), 'utf8'));
}

const symbols = 'roles' + suffix;
const references = [...specification.matchAll(/!\[[^\r\n\]]*\]\(assets\/([\w-]+)\.svg\)/g)]
  .map(([, name]) => name)
  .filter(name => name.endsWith(suffix));
for (const name of references) {
  if (name !== symbols && !figures.has(name)) throw new Error('No MSN source for figure ' + name);
}


const rendered = new Map();
for (const [name, source] of figures) {
  if (!source.startsWith('msn "' + metadata.languageVersion + '"')) {
    throw new Error('Figure ' + name + ' must declare MSN ' + metadata.languageVersion);
  }
  const result = globalThis.msnRender(name + '.msn', source, 'inherited');
  if (result.diagnostic || typeof result.svg !== 'string') {
    throw new Error('Failed rendering ' + name + ': ' + JSON.stringify(result.diagnostic));
  }
  rendered.set(name, result.svg);
}
if (specification.includes(`assets/${symbols}.svg`)) {
  rendered.set(symbols, symbolLibrary(specification, metadata.languageVersion, globalThis.msnRender));
}
// Do not write partial figure sets if any source fails.
mkdirSync(assetsDir, { recursive: true });
for (const [name, svg] of rendered) {
  writeFileSync(join(assetsDir, name + '.svg'), svg, 'utf8');
  console.log('Rendered ' + name + '.svg (' + svg.length + ' bytes)');
}
process.exit(0);
