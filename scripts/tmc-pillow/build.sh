#!/usr/bin/env bash
# Qualify an experimental wheel without changing the TMC runtime pin.
set -euo pipefail

scripts=$(cd "$(dirname "$0")" && pwd)
work=${1:?Pass a new scratch directory}
mkdir -m 700 "$work"
work=$(cd "$work" && pwd)
mkdir "$work/wheelhouse"
export SOURCE_DATE_EPOCH=1796083200 PYTHONHASHSEED=0 TZ=UTC LC_ALL=C.UTF-8
export PYODIDE_JOBS=2 CMAKE_BUILD_PARALLEL_LEVEL=2 EMSDK_KEEP_DOWNLOADS=1
umask 022

checkout() {
  local repository=$1 revision=$2 destination=$3
  git init -q "$destination"
  git -C "$destination" fetch -q --no-tags --depth=1 "$repository" "$revision"
  git -C "$destination" checkout -q --detach FETCH_HEAD
  test "$(git -C "$destination" rev-parse HEAD)" = "$revision"
}

download() {
  local url=$1 output=$2 digest=$3
  curl --fail --silent --show-error --location --retry 2 --proto '=https' --proto-redir '=https' "$url" -o "$output"
  printf '%s  %s\n' "$digest" "$output" | sha256sum --check --status
}

df -h "$work"
recipes_rev=42d45be050ec9ecd446f6983cc5c40837e27aeda
builder_rev=26a30ea0c7274d0f99220c5d54e8938a28afb46c
sdk_rev=a620cf1d71c62dfdfbb0c01fe0a371e2af2dda6c
checkout https://github.com/pyodide/pyodide-recipes.git "$recipes_rev" "$work/recipes"
test "$(git -C "$work/recipes" ls-tree HEAD pyodide-build | awk '{print $3}')" = "$builder_rev"
checkout https://github.com/pyodide/pyodide-build.git "$builder_rev" "$work/builder"
checkout https://github.com/emscripten-core/emsdk.git "$sdk_rev" "$work/emsdk"
download https://github.com/pyodide/pyodide/releases/download/314.0.8/xbuildenv-314.0.8.tar.gz \
  "$work/xbuildenv.tar.gz" ba3ca1187b13dbb5d1210aa8c0ce10720ace512d64b174ef6432ce12983f9c37
test "$(jq -r '.releases["5.0.3"]' "$work/emsdk/emscripten-releases-tags.json")" = 065bfade0ee2c02138b83cb10049d8be95e146b6
sdk_archive=065bfade0ee2c02138b83cb10049d8be95e146b6-wasm-binaries.tar.xz
node_archive=node-v22.16.0-linux-x64.tar.xz
mkdir "$work/emsdk/downloads"
download https://storage.googleapis.com/webassembly/emscripten-releases-builds/linux/065bfade0ee2c02138b83cb10049d8be95e146b6/wasm-binaries.tar.xz \
  "$work/emsdk/downloads/$sdk_archive" 7ae996db24911edc535cccf069fb8a3ed63e8dac7abe58e758431abfe3255165
download https://storage.googleapis.com/webassembly/emscripten-releases-builds/deps/node-v22.16.0-linux-x64.tar.xz \
  "$work/emsdk/downloads/$node_archive" f4cb75bb036f0d0eddf6b79d9596df1aaab9ddccd6a20bf489be5abe9467e84e
"$work/emsdk/emsdk" install 5.0.3
"$work/emsdk/emsdk" activate --embedded 5.0.3
# shellcheck disable=SC1091
source "$work/emsdk/emsdk_env.sh"
emcc --version | sed -n '1,2p'
(cd "$work/emsdk/downloads" && find . -type f -print0 | sort -z | xargs -0 -r sha256sum) > "$work/sdk.sha256"
test -s "$work/sdk.sha256"

python -m venv "$work/venv"
export PATH="$work/venv/bin:$PATH"
python -m pip download --require-hashes --only-binary=:all: --dest "$work/wheelhouse" -r "$scripts/requirements.txt"
export PIP_NO_INDEX=1 PIP_FIND_LINKS="$work/wheelhouse" PIP_CONSTRAINT="$scripts/constraints.txt"
export PYODIDE_SKIP_EMSCRIPTEN_INSTALL=1
python -m pip install --require-hashes --only-binary=:all: -r "$scripts/requirements.txt"
# The commit and source digest establish provenance. This normalises the local builder label for shallow clones.
SETUPTOOLS_SCM_PRETEND_VERSION_FOR_PYODIDE_BUILD=0.39.0 python -m pip install --no-build-isolation --no-deps "$work/builder"
cd "$work/recipes"
pyodide xbuildenv install --url "file://$work/xbuildenv.tar.gz"
test "$(pyodide config get emscripten_version)" = 5.0.3

# Modify only disposable recipe inputs, and verify the expected upstream metadata before doing so.
python - "$scripts/pillow-imagemath.patch" <<'PY'
from hashlib import sha256
from pathlib import Path
import shutil
import sys
from ruamel.yaml import YAML

yaml = YAML()
pillow_path = Path("packages/Pillow/meta.yaml")
pillow = yaml.load(pillow_path)
assert pillow["package"]["version"] == "13.0.0"
assert pillow["source"]["sha256"] == "cdcd1ba258178f7356d74170c9a81ba4eab6a5d55748bc402a5a2a6fe6be3510"
patch = Path(sys.argv[1])
assert sha256(patch.read_bytes()).hexdigest() == "3312f0ec2d4f58d45dc7a8a71e7b87530ad21b2da7def0e07f098878d9f61001"
shutil.copyfile(patch, pillow_path.parent / patch.name)
pillow["source"].setdefault("patches", []).append(patch.name)
pillow["build"]["ldflags"] += " -Wl,--trace"
with pillow_path.open("w") as output:
    yaml.dump(pillow, output)

# The historical recipe pins libwebp 1.2.2. Test a later upstream release rather
# than introducing that codec version into a candidate for security qualification.
webp_path = Path("packages/libwebp/meta.yaml")
webp = yaml.load(webp_path)
assert webp["package"]["version"] == "1.2.2"
webp["package"]["version"] = "1.6.0"
webp["source"]["url"] = "https://codeload.github.com/webmproject/libwebp/tar.gz/refs/tags/v1.6.0"
webp["source"]["sha256"] = "93a852c2b3efafee3723efd4636de855b46f9fe1efddd607e1f42f60fc8f2136"
with webp_path.open("w") as output:
    yaml.dump(webp, output)
PY
pyodide build-recipes Pillow --install --install-dir "$work/wheels" --log-dir "$work/build-logs" --skip-emscripten-install
mapfile -t sources < <(find packages/Pillow -type f -name _imagingmath.c)
test "${#sources[@]}" = 1
printf '%s  %s\n' d697d3af7939a965bd9d1d8778b4e5a65d9393cbaa9b74f8146e1f6a3de7d1dc "${sources[0]}" | sha256sum --check --status
