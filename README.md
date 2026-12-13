# Microship Schematic Notation

[MSN 2.1.0](msd/intro.md) is the shared language reference for Render and Live. The [2.0.0 draft](msd/draft-2.0.0.md) remains a historical proposal. The [1.2.0 reference](msd/legacy-1.2.0.md), earlier tags and their original figures remain available.

## Verify the edition

Run the following in a private workspace with the matching Render and Live engines and both example catalogs. For development across unpublished checkouts, follow the Go workspace instructions in the Live engine README.

~~~sh
node scripts/check-conformance.mjs
make -C ../render/msn-engine-render wasm
node scripts/render-assets.mjs
msd dist
msd pdf --hide-ui -o msd/dist/msn.pdf
~~~

The checker compares the two v2.1.0 catalogs, exercises both engines and checks semantic and SVG stability across Live export. The figure generator uses only matching Render WASM with the inherited palette. MSD builds only the file selected in the MSD configuration. Generated HTML and PDF stay in the ignored build directory. Engine, UI and notation versions can evolve independently after the joint baseline.

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
