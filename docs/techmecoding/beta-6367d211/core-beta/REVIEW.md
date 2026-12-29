# TMC reduced core beta · private approval candidate

Built from the Windows-verified reduced folders based on web-migration e8d5172552f11f01d02f70cce775cc12d7df64cf, tree 8b880c79a351195e684bc0ec70874481c54f7a22. The staged overlay is identified by trees.json and the configured release manifest. A checkout alone does not recreate this overlay. No deployment or acceptance of risk is recorded. Keep the previous full and reduced packages private and held. Draft #54 is separate.

## Windows

Extract TMC-core-update.cjs into the parent directory of TMC-reduced. Allow 600 MB free. Run in Command Prompt with Node 24.

    certutil -hashfile TMC-core-update.cjs SHA256
    node TMC-core-update.cjs prepare
    node TMC-core-update.cjs verify

The expected script digest is 0ee24b63414c820b83293a7d73dc191b24fb64111bdf786f48d889a5fe52f203. Preparation requires the exact verified inventories and a new TMC-core-beta destination. It copies all three trees, replaces only changed files and updates four pinned hashes in the workbench. Keep the script, evidence and manifests outside the sites. Local Linux Node rehearsal used the exact Windows source inventories. Windows execution of this update is pending.

## Fixed inputs and limits

- The official emscripten/emsdk 5.0.3 Linux amd64 SDK layer was digest checked. No prebuilt sysroot cache was used. Three Debian musl patches cover qsort, GB18030 iconv and regcomp. Pyodide 314.0.8, wasm32, ABI 2026_0 and all nine wheel files are retained. The interpreter is CPython 3.14.11. The host helper was 3.14.10. A compileall syntax diagnostic in test/test_patma.py is confined to the excluded CPython tests. All 559 shipped sources compiled.
- bzip2 1.0.8 includes the selector bound for CVE-2019-12900. XZ liblzma 5.8.5 includes the LZMA2 encoder correction, Zstandard 1.6.0 includes streaming fix 5023 for CVE-2026-124851, and zlib is 1.3.2. Normal round trips passed. The old bzip2 hold remains on both older candidates.
- SQLite 3.55.0 is beyond the reviewed 3.50.2 aggregate and 3.53.2/3.54.0 correction thresholds. See evidence/sqlite.txt for the runtime source ID and options. Session, loadable extensions, FTS3/4/5 and R-Tree are absent, including the session path of CVE-2026-50813. Geopoly and optional maths functions were not enabled. Ordinary SQL and JSON passed. CPython's automatic old SQLite SDK probe failed during configuration. Setup.local and the final link used only the explicit new static archive. The supplied recipe skips that old header probe.
- libffi 3.8.3 covers both indexed wasm advisories and five shared API leads. A wasm32 callback passed. Expat 2.11.0 reaches the upstream fixes in the 35 indexed entries, including entries specific to other components. Comparison with the CPython SBOM source shows only Windows conditional differences in the C files. See evidence/expat.diff. This is a bounded check of known holds, not an exhaustive vulnerability assessment.
- NativeNotices.txt contains updated licences, upstream source locations, modified Pyodide build files, patches, checksums and build instructions. Old dependency URLs in the upstream Makefile are superseded by the prefetched libraries in the recipe. Keep notices and source access available with the release. The nine wheel licence checks and previous web attribution carry forward. No independent legal opinion or second reproducible build is claimed.

## Owner decision

The Expat maintainer lists unresolved non-public reports at https://github.com/libexpat/libexpat/issues/1160 including confirmed reports. Details do not establish which apply to this build. XML remains reachable through Python and spreadsheets. Recommend a 14-day exception only for this residual uncertainty if the beta is limited to trusted inputs with a clear user warning. Otherwise retain the hold. Do not describe the parser as fully cleared. The isolated worker can still fail, consume resources or produce incorrect output involving selected files. Stop for an applicable unpatched advisory, loss of isolation, unexpected access or incorrect project writes. Reassess at expiry or earlier on disclosure. Defer broad device testing, extended performance and a second independent build subject to owner approval.

Chrome 159.0.8154.112 and Edge 159.0.4402.72 ran on Linux over local HTTPS using the intended production hostnames. Edge used a separate loopback port. No live Pages traffic was used. Recovery is unchanged, so its prior browser results are included alongside the new Chrome transition rehearsal. For approved deployment use the existing Direct Upload projects only. Validate the runner headers before enabling the app. Check live isolation, runtime, asset rewrite, file persistence and execution before inviting users. If a check fails, replace the application with the verified recovery tree at the same origin. Verify no Python requests and project export. Previously open tabs and historical deployment URLs require separate withdrawal checks. Never restore an older vulnerable core as rollback.
