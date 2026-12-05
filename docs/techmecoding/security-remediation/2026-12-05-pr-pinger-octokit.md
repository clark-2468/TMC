# PR Pinger GitHub client dependency updates

Two Dependabot findings affect the repository's self-hosting PR Pinger
extension: [GHSA-rmvr-2pp2-xj38](https://github.com/advisories/GHSA-rmvr-2pp2-xj38)
and [GHSA-xx4v-prfh-6cgc](https://github.com/advisories/GHSA-xx4v-prfh-6cgc).
Both describe inefficient regular expressions in older Octokit HTTP response
handling; the impact is excessive processing rather than exposure of a user's
GitHub token.

The old GraphQL client was the only root lockfile consumer of
`@octokit/request` 6.2.8 and `@octokit/request-error` 3.0.3. Update the direct
GraphQL dependency from 5.0.6 to the 9.0.1 resolution already in use elsewhere
in the monorepo. It resolves to request 10.0.3 and request-error 7.0.0, outside
both published affected ranges. This keeps the existing PR query logic and
avoids applying a repository-wide override or upgrading any learner-facing
GitHub integration.

The new dependency is ESM-only. The extension's CommonJS entry works on
the repository's Node 24 runtime. Declare VS Code 1.101 or later as the
extension minimum rather than claiming support on older extension hosts;
[VS Code 1.101](https://code.visualstudio.com/updates/v1_101) moved the
extension host from Node 20 to Node 22. This is a repository developer
extension, not a change to TMC's desktop requirements.

## Verification

- Regenerated the root lockfile using pnpm 12.16.0, then checked a frozen
  lockfile-only install across all 56 workspace projects and a focused frozen
  install. Kept the seven-day release-age rule enabled.
- Compiled the actual extension with the repository's TypeScript compilers and
  ran its compiled CommonJS entry on Node 24 with minimal VS Code API stubs and
  a local fetch mock. Checked signed-out status, the authenticated PR list,
  the visible PR, a parameterised follow-up query and removal after review.
- No live GitHub calls or GUI extension-host testing. This record does not
  imply that Dependabot has closed the findings on the default branch.
