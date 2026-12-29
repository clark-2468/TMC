import json,urllib.request as u
repo='emscripten/emsdk'
t=json.load(u.urlopen(f'https://auth.docker.io/token?service=registry.docker.io&scope=repository:{repo}:pull'))['token']
def get(path):return u.urlopen(u.Request(f'https://registry-1.docker.io/v2/{repo}/'+path,headers={'Authorization':'Bearer '+t,'Accept':'application/vnd.oci.image.index.v1+json,application/vnd.docker.distribution.manifest.list.v2+json,application/vnd.docker.distribution.manifest.v2+json,application/vnd.oci.image.manifest.v1+json'}))
m=json.load(get('manifests/5.0.3'))
if 'manifests' in m:m=json.load(get('manifests/'+next(i['digest'] for i in m['manifests'] if i['platform']['architecture']=='amd64')))
assert m["layers"][1]["digest"]=="sha256:64e5b7db9dac16de7de20906560aa2719c93fe3b7a00bed91f9c0dc311acd092"
print([(i['size'],i['digest']) for i in m['layers']])
import sys,hashlib
for n in sys.argv[1:]:
 d=m['layers'][int(n)]['digest']
 h=hashlib.sha256()
 with get('blobs/'+d) as r,open(n+'.tgz','wb') as o:
  while b:=r.read(1024**2):h.update(b);o.write(b)
 assert h.hexdigest()==d[7:]
