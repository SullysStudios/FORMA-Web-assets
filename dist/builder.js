'use strict'
const storageKey='forma.page.1', kits=[[112,106,55],[113,110,104],[114,107,89],[115,108,103],[116,109,91],[117,111,102]]
let pages=[],players=[],builderRecipe,recipeLayers=[]
const note=s=>$('saved').textContent=s
groups.forEach((group,i)=>{
 if(typeof liveGroup==='function'&&!liveGroup(i))return
 const options=document.createElement('optgroup');options.label=group
 presets.forEach(([name],id)=>{if(category(id)===i&&!retired.has(id))options.append(new Option(name+(LissomePro.tierOfId(id)==='pro'?' · Pro':''),id))})
 $('pick').append(options)
})
kits.forEach(([id],i)=>$('kit').add(new Option(['Restaurant','Fitness','Education','SaaS','Creative studio','Travel'][i]+' · '+presets[id][0],i)))
function scene(id,cfg){
 const a=elementLayer(id,cfg)
 Object.assign(a,{w:100,h:100,mobile:{x:50,y:50,w:100,h:100}})
 const p=makeScene(a.name,[a])
 if(a.cfg.motion===3)p.driver='Scroll'
 return p
}
function bundle(index,start=0){
 const kit=kits[index].map(id=>scene(id))
 const lead=kit[0].layers[0].cfg
 lead.urls=['#section-'+(start+3)]
 const last=kit[2],art=last.layers[0]
 Object.assign(art,{x:73,w:52,mobile:{x:50,y:28,w:97,h:51}})
 const headlines=['At the table','Your progress','Start learning','Your growth','Our work','Go further']
 last.layers.unshift({...copyLayer(headlines[index],28,45,6.2),w:46},
  {...action('Back to top'),name:'Page link',action:'link',url:'#section-1',x:17,y:63,w:24,mobile:{x:26,y:80,w:38,h:7}})
 return kit
}
function branded(page){
 const p=structuredClone(page)
 if($('sync').checked){
  const colour=$('accent').value
  p.bg=$('baseB').value;p.halo=colour
  for(const l of p.layers){
   if(l.kind==='asset'&&supports(l.cfg.id,'colour'))l.cfg.tint=colour
   if(l.kind==='light')l.colors=l.colors.map((c,i)=>i%2?c:colour)
   if(l.kind==='dust'||l.kind==='button')l.tint=colour
   if(l.kind==='button')l.ink=[1,3,5].reduce((s,n,i)=>s+[.299,.587,.114][i]*parseInt(colour.slice(n,n+2),16),0)>150?'#111111':'#ffffff'
  }
 }
 return p
}
function data(){return {title:$('titleB').value,sync:$('sync').checked,accent:$('accent').value,bg:$('baseB').value,pages}}
const past=[],future=[]
let previous=null,previousRecipe=null,editing=null
$('titleB').insertAdjacentHTML('beforebegin',`
<div class="rowB"><button id="undoB" title="Undo (Ctrl or Cmd Z)">Undo</button><button id="redoB" title="Redo (Ctrl or Cmd Shift Z)">Redo</button></div>
<button id="previewB">Preview page ↗</button>`)
const preview=document.createElement('dialog')
preview.innerHTML=`<style>
#previewDialog{width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;padding:0;border:none;background:#17171d;color:white}
#previewDialog[open]{display:flex;flex-direction:column}
#previewDialog .controls{display:flex;align-items:center;gap:8px;padding:12px 3%;flex-wrap:wrap;background:#0c0c10;font-size:14px}
#previewDialog button{padding:8px 12px;border-radius:9px;border:1px solid #ffffff38}
#previewDialog button[aria-pressed=true]{background:#c2a5ff;color:#151019}
#previewDialog iframe{margin:auto;display:block;border:none;height:100%;background:#09090c}
#previewDialog .viewport{flex:1;min-height:0;overflow:auto}
body:has(#previewDialog[open]){overflow:hidden}
</style><div class="controls"><button data-width="100%">Fit</button><button data-width="390px">Phone</button><button data-width="768px">Tablet</button><button data-width="1440px">Desktop</button><output></output><button id="exitB" style="margin-left:auto">Close</button></div>
<div class="viewport"><iframe sandbox="allow-scripts" title="Exported page"></iframe></div>`
preview.id='previewDialog'
preview.setAttribute('aria-label','Responsive page preview')
document.body.append(preview)
const screenB=preview.querySelector('iframe'),sizes=preview.querySelectorAll('[data-width]')
for(const button of sizes)button.onclick=()=>{
 screenB.style.width=button.dataset.width
 for(const choice of sizes)choice.setAttribute('aria-pressed',choice===button)
}
sizes[0].click()
new ResizeObserver(()=>{preview.querySelector('output').textContent=screenB.clientWidth+' × '+screenB.clientHeight}).observe(screenB)
$('exitB').onclick=()=>preview.close()
preview.onclose=()=>{screenB.removeAttribute('srcdoc');render()}
$('previewB').onclick=()=>withExportFont(()=>{
 const html=pageHTML()
 players.forEach(p=>p.destroy());players=[]
 screenB.srcdoc=html
 preview.showModal()
})
function historyStep(from,to){
 if(!from.length)return
 to.push([previous,previousRecipe])
 ;[previous,previousRecipe]=from.pop();editing=null
 restore(JSON.parse(previous))
 recipeLayers=pageAssets()
 builderRecipe.loadSelection(previousRecipe)
 render()
}
$('undoB').onclick=()=>historyStep(past,future)
$('redoB').onclick=()=>historyStep(future,past)
document.addEventListener('keydown',e=>{
 if(preview.open||e.target.matches('input,textarea,select,[contenteditable]')||!(e.metaKey||e.ctrlKey)||e.altKey)return
 const key=e.key.toLowerCase()
 if(key!=='z'&&key!=='y')return
 e.preventDefault()
 $(e.shiftKey||key==='y'?'redoB':'undoB').click()
})
document.addEventListener('focusout',()=>{editing=null})
function save(event){
 const next=JSON.stringify(data())
 const field=event?.type==='input'?event.target:null
 if(previous!==next){
  if(previous&&(!field||editing!==field))past.push([previous,previousRecipe])
  editing=field;future.length=0
  while(past.length>30||past.length>1&&past.reduce((n,[x])=>n+x.length,0)>12000000)past.shift()
  previous=next
 }
 previousRecipe=builderRecipe?.selection()??null
 $('undoB').disabled=!past.length;$('redoB').disabled=!future.length
 $('previewB').disabled=!pages.length
 try{localStorage.setItem(storageKey,next);note(pages.length+(pages.length===1?' section':' sections')+' · Saved on this device');return true}
 catch{note('Storage full. Save JSON before leaving.');return false}
}
function restore(d){
 const next=d.pages.map(readScene)
 pages=next;$('titleB').value=String(d.title||'My landing page').slice(0,90)
 $('sync').checked=d.sync===true;$('accent').value=d.accent;$('baseB').value=d.bg
}
function render(focus){
 const layers=pageAssets()
 if(layers.length!==recipeLayers.length||layers.some((layer,i)=>layer!==recipeLayers[i])){
  recipeLayers=layers
  builderRecipe.reset()
 }else builderRecipe.refresh()
 players.forEach(x=>x.destroy());players=[];$('stack').replaceChildren()
 pages.forEach((p,i)=>{
  const wrap=document.createElement('div'),bar=document.createElement('div'),title=document.createElement('b'),frame=document.createElement('div'),host=document.createElement('div')
  wrap.className='blockB';bar.className='bar';title.textContent=(i+1)+'  /  '+p.name;frame.className=p.driver==='Scroll'?'frame scrollFrame':'frame'
  bar.append(title);frame.append(host);wrap.append(bar,frame);$('stack').append(wrap)
  function btn(label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.setAttribute("aria-label",label+" · section "+(i+1));b.onclick=fn;b.disabled=disabled;bar.append(b)}
  function move(to){window.lissomeCue?.('Select');pages.splice(to,0,...pages.splice(i,1));render(to)}
  btn('Up',()=>move(i-1),i===0);btn('Down',()=>move(i+1),i===pages.length-1)
  btn('Duplicate',()=>{window.lissomeCue?.('Tap');pages.splice(i,0,structuredClone(p));render(i+1)})
  btn('Edit in Composer',()=>{
   if(!save())return
   try{sessionStorage.setItem('forma-demo',JSON.stringify(p));location.href='composer.html?demo=page&section='+i}
   catch{note('Storage full. Save JSON to keep your page.')}
  })
  const lead=p.layers.find(l=>l.cfg?.id>=112&&l.cfg.id<=117)
  if(lead){
   const url=document.createElement('input');url.placeholder='Button link · https://… or #section-3';url.setAttribute('aria-label','Button link');url.value=lead.cfg.urls[0]||''
   url.oninput=e=>{const ok=fileURL(url.value);url.setCustomValidity(ok?'':'Use https:// or a section link');if(ok){lead.cfg.urls=[url.value];save(e)}else url.reportValidity()}
   bar.append(url)
  }
  btn('Remove',()=>{window.lissomeCue?.('Remove');pages.splice(i,1);render(Math.min(i,pages.length-1));if(!pages.length)$('add').focus()})
  const view=branded(p)
  for(const l of view.layers)if(l.cfg)l.cfg.urls=[]
  const pick=document.createElement('select')
  pick.setAttribute('aria-label','Move layer in section '+(i+1))
  pick.add(new Option('Select layer to move',''))
  view.layers.forEach((l,j)=>{if(!l.locked&&!l.hidden)pick.add(new Option(l.name,j))})
  bar.append(pick)
  const hint='Drag or pinch. Arrows move, + and − resize.'
  const player=playScene(host,view),stage=player.stage
  Object.assign(stage.querySelector(".access").style,{width:"auto",height:"auto"})
  players.push(player)
  function options(){
   const j=Number(pick.value),phone=stage.classList.contains('phone')
   return {layer:p.layers[j],phone,begin(){},end:()=>save(),paint(box){
    if(phone)view.layers[j].mobile=box
    else Object.assign(view.layers[j],box)
    player.refresh()
   }}
  }
  pick.onchange=()=>{
   const selected=pick.value!==''
   player.highlight(selected?+pick.value:-1,false)
   stage.style.touchAction=selected?'none':'pan-y'
   stage.tabIndex=selected?0:-1
   stage.setAttribute('aria-label',selected?pick.selectedOptions[0].text+'. '+hint:p.name)
   if(selected){note(hint);stage.focus({preventScroll:true})}
  }
  stage.addEventListener('pointerdown',e=>{
   if(pick.value!==''&&!e.target.closest('button.access'))layerGesture.start(e,stage,options)
  },true)
  stage.onkeydown=e=>{if(e.target===stage&&pick.value!=='')layerGesture.key(e,stage,options())}
  host.shadowRoot.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})
 })
 save();$('htmlB').disabled=!pages.length
 const target=$('stack').children[focus]
 if(target){
  target.scrollIntoView({block:'nearest'})
  target.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
 }
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function pageHTML(){
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeText(data().title)+'</title><style>body{margin:0;background:#09090c}</style><body>'+pages.map((p,i)=>'<section id="section-'+(i+1)+'" aria-label="'+escapeText(p.name)+'">'+portable(branded(p),'embed')+'</section>').join('\n')+'<style>'+fontCSS+'</style></body></html>'
}
$('htmlB').onclick=()=>{window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:'page',action:'download',surface:'builder'});const held=proHold();if(held.length)return note('Needs a Pro licence: '+held.join(', ')+'. Remove them, or add a licence in the Library.')
 withExportFont(()=>download('lissome-page.html',LissomePro.applyCredit(pageHTML(),'html'),'text/html'))}
