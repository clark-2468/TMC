# TMC Phase 7 handover evidence

[Handover and unified inventory](web-migration-handover.md). Offline provenance evidence for review. Distribution clearance remains open.

## Verified comparison record

[Run 51853757710, comparison job](https://github.com/clark-2468/TMC/actions/runs/51853757710/job/160316185409) on the historical #54 trial. The following excerpt preserves the wheel report, SDK downloads, tested commit and tree, environment, recipe hashes and scientific checks with log timestamps removed. Both JSON reports under “Exact #54 bundle, linkage and notice inputs” match the corresponding output byte for byte. Earlier proposals and “not built” statements below describe prior checkpoints. Use the handover for current decisions.

```text
{
  "bytes": 1074118,
  "file": "pillow-13.0.0-cp314-cp314-pyemscripten_2026_0_wasm32.whl",
  "license": "MIT-CMU",
  "native_digests": {
    "PIL/_imaging.cpython-314-wasm32-emscripten.so": "109b5c073b57117863326ed895969cd83e8d432336beb3c82ee95c21f2bcc36e",
    "PIL/_imagingft.cpython-314-wasm32-emscripten.so": "05f3e6f8fd356030607aa4b838bf419884d3abe97a48371a868bf7769ec760b5",
    "PIL/_imagingmath.cpython-314-wasm32-emscripten.so": "83b0d5f9949b48f4ab74dc6d1023eab1b0a71a2311e92e61c45a3f41eeaeb585",
    "PIL/_imagingmorph.cpython-314-wasm32-emscripten.so": "334f9ff4de2ef570ccbb95cf1b41ab76f3ba9c3bfa458dc7a97affda579e9273",
    "PIL/_imagingtk.cpython-314-wasm32-emscripten.so": "1c78ccb19abe610662475f511760a18c21b42c18c04e6a32da112567372cd2b6",
    "PIL/_webp.cpython-314-wasm32-emscripten.so": "a133245fdc1a6769a5d5219b6b438e3376f6a6ddbdf8b08e4f452a85405f190f"
  },
  "notice_digests": {
    "pillow-13.0.0.dist-info/licenses/LICENSE": "15181e7363dca9aed78b79bebebc7fde7f1814b8bd311ea3b87ae8ccadfc185b"
  },
  "sha256": "dd4efa63f9a6f43162d112b9648c158dc5aec7b310cb0e905e375124ab95f257",
  "tag": "cp314-cp314-pyemscripten_2026_0_wasm32"
}
7ae996db24911edc535cccf069fb8a3ed63e8dac7abe58e758431abfe3255165  ./065bfade0ee2c02138b83cb10049d8be95e146b6-wasm-binaries.tar.xz
f4cb75bb036f0d0eddf6b79d9596df1aaab9ddccd6a20bf489be5abe9467e84e  ./node-v22.16.0-linux-x64.tar.xz
383068ffeb6e5b76fd76ad0da158104b420bd001
804cc4630fc70f15d2aecc90d5d3b9762c0ac22e
ubuntu24
20261129.29.1
Python 3.14.2
v24.22.1
cmake version 3.31.6
GNU Make 4.3
83abcbaf2370f2a130d42cfbd85cf7b4691d7877504849a8a210ee6f30dc76c8  scripts/tmc-pillow-native/build.sh
1e1ab27b66c81891bd810512cf1b18599804e3541c00eca2d7e78b43c7c2f5a1  scripts/tmc-pillow-native/ports.py
cb5b3408010bd556ff95e9603d3347281361883a5255489d4e5b62a1a2c0e1b5  scripts/tmc-pillow-native/prepare-rehearsal.py
70b22f410f849a3c31db24f363753f7a0545db0a121ad1d1fb0ca4bf33d770f8  scripts/tmc-pillow/requirements.txt
9c97147001b49bf50cef91be35176c45f06bb287c668d782e4dc8b07ea7d37fe  scripts/tmc-pillow/constraints.txt
3312f0ec2d4f58d45dc7a8a71e7b87530ad21b2da7def0e07f098878d9f61001  scripts/tmc-pillow/pillow-imagemath.patch
Loading contourpy, cycler, et-xmlfile, fonttools, joblib, kiwisolver, matplotlib, mpmath, numpy, openpyxl, packaging, pandas, pillow, pyparsing, python-dateutil, pytz, scikit-learn, scipy, six, sympy, threadpoolctl
Loaded contourpy, cycler, et-xmlfile, fonttools, joblib, kiwisolver, matplotlib, mpmath, numpy, openpyxl, packaging, pandas, pillow, pyparsing, python-dateutil, pytz, scikit-learn, scipy, six, sympy, threadpoolctl
Native codec versions: webp=1.6.0, libtiff=4.7.2, jpg=9.0, zlib=1.4, freetype2=2.15.0
Verified local scientific packages, benign ImageMath, four codecs and Matplotlib image output
```

# Preliminary native advisory review

Target wheel SHA-256 9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2. This review uses advisory metadata and commit ancestry. No vulnerable behaviour has been reproduced.

| Scope | Verified result |
| --- | --- |
| Pillow | GHSA-rr9w-vmjp-9cg9 still lists no first patched version. PyPI latest remains 13.0.0. The qualified build uses the upstream patch identified in that advisory and recorded in #52. Matching the version string alone does not distinguish it from upstream 13.0.0. |
| Qualified libwebp 1.6.0 | Candidate commit 4fa21912338357f89e4fd51cf2368325b59e9bd9 contains the referenced fix commits for OSV-2021-1015, OSV-2021-900 and OSV-2024-1356. OSS-Fuzz records OSV-2025-796, 797, 808, 809, 819, 825 and 855 share an introduced commit 0d14d84bdb79f06ec6b23f4425138a1d8a5637de. The candidate is an ancestor of that introduction, rather than containing the affected change. Their subsequent fix commits are also after the candidate. |
| libtiff 4.7.2 | The inspected 4.7.2 source tag contains the referenced fix commits for OSV-2020-1232 and OSV-2020-1306. The linked source is the SHA-256-pinned 4.7.2 recipe input, and its notice matches the archived text. |

This covers the records in the OSS-Fuzz repository inspected for these two projects. It does not establish that all native advisories or vendored code are cleared. The OSV package query endpoint returned HTTP 403 in this workspace; remaining advisory sources and the IJG, FreeType, zlib, SDK/runtime and vendored closure review remain open. Review any residual risks before runtime selection or redistribution.

Sources:
https://github.com/advisories/GHSA-rr9w-vmjp-9cg9
https://github.com/google/oss-fuzz-vulns/tree/main/vulns/libwebp
https://github.com/google/oss-fuzz-vulns/tree/main/vulns/libtiff
https://github.com/webmproject/libwebp/compare/4fa21912338357f89e4fd51cf2368325b59e9bd9...0d14d84bdb79f06ec6b23f4425138a1d8a5637de

## Confirmed hold and candidate inputs to investigate

The qualified candidate directly linked FreeType 2.13.3. CVE-2026-23865 explicitly marks 2.13.2 through 2.13.3 affected. Its upstream fix fc85a255849229c024c8e65f536fe1875d84841c changes src/truetype/ttgxvar.c, a constituent of the SDK's TrueType build. Keep candidate 9c41c1d8 out of runtime selection and redistribution pending remediation and fresh qualification. Do not run any vulnerability recreation. Also track the upstream fixes for CVE-2026-50811 and CVE-2026-95512.

The linked zlib is 1.3.1. CVE-2026-85091's CNA JSON affected range includes 1.3.1; GitHub's summary and upstream chronology describe the affected non-blocking behaviour differently. The SDK zlib source list includes gzwrite.c. Do not infer feature exclusion from the static link log. The SDK source list excludes contrib/infback9, the scope of the separately identified CVE-2026-4738 code. Review exact archive members or qualify a release containing the upstream fixes.

Provisional safer source inputs, not built or selected:

- FreeType commit 84255ea20269cfc0f92fd15cdfcd8afa1e7e9c8c contains fc85a255849229c024c8e65f536fe1875d84841c, 5a280ecde6f324de0d226261036e736e0cb49a71 and f3ca71c9900fe860849b3163a6e2c1e765b291d9. GitHub codeload tarball SHA-256 2b490b94b962a6278c2ffdc64603cfb2b6edb6389b9259458afa4cdabf128486. Check source licence/flags and future stable tag or use a verified narrow backport before build.
- zlib v1.4 commit 99623ef7097352da7993ba614161fd6a311e046e contains df84af25dc1942490e1d1c899a07619152a46148. GitHub codeload tarball SHA-256 f0d590dd90243a12f551ee13359bf6c634249c55b316fa2b7dbecabe7ae9a904.
- Build proposed changes only in an isolated qualification checkout. Pin changed source archives, build recipes, SDK/ABI and absolute source path, then reproduce twice, verify exact candidate, audit complete source/notice and dependency closure and run the configured/recovery browser and security checks. Any new digest requires separate evidence and owner review. Original candidate and runtime pins stay unchanged.

Sources:
https://www.cve.org/CVERecord?id=CVE-2026-23865
https://www.cve.org/CVERecord?id=CVE-2026-85091
https://www.cve.org/CVERecord?id=CVE-2026-50811
https://www.cve.org/CVERecord?id=CVE-2026-95512
https://github.com/madler/zlib/releases/tag/v1.4

## Exact remediated build and notice review

Run 51832741512 produced two matching 1,074,118-byte wheels at SHA-256 dd4efa63f9a6f43162d112b9648c158dc5aec7b310cb0e905e375124ab95f257. Packaged Chromium configured and recovery rehearsals passed. Retained exact member and native link evidence alongside the earlier review. All six WASM modules reported zero declared dynamic-library names. The link evidence still records seven direct static archives. This does not settle compiler-runtime and embedded-content attribution.

The FreeType snapshot and zlib release notice files were fetched directly from their pinned source revisions and matched the exact build-emitted SHA-256 hashes. The Pillow, libtiff and libwebp notice digests still match the prior evidence. Retain the independent IJG source pin and acknowledgement as before. The replacement FreeType and zlib notices differ from the notices in the evidence-only #53 merge, which must remain identified with the previous candidate. Exact replacement notice files and the latest linkage and bundle JSON are in pillow-native-next.

The wheel's PIL/ImageFont.py hash 9182befa0e4047e8df244ca9e8534fdb52312bcf10219629c608c91efe8a6821 matches the Pillow 13.0.0 source file. It embeds a subset of Aileron by Sora Sagano, with internal copyright metadata “No Rights Reserved” and SHA-256 69853909b940023570964e29cffe30da95aea8de3627736b5cd15ab30143169f. It also contains legacy bitmap fallback data, a 5,143-byte PILfont payload and 1,273-byte PNG atlas. Identify the applicable source/font declarations before clearance. An archive file listing alone cannot establish the complete redistribution scope. No owner decision requested yet.

### Embedded font attribution

Pillow's introducing review #7354 identifies its bundled TrueType subset as Sora Sagano's Aileron Regular under CC0, and records that it was subsetted and converted by Pillow. This corroborates the font's “No Rights Reserved” metadata. The author site could not be fetched from this workspace, so preserve the upstream review and internal font evidence. https://github.com/python-pillow/Pillow/pull/7354

The exact decoded fallback payloads in PIL/ImageFont.py match Pillow 13.0.0's courB08.pil and courB08.pbm files byte for byte. The corresponding courB08.bdf names Adobe Courier Bold and contains the Adobe Systems and Digital Equipment Corporation copyrights, permission, warranty disclaimer, trademark limits and publicity restriction. Preserve the complete applicable notice in the distribution documentation and with the copies as required. Extracted notice and exact source/fixture bytes retained in pillow-native-next. https://github.com/python-pillow/Pillow/blob/13.0.0/Tests/images/courB08.bdf

The Emscripten 5.0.3 source licensing statement offers MIT and University of Illinois/NCSA terms for Emscripten code. This is supporting evidence only. Review the exact SDK objects and their component-specific notices to determine what actually ships. https://github.com/emscripten-core/emscripten/blob/5.0.3/LICENSE

### Compiler runtime boundary

The pinned pyodide-build source adds `-sSIDE_MODULE=2` for extension linking. Emscripten 5.0.3 documents that system libraries are normally linked into the main module and resolved at runtime by side modules. The #54 Pillow archive trace records no libc, compiler-rt, libc++ or libunwind archive. This supports keeping the independently staged Pyodide main module's runtime notices separate from the Pillow wheel's direct static notice set. It does not prove that no source-derived compiler/runtime code is embedded in individual Pillow modules. Preserve exact component attribution evidence for the main module and distinguish imports from compiled-in sources before redistribution.

- https://github.com/pyodide/pyodide-build/blob/26a30ea0c7274d0f99220c5d54e8938a28afb46c/pyodide_build/pywasmcross.py
- https://github.com/emscripten-core/emscripten/blob/5.0.3/site/source/docs/compiling/Dynamic-Linking.rst

### Release notice staging check

At verified #51 squash e4454b287f5469fb57a1c751122f27cd6c42b1bd, the release stage explicitly writes the Pyodide and CPython core notices, KaTeX notice, scientific package inventory and workbench notices. The Pillow evidence directory from #53 is a repository review input and that stage has no rule to copy it. A future cleared runtime change must explicitly bind the exact replacement notice set to the approved wheel, verify required attribution files are present in both configured and recovery app roots, and check their inclusion in both release manifests. Verify the Pyodide main module's component-specific SDK notices separately from the Pillow static and embedded notices and add any required missing text. The generic manifest hash check alone cannot prove required notices were staged. The currently pinned release wheel stays under the existing hold. Official Pillow remains 13.0.0 and advisory GHSA-rr9w-vmjp-9cg9 still gives no published fixed version.

### Exact Pyodide binary evidence

A retained staged pyodide.asm.wasm matches the pinned SHA-256 e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329. A read-only string scan found 19 distinct Emscripten system-library source paths in that exact main module, 14 for compiler-rt and five for libc++abi. Example pinned sources addvti3.c and cxa_demangle.cpp declare Apache-2.0 with LLVM exception. Retained both full Emscripten 5.0.3 component licence texts, including legacy terms, and the extracted path inventory locally in pillow-native-next for review. The staged Pyodide core licence contains neither component notice, and the stage has no dedicated files for them. Include these in the eventual release notice review for both package modes. This positive evidence is not an exhaustive linked-component inventory. The ELF/WASM debug naming evidence does not by itself resolve all LLVM/runtime and libc source provenance.

- https://github.com/emscripten-core/emscripten/blob/5.0.3/system/lib/compiler-rt/LICENSE.TXT
- https://github.com/emscripten-core/emscripten/blob/5.0.3/system/lib/libcxxabi/LICENSE.TXT

### zlib is present independently in the main runtime

The exact pinned Pyodide main module identifies zlib 1.3.1 via embedded deflate and inflate notices. A benign local CPython probe against the staged distribution returned 1.3.1 for both ZLIB_VERSION and ZLIB_RUNTIME_VERSION. The exact binary contains names gzopen, gzprintf and gzwrite. Pyodide 314.0.8 Makefile.envs enables USE_ZLIB and Emscripten 5.0.3's port pins 1.3.1 and compiles gzwrite.c. The #54 Pillow wheel's zlib 1.4 linkage therefore does not remove zlib 1.3.1 from the release package. Review CVE-2026-85091 separately for this main-module build: GitHub's summary starts at 1.3.1.2 while the CNA range previously reviewed includes 1.3.1. Version and symbol evidence alone cannot resolve that discrepancy or demonstrate exploitability. Retain the main runtime's zlib 1.3.1 notice alongside the replacement wheel's separate zlib 1.4 notice. No attack or vulnerability reproduction was run.

- https://github.com/pyodide/pyodide/blob/314.0.8/Makefile.envs
- https://github.com/emscripten-core/emscripten/blob/5.0.3/tools/ports/zlib.py
- https://github.com/advisories/GHSA-g5fp-32jq-cfw2

### CVE-2026-85091 source applicability

Verified the exact zlib 1.3.1 port archive against Emscripten 5.0.3's pinned SHA-512. The matching archive's SHA-256 is 17e88863f3600672ab49182f217281b6fc4d3c762bde361935e436a95214d05c. Its gzwrite.c contains no gz_vacate routine, the code named by the advisory. Upstream v1.3.1.2 and v1.3.2 source both contain the routine, consistent with GitHub's narrower summary. The five Pyodide 314.0.8 SDK patches touch Emscripten dynamic linking, cache and system-library tooling files. None modifies the zlib port recipe or gzwrite.c. For the reviewed pinned build this is source evidence against applicability of the specific named issue, despite the broader CNA version range noted above. Preserve this as a narrowly scoped source assessment, not a general clearance of zlib 1.3.1, and retain the exact source and build provenance for owner review. The verified zlib 1.3.1 licence hash matches the copy retained from the earlier Pillow review. No attack or vulnerability reproduction was run.

- https://github.com/madler/zlib/blob/v1.3.1/gzwrite.c
- https://github.com/madler/zlib/blob/v1.3.1.2/gzwrite.c
- https://github.com/pyodide/pyodide/tree/314.0.8/emsdk/patches

### Separately bundled SQLite

A benign in-memory query in the exact staged Pyodide 314.0.8 runtime returned SQLite 3.39.0 and sqlite_source_id() `2022-06-25 14:57:57 14e166f40dbfa6e055543f8301525f2ca2e96a02a57269818b9e69e162e98918`. The pinned Pyodide main-module link flags include -lsqlite3. This SQLite instance is part of the browser runtime and independent of the Node SQLite dependency and tar remediation. The upstream SQLite 3.39.0 source notice disclaims copyright. Retain the exact runtime/source identity for the native advisory and notice inventory. The accessible GitHub advisory record for CVE-2025-6965 is scoped to a NuGet wrapper. That lookup alone gives no applicability conclusion for the browser's embedded SQLite. Source/patch provenance and relevant native advisories remain for review. No native package or runtime changes.

- https://github.com/sqlite/sqlite/blob/version-3.39.0/LICENSE.md
- https://github.com/pyodide/pyodide/blob/314.0.8/Makefile.envs

### Separately bundled Zstandard

The staged Pyodide runtime's standard-library compression.zstd module reports Zstandard 1.5.7. This agrees with the exact main binary's version string and the explicit -lzstd in Pyodide 314.0.8's main-module linker flags. Retained upstream v1.5.7 LICENSE and COPYING as notice review inputs, with SHA-256 7055266497633c9025b777c78eb7235af13922117480ed5c674677adc381c9d8 and f9c375a1be4a41f7b70301dd83c91cb89e41567478859b77eef375a52d782505 respectively. Exact patched-source provenance remains unproved. An empty GitHub version query was not accepted as advisory clearance. This is a separate core-runtime inventory item, independent of the #54 Pillow wheel. https://github.com/facebook/zstd/tree/v1.5.7

### Separately bundled bzip2 and liblzma

Read-only version exports on the exact hash-pinned staged Pyodide main module returned bzip2 1.0.6 (6-Sept-2010) and liblzma 5.2.2. The pinned Pyodide build enables USE_BZIP2 and links -llzma. The Emscripten 5.0.3 bzip2 port pins 1.0.6, and its source ZIP passed the SDK's SHA-512 check. Locally retained the verified archive's licence SHA-256 4919cfb14a73cd64fcef67b107613970cf1659a09aa675dba31314f373bc7204. The CVE-2019-12900 advisory mentions bzip2 through 1.0.6, so verify the exact port's patch status and its tie to the staged main module before release. The version evidence alone does not establish whether the port contains the fix. No vulnerability reproduction was run.

The upstream XZ 5.2.2 COPYING text identifies liblzma as public domain and distinguishes it from separately licensed tooling. Retained the upstream text, SHA-256 c4f8e14fafe458d84808a4cd8b69f94673ebe2bf8fc992291629a69ac12218f8, as a notice input. Exact source and patch provenance for the staged liblzma still need validation. Both components are part of the Pyodide core, independent of replacing Pillow.

- https://github.com/emscripten-core/emscripten/blob/5.0.3/tools/ports/bzip2.py
- https://github.com/advisories/GHSA-j686-6fc2-2525
- https://github.com/tukaani-project/xz/blob/v5.2.2/COPYING

### bzip2 CVE-2019-12900 patch provenance

The advisory's upstream fix is commit 74de1e2e6ffc9d51ef9824db71a8ffee5962cdbc (upstream patch SHA-256 346c8f8c451a8b2279a19325608940d7e634ae33752700dd70d2119f8d61c4fe). A read-only patch-context check against decompress.c from the SHA-512-verified Emscripten port archive succeeded in the forward direction and failed in reverse. The exact source file SHA-256 is e703faddf69686cb5664be628da2e3c8c443acc16e2a137a0d546d4ededbf72e. The source matches the unpatched context. The port recipe has no matching remediation step, and the identified Pyodide 314.0.8 SDK patches do not touch that source or port. This is a release hold for the independent Pyodide core component pending exact shipped-binary provenance demonstrating another backport, or qualification of an authorised fixed core. No exploit or malformed-input test was built or run. The test-only Pillow wheel is independent of the main runtime's bzip2.

- https://github.com/advisories/GHSA-j686-6fc2-2525
- https://gitlab.com/federicomenaquintero/bzip2/commit/74de1e2e6ffc9d51ef9824db71a8ffee5962cdbc
- https://github.com/emscripten-core/emscripten/blob/5.0.3/tools/ports/bzip2.py

### Upstream core options reviewed

GitHub lists Pyodide 314.0.8 as latest stable and 315.0.0a3 as a prerelease. The prerelease still enables USE_BZIP2 and uses Emscripten 6.0.5. The audited bzip2 port recipes for Emscripten 5.0.3, 6.0.5, latest stable 7.0.5 and then-current upstream main all name the same 1.0.6 source archive and the same SHA-512. This route gives no evidence of a fixed core by an SDK version bump. Do not infer the exact alpha release binary contents from those recipes or use the alpha as a drop-in for the current CPython/Pyodide ABI.

A narrow 314.0.8 core rebuild with a reviewed fix, or a deliberately upgraded bzip2 port using verified 1.0.8 source, remain candidates for separate owner-authorised qualification. Upstream bzip2 1.0.8 revision 6a8690fc8d26c815e798c588f796eabe9d684cf0 CHANGES records the CVE fix and subsequent adjustment. The audited fix commit and 1.0.8 tag have diverged ancestry in the mirror, so rely on the actual source and release record, not a mere ancestry assumption. Each route requires new main-module artefact provenance, ABI/package compatibility, clean repeat builds, trusted exact digests and matched configured/recovery Chromium qualification. No core was selected or rebuilt.

- https://github.com/pyodide/pyodide/releases/tag/315.0.0a3
- https://github.com/emscripten-core/emscripten/blob/7.0.5/tools/ports/bzip2.py
- https://github.com/libarchive/bzip2/blob/6a8690fc8d26c815e798c588f796eabe9d684cf0/CHANGES

### Upstream Pyodide core build recipe attribution

The Pyodide 314.0.8 cpython/Makefile identifies libffi commit f08493d249d2067c8b3207ba46693dd858f95db3 and Hiwire commit 6a1e67280a15d929ebeceee54a6358c9c8d5f697. Retained their exact revision licence texts in pillow-native-next, with SHA-256 2c9c2acb9743e6b007b91350475308aee44691d96aa20eacef8e199988c8c388 and 1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5 respectively. The release main-module link flags name both static libraries. The build recipe also explicitly selects XZ 5.2.2, SQLite autoconf 3390000 and CPython source-deps Zstandard 1.5.7, corroborating the exact staged binary's runtime version probes. The Zstandard mirror notice bytes match the previously retained upstream texts. These are upstream revision and release-recipe records. They do not establish per-object binary attribution or close the native advisory review for every component. Keep the separate bzip2 core hold in place.

- https://github.com/pyodide/pyodide/blob/314.0.8/cpython/Makefile
- https://github.com/libffi/libffi/blob/f08493d249d2067c8b3207ba46693dd858f95db3/LICENSE
- https://github.com/pyodide/hiwire/blob/6a1e67280a15d929ebeceee54a6358c9c8d5f697/LICENSE

## Exact #54 bundle, linkage and notice inputs

Unchanged Pillow, libtiff, libwebp, IJG and old zlib 1.3.1 notices remain in the [original notice directory](pillow-wasm-notices/). These replacement and core notices and inventory were verified on the same wheel digest as the reconciled green run. Verify hashes before staging any approved notice.

### bundled-51832741512.json

SHA-256 `12c3e6dce1ae31743ba184505ba7b373912f3b038762fc335ab1543e90ba8772`, 12,030 bytes.

````json
{
  "dynamic_dependencies": {
    "PIL/_imaging.cpython-314-wasm32-emscripten.so": [],
    "PIL/_imagingft.cpython-314-wasm32-emscripten.so": [],
    "PIL/_imagingmath.cpython-314-wasm32-emscripten.so": [],
    "PIL/_imagingmorph.cpython-314-wasm32-emscripten.so": [],
    "PIL/_imagingtk.cpython-314-wasm32-emscripten.so": [],
    "PIL/_webp.cpython-314-wasm32-emscripten.so": []
  },
  "members": {
    "PIL/AvifImagePlugin.py": "7d5c9addebc40cdbb6d9d7643e303c388bb9fd302838a750319565f6090dddb9",
    "PIL/BdfFontFile.py": "77ca2d9ac0cfd7fe08f70cb82298f743ccc546f478cd28feecbbe55056dc4556",
    "PIL/BlpImagePlugin.py": "8f603c8fbe741c044577f8a5852c678ffe9c57a573b9db2b904e8094a3aa0e32",
    "PIL/BmpImagePlugin.py": "778ffbc6dfb15b7cba970a5962dafaf721cf8784ff13a140dccab25436c0ac9c",
    "PIL/BufrStubImagePlugin.py": "20cd04cee3c05601e94ff56ea735dc397269c504fa667dc68a6740d05cb9b618",
    "PIL/ContainerIO.py": "b90898580337cba237436dacf897048e414d3d96e009a80877c441046b514d3c",
    "PIL/CurImagePlugin.py": "ac6d237f4fafcfa8fe76e4b087cca78f2a42103ef99062ab8e755ad2de6b5ee0",
    "PIL/DcxImagePlugin.py": "1b5cf45c25491a78e417ddf8c67b7e56de97885c2b5bfa69868790b226078e3d",
    "PIL/DdsImagePlugin.py": "133b4bfe48e78e3096e065431cfe873d00b7abb4b5039833b297692e7fa38c9c",
    "PIL/EpsImagePlugin.py": "a6f288068186c0a0cf3ca3709552df4e7c7b332069d8907fd7618c7a43a04460",
    "PIL/ExifTags.py": "8bf09947c265a4cdadb0daaeeab597ec52820f79e1d3dc236e518e873dd0ec4f",
    "PIL/FitsImagePlugin.py": "0033984c0c8f97e8d03a46f75cb421293b43fc7ed79e2031695e576d6213c464",
    "PIL/FliImagePlugin.py": "fdec8e67a3019152ab5365234d60686524f4c3bebbafb946bf1cf72ced6cda19",
    "PIL/FontFile.py": "f1ad4c036be09fce0a08765d42e0ccf65c784c1e238f41b5c3f7a85f8f04fe3f",
    "PIL/FpxImagePlugin.py": "40a859a4573cf5e94ba4e9041b4485ebeed9f5dedd38054e3a99473c55d90864",
    "PIL/FtexImagePlugin.py": "7f95e8baf6ad63c1569870d93beb4dd49b763d93430290654ec2ac3e5f942b63",
    "PIL/GbrImagePlugin.py": "3545646e393680d5cc635aa3643d634131a9c6213b9cc3c4cc276fc269fb7044",
    "PIL/GdImageFile.py": "5f73e93245a796a0cd8ee1ed1ae20dd7a3c2d7ebe7fa98c0b3e37f64a381a77c",
    "PIL/GifImagePlugin.py": "10de47f8b414ee9d1478b469a0f7ed38fe5cf4da2a14313989ecc75469c798cb",
    "PIL/GimpGradientFile.py": "3456596b4ad84c9492482deb3820573a15b817a1ce3b55eab0069f9e542021d7",
    "PIL/GimpPaletteFile.py": "0f5b7cebe76f5bc92951c4eac9a6bc5875c2a7a683c42de438e6ecdbc176d98f",
    "PIL/GribStubImagePlugin.py": "b192ff430da9a39cb25c51b4a401d443558634e4fc7b25d4b58097d89f0da1d8",
    "PIL/Hdf5StubImagePlugin.py": "9f8a32aa127b0215c53f06f8a11dccc5aa807c0daf4e8ab14d531f1723c46b38",
    "PIL/IcnsImagePlugin.py": "c4d2de3c0cddbb8458aaf6b872d1e8a3dbcefa39bac9a4aec71fdbe335e113a8",
    "PIL/IcoImagePlugin.py": "b771b2582490349e83ad296df2727036bca5f4b8ea87e1b756193cc59f08741b",
    "PIL/ImImagePlugin.py": "10e53c037685b09bdf0dfb546b0fe0f2f56a6162ee15b9c902327d552238a37e",
    "PIL/Image.py": "04050c2d4dd67931ce8c3cfdbc49ac4a6944d379d037c8f1d5eeeb67fba29a10",
    "PIL/ImageChops.py": "9443089e2ab9bba37caf454bb6509c8c05b947275b9895b891f8fab9fe8b476a",
    "PIL/ImageCms.py": "9e161faa0807179b599d8fd7fa1de1078010ba34087201e092a77d7c9194b1fc",
    "PIL/ImageColor.py": "a20b0d2eab7e6d2d095fd36e3da71446d874f408f296e2641875ddfc78295070",
    "PIL/ImageDraw.py": "9f4f14b890236731df684c3c9334487af7704bf1b83434481aa8636c5892ffe1",
    "PIL/ImageDraw2.py": "d4da845bca46ba0812fcc04b686616fb08e2d506f18551db6f0f065c4e8d3047",
    "PIL/ImageEnhance.py": "cdd4a9458df340bce21680153f5b8065c091c1d79d9530974317ad5d1034caf5",
    "PIL/ImageFile.py": "55a48a69263e4b4d52fc3b419103c92836cf259a4f6383f93d65e1f22aab0c04",
    "PIL/ImageFilter.py": "d54985fcaec43ced7bfeb4eba4600dea4482559a2811ff0e7caad1a72f6b5f43",
    "PIL/ImageFont.py": "9182befa0e4047e8df244ca9e8534fdb52312bcf10219629c608c91efe8a6821",
    "PIL/ImageGrab.py": "54b1f0c2a04541f23503c8ec6dc0aeac3dde9df9063f6d3147c82af2232680ab",
    "PIL/ImageMath.py": "5cfa1434c498968fbd4a7708760c5d2c7cfafbc334b68de87758549f3047b839",
    "PIL/ImageMode.py": "b673e835526da9d855402d4c025d4eca56272d132e63b145d309d2ebe5476001",
    "PIL/ImageMorph.py": "4c5a1a35a50288d9c356ede25d8d67a056407c1e107398db357e4496024dd1ed",
    "PIL/ImageOps.py": "ab8f2f995bb77b95e71e69f985ba8d1087e138e8f362a1183fc7a252c457604d",
    "PIL/ImagePalette.py": "62299569a0a3304fcbcbbed5bbe442cf5760e12ca7834a99aba4651e333a73ab",
    "PIL/ImagePath.py": "e72506e570948a5d4a2934c0ffc3e01a172683e9a7b9ef862b41704c19618f0e",
    "PIL/ImageQt.py": "47febee43f5d77222f464edce61e7eae03d627db558af78cb88410aff501745e",
    "PIL/ImageSequence.py": "023ad8b469f345224cedec8e31655d72a5b8b30dfec1830bbe4284c12fd7055b",
    "PIL/ImageShow.py": "aa6687ceef56beaf630785b7c14796b8ccb3b32d5321c89c29faef6d2505cf70",
    "PIL/ImageStat.py": "e761e894621ed0b9460f85cf07c0289e931ab4abd70bd5e7367b4f97f1991a12",
    "PIL/ImageText.py": "8d5880474c51cc437b8f3ef6c7920a5189aff77339db53a5b9f508de719e3590",
    "PIL/ImageTk.py": "c04c6493e880620007f07bf3fcf30e190b805ec573e6e43c6b4fed70357947f5",
    "PIL/ImageTransform.py": "51c71f789a92fa3909ef0dd375abe150159f6bf257f2e5d6d63512c69e6a48a0",
    "PIL/ImageWin.py": "c451019b8890649af73ec1aeb07788724ce4331f188bcc3946b50f24a1a4d202",
    "PIL/ImtImagePlugin.py": "86d45657568be5006a8432cc70a33535a592fffd3046341c2cc6b4dbb8b7d57d",
    "PIL/IptcImagePlugin.py": "6337bf6c2e5849799dac3f30b3d6f4bdb9f7aa05084312136eddc669ceeef835",
    "PIL/Jpeg2KImagePlugin.py": "f50e79ef315d2fb9b14a70225082373e5a3905e15646aa8c4c781a943a1360df",
    "PIL/JpegImagePlugin.py": "43ede4e4c76826e9c4ce9b7dbcfbae61abb09b9955816a88a0d775de28220bba",
    "PIL/JpegPresets.py": "c4a931b287992b806da20472a6fd53beae5b43d6bf8d914ae33b469b99a1b018",
    "PIL/McIdasImagePlugin.py": "bdd9412edd3924ad3696d87463eadef11ce9a2faec7b7c0f3e439880bf0bab44",
    "PIL/MicImagePlugin.py": "63a00f44c8a639fe4a937f851d59e6618db4c0cf70c867a3a255e804b40e4c65",
    "PIL/MpegImagePlugin.py": "d5aec9c58619b3cb4f1784c3fd7cc12c83b874ef8ac5e6604ebcffe455d4883a",
    "PIL/MpoImagePlugin.py": "73480afd2311cc30d20fce9ee0d6eba750de90876d4b1f4520ed0f0b5c7c6dfa",
    "PIL/MspImagePlugin.py": "8e28773c59bae649f034c22b68d64ae4cdc9c26605947e34114e254dd458f8e6",
    "PIL/PSDraw.py": "9a107fec78589c500caed175d40e7ce03cf65cb6cded1e360e2b06280ace4026",
    "PIL/PaletteFile.py": "8954b01a8d43c1f232131d3d285636f3cd34986b5f429e3c9aa0246de74a658b",
    "PIL/PalmImagePlugin.py": "d2dded0bdcbff2961cbcea04c260463484ce9db40a21fb13c5693a0fd234e698",
    "PIL/PcdImagePlugin.py": "fa09cc52a407d11f9a963b1dde7652f5e048d63ef98a3583fc765f69d13746c4",
    "PIL/PcfFontFile.py": "062b00838e08338a8757943a9292a89b37eeabba76304a38bf04f555ac8561b3",
    "PIL/PcxImagePlugin.py": "f6c031982ad43a0c28d39ca5dc03a96a33a8b32b9e669355bba4dc43ef5e0c34",
    "PIL/PdfImagePlugin.py": "7de6837a2807fe1326ec521650ac869d2cce410973cf6bdda8319f0a1275ecce",
    "PIL/PdfParser.py": "1931bff76826dcbeb0702383a35c0fbf85310d7c49a7d92401fe3fc60fa3fff1",
    "PIL/PixarImagePlugin.py": "2f60af2f631b194149cbbc95efad2045e2b96d04992741c396fe4c746bf320cd",
    "PIL/PngImagePlugin.py": "67608f9c458e2d1350997580bb6604a3ca4f351b3103f78430393b3c23d5e50d",
    "PIL/PpmImagePlugin.py": "1a6b4dcb85493f97b2dca8ec4069cd66cb4947e6e1b30905404604e7be14e3e9",
    "PIL/PsdImagePlugin.py": "7154b3a26d27236e33d318e68663c6dd763ae4a00b143c4f63bcab2108e12969",
    "PIL/QoiImagePlugin.py": "40ce66160adbd3bc0f5abf5c831de81b23b2851e4fbeb28e9e88bf97e40972ee",
    "PIL/SgiImagePlugin.py": "b8d23659cfb6fd3cc7eb5c4174141a5e6931cb64f15b10f22c4fd0ba8a0c13b9",
    "PIL/SpiderImagePlugin.py": "f3b2147519e8ab919f528358e1386473432a2f7173e2b667a49b0a96934a8ebb",
    "PIL/SunImagePlugin.py": "f2151329b8c9deb24d753fc46eadce72fc8f0c5037e1181ec80785cd5ca12d59",
    "PIL/TarIO.py": "f058a10a3fe047a39d80b7d8b10494005cf9520dca78b39dd7d7827ade66f2c8",
    "PIL/TgaImagePlugin.py": "eeb961e08ffd2e8a5e5d31a66fef4404a498e7874942e5b7f1c6e698880e8296",
    "PIL/TiffImagePlugin.py": "e3322c6660610c41196adddb6b2d46f303dd0d0034d76544f9364fb32a13f709",
    "PIL/TiffTags.py": "1aedff2bce1102bd7857bb5f894986bc788bc6c811c5b2753c38d493d25be964",
    "PIL/WalImageFile.py": "41bfdc25f89430ce348362c9256a7c2ace8629a0bf44bff342b356ec9940ce07",
    "PIL/WebPImagePlugin.py": "99cf0cad0c42b71a91ed83122c8c1aac20d60db32e3c897d3abd995e75dd6ec7",
    "PIL/WmfImagePlugin.py": "0e116aa192a249d9d7469f4aad4d141afcd8295bb15c6da24c016d4d278bd7ab",
    "PIL/XVThumbImagePlugin.py": "3ef75a7f971b193da344dc8b4c918e0368629ecfbc04b5e5ad3ae80b1b69d69a",
    "PIL/XbmImagePlugin.py": "208212c895882d4f86f6611359ef471070db41f6b956c96e90336fb7aa056395",
    "PIL/XpmImagePlugin.py": "b47dd3e03c01803b10acd2dc0e69e96405579dd2b9b7d287233e69cf5ac763fd",
    "PIL/__init__.py": "7361b6ad3878589affe5956e4a4da24d71398b0891fd3a8c15e9362217b4ca01",
    "PIL/__main__.py": "2e98f8bde7fc988ee3035b1109402855869e78f0ff51cf3df3117973b5cbc750",
    "PIL/_avif.pyi": "ddf071712a6926be84384714a23bdf946dc47a083b96fd90a7474d41020bacfe",
    "PIL/_binary.py": "7590dd4a52c7379e18107f2e434478ff5c2876e22f461748e44cddc947fcdbaa",
    "PIL/_deprecate.py": "6a0bbb052f12bd49c2194391e9be9e9b38c9abcf9ce6be7a0d0df8179e3943f5",
    "PIL/_imaging.cpython-314-wasm32-emscripten.so": "109b5c073b57117863326ed895969cd83e8d432336beb3c82ee95c21f2bcc36e",
    "PIL/_imaging.pyi": "7d3f934c6412d24ca6d60bfbee05d3290b49ac098ed4dca74b92ca06d1b71ba3",
    "PIL/_imagingcms.pyi": "659f222288ba10758bbe001d7e6d613c3e42426c62ef92e2265e71f321b16285",
    "PIL/_imagingft.cpython-314-wasm32-emscripten.so": "05f3e6f8fd356030607aa4b838bf419884d3abe97a48371a868bf7769ec760b5",
    "PIL/_imagingft.pyi": "718c92cef70a0428873c1b2fb6d3227bd01d7d4704b2a651fb7db9e9842dcf64",
    "PIL/_imagingmath.cpython-314-wasm32-emscripten.so": "83b0d5f9949b48f4ab74dc6d1023eab1b0a71a2311e92e61c45a3f41eeaeb585",
    "PIL/_imagingmath.pyi": "ddf071712a6926be84384714a23bdf946dc47a083b96fd90a7474d41020bacfe",
    "PIL/_imagingmorph.cpython-314-wasm32-emscripten.so": "334f9ff4de2ef570ccbb95cf1b41ab76f3ba9c3bfa458dc7a97affda579e9273",
    "PIL/_imagingmorph.pyi": "ddf071712a6926be84384714a23bdf946dc47a083b96fd90a7474d41020bacfe",
    "PIL/_imagingtk.cpython-314-wasm32-emscripten.so": "1c78ccb19abe610662475f511760a18c21b42c18c04e6a32da112567372cd2b6",
    "PIL/_imagingtk.pyi": "ddf071712a6926be84384714a23bdf946dc47a083b96fd90a7474d41020bacfe",
    "PIL/_tkinter_finder.py": "188678b2d985854a2c987292addc5c8d2b62a1c0cd7f2267ed10627b6496c54d",
    "PIL/_typing.py": "3c65612aa24fbc54c76dc23d000e41168b05453063922dd39be6ee69ca577bdb",
    "PIL/_util.py": "7f185676b2c04727363ec3203779bdfd4d5d637a1429b57b9a4a0771782879e0",
    "PIL/_version.py": "10a1ea208d5c54ec96416511a6a6811a1da3d97ce2bad18c4f2fe9d73e71dbad",
    "PIL/_webp.cpython-314-wasm32-emscripten.so": "a133245fdc1a6769a5d5219b6b438e3376f6a6ddbdf8b08e4f452a85405f190f",
    "PIL/_webp.pyi": "ddf071712a6926be84384714a23bdf946dc47a083b96fd90a7474d41020bacfe",
    "PIL/features.py": "28a2482eb1e320ab6ffff78bf3f04057f9fe42cb6a1b87d2b492a2e51b28c627",
    "PIL/py.typed": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "PIL/report.py": "e0963af8853bb07d512ae45b3afcb57d4b74740a22efd157e2d609377a750d3d",
    "pillow-13.0.0.dist-info/METADATA": "dba7fdfe24e302f46bae562f55d66cc367c0618abae9894a1ebec93dc8f0e511",
    "pillow-13.0.0.dist-info/RECORD": "59716f6d66e6b86b716d5ff9f4b778a438c3d86c4b5a4695aefb5eca6d019f91",
    "pillow-13.0.0.dist-info/WHEEL": "bc37387a6b2bacea1939ddb546e7c97b48f933d97dae75efa7ca4dd09fb87d2a",
    "pillow-13.0.0.dist-info/licenses/LICENSE": "15181e7363dca9aed78b79bebebc7fde7f1814b8bd311ea3b87ae8ccadfc185b",
    "pillow-13.0.0.dist-info/top_level.txt": "ae266aae4fa1c99aa1e5fd59d19c228b774a7f112c07286ef5c53d20e0c5f8d6"
  },
  "notices": {
    "pillow-13.0.0.dist-info/licenses/LICENSE": "15181e7363dca9aed78b79bebebc7fde7f1814b8bd311ea3b87ae8ccadfc185b"
  },
  "roots": {
    "PIL": 112,
    "pillow-13.0.0.dist-info": 5
  },
  "wheel_sha256": "dd4efa63f9a6f43162d112b9648c158dc5aec7b310cb0e905e375124ab95f257"
}
````

### linkage-51832741512.json

SHA-256 `7d4c68d6491847594fa4bf8113edc466d767ae4e151b70fbbb9f4ee2cc04bf24`, 4,714 bytes.

````json
{
  "archives": {
    "emsdk/upstream/emscripten/cache/sysroot/lib/wasm32-emscripten/pic/libfreetype-legacysjlj.a": "361c71df618f20f289df14db80cdbc0e6125861ff367e11873324dff161df18d",
    "emsdk/upstream/emscripten/cache/sysroot/lib/wasm32-emscripten/pic/libjpeg.a": "6001b55924a4f08ebd75509276afe1ad1e8cd6839f92fa0f81a4147f8cd2110c",
    "emsdk/upstream/emscripten/cache/sysroot/lib/wasm32-emscripten/pic/libz.a": "e053c5040af518ff3441f4b0bcc01bc7858bf283bbcdff85c84ea667bcac6817",
    "recipes/packages/.libs/lib/libtiff.a": "a546a19b6e3d03ecb9a66ad638b41594e8a7bfe21be4f99c576d97c99873c9c2",
    "recipes/packages/.libs/lib/libwebp.a": "9e1f26d56b9a40a55925081da2e9e10894d326b794625271c2dd19734dfdaae6",
    "recipes/packages/.libs/lib/libwebpdemux.a": "17ee01260f0020256f398abc0f2bd2b9473ac7cdd36a06804a6f88aee360cc18",
    "recipes/packages/.libs/lib/libwebpmux.a": "0caeb4cbbf38b3e1b51f5cb3e1cea57e46351097897d6e92588b3d0f2c65bcd1"
  },
  "libpng_archive_inputs": [],
  "notice_sources": {
    "emsdk/upstream/emscripten/cache/ports/freetype/freetype-84255ea20269cfc0f92fd15cdfcd8afa1e7e9c8c/LICENSE.TXT": "bd36c8b474855fa294c2ec5c184544478ef3720aad37d65a6296a4f264fd2d3b",
    "emsdk/upstream/emscripten/cache/ports/freetype/freetype-84255ea20269cfc0f92fd15cdfcd8afa1e7e9c8c/docs/FTL.TXT": "5a5ee54c5001bbad1cdc1a57cc3dd4c42199b2da09d39c7ee41fab002d02967f",
    "emsdk/upstream/emscripten/cache/ports/libpng/libpng-1.6.55/LICENSE": "bdb0a645ea18c60507d0368379b1ac5474b92255fcc2d115e07486a7672ba526",
    "emsdk/upstream/emscripten/cache/ports/libpng/libpng-1.6.55/ci/LICENSE_MIT.txt": "508a77d2e7b51d98adeed32648ad124b7b30241a8e70b2e72c99f92d8e5874d1",
    "emsdk/upstream/emscripten/cache/ports/libpng/libpng-1.6.55/contrib/gregbook/COPYING": "d6cb0e9e560f51085556949a84af12b79a00f10ab8b66c752537faf7cd665572",
    "emsdk/upstream/emscripten/cache/ports/libpng/libpng-1.6.55/contrib/gregbook/LICENSE": "b6a03c1803eb58ffb1f1278d5c7d4096c4c116e66dce8a7553e8c77d163c3438",
    "emsdk/upstream/emscripten/cache/ports/libpng/libpng-1.6.55/contrib/pngexif/LICENSE_MIT.txt": "508a77d2e7b51d98adeed32648ad124b7b30241a8e70b2e72c99f92d8e5874d1",
    "emsdk/upstream/emscripten/cache/ports/libpng/libpng-1.6.55/contrib/pngminus/LICENSE.txt": "1806f1f10d393e9e377b3a8d1b968452b54f1a90378f14eeef45426946ace330",
    "emsdk/upstream/emscripten/cache/ports/zlib/zlib-99623ef7097352da7993ba614161fd6a311e046e/LICENSE": "e32ff4e00d9d94930537635291da39e7e612703334bf6fde8c7f1686fe8a45a2",
    "emsdk/upstream/emscripten/cache/ports/zlib/zlib-99623ef7097352da7993ba614161fd6a311e046e/contrib/dotzlib/LICENSE_1_0.txt": "36266a8fd073568394cb81cdb2b124f7fdae2c64c1a7ed09db34b4d22efa2951",
    "emsdk/upstream/emscripten/cache/ports/zlib/zlib-99623ef7097352da7993ba614161fd6a311e046e/contrib/minizip/LICENSE.Info-Zip": "fc686023047ce5ce3a18a9b8a777156f0e475929d3de06bac279f3c025d2b2ca",
    "emsdk/upstream/emscripten/system/lib/libc/musl/COPYRIGHT": "f9bc4423732350eb0b3f7ed7e91d530298476f8fec0c6c427a1c04ade22655af",
    "recipes/packages/Pillow/build/Pillow-13.0.0/LICENSE": "15181e7363dca9aed78b79bebebc7fde7f1814b8bd311ea3b87ae8ccadfc185b",
    "recipes/packages/Pillow/build/Pillow-13.0.0/Tests/fonts/DejaVuSans/LICENSE.txt": "ba4aee7ef5b2ebc285e76df2497953d8a6e7480bc249f4e0a55f1199a3396622",
    "recipes/packages/Pillow/build/Pillow-13.0.0/Tests/fonts/LICENSE.txt": "b79f6f6a2fc060b2e0a6e7a6946c446ae199bec07b92a3df1295975e25c4d96b",
    "recipes/packages/Pillow/build/Pillow-13.0.0/Tests/icc/LICENSE.txt": "09e62757edb34e284bc11c54e3429b438d9db37f46c9cb36bd57b1b25ae36184",
    "recipes/packages/Pillow/build/Pillow-13.0.0/docs/COPYING": "d44ce2bbf81806be0eb34ec0ecb0cb013ccd56a94057daf214fb7381adde8f0c",
    "recipes/packages/Pillow/build/Pillow-13.0.0/src/thirdparty/raqm/COPYING": "f6baa5c872ed0c35cde377735f930d97a23e08065d87cf34d766b3aad5beed1e",
    "recipes/packages/libtiff/build/libtiff-4.7.2/LICENSE.md": "0e27c2382d7b8147972bbb746e04059a1152c8d0fda9d03ef1399d1a433c4ade",
    "recipes/packages/libtiff/build/libtiff-4.7.2/doc/html-prebuilt/_sources/project/license.rst.txt": "02e86af3b805e0f2075ebb5ac512831f6ab2a97ddeb186de076c418956418ba1",
    "recipes/packages/libtiff/build/libtiff-4.7.2/doc/html-prebuilt/project/license.html": "6c9436f8e9f58a79e044949e360291b9c910715fad31cdaed66bc61b0dcf33e6",
    "recipes/packages/libtiff/build/libtiff-4.7.2/doc/project/license.rst": "02e86af3b805e0f2075ebb5ac512831f6ab2a97ddeb186de076c418956418ba1",
    "recipes/packages/libwebp/build/libwebp-1.6.0/COPYING": "5aec868f669e384a22372a4e8a1a6cd7d44c64cd451f960ca69cc170d1e13acf",
    "recipes/packages/libwebp/build/libwebp-1.6.0/PATENTS": "cc3273e0694ea5896145e0677699b53471b03ea43021ddc50e7923fbb9f5023c"
  }
}
````

### pyodide-main-sdk-paths.txt

SHA-256 `683909def77d8f8778d91f9f133e39a479ce98ea2e7ec67fb23d9b29cf5506f5`, 1,227 bytes.

````text
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/absvdi2.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/absvsi2.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/absvti2.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/addvdi3.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/addvsi3.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/addvti3.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/clear_cache.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/int_mulv_impl.inc
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/negvdi2.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/negvsi2.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/negvti2.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/subvdi3.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/subvsi3.c
/emsdk/emscripten/system/lib/compiler-rt/lib/builtins/subvti3.c
/emsdk/emscripten/system/lib/libcxxabi/src/cxa_demangle.cpp
/emsdk/emscripten/system/lib/libcxxabi/src/demangle/ItaniumDemangle.h
/emsdk/emscripten/system/lib/libcxxabi/src/demangle/Utility.h
/emsdk/emscripten/system/lib/libcxxabi/src/fallback_malloc.cpp
/emsdk/emscripten/system/lib/libcxxabi/src/private_typeinfo.cpp
````

### Adobe-DEC-courB08-NOTICE.txt

SHA-256 `63cf18516ed6286f5e6ec2491a00359fb557244818c41e32518182871e6cae95`, 1,467 bytes.

````text
Copyright 1984, 1987 Adobe Systems, Inc.
Portions Copyright 1988 Digital Equipment Corporation

Adobe is a registered trademark of Adobe Systems, Inc.  Permission
to use these trademarks is hereby granted only in association with the
images described in this file.

Permission to use, copy, modify, and distribute this software and
its documentation for any purpose and without fee is hereby granted,
provided that the above copyright notices appear in all copies and
that both those copyright notices and this permission notice appear
in supporting documentation, and that the names of Adobe Systems and
Digital Equipment Corporation not be used in advertising or
publicity pertaining to distribution of the software without
specific, written prior permission.  Adobe Systems and Digital
Equipment Corporation make no representations about the suitability
of this software for any purpose.  It is provided "as is" without
express or implied warranty.

ADOBE SYSTEMS AND DIGITAL EQUIPMENT CORPORATION DISCLAIM ALL
WARRANTIES WITH REGARD TO THIS SOFTWARE, INCLUDING ALL IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS, IN NO EVENT SHALL ADOBE
SYSTEMS AND DIGITAL EQUIPMENT CORPORATION BE LIABLE FOR ANY SPECIAL,
INDIRECT OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER
RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF
CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN
CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
````

### FreeType-FTL.txt

SHA-256 `5a5ee54c5001bbad1cdc1a57cc3dd4c42199b2da09d39c7ee41fab002d02967f`, 6,743 bytes.

````text
                    The FreeType Project LICENSE
                    ----------------------------

                            2006-Jan-27

                    Copyright 1996-2002, 2006 by
          David Turner, Robert Wilhelm, and Werner Lemberg



Introduction
============

  The FreeType  Project is distributed in  several archive packages;
  some of them may contain, in addition to the FreeType font engine,
  various tools and  contributions which rely on, or  relate to, the
  FreeType Project.

  This  license applies  to all  files found  in such  packages, and
  which do not  fall under their own explicit  license.  The license
  affects  thus  the  FreeType   font  engine,  the  test  programs,
  documentation and makefiles, at the very least.

  This  license   was  inspired  by  the  BSD,   Artistic,  and  IJG
  (Independent JPEG  Group) licenses, which  all encourage inclusion
  and  use of  free  software in  commercial  and freeware  products
  alike.  As a consequence, its main points are that:

    o We don't promise that this software works. However, we will be
      interested in any kind of bug reports. (`as is' distribution)

    o You can  use this software for whatever you  want, in parts or
      full form, without having to pay us. (`royalty-free' usage)

    o You may not pretend that  you wrote this software.  If you use
      it, or  only parts of it,  in a program,  you must acknowledge
      somewhere  in  your  documentation  that  you  have  used  the
      FreeType code. (`credits')

  We  specifically  permit  and  encourage  the  inclusion  of  this
  software, with  or without modifications,  in commercial products.
  We  disclaim  all warranties  covering  The  FreeType Project  and
  assume no liability related to The FreeType Project.


  Finally,  many  people  asked  us  for  a  preferred  form  for  a
  credit/disclaimer to use in compliance with this license.  We thus
  encourage you to use the following text:

   """
    Portions of this software are copyright © <year> The FreeType
    Project (https://freetype.org).  All rights reserved.
   """

  Please replace <year> with the value from the FreeType version you
  actually use.


Legal Terms
===========

0. Definitions
--------------

  Throughout this license,  the terms `package', `FreeType Project',
  and  `FreeType  archive' refer  to  the  set  of files  originally
  distributed  by the  authors  (David Turner,  Robert Wilhelm,  and
  Werner Lemberg) as the `FreeType Project', be they named as alpha,
  beta or final release.

  `You' refers to  the licensee, or person using  the project, where
  `using' is a generic term including compiling the project's source
  code as  well as linking it  to form a  `program' or `executable'.
  This  program is  referred to  as  `a program  using the  FreeType
  engine'.

  This  license applies  to all  files distributed  in  the original
  FreeType  Project,   including  all  source   code,  binaries  and
  documentation,  unless  otherwise  stated   in  the  file  in  its
  original, unmodified form as  distributed in the original archive.
  If you are  unsure whether or not a particular  file is covered by
  this license, you must contact us to verify this.

  The FreeType  Project is copyright (C) 1996-2000  by David Turner,
  Robert Wilhelm, and Werner Lemberg.  All rights reserved except as
  specified below.

1. No Warranty
--------------

  THE FREETYPE PROJECT  IS PROVIDED `AS IS' WITHOUT  WARRANTY OF ANY
  KIND, EITHER  EXPRESS OR IMPLIED,  INCLUDING, BUT NOT  LIMITED TO,
  WARRANTIES  OF  MERCHANTABILITY   AND  FITNESS  FOR  A  PARTICULAR
  PURPOSE.  IN NO EVENT WILL ANY OF THE AUTHORS OR COPYRIGHT HOLDERS
  BE LIABLE  FOR ANY DAMAGES CAUSED  BY THE USE OR  THE INABILITY TO
  USE, OF THE FREETYPE PROJECT.

2. Redistribution
-----------------

  This  license  grants  a  worldwide, royalty-free,  perpetual  and
  irrevocable right  and license to use,  execute, perform, compile,
  display,  copy,   create  derivative  works   of,  distribute  and
  sublicense the  FreeType Project (in  both source and  object code
  forms)  and  derivative works  thereof  for  any  purpose; and  to
  authorize others  to exercise  some or all  of the  rights granted
  herein, subject to the following conditions:

    o Redistribution of  source code  must retain this  license file
      (`FTL.TXT') unaltered; any  additions, deletions or changes to
      the original  files must be clearly  indicated in accompanying
      documentation.   The  copyright   notices  of  the  unaltered,
      original  files must  be  preserved in  all  copies of  source
      files.

    o Redistribution in binary form must provide a  disclaimer  that
      states  that  the software is based in part of the work of the
      FreeType Team,  in  the  distribution  documentation.  We also
      encourage you to put an URL to the FreeType web page  in  your
      documentation, though this isn't mandatory.

  These conditions  apply to any  software derived from or  based on
  the FreeType Project,  not just the unmodified files.   If you use
  our work, you  must acknowledge us.  However, no  fee need be paid
  to us.

3. Advertising
--------------

  Neither the  FreeType authors and  contributors nor you  shall use
  the name of the  other for commercial, advertising, or promotional
  purposes without specific prior written permission.

  We suggest,  but do not require, that  you use one or  more of the
  following phrases to refer  to this software in your documentation
  or advertising  materials: `FreeType Project',  `FreeType Engine',
  `FreeType library', or `FreeType Distribution'.

  As  you have  not signed  this license,  you are  not  required to
  accept  it.   However,  as  the FreeType  Project  is  copyrighted
  material, only  this license, or  another one contracted  with the
  authors, grants you  the right to use, distribute,  and modify it.
  Therefore,  by  using,  distributing,  or modifying  the  FreeType
  Project, you indicate that you understand and accept all the terms
  of this license.

4. Contacts
-----------

  There are two mailing lists related to FreeType:

    o freetype@nongnu.org

      Discusses general use and applications of FreeType, as well as
      future and  wanted additions to the  library and distribution.
      If  you are looking  for support,  start in  this list  if you
      haven't found anything to help you in the documentation.

    o freetype-devel@nongnu.org

      Discusses bugs,  as well  as engine internals,  design issues,
      specific licenses, porting, etc.

  Our home page can be found at

    https://freetype.org


--- end of FTL.TXT ---
````

### FreeType-LICENSE.txt

SHA-256 `bd36c8b474855fa294c2ec5c184544478ef3720aad37d65a6296a4f264fd2d3b`, 2,149 bytes.

````text
FREETYPE LICENSES
-----------------

The FreeType  2 font  engine is  copyrighted work  and cannot  be used
legally without  a software  license.  In order  to make  this project
usable to  a vast majority of  developers, we distribute it  under two
mutually exclusive open-source licenses.

This means that *you* must choose  *one* of the two licenses described
below, then obey all its terms and conditions when using FreeType 2 in
any of your projects or products.

  - The FreeType License,  found in the file  `docs/FTL.TXT`, which is
    similar to the  original BSD license *with*  an advertising clause
    that forces  you to explicitly  cite the FreeType project  in your
    product's  documentation.  All  details are  in the  license file.
    This license is suited to products which don't use the GNU General
    Public License.

    Note that  this license  is compatible to  the GNU  General Public
    License version 3, but not version 2.

  - The   GNU   General   Public   License   version   2,   found   in
    `docs/GPLv2.TXT`  (any  later  version  can  be  used  also),  for
    programs  which  already  use  the  GPL.  Note  that  the  FTL  is
    incompatible with GPLv2 due to its advertisement clause.

The contributed  BDF and PCF  drivers come  with a license  similar to
that  of the  X Window  System.   It is  compatible to  the above  two
licenses (see files `src/bdf/README`  and `src/pcf/README`).  The same
holds   for   the   source    code   files   `src/base/fthash.c`   and
`include/freetype/internal/fthash.h`; they were part of the BDF driver
in earlier FreeType versions.

The gzip  module uses the  zlib license (see  `src/gzip/zlib.h`) which
too is compatible to the above two licenses.

The   files   `src/autofit/ft-hb-ft.c`,   `src/autofit/ft-hb-decls.h`,
`src/autofit/ft-hb-types.h`,     and    `src/autofit/hb-script-list.h`
contain code taken (almost) verbatim  from the HarfBuzz library, which
uses the 'Old MIT' license compatible to the above two licenses.

The  MD5 checksum  support  (only used  for  debugging in  development
builds) is in the public domain.


--- end of LICENSE.TXT ---
````

### zlib-LICENSE.txt

SHA-256 `e32ff4e00d9d94930537635291da39e7e612703334bf6fde8c7f1686fe8a45a2`, 1,002 bytes.

````text
Copyright notice:

 (C) 1995-2026 Jean-loup Gailly and Mark Adler

  This software is provided 'as-is', without any express or implied
  warranty.  In no event will the authors be held liable for any damages
  arising from the use of this software.

  Permission is granted to anyone to use this software for any purpose,
  including commercial applications, and to alter it and redistribute it
  freely, subject to the following restrictions:

  1. The origin of this software must not be misrepresented; you must not
     claim that you wrote the original software. If you use this software
     in a product, an acknowledgment in the product documentation would be
     appreciated but is not required.
  2. Altered source versions must be plainly marked as such, and must not be
     misrepresented as being the original software.
  3. This notice may not be removed or altered from any source distribution.

  Jean-loup Gailly        Mark Adler
  jloup@gzip.org          madler@alumni.caltech.edu
````

### bzip2-1.0.6-emscripten-LICENSE.txt

SHA-256 `4919cfb14a73cd64fcef67b107613970cf1659a09aa675dba31314f373bc7204`, 1,901 bytes. The block is a JSON string. Decode it to restore exact whitespace.

````json
"\n--------------------------------------------------------------------------\n\nThis program, \"bzip2\", the associated library \"libbzip2\", and all\ndocumentation, are copyright (C) 1996-2010 Julian R Seward.  All\nrights reserved.\n\nRedistribution and use in source and binary forms, with or without\nmodification, are permitted provided that the following conditions\nare met:\n\n1. Redistributions of source code must retain the above copyright\n   notice, this list of conditions and the following disclaimer.\n\n2. The origin of this software must not be misrepresented; you must \n   not claim that you wrote the original software.  If you use this \n   software in a product, an acknowledgment in the product \n   documentation would be appreciated but is not required.\n\n3. Altered source versions must be plainly marked as such, and must\n   not be misrepresented as being the original software.\n\n4. The name of the author may not be used to endorse or promote \n   products derived from this software without specific prior written \n   permission.\n\nTHIS SOFTWARE IS PROVIDED BY THE AUTHOR ``AS IS'' AND ANY EXPRESS\nOR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED\nWARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\nARE DISCLAIMED.  IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY\nDIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\nDAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE\nGOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS\nINTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY,\nWHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING\nNEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS\nSOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\n\nJulian Seward, jseward@bzip.org\nbzip2/libbzip2 version 1.0.6 of 6 September 2010\n\n--------------------------------------------------------------------------\n"
````

### emscripten-5.0.3-compiler-rt-LICENSE.txt

SHA-256 `1a8f1058753f1ba890de984e48f0242a3a5c29a6a8f2ed9fd813f36985387e8d`, 16,708 bytes.

````text
==============================================================================
The LLVM Project is under the Apache License v2.0 with LLVM Exceptions:
==============================================================================

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

    TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

    1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

    2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

    3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

    4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

    5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

    6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

    7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

    8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

    9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

    END OF TERMS AND CONDITIONS

    APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

    Copyright [yyyy] [name of copyright owner]

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.


---- LLVM Exceptions to the Apache 2.0 License ----

As an exception, if, as a result of your compiling your source code, portions
of this Software are embedded into an Object form of such source code, you
may redistribute such embedded portions in such Object form without complying
with the conditions of Sections 4(a), 4(b) and 4(d) of the License.

In addition, if you combine or link compiled forms of this Software with
software that is licensed under the GPLv2 ("Combined Software") and if a
court of competent jurisdiction determines that the patent provision (Section
3), the indemnity provision (Section 9) or other Section of the License
conflicts with the conditions of the GPLv2, you may retroactively and
prospectively choose to deem waived or otherwise exclude such Section(s) of
the License, but only in their entirety and only with respect to the Combined
Software.

==============================================================================
Software from third parties included in the LLVM Project:
==============================================================================
The LLVM Project contains third party software which is under different license
terms. All such code will be identified clearly using at least one of two
mechanisms:
1) It will be in a separate directory tree with its own `LICENSE.txt` or
   `LICENSE` file at the top containing the specific license and restrictions
   which apply to that software, or
2) It will contain specific license and restriction terms at the top of every
   file.

==============================================================================
Legacy LLVM License (https://llvm.org/docs/DeveloperPolicy.html#legacy):
==============================================================================

The compiler_rt library is dual licensed under both the University of Illinois
"BSD-Like" license and the MIT license.  As a user of this code you may choose
to use it under either license.  As a contributor, you agree to allow your code
to be used under both.

Full text of the relevant licenses is included below.

==============================================================================

University of Illinois/NCSA
Open Source License

Copyright (c) 2009-2019 by the contributors listed in CREDITS.TXT

All rights reserved.

Developed by:

    LLVM Team

    University of Illinois at Urbana-Champaign

    http://llvm.org

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal with
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

    * Redistributions of source code must retain the above copyright notice,
      this list of conditions and the following disclaimers.

    * Redistributions in binary form must reproduce the above copyright notice,
      this list of conditions and the following disclaimers in the
      documentation and/or other materials provided with the distribution.

    * Neither the names of the LLVM Team, University of Illinois at
      Urbana-Champaign, nor the names of its contributors may be used to
      endorse or promote products derived from this Software without specific
      prior written permission.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE
CONTRIBUTORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS WITH THE
SOFTWARE.

==============================================================================

Copyright (c) 2009-2015 by the contributors listed in CREDITS.TXT

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
````

### emscripten-5.0.3-libcxxabi-LICENSE.txt

SHA-256 `e2b35be49f7284a45b7baca8fc7b3ab7440e7902392b2528a457816b5bb2a15c`, 16,706 bytes.

````text
==============================================================================
The LLVM Project is under the Apache License v2.0 with LLVM Exceptions:
==============================================================================

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

    TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

    1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

    2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

    3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

    4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

    5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

    6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

    7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

    8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

    9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

    END OF TERMS AND CONDITIONS

    APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

    Copyright [yyyy] [name of copyright owner]

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.


---- LLVM Exceptions to the Apache 2.0 License ----

As an exception, if, as a result of your compiling your source code, portions
of this Software are embedded into an Object form of such source code, you
may redistribute such embedded portions in such Object form without complying
with the conditions of Sections 4(a), 4(b) and 4(d) of the License.

In addition, if you combine or link compiled forms of this Software with
software that is licensed under the GPLv2 ("Combined Software") and if a
court of competent jurisdiction determines that the patent provision (Section
3), the indemnity provision (Section 9) or other Section of the License
conflicts with the conditions of the GPLv2, you may retroactively and
prospectively choose to deem waived or otherwise exclude such Section(s) of
the License, but only in their entirety and only with respect to the Combined
Software.

==============================================================================
Software from third parties included in the LLVM Project:
==============================================================================
The LLVM Project contains third party software which is under different license
terms. All such code will be identified clearly using at least one of two
mechanisms:
1) It will be in a separate directory tree with its own `LICENSE.txt` or
   `LICENSE` file at the top containing the specific license and restrictions
   which apply to that software, or
2) It will contain specific license and restriction terms at the top of every
   file.

==============================================================================
Legacy LLVM License (https://llvm.org/docs/DeveloperPolicy.html#legacy):
==============================================================================

The libc++abi library is dual licensed under both the University of Illinois
"BSD-Like" license and the MIT license.  As a user of this code you may choose
to use it under either license.  As a contributor, you agree to allow your code
to be used under both.

Full text of the relevant licenses is included below.

==============================================================================

University of Illinois/NCSA
Open Source License

Copyright (c) 2009-2019 by the contributors listed in CREDITS.TXT

All rights reserved.

Developed by:

    LLVM Team

    University of Illinois at Urbana-Champaign

    http://llvm.org

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal with
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

    * Redistributions of source code must retain the above copyright notice,
      this list of conditions and the following disclaimers.

    * Redistributions in binary form must reproduce the above copyright notice,
      this list of conditions and the following disclaimers in the
      documentation and/or other materials provided with the distribution.

    * Neither the names of the LLVM Team, University of Illinois at
      Urbana-Champaign, nor the names of its contributors may be used to
      endorse or promote products derived from this Software without specific
      prior written permission.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE
CONTRIBUTORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS WITH THE
SOFTWARE.

==============================================================================

Copyright (c) 2009-2014 by the contributors listed in CREDITS.TXT

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
````

### hiwire-6a1e67280a15d929ebeceee54a6358c9c8d5f697-LICENSE.txt

SHA-256 `1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5`, 16,725 bytes.

````text
Mozilla Public License Version 2.0
==================================

1. Definitions
--------------

1.1. "Contributor"
    means each individual or legal entity that creates, contributes to
    the creation of, or owns Covered Software.

1.2. "Contributor Version"
    means the combination of the Contributions of others (if any) used
    by a Contributor and that particular Contributor's Contribution.

1.3. "Contribution"
    means Covered Software of a particular Contributor.

1.4. "Covered Software"
    means Source Code Form to which the initial Contributor has attached
    the notice in Exhibit A, the Executable Form of such Source Code
    Form, and Modifications of such Source Code Form, in each case
    including portions thereof.

1.5. "Incompatible With Secondary Licenses"
    means

    (a) that the initial Contributor has attached the notice described
        in Exhibit B to the Covered Software; or

    (b) that the Covered Software was made available under the terms of
        version 1.1 or earlier of the License, but not also under the
        terms of a Secondary License.

1.6. "Executable Form"
    means any form of the work other than Source Code Form.

1.7. "Larger Work"
    means a work that combines Covered Software with other material, in
    a separate file or files, that is not Covered Software.

1.8. "License"
    means this document.

1.9. "Licensable"
    means having the right to grant, to the maximum extent possible,
    whether at the time of the initial grant or subsequently, any and
    all of the rights conveyed by this License.

1.10. "Modifications"
    means any of the following:

    (a) any file in Source Code Form that results from an addition to,
        deletion from, or modification of the contents of Covered
        Software; or

    (b) any new file in Source Code Form that contains any Covered
        Software.

1.11. "Patent Claims" of a Contributor
    means any patent claim(s), including without limitation, method,
    process, and apparatus claims, in any patent Licensable by such
    Contributor that would be infringed, but for the grant of the
    License, by the making, using, selling, offering for sale, having
    made, import, or transfer of either its Contributions or its
    Contributor Version.

1.12. "Secondary License"
    means either the GNU General Public License, Version 2.0, the GNU
    Lesser General Public License, Version 2.1, the GNU Affero General
    Public License, Version 3.0, or any later versions of those
    licenses.

1.13. "Source Code Form"
    means the form of the work preferred for making modifications.

1.14. "You" (or "Your")
    means an individual or a legal entity exercising rights under this
    License. For legal entities, "You" includes any entity that
    controls, is controlled by, or is under common control with You. For
    purposes of this definition, "control" means (a) the power, direct
    or indirect, to cause the direction or management of such entity,
    whether by contract or otherwise, or (b) ownership of more than
    fifty percent (50%) of the outstanding shares or beneficial
    ownership of such entity.

2. License Grants and Conditions
--------------------------------

2.1. Grants

Each Contributor hereby grants You a world-wide, royalty-free,
non-exclusive license:

(a) under intellectual property rights (other than patent or trademark)
    Licensable by such Contributor to use, reproduce, make available,
    modify, display, perform, distribute, and otherwise exploit its
    Contributions, either on an unmodified basis, with Modifications, or
    as part of a Larger Work; and

(b) under Patent Claims of such Contributor to make, use, sell, offer
    for sale, have made, import, and otherwise transfer either its
    Contributions or its Contributor Version.

2.2. Effective Date

The licenses granted in Section 2.1 with respect to any Contribution
become effective for each Contribution on the date the Contributor first
distributes such Contribution.

2.3. Limitations on Grant Scope

The licenses granted in this Section 2 are the only rights granted under
this License. No additional rights or licenses will be implied from the
distribution or licensing of Covered Software under this License.
Notwithstanding Section 2.1(b) above, no patent license is granted by a
Contributor:

(a) for any code that a Contributor has removed from Covered Software;
    or

(b) for infringements caused by: (i) Your and any other third party's
    modifications of Covered Software, or (ii) the combination of its
    Contributions with other software (except as part of its Contributor
    Version); or

(c) under Patent Claims infringed by Covered Software in the absence of
    its Contributions.

This License does not grant any rights in the trademarks, service marks,
or logos of any Contributor (except as may be necessary to comply with
the notice requirements in Section 3.4).

2.4. Subsequent Licenses

No Contributor makes additional grants as a result of Your choice to
distribute the Covered Software under a subsequent version of this
License (see Section 10.2) or under the terms of a Secondary License (if
permitted under the terms of Section 3.3).

2.5. Representation

Each Contributor represents that the Contributor believes its
Contributions are its original creation(s) or it has sufficient rights
to grant the rights to its Contributions conveyed by this License.

2.6. Fair Use

This License is not intended to limit any rights You have under
applicable copyright doctrines of fair use, fair dealing, or other
equivalents.

2.7. Conditions

Sections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted
in Section 2.1.

3. Responsibilities
-------------------

3.1. Distribution of Source Form

All distribution of Covered Software in Source Code Form, including any
Modifications that You create or to which You contribute, must be under
the terms of this License. You must inform recipients that the Source
Code Form of the Covered Software is governed by the terms of this
License, and how they can obtain a copy of this License. You may not
attempt to alter or restrict the recipients' rights in the Source Code
Form.

3.2. Distribution of Executable Form

If You distribute Covered Software in Executable Form then:

(a) such Covered Software must also be made available in Source Code
    Form, as described in Section 3.1, and You must inform recipients of
    the Executable Form how they can obtain a copy of such Source Code
    Form by reasonable means in a timely manner, at a charge no more
    than the cost of distribution to the recipient; and

(b) You may distribute such Executable Form under the terms of this
    License, or sublicense it under different terms, provided that the
    license for the Executable Form does not attempt to limit or alter
    the recipients' rights in the Source Code Form under this License.

3.3. Distribution of a Larger Work

You may create and distribute a Larger Work under terms of Your choice,
provided that You also comply with the requirements of this License for
the Covered Software. If the Larger Work is a combination of Covered
Software with a work governed by one or more Secondary Licenses, and the
Covered Software is not Incompatible With Secondary Licenses, this
License permits You to additionally distribute such Covered Software
under the terms of such Secondary License(s), so that the recipient of
the Larger Work may, at their option, further distribute the Covered
Software under the terms of either this License or such Secondary
License(s).

3.4. Notices

You may not remove or alter the substance of any license notices
(including copyright notices, patent notices, disclaimers of warranty,
or limitations of liability) contained within the Source Code Form of
the Covered Software, except that You may alter any license notices to
the extent required to remedy known factual inaccuracies.

3.5. Application of Additional Terms

You may choose to offer, and to charge a fee for, warranty, support,
indemnity or liability obligations to one or more recipients of Covered
Software. However, You may do so only on Your own behalf, and not on
behalf of any Contributor. You must make it absolutely clear that any
such warranty, support, indemnity, or liability obligation is offered by
You alone, and You hereby agree to indemnify every Contributor for any
liability incurred by such Contributor as a result of warranty, support,
indemnity or liability terms You offer. You may include additional
disclaimers of warranty and limitations of liability specific to any
jurisdiction.

4. Inability to Comply Due to Statute or Regulation
---------------------------------------------------

If it is impossible for You to comply with any of the terms of this
License with respect to some or all of the Covered Software due to
statute, judicial order, or regulation then You must: (a) comply with
the terms of this License to the maximum extent possible; and (b)
describe the limitations and the code they affect. Such description must
be placed in a text file included with all distributions of the Covered
Software under this License. Except to the extent prohibited by statute
or regulation, such description must be sufficiently detailed for a
recipient of ordinary skill to be able to understand it.

5. Termination
--------------

5.1. The rights granted under this License will terminate automatically
if You fail to comply with any of its terms. However, if You become
compliant, then the rights granted under this License from a particular
Contributor are reinstated (a) provisionally, unless and until such
Contributor explicitly and finally terminates Your grants, and (b) on an
ongoing basis, if such Contributor fails to notify You of the
non-compliance by some reasonable means prior to 60 days after You have
come back into compliance. Moreover, Your grants from a particular
Contributor are reinstated on an ongoing basis if such Contributor
notifies You of the non-compliance by some reasonable means, this is the
first time You have received notice of non-compliance with this License
from such Contributor, and You become compliant prior to 30 days after
Your receipt of the notice.

5.2. If You initiate litigation against any entity by asserting a patent
infringement claim (excluding declaratory judgment actions,
counter-claims, and cross-claims) alleging that a Contributor Version
directly or indirectly infringes any patent, then the rights granted to
You by any and all Contributors for the Covered Software under Section
2.1 of this License shall terminate.

5.3. In the event of termination under Sections 5.1 or 5.2 above, all
end user license agreements (excluding distributors and resellers) which
have been validly granted by You or Your distributors under this License
prior to termination shall survive termination.

************************************************************************
*                                                                      *
*  6. Disclaimer of Warranty                                           *
*  -------------------------                                           *
*                                                                      *
*  Covered Software is provided under this License on an "as is"       *
*  basis, without warranty of any kind, either expressed, implied, or  *
*  statutory, including, without limitation, warranties that the       *
*  Covered Software is free of defects, merchantable, fit for a        *
*  particular purpose or non-infringing. The entire risk as to the     *
*  quality and performance of the Covered Software is with You.        *
*  Should any Covered Software prove defective in any respect, You     *
*  (not any Contributor) assume the cost of any necessary servicing,   *
*  repair, or correction. This disclaimer of warranty constitutes an   *
*  essential part of this License. No use of any Covered Software is   *
*  authorized under this License except under this disclaimer.         *
*                                                                      *
************************************************************************

************************************************************************
*                                                                      *
*  7. Limitation of Liability                                          *
*  --------------------------                                          *
*                                                                      *
*  Under no circumstances and under no legal theory, whether tort      *
*  (including negligence), contract, or otherwise, shall any           *
*  Contributor, or anyone who distributes Covered Software as          *
*  permitted above, be liable to You for any direct, indirect,         *
*  special, incidental, or consequential damages of any character      *
*  including, without limitation, damages for lost profits, loss of    *
*  goodwill, work stoppage, computer failure or malfunction, or any    *
*  and all other commercial damages or losses, even if such party      *
*  shall have been informed of the possibility of such damages. This   *
*  limitation of liability shall not apply to liability for death or   *
*  personal injury resulting from such party's negligence to the       *
*  extent applicable law prohibits such limitation. Some               *
*  jurisdictions do not allow the exclusion or limitation of           *
*  incidental or consequential damages, so this exclusion and          *
*  limitation may not apply to You.                                    *
*                                                                      *
************************************************************************

8. Litigation
-------------

Any litigation relating to this License may be brought only in the
courts of a jurisdiction where the defendant maintains its principal
place of business and such litigation shall be governed by laws of that
jurisdiction, without reference to its conflict-of-law provisions.
Nothing in this Section shall prevent a party's ability to bring
cross-claims or counter-claims.

9. Miscellaneous
----------------

This License represents the complete agreement concerning the subject
matter hereof. If any provision of this License is held to be
unenforceable, such provision shall be reformed only to the extent
necessary to make it enforceable. Any law or regulation which provides
that the language of a contract shall be construed against the drafter
shall not be used to construe this License against a Contributor.

10. Versions of the License
---------------------------

10.1. New Versions

Mozilla Foundation is the license steward. Except as provided in Section
10.3, no one other than the license steward has the right to modify or
publish new versions of this License. Each version will be given a
distinguishing version number.

10.2. Effect of New Versions

You may distribute the Covered Software under the terms of the version
of the License under which You originally received the Covered Software,
or under the terms of any subsequent version published by the license
steward.

10.3. Modified Versions

If you create software not governed by this License, and you want to
create a new license for such software, you may create and use a
modified version of this License if you rename the license and remove
any references to the name of the license steward (except to note that
such modified license differs from this License).

10.4. Distributing Source Code Form that is Incompatible With Secondary
Licenses

If You choose to distribute Source Code Form that is Incompatible With
Secondary Licenses under the terms of this version of the License, the
notice described in Exhibit B of this License must be attached.

Exhibit A - Source Code Form License Notice
-------------------------------------------

  This Source Code Form is subject to the terms of the Mozilla Public
  License, v. 2.0. If a copy of the MPL was not distributed with this
  file, You can obtain one at http://mozilla.org/MPL/2.0/.

If it is not possible or desirable to put the notice in a particular
file, then You may include the notice in a location (such as a LICENSE
file in a relevant directory) where a recipient would be likely to look
for such a notice.

You may add additional accurate notices of copyright ownership.

Exhibit B - "Incompatible With Secondary Licenses" Notice
---------------------------------------------------------

  This Source Code Form is "Incompatible With Secondary Licenses", as
  defined by the Mozilla Public License, v. 2.0.
````

### libffi-f08493d249d2067c8b3207ba46693dd858f95db3-LICENSE.txt

SHA-256 `2c9c2acb9743e6b007b91350475308aee44691d96aa20eacef8e199988c8c388`, 1,132 bytes.

````text
libffi - Copyright (c) 1996-2022  Anthony Green, Red Hat, Inc and others.
See source files for details.

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
``Software''), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED ``AS IS'', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
````

### xz-5.2.2-COPYING.txt

SHA-256 `c4f8e14fafe458d84808a4cd8b69f94673ebe2bf8fc992291629a69ac12218f8`, 2,774 bytes.

````text

XZ Utils Licensing
==================

    Different licenses apply to different files in this package. Here
    is a rough summary of which licenses apply to which parts of this
    package (but check the individual files to be sure!):

      - liblzma is in the public domain.

      - xz, xzdec, and lzmadec command line tools are in the public
        domain unless GNU getopt_long had to be compiled and linked
        in from the lib directory. The getopt_long code is under
        GNU LGPLv2.1+.

      - The scripts to grep, diff, and view compressed files have been
        adapted from gzip. These scripts and their documentation are
        under GNU GPLv2+.

      - All the documentation in the doc directory and most of the
        XZ Utils specific documentation files in other directories
        are in the public domain.

      - Translated messages are in the public domain.

      - The build system contains public domain files, and files that
        are under GNU GPLv2+ or GNU GPLv3+. None of these files end up
        in the binaries being built.

      - Test files and test code in the tests directory, and debugging
        utilities in the debug directory are in the public domain.

      - The extra directory may contain public domain files, and files
        that are under various free software licenses.

    You can do whatever you want with the files that have been put into
    the public domain. If you find public domain legally problematic,
    take the previous sentence as a license grant. If you still find
    the lack of copyright legally problematic, you have too many
    lawyers.

    As usual, this software is provided "as is", without any warranty.

    If you copy significant amounts of public domain code from XZ Utils
    into your project, acknowledging this somewhere in your software is
    polite (especially if it is proprietary, non-free software), but
    naturally it is not legally required. Here is an example of a good
    notice to put into "about box" or into documentation:

        This software includes code from XZ Utils <http://tukaani.org/xz/>.

    The following license texts are included in the following files:
      - COPYING.LGPLv2.1: GNU Lesser General Public License version 2.1
      - COPYING.GPLv2: GNU General Public License version 2
      - COPYING.GPLv3: GNU General Public License version 3

    Note that the toolchain (compiler, linker etc.) may add some code
    pieces that are copyrighted. Thus, it is possible that e.g. liblzma
    binary wouldn't actually be in the public domain in its entirety
    even though it contains no copyrighted code from the XZ Utils source
    package.

    If you have questions, don't hesitate to ask the author(s) for more
    information.

````

### zstd-1.5.7-LICENSE.txt

SHA-256 `7055266497633c9025b777c78eb7235af13922117480ed5c674677adc381c9d8`, 1,549 bytes.

````text
BSD License

For Zstandard software

Copyright (c) Meta Platforms, Inc. and affiliates. All rights reserved.

Redistribution and use in source and binary forms, with or without modification,
are permitted provided that the following conditions are met:

 * Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

 * Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

 * Neither the name Facebook, nor Meta, nor the names of its contributors may
   be used to endorse or promote products derived from this software without
   specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR
ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
````

### zstd-1.5.7-COPYING.txt

SHA-256 `f9c375a1be4a41f7b70301dd83c91cb89e41567478859b77eef375a52d782505`, 18,091 bytes. The block is a JSON string. Decode it to restore exact whitespace.

````json
"                    GNU GENERAL PUBLIC LICENSE\n                       Version 2, June 1991\n\n Copyright (C) 1989, 1991 Free Software Foundation, Inc.,\n 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA\n Everyone is permitted to copy and distribute verbatim copies\n of this license document, but changing it is not allowed.\n\n                            Preamble\n\n  The licenses for most software are designed to take away your\nfreedom to share and change it.  By contrast, the GNU General Public\nLicense is intended to guarantee your freedom to share and change free\nsoftware--to make sure the software is free for all its users.  This\nGeneral Public License applies to most of the Free Software\nFoundation's software and to any other program whose authors commit to\nusing it.  (Some other Free Software Foundation software is covered by\nthe GNU Lesser General Public License instead.)  You can apply it to\nyour programs, too.\n\n  When we speak of free software, we are referring to freedom, not\nprice.  Our General Public Licenses are designed to make sure that you\nhave the freedom to distribute copies of free software (and charge for\nthis service if you wish), that you receive source code or can get it\nif you want it, that you can change the software or use pieces of it\nin new free programs; and that you know you can do these things.\n\n  To protect your rights, we need to make restrictions that forbid\nanyone to deny you these rights or to ask you to surrender the rights.\nThese restrictions translate to certain responsibilities for you if you\ndistribute copies of the software, or if you modify it.\n\n  For example, if you distribute copies of such a program, whether\ngratis or for a fee, you must give the recipients all the rights that\nyou have.  You must make sure that they, too, receive or can get the\nsource code.  And you must show them these terms so they know their\nrights.\n\n  We protect your rights with two steps: (1) copyright the software, and\n(2) offer you this license which gives you legal permission to copy,\ndistribute and/or modify the software.\n\n  Also, for each author's protection and ours, we want to make certain\nthat everyone understands that there is no warranty for this free\nsoftware.  If the software is modified by someone else and passed on, we\nwant its recipients to know that what they have is not the original, so\nthat any problems introduced by others will not reflect on the original\nauthors' reputations.\n\n  Finally, any free program is threatened constantly by software\npatents.  We wish to avoid the danger that redistributors of a free\nprogram will individually obtain patent licenses, in effect making the\nprogram proprietary.  To prevent this, we have made it clear that any\npatent must be licensed for everyone's free use or not licensed at all.\n\n  The precise terms and conditions for copying, distribution and\nmodification follow.\n\n                    GNU GENERAL PUBLIC LICENSE\n   TERMS AND CONDITIONS FOR COPYING, DISTRIBUTION AND MODIFICATION\n\n  0. This License applies to any program or other work which contains\na notice placed by the copyright holder saying it may be distributed\nunder the terms of this General Public License.  The \"Program\", below,\nrefers to any such program or work, and a \"work based on the Program\"\nmeans either the Program or any derivative work under copyright law:\nthat is to say, a work containing the Program or a portion of it,\neither verbatim or with modifications and/or translated into another\nlanguage.  (Hereinafter, translation is included without limitation in\nthe term \"modification\".)  Each licensee is addressed as \"you\".\n\nActivities other than copying, distribution and modification are not\ncovered by this License; they are outside its scope.  The act of\nrunning the Program is not restricted, and the output from the Program\nis covered only if its contents constitute a work based on the\nProgram (independent of having been made by running the Program).\nWhether that is true depends on what the Program does.\n\n  1. You may copy and distribute verbatim copies of the Program's\nsource code as you receive it, in any medium, provided that you\nconspicuously and appropriately publish on each copy an appropriate\ncopyright notice and disclaimer of warranty; keep intact all the\nnotices that refer to this License and to the absence of any warranty;\nand give any other recipients of the Program a copy of this License\nalong with the Program.\n\nYou may charge a fee for the physical act of transferring a copy, and\nyou may at your option offer warranty protection in exchange for a fee.\n\n  2. You may modify your copy or copies of the Program or any portion\nof it, thus forming a work based on the Program, and copy and\ndistribute such modifications or work under the terms of Section 1\nabove, provided that you also meet all of these conditions:\n\n    a) You must cause the modified files to carry prominent notices\n    stating that you changed the files and the date of any change.\n\n    b) You must cause any work that you distribute or publish, that in\n    whole or in part contains or is derived from the Program or any\n    part thereof, to be licensed as a whole at no charge to all third\n    parties under the terms of this License.\n\n    c) If the modified program normally reads commands interactively\n    when run, you must cause it, when started running for such\n    interactive use in the most ordinary way, to print or display an\n    announcement including an appropriate copyright notice and a\n    notice that there is no warranty (or else, saying that you provide\n    a warranty) and that users may redistribute the program under\n    these conditions, and telling the user how to view a copy of this\n    License.  (Exception: if the Program itself is interactive but\n    does not normally print such an announcement, your work based on\n    the Program is not required to print an announcement.)\n\nThese requirements apply to the modified work as a whole.  If\nidentifiable sections of that work are not derived from the Program,\nand can be reasonably considered independent and separate works in\nthemselves, then this License, and its terms, do not apply to those\nsections when you distribute them as separate works.  But when you\ndistribute the same sections as part of a whole which is a work based\non the Program, the distribution of the whole must be on the terms of\nthis License, whose permissions for other licensees extend to the\nentire whole, and thus to each and every part regardless of who wrote it.\n\nThus, it is not the intent of this section to claim rights or contest\nyour rights to work written entirely by you; rather, the intent is to\nexercise the right to control the distribution of derivative or\ncollective works based on the Program.\n\nIn addition, mere aggregation of another work not based on the Program\nwith the Program (or with a work based on the Program) on a volume of\na storage or distribution medium does not bring the other work under\nthe scope of this License.\n\n  3. You may copy and distribute the Program (or a work based on it,\nunder Section 2) in object code or executable form under the terms of\nSections 1 and 2 above provided that you also do one of the following:\n\n    a) Accompany it with the complete corresponding machine-readable\n    source code, which must be distributed under the terms of Sections\n    1 and 2 above on a medium customarily used for software interchange; or,\n\n    b) Accompany it with a written offer, valid for at least three\n    years, to give any third party, for a charge no more than your\n    cost of physically performing source distribution, a complete\n    machine-readable copy of the corresponding source code, to be\n    distributed under the terms of Sections 1 and 2 above on a medium\n    customarily used for software interchange; or,\n\n    c) Accompany it with the information you received as to the offer\n    to distribute corresponding source code.  (This alternative is\n    allowed only for noncommercial distribution and only if you\n    received the program in object code or executable form with such\n    an offer, in accord with Subsection b above.)\n\nThe source code for a work means the preferred form of the work for\nmaking modifications to it.  For an executable work, complete source\ncode means all the source code for all modules it contains, plus any\nassociated interface definition files, plus the scripts used to\ncontrol compilation and installation of the executable.  However, as a\nspecial exception, the source code distributed need not include\nanything that is normally distributed (in either source or binary\nform) with the major components (compiler, kernel, and so on) of the\noperating system on which the executable runs, unless that component\nitself accompanies the executable.\n\nIf distribution of executable or object code is made by offering\naccess to copy from a designated place, then offering equivalent\naccess to copy the source code from the same place counts as\ndistribution of the source code, even though third parties are not\ncompelled to copy the source along with the object code.\n\n  4. You may not copy, modify, sublicense, or distribute the Program\nexcept as expressly provided under this License.  Any attempt\notherwise to copy, modify, sublicense or distribute the Program is\nvoid, and will automatically terminate your rights under this License.\nHowever, parties who have received copies, or rights, from you under\nthis License will not have their licenses terminated so long as such\nparties remain in full compliance.\n\n  5. You are not required to accept this License, since you have not\nsigned it.  However, nothing else grants you permission to modify or\ndistribute the Program or its derivative works.  These actions are\nprohibited by law if you do not accept this License.  Therefore, by\nmodifying or distributing the Program (or any work based on the\nProgram), you indicate your acceptance of this License to do so, and\nall its terms and conditions for copying, distributing or modifying\nthe Program or works based on it.\n\n  6. Each time you redistribute the Program (or any work based on the\nProgram), the recipient automatically receives a license from the\noriginal licensor to copy, distribute or modify the Program subject to\nthese terms and conditions.  You may not impose any further\nrestrictions on the recipients' exercise of the rights granted herein.\nYou are not responsible for enforcing compliance by third parties to\nthis License.\n\n  7. If, as a consequence of a court judgment or allegation of patent\ninfringement or for any other reason (not limited to patent issues),\nconditions are imposed on you (whether by court order, agreement or\notherwise) that contradict the conditions of this License, they do not\nexcuse you from the conditions of this License.  If you cannot\ndistribute so as to satisfy simultaneously your obligations under this\nLicense and any other pertinent obligations, then as a consequence you\nmay not distribute the Program at all.  For example, if a patent\nlicense would not permit royalty-free redistribution of the Program by\nall those who receive copies directly or indirectly through you, then\nthe only way you could satisfy both it and this License would be to\nrefrain entirely from distribution of the Program.\n\nIf any portion of this section is held invalid or unenforceable under\nany particular circumstance, the balance of the section is intended to\napply and the section as a whole is intended to apply in other\ncircumstances.\n\nIt is not the purpose of this section to induce you to infringe any\npatents or other property right claims or to contest validity of any\nsuch claims; this section has the sole purpose of protecting the\nintegrity of the free software distribution system, which is\nimplemented by public license practices.  Many people have made\ngenerous contributions to the wide range of software distributed\nthrough that system in reliance on consistent application of that\nsystem; it is up to the author/donor to decide if he or she is willing\nto distribute software through any other system and a licensee cannot\nimpose that choice.\n\nThis section is intended to make thoroughly clear what is believed to\nbe a consequence of the rest of this License.\n\n  8. If the distribution and/or use of the Program is restricted in\ncertain countries either by patents or by copyrighted interfaces, the\noriginal copyright holder who places the Program under this License\nmay add an explicit geographical distribution limitation excluding\nthose countries, so that distribution is permitted only in or among\ncountries not thus excluded.  In such case, this License incorporates\nthe limitation as if written in the body of this License.\n\n  9. The Free Software Foundation may publish revised and/or new versions\nof the General Public License from time to time.  Such new versions will\nbe similar in spirit to the present version, but may differ in detail to\naddress new problems or concerns.\n\nEach version is given a distinguishing version number.  If the Program\nspecifies a version number of this License which applies to it and \"any\nlater version\", you have the option of following the terms and conditions\neither of that version or of any later version published by the Free\nSoftware Foundation.  If the Program does not specify a version number of\nthis License, you may choose any version ever published by the Free Software\nFoundation.\n\n  10. If you wish to incorporate parts of the Program into other free\nprograms whose distribution conditions are different, write to the author\nto ask for permission.  For software which is copyrighted by the Free\nSoftware Foundation, write to the Free Software Foundation; we sometimes\nmake exceptions for this.  Our decision will be guided by the two goals\nof preserving the free status of all derivatives of our free software and\nof promoting the sharing and reuse of software generally.\n\n                            NO WARRANTY\n\n  11. BECAUSE THE PROGRAM IS LICENSED FREE OF CHARGE, THERE IS NO WARRANTY\nFOR THE PROGRAM, TO THE EXTENT PERMITTED BY APPLICABLE LAW.  EXCEPT WHEN\nOTHERWISE STATED IN WRITING THE COPYRIGHT HOLDERS AND/OR OTHER PARTIES\nPROVIDE THE PROGRAM \"AS IS\" WITHOUT WARRANTY OF ANY KIND, EITHER EXPRESSED\nOR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF\nMERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.  THE ENTIRE RISK AS\nTO THE QUALITY AND PERFORMANCE OF THE PROGRAM IS WITH YOU.  SHOULD THE\nPROGRAM PROVE DEFECTIVE, YOU ASSUME THE COST OF ALL NECESSARY SERVICING,\nREPAIR OR CORRECTION.\n\n  12. IN NO EVENT UNLESS REQUIRED BY APPLICABLE LAW OR AGREED TO IN WRITING\nWILL ANY COPYRIGHT HOLDER, OR ANY OTHER PARTY WHO MAY MODIFY AND/OR\nREDISTRIBUTE THE PROGRAM AS PERMITTED ABOVE, BE LIABLE TO YOU FOR DAMAGES,\nINCLUDING ANY GENERAL, SPECIAL, INCIDENTAL OR CONSEQUENTIAL DAMAGES ARISING\nOUT OF THE USE OR INABILITY TO USE THE PROGRAM (INCLUDING BUT NOT LIMITED\nTO LOSS OF DATA OR DATA BEING RENDERED INACCURATE OR LOSSES SUSTAINED BY\nYOU OR THIRD PARTIES OR A FAILURE OF THE PROGRAM TO OPERATE WITH ANY OTHER\nPROGRAMS), EVEN IF SUCH HOLDER OR OTHER PARTY HAS BEEN ADVISED OF THE\nPOSSIBILITY OF SUCH DAMAGES.\n\n                     END OF TERMS AND CONDITIONS\n\n            How to Apply These Terms to Your New Programs\n\n  If you develop a new program, and you want it to be of the greatest\npossible use to the public, the best way to achieve this is to make it\nfree software which everyone can redistribute and change under these terms.\n\n  To do so, attach the following notices to the program.  It is safest\nto attach them to the start of each source file to most effectively\nconvey the exclusion of warranty; and each file should have at least\nthe \"copyright\" line and a pointer to where the full notice is found.\n\n    <one line to give the program's name and a brief idea of what it does.>\n    Copyright (C) <year>  <name of author>\n\n    This program is free software; you can redistribute it and/or modify\n    it under the terms of the GNU General Public License as published by\n    the Free Software Foundation; either version 2 of the License, or\n    (at your option) any later version.\n\n    This program is distributed in the hope that it will be useful,\n    but WITHOUT ANY WARRANTY; without even the implied warranty of\n    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the\n    GNU General Public License for more details.\n\n    You should have received a copy of the GNU General Public License along\n    with this program; if not, write to the Free Software Foundation, Inc.,\n    51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.\n\nAlso add information on how to contact you by electronic and paper mail.\n\nIf the program is interactive, make it output a short notice like this\nwhen it starts in an interactive mode:\n\n    Gnomovision version 69, Copyright (C) year name of author\n    Gnomovision comes with ABSOLUTELY NO WARRANTY; for details type `show w'.\n    This is free software, and you are welcome to redistribute it\n    under certain conditions; type `show c' for details.\n\nThe hypothetical commands `show w' and `show c' should show the appropriate\nparts of the General Public License.  Of course, the commands you use may\nbe called something other than `show w' and `show c'; they could even be\nmouse-clicks or menu items--whatever suits your program.\n\nYou should also get your employer (if you work as a programmer) or your\nschool, if any, to sign a \"copyright disclaimer\" for the program, if\nnecessary.  Here is a sample; alter the names:\n\n  Yoyodyne, Inc., hereby disclaims all copyright interest in the program\n  `Gnomovision' (which makes passes at compilers) written by James Hacker.\n\n  <signature of Ty Coon>, 1 April 1989\n  Ty Coon, President of Vice\n\nThis General Public License does not permit incorporating your program into\nproprietary programs.  If your program is a subroutine library, you may\nconsider it more useful to permit linking proprietary applications with the\nlibrary.  If this is what you want to do, use the GNU Lesser General\nPublic License instead of this License."
````

## Historical production dependency audit paths

Use only as a previous graph baseline. Reconcile actual final bundle inclusion and channel reachability. Keep semver separate.

### qualification-advisory-paths.tsv

SHA-256 `2b143f43254dd0430303b09e6c6a15cdd771c3830e021dcb6670218888f45634`, 9,011 bytes.

````text
production_graph	advisory	package	severity	patched_range	locked_versions	dependency_paths
root	GHSA-xcx6-jx8p-x3h5	@azure/msal-node	high	>=7.1.0	5.4.0	extensions__microsoft-authentication>@azure/msal-node
root	GHSA-8988-4f7v-96qf	@opentelemetry/core	moderate	>=2.8.0	1.30.1,2.5.1	extensions__copilot>@opentelemetry/sdk-logs>@opentelemetry/core | extensions__copilot>@opentelemetry/sdk-logs>@opentelemetry/resources>@opentelemetry/core | extensions__copilot>applicationinsights>@opentelemetry/core | extensions__copilot>applicationinsights>@opentelemetry/sdk-trace-base>@opentelemetry/core | extensions__copilot>applicationinsights>@opentelemetry/sdk-trace-base>@opentelemetry/resources>@opentelemetry/core | extensions__copilot__chat-lib>applicationinsights>@opentelemetry/core | extensions__copilot__chat-lib>applicationinsights>@opentelemetry/sdk-trace-base>@opentelemetry/core | extensions__copilot__chat-lib>applicationinsights>@opentelemetry/sdk-trace-base>@opentelemetry/resources>@opentelemetry/core
root	GHSA-26pv-57r2-4g6r	axios	moderate	>=1.22.0	1.20.0	.>@microsoft/dev-tunnels-connections>@microsoft/dev-tunnels-management>axios | .>@microsoft/dev-tunnels-management>axios | test__smoke>@microsoft/dev-tunnels-management>axios | test__smoke>axios
root	GHSA-6746-99mh-37fc	axios	high	>=1.21.0	1.20.0	.>@microsoft/dev-tunnels-connections>@microsoft/dev-tunnels-management>axios | .>@microsoft/dev-tunnels-management>axios | test__smoke>@microsoft/dev-tunnels-management>axios | test__smoke>axios
root	GHSA-2xp8-p559-r942	css-what	moderate	>=8.1.0	6.1.0	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>css-what
root	GHSA-4x64-245j-54h4	css-what	moderate	>=8.1.0	6.1.0	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>css-what
root	GHSA-9j36-46c5-8qff	css-what	moderate	>=8.1.0	6.1.0	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>css-what
root	GHSA-73rr-hh4g-fpgx	diff	low	>=8.0.3	7.0.0	test__sanity>mocha-junit-reporter>mocha>diff | test__sanity>mocha>diff
root	GHSA-42h4-gpjh-8xhf	domutils	high	>=4.1.0	3.2.2	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>domutils
root	GHSA-5pwf-qwq7-cwxj	domutils	moderate	>=4.1.0	3.2.2	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>domutils
root	GHSA-67qx-9g9r-35qr	domutils	high	>=4.1.0	3.2.2	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>domutils
root	GHSA-f3vc-4w2g-4762	domutils	moderate	>=4.1.0	3.2.2	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>domutils
root	GHSA-pvqx-4ghw-x6gp	domutils	moderate	>=4.1.0	3.2.2	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>domutils
root	GHSA-qx47-vpjg-465w	domutils	moderate	>=4.1.0	3.2.2	extensions__markdown-language-features>vscode-markdown-languageserver>vscode-markdown-languageservice>node-html-parser>css-select>domutils
root	GHSA-mc5p-3gj7-h877	es-toolkit	high	>=1.53.1	1.46.1	extensions__mermaid-markdown-features>@mermaid-js/layout-tidy-tree>mermaid>es-toolkit | extensions__mermaid-markdown-features>@mermaid-js/mermaid-zenuml>mermaid>es-toolkit | extensions__mermaid-markdown-features>mermaid>es-toolkit
root	GHSA-3g3m-2fjr-6pw4	glob	moderate	>=14.0.0	10.5.0	test__sanity>mocha-junit-reporter>mocha>glob | test__sanity>mocha>glob
root	GHSA-fchq-xxfc-3c5m	hono	low	>=4.13.26	4.13.23	extensions__copilot>@modelcontextprotocol/sdk>@hono/node-server>hono | extensions__copilot>@modelcontextprotocol/sdk>hono
root	GHSA-rxp7-6hxx-x8q5	ip-address	moderate	>=10.7.4	10.7.2	.>@vscode/proxy-agent>socks-proxy-agent>socks>ip-address | extensions__copilot>@modelcontextprotocol/sdk>express-rate-limit>ip-address
root	GHSA-c859-jr93-m5j4	minimatch	moderate	>=11.0.8	10.2.4,10.2.6,9.0.9	extensions__copilot>minimatch | extensions__css-language-features>vscode-languageclient>minimatch | extensions__html-language-features>vscode-languageclient>minimatch | extensions__json-language-features>vscode-languageclient>minimatch | test__sanity>mocha-junit-reporter>mocha>glob>minimatch | test__sanity>mocha-junit-reporter>mocha>minimatch | test__sanity>mocha>glob>minimatch | test__sanity>mocha>minimatch
root	GHSA-g3hv-75wg-m249	minimatch	moderate	>=11.0.1	10.2.4,10.2.6,9.0.9	extensions__copilot>minimatch | extensions__css-language-features>vscode-languageclient>minimatch | extensions__html-language-features>vscode-languageclient>minimatch | extensions__json-language-features>vscode-languageclient>minimatch | test__sanity>mocha-junit-reporter>mocha>glob>minimatch | test__sanity>mocha-junit-reporter>mocha>minimatch | test__sanity>mocha>glob>minimatch | test__sanity>mocha>minimatch
root	GHSA-85hq-9rm8-3w8q	protobufjs	low	>=7.6.6	7.6.5	extensions__copilot>@opentelemetry/exporter-logs-otlp-grpc>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-logs-otlp-grpc>@opentelemetry/otlp-grpc-exporter-base>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-metrics-otlp-grpc>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-metrics-otlp-grpc>@opentelemetry/otlp-grpc-exporter-base>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-trace-otlp-grpc>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-trace-otlp-grpc>@opentelemetry/otlp-grpc-exporter-base>@grpc/grpc-js>@grpc/proto-loader>protobufjs
root	GHSA-vr58-973w-rrxh	protobufjs	moderate	>=7.6.6	7.6.5	extensions__copilot>@opentelemetry/exporter-logs-otlp-grpc>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-logs-otlp-grpc>@opentelemetry/otlp-grpc-exporter-base>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-metrics-otlp-grpc>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-metrics-otlp-grpc>@opentelemetry/otlp-grpc-exporter-base>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-trace-otlp-grpc>@grpc/grpc-js>@grpc/proto-loader>protobufjs | extensions__copilot>@opentelemetry/exporter-trace-otlp-grpc>@opentelemetry/otlp-grpc-exporter-base>@grpc/grpc-js>@grpc/proto-loader>protobufjs
root	GHSA-6pq8-jhm2-2vcw	qs	moderate	>=6.16.1	6.16.0	extensions__copilot>@modelcontextprotocol/sdk>express-rate-limit>express>qs | extensions__copilot>@modelcontextprotocol/sdk>express>qs | extensions__copilot>express>qs
root	GHSA-rfgr-cjwv-66j6	semver	moderate	>=7.8.6	7.5.2,7.5.4,7.6.2,7.7.4,7.8.5	.>kerberos>prebuild-install>node-abi>semver | extensions__copilot>applicationinsights>diagnostic-channel-publishers>diagnostic-channel>semver | extensions__copilot>applicationinsights>diagnostic-channel>semver | extensions__copilot__chat-lib>applicationinsights>diagnostic-channel-publishers>diagnostic-channel>semver | extensions__copilot__chat-lib>applicationinsights>diagnostic-channel>semver | extensions__css-language-features>vscode-languageclient>semver | extensions__html-language-features>vscode-languageclient>semver | extensions__json-language-features>vscode-languageclient>semver | extensions__markdown-language-features>vscode-languageclient>semver | extensions__microsoft-authentication>@azure/msal-node>jsonwebtoken>semver | extensions__typescript-language-features>semver | test__smoke>kerberos>prebuild-install>node-abi>semver
root	GHSA-rfgr-cjwv-66j6	semver	moderate	>=5.7.3	5.7.2	extensions__copilot>applicationinsights>cls-hooked>semver | extensions__copilot>applicationinsights>continuation-local-storage>async-listener>semver | extensions__copilot__chat-lib>applicationinsights>cls-hooked>semver | extensions__copilot__chat-lib>applicationinsights>continuation-local-storage>async-listener>semver
root	GHSA-w5hq-g745-h8pq	uuid	moderate	>=11.1.1	3.4.0	.>@microsoft/dev-tunnels-connections>uuid
root	GHSA-mrhx-c7xc-m3w5	zod	high	>=4.6.6	3.25.76,4.4.3	.>@anthropic-ai/sdk>zod | .>@vscode/sandbox-runtime>zod | .>zod | extensions__copilot>@modelcontextprotocol/sdk>zod | extensions__copilot>@modelcontextprotocol/sdk>zod-to-json-schema>zod | extensions__copilot__chat-lib>openai>zod | extensions__markdown-language-features>@vscode/web-editors>@vscode/hubrpc>zod | extensions__mermaid-markdown-features>@vscode/web-editors>@vscode/hubrpc>zod
remote	GHSA-rfgr-cjwv-66j6	semver	moderate	>=7.8.6	7.8.0	.>kerberos>prebuild-install>node-abi>semver
remote	GHSA-mrhx-c7xc-m3w5	zod	high	>=4.6.6	3.25.76,4.4.3	.>@vscode/sandbox-runtime>zod | .>zod
````

## Historical release qualification evidence

The current owner decisions and latest workflow state in the handover supersede older positions on private repositories, browser scope and the earlier Pillow checkpoints.

# Phase 7 release qualification record

## Candidate identity and release channel

Use the verified final web-migration squash after the sequential remediation reviews. Record the full commit and tree, two independent clean pinned builds, exact Node/pnpm/browser versions, frozen lock digests, artefact inventory and hashes, and any explainable build metadata differences. Public static web and desktop packages are separate release channels. Preliminary browser scope is local Linux Chromium only. Pixel 7 emulation, a Windows process-launch test and a Linux SQLite smoke test do not establish device or native packaging support.

## Acceptance evidence to record

- Pin Node/pnpm/Runtimes with no security exception. Run client and release-tool types, lint, build regressions, Chromium unit and production HTTPS checks and exact reviewed CodeQL. Verify separate origins, mock consent, disabled Python by default, all five lessons, seven scientific libraries, cancellation and recording, local-only project data, browser recovery and relative archive integrity.
- Build and stage twice in clean roots. Compare sorted assets and exact bytes after accounting for documented source revision and build timestamp. Fail if executable/runtime bytes differ without explanation. Both roots have per-file size below 25 MiB, no unexpected map/private key/function outputs, verified manifest, exact archive bytes and privately retained SHA-256.
- Record 20 fresh and 20 paired reload samples before p95 claims. Use same-machine, same-browser control comparison. Phase 6 evidence was 7.32 s median / 10.56 s p95 fresh and 4.74 s / 5.80 s reload. Proposed review threshold is investigation of a greater than 20% p95 regression under comparable local conditions. These are provisional review criteria, not a promise of hosting latency.
- For each platform claimed, require keyboard access and visible focus for lessons, tutor consent, runner, editor and project actions, readable labels/status with a representative screen reader, no loss of verified files after interrupted execution, and byte-identical synthetic ZIP recovery under a quota fault. Physical mobile and Firefox/WebKit, native screen readers, and Windows/macOS installers remain separate unverified checks. Record cause and manual instructions when unavailable.
- Match configured/recovery packages at the same app origin. Validate rollback using the same-origin synthetic project, exact archive inventory and previous verified pair. Production hostnames and live Pages behaviour require owner approval. Keep the runner credential-free even during recovery.

## Redistribution review

The historical Phase 6 candidate has 79 extension manifests, 21 wheels, four core notice files and 27 standalone npm asset groups. 26/27 groups matched installed package asset bytes exactly via static-npm-inventory.tsv. Old KaTeX had an unmatched group; check the newly pinned build, generated font/CSS notices and MIT attribution from its exact version. The final bundle and compiled extensions need import/dependency tracing beyond this standalone asset table.

Carry the core MIT licence and third-party notices; trace externally sourced extension packages to exact upstream source and rights. Retain Python/Pyodide licences, wheel notices, vendored-library attributions and matching build recipes/source where the component licence requires them. Reconcile WASM/native transitive components and fonts separately from top-level package declarations. No Marketplace or branding rights are inferred. An unmatched component, missing notice or undetermined source obligation blocks clearance. The owner decides on residual risk and final distribution.

## Remaining release decisions

Pillow 13.0.0 still has no published fix for its ImageMath issue; track official remediation or return to the owner for scoped risk review after containment evidence. Review all still-reachable dependency advisories on exact release locks, keep semver separate, and complete rights and supported-platform decisions. The approved architecture remains two distinct Pages Free Direct Upload projects with no expenditure. Creation, credentials, deployment, public release and main integration need separate approval.

## Integrated candidate evidence

- Actual web-migration commit 25e6c9c3c0122923bcb34b01b1dfb4605b4e3e85, sole parent cc9458ae24b5c3d4325c68bbff75e32931296bb7, reviewed tree c9ed17c434fdc2815a2799d0ae69c26da5812b3f. The #49 trial has the exact same tree and binary delta. All three [post-merge CodeQL analyses](https://github.com/clark-2468/TMC/actions/runs/51713082897) passed on the actual squash.
- The [exact-tree hosted candidate](https://github.com/clark-2468/TMC/actions/runs/51705424840) passed frozen installs, types, lint, build regressions, the minified build, staging, runtime boundaries, provider-free lessons, recovery, opt-in mocks and private archive generation. The workflow retained no downloadable artefacts. Record these as hosted trial results. A second clean build and direct archive byte comparison remain outstanding.
- qualification-identity.txt records the exact lock and notice digests. The matching root and remote audits reported no tar or KaTeX findings. Root has 27 and remote has two remaining advisory records, including six high in root and one high in remote. qualification-advisory-paths.tsv records the 29 graph/advisory entries and dependency paths. Zod, Markdown parsing, Mermaid, authentication and dev tunnels need channel-specific review; the exact bundle has yet to be reconciled to them. A zero-critical result does not clear these records.
- qualification-capacity.txt records about 2 MiB of workspace space and 4.87 GiB of RAM-backed storage. The exact tracked source tar is 387,164,160 bytes. Historical root, build and remote dependency trees total 3,998 MiB before pnpm cache, compilation and staged packages. A reproducibility build needs additional working space or a suitable isolated build host. Do not use the previous release artefacts as exact candidate evidence.
- Distribution clearance remains open for the final bundled and vendored components. No release acceptance decision was made. The offline Pages operator package is ready for local review. Actual project creation, hostnames, deployed header verification and configured/recovery release archives remain separately gated.

## Current release gates after the owner returned

- Qualification PR #50 adds public evidence-only CI and a private manual caller. Public qualification uses the integrated #49 squash and verifies archive digests. Private qualification must also compare archive bytes and retain verified configured and recovery packages. An approved private repository and included usage must be confirmed before dispatch. Final hosting packages require the separately approved assigned production origins.
- Pillow's advisory identifies an upstream native source fix but the current released wheel recipe does not apply it. A candidate backport needs the exact CPython 3.14/Pyodide ABI and build recipe, the exact upstream fix and original source digests, an independent wheel rebuild, full native dependency attribution and benign imaging and dependent scientific tests. Continue monitoring for a fixed supported upstream wheel. An import shim alone does not clear a native dependency advisory.
- Preserve the existing 79-extension, 21-wheel and core-notice baseline for reconciliation. Confirm KaTeX 0.18.10 package, emitted CSS/fonts and MIT notice against the private final package. Finish extension licensing and WASM vendored dependency/source-offer review from that exact package.
- The qualification workflow runs desktop Chromium and emulated Pixel 7 with network limits. Neither establishes Firefox, WebKit, physical mobile, screen reader, constrained-memory or cross-platform native packaging support. Keep those rows unqualified and record exact version, device, limits and results independently when those environments are available.
- Backport tooling evidence: Pyodide 314.0.8 release commit f37a18559ae11c5f371beb1c9462a13a663fc461 pins CPython 3.14.2, Emscripten 5.0.3 and ABI 2026_0. The official xbuildenv-314.0.8.tar.gz SHA-256 is ba3ca1187b13dbb5d1210aa8c0ce10720ace512d64b174ef6432ce12983f9c37. The published recipe uses a floating pyodide-build installation. An independent backport requires selecting and pinning a compatible builder and reproducing its native-library inputs before claiming a verified wheel. emcc is unavailable locally and the disk limit still applies. No backport wheel was built.
- SHA-256 verification of the existing local operator archive passed after the owner returned. It contains the pinned Wrangler lock, operator commands, matched staging script, live verifier and offline verifier tests. No Cloudflare API calls or changes were made.
