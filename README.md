# Microship Schematic Notation

**MSN 2.0.0 · Spatial Incidence — draft.** One proposed common language for Render and Live. The draft replaces fundamental GSF area families with independent spatial mode, ICF nature and named incidence. It does not claim current engine compatibility or change MSP 0.1.1.

- [Current draft](msd/intro.md)
- [Preserved historical MSN 1.2.0 reference](msd/legacy-1.2.0.md)
- [Existing Render implementation](https://github.com/microships/msn-engine)
- [Existing Live implementation](https://github.com/microships/msn-engine-pro)

The engine repositories have independent release cycles. The 2.0.0 edition must not be tagged/published until the draft is reviewed and its canonical core has conformance implementations. The 1.x historical tags and generated figures remain unchanged.

## Build draft documentation

Run `msd dist` using the repository's MSD configuration. The conceptual SVGs referenced by the draft are committed source assets; no matching 2.0.0 engine build is required. Do not run the historical render-assets generator against this draft. The version catalog is reserved for published compatible editions; avoid synchronizing a draft into the public Studio catalog before ratification.

HTML/PDF outputs are ignored by Git. Historical engine-generated figures remain available in the 1.2.0 reference. [MSD](https://github.com/microships/msd).

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
