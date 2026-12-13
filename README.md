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

## Visual reference

- Edit the explanatory diagrams and their shared animation rules in `msd/assets/` and `msd/assets/reference.css`.
- Regenerate `roles-v210.svg` with `node scripts/render-assets.mjs`. Each symbol comes from a one-cell MSN example rendered with the matching engine.
- Check the built HTML with motion enabled and paused. Under **Walks and flows**, demand of 2 or 5 leaves the queue empty. Demand of 8 fills it in 3.33 seconds.
- Check the PDF for expanded examples and static diagrams.

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
