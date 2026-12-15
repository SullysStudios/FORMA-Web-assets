// Exercise the real checks in an isolated Chromium run. Never alter the working dist.
import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,delimiter,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

const dir=mkdtempSync(join(tmpdir(),'evidence-negative-'))
const read=file=>readFileSync(join(dir,file),'utf8')
function change(file,find,replacement){
 const before=read(file),after=before.replace(find,replacement)
 assert.notEqual(before,after,'Missing fixture target in '+file)
 writeFileSync(join(dir,file),after)
}

try{
 for(const folder of ['scripts','dist','schema']){
  cpSync(folder,join(dir,folder),{recursive:true,filter:file=>!file.endsWith('.zip')&&!file.endsWith('/evidence')})
 }
 // Keep controls independent. The round-trip fixture still validates on its own.
 change('dist/tools.js',"if(format==='json')",`if(c.id===6){
  if(format==='embed')return ''
  if(format==='json')c={...c,speed:2}
 }
 if(format==='json')`)
 change('dist/tools.js','label();if(slot)slot.appendChild(control)',`label();if(slot)slot.appendChild(control)
 if(o.id===6){
  console.error('Deliberate evidence error')
  control.hidden=true
  setInterval(()=>{
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='rgb('+crypto.getRandomValues(new Uint8Array(3)).join(',')+')'
   ctx.fillRect(0,0,canvas.width,canvas.height)
  },40)
 }`)
 change('dist/t/glyph-storm.html',/ lang="[^"]+"/,'')
 const registry=JSON.parse(read('dist/registry.json'))
 registry.templates.find(t=>t.id===7).defaults.speed=100
 writeFileSync(join(dir,'dist/registry.json'),JSON.stringify(registry))
 change('dist/components.js','seek(value,progress,now){',`seek(value,progress,now){
 if(o.id===8&&innerWidth===390)throw Error('Deliberate cost failure')
 if(o.id===6){
  c.fillStyle='rgb('+crypto.getRandomValues(new Uint8Array(3)).join(',')+')'
  c.fillRect(0,0,canvas.width,canvas.height)
  return
 }`)
 const child=spawnSync(process.execPath,['scripts/evidence.mjs','--browser','chromium','--ids','6,7,8','--out','results'],{cwd:dir,stdio:'inherit',env:{...process.env,NODE_PATH:[resolve('node_modules'),process.env.NODE_PATH].filter(Boolean).join(delimiter)}})
 if(child.error)throw child.error
 assert.equal(child.status,1,'Broken fixtures should fail the deterministic gate')
 const failures={6:['determinism','reducedMotion','pause','errors','axe','weight','roundTrip'],7:['spec'],8:['frameCost']}
 for(const [id,keys] of Object.entries(failures)){
  const checks=JSON.parse(read('results/'+id+'.json')).browsers.chromium.checks
  for(const key of keys)assert.equal(checks[key].pass,false,'Broken '+key+' passed for '+id)
  if(id==='6'){
   assert.equal(checks.spec.pass,true,'Valid original config must pass')
   assert.equal(checks.reducedMotion.preference,false,'Injected animation should defeat system preference')
   assert.equal(checks.weight.embed,0)
   assert(checks.weight.html>0)
   assert(checks.errors.messages.includes('Deliberate evidence error'))
   assert(checks.axe.violations.includes('html-has-lang'))
   assert.equal(checks.determinism.hashes.length,3)
  }
  if(id==='8')assert.match(checks.frameCost.error,/Deliberate cost failure/)

 }
 const validation=spawnSync(process.execPath,['scripts/check-evidence.mjs','results'],{cwd:dir,stdio:'inherit'})
 assert.equal(validation.status,0,'Measured failures must still be valid evidence')
 console.log('Chromium detected deliberate failures in all nine evidence checks.')
}finally{
 rmSync(dir,{recursive:true,force:true})
}
