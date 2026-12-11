# Microship Schematic Notation

**MSN 1.0.0 · Structural Consolidation**. Reference implementation `v1.0.0`. [MSN Engine](https://github.com/microships/msn-engine).

MSN is a declarative language for designing software as circuitry. This edition defines the 35 standard semantic subkinds and their letters and vector symbols. It retains ICF functional nodes, GSF structural areas, Ship pins, wrappers, composites, fractal scales, packet channels, and capacity analysis. [Specification](msd/intro.md).

MSP 0.1.1 remains the historical protocol baseline; the new ontology is documented here against the released engine, pending separate MSP formalization.

## Build

Build the exact `v1.0.0` WASM engine from the sibling `msn-engine` checkout:

```sh
make wasm
```

Then in this repository:

```sh
node scripts/render-assets.mjs
node scripts/build-versions.mjs
```

The figure generator uses schematic blocks from the specification and the Booking and ontology laboratory sources from the corresponding edition in the sibling `msn-examples` checkout. Set `MSN_ENGINE_DIST` or `MSN_EXAMPLES_DIR` to override those paths. It produces inherited-palette SVGs in `msd/assets/`. Commit the regenerated figures with the specification before tagging the documentation edition. The version builder compiles the current edition and existing local documentation tags into `msd/dist/` and `msd/dist/versions/`. HTML/PDF build outputs are ignored by Git. [MSD](https://github.com/microships/msd).

The documentation catalog is independent of engine tags. Fetch tags before building; historical documentation tags are immutable. The v0.3.0 engine exists but does not currently have a matching published MSN documentation edition.

Studio Site imports the generated documentation catalog using `npm run sync:docs` (or `MSN_DOCS_REBUILD=1 npm run sync:docs` to rebuild). No D1 migration or private R2 engine publication is needed for a documentation-only deploy.

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
