# Windows process launch dependency review

15 December 2026 · [Remediation policy](../security-remediation-log.md) · [Agent packaging](../../../build/agent-sdk/README.md)

## Scope and version selection

The compared revisions were main `05d7e24` and web-migration `0760e95`. Git showed no differences in manifests, workspace policies or lockfiles. Four affected resolutions across the three lockfiles match [CVE-2026-137199](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), Windows batch command injection, CWE-78, CVSS v4 9.2. GitHub's public advisory API lists 6.0.7 and 7.1.0 as the first fixes. Also account for [CVE-2026-137198](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) and [CVE-2026-137197](https://github.com/advisories/GHSA-w3gc-668g-rf8f). The latter raises the floors to 6.0.8 and 7.1.1.

The [npm registry](https://registry.npmjs.org/cross-spawn) placed the 6x and 7x tags at [6.0.10](https://registry.npmjs.org/cross-spawn/6.0.10) and [7.1.2](https://registry.npmjs.org/cross-spawn/7.1.2), both published on 29 November. Existing ranges accept them. Update 6.0.6 and 7.0.6 within their respective majors, preserving the seven-day restriction. No overrides, changes to consumers or jump to the 8.0.0 latest tag.

| Graph | Risk and disposition |
| --- | --- |
| Browser distribution | No path in remote/web or the remote lockfile. No cross-spawn package in the staged web tree. A browser worker lacks the Windows process API. Build provenance still matters. |
| Desktop | The root MCP SDK and agent SDK are development dependencies. Copilot declares the MCP SDK and Google GenAI as dependencies. Review Windows stdio use, the actual extension bundle and any untrusted arguments before claiming desktop safety. Electron itself is unchanged. |
| Build and CI | The 6.x resolution comes from npm-run-all in the Copilot and chat-lib development manifests. The 7.x line includes test runners, packaging and MCP tooling. Treat Windows jobs consuming PR content as sensitive. Linux runs cannot establish Windows quoting behaviour. |
| Standalone agent | The Claude tarball uses its own npm lockfile. The installed MCP SDK stdio client imports cross-spawn. Retain all approval and workspace trust checks. No agent service was contacted. Changing a transitive version can change tarball bytes at an unchanged SDK version. [The uploader](../../../build/agent-sdk/upload.ts) rejects a different digest at an existing key. Check release inventory and coordinate a new version if needed. Never overwrite immutable history. |

Open PRs #11 and #20 touch both pnpm lockfiles. #12, #15 and #17 overlap root policy or dependencies, #18 the build graph. None proposes this fix. Re-resolve and retest on the chosen base if any lands. Do not take a complete lockfile from a competing branch.

## Verification

Used Node 24.22.1, pnpm 12.16.0 and the bundled npm 11.19.1 for the standalone npm project, which declares no separate manager version. Run `pnpm update -r cross-spawn --lockfile-only --ignore-scripts` in the root and build projects. Drop unrelated resolution churn such as the observed tinyglobby edge. In the standalone Claude directory use `npm update cross-spawn --package-lock-only --ignore-scripts --before=2026-12-08`. Inspect diffs and rerun the frozen [web recipe](../web-build.md). Do not use npm to install either pnpm workspace.

- Frozen pnpm installs and policy checks passed for root, build and remote web. Claude `npm ci --ignore-scripts --omit=optional` passed and `npm ls cross-spawn --all` resolved 7.1.2. Native agent binaries were excluded.
- Independent registry audit records in root went from 63 to 57 and build from 14 to 11. Both still report other issues. No remaining cross-spawn matches or critical records there. Claude npm audit went from three vulnerable nodes in one chain to zero. These tools count differently. No GitHub closure is claimed.
- Linux native Node launch with a spaced Unicode argument succeeded via npm-run-all, npm-run-all2, the build promise wrapper's dependency and the Claude MCP dependency. Build type checking, client compilation, six agent SDK tests, eight browser lesson tests, all five source lessons and invalid-version rejection passed. Early test and type-check attempts lacked root tar and tsc until installation finished. The source harness logged missing unbuilt extension bundles.
- [Targeted Windows check](../../../.github/workflows/tmc-windows-spawn.yml) exercises native and ordinary npm.cmd launches. Hosted results must be checked separately. No exploit payloads, Windows desktop packaging, real agent runs, release upload or signed build were attempted. Confirm the default branch after any separately approved merge.

## Verification after integration

**Verified fixed on 16 December 2026.** [#21](https://github.com/clark-2468/TMC/pull/21) reached web-migration at `a3c94d16c26`. Independent [#23](https://github.com/clark-2468/TMC/pull/23) reached main at `62a4362fbd90b5933a8d0cc87e48fef8b00bdd55`. Its tree matched the tested head `df29199af59be8ca121e52263e5946635999c30f`. Both branches now resolve 6.0.10 and 7.1.2 in root, and 7.1.2 in build and standalone Claude. No affected resolution remains in the inspected locks.

The [Windows job](https://github.com/clark-2468/TMC/actions/runs/49848366351) passed native and batch launch checks through both root versions, the build wrapper and the standalone MCP client. All five PR CodeQL analyses passed. The owner inspected all four individual Dependabot pages for GHSA-ghv9-86vm-4v8m after integration and confirmed **Fixed** on each. The display gave a relative time only. The integration received HTTP 403, so the owner’s inspection is the closure evidence. Monitoring concluded. The four records concern a single advisory. Other advisories, desktop packaging, agent approval checks and immutable release artefacts remain separate.

## Transitive paths before remediation

These are the distinct importer and package-name paths from the resolved dependency snapshots, cross-checked against pnpm audit. Peer variants with the same chain of names are grouped. A path shows resolution and does not establish invocation. The same consumers remain after the patch.

### Root workspace

```text
. > @anthropic-ai/claude-agent-sdk > @modelcontextprotocol/sdk > cross-spawn@7.0.6
. > @modelcontextprotocol/sdk > cross-spawn@7.0.6
. > @vscode/component-explorer-cli > @modelcontextprotocol/sdk > cross-spawn@7.0.6
. > @vscode/component-explorer-cli > vite-plugin-istanbul > test-exclude > glob > foreground-child > cross-spawn@7.0.6
. > @vscode/gulp-electron > rcedit > cross-spawn-windows-exe > @malept/cross-spawn-promise > cross-spawn@7.0.6
. > @vscode/l10n-dev > glob > foreground-child > cross-spawn@7.0.6
. > @vscode/test-cli > c8 > foreground-child > cross-spawn@7.0.6
. > @vscode/test-cli > glob > foreground-child > cross-spawn@7.0.6
. > c8 > foreground-child > cross-spawn@7.0.6
. > npm-run-all2 > cross-spawn@7.0.6
extensions/copilot > @google/genai > @modelcontextprotocol/sdk > cross-spawn@7.0.6
extensions/copilot > @modelcontextprotocol/sdk > cross-spawn@7.0.6
extensions/copilot > @vscode/test-cli > c8 > foreground-child > cross-spawn@7.0.6
extensions/copilot > @vscode/test-cli > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot > @vscode/test-cli > mocha > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot > mocha > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot > mocha-junit-reporter > mocha > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot > mocha-multi-reporters > mocha > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot > npm-run-all > cross-spawn@6.0.6
extensions/copilot > rimraf > glob > foreground-child > cross-spawn@7.0.6
extensions/copilot/chat-lib > npm-run-all > cross-spawn@6.0.6
extensions/copilot/chat-lib > rimraf > glob > foreground-child > cross-spawn@7.0.6
test/automation > npm-run-all2 > cross-spawn@7.0.6
test/monaco > css-loader > webpack > webpack-cli > cross-spawn@7.0.6
test/monaco > file-loader > webpack > webpack-cli > cross-spawn@7.0.6
test/monaco > style-loader > webpack > webpack-cli > cross-spawn@7.0.6
test/monaco > warnings-to-errors-webpack-plugin > webpack > webpack-cli > cross-spawn@7.0.6
test/monaco > webpack > webpack-cli > cross-spawn@7.0.6
test/monaco > webpack-cli > cross-spawn@7.0.6
test/sanity > mocha > glob > foreground-child > cross-spawn@7.0.6
test/sanity > mocha-junit-reporter > mocha > glob > foreground-child > cross-spawn@7.0.6
test/scenario > npm-run-all2 > cross-spawn@7.0.6
test/smoke > npm-run-all2 > cross-spawn@7.0.6
```

### Build workspace

```text
. > @malept/cross-spawn-promise > cross-spawn@7.0.6
. > vscode-universal-bundler > @malept/cross-spawn-promise > cross-spawn@7.0.6
```

### Standalone Claude SDK

```text
agent-sdk-claude > @anthropic-ai/claude-agent-sdk@0.3.304 > @modelcontextprotocol/sdk@1.32.2 > cross-spawn@7.0.6
```
