# Microship Schematic Notation

[MSN 2.1.1](msd/intro.md) documents the shared MSN 2.1.0 language for Render 2.1.0 and Live 2.2.0. Source files keep `msn "2.1.0"`. The reference version and the file header are recorded separately in `version.json`. The [2.0.0 draft](msd/draft-2.0.0.md) remains a historical proposal. The [1.2.0 reference](msd/legacy-1.2.0.md), earlier tags and their original figures remain available.

The reference starts with a containment tree and proposes explicit, single-role I/O pins on every communicating node. MSN 2.1.0 still accepts generic pins and direct node endpoints. The [MSM 0.1.0](https://github.com/microships/msm/tree/v0.1.0) applies these concepts to Entry, Core and Exit. The grammar, engine compatibility and published [2.1.0 edition](https://github.com/microships/msn/tree/v2.1.0) stay unchanged.

The [Notation API](msd/intro.md#9-notation-api) has three complete files for leaves and pins, composites, and traffic. Each fenced MSN example runs through the same exchange checks as the rest of the reference.

## Verify the edition

Run the following in a private workspace with the matching Render and Live engines and both example catalogs. For development across unpublished checkouts, follow the Go workspace instructions in the Live engine README.

~~~sh
node scripts/check-conformance.mjs
make -C ../tools/msn-render-engine wasm
node scripts/render-assets.mjs
make dist
msd pdf --hide-ui -o msd/dist/msn.pdf
~~~

The checker compares the Render v2.1.0 and Live v2.2.0 catalogs, exercises both engines and checks semantic and SVG stability across Live export. The figure generator uses only matching Render WASM with the inherited palette. MSD builds only the file selected in the MSD configuration. Generated HTML and PDF stay in the ignored build directory. Engine, UI and notation versions can evolve independently after the joint baseline.

## Visual reference

- Edit the explanatory diagrams and their shared animation rules in `msd/assets/` and `msd/assets/reference.css`.
- Regenerate `roles-v210.svg` with `node scripts/render-assets.mjs`. Each symbol comes from a one-cell MSN example rendered with the matching engine.
- Check the built HTML with motion enabled and paused. Under **One pin, two faces**, switch between the two scopes. The owner and role of the middle pin stay visible in each view. Under **Walks and flows**, demand of 2 or 5 leaves the queue empty. Demand of 8 fills it in 3.33 seconds.
- Check the PDF for expanded examples and static diagrams.

## Reference index

[Open the GitHub references](msd/index.toml). Run `make dist` to build `msd/dist/index.html` and `msd/dist/index.toml` together. The source index on `main` supports discovery. Resolve stable Git tags for the actual reading list or use the edition required by the component. See the [developer guide](https://github.com/microships/agents/blob/main/developer.md).

## License

Copyright © 2026 Lucas Nicolás Masiero. All rights reserved. See [LICENSE](LICENSE).
