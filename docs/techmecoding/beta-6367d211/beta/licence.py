"""Build a private, reviewable full-runtime notice supplement against the staged wheel hashes."""
from pathlib import Path as P
import tarfile,zipfile,csv,re,json,hashlib
base=P(__file__).resolve().parent
repo=base.parent/'TMC/docs/techmecoding'
src=base/'rights'
out=base/'supplement'
h=lambda b:hashlib.sha256(b).hexdigest()
data={}
def add(n,b,sha=None):
 assert n not in data and b and (not sha or h(b)==sha),n
 data[n]=b
def read(tgz,files,sha=None):
 if sha:assert h(P(tgz).read_bytes())==sha
 with tarfile.open(tgz) as t:
  for m in t:
   if not m.isfile():continue
   k=m.name.partition('/')[2]
   if k in files:add(files.pop(k),t.extractfile(m).read())
 assert not files,files
a=(repo/'web-migration-handover-evidence.md').read_text()
for name,block in re.findall(r'^### ([^\n]+\.txt)\n(.*?)(?=^### |^## |\Z)',a,re.M|re.S):
 if not name.startswith(('Adobe-','bzip2-','libffi-','hiwire-','xz-','zstd-1.5.7-LICENSE')):continue
 digest=re.search(r'SHA-256 `(\w+)`',block)[1]
 fmt,s=re.search(r'````(\w+)\n(.*?)\n````',block,re.S).groups()
 if fmt=='json':s=json.loads(s)
 add(name,next(x for x in (s.encode(),(s+'\n').encode()) if h(x)==digest),digest)
assert len(data)==6,data.keys()
read('/tmp/core59/cpy.tgz',{'Modules/expat/COPYING':'CPython/Expat vendored','Lib/ctypes/macholib/README.ctypes':'CPython/macholib'},'452d758a660bf1faa31b0b5e39999721b6034421b1cb0a3a26223a344c4fa949')
read('/tmp/core60/expat.tgz',{'COPYING':'Expat 2.7.3'})
read('/tmp/core60/mp.tgz',{'LICENSE.txt':'mpdecimal 2.5.1'})
assert h(data['mpdecimal 2.5.1'])=='b07528d8b1dbf1e2d2741052996f0876e23342ce2d30d0effa39c5457716c25a'
with tarfile.open('/tmp/core59/cpy.tgz') as t:
 for m in t:
  if m.isfile() and '/Modules/_hacl/' in m.name:
   for header in re.findall(rb'/\*.*?\*/',t.extractfile(m).read(),re.S):
    if b'Copyright' in header and header not in data.values():add('CPython HACL* '+m.name.split('_hacl/')[1]+' '+h(header)[:8],header)
for line in csv.DictReader((base/'paused-review/phase-7-sdk-inputs.tsv').open(),delimiter='\t'):
 k=line['path']
 if k=='LICENSE' or k.endswith(('COPYRIGHT','LICENSE.TXT')):
  add('Emscripten 5.0.3/'+k,(P('/tmp/sdk61/sdksrc')/k).read_bytes(),line['sha256'])
 if k=='third_party/mini-lz4.js':
  b=P('/tmp/sdk61/mini.js').read_bytes()
  assert h(b)==line['sha256']
  add('MiniLZ4',b.split(b'*/')[0]+b'*/')
read('/tmp/attrib/open.tgz',{k:'OpenBLAS 0.3.31/'+k for k in ['LICENSE','lapack-netlib/LICENSE','reference/LICENSE','relapack/LICENSE']},'6dd2a63ac9d32643b7cc636eab57bf4e57d0ed1fff926dfbc5d3d97f2d2be3a6')
with tarfile.open('/tmp/attrib/deb.tar.xz') as t:
 b=t.extractfile('debian/copyright').read()
 assert h(b)=='03e0c5cf217ed151241c447057ebefdcd4684ad466e127835fc1fd628e6e28dc'
 add('Humor Sans, Debian fonts-humor-sans 1.0-4 font stanza',b.split(b'Files: debian/')[0])
