# Phase 3D · Scientific Python and figures

Branch `web/scientific-python` · Implementation `758847f59be81c952ec79e147308cd97f2ffc6c6` · Based on [#27](https://github.com/clark-2468/TMC/pull/27) at `48d741883e531fc7af7b0a532715d8f9e283a9f0`. See [Run Project](web-project-python.md), [security](web-python-security.md) and [the asset manifest](../../src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts).

## Try an analysis

1. On a verified host, open **Explorer → Browser Project**. Import a UTF-8 CSV with a column called `score`. Create and save `analysis.py` below.
2. Choose **Run with Libraries**, choose the script, tick `marks.csv` and select Pandas, Matplotlib and OpenPyXL. Only the selected inputs and their parent paths accompany the script. Ordinary **Run Project** uses the standard runtime alone.
3. Inspect the output and figure in Explorer. Choose **Download Figure 1** for a PNG. Review the file list and choose **Apply Changes** to keep the cleaned workbook. Use the file's **… → Download** menu to export it.

```python
import matplotlib.pyplot as plt
import pandas as pd

marks = pd.read_csv("marks.csv")
scores = pd.to_numeric(marks["score"], errors="coerce").dropna()
print(scores.describe())
scores.to_excel("clean.xlsx", index=False, engine="openpyxl")
plt.hist(scores)
plt.title("Distribution of scores")
plt.show()
```

Keep originals. Formula-like strings in spreadsheets or CSVs may be interpreted by external spreadsheet software. Review untrusted content before opening downloads elsewhere. Large or malicious spreadsheets can expand far beyond their compressed size. Use small, non-sensitive educational samples. The project file limit does not limit a library's in-memory data structures.

## Delivery and containment

- Resolve dependencies from a fixed list. The app requests only the selected closure from its own versioned asset directory with credentials omitted and redirects rejected. Verify exact size and SHA-256 before sending bytes to a fresh opaque worker. A missing or corrupt download stops preparation. Reset and retry after restoring the correct assets.
- Pyodide 314.0.8 supplies the locked dependency graph except for the Pillow correction below, [OpenPyXL](https://pypi.org/project/openpyxl/3.1.5/) and [et-xmlfile](https://pypi.org/project/et-xmlfile/2.0.0/). Their exact pure Python release wheels and digests are pinned. Use an in-memory lock with these additions and the patched Pillow entry. The package loader reads verified buffers during bootstrap. Native fetch is restored before learner code. No package proxy, arbitrary package URLs, installer command or runtime network exception is provided.
- **Run with Libraries** never uploads CSV, workbook, script, image or project data. Requests for static assets can reveal which libraries were selected. Hosting privacy review remains necessary. Cache immutable package files only. An independent run gets a fresh Python state.
- Matplotlib uses Agg. Explicit `plt.show()` and any remaining figures at normal completion produce at most four PNGs, each at most 1 MiB and 1,600 × 1,200 pixels. The host checks signature, chunk layout and checksums, dimensions, RGBA8 format and end marker. Only decoded pixels reach a canvas. Download re-encodes the canvas. No active HTML, SVG or arbitrary URL is displayed. Use `plt.savefig("plot.png")` to propose a persistent file. Figures are transient and disappear on the next project run or project close. No interactive plotting backend or generated descriptions.
- The host checks structural limits after structured cloning. Neither these nor the 60-second execution deadline prevent every memory or availability problem. Do not infer native package, process, multithreading or mobile support. Use one job for machine learning. No hard heap ceiling or release approval.

## Pillow security correction

PyPI listed 83 non-withdrawn advisory records for [Pillow 12.2.0](https://pypi.org/pypi/pillow/12.2.0/json) on 17 December 2026. The 25 records fixed in 12.3.0 and the 58 fixed in 13.0.0 include image and font resource exhaustion, memory safety and platform-specific issues. The Wasm worker has no Windows shell. Do not discount parser risks or rely on outer PNG validation to protect internal Python decoders. The earlier 12.2.0 test artefacts must not be distributed.

At 80463143ab1 the application selects [Pillow 13.0.0](https://pypi.org/pypi/pillow/13.0.0/json) from [Pyodide recipes 314-20261209](https://github.com/pyodide/pyodide-recipes/releases/tag/314-20261209). The SHA-256 of the recipe lock is c42a6e6a7a0e9644b7652c39f7ee4f388dcae5d8b6a36e28c3757068bbae3312. The build checks the exact 310,596,029-byte upstream archive before reading only the pinned regular wheel. The learner downloads just the 1,057,576-byte replacement when requested. Its hash is 1db12e46ff0c7df27a97621f7064a111ae15af3831e8a838f75b9c161bbb1443. The recipe and core lock agree on Python 3.14.2, wasm32, ABI 2026_0 and Emscripten 5.0.3. Preserve the upstream core lock bytes and replace its Pillow entry in memory during a Matplotlib run. Check the installed version and plot generation in the real workbench. No generic installation facility is enabled.

## Inventory

Total wheel bytes 41,027,878. Uncompressed ZIP members total 138,570,920 bytes, which is not a memory measurement. The largest wheel is SciPy at 14,029,750 bytes. The runtime's five core assets add 13,530,536 bytes. All wheel archives are kept byte-for-byte with their original licence and notice files. The last column identifies one embedded notice per distribution. Keep all additional bundled notices, including fonts and numerical libraries. A complete redistribution and source-offer review remains a release gate.

| Distribution | Version | Wheel bytes | Expanded bytes | Source | Example notice inside wheel |
| --- | --- | ---: | ---: | --- | --- |
| contourpy | 1.3.3 | 118874 | 387946 | Pyodide | contourpy-1.3.3.dist-info/LICENSE |
| cycler | 0.12.1 | 8321 | 22614 | Pyodide | cycler-0.12.1.dist-info/LICENSE |
| et-xmlfile | 2.0.0 | 18059 | 59203 | PyPI | et_xmlfile-2.0.0.dist-info/LICENCE.python |
| fonttools | 4.62.1 | 1152647 | 4506601 | Pyodide | fonttools-4.62.1.dist-info/licenses/LICENSE |
| joblib | 1.5.3 | 180317 | 590736 | Pyodide | joblib-1.5.3.dist-info/licenses/LICENSE.txt |
| kiwisolver | 1.5.0 | 36616 | 151053 | Pyodide | kiwisolver-1.5.0.dist-info/licenses/LICENSE |
| matplotlib | 3.10.8 | 6982033 | 17077766 | Pyodide | matplotlib-3.10.8.dist-info/LICENSE |
| mpmath | 1.4.1 | 430985 | 1562669 | Pyodide | mpmath-1.4.1.dist-info/licenses/LICENSE |
| numpy | 2.4.6 | 2960568 | 10777799 | Pyodide | numpy-2.4.6.dist-info/licenses/LICENSE.txt |
| openpyxl | 3.1.5 | 250910 | 863840 | PyPI | openpyxl-3.1.5.dist-info/LICENCE.rst |
| packaging | 26.1 | 95852 | 365408 | Pyodide | packaging-26.1.dist-info/licenses/LICENSE |
| pandas | 3.0.2 | 4177749 | 16926795 | Pyodide | pandas-3.0.2.dist-info/LICENSE |
| pillow | 13.0.0 | 1057576 | 3187809 | Recipes 314-20261209 | pillow-13.0.0.dist-info/licenses/LICENSE |
| pyparsing | 3.3.2 | 122781 | 464007 | Pyodide | pyparsing-3.3.2.dist-info/licenses/LICENSE |
| python-dateutil | 2.9.0.post0 | 229892 | 441579 | Pyodide | python_dateutil-2.9.0.post0.dist-info/LICENSE |
| pytz | 2026.1.post1 | 510489 | 1012274 | Pyodide | pytz-2026.1.post1.dist-info/LICENSE.txt |
| scikit-learn | 1.8.0 | 4449204 | 15552029 | Pyodide | scikit_learn-1.8.0.dist-info/licenses/COPYING |
| scipy | 1.18.0 | 14029750 | 47333628 | Pyodide | scipy-1.18.0.dist-info/LICENSE.txt |
| six | 1.17.0 | 11050 | 37975 | Pyodide | six-1.17.0.dist-info/LICENSE |
| sympy | 1.14.0 | 4185567 | 17182633 | Pyodide | sympy-1.14.0.dist-info/licenses/AUTHORS |
| threadpoolctl | 3.6.0 | 18638 | 66556 | Pyodide | threadpoolctl-3.6.0.dist-info/licenses/LICENSE |

## Checkpoint

The isolated Chromium probe loaded all seven libraries without an execution-site network exception. The first attempt used unavailable Web Crypto in the opaque worker. Integrity checking remains in the trusted workbench. The initial package check compared Pillow's normalised key against its case-sensitive installed name. The corrected check uses the verified lock's name.

The Chromium source workbench exercised all seven libraries in one synthetic project, including CSV cleaning, a spreadsheet round trip, matrix operations, statistics, symbolic differentiation, regression, JSON, line, scatter, bar and histogram plots, two figures and a downloaded PNG. The first successful run took 44,437 ms including UI actions and produced a 23,906-byte canvas export. This preceded the final PNG checksum and request-count checks. See the [Phase 3E combined results](web-phase-3-validation.md#merged-branch-verification) for the integrated code and final measurements. No production performance guarantee follows.
