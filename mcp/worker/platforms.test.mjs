// Run after npm test, from the repository root.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import worker from './index.js'
const read=p=>readFileSync(p,'utf8')
const {templates,bundles}=JSON.parse(read('mcp/snapshot/catalogue.json'))
const {platformExport,platformFormats}=new Function(read('dist/platforms.js')+';return {platformExport,platformFormats}')()
const call=args=>({jsonrpc:'2.0',method:'tools/call',id:1,params:{name:'export_component',arguments:args}})
async function request(args){
 const response=await worker.fetch(new Request('https://lissome.test/mcp',{method:'POST',body:JSON.stringify(call(args))}))
 const {result}=await response.json()
 assert(!result.isError,result.content[0].text.slice(0,100))
 return JSON.parse(result.content[0].text)
}
let count=0
for(const format of Object.keys(platformFormats)){
 for(const t of templates){
  const args={format,template:t.slug,settings:{speed:1.25,tint:'#abbaee'}}
  let out='',part=1,r
  do{
   r=await request({...args,part:part++})
   out+=r.source
  }while(part<=r.parts)
  assert(out.includes('Pause animation')&&out.includes('Play animation')&&out.includes('control.remove()'))
  assert(r.filename.endsWith('.'+platformFormats[format][1]))
  assert.equal(out,platformExport(format,{...t.defaults,...args.settings},bundles[t.kind],t.name))
  if(format==='framer'){
   assert(out.includes('React.useEffect(()=>startForma'))
   new Function(out.slice(out.indexOf('function startForma')))
  }else{
   const body=out.split(/<script(?: setup)?>/)[1].split('</script>')[0]
   new Function(body.replace(/^import .*$/m,''))
   assert.equal(out.split('</script>').length,2)
   if(format==='shopify')JSON.parse(out.split('{% schema %}')[1].split('{% endschema %}')[0])
  }
  if(t.id===0){
   const local=execFileSync(process.execPath,['mcp/scripts/local.mjs'],{input:JSON.stringify(call(args))+'\n',encoding:'utf8'})
   assert.equal(JSON.parse(JSON.parse(local).result.content[0].text).source,out.slice(0,12000))
  }
  count++
 }
}
const hostile='</script>{% endraw %}<!-- /wp:html -->'
for(const format of Object.keys(platformFormats)){
 const markup=platformExport(format,{...templates[0].defaults,text:hostile,motion:3},bundles.mesh,'Test')
 assert(!markup.includes(hostile))
 assert(markup.includes('300vh'))
 assert(markup.includes('sticky'))
}
const canvas={style:{},setAttribute(){},remove(){this.removed=true},getContext(){},getBoundingClientRect(){return {width:390,height:610}}}
const mock='function mountTemplate(c,o){c.config=o;return {destroy(){c.stopped=true}}}'
const source=platformExport('svelte',templates[0].defaults,mock,'Test')
const start=new Function('document',source.slice(source.indexOf('function startForma'),source.indexOf('</script>'))+';return startForma')({createElement:()=>canvas})
const cleanup=start({appendChild(){}},{speed:1.2})
assert.equal(canvas.config.speed,1.2)
cleanup()
assert(canvas.removed&&canvas.stopped)
console.log(count+' format checks passed, including HTTP/stdio samples, escaping and lifecycle checks.')