read(src/'webp.tgz',{'COPYING':'WebP 1.2.2 COPYING','PATENTS':'WebP 1.2.2 PATENTS'},'51e9297aadb7d9eb99129fe0050f53a11fcce38a0848fb2b0389e385ad93695e')
read(src/'zlib.tgz',{'LICENSE':'zlib 1.3.1'})
with zipfile.ZipFile(src/'ft.zip') as z:
 for k in ('LICENSE.TXT','docs/FTL.TXT'):
  add('FreeType 2.13.3 '+k,z.read('freetype-VER-2-13-3/'+k))
p=repo/'pillow-wasm-notices'
for line in (p/'SHA256SUMS').read_text().splitlines():
 digest,k=line.split()
 if k in ('IJG-README.txt','libtiff-LICENSE.txt'):add(k,(p/k).read_bytes(),digest)
manifest=json.loads((base/'configured/release.json').read_text())
for f in sorted((base/'configured/app/tmc-python/314.0.8').glob('*.whl')):
 assert h(f.read_bytes())==manifest['files'][str(f.relative_to(base/'configured'))]['sha256']
 with zipfile.ZipFile(f) as z:
  keys=[k for k in z.namelist() if re.match(r'(licen[cs]e|copying|notice|authors|patents|copyright)',P(k).name,re.I) and not k.endswith(('.py','.pyc','/'))]
  assert keys,f
  for k in keys:add(f.name+'/'+k,z.read(k))
rows=list(csv.DictReader((base/'paused-review/phase-7-source-notices.tsv').open(),delimiter='\t'))
for name in sorted({r['package'] for r in rows}):
 path=P('/tmp/science/mpl.tgz') if name=='matplotlib' else P('/tmp/sdk61',name+'.tgz')
 group=[r for r in rows if r['package']==name and r['wheel_comparison']!='same-bytes']
 if not group:continue
 files={r['source_path']:name+' source/'+r['source_path'] for r in group}
 read(path,files,group[0]['source_archive_sha256'])
 for r in group:assert h(data[name+' source/'+r['source_path']])==r['file_sha256']
read(src/'libf2c.tar.xz',{'Notice':'Supplementary libf2c reference (Debian libf2c2 20140711)'},'348c21e93752fd93d80ac5cc75f2e34e09bd7de3ae1aa3539eb8005c5a7e61d6')
text="""TechMeCoding Python and scientific package acknowledgements
This software is based in part on the work of the Independent JPEG Group.
Portions of this software are copyright © 1996-2024 The FreeType Project (www.freetype.org). All rights reserved.
Pillow includes a subset of Aileron by Sora Sagano (CC0) and an Adobe/DEC Courier Bold fallback.
SQLite 3.39.0 is dedicated to the public domain. Doug Lea's dlmalloc is public domain (CC0). Zstandard uses its BSD licence.
See also CPython.txt, Pyodide.txt, WebNotices.txt and the app's ThirdPartyNotices.txt. Additional source notices are included for reference and do not imply that every optional component is in the package.
Pyodide and Hiwire are available under Mozilla Public License 2.0. See Pyodide.txt for its terms.
Pyodide 314.0.8 source and build patches https://github.com/pyodide/pyodide/tree/f37a18559ae11c5f371beb1c9462a13a663fc461
Hiwire source https://github.com/pyodide/hiwire/tree/6a1e67280a15d929ebeceee54a6358c9c8d5f697
"""
index=''
for k,b in sorted(data.items()):
 if k.endswith('vendored-meson/meson/packaging/License.rtf'):continue
 assert b'\0' not in b
 text+='\n===== '+k+' =====\n'+b.decode('utf-8')+'\n'
 index+=h(b)+'  '+k+'\n'
(out/'NativeNotices.txt').write_text(text)
(base/'notice-inputs.sha256').write_text(index)
print(len(data),len(text))
