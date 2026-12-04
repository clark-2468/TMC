# WebSocket dependency remediation · 4 December 2026

Companion to the [TMC security remediation log](https://github.com/clark-2468/TMC/blob/c38999853e837c7948c3533e621fc9d6242d1f53/docs/techmecoding/security-remediation-log.md).

- **Warning:** Three high-severity reports in the 3 December Dependabot baseline matched [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr). A WebSocket peer can cause automatic replies to accumulate faster than they are sent, exhausting memory. The advisory does not establish that each TMC consumer is exposed to untrusted peers.
- **Change:** Re-resolve `ws` in the desktop/workspace and remote lockfiles. Use 8.23.0 for the existing 8.x consumers and 7.5.14 for the browser tooling path that still requires 7.x. The root, remote, script and smoke manifests already accept the relevant versions. Checked the ranges of the transitive consumers and updated the matching peer-resolution keys. No dependency overrides or exception to the new-package policy.
- **Why this change:** These are the first patched releases in the existing major lines. This keeps the consumer contracts and avoids a broader browser-tooling migration.
- **Verification:** Frozen lockfile and supply-chain checks passed with pnpm 12.16.0 (56 root workspace projects and two remote projects). Both patched versions passed local loopback handshake, message round-trip, ordinary ping/pong and clean-close checks on Node 24. The full desktop and remote distribution builds were not run locally.
- **Status:** Verified locally. Count as Fixed only once the change is on `main` and GitHub confirms the original alerts have been resolved.
