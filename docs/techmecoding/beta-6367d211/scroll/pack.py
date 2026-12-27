from pathlib import Path as P
import json,hashlib
digest=lambda data:hashlib.sha256(data).hexdigest()
pins=json.loads(P('../core-beta/trees.json').read_text())
pins={n:{'before':v['after'],'after':v['after']} for n,v in pins.items()}
target='out/vs/workbench/workbench.web.main.internal.js'
def tree(root):
 m=json.loads((root/'release.json').read_text())['files']
 return digest(''.join(k[4:]+'\t'+v['sha256']+'\n' for k,v in sorted(m.items()) if k.startswith('app/')).encode())
assert tree(P('../core-beta/configured'))==pins['app']['before']
pins['app']['after']=tree(P('configured'))
prefix=P('../pages/windows/verify.cjs').read_text()
s=prefix[:prefix.index('const expected')]+prefix[prefix.index('const hash ='):prefix.index('const mode =')]
s=s.replace('Only reads local files.', 'Prepares a separate copy from the exact verified core beta.')
s+='const pins='+json.dumps(pins,indent=2)+'\nconst changes='+P('changes.json').read_text()+'\n'
t=P('../reduced/apply-template.cjs').read_text().replace('TMC-reduced','TMC-web-fix')
t=t.replace("verify('.', 'before')","verify('TMC-core-beta', 'before')").replace('inventory(name)','inventory(path.join("TMC-core-beta",name))')
t=t[:t.index('   const entry=')]+"""   const src=path.join('TMC-core-beta',name,file),dest=path.join(work,name,file)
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
"""+t[t.index('  }\n }\n verify(work'):]
P('TMC-web-fix.cjs').write_text(s+t)
P('trees.json').write_text(json.dumps(pins,indent=2))
