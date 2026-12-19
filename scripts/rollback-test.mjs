// Offline two-build rehearsal. No writes to either release and no remote requests.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {resolve} from 'node:path'
import {once} from 'node:events'
const args=process.argv.slice(2)
assert.equal(args.length,2,'Pass the previous and candidate dist directories')
const [previous,candidate]=args.map(dir=>resolve(dir))
assert.notEqual(previous,candidate)
const digest=data=>createHash('sha256').update(data).digest('hex')
const routes=['index.html','library.html','composer.html','builder.html','registry.json','app.js','tools.js']
let current=previous
const server=createServer(async(req,res)=>{
 const route=req.url.slice(1)
 if(!routes.includes(route)&&!['forma.js','lissome.js'].includes(route)){res.writeHead(404).end();return}
 try{const body=await readFile(resolve(current,route));res.writeHead(200,{'Cache-Control':'no-store'});res.end(body)}
 catch{res.writeHead(404).end()}
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
async function inspect(root){
 current=root
 const checks={}
 const html=await readFile(resolve(root,'index.html'),'utf8')
 const engine=root===previous&&html.includes('src="forma.js"')?'forma.js':'lissome.js'
 for(const route of [...routes,engine]){
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/'+route,{redirect:'error'})
  assert.equal(r.status,200,route)
  const bytes=Buffer.from(await r.arrayBuffer())
  assert(bytes.length,route)
  checks[route]=digest(bytes)
  assert.equal(checks[route],digest(await readFile(resolve(root,route))))
 }
 const {templates}=JSON.parse(await readFile(resolve(root,'registry.json'),'utf8'))
 assert(templates.length>0)
 const slugs=templates.map(({id,slug},i)=>{assert.equal(i,id);return slug})
 assert.equal(new Set(slugs).size,slugs.length)
 const hash=digest(JSON.stringify(checks))
 console.log(templates.length+' templates · '+hash)
 return {hash,slugs}
}
try{
 const before=await inspect(previous),next=await inspect(candidate)
 assert.notEqual(before.hash,next.hash,'Use two different application builds')
 assert.deepEqual(next.slugs.slice(0,before.slugs.length),before.slugs,'Existing ID or share link changed')
 assert.deepEqual(await inspect(previous),before,'Rollback did not restore the previous release')
 console.log('Local previous → candidate → previous checks passed')
}finally{server.close()}
