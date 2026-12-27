// See it on your site: place a Lissome hero or Essential on a screenshot. Everything runs in the page; nothing is uploaded.
;(()=>{
 const $=id=>document.getElementById(id)
 const stage=$('stage'),layer=$('layer'),comp=$('comp'),say=$('say')
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const kind=()=>document.querySelector('input[name=kind]:checked').value
 let canvas=null,handle=null,token=0,styleEl=null,shotUrl='',paused=false
 const tell=m=>{say.textContent=m}
 // Sources of choice: the catalogue and the Essentials list.
 const fill=(sel,groups)=>{for(const [label,items] of groups){if(!items.length)continue;const g=document.createElement('optgroup');g.label=label;for(const [v,t] of items){const o=document.createElement('option');o.value=v;o.textContent=t;g.append(o)}sel.append(g)}}
 fetch('registry.json').then(r=>r.json()).then(r=>{
  const live=r.templates.filter(t=>!t.retired),heroes=live.filter(t=>t.poster),rest=live.filter(t=>!t.poster)
  fill($('template'),[['Heroes',heroes.map(t=>[t.slug,t.name])],['All other templates',rest.map(t=>[t.slug,t.name])]])
  const want=new URLSearchParams(location.search).get('template')
  if(want&&live.some(t=>t.slug===want))$('template').value=want
  renderHero()
 }).catch(()=>tell('The template list could not load. Refresh to try again.'))
 const items=essentials.filter(e=>e.slug!=='motion-toggle')
 const groups={};for(const e of items)(groups[e.group]=groups[e.group]||[]).push([e.slug,e.name])
 fill($('essential'),Object.entries(groups))
 // Background: a sample page or the visitor's screenshot.
 function showShot(file){
  if(!file||!/^image\//.test(file.type)){tell('Choose an image file (PNG, JPG or WebP).');return}
  if(shotUrl)URL.revokeObjectURL(shotUrl)
  shotUrl=URL.createObjectURL(file);$('shotImg').src=shotUrl;$('shotImg').hidden=false;$('sampleBg').hidden=true
  tell('Screenshot added. It stays in your browser.')
 }
 $('shot').onchange=e=>showShot(e.target.files[0])
 $('sample').onclick=()=>{$('shotImg').hidden=true;$('sampleBg').hidden=false;tell('Showing the sample page.')}
 stage.ondragover=e=>{e.preventDefault();stage.dataset.over='true'}
 stage.ondragleave=()=>{delete stage.dataset.over}
 stage.ondrop=e=>{e.preventDefault();delete stage.dataset.over;showShot(e.dataTransfer.files[0])}
 // Hero or background: a live canvas from the exported module.
 function clearHero(){token++;if(handle&&handle.destroy)handle.destroy();handle=null;if(canvas)canvas.remove();canvas=null}
 async function renderHero(){
  const slug=$('template').value;if(!slug||kind()!=='hero')return
  clearHero();const mine=token
  canvas=document.createElement('canvas');layer.append(canvas)
  try{
   const mod=await import('./registry/'+slug+'.mjs')
   if(mine!==token)return
   handle=mod.mount(canvas,{tint:$('tint').value,controls:false,poster:false,paused:paused||reduce()})
   canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true')
   tell($('template').selectedOptions[0].textContent+' placed.')
  }catch(err){tell('That template could not load here. Try another.')}
  style()
 }
 function style(){
  layer.dataset.place=$('place').value
  layer.style.opacity=$('opacity').value/100
  layer.style.mixBlendMode=$('blend').value
 }
 // Component: real Essential markup with its own CSS and script, scoped to its class.
 function renderComp(){
  if(kind()!=='component')return
  if(styleEl)styleEl.remove()
  const e=essentials.find(x=>x.slug===$('essential').value);if(!e)return
  const p=essentialParts(e)
  styleEl=document.createElement('style');styleEl.textContent=p.css;document.head.append(styleEl)
  comp.innerHTML=p.html;comp.dataset.place=$('cplace').value;comp.hidden=false
  if(p.js)try{new Function(p.js)()}catch(err){tell('That component could not start here.')}
  tell(e.name+' placed.')
 }
 function mode(){
  const hero=kind()==='hero'
  $('heroControls').hidden=!hero;$('compControls').hidden=hero;layer.hidden=!hero;comp.hidden=hero
  if(hero){comp.textContent='';renderHero()}else{clearHero();renderComp()}
 }
 document.querySelectorAll('input[name=kind]').forEach(r=>r.onchange=mode)
 $('template').onchange=renderHero
 $('place').onchange=$('opacity').oninput=$('blend').onchange=style
 $('tint').onchange=renderHero
 $('essential').onchange=renderComp
 $('cplace').onchange=()=>{comp.dataset.place=$('cplace').value}
 $('pause').onclick=()=>{
  paused=!paused;$('pause').setAttribute('aria-pressed',paused);$('pause').textContent=paused?'Play motion':'Pause motion'
  if(canvas&&canvas.forma&&canvas.forma.set)canvas.forma.set({paused:paused||reduce()})
  tell(paused?'Motion paused':'Motion playing')
 }
 // Next step: the command that puts it on a real site.
 $('copy').onclick=async()=>{
  const slug=kind()==='hero'?$('template').value:$('essential').value,cmd='node bin/lissome.mjs add '+slug
  try{await navigator.clipboard.writeText(cmd);tell('Copied: '+cmd)}catch(err){tell('Run: '+cmd)}
 }
 mode()
})()
