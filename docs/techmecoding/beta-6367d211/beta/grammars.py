import json,re,subprocess,hashlib,tarfile,base64,io,concurrent.futures
from pathlib import Path
def fetch(url):
 return subprocess.check_output(['curl','--max-time','25','-fsSL',url])
def record(x):
 name,v=x
 if isinstance(v,dict):
  b=fetch(v['resolved'])
  assert base64.b64encode(hashlib.sha512(b).digest()).decode()==v['integrity'].split('sha512-')[1]
  with tarfile.open(fileobj=io.BytesIO(b)) as t:
   data=t.extractfile(next(m for m in t if re.match(r'^package/licen[cs]e(\.\w+)?$',m.name,re.I))).read()
  label=name+' '+v['version']
 else:
  data=fetch('https://raw.githubusercontent.com/'+name+'/'+v+'/LICENSE')
  label=name+' '+v
 print(label,data[:38])
 Path(name.split('/')[-1]+'.txt').write_bytes(data)
 return label+'\n'+data.decode()
a=[(k[13:],v) for k,v in json.load(open('tslock.json'))['packages'].items() if k.startswith('node_modules/tree-sitter-') and k.count('/')==1 and not k.endswith('-cli')]
a+=re.findall(r"repo: 'https://github.com/([^']+)',\s+sha: '([^']+)'",open('main.ts').read())
a.append(('tree-sitter/tree-sitter','v0.25.10'))
with concurrent.futures.ThreadPoolExecutor(5) as pool:
 texts=list(pool.map(record,a))
Path('grammars.txt').write_text('\n\n'.join(texts))
