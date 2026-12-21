const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const serial=c=>JSON.stringify(c,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
const fileURL=s=>!s||(/^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|\.\.?\/)/i.test(s)&&!s.includes('\\'))
function validate(c){
 if(!c||!Number.isInteger(c.id)||!presets[c.id])throw Error()
 const p=setup(c.id)
 for(const [key,limit] of Object.entries({density:100,radius:100,finish:40,grain:100,angle:180,sheen:100,rig:5,travel:100})){
  if(c[key]===undefined)c[key]=p[key]
  if(key==="density"&&c[key]<10)throw Error()
  if(!Number.isInteger(c[key])||c[key]<0||c[key]>limit)throw Error()
 }
 if(c.frameCap===undefined)c.frameCap=0;if(![0,15,24,30,60].includes(c.frameCap))throw Error()
 for(let key of Object.keys(p))if(typeof c[key]!==typeof p[key])throw Error()
 if(!/^#[0-9a-f]{6}$/i.test(c.tint)||!/^[- A-Za-z0-9_]{1,56}$/.test(c.font)||c.text.length>250||!Array.isArray(c.images)||c.images.length>7||!c.images.every(v=>typeof v==='string'&&(!v||/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(v)))||!Array.isArray(c.urls)||!c.urls.every(v=>typeof v==='string'&&fileURL(v))||!Array.isArray(c.track)||c.track.length>800||!c.track.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))throw Error()
 for(let [k,a,b] of [['material',0,2],['physics',0,7],['motion',0,3],['quality',.4,1.5],['damping',0,100],['detail',0,100],['speed',.1,2.5],['scale',40,160],['blend',0,100]])if(!Number.isFinite(c[k])||c[k]<a||c[k]>b)throw Error()
 if(![c.material,c.physics,c.motion].every(Number.isInteger))throw Error()
 for(let k in p)p[k]=c[k]
 for(const [k,a,b] of [['opacity',.1,1],['tracking',-5,30],['weight',300,900]])if(c[k]!==undefined){if(!Number.isFinite(c[k])||c[k]<a||c[k]>b)throw Error();p[k]=c[k]}
 for(let k of ['time','rx','ry','scroll'])if(Number.isFinite(c[k]))p[k]=c[k]
 if(c.model){if(!usesMesh(c.id))throw Error();p.model=checkedModel(c.model)}
 if(c.shape!==undefined){if(!usesMesh(c.id)||!['sphere','cube','torus','cylinder','cone'].includes(c.shape))throw Error();if(!c.model)p.shape=c.shape}
 if(!c.model&&Number.isFinite(c.morph))p.morph=Math.max(0,Math.min(1,c.morph))
 return p
}
function readScene(o){
 const valid=b=>{if(!b)throw Error('Invalid scene file')},color=c=>/^#[\da-f]{6}$/i.test(c),num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
 valid(o.version===3&&typeof o.name==='string'&&o.name.length<=100&&color(o.bg)&&color(o.halo)&&num(o.duration,1,120)&&num(o.ambient,0,100)&&['Loop','Once','Scroll'].includes(o.driver)&&Array.isArray(o.layers)&&o.layers.length<=48)
 for(const l of o.layers){
  const model={button:action,text:copyLayer,light:lightLayer,dust:particles,asset:()=>elementLayer(0),image:()=>imageLayer('')}
  valid(Object.hasOwn(model,l.kind))
  for(let [k,v] of Object.entries(model[l.kind]()))if(v!==null)valid(typeof v===typeof l[k]&&(typeof v!=='number'||num(l[k],-10000,10000)))
  for(let b of [l,l.mobile].filter(Boolean))valid(num(b.w,1,200)&&num(b.h,1,200)&&num(b.x,-100,200)&&num(b.y,-100,200))
  valid(color(l.tone)&&(!l.tint||color(l.tint))&&num(l.start,0,o.duration)&&num(l.end,l.start,o.duration)&&Array.isArray(l.keys)&&l.keys.length<=500)
  if(l.curve!==undefined)valid(Array.isArray(l.curve)&&l.curve.length===4&&l.curve.every((n,i)=>i%2?num(n,-.2,1.2):num(n,0,1)))
  for(let k of l.keys)valid(num(k.at,0,o.duration)&&['dx','dy','turn','scale','opacity'].every(p=>num(k[p],-5000,5000)))
  if(l.kind==='asset')l.cfg=validate(l.cfg)
  if(l.kind==='light')valid(forms.includes(l.form)&&Array.isArray(l.colors)&&l.colors.length>=2&&l.colors.length<=10&&l.colors.every(color))
  if(['dust','light'].includes(l.kind))valid(num(l.density,0,100))
  if(l.kind==='image')valid(/^data:image\/(webp|jpeg|png);base64,[a-z0-9+/=]+$/i.test(l.src))
  if(l.kind==='button')valid(color(l.ink)&&fileURL(l.url)&&num(l.note,30,600))
 }
 return o
}
function imageLayer(src){return base('image','Image',50,50,48,56,{src,alt:'',fit:'cover',radius:0,tone:layerTones[5]})}
function portable(p,format){
 if(format==='json')return serial(toSpec(p))
 let data=serial(p)
 const settings='// Lissome settings — edit the JSON below or copy it into Lissome.\nconst lissomeSettings = '+serial({spec:'forma/1',kind:'scene',scene:p})+';\n// End Lissome settings\n'
 const has=f=>p.layers.some(f)
 let source=[usesMesh,samplePath,has(l=>l.kind==='light')&&spectra,has(l=>usesMesh(l.cfg?.id))&&Forma,has(l=>l.cfg&&!usesMesh(l.cfg.id))&&studioSource(p.layers.filter(l=>l.cfg&&!usesMesh(l.cfg.id)).map(l=>l.cfg.id)),pose,playScene].filter(Boolean).map(x=>x.toString()).join('\n')
 const scroll=p.driver==='Scroll'
 if(format==='module')return settings+source+'\nexport const project=lissomeSettings.scene;\nexport function mount(host,options={}){return playScene(host,project,options)}\n'
 let embed='<div style="position:relative;'+(scroll?'height:300vh':'')+'"><div style="'+(scroll?'position:sticky;top:0;':'')+'"></div></div><script>(()=>{\n'+settings+source+'\nplayScene(document.currentScript.previousElementSibling.firstElementChild,lissomeSettings.scene);})();</script>'
 if(format==='embed')return embed
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeText(p.name)+'</title><style>body{margin:0;background:'+p.bg+'}</style></head><body>'+embed+(typeof fontCSS==='string'?'<style>'+fontCSS+'</style>':'')+'</body></html>'
}

let fontReady
function withExportFont(fn){
 if(typeof fontCSS==='string')return fn()
 if(!fontReady)fontReady=new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src='font.js'
  tag.onload=resolve
  tag.onerror=()=>{fontReady=null;reject(new Error('Font unavailable'))}
  document.head.append(tag)
 })
 return fontReady.then(fn,()=>{if(confirm('Font unavailable. Continue with a system font?'))fn()})
}
