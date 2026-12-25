# Build source-map URI decoder

## What the warnings mean

[GHSA-vcc3-ghjq-m6fr](https://github.com/advisories/GHSA-vcc3-ghjq-m6fr) and [GHSA-qr28-fpjm-wq7f](https://github.com/advisories/GHSA-qr28-fpjm-wq7f) describe excessive work when decoding certain malformed URL text. Both historical findings refer to the old `decode-uri-component` resolution used by the Node source-map tooling.

## What changed and why

Use 0.5.1 only for the two `source-map-resolve` versions in the lockfile. The supported decoder is ESM, while those two readers use CommonJS, so each consumer has a minimal patch that reads the default export under the repository's Node 24 toolchain. Their existing handling of literal plus signs and source-map data is unchanged. The bundled browser file shipped inside the old reader was not replaced or audited by this change.

## Verification and status

- Frozen pnpm 12.16.0 and supply-chain verification passed across 56 workspace projects; the dependency graph no longer resolves decoder 0.2.2.
- Both reader versions resolved the same normal external map, including spaces, plus signs and Unicode. Normal CSS and gulp-sourcemaps output was identical before and after the upgrade.
- Full packaging and the old package's browser entry were not tested. Review as a draft; do not count the two historical findings as fixed until the default-branch rescan.
