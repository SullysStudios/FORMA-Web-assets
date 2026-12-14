#!/usr/bin/env node
// Forma CLI. Uses the same engine as the MCP server, so results match the hosted and local MCP exactly.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'

const root=new URL('../',import.meta.url)
const read=f=>readFileSync(new URL(f,root),'utf8')
const source='const catalogue='+read('mcp/snapshot/catalogue.json')+'\n'+read('dist/platforms.js')+'\n'+read('mcp/worker/core.js')+'\nexport {run,info,tools,catalogue}'
const {run,info,catalogue}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))

const help=`Forma ${info.version}: website motion from the terminal

Usage: forma <command> [options]

  list [query]                 Search templates (--limit n, --offset n, --free, --pro)
  show <template>              Defaults and supported settings
  essentials [query]           Working UI components (--group name)
  init                         Detect your framework and save forma.config.json
                               (--format f, --dir path, --force)
  add <template|essential>     Write a ready-to-use component
                               (essentials: --format snippet or split)
      --format <f>             html (default), embed, module, react, preset,
                               vue, svelte, webflow, framer, wordpress, shopify
      --set key=value          Override a setting (repeatable)
      --personality <p>        calm, luxury, playful or bold
      --recipe <r>             quiet-studio, clear-clinic, launch-night, weekend-club
  variations <template>        Reproducible setting mixes (--count n, --seed n)
  compose <template...>        Scene file for Composer and builder
      --name <text>  --driver Loop|Once|Scroll  --background #rrggbb
  tokens                       Motion tokens (--format dtcg|css, --personality p)
  validate <file>              Check a preset, config or scene against Forma spec v1
  licence [key]                Check a licence key offline, or show your plan (--file <path>, FORMA_LICENCE)
  mcp                          Start the local MCP server on stdio

Common: --out <dir or file>, --force to overwrite, --json for raw output,
--licence <key> (or FORMA_LICENCE) for Pro: commercial use, no credit, brand kits, showcase templates.\n--brand <file> applies a brand kit (colours, radius, headings) to an add. Pro.
With forma.config.json, add uses its format and folder when you leave them out.
Examples:
  forma list particles
  forma add submit-states --out components
  forma add liquid-knot --format react --recipe quiet-studio --out src/motion
  forma compose liquid-knot magnetic-cta --name "Launch" --out launch.forma.json
`

function parse(argv){
 const args={_:[],set:[]}
 for(let i=0;i<argv.length;i++){
  const a=argv[i]
  if(!a.startsWith('--')){args._.push(a);continue}
  const key=a.slice(2)
  if(['force','json','help','version','free','pro'].includes(key)){args[key]=true;continue}
  const value=argv[++i]
  if(value===undefined)throw Error('--'+key+' needs a value')
  if(key==='set')args.set.push(value);else args[key]=value
 }
 return args
}
const value=v=>v==='true'?true:v==='false'?false:v!==''&&Number.isFinite(Number(v))?Number(v):v
function settings(list){
 const out={}
 for(const pair of list){
  const i=pair.indexOf('=')
  if(i<1)throw Error('Use --set key=value')
  out[pair.slice(0,i)]=value(pair.slice(i+1))
 }
 return out
}
function call(name,args){
 const r=run(name,args)
 if(r.isError)throw Error(r.content[0].text)
 return JSON.parse(r.content[0].text)
}
function save(path,text,force){
 if(existsSync(path)&&!force)throw Error(path+' exists. Use --force to overwrite.')
 writeFileSync(path,text)
 console.log('Wrote '+path)
}
function full(args){
 let out='',part=1,r
 do{r=call('export_component',{...args,part:part++});out+=r.source}while(part<=r.parts)
 return {...r,source:out}
}
const style=a=>({...(a.personality&&{personality:a.personality}),...(a.recipe&&{recipe:a.recipe})})
const show=(a,v,text)=>console.log(a.json?JSON.stringify(v,null,2):text)

