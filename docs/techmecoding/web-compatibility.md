# Browser compatibility and lesson audit

[Migration plan](web-migration.md) · [Build evidence and reproduction](web-build.md) · [Original requirements](../TMC_REQUIREMENTS.md)

The baseline is the TMC web product at `05d7e24`. [Phase 2](web-python-security.md) adds an opt-in host integration on the web-migration foundation. Unconfigured hosts keep the original behaviour. **Fully supported** applies only to the named, tested operation in the baseline browser. **Partially supported** means a component exists with gaps. **Not yet implemented** means no integrated web path was found. **Browser-limited** indicates a platform restriction or dependence on optional APIs. **Requires additional investigation** marks unverified behaviour. **Requires optional backend infrastructure** applies to a particular optional service. Desktop evidence and standalone experiments do not confer web product support.

## Integration evidence on 16 December 2026

[Phase 2 validation](web-migration.md#phase-2-integration-review) covers the merged workbench at `04ef21bbd96` in Linux Chromium 156. The tested surface is one explicitly run snapshot in an opted-in host. Repeated the packaged Python and five unconfigured-host lesson scenarios. Full project storage, file exchange, packages and integrated figures are still **not yet implemented**. [Phase 3 acceptance criteria](web-phase-3-plan.md) are proposals. Keep standalone experiments separate from product coverage.

## Phase 3 integration candidates

[Combined validation](web-phase-3-validation.md) covers persistent projects, editor and ZIP recovery, selected Python files, reviewed write-back, seven scientific libraries and bounded figures on the stacked review branches. The rows below gain implementation evidence as the feature PRs reach the integration branch. No other browser engine or release environment is certified.

## Learning and IDE requirements

| Requirement | Status | Evidence or acceptance test |
| --- | --- | --- |
| §§1, 4, 16 · Beginner progression, precise explanations, hints before solutions | Partially supported | Example lessons teach predictions and guided checks. Assess comprehension and progression with beginners, including references and aliasing. |
| §§2, 10 · Code - OSS editor, syntax, navigation and extensions | Partially supported | Shared workbench, editor services and Python text models. Verify highlighting, shortcuts, debugging and web-compatible extensions in the packaged build. Node-only extensions cannot run unchanged. |
| §10 · Identity and licensing | Partially supported | TMC product names. Review server manifest, icons, external endpoints, extension rights and notices. |
| §§6–8 · Import JSON via File menu and palette | Browser-limited | Same registered action. Native local selection relies on the browser. Test both UI entry points and add a file-input fallback that calls the same parser. |
| §7 · v1 validation and backwards compatibility | Fully supported | Tested current v1 examples and rejection paths. Strict fields, 1 MiB import bound, 1–30 steps, at most 4,000 code characters and 2–20 supplied frames per animation. |
| §7 · Stable step IDs, structured expected output and executable checks | Not yet implemented | v1 uses array position, text checks, expected answers and optional cumulative frame output. Avoid adding unrecognised fields. Version future changes and test old files. |
| §8 · Markdown and plain text | Partially supported | Regular editor route exists for md, markdown and txt. Test encoding, oversized input and non-handle browsers. |
| §3 · Side-by-side instructions, objectives, editor and navigation | Partially supported | Reflowing grid and resizable code area. Verify focus, large fonts, touch, panel resizing and independent reading modes. |
| §3 · Predictions, text answers, hints and retry feedback | Fully supported | Tested all six exercises in Chromium. Normalises surrounding whitespace and line endings. Open-ended exercises still rely on the learner’s own check. No execution-based grading. |
| §3 · Per-step drafts and progress | Partially supported | Temporary by default. [Browser projects](web-project-storage.md) restore a saved step, draft and exercise after reload and explicit reopen in Chromium. Automatic reload depends on workbench editor restoration. |
| §5 · Example line highlighting, captions and manual stepping | Fully supported | Checked all 35 frame positions and captions plus backwards navigation in Chromium. |
| §§3–5 · Diagrams, data structures and accessible playback | Partially supported | Text, highlighted code, value changes and captions. Test accessible motion controls, keyboard, contrast, screen readers, non-colour cues and structural diagrams. |
| §5 · Author examples versus recorded playback | Partially supported | Distinct labels, original source, seek, forward/back, play, pause and replay controls. Recorded-data reader tested separately. Verify timer, output and seek behaviour. |
| §§5, 9 · Real browser recording, execution line, variables and changes | Not yet implemented | Port bounded CPython capture. Compare line timing, repeated lines and changed values with desktop fixtures. |
| §5 · Calls, stack, globals, locals, conditionals, loops, returns, yields, exceptions and aliases | Not yet implemented | Desktop samples file-local frames and references. Distinguish pre-line values and returns, add explicit global scope and multi-file source mapping. |
| §§2, 9 · Run snippet, full file, multi-file module and unit tests | Partially supported | Opted-in hosts run one Python draft or active Python text model snapshot. Selection, multi-file import and full unittest exit handling remain open. |
| §§2, 3, 9 · Output, errors, traceback and interactive input | Partially supported | In-memory output editor, bounded streams, JSPI input and Python errors. Chromium regression coverage includes learner variables called `sys`, `ask` and `run_sync`. No source links or non-isolated fallback. |
| §9 · Runtime progress, interrupt, stop, restart and memory limits | Partially supported | Progress, retry, Stop, deadline and fresh worker. Worker termination cannot enforce a hard memory cap. |
| §2 · Interactive debugging | Requires additional investigation | Recorded playback cannot replace breakpoints, pause, inspect and resume. Evaluate debugger support against Pyodide. |
| §2 · Terminal, system Git, pip, venv, arbitrary processes and OS paths | Browser-limited | Retain native tools and lessons. Validate browser Git and per-project package alternatives separately. Describe differences explicitly. |

## Projects, data, AI and distribution

| Requirement | Status | Evidence or acceptance test |
| --- | --- | --- |
| Explorer file and directory create, open, edit, rename, delete and nesting | Partially supported | [Browser Project](web-project-files.md) in Explorer uses the normal text editor. Provider tests cover subtree changes, duplicate rollback, open-editor guards and stale revisions. A separate view lists paths within a single project. |
| Python file access and editor synchronisation | Partially supported | [Run Project](web-project-python.md) sends a saved entry and selected inputs to a disposable worker. Test imports, binary results, cancellation and conflicts. No native path or automatic write-back. |
| Datasets and existing projects via selection or drop | Browser-limited | Multiple files, drag and drop, optional folder picker and ZIP. Directory entry APIs vary. Verify native folder drops, empty directories and file formats on more devices. Synthetic client-side CSV and spreadsheet processing exercised in Chromium. |
| Individual downloads, full ZIP backup and restore | Partially supported | Chromium downloaded an edited CSV and restored exact binary bytes and an empty directory to a new project. Test fresh profiles, additional engines and independent archive tools. |
| Preferences and workspace state | Partially supported | IndexedDB workbench storage exists. Check separation of users, origins, projects and browser profiles. |
| Autosave, progress, imports, generated outputs, refresh and reopen | Partially supported | Lesson autosave, stale-revision rejection, transaction abort and previous revision recovery tested. Project imports and CSV autosave tested. Generated binary and spreadsheet files tested. Full browser restart, private mode and eviction remain open. |
| Scientific packages, data import, cleaning and result exports | Partially supported | [Seven verified libraries](web-scientific-python.md) in the Chromium workbench. Check other engines, cold loads, large datasets and native differences. |
| Figures and image output | Partially supported | Matplotlib Agg, four bounded PNGs, canvas display and download. Interactive plots, descriptions and memory profiling remain open. |
| §§6, 11 · Tutor questions, examples, hints, feedback, exercises and trace explanations | Partially supported | Model service, question, step title and instructions, opt-in draft up to 4,000 characters. No verified web provider or automatic trace context. Test disclosure and denied requests. |
| §§6, 7, 11 · Structured lesson generation | Partially supported | Topic consent, timeout, bounded response, parser and review editor. Test missing models, network and rate errors, malformed and interrupted output. |
| §11 · Shared-key AI | Requires optional backend infrastructure | Only if approved. No shared secrets on the client. Edit, import, run and learn independently of this service. |
| §§9–11 · Isolation, resource controls, network and data privacy | Partially supported | See the [tested opaque frame, restrictions and residual risks](web-python-security.md). Production credentials, low-memory devices and other browsers need separate assessment. |
| Windows process launch dependencies | Requires additional investigation | [Both fixes merged](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration). Windows native and batch checks passed. Four alerts verified fixed. Desktop packaging and agent artefact identity remain unverified. |
| §2 · Windows, macOS, Linux, ChromeOS, tablets and phones | Requires additional investigation | Test Chrome and Edge, Firefox and real Safari. Include Chromebook, Android and iPadOS with touch, soft keyboard, hardware shortcuts, narrow views and memory pressure. Chromium on Linux is one data point. |
| Offline, PWA, cache updates and network recovery | Requires additional investigation | Manifest assets alone give no assurance. Test fresh and warm disconnected starts, interrupted package loads, mixed versions, cache eviction and rollback. |
| §§12–15 · Build, testing, branch protection and release | Partially supported | Targeted browser CI and CodeQL branch coverage. [Dependency priorities](web-dependencies.md), native smoke, public hosting and release checks remain open. |

## All five published lessons

All 13 steps use the version 1 schema. There are six text exercises and 35 illustrative frames. Expected values below are checks for future real execution. A successful import cannot establish that a Python programme ran.

| Lesson | Steps / exercises / frames | Status and remaining work |
| --- | --- | --- |
| [Python variables](python-variables.tmc.json) | 1 / 0 / 3 | Partially supported. Read assignment and inspect the example. Change the starting score and verify that only a new recording reflects that edit. Original prints 3. |
| [Variables and loop](variables-and-loop.tmc.json) | 2 / 1 / 9 | Partially supported. Predict 3, navigate to the running total and return. Verify real loop iterations, cumulative total 5 and draft recovery after reload. |
| [Functions and decisions](functions-and-decisions.tmc.json) | 2 / 2 / 7 | Partially supported. Check the function branch yielding “try again” and dictionary lookup yielding 8. Verify changed argument, stack, return and object previews. |
| [Types and while](types-and-while.tmc.json) | 3 / 2 / 16 | Partially supported. Check “tea True”, two unique values and countdown 2, 1, “Finished: 0”. Verify comparison, final false condition and cancellation of a deliberately non-terminating variant. |
| [First Python project](first-python-project.tmc.json) | 5 / 1 / 0 | Browser-limited. Step 1 requires a desktop folder and venv. Step 2 saves scores.py. Steps 3–4 import it from test_scores.py and check passing and failing tests. Step 5 uses real Git and .gitignore. Preserve it and offer a separately labelled browser route once storage, imports, test execution and checkpoint semantics are verified. |

## Scientific package validation

A separate disposable Linux Chromium 156 profile loaded Pyodide **314.0.8** (CPython **3.14.2**, wasm32 ABI 2026_0) from loopback in a module worker. This feasibility check used fixed synthetic inputs and no TMC state. No runtime dependencies were added to the product. These are passing samples in one engine. All package integrations remain **not yet implemented** in TMC.

| Component | Observed result | Further validation |
| --- | --- | --- |
| Standard library | A second module written with pathlib imported successfully and printed 5. Three bytes round-tripped. CSV and JSON parsed. A filtered sys.settrace callback saw call, line and return for the imported function. | Real projects, input, stderr, interrupts, exceptions, packages, multi-file traces, reload and persistence |
| NumPy 2.4.6 | Matrix product of row [1, 2] and vector [3, 4] yielded 11 | Larger arrays, precision, memory and shared references |
| pandas 3.0.2 | Parsed a CSV column containing 2, NA and 3. Sum after dropping missing values was 5. | Mixed types, large datasets, CSV export and XLSX engines |
| SciPy 1.18.0 | Solved the diagonal system with coefficients 2, 3 and right-hand side 4, 9 for [2, 3] | Statistics, engineering workloads and long native calls |
| Matplotlib 3.10.8 | Agg line plot saved with PNG signature. Saving emitted deprecation warnings for floating-point x and y coordinates. | Inspect rendered content, font coverage, multiple figures and cleanup. Recheck warnings on upgrade. |
| scikit-learn 1.8.0 | Linear regression through (1, 2) and (2, 4) predicted 6 at 3 within 1e-5 | Other estimators, deterministic seeds and lack of native process parallelism |
| OpenPyXL 3.1.5 with et-xmlfile 2.0.0 | Saved an XLSX workbook and read 42 back from A1 | External data, formulas, malicious ZIP/XML, export and memory bounds. No formula engine assumed. |
| SymPy 1.14.0 | Differentiated x² to 2x | Large expressions, display and interruption |

To repeat the experiment in a disposable environment, serve the pinned npm distribution's module, runtime JS, Wasm, standard library ZIP and lockfile together. Use a module worker and local index and package base URLs. Resolve transitive dependencies from pyodide-lock.json, verify each wheel's SHA-256 and load each package group with loadPackage. OpenPyXL was absent from this lockfile. Fetch its pure Python wheel and et-xmlfile from PyPI, check both release digests and unpack into the disposable import path before testing. Direct unpacking tested compatibility only. A product installer would need a reviewed manifest, provenance, licence and extraction checks.

The five core files totalled 13,530,536 bytes. The 21 wheel files together totalled 41,008,108 bytes. These are file sizes, not measured transfer or memory costs. Load only the packages required for the requested run. Track cold and warm times, peak memory, interrupted downloads, cache invalidation and quota failures separately. The local worker reported ready after about 15 seconds during a concurrent build. Do not use that observation as a user performance target. Native desktop wheels, subprocesses, operating-system packages and arbitrary network access cannot be assumed available.

### Input, errors and interruption

A second disposable Chromium test served a loopback page with COOP `same-origin` and COEP `require-corp`. The page verified cross-origin isolation. A module worker set Pyodide's stdin callback, requested a line and waited on a small SharedArrayBuffer. The page supplied “café” asynchronously and woke the worker. The first attempt passed a shared view directly to TextDecoder and raised an I/O error. Copying the bounded bytes into a non-shared array before decoding fixed it.

The final run used standard Python `input()` inside a class constructor, printed the supplied text, captured a separate stderr diagnostic and saw `ZeroDivisionError` with the failing function in a traceback. An early test string contained literal backslash-n sequences and produced a syntax error. Correct newlines exercised the intended traceback. After the programme entered a deliberate infinite loop, a page timer requested worker termination. A new worker returned 5 and had no prior class binding.

These checks used scripted input, one trusted origin and synthetic examples. They do not verify an interactive prompt, arbitrary-code containment, cooperative KeyboardInterrupt, time-to-stop guarantees, hard memory limits or support in a non-isolated page. Test a separate execution origin and blocked access to app storage before adopting this design.

### Repeatable calculation checks

Run the following in the temporary worker after loading the packages above. Only use trusted, fixed fixtures in this experiment. The workbook and plot stay in its ephemeral filesystem.

```python
from io import StringIO
from pathlib import Path
import numpy as np
import pandas as pd
from scipy.linalg import solve
from sklearn.linear_model import LinearRegression
import sympy as sp
import matplotlib
import openpyxl

assert (np.array([[1, 2]]) @ np.array([3, 4])).item() == 11
assert pd.read_csv(StringIO("score\\n2\\nNA\\n3")).score.dropna().sum() == 5
assert np.allclose(solve([[2, 0], [0, 3]], [4, 9]), [2, 3])
model = LinearRegression().fit([[1], [2]], [2, 4])
assert abs(model.predict([[3]])[0] - 6) < 1e-5
x = sp.Symbol("x")
assert sp.diff(x**2, x) == 2*x

matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.plot([2, 3])
plt.savefig("test.png")
plt.close()
assert Path("test.png").read_bytes().startswith(b"\\x89PNG")

book = openpyxl.Workbook()
book.active["A1"] = 42
book.save("book.xlsx")
assert openpyxl.load_workbook("book.xlsx").active["A1"].value == 42
```
