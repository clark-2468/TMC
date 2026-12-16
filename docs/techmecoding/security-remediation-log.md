# TMC security remediation log

This is a public, evidence-based record of warning remediation. Use public advisories and repository paths here; keep restricted dashboard exports and alert-specific locations out of Git.

## Baseline and counting

The 3 December 2026 snapshot of `main` showed **334 open warnings: 193 Dependabot and 141 Code scanning**. This is a historical baseline, not a live count. To resolve a majority of that cohort, at least **168 distinct baseline alerts** must be verified as fixed. Do not count duplicate work, withdrawn alerts, manually dismissed alerts, new findings, or a patch that has not reached and been evaluated on `main`.

- **Dependabot** identifies dependency versions in manifests or lockfiles that match a published advisory. One advisory can appear several times because it affects several dependency locations. A report does not, on its own, prove the affected code is reachable in TMC. After the fix lands on `main`, check the affected dependency paths and confirm GitHub marks the alerts **Fixed**.
- **Code scanning** reports a pattern or a potential data-flow problem found by a static analysis tool such as CodeQL. Check the code path, which inputs can reach it, and whether it is shipped, used by CI or test only. After fixing it on `main`, confirm the relevant scan no longer reports it. **Dismissed** is not **Fixed**.
- Record the warning meaning, where the dependency or behaviour is used, the change and its rationale, verification performed, remaining limitations, and the PR or commit. Use the states **triaged**, **verified locally**, **PR open**, **merged; awaiting verification**, and **verified fixed**. Keep aggregate counts and the date they were checked.

## 4 December 2026

| Warning or work | Meaning and scope | Change and rationale | Evidence and status |
| --- | --- | --- | --- |
| `fast-uri` (4 alerts in the baseline) | The URI parser used through Ajv could misinterpret URL schemes, hosts or paths. Whether a particular application is affected depends on how it uses the parser's result. [Maintainer advisories](https://github.com/fastify/fast-uri/security/advisories) | Update the root lockfile from 3.1.8 to 3.1.9 without changing Ajv or its declared version range. One patch version addresses the four identified advisories. | Frozen pnpm lockfile and supply-chain checks passed; Ajv 8.18.0 resolved and validated a relative schema with the updated package. Not counted as fixed on `main`. |
| DOMPurify (3 alerts in the baseline) | Under particular parser, hook or template configurations, versions through 3.4.16 could leave unsafe content or allow it to be reconstructed. The root dependency graph includes notebook Markdown and diagram rendering. [Maintainer advisories](https://github.com/cure53/DOMPurify/security/advisories) | Resolve the npm copies to 3.5.0 and raise the notebook renderer's minimum to that version. This covers the three baseline advisories and includes later fixes available in that release. The separately vendored editor copy is outside this change. | Frozen pnpm lockfile and supply-chain checks passed. The notebook renderer in a DOM harness preserved Markdown, links, SVG and Python code blocks and removed disallowed form controls. The full desktop build was not run locally. Not counted as fixed on `main`. |
| `cross-spawn` (4 alerts in the baseline) | Certain Windows batch launches with untrusted arguments can interpret input as a command. [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) | Prepared compatible-version candidates in the root, build and standalone Claude lockfiles. Retained the seven-day new-package safeguard rather than adding an exception. | Candidate only. Frozen validation and the exact versions to publish must be rechecked against current upstream releases before opening a PR. Not included in the 7-alert batch above. |
| Scheduled Rulesets and WSL CI | The fork lacks an optional inherited merge queue. Separately, scheduled Windows WSL image preparation timed out. Neither is a confirmed security alert fix. | Tolerate only the optional queue when absent, retain an opt-in to require it, and give WSL preparation more time without changing ordinary Windows. | [PR #6](https://github.com/clark-2468/TMC/pull/6). Six rule scenarios and ordinary CI passed; the scheduled image workflow with these changes has not been verified. |
| Offline Windows first-lesson smoke test | The portable app had a launch check, but not an automated end-to-end check of a lesson, Python output and trace. | Added an opt-in test that uses a disposable profile and checks an offline lesson, draft and playback. No AI or new dependency. | Local Python output and trace checks passed. The Windows UI flow has not run; local patch only. |
| Course JSON error messages | A rejected import previously pointed only to the enclosing step. | Identify the precise field or nested position without relaxing the v1 schema. | [PR #7](https://github.com/clark-2468/TMC/pull/7). Eight local test cases, all five lessons, and 3,424 compatibility comparisons passed. CodeQL, component checks and compile passed. A separate Linux Git worktree notification test timed out; it passed on PR #6. |

## 16 December 2026

**Verified fixed** · [Windows cross-spawn command injection](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration). Four individual Dependabot records for GHSA-ghv9-86vm-4v8m confirmed Fixed by the owner on the default branch after [#23](https://github.com/clark-2468/TMC/pull/23). No dismissal. Do not assign these to the historical December baseline or calculate a new total without matching the complete inventory.

**Triaged** · [node-semver range parsing](security-remediation/2026-12-16-semver.md) requires separate review of npm consumers and vendored code. No semver change in either process-launch fix.

## Next reviews

Start with serious reachable warnings and groups of alerts that share a safe fix. Compare `tar` and KaTeX consumer ranges, shipped paths and build or runtime compatibility before proposing cross-major upgrades. Reconcile each merged batch against the baseline rather than inferring closure from a green PR or a smaller headline number.
