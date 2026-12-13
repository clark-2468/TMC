# Windows x64 release evidence: graphics runtime and scan

**Decision (13 December 2026): hold the public Windows build.** This review used TMC main `5473712fcc6ee60d3037ad41c8b60908b64d42f5`. The public v1.0.0 portable is an older commit, `bda3f3f46a2594ef42dedfc268d2324cb2964362`. The newest branded development portable is `dd2c758e029641335dd6652b427e67886024fa50`. The workspace image and security scan are not Windows release artefacts.

## Electron / ANGLE

[Google's desktop security update](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01009249016.html) identifies CVE-2026-148093 as High. This is an upstream runtime issue, not a PNPM application dependency issue. The public TMC portable's Windows x64 ANGLE libraries match the official Electron 43.8.10 libraries byte for byte. TMC main also pins Electron 43.8.10. This confirms the older component is shipped; it does not establish exploitability in a particular TMC feature.

| Supplier build | Evidence | TMC decision |
| --- | --- | --- |
| Electron 43.9.2 | Latest stable 43.x reviewed. The [43.x backport](https://github.com/electron/electron/pull/56264) is later than this tag. | Do not treat 43.9.2 as fixing this issue. |
| Electron 44.12.2 | Latest stable 44.x reviewed. The [44.x backport](https://github.com/electron/electron/pull/56261) is later than this tag. | A one-major upgrade to this release would not close the issue. |
| Electron 45.7.0 | The [released backport](https://github.com/electron/electron/pull/56260) includes the matching upstream bug reference. The official Windows x64 archive was independently hashed. | Candidate for separate validation, not a drop-in replacement or a TMC fix. |

The exact 45.7.0 Windows x64 archive SHA-256 is
`911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82`.
Its `electron.exe` has PE machine `0x8664` and SHA-256
`ec4ab5bd768c11b5aa5768faabe122ccd007ebb17718c8280cff4b5c608bbe7e`.
The two separate ANGLE DLLs are absent as expected: Electron 45 [links ANGLE into the executable](https://www.electronjs.org/docs/latest/breaking-changes). Do not use those DLLs as a success criterion for 45, and do not mix binaries from different Electron builds.

TMC uses public Electron release assets, with `package.json`'s `nativeBuild.target` and `build/checksums/electron.txt` controlling the version and download verification. Match both to a selected official build; never reuse a mismatched runtime cache. Microsoft's stable 1.150.0 and the inspected upstream main still use Electron 43.8.13. A wholesale VS Code sync is not a way to obtain this graphics backport.

**Compatibility evidence:** Electron 43 to 45 changes the Node module ABI from 148 to 150; both tested Linux binaries expose Node-API 10. All 24 x64 native modules we inspected in the old portable export a Node-API registration symbol, but that does not guarantee Windows runtime compatibility. Five ordinary tests passed on each of Electron 43.9.2 and 45.7.0 in Linux Node mode: bundled lesson import (including CRLF), validation of an empty required field, local Python with a spaced Unicode path, terminal startup via node-pty, and Python trace recording. Eight repository runtime-configuration tests also passed on Linux. None ran the Windows app, rendered using Windows ANGLE, or validated Windows ConPTY, installer or native add-ons.

Prefer a released 43.x backport so that this change can remain small. If a larger update becomes necessary, use a separate PR and require a fresh branded portable from its exact reviewed commit. On Windows x64, verify runtime provenance, default rendering with editor/Markdown/Notebook open, normal terminal and Python/lesson use, file watching and storage, and installed/portable parity. Keep the renderer sandbox and normal trust settings intact. Turning GPU acceleration off is not evidence that the security issue is absent.

## Code scanning and merge status

[CodeQL run 49084545746](https://github.com/clark-2468/TMC/actions/runs/49084545746) completed successfully at 09:14 UTC on the exact reviewed main commit. All five language jobs completed. This confirms the workflow ran; it does not establish that an individual alert was marked Fixed. The alert state could not be verified with available access. No PR was found ready for this scoped merge: #20 was still a draft, #11 had a failing PR Gate and Linux WebKit job, and the other non-draft PR was outside the Windows runtime remediation scope. No merge, alert dismissal or release was performed.

## Older upstream fixes already carried by the fork

The prior [VS Code 1.145.3 release](https://github.com/microsoft/vscode/releases/tag/1.145.3) is a separate baseline from the current December issues. We compared the production source touched by five November fixes with both the exact TMC main and the older Windows release's source. At each reviewed path (excluding product branding and tests), those two TMC revisions are identical. The upstream defensive changes for workspace trust, grouped configuration, approved browser uploads, and debugger handoff are present in the reviewed TMC sources. This is evidence against reapplying those older fixes blindly, not a replacement for native acceptance.

The published Windows portable also ships js-debug 1.140.1, the version included in the upstream fix. Its extension entry point matches Microsoft's exact VSIX byte for byte. The two packaged Windows native helpers differ in their resource section only; their executable and other PE sections match. We did not execute the native debugger on Windows.

Two ordinary source-level checks also passed: grouped registered settings behaved correctly in trusted and restricted modes, and ordinary HTTP(S) workspace locations were not assigned implicit virtual-workspace trust. No Windows UI was exercised.

The rebuilt archive receipt can distinguish the two separate WebSocket copies: public and development portables still carry 8.21.0 and 7.5.11 respectively for the root and the nested copy in each archive. Main specifies 8.23.0 and 7.5.14 respectively. Verify both packaged manifests in any new candidate; a green static scan and the lockfile are not substitutes. Both older portables also contain npm Undici 7.30.1 and tar 7.5.22. Those versions refer to the npm copies in the application archive, not Electron's embedded libraries.
