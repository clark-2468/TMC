import json,hashlib,base64,zlib
from pathlib import Path as P
def digest(b):return hashlib.sha256(b).hexdigest()
def info(root,site):
 a=json.loads((root/'release.json').read_text())['files']
 return {k.split('/',1)[1]:v['sha256'] for k,v in a.items() if k.startswith(site+'/')}
expected={}
changes={}
bytesById={}
for name,mode,site in [('app','configured','app'),('runner','configured','runner'),('recovery','recovery','app')]:
 old=info(P('../pages/ready')/mode,site)
 new=info(P(mode),site)
 assert set(new)<=set(old)
 def tree(o):return digest(''.join(k+'\t'+v+'\n' for k,v in sorted(o.items())).encode())
 expected[name]=dict(before=tree(old),after=tree(new))
 edits={}
 for k in old:
  if k not in new:edits[k]=None
  elif old[k]!=new[k]:
   if k.endswith('.js') and k!='start.js':edits[k]='picker'
   else:
    bytesById[new[k]]=base64.b64encode(zlib.compress((P(mode)/site/k).read_bytes(),9)).decode()
    edits[k]=new[k]
 changes[name]=edits
prefix=P('../pages/windows/verify.cjs').read_text()
s=prefix[:prefix.index('const expected')]+prefix[prefix.index('const hash ='):prefix.index('const mode =')]
s=s.replace('Only reads local files.', 'Verifies the original folders and creates a separate reduced copy.')
s+="const pins="+json.dumps(expected,indent=2)+"\nconst changes="+json.dumps(changes,indent=2)+"\nconst extra="+json.dumps(bytesById)+"\n"
s+=P('apply-template.cjs').read_text()
P('TMC-reduced.cjs').write_text(s)
print(expected)
