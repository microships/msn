# Microship Schematic Notation

**MSN 0.4.0 · Public beta · ICF + GSF** — reference implementation: [msn-engine v0.4.0](https://github.com/microships/msn-engine/tree/v0.4.0).

MSN is a declarative language for designing software as circuitry. Its [specification](msd/intro.md) describes functional nodes (Interface, Concrete, Flow Control), communication edges, structural areas (Grid, Ship, Family), IO pins, semantic annotations, wrappers, composite and atomic-sized micro-composite geometry, fractal scales, packet channels, capacity analysis and validation.

MSP 0.1.1 remains the historical protocol baseline; the new ontology is documented here against the released engine, pending separate MSP formalization.

## Build

From the sibling `msn-engine` checkout at v0.4.0, build the WASM catalog:

```sh
node scripts/build-versions.mjs
```

Then in this repository:

```sh
node scripts/render-assets.mjs
node scripts/build-versions.mjs
```

The figure generator requires the exact engine version and produces inherited-palette SVGs in `msd/assets/`. Commit the regenerated figures with the specification before tagging the documentation edition. The version builder compiles the current edition and existing local documentation tags with [MSD](https://github.com/microships/msd) into `msd/dist/` and `msd/dist/versions/`. HTML/PDF build outputs are ignored by Git.

The documentation catalog is independent of engine tags. Fetch tags before building; historical documentation tags are immutable. The v0.3.0 engine exists but does not currently have a matching published MSN documentation edition.

Studio Site imports the generated documentation catalog using `npm run sync:docs` (or `MSN_DOCS_REBUILD=1 npm run sync:docs` to rebuild). No D1 migration or private R2 engine publication is needed for a documentation-only deploy.

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
