# Pillow native remediation experiment

This test-only experiment rebuilds the existing ImageMath and WebP backport twice on independent clean hosted runners. It tests upstream FreeType 84255ea20269cfc0f92fd15cdfcd8afa1e7e9c8c (2.15.0 development snapshot) and zlib 99623ef7097352da7993ba614161fd6a311e046e (1.4) in the pinned Emscripten 5.0.3 SDK. It retains the existing Pyodide recipe, xbuild environment, ABI, Python tool locks and compiler flags. Emscripten verifies the replacement source archive hashes before unpacking.

The snapshot adds an HVF entry to the default driver registry. The pinned SDK does not compile that driver, so the test checks the exact upstream registry and removes that one entry before compilation. The resulting registry is byte-identical to that of the SDK's original FreeType input.

The FreeType snapshot includes the upstream fixes reviewed for CVE-2026-23865, CVE-2026-50811 and CVE-2026-95512. The zlib source contains the upstream fix reviewed for CVE-2026-85091. The experiment checks wheel integrity and ABI metadata, the linker trace and notice hashes, exact loaded codec versions and benign scientific regressions. Public CI retains only evidence with a one-day retention period.

A stable or narrowly backported FreeType input remains an option if this snapshot cannot pass qualification. Any resulting wheel needs fresh packaged Chromium and recovery checks, a complete native and bundled-code advisory and attribution review, redistribution clearance and a separate manually reviewed integration. The committed runtime wheel and its release status remain unchanged.
