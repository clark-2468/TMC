"""Run from the TMC root after staging. Keep the bundle private until rights review."""
import json, re, hashlib, pathlib, subprocess, tarfile, io, gzip
P=pathlib.Path
root=P(__file__).parent
app=root/'configured/app'
d=root/'supplement'
d.mkdir(exist_ok=True)
deps=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {getFlatProductionDependencies as deps} from "./build/lib/dependencies.ts";console.log(JSON.stringify(deps(process.cwd()+"/remote/web")))']))
notices=[]
for x in deps:
 p=P(x['source'])
 j=json.load(open(p/'package.json'))
 name=j['name']
 dest=app/'node_modules'/name
 matches=[q for q in dest.rglob('*') if q.is_file()]
 if not matches:continue
 files=sorted(f for f in p.iterdir() if f.is_file() and re.match('licen[cs]e|copying|notice|copyright|thirdparty|contributors',f.name,re.I))
 print(name,len(matches),j['license'],[f.name for f in files])
 notices.append(f"\n===== {name} {j['version']} ({j['license']}) =====\n")
 if name=='@xterm/addon-serialize':
  src=(p/'src/SerializeAddon.ts').read_text()
  assert 'Copyright (c) 2019 The xterm.js authors' in src and '@license MIT' in src
  notices.append('Copyright (c) 2019 The xterm.js authors. All rights reserved.\nMIT terms reproduced from the xterm.js package.\n')
  files=[P('remote/web/node_modules/@xterm/xterm/LICENSE')]
 assert files
 for f in files:notices.append('\n'+f.name+'\n'+f.read_text())
 if name=='jschardet':
  assert (dest/'dist/jschardet.min.js').read_bytes()==(p/'dist/jschardet.min.js').read_bytes()
  notices.append('TMC loads the unmodified jschardet library separately for encoding detection. Its source and build instructions are in jschardet-3.1.4.tar.gz alongside this notice. You may modify and replace the library and reverse engineer for debugging those changes. See package.json for the dist command. In a local copy replace node_modules/jschardet/dist/jschardet.min.js in the app root with the rebuilt compatible file.\n')
  with gzip.GzipFile(filename='',mode='wb',fileobj=(d/'jschardet-3.1.4.tar.gz').open('wb'),mtime=0) as g,tarfile.open(fileobj=g,mode='w') as tar:
   for f in sorted(p.rglob('*')):
    if not f.is_file() or 'node_modules' in f.relative_to(p).parts:continue
    info=tarfile.TarInfo('jschardet-3.1.4/'+str(f.relative_to(p)))
    info.size=f.stat().st_size
    tar.addfile(info,io.BytesIO(f.read_bytes()))
ext=[]
for path in sorted((app/'extensions').glob('*/package.json')):
 j=json.loads(path.read_text())
 assert j['publisher']=='vscode' and j['license']=='MIT' and P('extensions',path.parent.name,'package.json').exists()
 ext.append(j['publisher']+'.'+j['name']+' '+j['version'])
print(len(ext),'extensions')
(d/'WebNotices.txt').write_text('TechMeCoding uses Code - OSS. See LICENSE.txt and ThirdPartyNotices.txt in the app root.\nBuilt-in extensions under the same MIT licence, subject to separate third-party terms\n'+'\n'.join(ext)+'\nCodicons by Microsoft, https://github.com/microsoft/vscode-codicons, CC BY 4.0 for icons and MIT for code.\n'+''.join(notices))
