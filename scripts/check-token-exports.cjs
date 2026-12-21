// Motion tokens in exports (Library export dialog): with tokens off every export is byte-identical to before; with tokens on the
// only difference is the inserted token block, and the settings block is untouched, so the file re-imports exactly as before.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../dist'),read=n=>fs.readFileSync(path.join(root,n+'.js'),'utf8'),t=read('tools')
const A=new Function(['presets','tokens','recipes','lissome','components','spec','platforms'].map(read).join('\n')+'\n'+
 t.slice(0,t.indexOf('function encodeFile'))+t.slice(t.indexOf('function mountTemplate'),t.indexOf('function current'))+
 t.slice(t.indexOf('function reactCode'),t.indexOf('const mixKeys'))+'\nreturn {output,setup,reactCode,platformExport,platformFormats,presets,motionCSS,tokenSnippet,personalities}')()
const settingsOf=text=>JSON.parse(text.match(/const lissomeSettings = (\{[\s\S]*?\});\n\/\/ End Lissome settings/)[1])
const runtime='function mountTemplate(){}'
let n=0
for(const id of [0,35,94,163]){
 const c=A.setup(id)
 for(const name of ['',...Object.keys(A.personalities)]){
  const css=A.motionCSS(name||undefined)
  const cases=[
   ...['embed','html','module'].map(f=>[f,tokens=>A.output(c,f,true,tokens)]),
   ['react',tokens=>A.reactCode(c,true,tokens)],
   ...Object.keys(A.platformFormats).map(f=>[f,tokens=>A.platformExport(f,c,runtime,A.presets[id][0],true,tokens===undefined?undefined:A.motionCSS(tokens||undefined))])
  ]
  for(const [format,make] of cases){
   const plain=make(undefined),withTokens=make(name)
   assert.equal(plain,make(undefined),format+' is deterministic')
   assert(withTokens.length>plain.length&&withTokens.includes(css.split('\n')[2].trim().replace(/^--/,'--')),format+' '+name+' carries the tokens')
   assert.deepEqual(settingsOf(withTokens),settingsOf(plain),format+' settings block identical: '+id)
   // Removing the inserted block gives back the plain export exactly.
   const snippet=A.tokenSnippet(format,css)
   const stripped=withTokens.replace('\n'+snippet,format==='vue'||format==='svelte'?'':'\n'+snippet).replace(snippet,'')
   assert.equal(stripped,plain,format+' differs from the plain export only by the token block: '+id+' '+name)
   n++
  }
 }
}
console.log('Token exports: '+n+' export and personality combinations differ from the plain export only by the token block; settings blocks identical.')
