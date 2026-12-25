#!/usr/bin/env bash
# Run only on a disposable Actions checkout; nothing from this tree is pushed.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
test "${GITHUB_REPOSITORY:-}" = clark-2468/TMC
repo=$(git rev-parse --show-toplevel)
test "$repo" = "${GITHUB_WORKSPACE:?}"
cd "$repo"
test -z "$(git status --porcelain)"
wheel=${1:?Pass the locally built experimental wheel}
work=${2:?Pass a new scratch directory}
mkdir -m 700 "$work"
verified=$(git rev-parse HEAD)
node scripts/tmc-pillow/qualification-assets.mts "$wheel" "$work/assets"

python - <<'PY'
from pathlib import Path
original = "1db12e46ff0c7df27a97621f7064a111ae15af3831e8a838f75b9c161bbb1443"
experimental = "9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2"
for filename in (
    "src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts",
    "scripts/tmc-python/worker.mts",
):
    path = Path(filename)
    text = path.read_text()
    assert text.count(original) == 1, filename
    if filename.endswith("pythonPackages.ts"):
        assert text.count("size: 1057576") == 1
        text = text.replace("size: 1057576", "size: 1057352")
    path.write_text(text.replace(original, experimental))
PY
git add -- src/vs/workbench/contrib/techMeCoding/browser/pythonPackages.ts scripts/tmc-python/worker.mts
tree=$(git write-tree)
stamp=$(git show -s --format=%cI "$verified")
experimental=$(
  GIT_AUTHOR_NAME='TMC qualification' GIT_AUTHOR_EMAIL='qualification@example.invalid' GIT_AUTHOR_DATE="$stamp" \
    GIT_COMMITTER_NAME='TMC qualification' GIT_COMMITTER_EMAIL='qualification@example.invalid' GIT_COMMITTER_DATE="$stamp" \
    git commit-tree "$tree" -p "$verified" -m 'Temporary browser qualification of the independently verified wheel'
)
git checkout --detach "$experimental"
echo "Temporary qualification source $experimental tree $tree"
export BUILD_SOURCEVERSION="$experimental"
export TMC_PYODIDE="$work/assets" TMC_WHEELS="$work/assets"

pnpm --dir build install --frozen-lockfile
pnpm --dir remote --filter ./web install --frozen-lockfile --ignore-scripts
pnpm exec playwright install --with-deps --only-shell chromium
pnpm run gulp vscode-web-min
node scripts/tmc-release/stage.mts "$work/configured" https://tmc-app.test:3443 https://tmc-runner.test:3443
node scripts/tmc-release/verify.mts "$work/configured"
staged="$work/configured/app/tmc-python/314.0.8/$(basename "$wheel")"
printf '%s  %s\n' 9c41c1d846f31844ffb7acec0d40ed54b1179afb6133b9ce37613ff300f0cda2 "$staged" | sha256sum --check

umask 077
openssl req -x509 -newkey rsa:2048 -sha256 -nodes -days 1 \
  -subj /CN=tmc-app.test -addext subjectAltName=DNS:tmc-app.test,DNS:tmc-runner.test \
  -keyout "$work/loopback.key" -out "$work/loopback.crt"
node scripts/tmc-release/test.mts "$work/configured" "$work/loopback.crt" "$work/loopback.key"
node scripts/tmc-release/stage.mts "$work/recovery" https://tmc-app.test:3443
node scripts/tmc-release/verify.mts "$work/recovery"
node scripts/tmc-release/test.mts "$work/recovery" "$work/loopback.crt" "$work/loopback.key"
