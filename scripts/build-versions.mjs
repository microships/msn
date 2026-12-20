import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Compiles a multi-version MSN documentation catalog using MSD:
 * - Current working checkout -> `msd/dist/` AND `msd/dist/versions/v<current>/`
 * - Every released Git tag `vX.Y.Z` (e.g. `v0.1.0`) -> compiled via `git archive`
 *   in an isolated temp dir into `msd/dist/versions/vX.Y.Z/{index.html, msn.pdf}`
 * - Emits `msd/dist/versions/versions.json` mirroring the Render edition catalog.
 */

const root = fileURLToPath(new URL('../', import.meta.url));
const msdBin = resolve(root, process.env.MSD_BIN || '../../documentation/tools/mud/bin/msd.js');
const distDir = join(root, 'msd', 'dist');
const versionsDir = join(distDir, 'versions');

const meta = JSON.parse(readFileSync(join(root, 'version.json'), 'utf8'));
if (meta.status === 'draft') {
  throw new Error('Draft MSN editions cannot enter the release catalog. Use msd dist for a local preview.');
}
if (!existsSync(msdBin)) {
  throw new Error(`MSD CLI not found at ${msdBin}. Set MSD_BIN to override.`);
}

const currentVersion = meta.version;

const labelsByVersion = {
  '0.1.0': 'MSN 0.1.0 · Classic PCB',
  '0.2.0': 'MSN 0.2.0 · Fractal Scales',
};

function parseSemver(v) {
  const [maj, min, pat] = v.replace(/^v/, '').split('.').map(Number);
  return [maj || 0, min || 0, pat || 0];
}

function compareSemverDesc(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pb[i] - pa[i];
  }
  return 0;
}

function runMsdBuild(projectDir, outDir) {
  execFileSync(process.execPath, [msdBin, 'dist'], { cwd: projectDir, stdio: 'inherit' });
  const builtDist = join(projectDir, 'msd', 'dist');
  const refs = join(projectDir, 'msd', 'index.toml');
  if (existsSync(refs)) copyFileSync(refs, join(builtDist, 'index.toml'));
  execFileSync(
    process.execPath,
    [msdBin, 'pdf', '--hide-ui', '-o', join(builtDist, 'msn.pdf')],
    { cwd: projectDir, stdio: 'inherit' },
  );
  mkdirSync(outDir, { recursive: true });
  copyFileSync(join(builtDist, 'index.html'), join(outDir, 'index.html'));
  if (existsSync(refs)) copyFileSync(refs, join(outDir, 'index.toml'));
  else rmSync(join(outDir, 'index.toml'), { force: true });
  copyFileSync(join(builtDist, 'msn.pdf'), join(outDir, 'msn.pdf'));
}

// 1. Build current working tree -> msd/dist/{index.html, msn.pdf} + versions/v<current>/
mkdirSync(versionsDir, { recursive: true });
const currentVerDir = join(versionsDir, `v${currentVersion}`);
runMsdBuild(root, currentVerDir);

const built = new Map();
built.set(currentVersion, {
  version: currentVersion,
  label: meta.label || labelsByVersion[currentVersion] || `MSN ${currentVersion}`,
  msp: meta.msp || '0.1.1',
  dir: `v${currentVersion}`,
});

// 2. Discover historical vX.Y.Z Git tags and compile each in isolation via `git archive`
let tags = [];
try {
  const raw = execFileSync('git', ['tag', '-l', 'v*.*.*'], { cwd: root, encoding: 'utf8' });
  tags = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
} catch {
  tags = [];
}

for (const tag of tags) {
  const ver = tag.replace(/^v/, '');
  if (built.has(ver)) continue;
  const stageDir = mkdtempSync(join(tmpdir(), `msn-docs-${ver}-`));
  try {
    const tarPath = join(stageDir, 'src.tar');
    const srcDir = join(stageDir, 'src');
    mkdirSync(srcDir, { recursive: true });
    execFileSync('git', ['archive', '--format=tar', '-o', tarPath, tag], { cwd: root });
    execFileSync('tar', ['-xf', tarPath, '-C', srcDir]);

    const tagOut = join(versionsDir, `v${ver}`);
    runMsdBuild(srcDir, tagOut);

    let tagMeta = {};
    const tagMetaPath = join(srcDir, 'version.json');
    if (existsSync(tagMetaPath)) {
      tagMeta = JSON.parse(readFileSync(tagMetaPath, 'utf8'));
    }

    built.set(ver, {
      version: ver,
      label: tagMeta.label || labelsByVersion[ver] || `MSN ${ver}`,
      msp: tagMeta.msp || '0.1.1',
      dir: `v${ver}`,
    });
  } finally {
    rmSync(stageDir, { recursive: true, force: true });
  }
}

const versions = [...built.values()].sort((a, b) => compareSemverDesc(a.version, b.version));
const catalog = {
  format: 1,
  default: currentVersion,
  versions,
};

writeFileSync(join(versionsDir, 'versions.json'), JSON.stringify(catalog, null, 2) + '\n');
console.log(`Built multi-version MSN docs (${versions.map(v => `v${v.version}`).join(', ')}) -> ${versionsDir}`);
