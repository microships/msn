# MSN specification repository instructions

Read [README.md](README.md) and [the specification](msd/intro.md) before editing.

- Develop the language documentation in `msd/intro.md` and keep its SVG figures in `msd/assets/` generated directly by `msn-engine` (`inherited` palette) so examples match actual engine behavior.
- Keep documented syntax, validation rules, node kinds, trace operators, and diagnostics strictly aligned with `sdk/toolkit/msn-engine` and the matching MSP paper (`core/msp`).
- Build with `msd dist` (and `msd pdf --hide-ui -o msd/dist/msn.pdf` when Chrome/Chromium is available) and verify rendered output. Generated artifacts in `msd/dist/` are build outputs and remain gitignored.
- Preserve the proprietary copyright notice and root [LICENSE](LICENSE). Obtain explicit authorization before committing, pushing, tagging, or granting additional permissions.
