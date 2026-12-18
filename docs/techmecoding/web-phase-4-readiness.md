# Phase 4 readiness · Learning Mode and Python execution

17 December 2026 · [Integrated baseline](web-phase-3-validation.md#merged-branch-verification) · [Compatibility](web-compatibility.md) · [Requirements](../TMC_REQUIREMENTS.md) · [Security](web-python-security.md)

**Recommendation.** Approve a small, opt-in single-file recording experiment first. The existing workbench and isolated Python runtime are suitable for testing the design. Live tracing, multi-file playback and scientific inspection still need implementation and evidence. No Phase 4 code, trace protocol, dependency, deployment or expanded permission is included here.

## What the learner should see

A learner predicts the result of a short exercise, edits a draft and explicitly chooses **Record execution**. The view shows which source was run, the event number, the next line, current scope, visible changes, call stack and output so far. Stop remains available while Python runs. After capture the learner can replay, move in either direction and inspect the saved source without running it again.

For a three-line example, the difference between the next line and the previous assignment matters.

| Source line about to execute | Observed state before that line | What a caption can safely say |
| --- | --- | --- |
| 1 · `score = 1` | No observed `score` binding | Python is about to assign the starting value. |
| 2 · `score = score + 2` | `score` is 1 | The earlier assignment gave `score` its current value. |
| 3 · `print(score)` | `score` is 3 | The update has taken effect. Wait for the output event before displaying 3 as printed. |

This table is illustrative. Never present an author animation, predicted value or inferred expression result as an observed event. A line event is generally **before** that line executes. Consecutive events can point to the same line. Decorators, comprehensions, multiple statements per line and calls can produce more or fewer stops than visual statements. A line callback alone cannot tell the learner every operand or intermediate Boolean result.

## Reuse and gaps

| Existing surface | Reuse | Gap to close |
| --- | --- | --- |
| [Lesson editor](../../src/vs/workbench/contrib/techMeCoding/browser/lessonEditor.ts) and [trace view](../../src/vs/workbench/contrib/techMeCoding/browser/lessonTrace.ts) | Drafts, exercise feedback, captioned examples, source highlighting, seek and playback controls | The renderer compares adjacent previews using stack depth and function name. Two calls can have the same depth and name. Give each invocation a distinct identity and keep author frames separate. |
| [Desktop helper](../../src/vs/workbench/contrib/techMeCoding/browser/pythonTrace.ts) and [reader](../../src/vs/workbench/contrib/techMeCoding/browser/recordedPythonTrace.ts) | Bounded single-script reference behaviour, event vocabulary, stack and alias labels | The desktop path uses a local process, files and terminal output. Keep it intact. Validate a separate web transport and compare small fixtures against matching CPython. |
| [Browser service](../../src/vs/workbench/contrib/techMeCoding/browser/pythonExecution.ts), [message validator](../../src/vs/workbench/contrib/techMeCoding/browser/pythonProtocol.ts) and [sandbox](../../src/vs/workbench/contrib/techMeCoding/browser/pythonSandbox.ts) | Explicit Run, JSPI input, bounded output, deadline, Stop, isolated worker and selected project files | The current message allowlist has no trace event. A standalone callback experiment observed call, line and return in an imported function. It did not exercise real web recording. |

## Capture and highlighting

1. **Bind the source.** Capture an immutable copy on explicit user action. Associate a run-scoped source ID with the precise text, digest, model version and line map on the trusted side. Keep project IDs and source URIs out of worker messages. Preserve newline and Unicode mapping. After edits, label the recording stale and show the captured text in a read-only view. Never silently highlight changed text.
2. **Evaluate a bounded recorder.** Compare `sys.settrace` on pinned Pyodide 314.0.8 and CPython 3.14.2 with the existing desktop semantics. Test calls, pre-line state, repeated lines, exception propagation, handlers, finally blocks, normal returns, generator suspension and resumption. Verify version-specific opcode behaviour before distinguishing yield from return. If ambiguous, label the event conservatively. Treat asynchronous tasks, threads and dynamically generated code as unsupported initially.
3. **Validate and stream.** Propose a separately versioned trace message on the existing private port, enabled only for trace runs. Preserve the normal stream and project result contracts. Require exact fields, current run, sequence, event ordinal, known source, valid one-based line, invocation and parent IDs, event kind, bounded scope summaries, output position and explicit omission flags. Validate batch ordering and terminal state before presentation. Only accept events for an active recording. Reject extra ports, late or duplicate batches and unknown sources. Do not parse stdout as a control channel.
4. **Show only observed progress.** Highlight the current source and line with text as well as colour. A live view can follow the latest validated batch, with a visible lag or pause indicator. Flush pending events before input or terminal state. A UI pause stops following the view. Python and its deadline keep running. A true pause with inspect-and-resume would require a separate debugger design.

## Variables, scope and identity

- **Scope.** Group locals by invocation and globals by module. At module level, avoid displaying the same namespace twice. Distinguish parameters, shadowed globals and deleted bindings. Label free or nonlocal names only where the runtime supplies enough evidence. Never search unrelated modules or inspect the entire interpreter.
- **Changes.** Compare with the most recent complete observation of the same scope, including after a child call returns. Display new, changed, removed, unchanged or unknown. Omission because of a cap is not deletion. An equal truncated preview cannot establish equality. Show a visible change in content without asserting mutation or rebinding unless identity evidence supports it.
- **Call stack.** Assign monotonically increasing invocation IDs per run. Show the current frame first with source and call site. Keep recursive calls separate. Preserve a suspended generator's continuity only when demonstrable. Distinguish a raised exception from an uncaught failure. Collapse omitted frames explicitly. A frame selector may inspect only captured values.
- **Aliases.** Within each observation label shared references consistently across the selected scopes. In a fixture with `b = a` and `c = list(a)`, show that only a and b reference the same list. After appending through b, both aliases should show the updated preview. Avoid exposing memory addresses. The desktop helper resets reference labels per event. Raw Python IDs can be reused, and retaining arbitrary objects extends lifetimes. Defer stable identity across events until a bounded design proves correctness and memory safety.
- **Previews.** Limit exact built-in scalar and container previews by depth, item count and encoded size. Detect cycles, bound large integer conversion and distinguish unavailable from empty. Use an opaque placeholder for custom objects. Do not call learner-defined representation, equality, property, iterator or serialisation hooks for inspection.

## Forward and backward playback

Use an immutable, bounded event history in the trusted UI. Store output once and give each event a validated position in the ordered output stream. Keep stdout and stderr distinguishable. Use the last complete state when a capture ends early. Seek, replay, step back and step forward must produce the same state as a linear pass. Seeking never reruns a programme, resubmits input, repeats a download, changes a project revision or reverses file effects. A new recording starts a new worker.

Propose a read-only recording mode for the first release of tracing. Allow temporary virtual writes so examples still work, discard them at termination and explain this before recording. Use ordinary **Run Project** with reviewed changes for persistent results. Reject a write-back proposal in a read-only trace session. Keep trace state out of draft autosave, lesson JSON and project archives.

## Multi-file projects

Start only after single-file semantics are verified. Use the existing entry and explicitly selected inputs. Keep data files readable by the programme without making them trace sources. The host should assign opaque source IDs only to approved Python sources and retain the path and revision mapping locally. Resolve events against captured code objects and authorised source mappings. A worker-supplied filename, including one forged with `compile`, cannot grant access to a file or editor. Never read an additional path on demand.

Test imports across nested packages, identical basenames, circular imports, exceptions through multiple modules and a second tab changing a file. Use a snapshot tab for stale or closed sources. Indicate a gap when execution leaves the chosen sources. Include a malicious fixture naming a different project and one claiming an impossible line. Require no extra file read, navigation or data disclosure.

## Scientific computing and data processing

Trace learner-authored Python at library call boundaries. Native kernels, compiled code, library internals and operations inside a vectorised calculation have no trustworthy Python line-by-line explanation. Mark long calls as in progress and update only when a later event is observed. Keep the existing package selector, hashes and network rules. Never import a package just to display a value.

| Synthetic task | Useful observation if safely available | Limits and acceptance test |
| --- | --- | --- |
| CSV, JSON, text, OpenPyXL and Pandas | User line, operation, resulting table dimensions or count | No automatic cell dump, workbook traversal, formulas or raw rows. Test missing values, invalid data and a small workbook round trip. |
| NumPy and SciPy | Shape, dimensionality and dtype of a recognised array, numerical result at the next user line | No full array copy, scan, implicit conversion or hidden reductions. Test views and copies. Shared storage is different from object identity. |
| SymPy and scikit-learn | Opaque type, small approved scalar result and return to learner code | No expression expansion, estimator serialisation or model persistence. Test symbolic differentiation and deterministic regression. |
| Matplotlib | Link an observed figure result to the run and, only if known, the responsible event | Reuse bounded, validated PNGs. Ordinary completion can emit figures after the last line. Do not fabricate a line association or duplicate pixels per frame. |

Default to opaque previews. Any specialised adapter needs separate hostile-subclass, lazy-evaluation, privacy and allocation tests. Do not call arbitrary attributes or methods to obtain metadata. An interactive plot backend, arbitrary rich HTML and active SVG remain outside scope.

## Memory and performance

The [Phase 3 measurements](web-phase-3-validation.md#measurements) are baselines for untraced runs. No tracing performance has been established. The local scientific workflow reached running in 30.268 s including pickers. The sampled browser process tree peaked at about 1.28 GiB PSS. That figure includes the workbench and browser, and cannot establish a Python heap ceiling. Do not add a full project copy or large data values per event.

**Proposed experimental ceilings, pending approval**

| Resource | Starting point | On reaching the limit |
| --- | --- | --- |
| Captured Python text | 20,000 Python characters total across trace sources, also bounded by 40,000 UTF-16 units | Explain the limit before execution. Offer a smaller selection or ordinary Run. |
| Event history | 200 events, eight visible stack entries, 12 bindings per event across displayed scopes | Flag omitted frames and bindings. Stop recording visibly at the event limit. Never silently drop the beginning. |
| Preview and transport | Start with 100 characters per preview, at most three items and two levels. Propose 16 events or 16 KiB per batch, whichever comes first, and 512 KiB encoded trace data per run. | Enforce byte limits before sending and at receipt. Use bounded in-flight batches. Stop collection on overload. Reject malformed streams and terminate the session. |
| Existing execution | Retain the 60-second run deadline including prompts, separate preparation timeout, 64 KiB output and existing message, file and PNG limits. | Never extend runtime, relax isolation or turn output into trace capacity. Stop always terminates the worker. |

Measure equal synthetic inputs with tracing off and on, using the same package selections and separate cold and warm profiles. Report sample count, median and upper-tail times for startup, time to first event, capture, seek, Stop and recovery. Track encoded bytes, peak queue, long UI tasks, browser PSS, available heap metrics and retained memory after repeated resets. Include a tight loop, recursion, repeated mutation, a near-limit project, large arrays, workbook processing and a slow device. Confirm that untraced runs load no trace-only assets or hooks. Check both web bundles against the provisional 25 MiB ceiling.

Begin with bounded complete observations and a virtualised timeline. Coalesce repaints while retaining ordered events. If profiling shows a need for compression, compare periodic checkpoints plus deltas with complete observations. Prove random seeks reconstruct the same state before adopting the more complex representation. Saturation may stop capture while execution finishes under existing limits. Invalid protocol data must fail closed. If memory or responsiveness is unacceptable, reduce scope before changing limits.

## Security and privacy

Retain the [existing execution boundary](web-python-security.md#integrated-scope-through-phase-3). Use the credential-free execution site, opaque frame, disposable worker, CSP, COOP/COEP, Trusted Types, JSPI, verified assets, denied worker network and storage and an external watchdog. Unsupported hosts must keep execution and recording disabled. Do not add a server, network proxy, shared credential, new browser permission or native handle.

Assume the programme can tamper with its own trace, disable instrumentation and forge valid-looking data. Treat a recording as an educational aid. Never use it for grading, security decisions, project access or automatic actions. Render all labels and previews as inert text. Fuzz negative lengths, invalid indices, cross-run events, forged source IDs, cycles, floods, replay after cancellation and interleaving with input and terminal messages. Structured cloning precedes receipt checks. A bounded protocol reduces exposure but cannot guarantee availability.

A learner's variables may contain typed input, credentials or dataset values. Explain the capture scope before recording. Avoid collecting raw prompt responses or source outside the selection. Values can still contain the same information. Keep recordings in memory only, clear references on reset, project switch or close, and exclude them from logs, telemetry, ZIPs, automatic tutoring context and persistent storage. No AI service is required. Any future sharing, export or persistence needs explicit review and separate consent.

## Learning Mode and educational parity

Preserve all five v1 lessons, 13 steps, six exercises and 35 author frames. Keep **Example** tied to the author's original source and **Recorded run** tied to the learner's snapshot. Allow predictions before revealing results. Explain event timing with captions, indicate the active scope in text and avoid colour-only differences. Preserve draft, feedback, focus, saved step and progress across view changes. Provide keyboard controls, labelled seek, reduced motion, a text alternative, adjustable speed and narrow-screen layouts. Avoid announcing every high-frequency live update to screen readers.

| Lesson | Proposed parity check |
| --- | --- |
| Python variables | Change the initial score and confirm only the new recording changes. Show assignment before and after using consecutive observations. |
| Variables and loop | Predict, step through repeated lines, seek backwards, verify the running total and restore the draft. |
| Functions and decisions | Change the argument, check the resulting branch, parameter binding, dictionary lookup, stack and return to the caller. |
| Types and while | Inspect types and the final loop condition. Stop a deliberately non-terminating variant and run a clean draft. |
| First Python project | Provide a labelled browser alternative using saved modules, selected files, passing and failing assertions, ZIP backup and restore. Preserve the separate desktop route for a real virtual environment, terminal and Git. |

### Suggested review sequence

1. **Feasibility and threat model.** After approval only, compare a small single-script corpus on desktop CPython and isolated Pyodide. Include an exception caught by the caller, generator suspension, aliasing, Unicode and blocked input. Record divergences in timing, instrumentation effects, source mapping and overhead. Stop if isolation would need to weaken.
2. **Recording and playback.** Prove strict message validation, deterministic seeking, scope and invocation identity, stale-source handling, cancellation, bounded memory and accessible controls before offering general project tracing.
3. **Project and science trials.** Add explicit multi-file selection and safe metadata only after the preceding gate. Repeat the project, scientific and adversarial regressions using synthetic fixtures. Confirm no accidental persistent writes.
4. **Parity review.** Run all lesson scenarios in the source and packaged workbench. Compare normal and trace modes. Recheck disabled hosts, existing desktop behaviour, relevant browser engines and accessibility. Require CI, CodeQL and manual review of each change. Keep unsupported combinations disabled or clearly labelled.

## Decisions for the owner

| Decision | Recommended scope | Deferred unless separately approved |
| --- | --- | --- |
| Start Phase 4 | Authorise the single-file feasibility and threat-model stage only. Require a report before product integration. | Automatic adoption or broader browser support. |
| Execution semantics | Explicit, ephemeral recordings with temporary writes discarded. Live follow and backward or forward playback operate on observed events. | True debugger suspension, state rewinding, evaluation and persistent write-back during recording. |
| Transport and limits | A separately versioned, bounded trace message on the existing private channel with the proposed experimental ceilings. | General object transport, higher execution budgets or new authority. |
| Scope and identity | Per-invocation locals, per-module globals and per-observation aliases. | Stable cross-event identity and retention of arbitrary live objects. |
| Projects and science | Later gated trials for selected user modules and metadata-only previews. | Tracing third-party internals, raw data previews, recording persistence, export or AI transmission. |

The owner must explicitly approve Phase 4 before any prototype or implementation. Distribution, main integration, paid infrastructure, public deployment and changes to the isolation model remain independent decisions.
