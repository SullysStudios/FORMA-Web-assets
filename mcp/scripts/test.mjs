import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import worker from '../worker/index.js'
const call=(method,params={},id=1)=>({jsonrpc:'2.0',method,params,id})
const tool=(name,args)=>call('tools/call',{name,arguments:args})
const base='https://lissome.test'
const send=body=>worker.fetch(new Request(base+'/mcp',{method:'POST',body:JSON.stringify(body)}))
const invoke=async body=>(await (await send(body)).json()).result
const get=async(name,args)=>{const r=await invoke(tool(name,args));assert(!r.isError,r.content[0].text);return JSON.parse(r.content[0].text)}
const root=await (await worker.fetch(new Request(base))).text()
new Function(root.split('<script>')[1].split('</script>')[0])
const file=await (await worker.fetch(new Request(base+'/lissome-mcp.mjs'))).text()
const dir=fs.mkdtempSync(tmpdir()+'/lissome-')
try{
 const local=dir+'/lissome-mcp.mjs'
 fs.writeFileSync(local,file)
 const requests=[call('initialize',{protocolVersion:'2025-11-25'}),{jsonrpc:'2.0',method:'notifications/initialized'},call('tools/list'),tool('search_templates',{query:'particles'}),tool('preview_template',{template:'spiral-galaxy'}),tool('get_template',{template:'liquid-knot'}),tool('mix_template',{template:'liquid-knot',settings:{finish:'Opal'}}),tool('generate_variations',{template:'ion-shell'}),tool('export_component',{template:'echo-press',format:'module'})]
 const localOut=execFileSync(process.execPath,[local],{input:requests.map(v=>JSON.stringify(v)).join('\n')+'\n',encoding:'utf8'}).trim().split('\n').map(s=>JSON.parse(s))
 assert.equal(localOut.length,8)
 for(const [i,r] of requests.filter(v=>v.id).entries())assert.deepEqual(localOut[i].result,await invoke(r))
 assert.equal((await send(requests[1])).status,202)
 assert.equal((await invoke(call('tools/list'))).tools.length,11)
 assert((await invoke(call('server/discover'))).supportedVersions.includes('2026-07-28'))
 const all=JSON.parse(fs.readFileSync(new URL('../snapshot/catalogue.json',import.meta.url),'utf8')).templates
 const {results}=await get('search_templates',{limit:all.length})
 assert.equal(results.length,all.filter(t=>!t.retired).length)
 assert(results.every(r=>!all.find(t=>t.slug===r.slug).retired))
 let mixes=0,exportsChecked=0
 for(const {slug:template} of all){
  const t=await get('get_template',{template})
  assert(Array.isArray(t.compatibility)&&t.compatibility.includes('personality'),template+' compatibility')
  const pic=await invoke(tool('preview_template',{template}))
  assert.equal(Buffer.from(pic.content[1].data,'base64').readUInt16BE(),0xffd8)
  const settings={tint:'#abc123',speed:1.4}
  const vars=await get('generate_variations',{template,settings,count:3})
  assert.equal(vars[0].settings.tint,settings.tint)
  for(const v of vars){await get('mix_template',v);mixes++}
  for(const format of ['module','html','embed','react','preset']){
   let source='',part=1,r
   do{r=await get('export_component',{template,format,settings,part:part++});source+=r.source}while(part<=r.parts)
   if(format==='module'){
    const m=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
    assert.equal(m.preset.id,t.defaults.id);assert.equal(typeof m.mount,'function')
   }else if(format==='html'||format==='embed')new Function(source.split('<script>')[1].split('</script>')[0])
   else if(format==='preset'){const doc=JSON.parse(source);assert.deepEqual([doc.spec,doc.kind],['forma/1','template']);assert.equal(doc.template.tint,settings.tint)}
   else assert(source.includes(template+'.mjs'))
   exportsChecked++
  }
 }
 const opacityArgs={template:'liquid-knot',settings:{opacity:.35}}
 assert.equal((await get('mix_template',opacityArgs)).template.opacity,.35)
 const exportedOpacity=await get('export_component',{...opacityArgs,format:'preset'})
 assert.equal(JSON.parse(exportedOpacity.source).template.opacity,.35)
 assert((await get('validate_file',{file:exportedOpacity.source})).valid)
 for(const opacity of [0,1.01,'.35'])assert((await invoke(tool('mix_template',{...opacityArgs,settings:{opacity}}))).isError)
 assert.equal((await get('mix_template',{template:'mobius-fold',settings:{camera:'Crane',finish:'Opal'}})).template.rig,3)
 assert.equal((await get('mix_template',{template:'ripple-disc',settings:{shape:'Torus'}})).template.shape,'torus')
 assert.equal((await get('mix_template',{template:'ripple-disc',settings:{shape:'Template'}})).template.shape,undefined)
 assert((await invoke(tool('mix_template',{template:'echo-press',settings:{shape:'Cube'}}))).isError,'shape on a 2D template')
 assert((await invoke(tool('mix_template',{template:'ion-shell',settings:{shape:'Cube',density:40}}))).isError,'point cloud settings on a solid shape')
 assert.equal((await get('mix_template',{template:'ion-shell',settings:{shape:'Cube',material:'Wireframe'}})).template.material,2)
 for(const settings of [{finish:'Opal'},{density:1},{speed:50},{text:'x'},{unknown:true},{tint:'abc'}])assert((await invoke(tool('mix_template',{template:'ion-shell',settings}))).isError)
 const html=await get('export_component',{template:'echo-press',settings:{text:'</script><script>test'},format:'html'})
 assert(!html.source.includes('</script><script>test'))
 console.log(`HTTP and local stdio parity passed. ${all.length} previews, ${mixes} mixes, ${exportsChecked} exports, validation and protocol checks passed.`)
}finally{fs.rmSync(dir,{recursive:true})}
