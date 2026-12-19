const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(require('node:path').join(__dirname,'..','dist'))
const source=['presets','lissome','components','scenes','spectra','player','portable','spec','font'].map(id=>fs.readFileSync(id+'.js','utf8')).join('\n')
const {Lissome,setup,validate,starters,portable,readScene,fromSpec}=new Function(source+'\nreturn {Lissome,setup,validate,starters,portable,readScene,fromSpec}')()
const old=setup(0)
for(const k of ['finish','grain','angle','sheen','rig','travel'])delete old[k]
assert.deepEqual(validate(old),setup(0))
for(const bad of [{finish:41},{rig:-1},{angle:181},{grain:0.3}])assert.throws(()=>validate({...setup(0),...bad}))
const scene=starters()[1],asset=scene.layers.find(l=>l.kind==='asset')
const hash=pixels=>crypto.createHash('sha256').update(pixels).digest('hex')
const unique=new Set()
for(let finish=1;finish<=40;finish++){
 const cfg={...setup(0),finish,rig:1+finish%5,travel:66,grain:58,sheen:61,angle:23}
 asset.cfg=cfg
 const imported=fromSpec(JSON.parse(portable(scene,'json'))).scene.layers.find(l=>l.kind==='asset')
 assert.deepEqual(imported.cfg,cfg)
 const html=portable(scene,'html')
 const start=html.indexOf('function Forma(')
 assert(start>=0)
 const renderer=new Function('return '+html.slice(start,start+Forma.toString().length))()
 const pixels=Forma(null,cfg,{atlasSize:80})
 assert.deepEqual(renderer(null,imported.cfg,{atlasSize:80}),pixels)
 unique.add(hash(pixels))
}
assert.equal(unique.size,40)
console.log('40 distinct finishes preserved in exported renderer and editable scenes. Legacy settings and bounds passed.')
