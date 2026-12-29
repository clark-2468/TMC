const output='TMC-reduced'
const names=Object.keys(pins)
const verify=(parent,key)=>{
 for(const name of names){
  const rows=inventory(path.join(parent,name)).sort()
  requireMatch(hash(rows.join(''))===pins[name][key], 'Mismatch in '+name+' ('+key+')')
  console.log('Verified',key,name,rows.length)
 }
}
requireMatch(process.argv.length===3 && ['prepare','verify'].includes(process.argv[2]),'Use prepare or verify')
requireMatch(path.resolve(process.cwd())===__dirname,'Run in the folder containing this script')
if (process.argv[2]==='prepare'){
 requireMatch(!fs.existsSync(output),'TMC-reduced already exists. Keep existing files and use a clean directory.')
 verify('.', 'before')
 const work=fs.mkdtempSync('tmc-private-')
 for (const name of names) {
  for(const row of inventory(name)) {
   const file=row.split('\t')[0]
   const entry=Object.hasOwn(changes[name],file) ? changes[name][file] : undefined
   if(entry===null)continue
   const src=path.join(name,file), dest=path.join(work,name,file)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   if(entry===undefined) fs.copyFileSync(src,dest,fs.constants.COPYFILE_EXCL)
   else if(entry==='picker'){
    const parts=fs.readFileSync(src,'utf8').split('["numpy","pandas","scipy","matplotlib","scikit-learn","openpyxl","sympy"]')
    requireMatch(parts.length===2,'Unexpected package selector')
    fs.writeFileSync(dest,parts.join('["numpy","pandas","openpyxl","sympy"]'),{flag:'wx'})
   } else {
    const b=require('node:zlib').inflateSync(Buffer.from(extra[entry],'base64'))
    requireMatch(hash(b)===entry,'Notice or entry file differs')
    fs.writeFileSync(dest,b,{flag:'wx'})
   }
  }
 }
 verify(work,'after')
 fs.renameSync(work,output)
}
requireMatch(!fs.lstatSync(output).isSymbolicLink(),'Unexpected link')
requireMatch(fs.readdirSync(output).sort().join(',')==='app,recovery,runner','Unexpected directory contents')
verify(output,'after')
console.log('Private candidate verified. Deployment remains on hold.')
