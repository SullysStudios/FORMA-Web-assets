import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const web=json('dist/registry.json'),mcp=json('mcp/snapshot/catalogue.json')
const catalogue=new Function(readFileSync('dist/presets.js','utf8')+'\nreturn {presets,groups,category}')()
assert.equal(web.templates.length,catalogue.presets.length)
assert.equal(new Set(web.templates.map(t=>t.group)).size,new Set(catalogue.presets.map((_,i)=>catalogue.groups[catalogue.category(i)])).size)
assert(web.templates.some(t=>t.group==="Brand Templates")&&!web.templates.some(t=>["Sculptures","Studio objects","Brand kits","Industry kits"].includes(t.group)))
assert.equal(mcp.images.length,web.templates.length)
assert.equal(mcp.templates.length,web.templates.length)
for(const t of web.templates){
 const copy=mcp.templates[t.id]
 for(const k of Object.keys(t))assert.deepEqual(copy[k],t[k],t.slug+' '+k)
 const source=readFileSync('dist/'+t.module,'utf8')
 assert.equal(source.slice(source.indexOf('function usesMesh(')),mcp.bundles[copy.kind])
}
for(const page of ['index','composer','library','builder']){
 const html=readFileSync('dist/'+page+'.html','utf8')
 for(const [,f] of html.matchAll(/(?:src|href)="([^"#?]+)"/g)){
  if(!f.includes(':'))assert(existsSync('dist/'+f),f)
 }
}
const request={jsonrpc:'2.0',id:1,method:'tools/list'}
const out=execFileSync(process.execPath,['mcp/scripts/local.mjs'],{input:JSON.stringify(request)+'\n',encoding:'utf8'})
assert.equal(JSON.parse(out).result.tools.length,11)
console.log('Four site entry points, ' + web.templates.length + ' catalogue entries, renderer parity and local MCP passed.')
const js=name=>readFileSync('dist/'+name+'.js','utf8')
const tools=js('tools')
const source=['presets','components','lissome'].map(js).join('\n')+'\n'+
 tools.slice(0,tools.indexOf('function encodeFile'))+
 tools.slice(tools.indexOf('function mountTemplate'),tools.indexOf('function current'))+
 tools.slice(tools.indexOf('function reactCode'),tools.indexOf('const mixKeys'))
const {setup,reactCode,output}=new Function(source+'\nreturn {setup,reactCode,output}')()
for(const {id} of web.templates){
 const config=setup(id)
 const react=reactCode(config,true)
 assert(react.includes('effect.destroy()'))
 await import('data:text/javascript;base64,'+Buffer.from(react.replace('from "react"','from "data:text/javascript,export const createElement=0,useEffect=0,useRef=0"')).toString('base64'))
 const embed=output(config,'embed',true)
 new Function(embed.split('<script>')[1].split('</script>')[0])
}
console.log('React module syntax and embed scripts passed for all '+web.templates.length+' templates.')
// The npm package called lissome belongs to someone else, so the site must never tell visitors to run it.
for(const file of (await import('node:fs')).readdirSync(new URL('../dist/',import.meta.url)).filter(f=>/\.(js|html)$/.test(f))){
 const text=(await import('node:fs')).readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
 assert(!/npx\s+(?:-\S+\s+)*lissome\b/.test(text),file+' must not suggest npx lissome')
}
