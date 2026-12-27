from pathlib import Path as P
import json,os,hashlib,re
B=P('/tmp/corebuild')
D=B/'py/cpython/build'
py=D/'Python-3.14.11'
root=P('../reduced/configured')
dest=P('configured')
m=json.loads((root/'release.json').read_text())
assert m['origins']==dict(app='https://tmc-beta-app.pages.dev',runner='https://tmc-beta-runner.pages.dev')
sha=lambda b:hashlib.sha256(b).hexdigest()
edits={}
prefix='app/tmc-python/314.0.8/'
main='app/out/vs/workbench/workbench.web.main.internal.js'
wb=(root/main).read_bytes()
for name in ['pyodide.asm.wasm','pyodide.asm.mjs','python_stdlib.zip','pyodide-lock.json']:
 k=prefix+name
 if name.endswith('.json'):
  raw=(root/k).read_bytes()
  assert raw.count(b'"python": "3.14.2"')==1
  data=raw.replace(b'"python": "3.14.2"',b'"python": "3.14.11"')
 else:data=(B/'py/dist'/name).read_bytes()
 edits[k]=data
 old=m['files'][k]['sha256'].encode()
 assert wb.count(old)==1 and sha(data).encode()!=old
 wb=wb.replace(old,sha(data).encode())
edits[main]=wb
k='app/PythonNotices.md'
edits[k]=(root/k).read_text().replace('The Pyodide 314.0.8 runtime and these wheels are unmodified.', 'TMC uses a modified Pyodide 314.0.8 core with CPython 3.14.11. The original loader and listed wheels are unchanged. See notices/NativeNotices.txt for sources and modifications.').encode()
edits['app/notices/CPython.txt']=(py/'LICENSE').read_bytes()
k='app/notices/NativeNotices.txt'
s=(root/k).read_text().replace('SQLite 3.39.0','SQLite 3.55.0').replace('no TMC changes to the runtime files','TMC modifications and build instructions follow below')
def section(name,data):return '\n===== '+name+' =====\n'+data.rstrip()+'\n'
for old,name,file in [('CPython/Expat vendored','CPython/Expat 2.11.0',py/'Modules/expat/COPYING'),('bzip2-1.0.6-emscripten-LICENSE.txt','bzip2 1.0.8',B/'bz/LICENSE'),('libffi-f08493d249d2067c8b3207ba46693dd858f95db3-LICENSE.txt','libffi 3.8.3',D/'libffi/LICENSE'),('xz-5.2.2-COPYING.txt','XZ 5.8.5 liblzma',D/'lzma/COPYING.0BSD'),('zlib 1.3.1','zlib 1.3.2',B/'zl/LICENSE'),('zstd-1.5.7-LICENSE.txt','Zstandard 1.6.0',D/'zstd/LICENSE')]:
 start=s.index('===== '+old+' =====')
 end=s.find('\n===== ',start)
 s=s[:start]+section(name,file.read_text())+(s[end:] if end!=-1 else '')
a=s.index('===== Expat 2.7.3 =====')
s=s[:a]+s[s.index('\n===== ',a):]
s+=section('libffi wasm authors',(D/'libffi/src/wasm/ffi.c').read_text().split('*/')[0]+'*/')
s+=section('TMC beta core modifications','''TMC replaces the CPython interpreter and standard library, updates the native libraries listed here and applies three musl fixes. Pyodide ABI 2026_0, Emscripten 5.0.3. Pyodide's CPython patches 1–8 and 10 apply. CPython now carries the trampoline support of patch 9. The Pyodide build uses the new config.site location and disables ccache. The lock records Python 3.14.11. No change to Hiwire. Changes to MPL-covered files remain available under MPL 2.0. The modified Pyodide build files and source recipe below supplement the upstream downloads above.
Debian musl patches from https://deb.debian.org/debian/pool/main/m/musl/ (1.2.5-3.1~deb13u1 and 1.2.6-2). Linux x86-64, Node 24.22.3, uv, Python 3.12, make, patch, curl, tar, Tcl and native C compiler. Save the source sections by filename in an empty directory and run bash build.sh.''')
for name in ['py/cpython/Makefile','py/pyodide_env.sh']:
 s+=section('Modified MPL source '+name,(B/name).read_text())
for f in sorted(P('source').iterdir()):s+=section('Source file '+f.name,f.read_text())
edits[k]=s.encode()
m['supplement']='Private TMC reduced candidate with rebuilt Pyodide 314.0.8, Python 3.14.11, ABI 2026_0. See NativeNotices.txt.'
dest.mkdir()
assert edits.keys()<=m['files'].keys()
for k,v in m['files'].items():
 f=root/k
 assert sha(f.read_bytes())==v['sha256']
 p=dest/k
 p.parent.mkdir(exist_ok=True,parents=True)
 if k in edits:
  b=edits[k]
  assert len(b)<25*1024*1024
  p.write_bytes(b)
  v.update(bytes=len(b),sha256=sha(b))
  print(k,len(b),sha(b))
 else:os.link(f,p)
(dest/'release.json').write_text(json.dumps(m,indent=2)+'\n')
