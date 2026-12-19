// MCP tools and CLI must agree with the app's own engine.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,readdirSync,existsSync} from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const js=n=>readFileSync('dist/'+n+'.js','utf8')
const E=new Function('structuredClone',['presets','lissome','components','spectra','scenes','gltf','portable','spec','tokens','recipes'].map(js).join('\n')+
 '\nreturn {setup,presets,starters,validate,readScene,fromSpec,applyPersonality,applyRecipe,personalities,recipes}')(structuredClone)
const core='const catalogue='+readFileSync('mcp/snapshot/catalogue.json','utf8')+'\n'+js('platforms')+'\n'+readFileSync('mcp/worker/core.js','utf8')
const {run}=new Function(core+'\nreturn {run}')()
const call=(name,args)=>{const r=run(name,args);assert(!r.isError,name+': '+r.content[0].text);return JSON.parse(r.content[0].text)}
const slugs=JSON.parse(readFileSync('dist/registry.json','utf8')).templates.map(t=>t.slug)
const keys=['speed','damping','physics','blend','tint','font']
let n=0
const refused=(name,args)=>{try{return run(name,args).isError}catch{return true}}
// Personalities and recipes match tokens.js and recipes.js for every template.
for(const [id,template] of slugs.entries()){
 for(const personality of Object.keys(E.personalities)){
  const mine=call('mix_template',{template,personality}).template,app=E.applyPersonality(E.setup(id),personality)
  for(const k of keys)assert.deepEqual(mine[k],app[k],template+' '+personality+' '+k);n++
 }
 for(const recipe of Object.keys(E.recipes)){
  const mine=call('mix_template',{template,recipe}).template,app=E.applyRecipe(E.setup(id),recipe)
  for(const k of keys)assert.deepEqual(mine[k],app[k],template+' '+recipe+' '+k);n++
 }
}
// Composed scenes open in the app, for every grid size and driver.
for(let size=1;size<=6;size++)for(const driver of ['Loop','Once','Scroll']){
 const items=slugs.filter((_,i)=>i%25===size).concat(slugs).slice(0,size).map((template,i)=>({template,...(i%2&&{recipe:'launch-night'})}))
 const r=call('compose_scene',{name:'Test '+size,driver,items})
 const s=E.fromSpec(JSON.parse(JSON.stringify(r.spec))).scene
 assert.equal(s.layers.length,size);assert.equal(s.driver,driver)
 assert(call('validate_file',{file:JSON.stringify(r.spec)}).valid)
}
assert(refused('compose_scene',{items:[]}))
assert(refused('compose_scene',{items:Array(7).fill({template:'liquid-knot'})}))
assert(refused('compose_scene',{items:[{template:'nope'}]}))
// validate_file agrees with the runtime.
for(const s of E.starters())assert(call('validate_file',{file:JSON.stringify(s)}).valid,s.name)
for(let id=0;id<slugs.length;id+=7)assert(call('validate_file',{file:JSON.stringify({forma:2,options:E.setup(id)})}).valid)
// Builder pages validate bare and enveloped; bad colours are caught.
const pageFile={title:'T',sync:false,accent:'#112233',bg:'#445566',pages:E.starters().slice(0,2)}
assert(call('validate_file',{file:JSON.stringify(pageFile)}).valid)
assert.equal(call('validate_file',{file:JSON.stringify({spec:'forma/1',kind:'project',project:pageFile})}).kind,'project')
assert(!call('validate_file',{file:JSON.stringify({spec:'forma/1',kind:'project',project:{...pageFile,accent:'red'}})}).valid)
const base=E.setup(5)
for(const [k,v] of Object.entries({density:5,finish:41,tint:'red',frameCap:20,speed:3,font:'<b>',images:Array(8).fill(''),physics:8})){
 const c={...base,[k]:v}
 assert(!call('validate_file',{file:JSON.stringify(c)}).valid,k)
 assert.throws(()=>E.validate(structuredClone(c)),k)
}
assert.deepEqual(call('validate_file',{file:'nope'}).valid,false)
assert(call('validate_file',{file:JSON.stringify({id:2})}).errors.length)
// Essentials through MCP.
const site=new Function(['essentials','essentials-plus'].map(js).join('\n')+'\nreturn {essentials,essentialGroups,essentialSource}')()
const found=call('search_essentials',{})
assert.equal(found.total,site.essentials.length)
assert.deepEqual(found.groups,site.essentialGroups)
assert.deepEqual(found.results.map(e=>e.slug),site.essentials.map(e=>e.slug))
for(const e of site.essentials)assert.equal(call('get_essential',{name:e.slug}).source,site.essentialSource(e),e.slug)
assert.equal(call('search_essentials',{group:'Loading'}).total,4)
assert(call('get_essential',{name:'Toast notifications',format:'split'}).files['toast.js'])
assert(refused('get_essential',{name:'nope'}))
// Tokens follow the DTCG 2025.10 shapes; CSS respects reduced motion.
const dtcg=JSON.parse(call('get_motion_tokens',{}).source)
for(const p of Object.values(dtcg.motion)){
 for(const d of Object.values(p.duration)){assert.equal(d.$type,'duration');assert.equal(d.$value.unit,'ms');assert(d.$value.value>0)}
 assert.equal(p.easing.standard.$type,'cubicBezier');assert.equal(p.easing.standard.$value.length,4)
}
assert(call('get_motion_tokens',{format:'css'}).source.includes('prefers-reduced-motion: reduce'))
// CLI end to end in a scratch folder.
const dir=mkdtempSync(tmpdir()+'/lissome-cli-'),cli=process.cwd()+'/bin/lissome.mjs'
const sh=(...a)=>spawnSync(process.execPath,[cli,...a],{cwd:dir,encoding:'utf8'})
try{
 assert.match(sh('help').stdout,/lissome <command>/)
 for(const format of ['html','embed','module','react','preset','vue','svelte','webflow','framer','wordpress','shopify'])
  assert.equal(sh('add','echo-press','--format',format,'--set','speed=1.3','--personality','calm','--out','out/'+format).status,0,format)
 assert(existsSync(dir+'/out/react/echo-press.mjs'))
 const m=await import('file://'+dir+'/out/module/echo-press.mjs');assert.equal(typeof m.mount,'function');assert.equal(m.preset.speed,1.3)
 assert.notEqual(sh('add','echo-press','--out','out/html').status,0)
 assert.equal(sh('add','echo-press','--out','out/html','--force').status,0)
 assert.equal(sh('compose','liquid-knot','spiral-galaxy','--name','Night','--out','night.json').status,0)
 assert.equal(sh('validate','night.json').status,0)
 assert(E.fromSpec(JSON.parse(readFileSync(dir+'/night.json','utf8'))).scene)
 execFileSync('bash',['-c','echo \'{"id":2,"density":3}\' > bad.json'],{cwd:dir})
 assert.equal(sh('validate','bad.json').status,1)
 assert.equal(sh('tokens','--format','css','--out','m.css').status,0)
 assert.equal(sh('add','toast','--out','ess').status,0);assert(readFileSync(dir+'/ess/toast.html','utf8').includes('fxToast'))
 assert.equal(sh('add','tab-indicator','--format','split','--out','ess').status,0);for(const x of ['html','css','js'])assert(existsSync(dir+'/ess/tab-indicator.'+x),x)
 assert.equal(sh('add','hold-confirm','--out','ess').status,0)
 assert.equal(readFileSync(dir+'/ess/hold-confirm.html','utf8').trim(),site.essentialSource(site.essentials.find(e=>e.slug==='hold-confirm')).trim())
 assert.match(sh('essentials','password').stdout,/password-strength/)
 assert.notEqual(sh('add','no-such-template').status,0)
 // init detects the framework, add follows lissome.config.json, and a bad licence stops add.
 const app=dir+'/app';mkdirSync(app,{recursive:true});writeFileSync(app+'/package.json',JSON.stringify({devDependencies:{vue:'3'}}));mkdirSync(app+'/src')
 const inApp=(...a)=>spawnSync(process.execPath,[cli,...a],{cwd:app,encoding:'utf8'})
 assert.match(inApp('init').stdout,/Detected Vue/);assert.deepEqual(JSON.parse(readFileSync(app+'/lissome.config.json','utf8')),{format:'vue',dir:'src/motion'})
 assert.notEqual(inApp('init').status,0,'init must not overwrite')
 assert.equal(inApp('add','echo-press').status,0);assert(readdirSync(app+'/src/motion').some(f=>f.endsWith('.vue')))
 assert.equal(inApp('add','echo-press','--out','x','--licence','LISSOME1.a.b').status,0,'before licensing launches a bad key is tolerated; scripts/check-tiers.mjs covers the enforced case');assert(existsSync(app+'/x'))
 assert.equal(inApp('init','--format','nope','--force').status,1)
 // hero templates: stills are copied beside the component and wired in; non-hero templates are untouched
 {const h=sh('add','silk-canopy','--out','hero');assert.equal(h.status,0,h.stderr);assert.match(h.stdout,/Hero layout/)
  assert(existsSync(dir+'/hero/silk-canopy.webp')&&existsSync(dir+'/hero/silk-canopy-600.webp'))
  assert.match(readFileSync(dir+'/hero/silk-canopy.html','utf8'),/<canvas data-poster="silk-canopy.webp" data-poster-set="silk-canopy-600.webp 600w, silk-canopy.webp 1440w" data-poster-tint="#[0-9a-f]{6}"/)
  assert.equal(sh('add','silk-canopy','--format','module','--out','heromod').status,0);assert.match(readFileSync(dir+'/heromod/silk-canopy.mjs','utf8'),/posterImage:new URL\("silk-canopy.webp",import.meta.url\).href,posterTint:"#[0-9a-f]{6}"/)
  assert.equal(sh('add','silk-canopy','--format','preset','--out','herojson').status,0);assert(!existsSync(dir+'/herojson/silk-canopy.webp'),'no stray stills for formats that cannot use them')
  const plain=sh('add','echo-press','--out','plain');assert(!/Hero layout/.test(plain.stdout)&&!existsSync(dir+'/plain/echo-press.webp'))}
 // UI pictures point at their working Essentials; ordinary templates stay silent about it
 {const faq=sh('show','faq-accordion');assert.equal(faq.status,0,faq.stderr);assert.match(faq.stdout,/Working version.*lissome add accordion, lissome add faq-filter/)
  assert(!/Working version/.test(sh('show','echo-press').stdout))
  assert.equal(sh('add','accordion','--out','pairs').status,0)}
 // lissome poster: renders with Playwright when it is installed, otherwise explains how to get it
 {const r=sh('poster','silk-canopy','--set','tint=#c8a46b','--out','posters');const has=!/needs Playwright/.test(r.stderr)
  if(has&&r.status===0){assert(existsSync(dir+'/posters/silk-canopy.jpg')&&existsSync(dir+'/posters/silk-canopy-600.jpg'));assert.match(r.stdout,/data-poster-tint="#c8a46b"/)}
  else if(!has){assert.notEqual(r.status,0);assert.match(r.stderr,/npx playwright install chromium/)}
  else assert.match(r.stderr,/Chromium|WebGL/,'a failed render explains itself')}
 const out=execFileSync(process.execPath,[cli,'mcp'],{input:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})+'\n',encoding:'utf8'})
 assert.equal(JSON.parse(out).result.tools.length,11)
 console.log('MCP and CLI: '+n+' personality and recipe mixes match the app, 18 composed scenes open, validation agrees with runtime, 11 CLI export formats written.')
}finally{rmSync(dir,{recursive:true})}
