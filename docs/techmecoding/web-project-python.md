# Phase 3C · Running selected project files

[Explorer](web-project-files.md) · [Trust boundaries](web-python-security.md) · [Build and tests](web-build.md#phase-3b-browser-regressions)

Use **Run Project** in Browser Project on a verified execution host. Wait for saved files, choose a UTF-8 Python entry, then tick only the extra files or empty directories needed by that run. Parent paths are included. Selecting a directory alone adds no child files. The entry and selected inputs can be read, printed or copied by the programme. Do not include secrets. Opening, uploading or restoring a project never executes Python. The lesson and editor Run actions continue to send only the current source.

The disposable worker sets the working directory to `/project`, adds the script folder and project root to the import path, disables bytecode writes and sets `__file__` and `sys.argv[0]`. Use normal Python file and import syntax. For example, select `scores.py` and `marks.csv` when running `main.py`.

```python
# scores.py
def total(row):
    return sum(map(int, row))
```

```python
# main.py
import csv
from pathlib import Path
from scores import total

with open("marks.csv", newline="", encoding="utf-8") as source:
    totals = [str(total(row)) for row in csv.reader(source)]
Path("/project/totals.txt").write_text("\n".join(totals), encoding="utf-8")
```

Accept the proposed changes to see the saved result in Explorer, or discard them. Save or copy pending editor changes first. Close any file Python needs to replace or delete before running. An open affected editor, unsaved project file, changed mount, newer revision, collision with an excluded path or missing parent blocks the batch. Preserve both versions manually before retrying. No automatic merging or overwriting a dirty editor.

## Protocol and security

The existing private port and restricted execution site remain mandatory. The host sends a version 2 project request only after the worker passes its preparation checks. It contains a run identifier, revision token, relative entry, directories and file bytes. No project ID, unrelated data, editor services, progress, credentials or handles are sent. The snapshot is a capability to read those bytes for this run. It does not restrict Python to a chroot. Python can also see its disposable runtime and libraries. Only the virtual project subtree is considered for return.

The worker walks ordinary files and directories, refusing links and special entries. The host treats even a well-formed response as untrusted. It checks the port, sequence, run and revision, terminal state, envelope, file count, byte buffers, paths, collisions and combined tree limits before offering a review. The app compares bytes with the original selection and derives creates, replacements and deletions. Each committed revision is hashed in the app. A hash cannot establish whether a programme's output is correct. Deletion of an excluded file is never inferred from its absence. The final IndexedDB transaction checks the expected revision and editor guard again before publishing. Existing single-file runs cannot commit a project result.

Cancellation, deadline, exception, invalid reply, blocked asset and failed transactions publish no results. A discarded result is lost. There is no staging of partial recovery data. Browser structured cloning occurs before validation. Resource limits are admission controls and deadlines, with no hard browser heap guarantee. Keep testing hostile output, many files, mixed encodings and real multi-tab races. No host filesystem access, server-side Python, native extension installation or distribution approval is implied.

## Original Phase 3C checkpoint

[Final validation](web-phase-3-validation.md#merged-branch-verification) confirmed the corrected scenario, including local imports, accepted binary changes, cancellation and assertion rollback.

Branch `web/python-projects` at implementation `0148ee76565bf21337aa4b672a17b1d7ddbd7c35` above [#26](https://github.com/clark-2468/TMC/pull/26) at `fdaded650dc597cda97ed414491b2cf6ff437772`. The combined Chromium unit run passed 28 tests including forged replies, unselected collisions, stale revisions and the transaction guard. Browser assertions initially used an unsupported error matcher. The first workbench test used escaped line breaks in the synthetic programme and saw a syntax error. Check the corrected integrated scenario and branch workflow before merging. Continue with separately pinned package delivery and PNG validation, then record packaged results. Keep the dependency remediation separate and preserve manual review order.
