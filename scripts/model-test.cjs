const assert=require('node:assert/strict'),fs=require('node:fs')
const js=n=>fs.readFileSync(__dirname+'/../dist/'+n+'.js','utf8')
const tools=js('tools')
const {loadModel,validate,fromSpec,setup,output}=new Function(['presets','gltf','lissome','spec'].map(js).join('\n')+'\n'+tools.slice(0,tools.indexOf('function encodeFile'))+tools.slice(tools.indexOf('function mountTemplate'),tools.indexOf('function current'))+tools.slice(tools.indexOf('function validate'),tools.indexOf('function importPreset'))+'\nreturn {loadModel,validate,fromSpec,setup,output}')()
async function test(){
 const bin=Buffer.from(new Float32Array([0,0,0,1,0,0,0,1,0]).buffer)
 const doc={asset:{version:'2.0'},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:3}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0,translation:[3,1,2]}],scenes:[{nodes:[0]}]}
 const bytes=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([bytes,Buffer.alloc((4-bytes.length%4)%4,32)])
 const u=(...a)=>Buffer.from(new Uint32Array(a).buffer)
 const glb=new Blob([u(0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a),json,u(bin.length,0x004e4942),bin])
 const model=await loadModel(glb)
 assert.deepEqual(model.indices,[0,1,2]);assert.equal(model.normals[2],1)
 doc.buffers[0].uri='data:application/octet-stream;base64,'+bin.toString('base64')
 const file=()=>new Blob([JSON.stringify(doc)])
 assert.deepEqual(await loadModel(file()),model)
 const opts={...setup(0),model}
 assert.deepEqual(fromSpec(JSON.parse(output(opts,'json'))).template,opts)
 assert.throws(()=>validate({...opts,model:{...model,indices:[0,1,3]}}))
 doc.accessors[0].count=70000;await assert.rejects(loadModel(file()))
 doc.buffers[0].uri='other.bin';await assert.rejects(loadModel(file()))
 console.log('GLB, embedded glTF, local-only buffers, bounds and JSON round trip passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})
