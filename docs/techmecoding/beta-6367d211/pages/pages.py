from pathlib import Path as P
import os,hashlib,json,subprocess
rule=b'/node_modules/* /tmc-vendor/:splat 200\n'
for mode in ['configured','recovery']:
 s=P('candidate')/mode
 d=P('ready')/mode
 m=json.loads((s/'release.json').read_text())
 f=m['files']
 assert sum(k.startswith('app/node_modules/') for k in f)==917
 for k in sorted(list(f)):
  n=k.replace('app/node_modules/','app/tmc-vendor/',1)
  if n!=k:
   assert n not in f
   f[n]=f.pop(k)
  p=d/n
  p.parent.mkdir(exist_ok=True,parents=True)
  os.link(s/k,p)
 k='app/_redirects'
 assert k not in f
 (d/k).write_bytes(rule)
 f[k]={'bytes':len(rule),'sha256':hashlib.sha256(rule).hexdigest()}
 m['pages']='Wrangler 4.177.0 static Direct Upload with internal dependency rewrite'
 assert not any(set(P(k).parts)&{'node_modules','.git','.wrangler','.DS_Store','_worker.js','_routes.json','functions'} for k in f)
 assert len(set(x.lower() for x in f))==len(f)
 (d/'release.json').write_text(json.dumps(m,indent=2,sort_keys=True)+'\n')
 subprocess.run(['node','/workspace/TMC/scripts/tmc-release/verify.mts',str(d)],check=True)
a,b=[json.loads((P('ready')/m/'release.json').read_text())['files'] for m in ['configured','recovery']]
assert a.keys()==b.keys() and sorted(k for k in a if a[k]!=b[k])==['app/_headers','app/start.js']
print('pair verified')
