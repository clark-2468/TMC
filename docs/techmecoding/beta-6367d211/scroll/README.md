# TMC web update for the verified TMC-core-beta

Private Windows preparation only. Place TMC-web-fix.cjs in the folder containing TMC-core-beta. Allow 600 MB of free space. Run in that folder from Command Prompt with Node 24.

    node TMC-web-fix.cjs prepare
    node TMC-web-fix.cjs verify

Expect 2332 app, 3 runner and 2318 recovery files. Keep the originals. The updater checks every path and digest, refuses an existing destination, and writes a new TMC-web-fix folder. Only app/out/vs/workbench/workbench.web.main.internal.js changes. The runner, Python core, scientific wheels, CSP, origin pair and Python-free recovery remain byte-identical. The app inventory changes, so the previous verifier applies only to the original release. No deployment is included. Keep evidence, patches and the updater outside any public upload.

## Behaviour

Native lesson and project scrolling now stays within the relevant pane before the web workbench cancels default wheel handling. The sidebar opts out of the surrounding synthetic touch gesture handler. The lesson draft editor yields unused wheel movement at its boundary. The lesson, trace source and project accept keyboard focus. The recording view, figures, step list, exercises and tutor content flow inside these scroll owners. Native form controls and the desktop-only AI preview keep their own behaviour. Ordinary Monaco editors and desktop Learning Mode are unchanged.

A missing selectable package now prompts the user to choose Run with Libraries or Record with Libraries. Select the script, confirm any additional files, tick numpy and press Enter. Normal Run and Reset do not load optional wheels. No automatic installation or external package access is enabled.

## Evidence

Tests use the exact patched workbench on loopback HTTPS with the configured hostnames. Chrome and Edge on Linux use an imported long synthetic modular programming lesson with a nested trace and a populated Browser Project. The original Lab 3 file was unavailable. Gesture logs give current and maximum vertical offsets in CSS pixels and scrollbar width. The checks use browser-automated wheel input, dragging the native thumb, Page Down and End, and emulated touchscreen swipes. Separate regular browser tests cover ordinary editor wheel scrolling, missing-library guidance and explicit NumPy execution. No physical touchscreen, desktop application or public site was tested. The source patch is for future integration and is not needed for Windows preparation.
