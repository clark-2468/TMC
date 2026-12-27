"""Prepare private review copies with notices. Never contacts a hosting provider."""
import json, hashlib, subprocess, os, sys, re
from pathlib import Path as P
b=P(__file__).resolve().parent
repo=b.parent/'TMC'
def sha(x):return hashlib.sha256(x).hexdigest()
def verify(root):
 subprocess.run(['node','scripts/tmc-release/verify.mts',root],cwd=repo,check=True)
def get(m):return json.loads((m/'release.json').read_text())
def identity(m):return {k:m[k] for k in ('revision','tree','workbenchRevision','workbenchTree','lockfiles','node','mockAI')}
def build(source,dest,app,runner):
 dest.mkdir()
 for mode in ['configured','recovery']:
  s=source/mode
  d=dest/mode
  verify(s)
  m=get(s)
  assert identity(m)==identity(get(b/'configured')) and not m['mockAI']
  assert m['origins']==dict(app=app,runner=runner if mode=='configured' else None)
  assert len(m['files'])==2350
  for k,item in m['files'].items():
   assert k.startswith(('app/','runner/')) and '..' not in P(k).parts
   if k not in ['app/start.js','app/_headers','runner/_headers','runner/index.html']:assert item==get_cached[mode]['files'][k]
   p=d/k
   p.parent.mkdir(parents=True,exist_ok=True)
   os.link(s/k,p)
  for f in ['GrammarNotices.txt','NativeNotices.txt','WebNotices.txt','jschardet-3.1.4.tar.gz']:
   k='app/notices/'+f
   data=(b/'supplement'/f).read_bytes()
   assert sha(data)==pins['supplement/'+f]
   assert k not in m['files']
   (d/k).write_bytes(data)
   m['files'][k]=dict(bytes=len(data),sha256=sha(data))
  for site in ['app','runner']:
   h=(d/site/'_headers').read_text()
   assert max(map(len,h.splitlines()))<=2000 and sum(l.startswith('/') for l in h.splitlines())<=100
   assert sum(k.startswith(site+'/') for k in m['files'])<=20000
  assert max(x['bytes'] for x in m['files'].values())<25*1024**2
  assert "connect-src 'none'" in h and 'frame-ancestors '+app in h
  start=(d/'app/start.js').read_text()
  assert ('tmcPython' in start)==(mode=='configured')
  if mode=='configured':assert app in start and runner in start and runner in (d/'app/_headers').read_text()
  m['supplement']='Private notice review only. Distribution withheld.'
  (d/'release.json').write_text(json.dumps(m,indent=2)+'\n')
  verify(d)
 a,c=(get(dest/m)['files'] for m in ['configured','recovery'])
 assert a.keys()==c.keys() and sorted(k for k in a if a[k]!=c[k])==['app/_headers','app/start.js']
pins={k:v for v,k in (line.split() for line in (b/'supplement.sha256').read_text().splitlines())}
get_cached={m:get(b/m) for m in ['configured','recovery']}
if len(sys.argv)==1:build(b,b/'review','https://tmc-app.test:3443','https://tmc-runner.test:3443')
else:
 source,dest,app,runner=sys.argv[1:]
 assert app!=runner and all(re.fullmatch(r'https://[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.pages\.dev',x) for x in (app,runner))
 build(P(source).resolve(),P(dest).resolve(),app,runner)
