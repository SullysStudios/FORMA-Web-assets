const assert=require('node:assert/strict'),fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8'),js=n=>read('dist/'+n+'.js')
const {output,reactCode,setup,presets}=require('./browser.cjs').exportsForTest()
const F=new Function(['presets','lissome','components','spectra','scenes','player','gltf','portable','spec'].map(js).join('\n')+
 '\nreturn {starters,portable,fromSpec}')()
const m=new Function('const catalogue='+read('mcp/snapshot/catalogue.json')+'\n'+js('platforms')+'\n'+read('mcp/worker/core.js')+
 '\nreturn {output,platformFormats,templates}')()
function check(src,expected){
 const match=/const lissomeSettings = ([\s\S]*?);\n\/\/ End Lissome settings/.exec(src)
 assert(match&&match.index<2500,'Expected editable settings before the renderer')
 const obj=JSON.parse(match[1])
 assert.equal(obj.spec,'forma/1')
 assert.deepEqual(F.fromSpec(obj),F.fromSpec(expected))
}
for(const [id] of presets.entries()){
 const c={...setup(id),speed:1.2,tint:'#abc123'}
 for(const fmt of ['html','embed','module'])check(output(c,fmt),c)
 check(reactCode(c,true),c)
 const t=m.templates[id]
 for(const fmt of ['html','embed','module','react',...Object.keys(m.platformFormats)]){
  check(m.output(t,{spec:"forma/1",kind:"template",template:c},fmt,1).source,c)
 }
}
for(const scene of F.starters())for(const fmt of ['html','module','embed'])check(F.portable(scene,fmt),scene)
console.log('Settings round trips passed for site, MCP and scene exports')
