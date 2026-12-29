#!/usr/bin/env bash
# Run in a clean directory containing this source kit. Linux x86-64.
set -eo pipefail
. ./env
while read -r name url; do curl -fsSL --proto '=https' --proto-redir '=https' "$url" -o "$name.tgz"; done <sources
sha256sum -c inputs
python3 registry.py 1
mkdir -p py/emsdk
tar xzf 1.tgz -C py/emsdk --exclude=emsdk/upstream/emscripten/cache --exclude=emsdk/node emsdk
uv python install 3.14.10
bash prepare
bash unpack
bash deps
(cd py/src/js && npm ci --ignore-scripts --no-audit --no-fund)
cd py
ln -sfn src/js/node_modules/ node_modules
touch node_modules/.installed
make dist/pyodide.asm.mjs dist/python_stdlib.zip
