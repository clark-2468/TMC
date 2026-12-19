# Phase 4 · Learning Mode and Python execution tracing

[Migration roadmap](web-migration.md) · [Approved architecture](web-phase-4-readiness.md) · [Phase 3 verification](web-phase-3-validation.md)

## Baseline and approvals

The owner approved Phase 4A–E with separate approval for material architecture changes and Phase 5. GitHub confirmed the manual #29 squash at `386388498c0afe976adb592160c39bb111cedfce`, with tree `33473f13e0dbde17bb4a79b451e171a36fa7e405` matching its reviewed head `38065be8d55c96364fd277fdb1af95b119b3fa9a`. Its sole parent is the verified Phase 3 commit `e8400400f3849e1ae08b395572d6aff6aca84914`. The 12 Markdown changes preserve the executable tree and dependencies. The existing Phase 3 implementation, isolation, asset and cross-spawn evidence applies to the starting point. [PR #29](https://github.com/clark-2468/TMC/pull/29)

## Phase 4A · Single-file feasibility

The loopback harness requests a recording of a fixed synthetic file. It uses the existing credential-free origin, opaque frame, private port and worker bootstrap. The production runner still accepts the Phase 3 execution requests only. The optional trace receiver checks the current run, sequence, phase, message shape, size and event count before delivering any event. The parent owns the deadline and termination.

### Semantics

- A line event describes the values observed before that line. The fixture checks assignment and deletion, shared aliases, recursive invocations, local parameters, a shadowed global, exception propagation and handling, yields, returns and a Unicode comment.
- The first Pyodide comparison exposed the interactive last-expression wrapper in the trace. Compiling the snapshot as a script with `compile(..., "exec", dont_inherit=True)` and using a fresh `__main__` removes that wrapper. Pyodide's JSPI path still handles input. The recording experiment uses standard script syntax. Ordinary Run retains its existing evaluator.
- CPython 3.14.2 distinguishes normal returns and yields by the current opcode in the tested cases. Exception unwinds carry no return value. A resumed generator gets a new invocation segment. The prototype keeps IDs only while frames are active and labels aliases within each observation.
- Exact built-in previews use bounded recursion, visits and output. Opaque values and truncated previews carry an incompleteness flag. The observer obtains exception names with the built-in type descriptor. The fixtures exercise custom representation, equality, iteration and property hooks, including a metaclass property. No frame object, Python object or address crosses the port.
- In-script tracing can be altered by the same programme. A well-formed observation remains untrusted. The host accepts only valid source IDs and line ranges from its own snapshot map. The renderer must treat values as plain text and avoid using any event as authority.

### Protocol and resource bounds

Version 3 trace messages use the existing private port and run sequence. Each batch is an encoded array containing the first event ordinal and one to 16 observations. Each observation carries its kind, stack, local and global bindings, omission flags and optional detail. The parent tags batches with the ordered output position it has received. A separate status records completion, an exhausted trace budget or interrupted capture. Flushes preserve ordering before output, input and finish. Exhausting the recording budget ends capture immediately. The external execution deadline still applies to the worker.

Admission caps are 20,000 Python characters and 40,000 UTF-16 units, 200 events, eight stack entries, 12 bindings and 100 characters per preview. Batches are capped at 16 KiB and 512 KiB combined. The separate 64 KiB output budget and existing deadline remain in place. The controls bound producer and receiver work for accepted data. Structured cloning and Wasm execution still have browser-level memory and availability risks.

### Reproduction

The Phase 4A corpus produced 46 observations with identical scopes, values, invocation IDs and ordering in Chromium's Pyodide and native CPython 3.14.2. The existing desktop helper agreed on event kinds and source lines, with its return event covering yield and unwind cases. The object fixtures passed without invoking learner hooks. Interactive input, Stop while prompting, 200-event truncation during a loop, a 300 ms synthetic watchdog and a fresh run passed. The existing isolation suite and strict harness type check passed.

On the final loopback run, the fresh ordinary run took 4,068 ms to prepare and 4,081 ms overall. The next recording took 3,133 ms to prepare, delivered its first event at 3,183 ms and finished in 3,197 ms. It transferred five batches and held 14,119 bytes in the harness's JSON representation. Subtracting preparation gives 13 ms and 64 ms respectively for these two runs. They are individual observations with different cache conditions. The watchdog acknowledged termination in 2 ms and the parent timer advanced 31 times during the 300 ms loop. Sampled aggregate Chromium PSS peaked at 589,312 KiB across the suite. Matching memory deltas and stable timing distributions require a separate performance run.