$('jsonB').onclick=()=>{window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:'json',action:'download',surface:'builder'});download((data().title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'lissome-page')+'.forma.json',serial(toSpec(data())),'application/json')}
$('loadB').onclick=()=>$('fileB').click()
$('fileB').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{
  if(file.size>25000000)throw Error()
  const r=fromSpec(JSON.parse(await file.text()))
  if(r.kind==='scene')pages.push(r.scene)
  else if(r.kind==='template')pages.push(scene(r.template.id,r.template))
  else if(!pages.length||confirm('Replace the current page with this file?'))restore(r.project)
  render()
 }catch{note('Choose a valid Lissome page, scene or preset file.')}
 e.target.value=''
}
function pageAssets(){return pages.flatMap(page=>page.layers.filter(layer=>layer.kind==='asset'))}
builderRecipe=recipePicker($('recipePanel'),{
 templateId:()=>pageAssets()[0]?.cfg.id??null,
 config:()=>pageAssets()[0]?.cfg,
 snapshot:()=>({values:pageAssets().map(layer=>recipeValues(layer.cfg)),accent:$('accent').value,sync:$('sync').checked}),
 previewBase:base=>base?.values[0],
 apply(key,base){
  pageAssets().forEach((layer,i)=>Object.assign(layer.cfg,recipePatch(layer.cfg,key,base.values[i])))
  $('accent').value=recipes[key].tint
  $('sync').checked=true
 },
 restore(base){
  pageAssets().forEach((layer,i)=>Object.assign(layer.cfg,base.values[i]))
  $('accent').value=base.accent
  $('sync').checked=base.sync
 },
 modified:(key,base)=>!$('sync').checked||$('accent').value!==recipes[key].tint||
  pageAssets().some((layer,i)=>recipeDiffers(layer.cfg,key,base.values[i])),
 changed:()=>render()
},{title:'Page recipes',empty:'Add a template to preview page recipes.'})
document.addEventListener('lissome:controls',()=>{builderRecipe.refresh(true);render()})
$('titleB').oninput=save
for(const k of ['accent','baseB','sync'])$(k).onchange=()=>{if(k!=='sync')$('sync').checked=true;render()}
const proHold=()=>LissomePro.locked()?[...new Set(pages.flatMap(p=>LissomePro.proNamesIn(p)))]:[]
$('add').onclick=()=>{
 const id=+$('pick').value
 if(LissomePro.locked()&&LissomePro.tierOfId(id)==='pro')return note(presets[id][0]+' is part of Pro. You can preview it in the Library, or add a licence there.')
 window.lissomeCue?.('Tap');pages.push(scene(id));render(pages.length-1)
}
$('bundle').onclick=()=>{
 const proIds=kits[+$('kit').value].filter(id=>LissomePro.tierOfId(id)==='pro')
 if(LissomePro.locked()&&proIds.length)return note(proIds.map(id=>presets[id][0]).join(', ')+' '+(proIds.length>1?'are':'is')+' part of Pro. You can preview them in the Library, or add a licence there.')
 window.lissomeCue?.('Select');pages.push(...bundle(+$('kit').value,pages.length));render(pages.length-3)}
let focus
try{
 const draft=localStorage.getItem(storageKey),incoming=sessionStorage.getItem('forma-page-add')
 if(draft)restore(JSON.parse(draft))
 if(incoming){
  const record=JSON.parse(incoming),p=readScene(record.page||record)
  focus=Number.isInteger(record.index)&&pages[record.index]?record.index:pages.length
  pages[focus]=p
  if(save())sessionStorage.removeItem('forma-page-add')
 }else if(!draft)pages=bundle(3)
 render(focus)
}catch{note('Could not restore the saved page. Import a JSON backup.')}
