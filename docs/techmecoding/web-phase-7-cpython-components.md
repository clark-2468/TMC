# Phase 7 · CPython bundled components and Pyodide bridges

**Keep release on hold for Expat and libffi.** The pinned parser reports Expat 2.7.3 and its vendored parser sources match upstream. The libffi build uses a 2023 wasm32 revision that predates two published WebAssembly fixes. These findings identify affected inputs and unresolved binary risk. Neither a successful import nor an ordinary parse demonstrates exploitability. No malformed inputs or foreign calls were tested.

Reviewed on 26 December 2026 at `08f217d882c6ff5c6e0101fafbbf82a0ae927a7e`. Preserve the existing [release holds](web-migration-handover.md#main-pyodide-module), isolation and owner approval gates. No runtime, packaging or deployment change is included.

## Evidence and limits

- The [runtime observations](validation/phase-7-core-modules.txt) record 91 built-in names, selected module origins, Expat features, decimal library version and a benign XML result. A built-in name shows inclusion. Availability in the configured browser still depends on runner policy.
- The [CPython source comparison](validation/phase-7-cpython-sbom.tsv) covers every file listed in the [3.14.2 SPDX document](https://github.com/python/cpython/blob/v3.14.2/Misc/sbom.spdx.json). All 123 SHA-256 values matched the [previously identified CPython archive](web-phase-7-sqlite-zstd.md#reproduction). SPDX file membership includes supporting files such as documentation. It cannot establish which objects survived linking.
- The [advisory index](validation/phase-7-expat-libffi.tsv) separates component and version exclusions from records needing review. Fix releases are upstream references, without any runtime selection. The [Pyodide CPython patches](https://github.com/pyodide/pyodide/tree/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/patches) contain no direct mentions of expat, mpdec, _decimal, macholib, _hacl or _ctypes across ten patches. Require the final build log, link map and source attestation to establish exact binary coverage.
- [Release staging](../../scripts/tmc-release/stage.mts) copies CPython.txt, which matches the root CPython LICENSE, SHA-256 `b0e25a78cffb43f4d92de8b61ccfa1f1f98ecbc22330b54b5251e7b6ba010231`. It does not explicitly stage the individual notices below. The SPDX packages report NOASSERTION for concluded licences. Preserve exact applicable texts and verify both app manifests before any redistribution.

## Expat 2.7.3

The [upstream release archive](https://github.com/libexpat/libexpat/releases/download/R_2_7_3/expat-2.7.3.tar.gz) matches the SPDX archive pin. Eighteen of twenty files match byte for byte, including xmlparse.c, xmlrole.c and xmltok.c. CPython adds a namespace include in expat_external.h. Its COPYING credits Expat maintainers through 2022 while the release copy extends through 2025. Retain both source records and reconcile the MIT copyright lines before staging. Also account for CPython's expat_config.h and pyexpatns.h outside the SPDX list.

The pinned core exposes pyexpat and _elementtree. A normal ElementTree parse passed. [CPython's wrapper](https://github.com/python/cpython/blob/v3.14.2/Modules/pyexpat.c) uses XML_Parse and includes both unknown-encoding handling and external parser creation. Review the actual wrapper and configuration for each advisory. Zero-valued feature entries alone are insufficient to infer a compile-time exclusion.

| Records from the [maintainer changelog](https://github.com/libexpat/libexpat/blob/fcdb953df4be9088f9e07ed513364329639e2a06/expat/Changes) | Decision |
| --- | --- |
| CVE-2026-25210 and CVE-2026-24515 | The affected range includes 2.7.3. The parser predates the 2.7.4 corrections. Require fixed-source or exact backport evidence. The second record also depends on application callback behaviour. |
| CVE-2026-56409, CVE-2026-56410, CVE-2026-56411 and CVE-2026-128241 | Exclude the xmlwf command-line tool findings from the embedded parser review. These do not clear other Expat findings. |
| CVE-2026-76956 | Exclude for this version. The reported regression applies to 2.8.2 and 2.8.3. |
| Remaining 28 review rows | Assess the selected parser against each record, including parsing, allocation, callbacks and resource limits. The 30 review rows in total are a work queue, not a count of demonstrated vulnerabilities. |

The index takes the 35 distinct 2026 CVEs from numbered fix entries for 2.7.4 through 2.11.0. Each JSON digest covers the raw record at the cited CVE List revision. The maintainer also flags [outstanding issues](https://github.com/libexpat/libexpat/issues/1160). A newer version alone cannot establish release clearance.

## libffi and Hiwire

The [Pyodide recipe](https://github.com/pyodide/pyodide/blob/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/Makefile#L149-L178) fetches exact commits. Reuse the [archived root notices and linkage evidence](web-migration-handover-evidence.md#upstream-pyodide-core-build-recipe-attribution). Both root licence hashes matched the reviewed archives.

**libffi.** [Revision f08493d2](https://github.com/libffi/libffi/tree/f08493d249d2067c8b3207ba46693dd858f95db3) declares 3.4.4 in configure.ac. Its Emscripten script builds a static wasm32 library with BigInt enabled by Pyodide and the raw API disabled. [Setup.local](https://github.com/pyodide/pyodide/blob/f37a18559ae11c5f371beb1c9462a13a663fc461/cpython/Setup.local) enables _ctypes with variadic and closure support. The extension imported in the isolated check. Both wasm32/ffi.c and wasm32/ffitarget.h have additional contributor credits under permissive terms. Include those in the notice assessment.

- [GHSA-496g-xr45-r65g](https://github.com/libffi/libffi/security/advisories/GHSA-496g-xr45-r65g) and [GHSA-529m-c54w-f2mx](https://github.com/libffi/libffi/security/advisories/GHSA-529m-c54w-f2mx) specifically cover WebAssembly and list versions before 3.8.3. **Hold pending exact fix evidence.** Verify affected call shapes against the compiled ABI and permitted Python surface. The configure version is only a clue for a commit pin.
- The [repository advisory feed](https://api.github.com/repos/libffi/libffi/security-advisories?per_page=100) yielded 103 distinct IDs across two cursor pages. The index retains the two WASM records and five shared API leads. Other architecture, trampoline and platform findings have not received blanket clearance. Review applicable common code before approving a fixed revision.

**Hiwire.** [Revision 6a1e6728](https://github.com/pyodide/hiwire/tree/6a1e67280a15d929ebeceee54a6358c9c8d5f697) builds libhiwire.a from hiwire.o and wasm_table.o. Pyodide sets EMSCRIPTEN_DEDUPLICATE and EXTERN_FAIL. Retain the MPL 2.0 notice and verify corresponding source availability, generated configuration and local modifications. The GitHub repository advisory query returned no published entries. Independent advisory and object mapping remain open.

## Other bundled components

| Component | Verified evidence | Remaining decision |
| --- | --- | --- |
| mpdecimal 2.5.1 | Built-in _decimal and decimal.__libmpdec_version__ agree with SPDX. The [Debian mirror](https://deb.debian.org/debian/pool/main/m/mpdecimal/mpdecimal_2.5.1.orig.tar.gz) matches the SPDX upstream archive digest. Of 52 files, 48 match. README.txt, io.c and mpdecimal.c differ. The vendored mpdecimal.h has no same-path counterpart. | Reconcile generated header, changes, advisories and binary notice terms. Preserve Stefan Krah's two-clause BSD terms. Upstream LICENSE.txt SHA-256 `b07528d8b1dbf1e2d2741052996f0876e23342ce2d30d0effa39c5457716c25a`. |
| HACL* 8ba599b2f6c9701b3dc961db895b0856a2210f76 | 47 CPython source files verified against SPDX. Setup.local names HACL* inputs for the built-in _hmac module. Source headers include MIT notices. | Check all contributor terms, upstream source correspondence and actual object inclusion. This is attribution evidence only. |
| macholib 1.0 | Four SPDX Python files match the pinned standard library ZIP. Only __init__.py matches the original PyPI file. README.ctypes and two fetch scripts are also present. | Treat as bundled Python content. Preserve the documented MIT or PSF choice, verify modified files and review the additional shipped files. |
| _ssl.py | The standard library file identifies itself as a Pyodide stub. Its OpenSSL version constant is a placeholder. | Do not infer native OpenSSL linkage from that value. Keep side-module review independent. |

## Reproduction

Verify the five [pinned assets](../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts) before local use. With Node fetch disabled and no external wheels, run the following Python in the pinned Pyodide instance. Compare stdout to the recorded observations.

```python
import sys, importlib.util
print(' '.join(sorted(sys.builtin_module_names)))
for n in ['pyexpat','_decimal','_ctypes','_elementtree','_sha2','_sha3','_md5','_blake2','_sha1','_hashlib','_uuid','_ssl','_tkinter','_dbm','_gdbm','_curses','_pydecimal','_zoneinfo','_hmac','math','_remote_debugging']:
    spec=importlib.util.find_spec(n)
    print(n, spec.origin if spec else '-')
import pyexpat
print(pyexpat.EXPAT_VERSION, pyexpat.features)
import decimal
print(decimal.__libmpdec_version__)
import xml.etree.ElementTree as ET, _ctypes
print(ET.fromstring("<lesson>Phase 7</lesson>").text, _ctypes.__name__)
```

For the source comparison, verify Misc/sbom.spdx.json SHA-256 `d539d8b99e28b190bc21aa932c69e8a554124bbe6ab196e705f31fc23aa6bd68`. Join CONTAINS relationships to files by SPDX ID and compare the declared SHA-256 with each regular file after removing the CPython archive root. For the upstream comparison use the SPDX download digest and remove the package root. Map Modules/expat to lib/ except for root COPYING, Modules/_decimal/libmpdec to libmpdec/ and Lib/ctypes/macholib to macholib/. A dash denotes no comparison digest. No upstream HACL* comparison was made.

| Additional source input | SHA-256 |
| --- | --- |
| [libffi archive](https://github.com/libffi/libffi/archive/f08493d249d2067c8b3207ba46693dd858f95db3.tar.gz) | `0c4e5647b79e21b900eb872dd98a3e0a66be12b36ad89677f61fd901a2615778` |
| libffi src/wasm32/ffi.c | `8f13decacbdbc9faf8aa1a5e4998a64066050c84b071792f0a6c8b499b2d4f05` |
| [Hiwire archive](https://github.com/pyodide/hiwire/archive/6a1e67280a15d929ebeceee54a6358c9c8d5f697.tar.gz) | `0d64144f149c0de3bd157551421833c6c16fdc0492c312a6325ffc25d185c93c` |
| Hiwire src/hiwire.c | `2d621e49354bca834a2a24d788934d2b0eb75d53c8c796d278aca53f019f1a52` |
| Hiwire src/wasm_table.c | `a42dd5c34d07b31ad5987340da084584c9ee03d7834536788f0e359ae9a82a23` |

Before any core proposal, combine these findings with the bzip2, liblzma, SQLite and Zstandard holds. Require reviewed sources, object attribution and matched notices for the whole configuration. Core builds and pin changes require separate owner approval.
