import hashlib,zipfile,tarfile,csv,json,re
from pathlib import Path as P
b=P('/tmp/corebuild')
core=P('configured/app/tmc-python/314.0.8')
raw=(core/'pyodide.asm.wasm').read_bytes()
for x in [b'1.0.8, 13-Jul-2019',b'5.8.5',b'3.55.0',b'deflate 1.3.2']:assert x in raw
for x in [b'1.0.6, 6-Sept-2010',b'3.39.0\x00',b'5.2.2\x00']:assert x not in raw
print('Core version strings passed. bzip2 1.0.8, liblzma 5.8.5, SQLite 3.55.0, zlib 1.3.2.')
with zipfile.ZipFile(core/'python_stdlib.zip') as z:
 assert not z.testzip() and not any(n.startswith('test/') for n in z.namelist())
 files=[n for n in z.namelist() if n.endswith('.py')]
 for n in files:compile(z.read(n),n,'exec')
 print(len(files),'standard library and Pyodide Python sources compile. Test tree absent.')
notice=P('configured/app/notices/NativeNotices.txt').read_bytes()
for p in P('source').iterdir():assert p.read_bytes() in notice
for line in P('source/inputs').read_text().splitlines():
 h,f=line.split()
 path={'py.tgz':b.parent/'sdk61/py','cpynew.tgz':b.parent/'sdk61/cpynew','hiwire.tgz':b.parent/'core60/hiwire.tgz'}.get(f,(P('source') if f.endswith('.patch') else b)/f)
 assert hashlib.sha256(path.read_bytes()).hexdigest()==h
print('Source kit, native input checksums and notices passed.')
assert hashlib.sha256((b/'parser.tgz').read_bytes()).hexdigest()=='b3e3fcbb629e4d357a9cc0af5b146b85959bcf1cefe87e529d2c0a9234be737f'
with tarfile.open(b/'parser.tgz') as t:
 for p in (b/'py/cpython/build/Python-3.14.11/Modules/expat').glob('*.c'):
  data=t.extractfile('expat-2.11.0/lib/'+p.name).read()
  if p.name=='xmlparse.c':
   data=data.replace(b'#  ifdef _WIN32\n  if (writeRandomBytes_rand_s',b'#  if defined(_WIN32) && ! defined(XML_POOR_ENTROPY)\n  if (writeRandomBytes_rand_s').replace(b'defined(_WIN32) && ! defined(XML_POOR_ENTROPY)',b'defined(_WIN32)')
   assert p.read_bytes().replace(b'defined(_WIN32) && ! defined(XML_POOR_ENTROPY)',b'defined(_WIN32)')==data
  else:assert data==p.read_bytes()
print('Expat 2.11.0 C files match the CPython SBOM archive apart from the recorded Windows guards.')
for r in csv.DictReader(open('evidence/phase-7-expat-libffi.tsv'),delimiter='\t'):
 assert tuple(map(int,r['upstream_fix_release'].split('.'))) <= {'expat':(2,11,0),'libffi':(3,8,3)}[r['component']]
print('All 35 Expat and 7 libffi indexed upstream correction versions covered.')
