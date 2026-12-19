const home='https://lissome-motion-lab-ka57.mawaiss564.chatgpt.site/'
const {templates,finishNames,rigs,images,bundles}=catalogue
const physics=['Drift','Spring','Wave','Twist','Orbit','Magnet','Elastic','Vortex'],motion=['Float','Spin','Pulse','Scroll']
const info={name:'lissome-motion',title:'Lissome Motion',version:'1.0.0'}
const versions=['2026-07-28','2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const capabilities={tools:{}}
const str=(description,maxLength=120)=>({type:'string',description,maxLength})
const num=(minimum,maximum,type='integer')=>({type,minimum,maximum})
const choice=values=>({type:'string',enum:values})
const obj=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false})
const template=str('Template name or slug from search_templates, e.g. spiral-galaxy')
const settings={
 tint:{type:'string',pattern:'^#[0-9A-Fa-f]{6}$'},speed:num(.1,2.5,'number'),scale:num(40,160),detail:num(0,100),
 physics:choice(physics),motion:choice(motion),blend:num(0,100),damping:num(0,100),
 interactive:{type:'boolean'},reverse:{type:'boolean'},frameCap:{type:'integer',enum:[0,15,24,30,60]},
 quality:num(.4,1.5,'number'),opacity:num(.1,1,'number'),text:str('Editable text. Separate multiple labels with |.',250),font:{type:'string',pattern:'^[- A-Za-z0-9_]{1,56}$'},
 finish:choice(finishNames),angle:num(0,180),grain:num(0,100),sheen:num(0,100),camera:choice(rigs),travel:num(0,100),
 shape:choice(['Template','Sphere','Cube','Torus','Cylinder','Cone']),density:num(10,100),radius:num(0,100),material:choice(['Chrome','Satin','Wireframe','Bright','Soft','Fine','Luminous','Outline'])
}
const personalityNames=Object.keys(catalogue.motion.personalities),recipeNames=Object.keys(catalogue.motion.recipes)
const mix={template,settings:obj(settings),personality:{...choice(personalityNames),description:'Motion personality applied before settings'},recipe:{...choice(recipeNames),description:'Named bundle of personality, tint and font. Settings still win.'}}
const colour={type:'string',pattern:'^#[0-9A-Fa-f]{6}$'}
const tools=[]
function add(name,title,description,properties={},required=[]){
 tools.push({name,title,description,inputSchema:obj(properties,required),annotations:{title,readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}})
}
add('search_templates','Search Lissome','Find reusable website animations by name, collection, interaction, mood, colour or use. Omit query to browse.',{query:str('Try particles, typography, scroll or sculpture'),limit:num(1,templates.length),offset:num(0,templates.length-1)})
add('get_template','Inspect a template','Get default values, supported settings, which public controls (speed, intensity, colour, personality, brand, shape) change this template, interaction hints and original module link.',{template},['template'])
add('preview_template','Preview a template','Return a static image of the original template and its live gallery link. Custom settings are not rendered.',{template},['template'])
add('mix_template','Mix a preset','Make an editable Lissome JSON preset with validated overrides. No changes to saved projects.',mix,['template'])
add('generate_variations','Generate variations','Generate reproducible settings for one template. Supplied settings stay locked. Pass a result to export_component.',{...mix,seed:num(1,999999999),count:num(1,8)},['template'])
add('get_motion_tokens','Get motion tokens','Return Lissome motion tokens as W3C Design Tokens JSON (dtcg) or CSS custom properties, plus the named recipes. Durations shorten to 1ms under prefers-reduced-motion in CSS.',{personality:choice(personalityNames),format:choice(['dtcg','css'])})
add('compose_scene','Compose a scene','Combine up to six templates into one Lissome scene (spec v1) that opens in Composer and builder. Layout is a responsive grid; mobile stacks vertically.',{name:str('Scene name',100),driver:choice(['Loop','Once','Scroll']),background:colour,items:{type:'array',minItems:1,maxItems:6,items:obj({template,settings:obj(settings),personality:mix.personality,recipe:mix.recipe},['template'])}},['items'])
add('validate_file','Validate a Lissome file','Check a Lissome preset, template config, scene, page or spec v1 file against the Lissome spec schema. Returns the detected format and any errors. Lissome runs a fuller check when the file is imported.',{file:str('The file contents as text',3000000)},['file'])
add('search_essentials','Search Lissome Essentials','Find working interface components with motion: real HTML, keyboard accessible, no dependencies (forms, loading, numbers, navigation, reveals, shop, pointer, site-wide). Omit query to list all.',{query:str('Try toast, password, tabs or pricing'),group:choice(catalogue.essentials.groups)})
add('get_essential','Get an essential','Return a ready-to-paste component. snippet is one self-contained block (style, markup, script); split returns html, css and js separately. All honour prefers-reduced-motion and <html data-motion="reduce">. Restyle with --fx-accent, --fx-ink, --fx-paper, --fx-line, --fx-muted, --fx-dur, --fx-ease and --fx-spring.',{name:str('Essential slug or name from search_essentials'),format:choice(['snippet','split'])},['name'])
add('export_component','Export a component','Generate a ready-to-save website component. Use preset for Lissome import, module for local JavaScript, html for a standalone page, embed for inline HTML or react for a React component with a companion module. Vue, Svelte, Framer, Webflow, WordPress and Shopify exports include their renderer. Join source parts in order without separators.',{...mix,format:choice(['preset','module','html','embed','react',...Object.keys(platformFormats)]),part:num(1,64)},['template','format'])
function check(s,v,path='arguments'){
 const fail=reason=>{throw Error(path+' '+reason)}
 if(s.type==='array'){
  if(!Array.isArray(v)||v.length<(s.minItems||0)||v.length>s.maxItems)fail('needs '+(s.minItems||0)+' to '+s.maxItems+' items')
  v.forEach((x,i)=>check(s.items,x,path+'['+i+']'))
 }else if(s.type==='object'){
  if(!v||typeof v!=='object'||Array.isArray(v))fail('must be an object')
  for(const k of s.required)if(!Object.hasOwn(v,k))fail('requires '+k)
  for(const [k,val] of Object.entries(v)){
   if(!Object.hasOwn(s.properties,k))fail('has an unknown field '+k.slice(0,50))
   check(s.properties[k],val,path+'.'+k)
  }
 }else if(s.type==='integer'||s.type==='number'){
  if(!Number.isFinite(v)||(s.type==='integer'&&!Number.isInteger(v))||v<s.minimum||v>s.maximum)fail('needs '+(s.minimum!==undefined?s.minimum+' to '+s.maximum:s.type))
 }else if(typeof v!==s.type||v.length>s.maxLength||s.pattern&&!new RegExp(s.pattern).test(v))fail('has an invalid value')
 if(s.enum&&!s.enum.includes(v))fail('must be one of '+s.enum.join(', '))
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const summary=t=>({name:t.name,slug:t.slug,group:t.group,mood:t.mood,colour:t.colour,use:t.use,tier:t.tier||'free',mobileLightEstimate:t.light,preview:home+t.preview})
function supported(t){
 let fields={...settings}
 if(!t.solid)for(const k of ['finish','angle','grain','sheen'])delete fields[k]
 if(t.kind!=='mesh'){delete fields.camera;delete fields.travel;delete fields.shape}
 if(t.group!=='Particles'){delete fields.radius;delete fields.density}
 if(!t.defaults.text){delete fields.text;delete fields.font}
 fields.material=choice(t.solid?['Chrome','Satin','Wireframe']:t.kind==='mesh'?['Bright','Soft','Fine']:['Luminous','Soft','Outline'])
 return fields
}
function personalise(t,o,name){
 const p=catalogue.motion.personalities[name]
 if(!p)return o
 const out={...o,speed:p.speed,damping:p.damping},quiet=catalogue.motion.quietUses.includes(t.use)
 if(t.kind==='mesh'){out.blend=Math.round(Math.min(100,(o.blend||34)*p.blend/34));return out}
 out.physics=quiet?(p.physics===1?1:0):p.physics
 out.blend=quiet?Math.min(12,Math.round(p.blend/4)):p.blend
 return out
}
function customise(t,overrides,style={}){
 const allowed=supported(t),shaped=overrides.shape&&overrides.shape!=='Template'
 // A plain solid has no point cloud: Density and Point size do nothing and the material buttons are the solid ones.
 if(shaped){delete allowed.density;delete allowed.radius;allowed.material=choice(['Chrome','Satin','Wireframe'])}
 check(obj(allowed),overrides,'settings')
 let base={...t.defaults}
 const r=catalogue.motion.recipes[style.recipe]
 if(r){base=personalise(t,base,r.personality);base.tint=r.tint;base.font=r.font}
 if(style.personality)base=personalise(t,base,style.personality)
 const o={...base,...overrides}
 for(const key of ['motion','physics','camera','material','finish'])if(Object.hasOwn(overrides,key)){
  o[key==='camera'?'rig':key]=allowed[key].enum.indexOf(overrides[key])
 }
 delete o.camera;delete o.shape
 if(overrides.shape&&overrides.shape!=='Template')o.shape=overrides.shape.toLowerCase()
 if(overrides.physics!==undefined&&overrides.blend===undefined)o.blend=68
 if(overrides.material!==undefined&&overrides.finish===undefined)o.finish=0
 if(o.finish&&o.material===2)throw Error('Choose a solid material for a lab finish.')
 if(o.text&&o.text.split('|').length>7)throw Error('Use at most seven text labels.')
 return {spec:'forma/1',kind:'template',template:o}
}
const serial=value=>JSON.stringify(value,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
function output(t,preset,format,part){
 const o=preset.template,opts='// Lissome settings — edit the JSON below or copy it into Lissome.\nconst lissomeSettings = '+serial({spec:'forma/1',kind:'template',template:o})+';\n// End Lissome settings\n',runtime=bundles[t.kind],scroll=o.motion===3
 let src,filename=t.slug,extra={}
 const style=scroll?'position:sticky;top:0;height:100dvh':'position:relative;height:clamp(320px,65vh,900px)'
 const markup='<div style="height:'+(scroll?'300vh':'auto')+'"><div style="'+style+'"><canvas aria-label="'+t.name+'"></canvas><script>(()=>{\n'+opts+runtime+'\nmountTemplate(document.currentScript.previousElementSibling,lissomeSettings.template)})();</script></div></div>'
 if(format==='preset'){src=JSON.stringify(preset,null,2);filename+='.forma.json'}
 if(format==='html'||format==='embed'){
  src=format==='html'?'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t.name+'</title><body style="margin:0;background:#101014">'+markup+'</body></html>':markup
  filename+=format==='html'?'.html':'.embed.html'
 }
 if(format==='module'){
  src=opts+'export const preset=lissomeSettings.template;\nexport function mount(canvas,overrides={}){return mountTemplate(canvas,{...preset,...overrides})}\n'+runtime
  filename+='.mjs'
 }
 if(format==='react'){
  src='"use client";\nimport { useEffect, useRef } from "react";\nimport { mount } from "./'+t.slug+'.mjs";\n'+opts+'export default function LissomeMotion(){\n const canvas=useRef(null);\n useEffect(()=>{const view=mount(canvas.current,lissomeSettings.template);return ()=>view.destroy()},[]);\n return <div style={{height:"'+(scroll?'300vh':'auto')+'"}}><div style={{position:"'+(scroll?'sticky':'relative')+'",top:0,height:"'+(scroll?'100dvh':'65vh')+'"}}><canvas ref={canvas} aria-label="'+t.name+'"/></div></div>\n}\n'
  filename+='.jsx';extra.companion={file:t.slug+'.mjs',download:home+t.module}
 }
 if(Object.hasOwn(platformFormats,format)){
  src=platformExport(format,o,runtime,t.name)
  const [,extension,usage]=platformFormats[format]
  filename+='.'+extension
  extra.instructions=usage
 }
 const parts=Math.ceil(src.length/12000)
 if(part>parts)throw Error('There are only '+parts+' parts.')
 return {filename,part,parts,...extra,source:src.slice((part-1)*12000,part*12000),usage:extra.instructions|| (format==='module'?catalogue.usage:format==='preset'?'Import the JSON in Lissome under Studio tools.':'Keep essential headings and navigation in HTML. Review links before publishing.')}
}
const find=name=>{const t=templates.find(t=>norm(t.name)===norm(name));if(!t)throw Error('Unknown template '+String(name).slice(0,60)+'. Call search_templates to find its slug.');return t}
function motionTokens({personality,format='dtcg'}){
 const m=catalogue.motion
 const recipes=Object.entries(m.recipes).map(([slug,r])=>({slug,...r}))
 if(format==='css')return {format,filename:'lissome-motion'+(personality?'-'+personality:'')+'.css',source:personality?m.css[personality]:m.allCSS,recipes}
 const tokens=personality?{...m.tokens,motion:{[personality]:m.tokens.motion[personality]}}:m.tokens
 return {format,filename:'lissome-motion'+(personality?'-'+personality:'')+'.tokens.json',source:JSON.stringify(tokens,null,2),recipes}
}
function compose({name='Lissome scene',driver='Loop',background='#080716',items}){
 const n=items.length,cols=n<2?1:n<5?2:3,rows=Math.ceil(n/cols),round=v=>Math.round(v*100)/100
 const layers=items.map((item,i)=>{
  const t=find(item.template),cfg=customise(t,item.settings||{},item).template
  const c=i%cols,r=Math.floor(i/cols),cw=100/cols,ch=100/rows
  const box=n<2?{x:50,y:50,w:86,h:88}:{x:round((c+.5)*cw),y:round((r+.5)*ch),w:round(cw*.92),h:round(ch*.92)}
  return {...structuredClone(catalogue.layer),name:t.name,...box,mobile:{x:50,y:round((i+.5)*100/n),w:100,h:round(100/n*.92)},cfg}
 })
 const scene={version:3,name,bg:background.toLowerCase(),halo:'#452064',ambient:46,duration:8,driver,layers}
 return {filename:name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.forma.json',spec:{spec:'forma/1',kind:'scene',scene},usage:'Open Composer or builder and import this file.'}
}
function conform(s,v,path='$'){
 if(s.$ref)return conform(s.$ref.split('/').slice(1).reduce((o,k)=>o[k],catalogue.schema),v,path)
 const errs=[],bad=m=>errs.push(path+' '+m)
 const t=Array.isArray(v)?'array':v===null?'null':typeof v
 if(s.type){const ok=s.type==='integer'?Number.isInteger(v):s.type==='number'?Number.isFinite(v):s.type===t;if(!ok)return [path+' should be '+s.type]}
 if('const' in s&&v!==s.const)bad('should be '+JSON.stringify(s.const))
 if(s.enum&&!s.enum.includes(v))bad('should be one of '+s.enum.join(', '))
 if(typeof v==='number'){if(s.minimum!==undefined&&v<s.minimum)bad('below '+s.minimum);if(s.maximum!==undefined&&v>s.maximum)bad('above '+s.maximum)}
 if(typeof v==='string'){if(s.maxLength!==undefined&&v.length>s.maxLength)bad('too long');if(s.pattern&&!new RegExp(s.pattern).test(v))bad('has an invalid format')}
 if(Array.isArray(v)){if(s.maxItems!==undefined&&v.length>s.maxItems)bad('has too many items');if(s.minItems!==undefined&&v.length<s.minItems)bad('has too few items');if(s.items)v.forEach((x,i)=>errs.push(...conform(s.items,x,path+'['+i+']')))}
 if(t==='object'){for(const k of s.required||[])if(!(k in v))bad('is missing '+k);for(const [k,p] of Object.entries(s.properties||{}))if(k in v)errs.push(...conform(p,v[k],path+'.'+k))}
 if(s.anyOf&&!s.anyOf.some(o=>!conform(o,v,path).length))bad('does not match any allowed shape')
 if(s.oneOf&&s.oneOf.filter(o=>!conform(o,v,path).length).length!==1)bad('should contain exactly one of template, scene or project')
 return errs
}
function validateFile(text){
 let o
 try{o=JSON.parse(text)}catch{return {valid:false,errors:['Not valid JSON']}}
 let doc,format
 if(o&&typeof o==='object'&&'spec' in o){format='forma/1';doc=o}
 else if(o&&typeof o==='object'&&o.forma!==undefined&&o.forma!==2)return {valid:false,errors:['Unsupported lissome marker '+String(o.forma).slice(0,20)]}
 else if(o&&o.version===3&&Array.isArray(o.layers)){format='scene (legacy)';doc={spec:'forma/1',kind:'scene',scene:o}}
 else if(o&&Array.isArray(o.pages)){format='page (legacy)';doc={spec:'forma/1',kind:'project',project:o}}
 else if(o&&o.options&&typeof o.options==='object'){format='preset';doc={spec:'forma/1',kind:'template',template:o.options}}
 else if(o&&Number.isInteger(o.id)){format='template config (legacy)';doc={spec:'forma/1',kind:'template',template:o}}
 else return {valid:false,errors:['Not a Lissome preset, template config, scene or page']}
 const filled=['density','radius','finish','grain','angle','sheen','rig','travel','frameCap']
 const scenes=doc.kind==='project'?(Array.isArray(doc.project?.pages)?doc.project.pages:[]):[doc.scene]
 const configs=doc.kind==='template'?[doc.template]:scenes.flatMap(s=>(Array.isArray(s?.layers)?s.layers:[]).filter(l=>l&&l.kind==='asset').map(l=>l.cfg))
 for(const c of configs)if(c&&typeof c==='object'&&templates[c.id])for(const k of filled)if(!(k in c))c[k]=templates[c.id].defaults[k]??0
 const errors=conform(catalogue.schema,doc)
 for(const c of configs)if(c&&Number.isInteger(c.id)&&!templates[c.id])errors.push('unknown template id '+c.id)
 return {valid:!errors.length,format,kind:doc.kind,errors:errors.slice(0,20),checked:'Lissome spec v1 schema'}
}
const textBlock=v=>({type:'text',text:typeof v==='string'?v:JSON.stringify(v)})
function run(name,args){
 const tool=tools.find(t=>t.name===name)
 if(!tool)throw Error('Unknown Lissome tool')
 check(tool.inputSchema,args)
 const reply=v=>({content:[textBlock(v)]})
 if(name==='search_templates'){
  const q=norm(args.query||''),terms=q.split(' ').filter(Boolean)
  const ranked=templates.map(t=>{
   const title=norm(t.name),group=norm(t.group),tags=norm([t.tags,t.detailLabel,t.interaction,t.solid?'3d material surface sculpture':'',t.kind==='mesh'?'3d':'',t.defaults.text?'text':'',t.defaults.motion===3?'scroll':'',t.name==='Magnetic CTA'?'button':''].join(' '))
   const score=(title===q?100:0)+terms.reduce((sum,w)=>sum+(title.includes(w)?8:group.includes(w)?6:tags.includes(w)?2:0),0)
   return {t,score}
  }).filter(x=>!x.t.retired&&(!q||x.score)).sort((a,b)=>b.score-a.score)
  const start=args.offset||0
  return reply({total:ranked.length,groups:[...new Set(templates.map(t=>t.group))],results:ranked.slice(start,start+(args.limit||10)).map(x=>summary(x.t))})
 }
 if(name==='search_essentials'){
  const q=norm(args.query||''),items=catalogue.essentials.items.filter(e=>(!args.group||e.group===args.group)&&(!q||q.split(' ').every(w=>norm(e.name+' '+e.group+' '+e.summary+' '+e.slug).includes(w))))
  return reply({total:items.length,groups:catalogue.essentials.groups,results:items.map(e=>({slug:e.slug,name:e.name,group:e.group,summary:e.summary,bytes:e.source.length}))})
 }
 if(name==='get_essential'){
  const e=catalogue.essentials.items.find(e=>e.slug===norm(args.name).replace(/ /g,'-')||norm(e.name)===norm(args.name))
  if(!e)throw Error('Unknown essential. Call search_essentials to find its slug.')
  const usage='Paste where the component should appear. '+(e.api?e.api+' ':'')+'Theme with --fx-accent and --fx-dur. Add the motion-toggle essential to let visitors calm every component at once.'
  return reply(args.format==='split'?{slug:e.slug,name:e.name,files:{[e.slug+'.html']:e.html,[e.slug+'.css']:e.css,...(e.js&&{[e.slug+'.js']:e.js})},usage}:{slug:e.slug,name:e.name,filename:e.slug+'.html',source:e.source,usage})
 }
 if(name==='get_motion_tokens')return reply(motionTokens(args))
 if(name==='validate_file')return reply(validateFile(args.file))
 if(name==='compose_scene')return reply(compose(args))
 const t=templates.find(t=>norm(t.name)===norm(args.template))
 if(!t)throw Error('Unknown template. Call search_templates to find its slug.')
 if(name==='preview_template')return {content:[textBlock(summary(t)),{type:'image',mimeType:'image/jpeg',data:images[t.id]}]}
 if(name==='get_template')return reply({...summary(t),module:home+t.module,interaction:t.interaction,detailLabel:t.detailLabel,...(t.essentials&&{workingVersions:t.essentials}),defaults:t.defaults,controls:supported(t),compatibility:t.controls})
 const overrides=args.settings||{},style={personality:args.personality,recipe:args.recipe},preset=customise(t,overrides,style)
 if(name==='mix_template')return reply(preset)
 if(name==='generate_variations'){
  let seed=args.seed||42
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
  return reply(Array.from({length:args.count||3},()=>{
   const settings={tint:templates[rand(templates.length)].defaults.tint,speed:(5+rand(12))/10,detail:20+rand(71),physics:physics[rand(8)],blend:30+rand(61)}
   if(t.solid&&!overrides.material)settings.finish=finishNames[1+rand(40)]
   if(t.kind==='mesh')settings.camera=rigs[rand(rigs.length)]
   Object.assign(settings,overrides);customise(t,settings,style)
   return {template:t.slug,settings,...(args.personality&&{personality:args.personality}),...(args.recipe&&{recipe:args.recipe})}
  }))
 }
 return reply(output(t,preset,args.format,args.part||1))
}
function rpc(request){
 const {id,method,params}=request||{}
 const error=(code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}})
 if(request?.jsonrpc!=='2.0'||typeof method!=='string'||(id!==undefined&&id!==null&&!['string','number'].includes(typeof id)))return error(-32600,'Invalid request')
 if(id===undefined)return null
 let result
 if(method==='server/discover')result={supportedVersions:versions,capabilities,serverInfo:info}
 else if(method==='initialize')result={protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:'2025-11-25',capabilities,serverInfo:info}
 else if(method==='ping')result={}
 else if(method==='tools/list')result={tools}
 else if(method==='tools/call'){
  if(typeof params?.name!=='string')return error(-32602,'Missing tool name')
  if(!tools.some(t=>t.name===params.name))return error(-32602,'Unknown tool')
  try{result=run(params.name,params.arguments??{})}catch(e){result={isError:true,content:[textBlock(e.message)]}}
 }else return error(-32601,'Method not found')
 return {jsonrpc:'2.0',id,result}
}
