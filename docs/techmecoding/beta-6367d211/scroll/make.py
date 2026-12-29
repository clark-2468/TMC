from pathlib import Path as P
import os,hashlib,json
root=P('../core-beta/configured')
dest=P('configured')
m=json.loads((root/'release.json').read_text())
key='app/out/vs/workbench/workbench.web.main.internal.js'
f=root/key
s=f.read_text()
assert hashlib.sha256(f.read_bytes()).hexdigest()==m['files'][key]['sha256']
helper=P('scroll.js').read_text()
changes=[
('this.root=_(e,T(".tmc-lesson"))','this.root=tmcNativePane(_(e,T(".tmc-lesson")))'),
('let e=_(o,T(".tmc-project-files"))','let e=tmcNativePane(_(o,T(".tmc-project-files")),this)'),
('T("ol.tmc-trace-lines",{"aria-label":','T("ol.tmc-trace-lines",{tabindex:"0","aria-label":'),
('ariaLabel:v,automaticLayout:!0,minimap:{enabled:!1},scrollBeyondLastLine:!1','ariaLabel:v,automaticLayout:!0,minimap:{enabled:!1},scrollBeyondLastLine:!1,scrollbar:{alwaysConsumeMouseWheel:!1}'),
('error:d(26502,null)',"""error:TGo.some(name=>this.output.includes(`ModuleNotFoundError: No module named '${name}'`))?"In Explorer, choose Run with Libraries or Record with Libraries and tick the missing library for this run.":d(26502,null)"""),
('var TGo=["numpy"',helper+'\nvar TGo=["numpy"')]
for a,b in changes:
 assert s.count(a)==1,a
 s=s.replace(a,b)
if not dest.exists():
 for path in m['files']:
  p=dest/path;p.parent.mkdir(parents=True,exist_ok=True)
  if path!=key:os.link(root/path,p)
p=dest/key
assert not p.exists() or p.stat().st_nlink==1
p.write_text(s)
m['files'][key]={'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
m['supplement']+=' Web-only native scrolling and library guidance update.'
(dest/'release.json').write_text(json.dumps(m,indent=2))
P('changes.json').write_text(json.dumps(changes))
print(m['files'][key])
