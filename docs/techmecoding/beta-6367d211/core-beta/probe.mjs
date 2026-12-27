import {loadPyodide} from './configured/app/tmc-python/314.0.8/pyodide.mjs'
const py=await loadPyodide({indexURL:new URL('./configured/app/tmc-python/314.0.8/',import.meta.url).pathname})
py.runPython(`
import sqlite3
c=sqlite3.connect(':memory:')
print(c.execute('select sqlite_source_id()').fetchone())
options={t[0] for t in c.execute('pragma compile_options')}
print(sorted(options))
assert 'OMIT_LOAD_EXTENSION' in options and not any('ENABLE_'+flag in options for flag in ['SESSION','FTS3','FTS4','FTS5','RTREE','PREUPDATE_HOOK'])
print(c.execute("select json_valid('[]'), sum(42)").fetchone())
`)
