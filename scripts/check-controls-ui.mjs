// Unit checks for dist/controls.js, the adapter the Library, Composer and builder use to hide controls that do nothing.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f))
const load=()=>new Function('document',read('dist/presets.js')+'\n'+read('dist/controls.js')+'\nreturn {presets,setup,CONTROL_NAMES,CONTROL_LABELS,setControlMatrix,controlsFor,supports,unsupportedFor,describeUnsupported,savedButUnused}')(undefined)
const C=load(),matrix=json('dist/controls.json').templates,slugOf=n=>n.toLowerCase().replaceAll(' ','-')

// Fallback: no matrix means every control applies (the behaviour before the matrix existed).
for(let id=0;id<C.presets.length;id++)assert.deepEqual(C.controlsFor(id),C.CONTROL_NAMES,'fallback '+id)
assert.equal(C.describeUnsupported(0),'')
assert.deepEqual(C.unsupportedFor(163),[])

// Every template name maps to a matrix key, so the lookup never silently falls back.
for(let id=0;id<C.presets.length;id++)assert(slugOf(C.presets[id][0]) in matrix,'no matrix entry for '+C.presets[id][0])

C.setControlMatrix(matrix)
for(let id=0;id<C.presets.length;id++){
 const want=matrix[slugOf(C.presets[id][0])]
 assert.deepEqual(C.controlsFor(id),want,'matrix '+id)
 for(const c of C.CONTROL_NAMES)assert.equal(C.supports(id,c),want.includes(c))
 assert.deepEqual(C.unsupportedFor(id).map(u=>u.control),C.CONTROL_NAMES.filter(c=>!want.includes(c)))
}
// Three fixed-palette templates lose Colour. A 3D template loses nothing.
assert.deepEqual([163,164,171].map(id=>C.supports(id,'colour')),[false,false,false])
assert.equal(C.describeUnsupported(0),'')
assert.match(C.describeUnsupported(163),/^Colour does not apply: this template uses its own fixed palette/)
assert.match(C.describeUnsupported(163),/Shape does not apply/)
// Unknown ids and a broken matrix never throw.
assert.deepEqual(C.controlsFor(9999),C.CONTROL_NAMES)
C.setControlMatrix(null);assert.deepEqual(C.controlsFor(163),C.CONTROL_NAMES)
C.setControlMatrix({'bauhaus-beat':'not a list'});assert.deepEqual(C.controlsFor(163),C.CONTROL_NAMES)
C.setControlMatrix(matrix)
// A saved value for a hidden control is reported, never dropped. Defaults report nothing.
const base=C.setup(163)
assert.deepEqual(C.savedButUnused(163,{...base},base),[])
assert.deepEqual(C.savedButUnused(163,{...base,tint:'#112233'},base),['colour'])
assert.deepEqual(C.savedButUnused(0,{...C.setup(0),tint:'#112233'},C.setup(0)),[])
console.log('Controls adapter: fallback, matrix lookup for '+C.presets.length+' templates, reasons and saved-but-unused values passed.')
