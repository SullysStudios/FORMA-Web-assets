'use strict'
const storageKey='forma.page.1', kits=[[112,106,55],[113,110,104],[114,107,89],[115,108,103],[116,109,91],[117,111,102]]
let pages=[],players=[]
const note=s=>$('saved').textContent=s
groups.forEach((group,i)=>{
 const options=document.createElement('optgroup');options.label=group
 presets.forEach(([name],id)=>{if(category(id)===i)options.append(new Option(name,id))})
 $('pick').append(options)
})
kits.forEach(([id],i)=>$('kit').add(new Option(['Restaurant','Fitness','Education','SaaS','Creative studio','Travel'][i]+' · '+presets[id][0],i)))
function scene(id){
 const a=elementLayer(id)
 Object.assign(a,{w:100,h:100,mobile:{x:50,y:50,w:100,h:100}})
 const p=makeScene(a.name,[a])
 if(a.cfg.motion===3)p.driver='Scroll'
 return p
}
function bundle(index,start=0){
 const kit=kits[index].map(scene)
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
   if(l.kind==='asset')l.cfg.tint=colour
   if(l.kind==='light')l.colors=l.colors.map((c,i)=>i%2?c:colour)
   if(l.kind==='dust'||l.kind==='button')l.tint=colour
   if(l.kind==='button')l.ink=[1,3,5].reduce((s,n,i)=>s+[.299,.587,.114][i]*parseInt(colour.slice(n,n+2),16),0)>150?'#111111':'#ffffff'
  }
 }
 return p
}
function data(){return {title:$('titleB').value,sync:$('sync').checked,accent:$('accent').value,bg:$('baseB').value,pages}}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(data()));note(pages.length+(pages.length===1?' section':' sections')+' · Saved on this device');return true}
 catch{note('Storage full. Save JSON before leaving.');return false}
}
function restore(d){
 const next=d.pages.map(readScene)
 pages=next;$('titleB').value=String(d.title||'My landing page').slice(0,90)
 $('sync').checked=d.sync===true;$('accent').value=d.accent;$('baseB').value=d.bg
}
function render(focus){
 players.forEach(x=>x.destroy());players=[];$('stack').replaceChildren()
 pages.forEach((p,i)=>{
  const wrap=document.createElement('div'),bar=document.createElement('div'),title=document.createElement('b'),frame=document.createElement('div'),host=document.createElement('div')
  wrap.className='blockB';bar.className='bar';title.textContent=(i+1)+'  /  '+p.name;frame.className=p.driver==='Scroll'?'frame scrollFrame':'frame'
  bar.append(title);frame.append(host);wrap.append(bar,frame);$('stack').append(wrap)
  function btn(label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.disabled=disabled;bar.append(b)}
  function move(to){pages.splice(to,0,...pages.splice(i,1));render(to)}
  btn('Up',()=>move(i-1),i===0);btn('Down',()=>move(i+1),i===pages.length-1)
  btn('Duplicate',()=>{pages.splice(i,0,structuredClone(p));render(i+1)})
  btn('Edit in Composer',()=>{
   if(!save())return
   try{sessionStorage.setItem('forma-demo',JSON.stringify(p));location.href='composer.html?demo=page&section='+i}
   catch{note('Storage full. Save JSON to keep your page.')}
  })
  const lead=p.layers.find(l=>l.cfg?.id>=112&&l.cfg.id<=117)
  if(lead){
   const url=document.createElement('input');url.placeholder='Button link · https://… or #section-3';url.setAttribute('aria-label','Button link');url.value=lead.cfg.urls[0]||''
   url.oninput=()=>{const ok=fileURL(url.value);url.setCustomValidity(ok?'':'Use https:// or a section link');if(ok){lead.cfg.urls=[url.value];save()}else url.reportValidity()}
   bar.append(url)
  }
  btn('Remove',()=>{pages.splice(i,1);render()})
  const view=branded(p)
  for(const l of view.layers)if(l.cfg)l.cfg.urls=[]
  players.push(playScene(host,view))
  host.shadowRoot.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})
 })
 save();$('htmlB').disabled=!pages.length
 $('stack').children[focus]?.scrollIntoView({block:'nearest'})
}
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a')
 a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
$('htmlB').onclick=()=>{
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeText(data().title)+'</title><style>body{margin:0;background:#09090c}'+fontCSS+'</style><body>'+pages.map((p,i)=>'<section id="section-'+(i+1)+'" aria-label="'+escapeText(p.name)+'">'+portable(branded(p),'embed')+'</section>').join('\n')+'</body></html>'
 download('forma-page.html',html,'text/html')
}
$('jsonB').onclick=()=>download('forma-page.json',serial(data()),'application/json')
$('loadB').onclick=()=>$('fileB').click()
$('fileB').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{const d=JSON.parse(await file.text());if(d.version===3)pages.push(readScene(d));else if(!pages.length||confirm('Replace the current page with this file?'))restore(d);render()}
 catch{note('Choose a valid Forma page or scene JSON file.')}
 e.target.value=''
}
$('titleB').oninput=save
for(const k of ['accent','baseB','sync'])$(k).onchange=()=>{if(k!=='sync')$('sync').checked=true;render()}
$('add').onclick=()=>{pages.push(scene(+$('pick').value));render(pages.length-1)}
$('bundle').onclick=()=>{pages.push(...bundle(+$('kit').value,pages.length));render(pages.length-3)}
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
