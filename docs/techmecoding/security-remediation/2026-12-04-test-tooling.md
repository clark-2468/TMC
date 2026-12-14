# Vite, Vitest and Terser tooling alerts

## What the warnings mean

- Vite development tooling had five historical findings involving origin handling, file access restrictions and the bundled editor launcher: [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw), [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22), [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw), [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm) and [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv).
- Vitest's mock-registration server and file redirect handling had two historical findings: [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) and [GHSA-xp26-3454-mjgp](https://github.com/advisories/GHSA-xp26-3454-mjgp).
- Terser's handling of input source maps could retain unwanted source text in output maps: [GHSA-6jpm-p5cq-9q44](https://github.com/advisories/GHSA-6jpm-p5cq-9q44).

These are development, test and build-tool findings. They do not, by themselves, establish exposure in a packaged TMC application.

## What changed and why

Use Vite 8.1.7 in the Copilot extension/library and Monaco test workspace, staying on the first patched minor line. Upgrade Vitest and its lockstep internal packages, including the mocker, to 4.1.12. Limit Terser 5.51.3 to the webpack minifier's dependency edge, within its existing major range. The separate `rolldown-vite` development dependency in the build workspace is not changed. No CI workflow or release-age setting is changed.

## Verification and status

- The new root lockfile passes frozen pnpm 12.16.0 and the workspace supply-chain checks across 56 projects.
- Three actual Copilot suites passed on the new Vite/Vitest pair (119 tests).
- The Vite build bundled a normal worker URL fixture using the same ESM URL plug-in and import syntax as the Monaco check. Webpack with the exact resolved Terser minifier produced an executable fixture and a usable production source map.
- This does not replace the full Monaco distribution/browser test, generated chat-library suite or Windows packaging. Keep the PR in draft until the relevant broader checks are reviewed. The eight historical findings are not confirmed fixed until GitHub rescans the default branch.
