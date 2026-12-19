// Keeps schema/forma-spec.v1.json in step with the runtime validators.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const schema=JSON.parse(readFileSync('schema/forma-spec.v1.json','utf8'))
const js=n=>readFileSync('dist/'+n+'.js','utf8')
const src=['presets','lissome','components','spectra','scenes','gltf','player','portable','spec'].map(js).join('\n')
const F=new Function('structuredClone',src+'\nreturn {setup,presets,starters,validate,readScene,toSpec,fromSpec,portable,LISSOME_SPEC,usesMesh}')(structuredClone)
// The Library's own export function, evaluated the way the shipped page loads it.
const tools=js('tools')
const L=new Function('structuredClone',['presets','components','lissome','spec'].map(js).join('\n')+'\n'+tools.slice(0,tools.indexOf('function encodeFile'))+tools.slice(tools.indexOf('function mountTemplate'),tools.indexOf('function current'))+tools.slice(tools.indexOf('function validate'),tools.indexOf('function importPreset'))+'\nreturn {output,validate,fromSpec,toSpec,setup}')(structuredClone)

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
 assert.equal(doc.spec,F.LISSOME_SPEC)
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
assert(!runtime(()=>F.fromSpec({spec:'lissome/2',kind:'template',template:base})))
assert(!runtime(()=>F.fromSpec({hello:1})))
assert(ok({spec:'forma/1',kind:'template'}).length>0)

// 5. Writers: every file a surface saves is a schema-valid envelope that reads back unchanged.
for(let id=0;id<n;id++){
 const text=L.output(L.setup(id),'json'),doc=JSON.parse(text)
 assert.deepEqual(ok(doc),[],'Library export '+id)
 assert.deepEqual([doc.spec,doc.kind,'lissome' in doc,'options' in doc],[F.LISSOME_SPEC,'template',false,false],'Library envelope '+id)
 assert.deepEqual(L.fromSpec(doc).template,L.validate(L.setup(id)),'Library round trip '+id)
 assert.equal(L.output(L.setup(id),'json'),text,'deterministic '+id)
}
for(const s of scenes){
 const doc=JSON.parse(F.portable(s,'json'))
 assert.deepEqual(ok(doc),[],'Composer export '+s.name)
 assert.equal(doc.kind,'scene')
 assert.deepEqual(F.fromSpec(doc).scene,F.readScene(structuredClone(s)),'Composer round trip '+s.name)
 assert(F.portable(s,'html').includes('"version": 3'),'runtime exports still carry the bare scene')
}
// 6. Builder pages are a third kind.
const page={title:'Launch page',sync:true,accent:'#112233',bg:'#445566',pages:scenes.slice(0,3).map(s=>structuredClone(s))}
const pageDoc=JSON.parse(JSON.stringify(F.toSpec(page)))
assert.equal(pageDoc.kind,'project')
assert.deepEqual(ok(pageDoc),[],'page envelope')
assert.deepEqual(F.fromSpec(pageDoc).project,{...page,pages:page.pages.map(s=>F.readScene(structuredClone(s)))},'page round trip')
assert.deepEqual(F.fromSpec(JSON.parse(JSON.stringify(page))).project,F.fromSpec(pageDoc).project,'bare page migrates')
const early={pages:[structuredClone(scenes[0])]}
assert.deepEqual([F.fromSpec(early).project.title,F.fromSpec(early).project.accent,F.fromSpec(early).project.bg,F.fromSpec(early).project.sync],['My landing page','#ba9bff','#0d0c13',false],'page defaults')
assert.equal(F.fromSpec({...page,pages:[]}).project.pages.length,0,'empty page is valid')
const brokenScene={...structuredClone(scenes[0]),driver:'Bounce'}
for(const [name,bad] of Object.entries({accent:{...page,accent:'red'},bg:{...page,bg:'#12345'},title:{...page,title:'x'.repeat(91)},sync:{...page,sync:'yes'},section:{...page,pages:[brokenScene]}})){
 assert(ok(F.toSpec(bad)).length>0,'schema accepted bad page '+name)
 assert(!runtime(()=>F.fromSpec(F.toSpec(bad))),'runtime accepted bad page '+name)
}
assert(!runtime(()=>F.fromSpec({spec:'forma/1',kind:'project'})),'project body required')
const cfg0=F.setup(12)
// Older builders were lenient; bare page files keep that, envelopes do not.
const lax=F.fromSpec({title:'x'.repeat(120),accent:null,bg:'red',pages:[]}).project
assert.deepEqual([lax.title.length,lax.accent,lax.bg],[90,'#ba9bff','#0d0c13'],'legacy page leniency')
assert.equal(F.fromSpec({title:null,pages:[]}).project.title,'My landing page')
assert.equal(F.fromSpec({pages:Array(150).fill(scenes[0])}).project.pages.length,150,'no section cap')
assert(!runtime(()=>F.fromSpec({spec:'forma/1',kind:'project',project:{title:'x'.repeat(91),pages:[]}})),'envelope stays strict')
// Library files from before saved empty image slots as null.
assert.deepEqual(F.fromSpec({forma:2,options:{...cfg0,images:[null,null]}}).template.images,['',''],'null image slots')
assert.deepEqual(F.fromSpec({spec:'forma/1',kind:'template',template:{...cfg0,images:[null]}}).template.images,[''])
// A scene that carries stray keys is still a scene.
assert.equal(F.toSpec({...scenes[0],pages:'x',options:{}}).kind,'scene')
assert(ok({spec:'forma/1',kind:'project'}).length>0)
// 7. Every older shape still imports and migrates to the same envelope.
const cfg=F.setup(12),legacy={'bare config':cfg,'Library export':{forma:2,template:'x',options:cfg},'options only':{options:cfg}}
for(const [name,file] of Object.entries(legacy)){
 const doc=F.toSpec(JSON.parse(JSON.stringify(file)))
 assert.deepEqual(doc,{spec:'forma/1',kind:'template',template:cfg},name)
 assert.deepEqual(F.fromSpec(file).template,F.validate(structuredClone(cfg)),name)
}
assert.deepEqual(F.toSpec(scenes[0]),{spec:'forma/1',kind:'scene',scene:scenes[0]},'bare scene')
assert.deepEqual(F.toSpec(page).project,page,'bare page')
assert.equal(F.toSpec(pageDoc),pageDoc,'an envelope is not wrapped twice')
// 8. Junk, unknown kinds and future versions are refused, never guessed at.
for(const junk of [null,[],'forma/1',7,{spec:'forma/1',kind:'widget',widget:{}},{spec:'lissome/2',kind:'scene',scene:scenes[0]},{forma:3,options:cfg},{pages:'none'},{options:{}}])assert(!runtime(()=>F.fromSpec(junk)),'accepted '+JSON.stringify(junk))
console.log('Lissome spec v1: '+n+' templates, '+scenes.length+' scenes, pages, '+Object.keys(mutations).length+' rejection cases agree with runtime; Library and Composer exports round-trip; 3 legacy shapes migrate.')
