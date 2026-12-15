import fs from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(new URL('../dist',import.meta.url).pathname)
const js=n=>fs.readFileSync(n+'.js','utf8')
const tools=js('tools')
const source=['presets','tokens'].map(js).join('\n')+'\n'+tools.slice(tools.indexOf('const fileURL='),tools.indexOf('const isLink='))+tools.slice(tools.indexOf('function validate'),tools.indexOf('function importPreset'))
const {presets,setup,usesMesh,personalities,applyPersonality,applyBrand,validate,remixConfig}=new Function(source+'\nreturn {presets,setup,usesMesh,personalities,applyPersonality,applyBrand,validate,remixConfig}')()
const names=Object.keys(personalities)
assert.deepEqual(names,['calm','luxury','playful','bold'])
let checks=0
for(let id=0;id<presets.length;id++){
 const base=setup(id)
 for(const name of names){
  const out=applyPersonality(base,name)
  assert.notEqual(out,base)
  assert.deepEqual(validate(structuredClone(out)),out,presets[id][0]+' '+name)
  if(usesMesh(id))assert.equal(out.physics,base.physics)
  assert.equal(out.motion,base.motion);assert.equal(out.text,base.text);assert.equal(out.tint,base.tint)
  checks++
 }
 assert.deepEqual(applyPersonality(base,'unknown'),base)
 const branded=applyBrand(base,{tint:'#12AB34',font:'Inter'})
 assert.equal(branded.tint,'#12ab34');assert.equal(branded.font,'Inter')
 assert.deepEqual(validate(structuredClone(branded)),branded)
 assert.deepEqual(applyBrand(base,{tint:'red',font:'<script>'}),base)
}
let mixes=0
for(let id=0;id<presets.length;id++){
 const base=setup(id),tints=new Set()
 for(let seed=1;seed<=60;seed++){
  const out=remixConfig(base,seed*7919)
  assert.deepEqual(validate(structuredClone(out)),out,presets[id][0]+' seed '+seed)
  assert.deepEqual(remixConfig(base,seed*7919),out)
  assert.equal(out.text,base.text);assert.equal(out.motion,base.motion)
  if(usesMesh(id))assert.equal(out.physics,base.physics)
  tints.add(out.tint);mixes++
 }
 assert(tints.size>=6,presets[id][0]+' remix variety')
 const locked=remixConfig(base,42,{motion:true,finish:true,camera:true})
 assert.deepEqual(locked,base)
 const a=remixConfig(base,42),b=remixConfig(base,42,{finish:true})
 assert.equal(a.speed,b.speed);assert.equal(b.tint,base.tint)
}
console.log(checks+' personality configs and '+presets.length+' brand configs validated, '+mixes+' remixes deterministic and valid.')
