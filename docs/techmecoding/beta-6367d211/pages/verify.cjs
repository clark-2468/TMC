// TMC private beta preflight. Only reads local files. No network or deployment.
'use strict'
const fs = require('node:fs')
const crypto = require('node:crypto')
const path = require('node:path')
const expected = {
  "runner": {
    "zip": "52f57deef65243e7b957ea7e1552d5363174fdaf2ef21566c79d2b9042c48495",
    "tree": "ee2d50c1e2a1a5358008893f5ec98ee84d59f197edf27f3db13e9dc7a24b89cf",
    "count": 3
  },
  "app": {
    "zip": "7123f9a1b17614e5e1808198539529efa09193f4762484caa91950c0210b04fa",
    "tree": "8d68ef6b13a58b3754ab1a815304242cece05d2816a51effe5837dce21ad6f0e",
    "count": 2352
  },
  "recovery": {
    "zip": "b128099a7860617d41513bd1490dd5fb60539f4ca1936845a336db25796f2a43",
    "tree": "d424c10896421d68021a9a84a469d1dbe1164b758bdd5ec76dee4a5285607140",
    "count": 2352
  }
}
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
function requireMatch(test, message) { if (!test) throw Error(message) }
function inventory(root, rel = '') {
  const p = path.join(root, rel)
  const st = fs.lstatSync(p)
  requireMatch(!st.isSymbolicLink(), 'Symlink or junction ' + p)
  if (st.isDirectory()) return fs.readdirSync(p).flatMap(n => inventory(root, rel ? rel + '/' + n : n))
  requireMatch(st.isFile() && st.size < 25 * 1024 * 1024, 'Unexpected file ' + p)
  return [rel + '\t' + hash(fs.readFileSync(p)) + '\n']
}
const mode = process.argv[2]
requireMatch(['zip','folders'].includes(mode), 'Use node verify.cjs zip or node verify.cjs folders')
requireMatch(process.cwd() === __dirname, 'Run from the clean download directory')
for (const name of fs.readdirSync('.')) {
  requireMatch(!/^(functions|\.git|\.wrangler|wrangler\.(toml|jsonc?)|\.env(\..*)?|\.dev\.vars(\..*)?)$/i.test(name), 'Use a clean folder outside a project. Found '+name)
}
for (const [name, exp] of Object.entries(expected)) {
  if (mode === 'zip') {
    const file = 'TMC-' + name + '.zip'
    requireMatch(!fs.existsSync(name), 'Extract into a new directory. Found ' + name)
    requireMatch(hash(fs.readFileSync(file)) === exp.zip, 'Archive mismatch ' + file)
  } else {
    const rows = inventory(name).sort()
    requireMatch(rows.length === exp.count && hash(rows.join('')) === exp.tree, 'Folder mismatch ' + name)
  }
  console.log('Verified', name, mode)
}
