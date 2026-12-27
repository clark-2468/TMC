from pathlib import Path as P
import json,hashlib,zipfile,subprocess
sha=lambda b:hashlib.sha256(b).hexdigest()
keep=set(json.loads(P('keep.json').read_bytes()))
for mode in ['configured','recovery']:
 root=P(mode)
 m=json.loads((root/'release.json').read_bytes())
 files=m['files']
 prior=json.loads((P('../pages/ready')/mode/'release.json').read_bytes())['files']
 assert m['origins']=={'app':'https://tmc-beta-app.pages.dev','runner':'https://tmc-beta-runner.pages.dev' if mode=='configured' else None}
 assert m['revision']=='e8d5172552f11f01d02f70cce775cc12d7df64cf' and not m['mockAI']
 assert set(files)<=set(prior)
 assert {k for k,v in files.items() if prior[k]!=v}=={'app/PythonNotices.md','app/index.html','app/notices/NativeNotices.txt','app/out/vs/workbench/workbench.web.main.internal.js','app/start.js'}
 assert max(x['bytes'] for x in files.values())<25*1024**2
 assert len(files)<20000 and not any({'node_modules','functions','_worker.js','_routes.json'} & set(P(k).parts) for k in files)
 assert not any('@vscode/vscode-languagedetection' in k or k in ['app/favicon.ico','app/code-512.png','app/code-192.png'] for k in files)
 assert len([f for f in files if f.startswith('app/tmc-python/')])==(14 if mode=='configured' else 0)
 wheels=[k for k in files if k.endswith('.whl')]
 assert {P(k).name for k in wheels}==(keep if mode=='configured' else set())
 text=(root/'app/notices/NativeNotices.txt').read_bytes()
 assert all(P(k).name.encode() in text for k in wheels)
 for k in wheels:
  with zipfile.ZipFile(root/k) as z:
   assert not any('libopenblas' in n.lower() or 'freetype' in n.lower() or 'humor-sans' in n.lower() for n in z.namelist())
   assert any('licen' in n.lower() and z.read(n) in text for n in z.namelist())
 for src in ['/tmp/sdk61/py','/tmp/core60/hiwire.tgz']:
  assert sha(P(src).read_bytes()).encode() in text
 for k in ['app/LICENSE.txt','app/ThirdPartyNotices.txt','app/notices/WebNotices.txt','app/notices/GrammarNotices.txt','app/notices/jschardet-3.1.4.tar.gz','app/notices/CPython.txt','app/notices/Pyodide.txt','app/notices/KaTeX.txt']:
  assert prior[k]==files[k]
 assert (root/'app/_redirects').read_text()=='/node_modules/* /tmc-vendor/:splat 200\n'
 subprocess.run(['node','../TMC/scripts/tmc-release/verify.mts',mode],check=True)
 print(mode,len(wheels),'wheels, source links and notice checks passed')
