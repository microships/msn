# Microship Schematic Notation

Microship Schematic Notation (MSN) is the declarative language for authoring Microship Protocol (MSP) schematics and rendering them to deterministic SVG diagrams.

**MSN 0.1.0 · Public beta** (aligned with MSP 0.1.1 and `msn-engine` v0.1.0)

The [specification](msd/intro.md) documents the lexical structure, component kinds, grid layout geometry, MSP 0.1.1 flow traces, controller wrappers, color palettes, validation diagnostics, and formal EBNF grammar.

## Build

Run `msd dist` from this repository with [MSD](https://github.com/microships/msd) installed:

```sh
msd dist
msd pdf --hide-ui -o msd/dist/msn.pdf
```

The self-contained HTML is written to `msd/dist/index.html` and the printable PDF to `msd/dist/msn.pdf`. The edition opens in `copper-dark` and includes `copper-light` in the theme selector. All schematic figures in `msd/assets/` are generated directly from `msn-engine` using the `inherited` palette so they adapt cleanly to both themes.

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
