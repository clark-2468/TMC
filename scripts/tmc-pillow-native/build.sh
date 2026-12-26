#!/usr/bin/env bash
# Reuse the reviewed qualification builder with two test-only SDK port inputs.
set -euo pipefail

scripts=$(cd "$(dirname "$0")" && pwd)
baseline="$scripts/../tmc-pillow/build.sh"
work=${1:?Pass a new scratch directory}
test "$#" -eq 1
printf '%s  %s\n' 69149ea43714444c7d23d927ae933e9370f9ed280b7743862f81299ade48503f "$baseline" | sha256sum --check --status
builder=$(mktemp "$scripts/../tmc-pillow/.native-build.XXXXXX")
trap 'rm -f -- "$builder"' EXIT
export TMC_NATIVE_PORT_PATCH="$scripts/ports.py"
python - "$baseline" "$builder" <<'PY'
from pathlib import Path
import sys

source = Path(sys.argv[1]).read_text()
anchor = 'source "$work/emsdk/emsdk_env.sh"\n'
if source.count(anchor) != 1:
    raise SystemExit("Expected one SDK activation anchor")
injection = 'python "$TMC_NATIVE_PORT_PATCH" "$work/emsdk/upstream/emscripten/tools/ports"\n'
Path(sys.argv[2]).write_text(source.replace(anchor, anchor + injection))
PY
bash "$builder" "$work"
