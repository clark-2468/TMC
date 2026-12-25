# Browser compatibility and lesson audit

[Migration plan](web-migration.md) · [Build evidence and reproduction](web-build.md) · [Original requirements](../TMC_REQUIREMENTS.md)

The baseline is the TMC web product at `05d7e24`. [Phase 2](web-python-security.md) adds an opt-in host integration on the web-migration foundation. Unconfigured hosts retain local project tools with Python execution disabled. **Fully supported** applies only to the named, tested operation in the baseline browser. **Partially supported** means a component exists with gaps. **Not yet implemented** means no integrated web path was found. **Browser-limited** indicates a platform restriction or dependence on optional APIs. **Requires additional investigation** marks unverified behaviour. **Requires optional backend infrastructure** applies to a particular optional service. Desktop evidence and standalone experiments do not confer web product support.

## Integration evidence on 16 December 2026

Phase 2 validation covered the merged workbench at `04ef21bbd96` in Linux Chromium 156. It exercised an explicitly run snapshot on an opted-in host and all five packaged lesson scenarios on an unconfigured host. [Phase 2 integration review](web-migration.md#phase-2-integration-review)

## Phase 3 integration

[Verified at e8400400f384](web-phase-3-validation.md#merged-branch-verification) on 17 December 2026. The final tree matches the tested #28 head. The integrated evidence covers Linux Chromium, synthetic browser-local projects and an explicitly configured execution site. A fresh browser context tested portable recovery. A browser process restart and storage eviction remain distinct tests.

## Phase 4 integration

The four manual merges ended at `cea806ab17cc48b9346258b68a786db40cf27b17`. Linux Chromium 156 verified live recording, playback and selected-project scientific runs on the configured host. The unconfigured package retained all five lessons, saved draft recovery and portable ZIP restore, with execution and recording unavailable. Coverage also includes a 740×820 viewport, keyboard seeking and reduced motion. Firefox, WebKit, real mobile devices, assistive technology and fresh desktop packaging require separate validation. [Approved assessment](web-phase-4-readiness.md) · [Phase 4 merged validation](web-phase-4-validation.md#merged-branch-verification)

## Phase 5 integration

The owner integrated the provider-free baseline and opt-in local mocks through #38 at `9d7b95b83468f2008048c4fc496991fb246f50f7`. The verified configuration is Linux Chromium 156.0.8078.79 with local staged assets. All five lessons, seven scientific libraries, project and ZIP recovery, recording and the existing execution boundary remain covered. [Phase 5 closeout](web-phase-5-validation.md#merged-branch-verification)

## Phase 6 local candidate

| Environment | Evidence | Remaining validation |
| --- | --- | --- |
| Linux Chromium 156.0.8078.79 over loopback HTTPS | Five lessons, isolated Python, seven scientific libraries, project persistence, ZIP recovery, opt-in mock workflows and paired rollback | Final merged package and approved provider behaviour |
| Chromium Pixel 7 emulation | Visible lesson navigation, focus, keyboard and touch activation, simulated slow link and recovery after an injected IndexedDB quota error | Physical device layout, native browser quotas and eviction, low-memory workloads and assistive technology |
| Firefox and WebKit | Browser package downloads blocked by the workspace network policy | Browser startup, project compatibility and runtime capability checks |
| Native Windows and macOS | Shared desktop source and build inputs are unchanged in the Phase 6 reviews | Fresh native build and smoke checks |

[Phase 6 evidence](web-phase-6-validation.md)

## Initial Phase 7 web release

The owner approved a Chromium-only initial release on 25 December 2026. Qualify desktop Google Chrome and Microsoft Edge independently on the exact packaged candidate and record the tested browser versions and operating system before declaring support. Playwright Chromium evidence covers that tested build and configuration. It does not establish support for other Chromium distributions, platforms, mobile devices or browser versions.

Firefox, Safari and other WebKit configurations are outside the initial execution support scope. Keep project import and ZIP recovery available and show the browser compatibility message before Python asset loading or sandbox startup. Recovery and fail-closed checks on Playwright Firefox and WebKit do not confer execution support, and Playwright WebKit does not establish Safari coverage. Full support for both engines is deferred.

The previous WebKit 26.5 configuration exposed Trusted Types, isolation and WebAssembly suspension but failed between opaque frame worker creation and the first successful message-port reply. The minimal worker and pinned Pyodide both reproduced the empty asynchronous error without request interception. Chromium controls passed. The browser-internal cause remains undetermined. Keep the [diagnostic run](https://github.com/clark-2468/TMC/actions/runs/51812366326), [packaged result](https://github.com/clark-2468/TMC/actions/runs/51812366298) and standalone probe as historical evidence. The probe is manual only. The release tests require unsupported-browser messaging, zero Python asset or runner requests, and ZIP recovery on the tested fallback configurations. Configured Chromium keeps the integrity, isolation, cancellation, deadline and scientific requirements.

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
| §5 · Author examples versus recorded playback | Partially supported | Authored example frames retain their original source. Memory-only recordings have their own source, streams, seek, forward/back, speed, reduced motion and live-follow controls. |
| §§5, 9 · Real browser recording, execution line, variables and changes | Partially supported | Verified on opted-in Linux Chromium. Pre-line observations, bounded values, stable captured source and stale indication. Unconfigured hosts retain example playback. |
| §5 · Calls, stack, globals, locals, conditionals, loops, returns, yields, exceptions and aliases | Partially supported | The merged harness matches 46 native CPython 3.14.2 observations. Stack, scopes and aliases are bounded. Generator resumes start a new segment. Aliases are scoped to one observation. |
| §5 · Multi-file and scientific recordings | Partially supported | The packaged Chromium test verified selected-source stack and highlighting, nested and circular imports, all seven supported scientific libraries and validated PNG export. Native and vectorised code appear at learner call boundaries. Scientific values use opaque previews, and unobserved code has explicit gaps. |
| §§2, 9 · Run snippet, full file, multi-file module and unit tests | Partially supported | Opted-in hosts run one Python draft or active Python text model snapshot. Run Project imported a selected local module, parsed CSV and passed a unittest assertion. Selected snippets, test discovery and full unittest exit handling remain open. |
| §§2, 3, 9 · Output, errors, traceback and interactive input | Partially supported | In-memory output editor, bounded streams, JSPI input and Python errors. Chromium regression coverage includes learner variables called `sys`, `ask` and `run_sync`. No source links or non-isolated fallback. |
| §9 · Runtime progress, interrupt, stop, restart and memory limits | Partially supported | Progress, retry, Stop, deadline and fresh worker. Worker termination cannot enforce a hard memory cap. |
| §2 · Interactive debugging | Requires additional investigation | Recorded playback cannot replace breakpoints, pause, inspect and resume. Evaluate debugger support against Pyodide. |
| §2 · Terminal, system Git, pip, venv, arbitrary processes and OS paths | Browser-limited | Retain native tools and lessons. Validate browser Git and per-project package alternatives separately. Describe differences explicitly. |

## Projects, data, AI and distribution

| Requirement | Status | Evidence or acceptance test |
| --- | --- | --- |
| Explorer file and directory create, open, edit, rename, delete and nesting | Partially supported | [Browser Project](web-project-files.md) in Explorer uses the normal text editor. Provider tests cover subtree changes, duplicate rollback, open-editor guards and stale revisions. A separate view lists paths within a single project. |
| Python file access and editor synchronisation | Partially supported | [Run Project](web-project-python.md) sends a saved entry and selected inputs to a disposable worker. Imports, reviewed binary write-back, cancellation, assertion rollback and stale-revision rejection passed. No native path or automatic write-back. |
| Datasets and existing projects via selection or drop | Browser-limited | Multiple files, drag and drop, optional folder picker and ZIP. Directory entry APIs vary. Verify native folder drops, empty directories and file formats on more devices. Synthetic client-side CSV and spreadsheet processing exercised in Chromium. |
| Individual downloads, full ZIP backup and restore | Partially supported | Chromium downloaded an edited CSV and restored exact binary bytes and an empty directory to a new project. A fresh Chromium context restored an exported backup. Test additional engines, private browsing and independent archive tools. |
| Preferences and workspace state | Partially supported | IndexedDB workbench storage exists. Check separation of users, origins, projects and browser profiles. |
| Autosave, progress, imports, generated outputs, refresh and reopen | Partially supported | Lesson autosave, stale-revision rejection, transaction abort and previous revision recovery tested. Project imports and CSV autosave tested. Generated binary and spreadsheet files tested. Full browser restart, private mode and eviction remain open. |
| Scientific packages, data import, cleaning and result exports | Partially supported | [Seven verified libraries](web-scientific-python.md) in the Chromium workbench. CSV cleaning, XLSX write and reopen, JSON, numerical and symbolic work and a regression prediction passed. Test other engines, large datasets and native differences. |
| Figures and image output | Partially supported | Matplotlib Agg displayed two figures with four chart types and downloaded a PNG. Limit of four figures per run, 1 MiB and 1,600 × 1,200 per PNG. Interactive plots, accessible alternatives and decoder stress tests remain open. |
| §§6, 11 · Tutor questions, examples, hints, feedback, exercises and trace explanations | Partially supported | The local mock requires trusted host opt-in and per-request consent. Verified exact preview, opt-in draft selection, denial, cancellation and stale replies. Live provider and trace explanations remain open. [Tutor evidence](web-phase-5-validation.md#phase-5b-mock-tutor-boundary) |
| §§6, 7, 11 · Structured lesson generation | Partially supported | The local mock returns a validated v1 JSON draft for manual review. Topic consent, disabled capability, malformed replies and rejected output passed. Live model reliability and evaluation remain open. [Generator evidence](web-phase-5-validation.md#phase-5c-mock-lesson-generation) |
| §11 · Shared-key AI | Requires optional backend infrastructure | Only if approved. No shared secrets on the client. Edit, import, run and learn independently of this service. |
| §§9–11 · Isolation, resource controls, network and data privacy | Partially supported | See the [tested opaque frame, restrictions and residual risks](web-python-security.md). Production credentials, low-memory devices and other browsers need separate assessment. |
| Windows process launch dependencies | Requires additional investigation | [Both fixes merged](security-remediation/2026-12-15-cross-spawn.md#verification-after-integration). Windows native and batch checks passed. Four alerts verified fixed. Desktop packaging and agent artefact identity remain unverified. |
| §2 · Windows, macOS, Linux, ChromeOS, tablets and phones | Requires additional investigation | Test Chrome and Edge, Firefox and real Safari. Include Chromebook, Android and iPadOS with touch, soft keyboard, hardware shortcuts, narrow views and memory pressure. Chromium on Linux is one data point. |
| Offline, PWA, cache updates and network recovery | Requires additional investigation | Phase 5 assessed static cache feasibility. Disconnected starts, interrupted asset loads, mixed versions, eviction and rollback require separately approved implementation and tests. [Cache feasibility](web-phase-5-validation.md#phase-5e-static-cache-feasibility) |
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

**Integrated result.** The [final wheel inventory](web-scientific-python.md#inventory) supersedes the original package sizes below. It pins Pillow 13.0.0, totals 41,027,878 wheel bytes and passed the [workbench exercise](web-phase-3-validation.md#scope-of-the-result). Ordinary Run Project fetched no scientific wheels. Selecting all seven libraries exercised all 21.

### Earlier feasibility evidence

A separate disposable Linux Chromium 156 profile loaded Pyodide **314.0.8** (CPython **3.14.2**, wasm32 ABI 2026_0) from loopback in a module worker. The feasibility results below describe fixed synthetic inputs run independently of the workbench, before Phase 3 integrated the packages.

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

For current reproduction, follow the [verified scientific staging procedure](web-build.md#phase-3d-scientific-assets) and the project test in the workbench. The feasibility experiment originally used a module worker, an older lock and two unpacked pure Python wheels. Its direct package access is outside the approved execution architecture.

The five core files totalled 13,530,536 bytes. The earlier wheel set totalled 41,008,108 bytes and has been superseded. Never distribute the superseded Pillow wheel. These are file sizes, not measured transfer or memory costs. Load only the packages required for the requested run. Track cold and warm times, peak memory, interrupted downloads, cache invalidation and quota failures separately. The local worker reported ready after about 15 seconds during a concurrent build. Do not use that observation as a user performance target. Native desktop wheels, subprocesses, operating-system packages and arbitrary network access cannot be assumed available.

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

## Phase 6 integrated candidate

| Environment | Evidence | Release scope |
| --- | --- | --- |
| Linux Chromium on loopback HTTPS | Default lessons, project persistence and ZIP recovery, configured browser Python and recording, and consent-controlled mock AI. | Reproducible development evidence for the exact integrated tree. Confirm the intended hosting configuration before release. |
| Chromium Pixel 7 emulation | Keyboard, touch, focus and recovery after an injected IndexedDB quota error under shaped network conditions. | Mobile fixture evidence. Physical devices, native storage pressure and real mobile performance require separate coverage. |
| Firefox and WebKit | The Phase 6 workspace could not obtain the alternate engines through its permitted download routes. | Verify both engines before including them in the support matrix. |
| Screen readers, Windows and macOS desktop, and low-memory devices | Support for these environments remains unverified. | Establish separate accessibility, device and desktop release evidence. |

See the [merged branch verification](web-phase-6-validation.md#merged-branch-verification) and [Phase 7 readiness assessment](web-phase-7-readiness.md).
