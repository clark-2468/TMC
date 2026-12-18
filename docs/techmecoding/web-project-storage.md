# Phase 3A browser project storage

16 December 2026 · Branch `web/project-storage` · Implementation `a8fa4c8fdd97ade21872f3814196ebdf3eb2d9cd` · Base `web-migration` at `04ef21bbd968dab752f20ba4f3aeab9cb29fb45a`. [Migration decisions](web-migration.md#phase-3-decisions) · [Compatibility](web-compatibility.md) · [Build prerequisites](web-build.md)

## Keep a lesson on this device

1. Import a v1 lesson in the web workbench. It starts as a temporary lesson. Choose **Save Browser Project** and name it to opt in. No account, remote database, package or native folder permission is required for the store.
2. Edit a draft, submit an answer and change steps. Check the displayed saving state. Wait for **Saved in this browser** before closing. Use **File → Open Browser Project** to reopen on the same site and profile. The picker shows the site storage estimate where available. Same-name projects have distinct identifiers. The workbench can also restore saved tabs by ID when its own editor restoration is enabled.
3. **Save Project Copy** creates an independent project. Close a project before using **Rename Browser Project** or **Delete Browser Project** in the Command Palette. Deletion requires confirmation and removes the recovery revision as well.
4. If saving fails, keep the editor open. Resolve quota or permissions and save a copy. A concurrent change never authorises overwriting another tab. Use the copy action to preserve both versions. Keep a separate copy of important code using the Python editor and download facilities. Browser data can disappear through eviction, private browsing, clearing site data or a change of origin. See [file editing and ZIP backup](web-project-files.md).

## Storage contract and recovery

[ProjectStore](../../src/vs/workbench/contrib/techMeCoding/browser/projectStore.ts) uses the application site's IndexedDB database `tmc.projects`, schema 1. A random project ID scopes each head and every binary object key. Each immutable manifest records the format, project ID, nonce, display name, explicit directories, relative file paths, sizes and SHA-256 references. The digest of the manifest serves as an opaque revision. Paths identify files within a revision. The filesystem provider treats a rename as deletion and addition in one revision.

A read takes a consistent snapshot of the head and project-scoped bytes. A writer copies the caller's bytes before hashing. Publishing compares the expected revision, retains the previous manifest, removes unreferenced data and writes the new blobs and head in one read/write transaction. Completion waits for the transaction. An aborted transaction leaves the previous head intact. Concurrent writers and stale deletion attempts fail on a revision mismatch. No active cross-tab refresh or automatic conflict merging is included.

On read, verify the manifest, project identity, paths, sizes and hashes. If the current revision fails, offer the verified previous revision for copying. Do not repair damaged storage by deleting the database. If neither copy is usable, fail closed. This is recovery from a damaged revision, not protection from complete database loss, shared-blob corruption or a compromised application origin. No migration from a future schema is attempted.

[LessonProject](../../src/vs/workbench/contrib/techMeCoding/browser/lessonProject.ts) stores the validated lesson, current step, drafts, answers, hint and check state in a private, hashed payload separate from the file map. It validates the v1 lesson again when opening. Re-import starts independently. Recorded traces and tutor exchanges are excluded. A normal edit schedules a save after 500 ms. Step changes and document hiding request a prompt flush. A queued save tracks edits made while it was running. There is no guarantee that the last unsaved edit survives abrupt termination.

## Security and limits

- The app owns the store. Neither the opaque frame nor Python receives a storage handle or direct project access. A lesson run sends one bounded draft. [Run Project](web-project-python.md) can also send explicitly selected inputs and offer reviewed write-back. No change to CSP, origin checks, Trusted Types, asset verification or network policy.
- File data is limited to 16 MiB in total, 1,024 combined entries, depth 32, 512 UTF-16 units per path and 255 per segment. Private lesson data has a separate 4 MiB UTF-8 limit, with at most 65,536 UTF-16 units per draft. Reject missing parents, traversal, ambiguous separators, reserved names and normalisation or case collisions. These are initial admission limits. Peak memory can exceed the stored size because copying, hashing and recovery use additional buffers.
- No OPFS dependency, new npm dependency, package upgrade or AI integration. Data remains local to the browser origin. Other scripts with that origin's authority may access site data. Do not store secrets. A quota estimate is advisory and does not reserve space. A denied or blocked database never silently switches to another persistent store.

## Original storage test record

Use the existing frozen installation and client transpilation from the build guide. These commands cover the original storage and lesson suites. See the [combined record](web-phase-3-validation.md) for the final three-suite workflow and packaged measurements.

```bash
pnpm run test-browser-no-install --browser chromium --run src/vs/workbench/contrib/techMeCoding/test/browser/projectStore.test.ts --run src/vs/workbench/contrib/techMeCoding/test/browser/lesson.test.ts
node scripts/test-tmc-web.mts --sources
```

- Linux Chromium passed nine storage tests and eight lesson regressions. These cover independent projects, binary copies, empty directories, invalid paths and limits, racing connections, stale deletion, cancellation, an aborted transaction, missing blobs, fallback, malformed progress, edits during save and synthetic storage exceptions. The quota and denial tests inject exceptions. They do not fill a real disk or change a user's permissions.
- The source workbench passed all five published lessons, invalid version rejection and an explicit reopen after reload with the selected step, checked answer and Unicode draft intact. The source harness logged missing optional resolver and CSS resources. This scenario ran before the final multi-window listener and save guard refinements. Check the branch workflow for the final commit.
- Targeted client and harness type checks and lint passed. Initial temporary type-check configurations used the wrong source root, included Electron entry points or omitted ambient definitions. The corrected check used the client compiler options, TMC sources, repository declarations and Node declaration file. No production compiler settings changed.
- No new minified package measurement or claim of Phase 3 browser parity. Verify full browser restart, real quota pressure and eviction, private browsing, multiple real tabs and windows, desktop, touch, other engines and production headers separately. Keep the [Phase 2 security assessment](web-python-security.md) as the baseline. Refresh size and performance evidence after the new code is packaged.

## Phase 3A handover (historical)

Check the current PR heads and hosted checks before repeating work. The documentation checkpoint is independently proposed in [#24](https://github.com/clark-2468/TMC/pull/24). Preserve its separate semver investigation. The four Phase 3 decisions have since been approved. Continue with Phase 3B on the reviewed storage foundation. Register the project provider, wire Explorer and file events, add folder operations, individual import and export, then validate staged ZIP restoration. Keep lesson state outside the Python file map. Follow with authorised snapshots and conflict-aware write-back in 3C, scientific packages and figures in 3D, and combined validation in 3E. No automatic merges, deployment, paid infrastructure or Phase 4.
