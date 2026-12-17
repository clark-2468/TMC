# Phase 2 dependency triage

15 December 2026 · [Public remediation log](security-remediation-log.md) · [Python assessment](web-python-security.md)

The GitHub push summary on the default branch reported 191 dependency warnings, including four critical, 118 high, 50 moderate and 19 low. Main `05d7e24` and web-migration `0760e95` had identical dependency inputs. Only the four critical records could be reconciled individually. The integration lacked dashboard access. Do not infer the identities or disposition of the remaining 187 from an npm scan.

Independent `pnpm audit --json` results on the frozen baseline follow. These are advisory and range entries per workspace and can overlap. A package can be present but unused, optional or bundled into a different target. Keep private exports out of Git.

| Workspace | Critical | High | Moderate | Low | Web relevance |
| --- | ---: | ---: | ---: | ---: | --- |
| Root | 2 | 31 | 21 | 9 | Includes shipped extensions, desktop, tests and tooling. |
| Build | 1 | 4 | 8 | 1 | Produces artefacts. Review CI permissions and untrusted build inputs. |
| Remote | 0 | 23 | 1 | 1 | Only the KaTeX record had a path from the web importer. Remote server tar and Zod paths do not originate there. |

## Phase 3D inventory

See the [21 scientific wheels, licences and sizes](web-scientific-python.md#inventory). All hashes, versions and approved relationships are pinned. No npm inputs or cross-spawn safeguards changed. Maintain the independent semver investigation and retain distribution gates.

## Phase 3B inventory

No new dependency or lockfile change. The [project archive reader and writer](web-project-files.md) use typed arrays, Web Crypto, browser streams and native raw DEFLATE decoding. Stored ZIPs use no decompressor. The project store retains IndexedDB schema 1. No scientific packages or additional execution assets are staged. Keep the independent semver investigation separate from this feature.

## Priorities

1. [Windows command injection](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) accounts for all four critical resolutions. Root has cross-spawn 6.0.6 and 7.0.6, build and standalone Claude each have 7.0.6. The latter uses a separate npm lock and its own audit. The MCP stdio client and Windows runners warrant attention even though the browser has no such process API. [Separate PR #21](https://github.com/clark-2468/TMC/pull/21) contains the path inventory, compatible updates and Windows checks. Recheck on integration and after a default-branch scan. This runtime change does not include the fixes.
2. Review [Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) in the packaged Markdown and Mermaid extensions first. Both declare 4.4.3. [#20](https://github.com/clark-2468/TMC/pull/20) proposes 4.6.7, leaves v3 paths and overlaps other lockfile work. Confirm which inputs reach bundled validators. [KaTeX](https://github.com/advisories/GHSA-238p-pmpm-9mq7) 0.16.47 is present in the staged web tree and Markdown graphs. Evaluate 0.18.2 or later with rendering and sanitisation tests before crossing versions.
3. Prioritise archive processing separately. The root and remote reports each include 22 high tar records. Distinguish remote extraction and build inputs from static web assets. The Python test harness verifies the exact archive digest before parsing regular files into memory. It extracts nothing to disk. Audit embedded CPython and Wasm dependencies separately from npm.
4. [#11](https://github.com/clark-2468/TMC/pull/11) covers qs, XML adapters and test serialisation. [#12](https://github.com/clark-2468/TMC/pull/12) covers CSV, proxy certificate tests and IP handling. [#15](https://github.com/clark-2468/TMC/pull/15) targets simulation Electron, [#17](https://github.com/clark-2468/TMC/pull/17) Node source-map readers and [#18](https://github.com/clark-2468/TMC/pull/18) build authentication. Review runtime consumers before classifying tooling dependencies as unreachable. Reconcile shared lockfiles on a fresh base, retain policy checks and run packaging and desktop validation independently. None was merged here.

Before distribution obtain the remaining dashboard inventory, map exact versions and bundled code to reachable inputs, check vendored libraries and licences, review high findings in CI and Windows agents, and verify fixes in the appropriate branch. Existing checks and the seven-day policy remain in force.

## Default branch follow-up

On 16 December 2026 the three affected lockfiles on default branch `main` at `05d7e24` still matched `web-migration` at `0760e95`. The lockfile-only diff from #21 applied cleanly in a temporary main index. No other open main PR supplied the fix. Merging #21 into the migration branch leaves all four default-branch resolutions unchanged.

Recommend a separately approved PR based directly on refreshed main. Carry just the compatible 6.0.10 and 7.1.2 updates and appropriate review evidence. Adapt the Windows check to target main. Retargeting #21 would include unrelated migration changes. Recheck overlapping lockfiles, immutable agent artefacts, frozen installs, audits, Windows launches and default-branch security results. Confirm the four alerts after a fresh Dependabot scan. No main change or alert dismissal is authorised here.

Registry checks at #21 commit `3d30c11` found no cross-spawn or critical records in root, build or standalone Claude. Root still had 27 high, 24 moderate and 9 low records. Build had 2 high, 10 moderate and 1 low. Claude reported zero. Since the earlier review, [the semver advisory](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) added three moderate range records in root and two in build on unchanged locks. Assess affected extension, test and tooling consumers separately.
