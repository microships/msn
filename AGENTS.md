# MSN specification repository instructions

Read [README.md](README.md) and [the specification](msd/intro.md) before editing.

- Develop the language specification in `msd/intro.md`. Draft conceptual figures in `msd/assets/` must be labeled as explanatory, not claimed as engine outputs. For released implementation-backed examples, generate figures from the exact compatible engine (`inherited` palette). Preserve historical generated figures.
- Keep the draft explicit about proposed syntax vs implemented behavior; after ratification, Render and Live must conform to the common spatial core with independent optional-profile declarations. Do not claim current implementation support without shared conformance evidence. MSP remains separately versioned.
- Build with `msd dist` (and `msd pdf --hide-ui -o msd/dist/msn.pdf` when Chrome/Chromium is available) and verify rendered output before publication. Do not run historical engine figure generation or publish a draft to Studio's released edition catalog. Generated artifacts in `msd/dist/` are build outputs and remain gitignored.
- Preserve the proprietary copyright notice and root [LICENSE](LICENSE). Obtain explicit authorization before committing, pushing, tagging, or granting additional permissions.
