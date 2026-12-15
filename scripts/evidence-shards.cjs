// Split live IDs deterministically and combine independent browser outputs by ID.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const live=require('../dist/registry.json').templates.filter(t=>!t.retired)
const browsers=['chromium','firefox','webkit']
function shard(rows,index,count){
 assert(Number.isInteger(index)&&Number.isInteger(count)&&index>=0&&index<count&&count<=rows.length,'Bad shard')
 return rows.filter((_,i)=>i%count===index).map(t=>t.id)
}
function collect(root,out,rows=live){
 const results=new Map(),hashes=new Set()
 for(const folder of fs.readdirSync(root).sort()){
  const dir=path.join(root,folder)
  for(const file of fs.readdirSync(dir).sort()){
   const row=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'))
   const {id,slug,browsers:runs,...identity}=row
   assert(file===id+'.json'&&rows.some(t=>t.id===id&&t.slug===slug),'Unexpected result '+file)
   hashes.add(row.engineHash)
   const current=results.get(id)??{id,slug,...identity,browsers:{}}
   assert.deepEqual({...current,browsers:{}},{...row,browsers:{}},'Inconsistent measurement identity '+file)
   for(const [name,run] of Object.entries(runs)){
    assert(browsers.includes(name)&&run.browser===name&&!current.browsers[name],'Invalid or duplicate '+file+' '+name)
    current.browsers[name]=run
   }
   results.set(id,current)
  }
 }
 assert.equal(hashes.size,1,'Expected exactly one engine hash')
 assert(!fs.existsSync(out)||!fs.readdirSync(out).length,'Use an empty destination')
 fs.mkdirSync(out,{recursive:true})
 const missing=[]
 for(const {id} of rows){
  const row=results.get(id)
  for(const b of browsers)if(!row?.browsers[b])missing.push(id+'/'+b)
  if(row)fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(row,null,2)+'\n')
 }
 return missing
}
if(require.main===module){
 const [cmd,a,b]=process.argv.slice(2)
 if(cmd==='ids')console.log(shard(live,Number(a),Number(b)).join(','))
 else if(cmd==='collect'){
  const missing=collect(a,b)
  if(missing.length){console.error('Missing results: '+missing.join(', '));process.exitCode=1}
 }else throw Error('Expected ids INDEX COUNT or collect DIR OUT')
}
module.exports={collect,shard}
