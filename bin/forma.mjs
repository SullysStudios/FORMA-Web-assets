#!/usr/bin/env node
// Forma CLI. Uses the same engine as the MCP server, so results match the hosted and local MCP exactly.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createRequire} from 'node:module'

const root=new URL('../',import.meta.url)
const read=f=>readFileSync(new URL(f,root),'utf8')
const source='const catalogue='+read('mcp/snapshot/catalogue.json')+'\n'+read('dist/platforms.js')+'\n'+read('mcp/worker/core.js')+'\nexport {run,info,tools,catalogue}'
const {run,info,catalogue}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))

const help=`Forma ${info.version}: website motion from the terminal

Usage: forma <command> [options]

  list [query]                 Search templates (--limit n, --offset n)
  show <template>              Defaults and supported settings
  essentials [query]           Working UI components (--group name)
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
  licence <key>                Check a licence key offline (or --file <path>, or FORMA_LICENCE)
  mcp                          Start the local MCP server on stdio

Common: --out <dir or file>, --force to overwrite, --json for raw output.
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
  if(['force','json','help','version'].includes(key)){args[key]=true;continue}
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

async function main(argv){
 const a=parse(argv),[cmd,...rest]=a._
 if(a.version)return console.log(info.version)
 if(!cmd||a.help||cmd==='help')return console.log(help)
 if(cmd==='licence'||cmd==='license'){
  const {verifyLicence}=createRequire(import.meta.url)(new URL('dist/licence.js',root).pathname)
  const key=a.file?readFileSync(resolve(a.file),'utf8'):rest[0]||process.env.FORMA_LICENCE
  if(!key)throw Error('Give a key, --file <path> or set FORMA_LICENCE')
  const r=await verifyLicence(key,a['public-key']?{publicKey:JSON.parse(readFileSync(resolve(a['public-key']),'utf8'))}:{})
  show(a,r,r.valid?'Valid '+r.tier+' licence '+r.id+(r.holder?' for '+r.holder:'')+(r.expires?', expires '+new Date(r.expires*1000).toISOString().slice(0,10):', no expiry'):'Not valid: '+r.reason)
  if(!r.valid)process.exitCode=1
  return
 }
 if(cmd==='mcp'){await import(new URL('mcp/scripts/local.mjs',root));return}
 if(cmd==='list'){
  const r=call('search_templates',{...(rest.length&&{query:rest.join(' ')}),limit:Number(a.limit||20),...(a.offset&&{offset:Number(a.offset)})})
  return show(a,r,r.results.map(t=>t.slug.padEnd(26)+t.group.padEnd(20)+t.use).join('\n')+'\n'+r.results.length+' of '+r.total)
 }
 const need=()=>{if(!rest[0])throw Error('Name a template. Try: forma list');return rest[0]}
 if(cmd==='show'){
  const r=call('get_template',{template:need()})
  return show(a,r,r.name+' ('+r.slug+')\n'+r.group+' · '+r.use+' · '+r.mood+'\n'+r.interaction+'\n\nSettings: '+Object.keys(r.controls).join(', ')+'\nPreview: '+r.preview)
 }
 if(cmd==='essentials'){
  const r=call('search_essentials',{...(rest.length&&{query:rest.join(' ')}),...(a.group&&{group:a.group})})
  return show(a,r,r.results.map(e=>e.slug.padEnd(20)+e.group.padEnd(22)+e.name).join('\n')+'\n'+r.total+' essentials. Add one with: forma add <slug>')
 }
 if(cmd==='add'&&rest[0]&&catalogue.essentials.items.some(e=>e.slug===rest[0])){
  const format=a.format==='split'?'split':'snippet',r=call('get_essential',{name:rest[0],format}),dir=resolve(a.out||'.')
  mkdirSync(dir,{recursive:true})
  if(format==='split')for(const [f,text] of Object.entries(r.files))save(join(dir,f),text+'\n',a.force)
  else save(join(dir,r.filename),r.source,a.force)
  return console.log(r.usage)
 }
 if(cmd==='add'){
  const template=need(),format=a.format||'html',base={template,format,settings:settings(a.set),...style(a)}
  const r=full(base),dir=resolve(a.out||'.')
  mkdirSync(dir,{recursive:true})
  save(join(dir,r.filename),r.source,a.force)
  if(format==='react')save(join(dir,r.companion.file),full({...base,format:'module'}).source,a.force)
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
