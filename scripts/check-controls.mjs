// S1-C2: the per-template `controls` matrix in registry.json. Needs no canvas: scripts/controls.cjs measures,
// this checks the committed result is complete, valid against the spec schema and consistent with the engine rules.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const schema=json('schema/forma-spec.v1.json').$defs.controls,matrix=json('dist/controls.json'),web=json('dist/registry.json'),mcp=json('mcp/snapshot/catalogue.json')
const P=new Function(readFileSync('dist/presets.js','utf8')+'\nreturn {presets,setup,usesMesh}')()
const order=schema.items.enum
assert.deepEqual(matrix.controls,order,'controls.json and the schema list the same controls in the same order')
assert.equal(web.templates.length,P.presets.length)
assert.deepEqual(Object.keys(matrix.templates).sort(),web.templates.map(t=>t.slug).sort(),'one entry per template, no strays')
let counts=Object.fromEntries(order.map(k=>[k,0]))
for(const t of web.templates){
 const c=t.controls
 // Schema: an array of known controls, no repeats, in the published order.
 assert(Array.isArray(c)&&c.length<=schema.maxItems&&new Set(c).size===c.length&&c.every(k=>schema.items.enum.includes(k)),t.slug+' controls')
 assert.deepEqual(c,order.filter(k=>c.includes(k)),t.slug+' controls are in published order')
 assert.deepEqual(c,matrix.templates[t.slug],t.slug+' registry matches controls.json (run npm run build)')
 assert.deepEqual(mcp.templates[t.id].controls,c,t.slug+' MCP snapshot matches (run npm run sync:mcp)')
 // The only engine rule that is not a measurement: shape needs the 3D engine.
 assert(!c.includes('shape')||P.usesMesh(t.id),t.slug+': shape is for 3D templates only')
 for(const k of c)counts[k]++
}
// Pinned results. Every other control applies to every template, so a matrix that quietly lost entries (or gained
// them everywhere) fails here. Changing one is a deliberate act: re-measure with scripts/controls.cjs, review, update.
const lacking=k=>web.templates.filter(t=>!t.controls.includes(k)).map(t=>t.slug).sort()
assert.deepEqual(lacking('colour'),['bauhaus-beat','blueprint','deco-sunburst','star-rating'],'fixed palettes with no significant tint response')
assert.deepEqual(lacking('speed'),['product-status','programme-ledger'],'subtle motion below the speed measurement threshold')
for(const k of ['intensity','personality','brand'])assert.deepEqual(lacking(k),[],k+' applies to every template')
const shaped=web.templates.filter(t=>t.controls.includes('shape'))
assert.equal(shaped.length,28,'shape: every mesh template and no other')
assert.deepEqual(shaped.map(t=>t.slug).sort(),web.templates.filter(t=>P.usesMesh(t.id)).map(t=>t.slug).sort(),'shape matches usesMesh')
// Spot checks of the shape of the data a consumer sees.
const by=Object.fromEntries(web.templates.map(t=>[t.slug,t.controls]))
assert.deepEqual(by['liquid-knot'],order,'Liquid Knot responds to all six')
assert.deepEqual(by['deco-sunburst'],['speed','intensity','personality','brand'])
assert(by['layer-ascent'].includes('speed'),'scroll templates still warp their scroll by speed')
console.log('Controls matrix: '+web.templates.length+' templates, '+order.length+' controls ('+order.map(k=>k+' '+counts[k]).join(', ')+'). Registry, controls.json and MCP agree; pinned results hold.')
