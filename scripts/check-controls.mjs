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
 // Engine rules the measurement must agree with.
 const scroll=P.setup(t.id).motion===3
 assert.equal(c.includes('speed'),!scroll,t.slug+': speed applies exactly when the template is not scroll-driven')
 assert.equal(c.includes('shape'),P.usesMesh(t.id),t.slug+': only the 3D engine draws a supplied shape, and every 3D template does')
 assert(c.includes('personality')&&c.includes('intensity'),t.slug+': every template follows personalities and motion strength')
 assert(c.includes('colour')||!c.includes('brand')||P.setup(t.id).text,t.slug+': brand without colour needs text for its font')
 for(const k of c)counts[k]++
}
// Real-world floor: a matrix that quietly lost most of its entries would pass the loops above.
assert(counts.colour>=190&&counts.brand>=195&&counts.shape===28&&counts.speed>=195,JSON.stringify(counts))
console.log('Controls matrix: '+web.templates.length+' templates, '+order.length+' controls ('+order.map(k=>k+' '+counts[k]).join(', ')+'). Registry, MCP and engine rules agree.')