After the frozen Phase 3 setup, use the repository's pinned Node and pnpm versions. Set `TMC_PYODIDE` to the verified core files, or let the harness fetch and verify the official archive. Set `TMC_CHROMIUM` for a compatible installed Chromium, or use the Playwright Chromium installed by the workflow. Set `TMC_CPYTHON` to an absolute path to native CPython 3.14.2 for the exact comparison and existing desktop helper test.

```sh
node scripts/tmc-python/test.mts
node scripts/tmc-python/trace.test.mts
```

Chromium runs in disposable loopback contexts, with synthetic inputs and verified assets. The native test executes only the fixed fixture. The desktop helper's existing trace-file behaviour is exercised with a temporary synthetic file. The browser experiment keeps observations in memory and reports only metrics and assertion results.

## Phase 4B · Recording and playback

In a lesson on an approved execution host, make a prediction, then choose **Record Execution**. The command captures the current draft and starts the existing isolated Python session. It shows a source excerpt with the observed line, the full captured source, local and global values, call identities, shared objects and separate standard output and error. The selected event determines the historical output position. Following the live run shows the streams as they arrive. Use the slider or previous and next buttons for individual observations. Set the playback speed before playing a completed run. The reduced-motion setting disables timed playback while keeping manual controls available.

The recording survives edits to the draft as a labelled stale snapshot. It clears on Reset, lesson navigation or close. It lives in the view and its scoped execution callbacks. The lesson model, exercise feedback, autosave and author frames keep their existing data formats. The output from a recording stays in this view. Ordinary Run still uses the regular Python output editor. Stop terminates the worker, and Pause live follow controls only the displayed event.

Experimental recording compiles the script as CPython does and treats missing frames and limited previews as unknown. It shows changes only for the same invocation or module scope. It derives new and removed bindings only from complete observations of that scope. Scientific adapters, evaluation, breakpoint suspension and stable object identity across events require separate evidence.

## Phase 4C · Selected project files and scientific runs

**Record Project** and **Record with Libraries** reuse the Explorer's explicit entry, file and library selection. The worker can read only the selected project snapshot and its isolated runtime. Python source IDs derive from the saved UTF-8 files in that snapshot. CSV, JSON and Excel inputs remain data. The combined source budget still applies across the selected modules.

The recorder associates source IDs with compiled code objects. The project import finder delegates to Python's existing path finder and wraps only exact selected source modules. It keeps the usual module cache and package initialisation rules. A module that imports the same filename from another directory has a different source ID. Reimports have separate module identities. The recorder checks the mounted bytes against its original copy before associating imported code. Dynamic code and edited temporary modules remain outside the captured source table. The workbench never navigates to a worker-provided path. The trace shows gaps around observed calls outside the selected sources. Native calls with no Python event can only be understood at the surrounding user lines.

The workbench checks the existing run sequence and then accepts only the versioned recording events or a terminal, bounded PNG result. A recorded project cannot return a filesystem tree, prompt for write-back or publish a new revision. Temporary changes disappear with the worker. The approved PNG validator and canvas renderer serve both ordinary and recorded runs. A figure belongs to its run. It has no inferred source-line association. Project previews keep text and containers opaque, while bounded scalar observations and alias labels remain available. Scientific objects use opaque previews. Explicit programme output can still contain selected data.

Chromium on the source workbench passed a selected nested package fixture with circular imports, distinct same.py paths, a caught cross-module exception, an outside-source gap and discarded writes. It also recorded the full scientific exercise covering all seven libraries, CSV cleaning, workbook creation and reopen, JSON processing and two figures. The PNG download was 23,906 bytes. The recording offered no Apply Changes and published none of the temporary files. Ordinary execution of the same scientific script subsequently offered reviewed write-back and produced the same PNG size. The two single observations took 13,579 and 15,062 ms to enter running, and 28,475 and 29,972 ms overall respectively. They include file and package picker actions. This order and cache state cannot establish a speed difference.
