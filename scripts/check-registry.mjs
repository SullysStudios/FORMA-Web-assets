import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
process.chdir(new URL('../dist', import.meta.url).pathname)
const essentialSlugs=new Set(new Function(fs.readFileSync('essentials.js','utf8')+'\n'+fs.readFileSync('essentials-plus.js','utf8')+'\nreturn essentials')().map(e=>e.slug))
const catalog=JSON.parse(fs.readFileSync('registry.json'))
assert.equal(new Set(catalog.templates.map(t=>t.slug)).size,catalog.templates.length)
for(const slug of Object.keys(JSON.parse(fs.readFileSync('pairs.json','utf8'))))assert.ok(catalog.templates.some(t=>t.slug===slug),'pairs.json names unknown template '+slug)
for(const entry of catalog.templates){
 const mod=await import(pathToFileURL(entry.module))
 assert.deepEqual(mod.preset,entry.defaults)
 assert.equal(typeof mod.mount,'function')
 assert.ok(fs.existsSync(entry.thumbnail))
 for(const e of entry.essentials||[])assert.ok(essentialSlugs.has(e),entry.slug+' pairs with unknown essential '+e)
}
const code=['presets','lissome','components','scenes','spectra','player','portable','spec','font'].map(id=>fs.readFileSync(id+'.js','utf8')).join('\n')
const {pose,starters,portable,readScene,fromSpec,elementLayer}=new Function(code+'\nreturn {pose,starters,portable,readScene,fromSpec,elementLayer}')()
const scene=starters()[0],l=scene.layers[0]
l.ease='Custom';l.curve=[.4,0,.6,1];l.keys[1].dx=100
assert.ok(Math.abs(pose(l,2).dx-50)<.01)
l.curve=[.15,.96,.6,1]
assert.ok(pose(l,2).dx>80)
for(let id of [29,40,45,50])scene.layers.push(elementLayer(id))
assert.deepEqual(fromSpec(JSON.parse(portable(scene,'json'))).scene,scene)
const page=portable(scene,'html')
assert(page.includes('function usesMesh(')&&page.includes('function Forma(')&&page.includes('function Studio('))
assert(page.includes(pose.toString()))
l.curve=[-4,0,1,7];assert.throws(()=>fromSpec(JSON.parse(portable(scene,'json'))))
console.log(catalog.templates.length+' module imports and thumbnails verified. Custom curves, bounds and mixed scene exports passed.')

// The expansion is append-only. A repeated image or reason should be reviewed.
{
 const additions=catalog.templates.slice(240,680)
 const sections=new Map()
 const covers=new Set()
 for(const t of additions){
  assert(!t.retired && t.reason?.length>34,t.slug)
  sections.set(t.group,1+(sections.get(t.group)||0))
  covers.add(fs.readFileSync(t.thumbnail,'base64'))
 }
 assert.equal(sections.size,22)
 for(const [name,count] of sections)assert.equal(count,20,name)
 assert.equal(covers.size,440)
 assert.equal(new Set(additions.map(t=>t.reason)).size,440)
}
