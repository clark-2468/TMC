# Desktop Learning Mode v2 release handover

## Manual acceptance passed on 28 December 2026

The owner confirmed that desktop Learning Mode passed manual acceptance testing. The accepted behaviour covers line-aligned annotations, arrows and syntax colours, the side-by-side teaching and draft panels, scrolling, panel resizing, Python execution, exercises and synchronised animations. Freeze the feature at the revision below. The owner did not specify which operating systems were tested. Web acceptance remains separate.

| Evidence | Record |
| --- | --- |
| Accepted main revision | [f9f78a2f63cbd4f922d482eb36c71163e862d897](https://github.com/clark-2468/TMC/commit/f9f78a2f63cbd4f922d482eb36c71163e862d897) |
| Test version | `0.0.0-test.f9f78a2f` |
| Build | [Manual run 52316860524, attempt 2](https://github.com/clark-2468/TMC/actions/runs/52316860524/attempts/2) passed. Only the Apple Silicon build required a retry after a hosted runner capacity issue. |
| Package verification | [Assembly](https://github.com/clark-2468/TMC/actions/runs/52316860524/job/161822596451) verified six packages and their SHA-256 checksums. The draft job was skipped. |
| Download | [Verified test bundle](https://github.com/clark-2468/TMC/actions/runs/52316860524/artifacts/18060648102), scheduled to expire 28 March 2027. GitHub reports ZIP SHA-256 `275dddaf708dfacda81f9e371a64e0d6533e2c3025b349ccab72bac283b264fc`. |
| Checks | [CodeQL](https://github.com/clark-2468/TMC/actions/runs/52281067707), [Component Fixtures](https://github.com/clark-2468/TMC/actions/runs/52281077098) and [pnpm store](https://github.com/clark-2468/TMC/actions/runs/52281081210) passed. The PR-only Code OSS suite did not run on #64 while Actions was disabled. |

## Release decision pending

All six files carry the unsigned test label. Confirm the stable version, signing and notarisation decision, package checksums and final release notes under the [release procedure](releases.md). Recheck any differences from the accepted revision before tagging.

The 28 December production dependency audit reported no critical advisories. High-severity findings remain in `tar`, `zod`, `@azure/msal-node`, `axios`, `domutils` and `es-toolkit`. Review exposure and remediation or document the owner's risk decision before distribution. A successful CodeQL run does not establish that all alerts are closed.

No tag, draft, official release or publication is authorised by this acceptance record. Await explicit owner approval.
