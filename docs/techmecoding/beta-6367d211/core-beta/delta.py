from pathlib import Path as P
import hashlib,base64,zlib,json
def digest(data):return hashlib.sha256(data).hexdigest()
def inventory(root,site):
 files=json.loads((root/'release.json').read_text())['files']
 return {k.split('/',1)[1]:v['sha256'] for k,v in files.items() if k.startswith(site+'/')}
def tree(o):return digest(''.join(k+'\t'+v+'\n' for k,v in sorted(o.items())).encode())
pins={};changes={};extra={};replacements={}
for name,mode,site in [('app','configured','app'),('runner','configured','runner'),('recovery','recovery','app')]:
 old=inventory(P('../reduced')/mode,site)
 new=inventory(P(mode),site)
 assert new.keys()==old.keys() and len(old)==dict(app=2332,runner=3,recovery=2318)[name]
 if name!='app':assert new==old
 pins[name]=dict(before=tree(old),after=tree(new))
 changes[name]={}
 for k in old:
  if old[k]==new[k]:continue
  if k.startswith('tmc-python/'):replacements[old[k]]=new[k]
  if k.endswith('workbench.web.main.internal.js'):changes[name][k]='pins'
  else:
   extra[new[k]]=base64.b64encode(zlib.compress((P(mode)/site/k).read_bytes(),9)).decode()
   changes[name][k]=new[k]
assert len(replacements)==4
p=P('../pages/windows/verify.cjs').read_text()
s=p[:p.index('const expected')]+p[p.index('const hash ='):p.index('const mode =')]
s=s.replace('Only reads local files.', 'Creates a separate updated copy.')
for n,v in [('pins',pins),('changes',changes),('replacements',replacements),('extra',extra)]:s+='const '+n+'='+json.dumps(v)+'\n'
t=P('../reduced/apply-template.cjs').read_text().replace('TMC-reduced','TMC-core-beta')
t=t.replace("verify('.', 'before')","verify('TMC-reduced', 'before')").replace('inventory(name)','inventory(path.join("TMC-reduced",name))').replace('src=path.join(name,file)','src=path.join("TMC-reduced",name,file)')
t=t[:t.index("else if(entry==='picker')")]+"""else if(entry==='pins'){
    let js=fs.readFileSync(src,'utf8')
    for(const [from,to] of Object.entries(replacements)){
     const parts=js.split(from)
     requireMatch(parts.length===2,'Unexpected runtime pin')
     js=parts.join(to)
    }
    fs.writeFileSync(dest,js,{flag:'wx'})
"""+t[t.index('   } else {\n    const b='):]
t=t.replace('Notice or entry file differs','Update data differs')
P('TMC-core-update.cjs').write_text(s+t)
P('trees.json').write_text(json.dumps(pins,indent=2))
