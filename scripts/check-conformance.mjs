import assert from 'node:assert/strict';
import {execFileSync as run} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(path, 'utf8');
const meta = JSON.parse(read(join(root, 'version.json')));
assert.equal(meta.languageVersion, '2.1.0');
assert.equal(meta.status, 'released');
const engine = name => resolve(root, '../tools', 'msn-' + name + '-engine');
const dir = name => resolve(root, '../tools', 'msn-' + name + '-examples', 'v' + meta.engines[name]);
const [render, live] = ['render','live'].map(name => JSON.parse(read(join(dir(name), 'manifest.json'))));
assert.equal(live.subset, false);
for (const [name, catalog] of Object.entries({render, live})) {
  assert.equal(catalog.msnVersion, meta.languageVersion);
  assert.equal(catalog.engineVersion, meta.engines[name]);
  assert.equal(new Set(catalog.examples.map(e => e.id)).size, 10);
}
assert.deepEqual(render.examples, live.examples);
for (const {file} of render.examples) {
  const source = read(join(dir('render'), file));
  assert.equal(source, read(join(dir('live'), file)), file);
  assert.ok(source.startsWith('msn "2.1.0"'));
}
const temp = mkdtempSync(join(tmpdir(), 'msn-conformance-'));
try {
  const binary = join(temp, 'render');
  run('go', ['build', '-o', binary, './cmd/msn'], {cwd: engine('render')});
  assert.equal(run(binary, ['version'], {encoding:'utf8'}).trim(), meta.engines.render);
  const sources = [...read(join(root,'msd','intro.md')).matchAll(/^~~~msn\n([\s\S]+?)^~~~/gm)];
  assert.ok(sources.length >= 6);
  for (const [i, [, source]] of sources.entries()) {
    writeFileSync(join(temp, i + '.msn'), source);
    run(binary, ['render'], {input:source});
  }
  run('go', ['test', '-count=1', './internal/document', './internal/scene', '-run', 'TestShared|TestExchangeCatalogs', '-v'], {
    cwd:engine('live'), stdio:'inherit',
    env:{...process.env, MSN_RENDER_BIN:binary, MSN_REFERENCE_DIR:temp, MSN_REFERENCE_COUNT:String(sources.length)},
  });
  console.log('Verified 10 shared examples, 9 historical sources and ' + sources.length + ' reference examples.');
} finally {
  rmSync(temp, {recursive:true,force:true});
}
