# CodeQL coverage and migration

The repository workflow uses GitHub-hosted Ubuntu runners and buildless analysis for JavaScript/TypeScript, Rust, C#, Python and GitHub Actions. It runs on the existing push, pull request and scheduled triggers and by manual dispatch. Checkout precedes any product dependency installation or generated outputs. The scan includes tracked development tooling, tests and fixtures.

## Language inventory and observed diagnostics

| Language | Evidence and diagnosis |
| --- | --- |
| Swift | The one tracked file is `extensions/vscode-colorize-tests/test/colorize-fixtures/test.swift`, a syntax-highlighting fixture. The repository has no tracked Xcode project, workspace or Swift package. TMC packages Electron on macOS and has no maintained Swift build target. Default setup attempted Swift autobuild and uploaded failure diagnostics. If TMC adds a maintained Swift target, add a macOS CodeQL job that builds that target explicitly. |
| JavaScript/TypeScript | The core app, extensions and tooling. Default setup uploaded results and reported coverage of 16,276 of 16,419 TypeScript files, 128 of 131 JavaScript files and all 97 HTML files. The explicit syntax errors were in five Copilot context and summarisation fixtures. The remaining coverage gap needs file-level status review. |
| C# | Six tracked files include the Windows CI helper `.github/workflows/workspace_image/win32/Vhd.cs` and five fixtures. Default setup uploaded results and reported coverage of five of six files. Confirm the helper specifically in the advanced run's coverage. If buildless extraction misses it, use a Windows job that traces the helper compilation. |
| Python | Nine tracked files include the macOS DMG patcher and a log extraction script. Default setup uploaded results and logged a parse error in the incomplete highlighting fixture `test-freeze-56377.py`. The app embeds Python trace code in a TypeScript string, which requires separate review because Python source scanning operates on files. |
| Rust and Actions | Rust covers maintained CLI and related components. Actions covers repository workflows. |
| C/C++, Go, Java/Kotlin and Ruby | Tracked source in these languages consists of editor and parser fixtures. The inspected checkout has no maintained targets in those languages. |

The default setup observations come from [GitHub run 46141530077](https://github.com/clark-2468/TMC/actions/runs/46141530077). Fixture diagnostics can still appear. Investigate gaps in maintained source independently of alert severity.

## Switch to advanced setup

1. In GitHub, open **Settings → Security → Code security and analysis** and check CodeQL's setup mode.
2. When ready to activate this workflow, switch CodeQL from **Default** to **Advanced**. If the interface offers **Disable default setup**, use that specific control as part of the transition. GitHub can reject advanced SARIF uploads while default setup is active.
3. On PR #5, rerun the repository CodeQL workflow or request a new run on the current PR head. Check that all five jobs successfully upload results and that C# coverage includes the Windows CI helper. Use the workflow named **CodeQL**, not the historical **CodeQL Setup** run.
4. Once the PR is approved and merged, verify the push-triggered analysis on main. **Actions → CodeQL → Run workflow** can start another run on main.
5. Review any ruleset that requires an old Swift or default-setup check. Select the corresponding advanced checks as appropriate. Historical diagnostics may still appear alongside current runs.

This workflow change is independent of the platform packaging and release workflows.
