const {collect,shard}=require('./evidence-shards.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'evidence-shards-'))
try{
 const rows=Array.from({length:19},(_,id)=>({id,slug:'slug-'+id}))
 const ids=Array.from({length:8},(_,i)=>shard(rows,i,8)).flat().sort((a,b)=>a-b)
 assert.deepEqual(ids,rows.map(t=>t.id))
 const dir=tmp+'/source',write=(name,browser,engineHash='abc')=>{
  fs.mkdirSync(dir+'/'+name,{recursive:true})
  fs.writeFileSync(dir+'/'+name+'/0.json',JSON.stringify({...rows[0],engineHash,browsers:{[browser]:{browser}}}))
 }
 write('a','chromium')
 assert.deepEqual(collect(dir,tmp+'/partial',[rows[0]]),['0/firefox','0/webkit'])
 write('b','firefox');write('c','webkit')
 assert.deepEqual(collect(dir,tmp+'/complete',[rows[0]]),[])
 assert.equal(Object.keys(require(tmp+'/complete/0.json').browsers).length,3)
 write('c','webkit','stale')
 assert.throws(()=>collect(dir,tmp+'/bad',[rows[0]]),/identity/)
 write('c','firefox')
 assert.throws(()=>collect(dir,tmp+'/bad',[rows[0]]),/duplicate/)
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
