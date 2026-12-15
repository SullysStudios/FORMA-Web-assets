// Offline validation for measured results. A failed check is valid evidence.
import assert from 'node:assert/strict'
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const schema=read('schema/evidence.v1.json')
const templates=read('dist/registry.json').templates

// Like check-spec.mjs, evaluate just the JSON Schema keywords used in this file.
function validate(s,value,path){
 if(s.$ref)return validate(schema.$defs[s.$ref.split('/').at(-1)],value,path)
 const type=value===null?'null':Array.isArray(value)?'array':typeof value
 if(s.type)assert(s.type==='integer'?Number.isInteger(value):s.type===type,path+' expected '+s.type)
 if(s.enum)assert(s.enum.includes(value),path+' outside enum')
 if('const' in s)assert.equal(value,s.const,path)
 if(type==='number'){
  assert(Number.isFinite(value),path)
  if('minimum' in s)assert(value>=s.minimum,path+' below minimum')
  if('maximum' in s)assert(value<=s.maximum,path+' above maximum')
 }
 if(type==='string'){
  if(s.minLength)assert(value.length>=s.minLength,path+' too short')
  if(s.pattern)assert.match(value,new RegExp(s.pattern),path)
  if(s.format==='date-time'){
   assert.match(value,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/i,path)
   assert(Number.isFinite(Date.parse(value)),path+' invalid timestamp')
  }
 }
 if(type==='array'){
  if(s.minItems)assert(value.length>=s.minItems,path+' too few items')
  if(s.maxItems)assert(value.length<=s.maxItems,path+' too many items')
  if(s.items)value.forEach((item,i)=>validate(s.items,item,path+'['+i+']'))
 }
 if(type==='object'){
  if(s.minProperties)assert(Object.keys(value).length>=s.minProperties,path+' empty')
  for(const key of s.required||[])assert(Object.hasOwn(value,key),path+' missing '+key)
  for(const [key,item] of Object.entries(value)){
   if(Object.hasOwn(s.properties||{},key))validate(s.properties[key],item,path+'.'+key)
   else assert(s.additionalProperties!==false,path+' unexpected '+key)
  }
 }
 if(s.anyOf)assert(s.anyOf.some(option=>{
  try{validate(option,value,path);return true}
  catch(err){if(err instanceof assert.AssertionError)return false;throw err}
 }),path+' expected measurements or an explicit error')
}

function check(doc,file){
 validate(schema,doc,file)
 const t=templates.find(t=>t.id===doc.id)
 assert(t&&!t.retired,file+' unknown or retired template')
 assert.equal(file,doc.id+'.json')
 for(const field of ['slug','name','group'])assert.equal(doc[field],t[field],file+' '+field)
 for(const [browser,result] of Object.entries(doc.browsers)){
  const at=file+' '+browser
  assert.equal(result.browser,browser,at)
  const {determinism,frameCost,weight,reducedMotion,axe,errors}=result.checks
  if(determinism.pass)assert.deepEqual(determinism.hashes,determinism.repeat,at+' inconsistent hashes')
  if(weight.pass)assert(weight.html>0&&weight.embed>0,at+' empty export')
  if(reducedMotion.pass)assert(reducedMotion.preference&&reducedMotion.attribute,at+' missing motion mode')
  if(axe.pass)assert.equal(axe.violations.length,0,at+' axe')
  if(errors.pass)assert.equal(errors.messages.length,0,at+' errors')
  for(const size of ['card','desktop']){
   const profile=frameCost[size]
   if(!profile)continue
   assert.equal(profile.throttle,browser==='chromium'&&size==='card'?4:1,at+' '+size+' throttle')
   for(const row of [profile,...profile.runs])assert(row.p50<=row.p95,at+' '+size+' invalid percentiles')
  }
 }
}

// Exercise the schema even in a checkout without any committed measurements.
const t=templates.find(t=>!t.retired)
const error={pass:false,error:'measurement unavailable'}
const checks=Object.fromEntries(schema.$defs.checks.required.map(k=>[k,error]))
const sample={id:t.id,name:t.name,slug:t.slug,group:t.group,kind:'3d',engineHash:'0'.repeat(64),
 browsers:{chromium:{browser:'chromium',version:'1',os:'test',webgl:{type:'unavailable',renderer:''},
 timestamp:'2026-01-01T00:00:00Z',checks}}}
check(sample,t.id+'.json')
for(const name of Object.keys(checks)){
 const broken=structuredClone(sample)
 delete broken.browsers.chromium.checks[name]
 assert.throws(()=>check(broken,t.id+'.json'),assert.AssertionError)
}
for(const bad of [{pass:true},{pass:false},{pass:true,html:0,embed:1},{pass:true,html:'1',embed:1}]){
 const broken=structuredClone(sample)
 broken.browsers.chromium.checks.weight=bad
 assert.throws(()=>check(broken,t.id+'.json'),assert.AssertionError)
}

const dir=process.argv[2]||'dist/evidence/data'
const files=existsSync(dir)?readdirSync(dir).filter(f=>f.endsWith('.json')):[]
if(process.argv[2])assert(files.length,'No JSON results at '+dir)
for(const file of files)check(read(join(dir,file)),file)
console.log('Evidence schema checks passed for '+files.length+' result files.')
