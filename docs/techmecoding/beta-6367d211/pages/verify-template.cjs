// TMC private beta preflight. Only reads local files. No network or deployment.
'use strict'
const fs = require('node:fs')
const crypto = require('node:crypto')
const path = require('node:path')
const expected = EXPECTED_VALUES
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
