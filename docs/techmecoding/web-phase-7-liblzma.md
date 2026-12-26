# Phase 7 · Pyodide liblzma advisory review

**Release hold for the LZMA2 encoder.** The configured Python runtime exposes an affected version. The identified build input lacks the upstream correction and no separate binary backport has been established. Keep the [bzip2](web-migration-handover-evidence.md#bzip2-cve-2019-12900-patch-provenance) and [Matplotlib](web-phase-7-scientific-native.md#independent-matplotlib-hold) holds independent. The Pillow candidate does not replace this library.

## Exact scope

Reviewed on 26 December 2026 at `5eb5215b945150b4e2bcd98f1c8e884eedbeea6b`. Reuse the [5.2.2 runtime export and COPYING record](web-migration-handover-evidence.md#separately-bundled-bzip2-and-liblzma). The core ships in both modes. Only the configured runner permits execution.

- The [Pyodide 314.0.8 Makefile](https://github.com/pyodide/pyodide/blob/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/Makefile#L180-L207) fetches [xz-5.2.2.tar.gz](https://github.com/xz-mirror/xz/releases/download/v5.2.2/xz-5.2.2.tar.gz), configures a static library and disables command-line tools and scripts. It has no intervening XZ patch step or archive digest check. The observed archive was 1,464,228 bytes, SHA-256 `73df4d5d34f0468bd57d09f2d8af363e95ed6cc3a4a86129d2f2c366259902a2`. Its COPYING hash matches the earlier evidence. This records the available input, without attesting the original builder's download.
- The [v5.2 correction](https://github.com/tukaani-project/xz/commit/23dedf86b7a1ddac2121620cd8a074018dbb6038) applies forward in a read-only context check and fails in reverse on both files. The encoder source also matches [upstream v5.2.2](https://github.com/tukaani-project/xz/blob/v5.2.2/src/liblzma/lzma/lzma2_encoder.c). No patch was applied and no core was rebuilt.
- The [CPython 3.14.2 wrapper](https://github.com/python/cpython/blob/v3.14.2/Modules/_lzmamodule.c) calls the easy and filter-based encoder APIs. The [easy preset](https://github.com/tukaani-project/xz/blob/v5.2.2/src/liblzma/common/easy_preset.c) selects LZMA2. None of the ten [Pyodide CPython patches](https://github.com/pyodide/pyodide/tree/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/patches) mentions lzma. The staged standard library's `lzma.py` matches [CPython](https://github.com/python/cpython/blob/v3.14.2/Lib/lzma.py) byte for byte.
- After checking all five [core pins](../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts), a local Node Pyodide instance with fetch disabled reported CPython 3.14.2, four-byte pointers, filter ID 33 and a successful 68-byte compressed sample. This establishes normal API availability. It does not demonstrate corruption or establish browser exploitability. No adverse inputs were tested.

```python
import lzma, struct, sys
data = b'TMC Phase 7'
sample = lzma.compress(data)
print(sys.version, struct.calcsize("P"), lzma.FILTER_LZMA2,
      len(sample), lzma.decompress(sample) == data)
```

## Advisory decisions for this build

Use the [maintainer release notes](https://github.com/tukaani-project/xz/blob/59fe283691c0d18793e3aad43cdf45ea700a3972/NEWS) and individual advisories. The API exclusions below apply to ordinary CPython calls only. They do not rule out native callers elsewhere in the runtime.

| Upstream finding | Applicability and action |
| --- | --- |
| [GHSA-vhhh-g38j-pr8q](https://github.com/tukaani-project/xz/security/advisories/GHSA-vhhh-g38j-pr8q) | **Hold.** LZMA2 data corruption and possible invalid reads through 5.8.4. Version and source match, encoder accessible. Require exact binary fix evidence or a separately authorised fixed core. |
| [GHSA-5qpq-xqfv-j9pg](https://github.com/tukaani-project/xz/security/advisories/GHSA-5qpq-xqfv-j9pg) | **Affected source range, no matching wrapper sequence identified.** Auto and alone decoders are present. The [constructor](https://github.com/python/cpython/blob/v3.14.2/Modules/_lzmamodule.c#L1211-L1321) allocates a fresh object and releases it on initialisation error. Python creates another decoder for a subsequent stream. Verify any other native callers that reinitialise existing decoder state after allocation failure. |
| [CVE-2026-34743](https://github.com/tukaani-project/xz/security/advisories/GHSA-x872-m794-cxhv) | **Affected source range, native use unresolved.** No direct index decoder or index append calls in the CPython wrapper. Verify any internal or external native use of the combined index operations before exclusion. |
| [GHSA-jvh7-x64f-69mg](https://github.com/tukaani-project/xz/security/advisories/GHSA-jvh7-x64f-69mg) | **No threaded encoder API in the reviewed Python wrapper.** Confirm final object inclusion and other callers. |
| [GHSA-6237-3fq8-r2hg](https://github.com/tukaani-project/xz/security/advisories/GHSA-6237-3fq8-r2hg) | **Excluded for wasm32.** The x86 BCJ filter is exposed, but the advisory requires a single buffer exceeding 4 GiB. A 32-bit size cannot represent that length. Revisit on a memory model change. |
| CVE-2025-31115 and CVE-2024-3094 | **Version exclusions.** The threaded decoder issue starts at 5.3.3alpha. The compromised releases were 5.6.0 and 5.6.1. Neither includes 5.2.2. |
| CVE-2024-47611 and CVE-2022-1271 | **Component exclusions.** Windows command-line tools and the xzgrep script respectively. Neither is part of the reviewed liblzma build. |

### Reproduction hashes

All values are SHA-256. For the context check, take just the two listed members relative to the XZ archive root. Compare with the upstream commit's `.patch` using `git apply --check` and `git apply --reverse --check` in a scratch directory.

| Input | Digest |
| --- | --- |
| src/liblzma/lz/lz_encoder.h | `a0c4209ef957a6172412df42898bcfc3d6b85df9da97cb195c138f82e719625f` |
| src/liblzma/lzma/lzma2_encoder.c | `6335d4e5961316f7038a5051ea276007c4a899f6713a93135017f51edfb042a7` |
| [v5.2 patch](https://github.com/tukaani-project/xz/commit/23dedf86b7a1ddac2121620cd8a074018dbb6038.patch) | `7b07b2d0a8c99e5e8ab33ffbebeb36a3af660b29a1da96ef4f7e973c2b533f2d` |
| CPython Modules/_lzmamodule.c | `f9688f39d5f304154054d22a19f7601091b6c9e60995cf01885735d0e7e556a1` |
| Staged lzma.py | `b01a78a04c6a9ba6c645758cace78ed53a53871ea3ff88744e23f6263613d507` |

Before approving a core plan, require evidence for both compression libraries. Upstream records fixes on the v5.2 branch without a planned new 5.2.x release. Compare a reviewed patch set with an updated compatible library, including changed licence terms, ABI and reproducibility. Any core build or pin change requires separate owner approval.
