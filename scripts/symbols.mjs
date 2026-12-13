// Build an inline symbol library from the same inherited Render WASM used
// for full schematics. Each role is rendered separately to avoid clipping.
export function symbolLibrary(specification, version, render) {
  const entries = [...specification.matchAll(/href="#msn-role-([icf])-([a-z_]+)"/g)];
  const unique = new Map(entries.map(([, family, kind]) => [family + '-' + kind, {family, kind}]));
  if (unique.size !== 35) throw Error('Expected all 35 MSN 2.1.0 roles');
  const out = ['<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'];
  for (const [id, {family, kind}] of unique) {
    const input = `msn "${version}" grid icon { shape: [1,1] symbols: true ${family} sample {at:[0,0] kind:${kind}} }`;
    const {svg, diagnostic} = render('symbol.msn', input, 'inherited');
    const start = svg?.match(/<g class="msn-kind-symbol" data-symbol="([^"]+)"[^>]*>/);
    if (!start || start[1] !== kind) throw Error('Missing ' + id + ' ' + JSON.stringify(diagnostic));
    const body = svg.slice(start.index + start[0].length);
    let depth = 1;
    for (const token of body.matchAll(/<\/?g\b[^>]*>/g)) {
      depth += token[0].startsWith('</') ? -1 : 1;
      if (!depth) {
        out.push(`<symbol id="msn-role-${id}" viewBox="-10 -10 20 20">${body.slice(0, token.index).trim()}</symbol>`);
        break;
      }
    }
    if (depth) throw Error('Unclosed symbol ' + id);
  }
  return out.join('\n') + '\n</defs></svg>\n';
}