const FRAMEWORKS=[['React','react',['react','next','@remix-run/react','gatsby']],['Vue','vue',['vue','nuxt']],['Svelte','svelte',['svelte','@sveltejs/kit']]]
function detect(dir){
 let pkg={}
 try{pkg=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'))}catch{}
 const deps={...pkg.dependencies,...pkg.devDependencies}
 for(const [name,format,keys] of FRAMEWORKS){const hit=keys.find(k=>deps[k]);if(hit)return {name,format,via:hit}}
 return {name:'plain HTML',format:'html',via:null}
}
function configFile(){return resolve('forma.config.json')}
function loadConfig(){
 try{return JSON.parse(readFileSync(configFile(),'utf8'))}catch(e){if(e.code==='ENOENT')return {};throw Error('forma.config.json is not valid JSON: '+e.message)}
}
const licenceLib=()=>createRequire(import.meta.url)(new URL('dist/licence.js',root).pathname)
const tiers=JSON.parse(read('dist/tiers.json')),brandInfo=JSON.parse(read('dist/brand.json'))
const proSlugs=new Set(tiers.pro)
const publicKeyOption=a=>a['public-key']?{publicKey:JSON.parse(readFileSync(resolve(a['public-key']),'utf8'))}:{}
// Plan for this run. Honour-based and offline. Until a public key exists nothing can be sold, so everything stays open.
async function plan(a){
 const lib=licenceLib(),opts=publicKeyOption(a),key=a.licence||process.env.FORMA_LICENCE
 const enforced=lib.licenceEnforced(opts)
 if(!key)return {enforced,pro:!enforced,preview:!enforced,licence:null}
 const r=await lib.verifyLicence(key,opts)
 if(!r.valid){
  if(!enforced)return {enforced,pro:true,preview:true,licence:null}
  throw Error('Licence not valid ('+r.reason+'). Check the key, or remove --licence to continue on the free plan.')
 }
 return {enforced,pro:true,preview:false,licence:r}
}
const upgrade=what=>what+' needs a Pro licence (one-time, includes commercial use). Get one at '+(brandInfo.site||'the project site')+' and pass it with --licence <key> or FORMA_LICENCE.\nEverything else is free: forma list --free'
function credit(source,format){
 const name=brandInfo.name,text='Made with '+name
 const link=brandInfo.site?'<a href="'+brandInfo.site+'" rel="noopener" ':'<span '
 const badge='\n<!-- '+text+' (free plan). A Pro licence removes this credit. -->\n'+link+'style="position:fixed;left:12px;bottom:12px;z-index:5;padding:4px 10px;border-radius:99px;background:rgba(20,20,24,.72);color:#fff;font:500 12px/1.4 system-ui;text-decoration:none">'+text+(brandInfo.site?'</a>':'</span>')+'\n'
 if(tiers.creditFormats.includes(format)){
  const i=source.lastIndexOf('</body>')
  return i<0?source+badge:source.slice(0,i)+badge+source.slice(i)
 }
 if(tiers.commentFormats.includes(format))return '// '+text+' (free plan). A Pro licence removes this note.\n'+source
 return source
}
const CSS_SAFE={colour:/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([0-9 ,.%/]+\)|var\(--[a-z0-9-]+\))$/i,length:/^[0-9.]+(px|rem|em|%|ch)?$|^clamp\([0-9a-z.,% ()+*-]+\)$/i,font:/^[A-Za-z0-9 ,'"-]{1,80}$/,gradient:/^(linear|radial)-gradient\([#0-9a-zA-Z .,%()\-]+\)$/}
function brandCss(file){
 let b;try{b=JSON.parse(readFileSync(resolve(file),'utf8'))}catch(e){throw Error('Brand kit '+file+' is not valid JSON: '+e.message)}
 const out=[]
 for(const [k,v] of Object.entries(b)){
  if(k==='name')continue
  const prop=tiers.brandKeys[k]
  if(!prop)throw Error('Brand kit key "'+k+'" is not supported. Use: '+Object.keys(tiers.brandKeys).join(', '))
  const kind=/Font$/.test(k)?'font':/Size$|Max$|Pad$|^radius$/.test(k)?'length':k==='cardBg'?'any':'colour'
  const ok=kind==='any'?CSS_SAFE.colour.test(String(v))||CSS_SAFE.gradient.test(String(v)):CSS_SAFE[kind].test(String(v))
  if(!ok)throw Error('Brand kit value for "'+k+'" is not a safe '+(kind==='any'?'colour or gradient':kind)+': '+String(v).slice(0,40))
  out.push(prop+':'+v)
 }
 if(!out.length)throw Error('Brand kit has no values')
 return ':root{'+out.join(';')+'}'
}
async function main(argv){
 const a=parse(argv),[cmd,...rest]=a._
 if(cmd==='add'){const c=loadConfig();if(!a.format&&c.format)a.format=c.format;if(!a.out&&c.dir)a.out=c.dir}
 if(a.version)return console.log(info.version)
 if(!cmd||a.help||cmd==='help')return console.log(help)
 if(cmd==='init'){
  const found=detect(process.cwd()),formats=['html','embed','module','react','preset','vue','svelte','webflow','framer','wordpress','shopify']
  const format=a.format||found.format
  if(!formats.includes(format))throw Error('Unknown format '+format+'. Use one of: '+formats.join(', '))
  const dir=a.dir||(existsSync(resolve('src'))?'src/motion':'motion')
  save(configFile(),JSON.stringify({format,dir},null,2)+'\n',a.force)
  return console.log((found.via?'Detected '+found.name+' ('+found.via+'). ':'No framework found, using plain HTML. ')+'Next: forma add liquid-knot')
 }
 if(cmd==='licence'||cmd==='license'){
  const key=a.file?readFileSync(resolve(a.file),'utf8'):rest[0]||process.env.FORMA_LICENCE
  const opts=publicKeyOption(a),lib=licenceLib()
  if(!key){
   const enforced=lib.licenceEnforced(opts)
   return show(a,{plan:enforced?'free':'preview',enforced},enforced?'Free plan. Pro adds commercial use, no credit in exports, brand kits and '+proSlugs.size+' showcase templates. '+upgrade('Pro'):'Licensing has not launched yet, so everything is available. Pro (later) adds commercial use, no credit in exports, brand kits and '+proSlugs.size+' showcase templates.')
  }
  const r=await lib.verifyLicence(key,opts)
  show(a,r,r.valid?'Valid '+r.tier+' licence '+r.id+(r.holder?' for '+r.holder:'')+(r.expires?', expires '+new Date(r.expires*1000).toISOString().slice(0,10):', no expiry'):'Not valid: '+r.reason)
  if(!r.valid)process.exitCode=1
  return
 }
 if(cmd==='mcp'){await import(new URL('mcp/scripts/local.mjs',root));return}
 if(cmd==='list'){
  const r=call('search_templates',{...(rest.length&&{query:rest.join(' ')}),limit:Number(a.limit||20),...(a.offset&&{offset:Number(a.offset)})})
  r.results=r.results.map(t=>({...t,tier:proSlugs.has(t.slug)?'pro':'free'}))
  const shown=a.free?r.results.filter(t=>t.tier==='free'):a.pro?r.results.filter(t=>t.tier==='pro'):r.results
  return show(a,{...r,results:shown},shown.map(t=>t.slug.padEnd(26)+t.group.padEnd(20)+t.use.padEnd(14)+(t.tier==='pro'?'Pro':'')).join('\n')+'\n'+shown.length+' of '+r.total+(r.results.some(t=>t.tier==='pro')?'  (Pro templates are marked)':''))
 }
 const need=()=>{if(!rest[0])throw Error('Name a template. Try: forma list');return rest[0]}
 if(cmd==='show'){
  const r=call('get_template',{template:need()})
  return show(a,r,r.name+' ('+r.slug+')'+(proSlugs.has(r.slug)?' · Pro':'')+'\n'+r.group+' · '+r.use+' · '+r.mood+'\n'+r.interaction+'\n\nSettings: '+Object.keys(r.controls).join(', ')+'\nPreview: '+r.preview)
 }
 if(cmd==='essentials'){
  const r=call('search_essentials',{...(rest.length&&{query:rest.join(' ')}),...(a.group&&{group:a.group})})
  return show(a,r,r.results.map(e=>e.slug.padEnd(20)+e.group.padEnd(22)+e.name).join('\n')+'\n'+r.total+' essentials. Add one with: forma add <slug>')
 }
 if(cmd==='add'&&rest[0]&&catalogue.essentials.items.some(e=>e.slug===rest[0])){
  const pl=await plan(a),format=a.format==='split'?'split':'snippet',r=call('get_essential',{name:rest[0],format}),dir=resolve(a.out||'.')
  let css=''
  if(a.brand){if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'));css=brandCss(a.brand)}
  mkdirSync(dir,{recursive:true})
  if(format==='split'){for(const [f,text] of Object.entries(r.files))save(join(dir,f),text+'\n',a.force);if(css)save(join(dir,'brand.css'),'/* Brand kit */\n'+css+'\n',a.force)}
  else save(join(dir,r.filename),(css?'<style>/* Brand kit */\n'+css+'</style>\n':'')+r.source,a.force)
  return console.log(r.usage+(css?(format==='split'?'\nLink brand.css before your component styles.':'\nBrand kit variables are at the top of the file.'):''))
 }
 if(cmd==='add'){
  const template=need(),format=a.format||'html',pl=await plan(a),isPro=proSlugs.has(template)
  if(isPro&&pl.enforced&&!pl.pro)throw Error(upgrade(template+' is a Pro template and'))
  const set=settings(a.set)
  if(a.brand){
   if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'))
   const kit=JSON.parse(readFileSync(resolve(a.brand),'utf8'));brandCss(a.brand)
   if(kit.accent&&set.tint===undefined)set.tint=kit.accent
   if(kit.headingFont&&set.font===undefined)set.font=String(kit.headingFont).split(',')[0].replace(/['"]/g,'').trim()
  }
  const base={template,format,settings:set,...style(a)}
  const r=full(base),dir=resolve(a.out||'.'),free=pl.enforced&&!pl.pro
  mkdirSync(dir,{recursive:true})
  save(join(dir,r.filename),free?credit(r.source,format):r.source,a.force)
  if(format==='react')save(join(dir,r.companion.file),(c=>free?credit(c,'module'):c)(full({...base,format:'module'}).source),a.force)
  if(isPro&&pl.preview)console.log('Note: '+template+' is a Pro template. It is free while licensing is in preview.')
  if(free&&(tiers.creditFormats.includes(format)||tiers.commentFormats.includes(format)))console.log('Free plan: the file carries a small "Made with '+brandInfo.name+'" credit. A Pro licence removes it and covers commercial use.')
  if(r.instructions||r.usage)console.log(r.instructions||r.usage)
  return
 }
 if(cmd==='variations'){
  const r=call('generate_variations',{template:need(),settings:settings(a.set),count:Number(a.count||3),...(a.seed&&{seed:Number(a.seed)}),...style(a)})
  return show(a,r,r.map((v,i)=>(i+1)+'. forma add '+v.template+' '+Object.entries(v.settings).map(([k,x])=>'--set '+k+'='+JSON.stringify(x).replace(/^"|"$/g,'')).join(' ')+(v.personality?' --personality '+v.personality:'')+(v.recipe?' --recipe '+v.recipe:'')).join('\n'))
 }
 if(cmd==='compose'){
  if(!rest.length)throw Error('Name one to six templates')
  const r=call('compose_scene',{items:rest.map(template=>({template,...style(a)})),...(a.name&&{name:a.name}),...(a.driver&&{driver:a.driver}),...(a.background&&{background:a.background})})
  save(resolve(a.out||r.filename),JSON.stringify(r.spec,null,2)+'\n',a.force)
  return console.log(r.usage)
 }
 if(cmd==='tokens'){
  const r=call('get_motion_tokens',{format:a.format||'css',...(a.personality&&{personality:a.personality})})
  if(a.out)return save(resolve(a.out),r.source,a.force)
  return console.log(r.source)
 }
 if(cmd==='validate'){
  if(!rest[0])throw Error('Name a file to validate')
  const r=call('validate_file',{file:readFileSync(resolve(rest[0]),'utf8')})
  show(a,r,(r.valid?'Valid ':'Invalid ')+(r.format||'file')+(r.kind?' ('+r.kind+')':'')+(r.errors.length?'\n'+r.errors.map(e=>'  '+e).join('\n'):''))
  if(!r.valid)process.exitCode=1
  return
 }
 throw Error('Unknown command '+cmd+'. Run forma help')
}

main(process.argv.slice(2)).catch(e=>{console.error('forma: '+e.message);process.exitCode=1})
export {catalogue}
