// TMC private beta preflight. Prepares a separate copy from the exact verified core beta. No network or deployment.
'use strict'
const fs = require('node:fs')
const crypto = require('node:crypto')
const path = require('node:path')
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
const pins={
  "app": {
    "before": "83d0b2506868d82fae2d3f7b306a6d8f98480b2b1201a15621e9fde014b0ebaa",
    "after": "6089dcd5e8205895da266e2962e1f5b577338efae025ee33638b0ec5795dc1f3"
  },
  "runner": {
    "before": "ee2d50c1e2a1a5358008893f5ec98ee84d59f197edf27f3db13e9dc7a24b89cf",
    "after": "ee2d50c1e2a1a5358008893f5ec98ee84d59f197edf27f3db13e9dc7a24b89cf"
  },
  "recovery": {
    "before": "013941b90c01b7427d77e9602fa8841709dbb816915024321f987427107279c5",
    "after": "013941b90c01b7427d77e9602fa8841709dbb816915024321f987427107279c5"
  }
}
const changes=[["this.root=_(e,T(\".tmc-lesson\"))", "this.root=tmcNativePane(_(e,T(\".tmc-lesson\")))"], ["let e=_(o,T(\".tmc-project-files\"))", "let e=tmcNativePane(_(o,T(\".tmc-project-files\")),this)"], ["T(\"ol.tmc-trace-lines\",{\"aria-label\":", "T(\"ol.tmc-trace-lines\",{tabindex:\"0\",\"aria-label\":"], ["ariaLabel:v,automaticLayout:!0,minimap:{enabled:!1},scrollBeyondLastLine:!1", "ariaLabel:v,automaticLayout:!0,minimap:{enabled:!1},scrollBeyondLastLine:!1,scrollbar:{alwaysConsumeMouseWheel:!1}"], ["error:d(26502,null)", "error:TGo.some(name=>this.output.includes(`ModuleNotFoundError: No module named '${name}'`))?\"In Explorer, choose Run with Libraries or Record with Libraries and tick the missing library for this run.\":d(26502,null)"], ["var TGo=[\"numpy\"", "function tmcNativePane(root, owner) {\n if (owner) owner._register(br.ignoreTarget(root));\n root.tabIndex = 0;\n root.style.overscrollBehavior = 'contain';\n root.addEventListener('wheel', event => {\n  if (!event.ctrlKey && !event.metaKey) event.stopPropagation();\n }, {passive:true});\n return root;\n}\n\nvar TGo=[\"numpy\""]]
const output='TMC-web-fix'
const names=Object.keys(pins)
const verify=(parent,key)=>{
 for(const name of names){
  const rows=inventory(path.join(parent,name)).sort()
  requireMatch(hash(rows.join(''))===pins[name][key], 'Mismatch in '+name+' ('+key+')')
  console.log('Verified',key,name,rows.length)
 }
}
requireMatch(process.argv.length===3 && ['prepare','verify'].includes(process.argv[2]),'Use prepare or verify')
requireMatch(path.resolve(process.cwd())===__dirname,'Run in the folder containing this script')
if (process.argv[2]==='prepare'){
 requireMatch(!fs.existsSync(output),'TMC-web-fix already exists. Keep existing files and use a clean directory.')
 verify('TMC-core-beta', 'before')
 const work=fs.mkdtempSync('tmc-private-')
 for (const name of names) {
  for(const row of inventory(path.join("TMC-core-beta",name))) {
   const file=row.split('\t')[0]
   const src=path.join('TMC-core-beta',name,file),dest=path.join(work,name,file)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   if(name==='app' && file==='out/vs/workbench/workbench.web.main.internal.js'){
    let js=fs.readFileSync(src,'utf8')
    for(const [from,to] of changes){
     const parts=js.split(from)
     requireMatch(parts.length===2,'Unexpected workbench')
     js=parts.join(to)
    }
    fs.writeFileSync(dest,js,{flag:'wx'})
   } else fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL)
  }
 }
 verify(work,'after')
 fs.renameSync(work,output)
}
requireMatch(!fs.lstatSync(output).isSymbolicLink(),'Unexpected link')
requireMatch(fs.readdirSync(output).sort().join(',')==='app,recovery,runner','Unexpected directory contents')
verify(output,'after')
console.log('Private candidate verified. Deployment remains on hold.')
