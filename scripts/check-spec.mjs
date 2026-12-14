// Keeps schema/forma-spec.v1.json in step with the runtime validators.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const schema=JSON.parse(readFileSync('schema/forma-spec.v1.json','utf8'))
const js=n=>readFileSync('dist/'+n+'.js','utf8')
const src=['presets','forma','components','spectra','scenes','gltf','portable','spec'].map(js).join('\n')
const F=new Function('structuredClone',src+'\nreturn {setup,presets,starters,validate,readScene,toSpec,fromSpec,FORMA_SPEC,usesMesh}')(structuredClone)

// Minimal JSON Schema subset: the keywords this schema uses.
function check(s,v,path='$'){
 if(s.$ref)return check(s.$ref.split('/').slice(1).reduce((o,k)=>o[k],schema),v,path)
 const errs=[],bad=m=>errs.push(path+' '+m)
 const t=Array.isArray(v)?'array':v===null?'null':typeof v
 if(s.type){const ok=s.type==='integer'?Number.isInteger(v):s.type==='number'?Number.isFinite(v):s.type===t;if(!ok)return [path+' type '+s.type]}
 if('const' in s&&v!==s.const)bad('const')
 if(s.enum&&!s.enum.includes(v))bad('enum')
 if(typeof v==='number'){if(s.minimum!==undefined&&v<s.minimum)bad('minimum');if(s.maximum!==undefined&&v>s.maximum)bad('maximum')}
 if(typeof v==='string'){if(s.maxLength!==undefined&&v.length>s.maxLength)bad('maxLength');if(s.pattern&&!new RegExp(s.pattern).test(v))bad('pattern')}
 if(Array.isArray(v)){if(s.maxItems!==undefined&&v.length>s.maxItems)bad('maxItems');if(s.minItems!==undefined&&v.length<s.minItems)bad('minItems');if(s.items)v.forEach((x,i)=>errs.push(...check(s.items,x,path+'['+i+']')))}
 if(t==='object'){for(const k of s.required||[])if(!(k in v))bad('required '+k);for(const [k,p] of Object.entries(s.properties||{}))if(k in v)errs.push(...check(p,v[k],path+'.'+k))}
 if(s.anyOf&&!s.anyOf.some(o=>!check(o,v,path).length))bad('anyOf')
 if(s.oneOf&&s.oneOf.filter(o=>!check(o,v,path).length).length!==1)bad('oneOf')
 return errs
}
const ok=doc=>check(schema,doc)
const runtime=f=>{try{f();return true}catch{return false}}

// 1. Every template's defaults: schema-valid, runtime-valid, lossless round trip.
const n=F.presets.length
for(let id=0;id<n;id++){
 const c=F.setup(id),doc=F.toSpec(c)
 assert.deepEqual(ok(doc),[],'template '+id)
 assert.equal(doc.spec,F.FORMA_SPEC)
 const back=F.fromSpec(JSON.parse(JSON.stringify(doc)))
 assert.deepEqual(back.template,F.validate(structuredClone(c)),'round trip '+id)
 assert.deepEqual(F.fromSpec(structuredClone(c)).template,back.template,'legacy migration '+id)
}
// 2. Starter scenes (saved-project fixtures).
const scenes=F.starters()
for(const s of scenes){
 const doc=F.toSpec(s)
 assert.equal(doc.kind,'scene')
 assert.deepEqual(ok(JSON.parse(JSON.stringify(doc))),[],'scene '+s.name)
 assert.deepEqual(F.fromSpec(JSON.parse(JSON.stringify(doc))).scene,F.readScene(structuredClone(s)))
}
// 3. Schema and runtime agree on bad inputs.
const base=F.setup(5)
const mutations={density:5,finish:41,rig:2.5,angle:181,tint:'red',frameCap:20,speed:3,scale:39,quality:2,font:'<b>',text:'x'.repeat(251),
 images:Array(8).fill(''),track:[[1,2]],material:1.5,physics:8,interactive:'yes',reverse:1}
for(const [k,v] of Object.entries(mutations)){
 const c={...structuredClone(base),[k]:v}
 assert(ok(F.toSpec(c)).length>0,'schema accepted bad '+k)
 assert(!runtime(()=>F.fromSpec(c)),'runtime accepted bad '+k)
}
for(const [k,good,bad] of [['opacity',.5,2],['tracking',4,40],['weight',500,1000]]){
 assert.equal(F.fromSpec({...structuredClone(base),[k]:good}).template[k],good,k)
 assert(ok(F.toSpec({...structuredClone(base),[k]:bad})).length>0&&!runtime(()=>F.fromSpec({...structuredClone(base),[k]:bad})),k)
}
const badScene={...structuredClone(scenes[0]),driver:'Bounce'}
assert(ok(F.toSpec(badScene)).length>0&&!runtime(()=>F.fromSpec(badScene)),'bad scene driver')
// Shape source: plain solids on mesh templates only.
const meshId=35,flatId=10
assert(F.usesMesh(meshId)&&!F.usesMesh(flatId),'fixture ids')
for(const shape of ['sphere','cube','torus','cylinder','cone']){
 const c={...structuredClone(F.setup(meshId)),shape}
 assert.deepEqual(ok(F.toSpec(c)),[],'schema '+shape)
 assert.equal(F.fromSpec(JSON.parse(JSON.stringify(F.toSpec(c)))).template.shape,shape,'round trip '+shape)
}
for(const bad of ['pyramid','',3]){
 const c={...structuredClone(F.setup(meshId)),shape:bad}
 assert(ok(F.toSpec(c)).length>0&&!runtime(()=>F.fromSpec(c)),'bad shape '+bad)
}
assert(!runtime(()=>F.fromSpec({...structuredClone(F.setup(flatId)),shape:'cube'})),'shape on a 2D template')
// 4. Unknown versions and junk are refused.
assert(!runtime(()=>F.fromSpec({spec:'forma/2',kind:'template',template:base})))
assert(!runtime(()=>F.fromSpec({hello:1})))
assert(ok({spec:'forma/1',kind:'template'}).length>0)
console.log('Forma spec v1: '+n+' templates, '+scenes.length+' scenes, '+Object.keys(mutations).length+' rejection cases agree with runtime.')
