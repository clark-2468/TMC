# Phase 7 · Scientific wheel evidence

**Release remains blocked.** Matplotlib 3.10.8 independently loads FreeType 2.13.3. Changing Pillow alone cannot remove this input. Keep the [core bzip2 hold and separate Pillow review](web-migration-handover.md#3-consolidated-bundled-native-inventory). No runtime selection, licence clearance or risk acceptance follows from this review.

## Scope and evidence

At `8c7355f3bbd9d505f286525c4228e115dc606b4e`, the [member inventory](validation/phase-7-scientific-native.tsv) covers all 20 [pinned wheels](../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts) other than Pillow. Reuse [#54's candidate evidence](web-migration-handover-evidence.md#verified-comparison-record) separately. PyPI listed only 13.0.0 in the Pillow 13.x series at review and no WASM file for that release. Recheck upstream availability at selection.

The report hashes each wheel and the identified native, font and notice files. Of 244 WASM modules, 16 declare `libopenblas.so` and 228 declare no needed library in the leading Emscripten `dylink.0` section. A dash in the needed column makes no claim about static objects, imports resolved from the main module or execution. The 54 notice-name matches are search leads. Filenames alone cannot establish complete attribution.

[Pyodide 314.0.8 build settings](https://github.com/pyodide/pyodide/blob/314.0.8/Makefile.envs) select Emscripten 5.0.3 and recipe release 314-20260911. The [recipe tree](https://github.com/pyodide/pyodide-recipes/tree/fc8587207ecbf0fb54305d5da25ab7ed70f126d3/packages) records source URLs, SHA-256, patches and build scripts under each package's `meta.yaml`. The 18 Pyodide wheel hashes agree with the pinned lock. The two PyPI wheels are et-xmlfile and openpyxl. Recipe correspondence alone does not prove a binary's full build history.

## Independent Matplotlib hold

The [recipe](https://github.com/pyodide/pyodide-recipes/blob/fc8587207ecbf0fb54305d5da25ab7ed70f126d3/packages/matplotlib/meta.yaml) applies five patches including `0005-Use-system-freetype.patch`, requests system FreeType and links the legacy SJLJ port. The [SDK recipe](https://github.com/emscripten-core/emscripten/blob/5.0.3/tools/ports/freetype.py) selects VER-2-13-3, TrueType and zlib. The isolated extension probe returned **`2.13.3 system`** with no Pillow present. The [wrapper](https://github.com/matplotlib/matplotlib/blob/v3.10.8/src/ft2font_wrapper.cpp) calls `FT_Library_Version`. The measured version comes from the library at runtime.

- **Confirmed affected version.** [CVE-2026-23865](https://www.cve.org/CVERecord?id=CVE-2026-23865) includes 2.13.3. The configured scientific runner exposes Matplotlib and its font API. This establishes library access. Whether a separate backport exists and which font paths reach the affected routine remain unresolved. No malformed input was tested.
- **Required decision before release.** Obtain exact vendor patch evidence or qualify a separately authorised compatible fixed Matplotlib wheel. Apply the [existing FreeType fix and notice review](web-migration-handover-evidence.md#confirmed-hold-and-candidate-inputs-to-investigate), including CVE-2026-50811 and CVE-2026-95512, to its own linked objects. Check zlib linkage independently. Repeat text, math, figure and isolation tests on any replacement.
- **Other graphics inputs.** The source includes [AGG 2.4](https://github.com/matplotlib/matplotlib/blob/v3.10.8/extern/agg24-svn/include/agg_basics.h) with a notice requirement and [Qhull 8.0.2](https://github.com/matplotlib/matplotlib/blob/v3.10.8/subprojects/qhull.wrap) as a build input. The wheel has Agg and Qhull extensions. Verify exact linked revisions, modifications, notices and advisory applicability independently of SciPy's Qhull.

### Font provenance

Compared TTF bytes with the recipe-pinned Matplotlib sdist (SHA-256 `2299372c19d56bcd35cf05a2738308758d32b9eaed2371898d8f5bd33f084aa3`). Versions below come from font name records. These assets travel with the wheel even where execution is disabled.

| Family | Files | Evidence and outstanding obligation |
| --- | ---: | --- |
| DejaVu 2.35 | 14 | Source bytes and LICENSE_DEJAVU match. Preserve Bitstream and Arev terms. |
| STIX 1.0.0 | 17 | Source bytes and LICENSE_STIX match. Preserve the supplied terms. |
| BaKoMa Computer Modern 1.1/12-Nov-94 | 7 | Source bytes match. [LICENSE_BAKOMA](https://github.com/matplotlib/matplotlib/blob/v3.10.8/LICENSE/LICENSE_BAKOMA) SHA-256 `93adb2b53c02b7ce06b26bff41358c21248f42fed287b633ec4c31038377cdbb` is absent as a separate wheel notice. Account for copyright, author, permission and any modification terms in both packages. |
| Humor Sans 2.9 28/3/09 | 1 | Byte match to the [recipe extra](https://github.com/pyodide/pyodide-recipes/tree/fc8587207ecbf0fb54305d5da25ab7ed70f126d3/packages/matplotlib/extras) named Humor-Sans-1.0.ttf. No licence in name fields 13/14 or identified standalone notice. Obtain an applicable grant or an authorised replacement before redistribution. |

## Numerical dependencies

**SciPy 1.18.0** supplies 107 modules including the sole declared library target. The 16 consumers include BLAS, LAPACK, integration and optimisation extensions. The [OpenBLAS recipe](https://github.com/pyodide/pyodide-recipes/blob/fc8587207ecbf0fb54305d5da25ab7ed70f126d3/packages/libopenblas/meta.yaml) selects 0.3.31, three patches, signature edits, 32-bit SIMD, no threads or LAPACKE, and links libf2c. The binary contains the matching 0.3.31 configuration string. RISCV64_GENERIC is the build target label for this WASM build.

| SHA-256 | Object |
| --- | --- |
| `5749b13537da6f03343c34269eb3e922349910883bf90895df0533ab95de9d96` | Lock-pinned libopenblas-0.3.31.zip, comparison only |
| `eb390eb1e9b510482ea0072731e96826cd622b868d104b24620718aa3668c9de` | Reference library, 6,467,956 bytes |
| `173f7752ae75d8f120e4e36e3e346bb1f0213830971006db6ce2f0473c3f2c5a` | SciPy member, 6,467,976 bytes |
| `6cdc8b368cc8a0ef59c02d732cca0e9730de99a8f7f25284c3566ec6b810d145` | Identical remainder from offsets 27 and 47 respectively. SciPy's dynamic metadata adds empty vectors and an $ORIGIN path. |

Reconcile [OpenBLAS](https://github.com/OpenMathLib/OpenBLAS/blob/v0.3.31/LICENSE), [Netlib LAPACK](https://github.com/OpenMathLib/OpenBLAS/blob/v0.3.31/lapack-netlib/LICENSE) and [libf2c from CLAPACK 3.2.1](https://github.com/pyodide/pyodide-recipes/blob/fc8587207ecbf0fb54305d5da25ab7ed70f126d3/packages/libf2c/meta.yaml) texts and advisories. The BSD-3-Clause recipe labels do not settle individual object terms. No dedicated OpenBLAS notice was identified in SciPy's wheel. Preserve SciPy's separate Qhull, DUCC, DOP and uarray texts and verify other vendored code.

**NumPy 2.4.6** contains 13 WASM modules and two static archives, libnpymath.a and libnpyrandom.a. The recipe permits a build without BLAS. Its lapack_lite notice and lack of a declared OpenBLAS dependency leave static linkage open. Distinguish shipped archives from active runtime objects. Check bundled numerical, FFT and random implementations using the exact notice paths in the report.

**Remaining scope.** pandas (45), scikit-learn (69), contourpy (1) and kiwisolver (1) declare no needed libraries. Map statically included objects and SDK imports, including the scikit-learn SVM components and LIBLINEAR notice. The other 13 wheels yielded no standalone WASM, ar or recognised font files. Embedded data and transitive attribution remain open across all groups. Recheck changed artefacts and new advisories before clearance.

## Offline reproduction

Use Python 3.10+ and Node 24 from the repository root. Set ASSETS to a local directory containing the five [core files](../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts), the 20 wheels and the comparison ZIP. Use the [existing asset sources](../../scripts/tmc-python/assets.mts) and the same Pyodide CDN base for the ZIP. Keep all binaries outside Git. The inventory checks pins before parsing archives. The separate probe uses a temporary copy of the lock with only NumPy as Matplotlib's dependency, rejects fetch and imports the extension directly. It does not qualify the full browser package.

```sh
python3 scripts/tmc-release/scientific-inventory.py "$ASSETS" > /tmp/tmc-science.tsv
cmp /tmp/tmc-science.tsv docs/techmecoding/validation/phase-7-scientific-native.tsv
node scripts/tmc-release/probe-matplotlib.mts "$ASSETS"
```
