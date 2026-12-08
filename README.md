# Microship Schematic Notation

Microship Schematic Notation (MSN) is the declarative language for authoring Microship Protocol (MSP) schematics and rendering them to deterministic, multi-scale SVG diagrams.

**MSN 0.2.0 · Public beta** (aligned with MSP 0.1.1 and `msn-engine` v0.2.0)

The [specification](msd/intro.md) documents the `msn "x.y.z"` version directive, lexical structure, component kinds, classic and fractal scaled grid geometry (`scale: iso | aniso | expand`), sparse `1000×1000` fabrics, MSP 0.1.1 flow traces, controller wrappers, color palettes, validation diagnostics, and formal EBNF grammar.

## Build

Regenerate the schematic figures directly from `msn-engine` (`inherited` palette):

```sh
node scripts/render-assets.mjs
```

Build the multi-version documentation catalog (`v0.2.0` + historical tagged editions like `v0.1.0`) using [MSD](https://github.com/microships/msd):

```sh
node scripts/build-versions.mjs
```

This writes the current self-contained HTML and PDF to `msd/dist/` and the versioned catalog to `msd/dist/versions/{versions.json, v0.1.0/, v0.2.0/}` (mirroring the `engine/vX.Y.Z/` layout).

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
