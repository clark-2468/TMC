from pathlib import Path as P
import os,hashlib,json,subprocess,re
keep=set(json.loads(P('keep.json').read_text()))
assert len(keep)==9
sha=lambda b:hashlib.sha256(b).hexdigest()
before=b'["numpy","pandas","scipy","matplotlib","scikit-learn","openpyxl","sympy"]'
after=b'["numpy","pandas","openpyxl","sympy"]'
main='app/out/vs/workbench/workbench.web.main.internal.js'
for mode in ['configured','recovery']:
 root=P('../pages/ready')/mode
 dest=P(mode)
 dest.mkdir()
 m=json.loads((root/'release.json').read_text())
 original=m['files']
 m['files']={}
 m['supplement']='Private reduced Python beta for owner review. Application library selector reduced, model and branding removed. Runner unchanged.'
 for k,v in original.items():
  f=root/k
  b=f.read_bytes()
  assert sha(b)==v['sha256']
  if k in ('app/code-192.png','app/code-512.png','app/favicon.ico') or k.startswith('app/tmc-vendor/@vscode/vscode-languagedetection/'):continue
  if k.startswith('app/tmc-python/') and (mode=='recovery' or (k.endswith('.whl') and f.name not in keep)):continue
  if k==main:
   assert b.count(before)==1
   b=b.replace(before,after)
  if k=='app/start.js':
   b=b.replace(b"'chat.disableAIFeatures': true",b"'chat.disableAIFeatures': true, 'workbench.editor.languageDetection': false")
  if k=='app/index.html':
   b=b.replace(b'<link rel="icon" href="/favicon.ico">',b'<link rel="icon" href="data:,">')
  if k=='app/PythonNotices.md':
   b=(('# TechMeCoding reduced Python beta\n\n'+('Recovery mode omits the Python runtime and scientific packages.\n' if mode=='recovery' else 'The Pyodide 314.0.8 runtime and these wheels are unmodified. The picker offers NumPy, pandas, OpenPyXL and SymPy. Matplotlib, Pillow, SciPy and scikit-learn are unavailable. Use trusted files only and export a ZIP before running code.\n\n'+'\n'.join('- '+n for n in sorted(keep))))+'\n\nSee notices/NativeNotices.txt, notices/CPython.txt and notices/Pyodide.txt for terms and source locations.\n').encode()
  if k=='app/notices/NativeNotices.txt':
   parts=re.split(r'(?m)(?=^===== [^\n]+ =====$)',b.decode())
   intro=parts.pop(0).splitlines()
   del intro[1:4]
   intro+=['Source downloads for the MPL components including build recipes and patches (no TMC changes to the runtime files):','https://github.com/pyodide/pyodide/archive/f37a18559ae11c5f371beb1c9462a13a663fc461.tar.gz','SHA-256 2a1a533c01d5a3dad003d2a5c46ef9d6ee716079faba9cb3747ffbf5eb36c990','https://github.com/pyodide/hiwire/archive/6a1e67280a15d929ebeceee54a6358c9c8d5f697.tar.gz','SHA-256 0d64144f149c0de3bd157551421833c6c16fdc0492c312a6325ffc25d185c93c']
   b=('\n'.join(intro)+'\n\n'+''.join(s for s in parts if not s[6:].startswith(('Adobe-','FreeType ','Humor Sans','IJG-','OpenBLAS ','Supplementary libf2c','WebP ','libtiff-','matplotlib source','scipy source','pillow source')) and ('.whl/' not in s.splitlines()[0] or s[6:].split('/')[0] in keep))).encode()
   assert all(n.encode() in b for n in keep)
  p=dest/k;p.parent.mkdir(exist_ok=True,parents=True)
  if sha(b)==v['sha256']:os.link(f,p)
  else:p.write_bytes(b)
  m['files'][k]=dict(bytes=len(b),sha256=sha(b))
 assert {P(k).name for k in m['files'] if k.endswith('.whl')}==(keep if mode=='configured' else set())
 assert sum(k.startswith('app/tmc-python/') for k in m['files'])==(14 if mode=='configured' else 0)
 (dest/'release.json').write_text(json.dumps(m,indent=2,sort_keys=True)+'\n')
 subprocess.run(['node','../TMC/scripts/tmc-release/verify.mts',mode],check=True)
