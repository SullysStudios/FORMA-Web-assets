const home='https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/'
const {templates,finishNames,rigs,images,bundles}=catalogue
const physics=['Drift','Spring','Wave','Twist','Orbit','Magnet','Elastic','Vortex'],motion=['Float','Spin','Pulse','Scroll']
const info={name:'forma-motion',title:'Forma Motion',version:'1.1.0'}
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
 quality:num(.4,1.5,'number'),text:str('Editable text. Separate multiple labels with |.',250),font:{type:'string',pattern:'^[- A-Za-z0-9_]{1,56}$'},
 finish:choice(finishNames),angle:num(0,180),grain:num(0,100),sheen:num(0,100),camera:choice(rigs),travel:num(0,100),
 density:num(10,100),radius:num(0,100),material:choice(['Chrome','Satin','Wireframe','Bright','Soft','Fine','Luminous','Outline'])
}
const mix={template,settings:obj(settings)}
const tools=[]
function add(name,title,description,properties={},required=[]){
 tools.push({name,title,description,inputSchema:obj(properties,required),annotations:{title,readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}})
}
add('search_templates','Search Forma','Find reusable website animations by name, collection, interaction, mood, colour or use. Omit query to browse.',{query:str('Try particles, typography, scroll or sculpture'),limit:num(1,templates.length),offset:num(0,templates.length-1)})
add('get_template','Inspect a template','Get default values, supported controls, interaction hints and original module link.',{template},['template'])
add('preview_template','Preview a template','Return a static image of the original template and its live gallery link. Custom settings are not rendered.',{template},['template'])
add('mix_template','Mix a preset','Make an editable Forma JSON preset with validated overrides. No changes to saved projects.',mix,['template'])
add('generate_variations','Generate variations','Generate reproducible settings for one template. Supplied settings stay locked. Pass a result to export_component.',{...mix,seed:num(1,999999999),count:num(1,8)},['template'])
add('export_component','Export a component','Generate a ready-to-save website component. Use preset for Forma import, module for local JavaScript, html for a standalone page, embed for inline HTML or react for a React component with a companion module. Vue, Svelte, Framer, Webflow, WordPress and Shopify exports include their renderer. Join source parts in order without separators.',{...mix,format:choice(['preset','module','html','embed','react',...Object.keys(platformFormats)]),part:num(1,20)},['template','format'])
function check(s,v,path='arguments'){
 const fail=reason=>{throw Error(path+' '+reason)}
 if(s.type==='object'){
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
const summary=t=>({name:t.name,slug:t.slug,group:t.group,mood:t.mood,colour:t.colour,use:t.use,mobileLightEstimate:t.light,preview:home+t.preview})
function supported(t){
 let fields={...settings}
 if(!t.solid)for(const k of ['finish','angle','grain','sheen'])delete fields[k]
 if(t.kind!=='mesh'){delete fields.camera;delete fields.travel}
 if(t.group!=='Particles'){delete fields.radius;delete fields.density}
 if(!t.defaults.text){delete fields.text;delete fields.font}
 fields.material=choice(t.solid?['Chrome','Satin','Wireframe']:t.kind==='mesh'?['Bright','Soft','Fine']:['Luminous','Soft','Outline'])
 return fields
}
function customise(t,overrides){
 const allowed=supported(t)
 check(obj(allowed),overrides,'settings')
 const o={...t.defaults,...overrides}
 for(const key of ['motion','physics','camera','material','finish'])if(Object.hasOwn(overrides,key)){
  o[key==='camera'?'rig':key]=allowed[key].enum.indexOf(overrides[key])
 }
 delete o.camera
 if(overrides.physics!==undefined&&overrides.blend===undefined)o.blend=68
 if(overrides.material!==undefined&&overrides.finish===undefined)o.finish=0
 if(o.finish&&o.material===2)throw Error('Choose a solid material for a lab finish.')
 if(o.text&&o.text.split('|').length>7)throw Error('Use at most seven text labels.')
 return {forma:2,template:t.name,options:o}
}
const serial=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
function output(t,preset,format,part){
 const o=preset.options,opts=serial(o),runtime=bundles[t.kind],scroll=o.motion===3
 let src,filename=t.slug,extra={}
 const style=scroll?'position:sticky;top:0;height:100dvh':'position:relative;height:clamp(320px,65vh,900px)'
 const markup='<div style="height:'+(scroll?'300vh':'auto')+'"><div style="'+style+'"><canvas aria-label="'+t.name+'"></canvas><script>(()=>{\n'+runtime+'\nmountTemplate(document.currentScript.previousElementSibling,'+opts+')})();</script></div></div>'
 if(format==='preset'){src=JSON.stringify(preset,null,2);filename+='.json'}
 if(format==='html'||format==='embed'){
  src=format==='html'?'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t.name+'</title><body style="margin:0;background:#101014">'+markup+'</body></html>':markup
  filename+=format==='html'?'.html':'.embed.html'
 }
 if(format==='module'){
  src='export const preset='+opts+'\nexport function mount(canvas,overrides={}){return mountTemplate(canvas,{...preset,...overrides})}\n'+runtime
  filename+='.mjs'
 }
 if(format==='react'){
  src='"use client";\nimport { useEffect, useRef } from "react";\nimport { mount } from "./'+t.slug+'.mjs";\nexport default function FormaMotion(){\n const canvas=useRef(null);\n useEffect(()=>{const view=mount(canvas.current,'+opts+');return ()=>view.destroy()},[]);\n return <div style={{height:"'+(scroll?'300vh':'auto')+'"}}><div style={{position:"'+(scroll?'sticky':'relative')+'",top:0,height:"'+(scroll?'100dvh':'65vh')+'"}}><canvas ref={canvas} aria-label="'+t.name+'"/></div></div>\n}\n'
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
 return {filename,part,parts,...extra,source:src.slice((part-1)*12000,part*12000),usage:extra.instructions|| (format==='module'?catalogue.usage:format==='preset'?'Import the JSON in Forma under Studio tools.':'Keep essential headings and navigation in HTML. Review links before publishing.')}
}
const textBlock=v=>({type:'text',text:typeof v==='string'?v:JSON.stringify(v)})
function run(name,args){
 const tool=tools.find(t=>t.name===name)
 if(!tool)throw Error('Unknown Forma tool')
 check(tool.inputSchema,args)
 const reply=v=>({content:[textBlock(v)]})
 if(name==='search_templates'){
  const q=norm(args.query||''),terms=q.split(' ').filter(Boolean)
  const ranked=templates.map(t=>{
   const title=norm(t.name),group=norm(t.group),tags=norm([t.tags,t.detailLabel,t.interaction,t.solid?'3d material surface sculpture':'',t.kind==='mesh'?'3d':'',t.defaults.text?'text':'',t.defaults.motion===3?'scroll':'',t.name==='Magnetic CTA'?'button':''].join(' '))
   const score=(title===q?100:0)+terms.reduce((sum,w)=>sum+(title.includes(w)?8:group.includes(w)?6:tags.includes(w)?2:0),0)
   return {t,score}
  }).filter(x=>!q||x.score).sort((a,b)=>b.score-a.score)
  const start=args.offset||0
  return reply({total:ranked.length,groups:[...new Set(templates.map(t=>t.group))],results:ranked.slice(start,start+(args.limit||10)).map(x=>summary(x.t))})
 }
 const t=templates.find(t=>norm(t.name)===norm(args.template))
 if(!t)throw Error('Unknown template. Call search_templates to find its slug.')
 if(name==='preview_template')return {content:[textBlock(summary(t)),{type:'image',mimeType:'image/jpeg',data:images[t.id]}]}
 if(name==='get_template')return reply({...summary(t),module:home+t.module,interaction:t.interaction,detailLabel:t.detailLabel,defaults:t.defaults,controls:supported(t)})
 const overrides=args.settings||{},preset=customise(t,overrides)
 if(name==='mix_template')return reply(preset)
 if(name==='generate_variations'){
  let seed=args.seed||42
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
  return reply(Array.from({length:args.count||3},()=>{
   const settings={tint:templates[rand(templates.length)].defaults.tint,speed:(5+rand(12))/10,detail:20+rand(71),physics:physics[rand(8)],blend:30+rand(61)}
   if(t.solid&&!overrides.material)settings.finish=finishNames[1+rand(40)]
   if(t.kind==='mesh')settings.camera=rigs[rand(rigs.length)]
   Object.assign(settings,overrides);customise(t,settings)
   return {template:t.slug,settings}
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
