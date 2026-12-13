import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const web=json('dist/registry.json'),mcp=json('mcp/snapshot/catalogue.json')
assert.equal(web.templates.length,118)
assert.equal(new Set(web.templates.map(t=>t.group)).size,19)
assert.equal(mcp.images.length,118)
assert.equal(mcp.templates.length,118)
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
assert.equal(JSON.parse(out).result.tools.length,6)
console.log('Four site entry points, 118 catalogue entries, renderer parity and local MCP passed.')
