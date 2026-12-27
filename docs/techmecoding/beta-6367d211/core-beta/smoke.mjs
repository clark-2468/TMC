import {loadPyodide} from './configured/app/tmc-python/314.0.8/pyodide.mjs'
import {readFileSync} from 'node:fs'
const path=new URL('./configured/app/tmc-python/314.0.8/',import.meta.url).pathname
const py=await loadPyodide({indexURL:path, packageCacheDir:path})
await py.loadPackage(JSON.parse(readFileSync('keep.json','utf8')).map(n=>path+n))
const test=readFileSync('workbench.mts','utf8').split("'analysis.py': [").at(-1).split("'from pathlib import Path'")[0]
const script=[...test.matchAll(/'([^'\n]+)',/g)].map(m=>m[1]).join('\n')
if(!script.includes('sqlite3.connect'))throw Error('no checks')
py.runPython(script+'\nprint(sys.version, sqlite3.sqlite_version, pyexpat.version_info, compression.zstd.zstd_version_info,zlib.ZLIB_RUNTIME_VERSION, np.__version__,pd.__version__,sp.__version__)')
