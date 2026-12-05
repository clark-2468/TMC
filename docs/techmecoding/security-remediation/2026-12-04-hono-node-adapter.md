# Hono Node adapter remediation · 4 December 2026

Companion to the [TMC security remediation log](https://github.com/clark-2468/TMC/blob/c38999853e837c7948c3533e621fc9d6242d1f53/docs/techmecoding/security-remediation-log.md).

- **Warnings:** Two separate baseline reports target `@hono/node-server`, rather than Hono core: [static-path handling could miss middleware](https://github.com/advisories/GHSA-rmxm-3fg6-px4f) and [a path-separator difference could bypass proxy access rules](https://github.com/advisories/GHSA-jpvv-r467-5p4w). The vulnerable adapter was resolved by the root workspace MCP SDK. The findings do not establish that either code path is externally reachable in TMC.
- **Change and rationale:** Resolve 1.19.17 to 2.1.11 under both MCP SDK peer variants. The parent explicitly supports this 2.x range and the workspace's Hono 4.13.23 and Node 24 satisfy the new adapter's requirements. The standalone Claude lock already points to 2.1.11 and is unchanged. The update addresses both reports, without an override or release-age exception.
- **Verification:** Frozen pnpm 12.16.0 lockfile and supply-chain checks passed across 56 root workspace projects. A Node 24 smoke test loaded the published SDK and exercised the adapter on loopback: JSON and static-file routes both ran their middleware, the expected file was returned, and a missing file returned 404. Full TMC builds and actual deployed proxy configurations were not tested.
- **Status:** This is separate from the five Hono core findings. Do not count it as Fixed until GitHub confirms closure on `main`.
