'use strict'
if(presets.some(([n])=>location.hash==='#'+n.toLowerCase().replaceAll(' ','-')))location.replace('library.html'+location.hash)
const esc=escapeText,all=q=>[...document.querySelectorAll(q)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),round=n=>+n.toFixed(2)
const symbols={text:'type',button:'cursor',light:'flower',dust:'sparkle',asset:'cube',image:'mountains'}
const demos=starters(),slot=new URLSearchParams(location.search).has('demo')?'forma.demo.draft':'forma.scene.3',past=[],future=[],dialog=$('modal')
let P=structuredClone(demos[0]),sel=3,t=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,phone=false,guides=false,tab='design',gallery='scenes',runtime,timer,saveTimer,noticeTimer
let composerRecipe,recipeLayer
const L=()=>P.layers[sel],box=l=>phone&&l.mobile?l.mobile:l,sort=l=>l.keys.sort((a,b)=>a.at-b.at)
const btn=(cmd,title,s='',label='')=>'<button type="button" data-c="'+cmd+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+(s?icon(s):'')+esc(label)+'</button>'
all('[data-i]').forEach(e=>{e.insertAdjacentHTML('afterbegin',icon(e.dataset.i));if(e.title)e.setAttribute('aria-label',e.title)})
function toast(s){$('toast').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').textContent='',3000)}
function storeDraft(){
 clearTimeout(saveTimer)
 try{localStorage.setItem(slot,JSON.stringify(P));$('saved').innerHTML=icon('check')+'Saved locally'}
 catch{$('saved').textContent='Unsaved';toast('Storage full. Export your project as JSON.')}
}
function save(){clearTimeout(saveTimer);saveTimer=setTimeout(storeDraft,350);$('saved').textContent='Saving…';$('undo').disabled=!past.length;$('redo').disabled=!future.length}
function snapshot(){return JSON.stringify([P,sel,t,composerRecipe?.selection()])}
function before(){past.push(snapshot());while(past.length>35||past.length>1&&past.reduce((n,e)=>n+e.length,0)>16e6)past.shift();future.length=0;save()}
function historyStep(src,dest){
 if(!src.length)return
 dest.push(snapshot());const [scene,index,time,recipe]=JSON.parse(src.pop())
 P=scene;sel=index;t=time;save();render();composerRecipe.loadSelection(recipe)
}
try{const demo=slot==='forma.demo.draft'&&sessionStorage.getItem('forma-demo')
const draft=demo||localStorage.getItem(slot);if(demo)sessionStorage.removeItem('forma-demo');if(draft){P=readScene(JSON.parse(draft));sel=Math.max(0,P.layers.findIndex(l=>l.kind==='light'));if(!P.layers.length)sel=-1}}catch{toast('Could not load the local draft')}
window.addEventListener('pagehide',storeDraft)
function progress(time,v){
 t=time;playing=v
 $('scrubTime').max=P.duration
 $('scrubTime').value=t
 $('scrubTime').setAttribute('aria-valuetext',t.toFixed(2)+' seconds')
 $('clock').textContent=t.toFixed(2)+'s'
 if($('needle'))$('needle').style.left=t*100/P.duration+'%'
 const title=v?'Pause':'Play'
 if($('toggle').title!==title){$('toggle').innerHTML=icon(v?'pause':'play');$('toggle').title=title;$('toggle').setAttribute('aria-label',title)}
}
function play(v){playing=v;runtime.play(v);progress(t,v)}
function seek(v){play(false);runtime.seek(v)}
$('scrubTime').oninput=e=>seek(+e.target.value)
$('scrubTime').onchange=()=>inspector(false)
$('timeline').addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||(!e.shiftKey&&!e.target.closest('.ruler')&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)))return
 const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*[1,16,320][e.deltaMode]
 const v=clamp(t+delta*P.duration/1100,0,P.duration)
 if(v===t)return
 e.preventDefault();seek(v);inspector(false)
},{passive:false})
function fit(){let work=$('work');$('host').style.width=Math.floor(Math.min(work.clientWidth,work.clientHeight*(phone?.62:1.64)))+'px'}
new ResizeObserver(fit).observe($('work'))
function mount(){
 runtime?.destroy();fit()
 runtime=playScene($('host'),P,{editor:true,phone,playing,at:t,progress,drag,edit:i=>{select(i,'design');panel('edit');$('fields').querySelector('textarea')?.focus()}})
 runtime.highlight(sel,guides)
}
function render(){
 $('name').textContent=P.name;$('duration').value=P.duration;$('driver').value=P.driver
 $('desktop').classList.toggle('on',!phone);$('phone').classList.toggle('on',phone)
 mount();shelf();timeline();inspector();save()
}
function panel(name){
 document.body.dataset.view=name
 all('[data-panel]').forEach(b=>b.classList.toggle('on',b.dataset.panel===name))
 if(['scenes','assets'].includes(name)){gallery=name;shelf();$('gallery').scrollTop=0}
}
const assetFilter={query:'',group:'',recent:false}
function filterAssets(){
 const terms=assetFilter.query.toLowerCase().trim().split(/\s+/)
 let count=0
 for(const list of $('gallery').querySelectorAll('.tiles')){
  let matches=0
  for(const card of list.children){
   const id=Number(card.dataset.c.slice(6))
   const match=(!assetFilter.recent||id>=240)&&(!assetFilter.group||category(id)===Number(assetFilter.group))&&terms.every(term=>metadata(id).tags.includes(term))
   card.hidden=!match
   if(match)matches++
  }
  list.hidden=list.previousElementSibling.hidden=!matches
  count+=matches
 }
 $('assetCount').textContent=count?count+' templates':'No matches. Try another search.'
}
function shelf(){
 for(let k of ['scenes','assets'])$(k).classList.toggle('on',gallery===k)
 $('gallery').innerHTML=gallery==='scenes'?demos.map((s,i)=>'<button class="card '+(s.name===P.name?'active':'')+'" data-c="scene:'+i+'"><img src="scene'+i+'.webp" alt="">'+s.name+(s.name===P.name?icon('check'):'')+'</button>').join('')+'<button class="edge" data-c="blank">+ Blank scene</button><button class="edge" data-c="load">Import JSON</button>':
 '<div class="tools">'+[['text','Text','type'],['button','Button','cursor'],['light','Light','flower'],['dust','Stars','sparkle'],['image','Image','mountains'],['load','Import','import']].map(([id,n,s])=>btn(id,n,s,n)).join('')+'</div><a class="edge" href="library.html">'+icon('mix')+' Motion mixer</a>'+'<div class="assetFilter"><input type="search" aria-label="Search templates" id="assetQuery" placeholder="Search by use or name"><select aria-label="Collection" id="assetGroup"><option value="">All collections</option>'+groups.map((name,k)=>presets.some((_,i)=>category(i)===k&&!retired.has(i))?'<option value="'+k+'">'+esc(name)+'</option>':'').join('')+'</select><label><input type="checkbox" id="assetNew"> New additions</label>'+(L()?.kind==='asset'&&!L().locked?'<label><input type="checkbox" id="assetSwap"> Replace selected layer</label>':'')+'<small role="status" id="assetCount"></small></div>'+groups.map((g,k)=>!presets.some((_,i)=>category(i)===k&&!retired.has(i))?'':'<h3>'+g+'</h3><div class="tiles">'+presets.map(([n],i)=>category(i)===k&&!retired.has(i)?'<button data-c="asset:'+i+'"><img loading="lazy" src="'+i+'.webp" alt="">'+esc(n)+'</button>':'').join('')+'</div>').join('')
 if(gallery==='assets'){
  const query=$('assetQuery'),group=$('assetGroup'),recent=$('assetNew')
  query.value=assetFilter.query;group.value=assetFilter.group;recent.checked=assetFilter.recent
  query.oninput=group.onchange=recent.onchange=()=>{
   Object.assign(assetFilter,{query:query.value,group:group.value,recent:recent.checked})
   filterAssets()
   $('gallery').scrollTop=$('gallery').scrollTop>$('assetQuery').parentNode.offsetTop?0:$('gallery').scrollTop
  }
  filterAssets()
 }
}
function timeline(){
 let pct=v=>v*100/P.duration+'%'
 $('timeline').innerHTML='<div class="track ruler"><div class="label"><small>'+P.layers.length+' layers</small></div><div class="lane">'+Array.from({length:9},(_,i)=>'<small style="left:'+i*12.5+'%">'+round(P.duration*i/8)+'s</small>').join('')+'</div></div>'+P.layers.map((l,i)=>
 '<div class="track '+(sel===i?'chosen':'')+'" style="--tone:'+l.tone+'" data-index="'+i+'"><div class="label"><button class="pick" data-c="pick:'+i+'"><em style="color:'+l.tone+'">'+icon(symbols[l.kind])+'</em><span>'+esc(l.name)+'</span></button>'+btn('hide:'+i,l.hidden?'Show':'Hide',l.hidden?'off':'eye')+btn('lock:'+i,l.locked?'Unlock':'Lock',l.locked?'lock':'open')+'</div><div class="lane"><div class="bar" style="left:'+pct(l.start)+';width:'+pct(l.end-l.start)+';opacity:'+(l.hidden?.35:1)+'"><span data-side="start"></span><span data-side="end"></span></div>'+l.keys.map((k,j)=>'<div class="dot" data-key="'+j+'" title="'+round(k.at)+'s" style="left:'+pct(k.at)+'"></div>').join('')+'</div></div>').join('')+'<div id="line"><div id="needle"></div></div>'
 $('line').style.height=$('timeline').scrollHeight+'px';progress(t,playing)
 $('key').disabled=!L()||L().locked
}
function select(i,mode=tab){
 sel=i;tab=mode;runtime.highlight(i,guides);timeline();inspector()
}
function follow(move,end=()=>{}){
 const ac=new AbortController(),opts={signal:ac.signal}
 window.addEventListener('pointermove',move,opts)
 for(let e of ['pointerup','pointercancel','blur'])window.addEventListener(e,()=>{ac.abort();end()},opts)
}
function layerEdit(){
 return {layer:L(),phone,begin:before,end:save,paint(next){
  runtime.refresh()
  for(const k in next){
   const field=$('fields').querySelector('[data-k="box.'+k+'"]')
   if(field)field.value=round(next[k])
  }
 }}
}
function drag(e,i,stage){
 layerGesture.start(e,stage,()=>{
  select(i,'design');panel('edit')
  return layerEdit()
 })
}
$('timeline').onpointerdown=e=>{
 let lane=e.target.closest('.lane')
 if(!lane||e.button!==0)return
 e.preventDefault()
 let r=lane.getBoundingClientRect(),at=m=>round(clamp((m.clientX-r.left)*P.duration/r.width,0,P.duration)),i=+lane.parentNode.dataset.index,l=P.layers[i],j=e.target.dataset.key,side=e.target.dataset.side,bar=e.target.closest('.bar')
 if(!l||l.locked||!bar&&j==null){seek(at(e));follow(m=>seek(at(m)),inspector);return}
 select(i,j!=null?'motion':tab);let k=l.keys[j],a=l.start,b=l.end,origin=at(e),keys=l.keys.map(k=>k.at),moved=false
 seek(k?k.at:origin);inspector()
 follow(m=>{
  if(!moved&&Math.abs(m.clientX-e.clientX)<3)return
  if(!moved){before();moved=true}
  let v=at(m)
  if(k)k.at=clamp(v,a,b)
  else if(side==='start')l.start=clamp(v,0,Math.min(b-.1,...keys))
  else if(side==='end')l.end=clamp(v,Math.max(a+.1,...keys),P.duration)
  else{let d=clamp(v-origin,-a,P.duration-b);l.start=a+d;l.end=b+d;l.keys.forEach((k,n)=>k.at=keys[n]+d)}
  seek(k?k.at:v);timeline()
 },()=>{sort(l);timeline();inspector();save()})
}
// One line for values that are saved but unused, and a keyboard-reachable list of what does not apply here.
function controlsNote(id,cfg){
 const why=describeUnsupported(id),unused=savedButUnused(id,cfg,setup(id)).filter(c=>c!=='shape').map(c=>CONTROL_LABELS[c])
 return (unused.length?'<small class="unusedNote">'+unused.join(' and ')+(unused.length>1?' are':' is')+' saved but not used by this template.</small>':'')+(why?'<details class="whyMissing"><summary>Why are some controls missing?</summary><p>'+esc(why)+'</p></details>':'')
}
function section(n,body){return '<article><h3>'+esc(n)+'</h3>'+body+'</article>'}
const row=s=>'<div class="row">'+s+'</div>'
function read(k){
 let [group,id]=k.split('.'),l=L()
 if(!id)return l[k]
 const v=({box:box(l||{}),scene:P,cfg:l?.cfg,curve:l?.curve,colors:l?.colors,key:activeKey()})[group]?.[id]
 return v===undefined&&k==='cfg.opacity'?1:v
}
function activeKey(){return L()?.keys.find(k=>Math.abs(k.at-t)<.015)}
function input(k,n,type='text',attrs=''){return '<input aria-label="'+esc(n)+'" data-k="'+k+'" type="'+type+'" value="'+esc(read(k))+'" '+attrs+'>'}
function range(k,n,min=0,max=100,step=1){let attr='min="'+min+'" max="'+max+'" step="'+step+'"';return '<label><span>'+n+'</span>'+input(k,n,'range',attr)+input(k,n,'number',attr)+'</label>'}
function number(k,n,a=-100,b=200){return '<label>'+n+input(k,n,'number','min="'+a+'" max="'+b+'" step="0.1"')+'</label>'}
function choice(k,n,items,index=false){return '<label>'+n+'<select data-k="'+k+'" '+(index?'data-number="y"':'')+'>'+items.map((v,i)=>'<option value="'+esc(index?i:v)+'" '+(read(k)===(index?i:v)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function colour(k,n){return '<label>'+n+'<div class="row">'+input(k,n,'color','style="width:42px"')+'<small data-hex="'+k+'">'+esc(read(k))+'</small></div></label>'}
function check(k,n){return '<label>'+n+input(k,n,'checkbox',read(k)?'checked':'')+'</label>'}
function textField(k,n){return '<textarea maxlength="250" rows="3" data-k="'+k+'" aria-label="'+n+'">'+esc(read(k))+'</textarea>'}
function curvePanel(l){
 l.curve??=[.25,.1,.25,1]
 return section('Keyframe curve','<label>Curve preset<select id="curvePreset"><option value="">Custom</option><option value=".42,0,.58,1">Ease in and out</option><option value=".16,1,.3,1">Glide</option><option value=".34,.02,.64,1.2">Overshoot</option><option value="0,0,1,1">Linear</option></select></label><svg id="curvePlot" viewBox="0 0 220 180" aria-label="Progress over time"><path stroke="#454452" d="M10 30H210 M10 90H210 M10 150H210 M110 30V150"/><path stroke="#6c697a" stroke-dasharray="4 4" d="M10 150L210 30"/><path id="arms" fill="none" stroke="#9994aa"/><path id="trace" fill="none" stroke="#bf9aff" stroke-width="3"/><circle r="8" fill="#e5d8ff"/><circle r="8" fill="#e5d8ff"/></svg>'+
 row(number('curve.0','X1',0,1)+number('curve.1','Y1',-.2,1.2))+
 row(number('curve.2','X2',0,1)+number('curve.3','Y2',-.2,1.2))+
 '<small id="curveCSS"></small><small>Drag either handle. This curve applies between consecutive keyframes on this layer.</small>')
}
function plotCurve(){
 const svg=$('curvePlot')
 if(!svg)return
 const v=L().curve,[a,b,c,d]=v.map((n,i)=>i%2?150-120*n:10+200*n)
 $('arms').setAttribute('d','M10 150L'+a+' '+b+'M210 30L'+c+' '+d)
 $('trace').setAttribute('d','M10 150C'+[a,b,c,d,210,30].join(' '))
 $('curveCSS').textContent='cubic-bezier('+v.join(', ')+')'
 svg.querySelectorAll('circle').forEach((el,i)=>{
  el.setAttribute('cx',i?c:a);el.setAttribute('cy',i?d:b)
 })
}
function bindCurve(){
 const svg=$('curvePlot')
 if(!svg)return
 plotCurve()
 $('curvePreset').onchange=e=>{
  if(!e.target.value)return
  before();L().curve=e.target.value.split(',').map(Number)
  all('input[data-k^="curve."]').forEach((el,i)=>el.value=L().curve[i])
  plotCurve();runtime.refresh();save()
 }
 all('input[data-k^="curve."]').forEach(el=>el.step='.01')
 svg.onpointerdown=e=>{
  e.preventDefault()
  const pt=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  const q=pt(e),v=L().curve,dist=i=>Math.hypot(10+200*v[i]-q.x,150-120*v[i+1]-q.y)
  const i=dist(0)<dist(2)?0:2
  before();svg.setPointerCapture(e.pointerId)
  const move=event=>{
   $('curvePreset').value=''
   const p=pt(event)
   v[i]=round(clamp((p.x-10)/200,0,1));v[i+1]=round(clamp((150-p.y)/120,-.2,1.2))
   all('input[data-k^="curve."]').forEach((el,j)=>el.value=v[j])
   plotCurve();runtime.refresh();save()
  }
  svg.onpointermove=move;svg.onlostpointercapture=()=>svg.onpointermove=null;move(e)
 }
}
function inspector(reset=true){
 const l=L(),out=$('fields'),pos=out.scrollTop
 $('selected').innerHTML=icon(l?symbols[l.kind]:'palette')+'<b>'+esc(l?l.name:'Canvas')+'</b><div class="grow"></div>'+(l?btn('clone','Duplicate','copy')+btn('remove','Delete','trash'):'')
 $('design').classList.toggle('on',tab==='design');$('motion').classList.toggle('on',tab==='motion')
 let html=''
 if(!l)html=section('Background',colour('scene.bg','Base')+colour('scene.halo','Glow')+range('scene.ambient','Intensity'))+section('Project',btn('load','Import project','import','Import JSON')+btn('blank','Start fresh','plus','Blank scene')+'<small>Space plays or pauses. Drag a layer to move it. Hold Alt to bypass centre snapping. Double click text to edit.</small>')
 else if(l.locked)html=section('Layer locked',btn('lock:'+sel,'Unlock','open','Unlock layer'))
 else if(tab==='motion'){
  let k=activeKey()
  html=section('Animation',row(btn('copyMotion','Copy motion','copy','Copy')+btn('pasteMotion','Paste motion','import','Paste'))+choice('motion','Movement',modes)+range('speed','Speed',.05,3,.05)+range('amount','Strength')+range('depth','Parallax')+choice('ease','Easing',['Linear','Smooth','Ease out','Spring','Custom']))+(l.ease==='Custom'?curvePanel(l):'')+
  section('Timing · seconds',row(number('start','In',0,P.duration)+number('end','Out',0,P.duration))+'<small>Trim a bar by its ends. Drag a diamond to retime a keyframe.</small>')+
  section('Keyframes',row(btn('prev','Previous key','','‹')+btn('newkey','Add key','diamond','Add')+btn('next','Next key','','›'))+(k&&!playing?'<small>At '+round(k.at)+'s · relative to Design</small>'+row(number('key.dx','X')+number('key.dy','Y'))+range('key.scale','Scale',1,300)+range('key.turn','Rotate',-360,360)+range('key.opacity','Opacity')+btn('delkey','Delete key','trash','Remove key'):'<small>Pause on a keyframe to edit its values.</small>'))
 }else{
  if(l.kind==='light')html=section('Geometry',choice('form','Shape',forms)+range('detail','Twist')+range('density','Density'))+
   section('Colourway','<div class="swatches">'+Object.entries(colourways).map(([name,colors],i)=>'<button title="'+name+'" aria-label="'+name+'" class="'+(l.palette===name?'on':'')+'" data-c="palette:'+i+'" style="background:linear-gradient(125deg,'+colors.join()+')"></button>').join('')+'</div><small id="paletteName">'+esc(l.palette)+'</small>'+row(l.colors.map((_,i)=>input('colors.'+i,'Colour stop '+(i+1),'color')).join(''))+range('glow','Glow')+range('speed','Speed',.05,3,.05))
  if(l.kind==='dust')html=section('Particles',colour('tint','Tint')+range('density','Density')+range('glow','Light')+range('speed','Speed',.05,3,.05))
  if(l.kind==='text')html=section('Typography',textField('text','Layer text')+choice('font','Family',fonts)+range('size','Size',.5,40,.1)+range('weight','Weight',100,900,10)+range('tracking','Tracking',-15,40)+range('leading','Leading',65,200)+colour('tint','Colour')+choice('align','Align',['left','center','right'])+choice('tag','Element',['h1','h2','h3','p'])+check('italic','Italic')+check('mark','Waveform mark'))
  if(l.kind==='button')html=section('Button',input('text','Button label','text','maxlength="64"')+choice('action','Action',['audio','link'])+(l.action==='link'?input('url','Destination URL')+'<small>Replace #work with your site link.</small>':range('note','Pitch Hz',55,330,.01)+'<small>Use Preview to hear the synthesiser and see the light respond.</small>')+colour('tint','Fill')+colour('ink','Text'))
  if(l.kind==='image')html=section('Image',input('alt','Alternative text','text','placeholder="Alternative text"')+choice('fit','Fit',['cover','contain','fill'])+range('radius','Corners',0,50))
  if(l.kind==='asset'){
   let id=l.cfg.id
   html=section(groups[category(id)],(presets[id][6]?textField('cfg.text','Text separated by |'):'')+(supports(id,'colour')?colour('cfg.tint','Tint'):'')+(supports(id,'intensity')?range('cfg.detail',presets[id][5]):'')+(id>=39&&id<=44||id>=420&&id<440?range('cfg.density','Density',10,100)+range('cfg.radius','Point size'):'')+range('cfg.scale','Scale',40,160)+range('cfg.opacity','Opacity',.1,1,.05)+(supports(id,'speed')?range('cfg.speed','Speed',.1,2.5,.05):'')+check('cfg.interactive','Interactive')+check('cfg.reverse','Reverse')+'<small>'+esc(tips[id])+' in Preview</small>'+controlsNote(id,l.cfg))+section('Motion mixer',(usesMesh(id)&&!isCloud(id)?choice('cfg.finish','Material Lab',finishNames,true)+(l.cfg.finish?range('cfg.grain','Pattern scale')+range('cfg.angle','Angle',0,180)+range('cfg.sheen','Highlights'):choice('cfg.material','Material',['Chrome','Satin','Wire'],true)):choice('cfg.material','Material',['Bright','Soft','Outline'],true))+(usesMesh(id)?choice('cfg.rig','Camera',rigs,true)+range('cfg.travel','Travel'):'')+choice('cfg.physics','Physics',behaviours,true)+(supports(id,'intensity')?range('cfg.blend','Mix'):'')+range('cfg.damping','Damping')+choice('cfg.motion','Motion',['Float','Spin','Pulse','Scroll'],true))
  }
  html+=section(phone?'Phone transform':'Transform',row(number('box.x','X')+number('box.y','Y'))+row(number('box.w','W',1)+number('box.h','H',1))+range('angle','Rotation',-180,180)+range('alpha','Opacity')+choice('blend','Blend',['normal','screen','multiply','overlay','lighten','difference','plus-lighter'])+(phone?btn('inherit','Use desktop layout','','Use desktop layout'):''))+
   section('Layer',input('name','Layer name','text','maxlength="55"')+row(btn('up','Move forward','up','Front')+btn('down','Move back','down','Back')))
 }
 $('inspectorFields').innerHTML=html;bindCurve();out.scrollTop=reset?0:pos
 $('recipePanel').hidden=!l?.cfg||l.locked||tab!=='design'
 if(l!==recipeLayer){recipeLayer=l;composerRecipe.reset()}
 else composerRecipe.refresh()
}
function changeLayerRecipe(values){
 before()
 Object.assign(L().cfg,values)
 runtime.change(sel,values)
 inspector(false);save()
}
composerRecipe=recipePicker($('recipePanel'),{
 templateId:()=>L()?.cfg?.id??null,config:()=>L()?.cfg,
 snapshot:()=>recipeValues(L().cfg),
 apply:(key,base)=>changeLayerRecipe(recipePatch(L().cfg,key,base)),
 restore:changeLayerRecipe,
 modified:(key,base)=>recipeDiffers(L().cfg,key,base)
})
document.addEventListener('lissome:controls',()=>composerRecipe.refresh(true))
let editing=null,motionClip=null
try{motionClip=JSON.parse(sessionStorage.getItem('forma-motionclip'))}catch{}
function projects(){
 let entries=[]
 try{entries=Object.keys(localStorage).filter(k=>/^forma\.book\.\d+$/.test(k)).sort().reverse().map(k=>[k.split('.').at(-1),JSON.parse(localStorage.getItem(k))])}catch{}
 popup('Saved projects','<p id="bookHint">Save a separate copy in this browser. Export JSON to move a project between devices.</p><input id="copyName" aria-label="Project name" maxlength="60" value="'+esc(P.name)+'"><button class="primary" data-c="saveCopy">Save a copy</button><article>'+entries.map(([id,p])=>'<div class="row"><button class="book" data-c="openBook:'+id+'">'+esc(p.name)+'</button><small>'+new Date(+id).toLocaleString('en-GB')+'</small><button data-c="deleteBook:'+id+'" style="flex:none" title="Remove saved copy">'+icon('trash')+'</button></div>').join('')+'</article>')
}

$('fields').oninput=e=>{
 let a=e.target,k=a.dataset.k,l=L()
 if(!k||a.type==='number'&&a.value==='')return
 if(editing!==a){before();editing=a}
 let v=a.type==='checkbox'?a.checked:a.dataset.number?+a.value:['number','range'].includes(a.type)?clamp(+a.value,+a.min,+a.max):a.value
 if(k==='url'&&!fileURL(v)){a.setCustomValidity('Use a web, email, telephone or relative link');return}
 a.setCustomValidity('')
 if(phone&&k.startsWith('box.')&&!l.mobile)l.mobile={x:l.x,y:l.y,w:l.w,h:l.h}
 let [g,id]=k.split('.'),obj=id?({scene:P,box:box(l||{}),curve:l?.curve,colors:l?.colors,cfg:l?.cfg,key:activeKey()})[g]:l
 if(!obj)return
 if(k==='start')v=clamp(v,0,Math.min(l.end-.1,...l.keys.map(k=>k.at)))
 if(k==='end')v=clamp(v,Math.max(l.start+.1,...l.keys.map(k=>k.at)),P.duration)
 obj[id||g]=v
 if(k==='cfg.finish'&&v)obj.material=0
 if(g==='colors'){l.palette='Custom';$('paletteName').textContent='Custom';all('.swatches button').forEach(b=>b.classList.remove('on'))}
 all('[data-k="'+k+'"]').forEach(f=>{if(f!==a)f.value=v})
 let hex=document.querySelector('[data-hex="'+k+'"]');if(hex)hex.textContent=v
 if(k==='form'&&l.name.startsWith('Spectral ')){l.name='Spectral '+v;$('selected').querySelector('b').textContent=l.name;timeline()}
 if(k==='name')$('selected').querySelector('b').textContent=v
 if(['name','start','end'].includes(k))timeline()
 if(k==='ease'){inspector(false);runtime.refresh()}
 else if(g==='curve'){$('curvePreset').value='';plotCurve();runtime.refresh()}
 else if(k==='action'||k==='tag'||k==='cfg.finish'){mount();inspector(false)}
 else if(g==='scene'||g==='key')runtime.refresh()
 else runtime.change(sel,g==='cfg'?{[id]:v}:null)
 composerRecipe.refresh()
 save()
}
$('fields').onchange=e=>{editing=null;const a=e.target;if(a.dataset.k&&a.type!=='checkbox')a.value=read(a.dataset.k)}
function switchScene(p){before();P=p;t=0;tab='design';sel=Math.max(0,P.layers.findIndex(l=>l.kind==='light'));if(!P.layers.length)sel=-1;render()}
function add(l){
 if(P.layers.length>=48)return toast('48 layers reached')
 before();l.end=P.duration;l.keys.forEach(k=>k.at=k.at/8*P.duration)
 P.layers.unshift(l);window.lissomeCue?.('Tap');sel=0;tab='design';render();panel('edit');$('timeline').scrollTop=0
}
function newkey(){
 let l=L();if(!l||l.locked)return
 seek(clamp(round(t),l.start,l.end))
 if(!activeKey()){before();l.keys.push({...pose(l,t),at:t});sort(l)}
 select(sel,'motion');panel('edit');$('fields').scrollTop=$('fields').scrollHeight
}
function popup(title,body,preview=false){
 dialog.className=preview?'preview':''
 dialog.innerHTML='<h2>'+esc(title)+btn('close','Close','close')+'</h2>'+body
 dialog.showModal()
}
dialog.onclose=()=>{dialog.innerHTML='';if(dialog.className==='preview')runtime.play(playing)}
function preview(){
 const run=playing;runtime.play(false)
 popup(P.name+' · '+P.driver,'<iframe title="Scene preview" sandbox="allow-scripts"></iframe>',true)
 let frame=dialog.querySelector('iframe');frame.srcdoc=portable(P,'html')
 frame.style.cssText='margin:auto;width:'+(phone?'min(100%,410px)':'min(100%,128vh)')+';height:80dvh'
 dialog.onclose=()=>{dialog.innerHTML='';if(dialog.className==='preview')play(run)}
}
function exportMenu(){
 popup('Export scene','<label>Format<select id="format"><option value="html">Standalone HTML</option><option value="embed">Embed snippet</option><option value="module">JavaScript module</option><option value="json">Editable JSON</option></select></label><p id="help"></p><textarea id="source" rows="7" readonly aria-label="Export code"></textarea><p id="size"></p><div id="proLock" aria-live="polite"></div>'+row(btn('copy','Copy','copy','Copy')+'<button class="primary" data-c="download">Download</button>')+'<p>Check link destinations before publishing. The example links open #work.</p><a class="edge" href="https://github.com/SullysStudios/FORMA-Web-assets/releases/download/downloads/Lissome-Scenes.zip" rel="noopener">Download all 8 starter scenes</a>')
 $('format').onchange=()=>{
 let f=$('format').value
 $('help').textContent={html:'Open directly in a browser. Includes the font and all motion code.',json:'Reopen in Lissome via Assets → Import. Contains your layer settings, media and keyframes.',module:'Import { mount } from the file and call mount(element). Call destroy() on the returned player when leaving the page. For Scroll, use a sticky element in a 300vh wrapper.',embed:'Paste into HTML that allows inline scripts. Uses Inter if available, otherwise a system font.'}[f]+(LissomePro.creditNote(f)?' '+LissomePro.creditNote(f):'')
 $('source').value=LissomePro.applyCredit(portable(P,f),f)
 // A scene that uses Pro templates previews freely; its code needs a licence once licensing is live. Editable JSON is a save file and stays open.
 const names=f==='json'||!LissomePro.locked()?[]:LissomePro.proNamesIn(P),held=names.length>0
 if(held)$('source').value=''
 $('source').hidden=held;dialog.querySelectorAll('[data-c="copy"],[data-c="download"]').forEach(b=>b.disabled=held)
 $('proLock').innerHTML=held?LissomeProLock.note(names.join(', ')):'';$('size').textContent=Math.ceil(new Blob([$('source').value]).size/1024)+' KB'
 };$('format').onchange()
}
async function command(c){
 const [op,arg]=c.split(':'),i=+arg,l=L()
 if(op==='close')return dialog.close()
 if(op==='saveCopy'){
  const name=$('copyName').value.trim()||P.name
  try{localStorage.setItem('forma.book.'+Date.now(),JSON.stringify({...P,name}));projects()}catch{$('bookHint').textContent='Storage full. Export as JSON instead.'}
  return
 }
 if(op==='openBook'){
  try{const p=readScene(JSON.parse(localStorage.getItem('forma.book.'+i)));dialog.close();switchScene(p);panel('layers')}catch{toast('Could not reopen this scene')}
  return
 }
 if(op==='deleteBook'&&arg){let b=dialog.querySelector('[data-c="deleteBook:'+i+'"]');if(b.textContent!=='Delete?'){b.textContent='Delete?';return}localStorage.removeItem('forma.book.'+i);projects();return}
 if(op==='copy'){window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:$('format').value,action:'copy',surface:'composer'});try{await navigator.clipboard.writeText($('source').value);$('size').textContent='Copied';window.lissomeCue?.('Success')}catch{$('source').select();$('size').textContent='Select Copy from your browser menu'}return}
 if(op==='download'){
  let a=document.createElement('a'),f=$('format').value;window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:f,action:'download',surface:'composer'});
  a.href=URL.createObjectURL(new Blob([$('source').value],{type:'application/octet-stream'}));a.download=(P.name.replace(/[^a-z0-9]+/gi,'-')||'Lissome')+'.'+({html:'html',json:'forma.json',module:'mjs',embed:'txt'})[f];a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 if(op==='scene')return switchScene(structuredClone(demos[i]))
 if(op==='blank'){switchScene(makeScene('Untitled',[]));panel('assets');return}
 if(op==='load')return $('file').click()
 if(op==='image')return $('photo').click()
 if(op==='asset'){
  if(LissomePro.locked()&&LissomePro.tierOfId(i)==='pro'){toast(presets[i][0]+' is part of Pro. You can preview it in the Library.');return}
  if(gallery==='assets'&&$('assetSwap')?.checked&&l?.kind==='asset'&&!l.locked){
   const next=elementLayer(i)
   before();l.cfg=next.cfg;l.name=next.name;render();panel('edit');return
  }
  return add(elementLayer(i))
 }
 if(op==='text')return add(copyLayer())
 if(op==='dust')return add(particles())
 if(op==='button')return add({...action('Learn more'),action:'link',name:'Link button'})
 if(op==='light')return add(lightLayer())
 if(op==='pick'){select(i);panel('edit');return}
 if(op==='lock'||op==='hide'){before();let v=op==='lock'?'locked':'hidden';P.layers[i][v]=!P.layers[i][v];runtime.change(i);timeline();inspector();return}
 if(!l||l.locked)return
 if(op==='copyMotion'){
  const {start,end,speed,amount,ease,curve,depth,motion,keys}=l
  motionClip=structuredClone({start,end,speed,amount,ease,curve,depth,motion,keys})
  try{sessionStorage.setItem('forma-motionclip',JSON.stringify(motionClip))}catch{}
  return toast('Motion copied from '+l.name)
 }
 if(op==='pasteMotion'){
  if(!motionClip)return toast('Copy motion from a layer first')
  before()
  const {start,end,keys,...motion}=structuredClone(motionClip)
  Object.assign(l,motion)
  l.keys=keys.map(k=>({...k,at:clamp(l.start+(k.at-start)*(l.end-l.start)/Math.max(.001,end-start),l.start,l.end)}))
  runtime.refresh();timeline();inspector(false);return toast('Applied motion to '+l.name)
 }
 if(op==='newkey')return newkey()
 if(op==='prev'||op==='next'){
  const k=op==='prev'?l.keys.filter(k=>k.at<t-.015).at(-1)||l.keys.at(-1):l.keys.find(k=>k.at>t+.015)||l.keys[0]
  if(k){seek(k.at);inspector(false)}return
 }
 if(op==='palette'){before();l.palette=Object.keys(colourways)[i];l.colors=[...colourways[l.palette]];runtime.change(sel);inspector(false);return}
 if(op==='clone'&&P.layers.length>=48)return toast('48 layers reached')
 before()
 if(op==='delkey')l.keys=l.keys.filter(k=>k!==activeKey())
 if(op==='inherit')l.mobile=null
 if(op==='remove'){window.lissomeCue?.('Remove');P.layers.splice(sel,1);sel=Math.min(sel,P.layers.length-1)}
 if(op==='clone'){let v=structuredClone(l);v.name+=' copy';box(v).x=Math.min(200,box(v).x+3);P.layers.splice(sel,0,v)}
 if(op==='up'||op==='down'){P.layers.splice(sel,1);sel=clamp(sel+(op==='up'?-1:1),0,P.layers.length);P.layers.splice(sel,0,l)}
 render()
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return
 if(b.dataset.c)return command(b.dataset.c)
 if(b.dataset.panel)return panel(b.dataset.panel)
 const actions={
 scenes:()=>panel('scenes'),assets:()=>panel('assets'),add:()=>panel('assets'),design:()=>select(sel,'design'),motion:()=>select(sel,'motion'),
 undo:()=>historyStep(past,future),redo:()=>historyStep(future,past),restart:()=>{runtime.seek(0);play(true);inspector(false)},toggle:()=>{play(!playing);inspector(false)},key:newkey,
 desktop:()=>{phone=false;render()},phone:()=>{phone=true;render()},background:()=>{select(-1,'design');panel('edit')},grid:()=>{guides=!guides;b.classList.toggle('on',guides);runtime.highlight(sel,guides)},
 expand:()=>{const v=document.body.classList.toggle('focus');b.innerHTML=icon(v?'shrink':'expand')},
 projects,preview:()=>withExportFont(preview),export:()=>withExportFont(exportMenu),rename:()=>{
 popup('Rename scene','<form id="renameForm"><input aria-label="Scene name" required maxlength="60" value="'+esc(P.name)+'"><button class="primary">Save name</button></form>')
 $('renameForm').onsubmit=e=>{e.preventDefault();before();P.name=e.target.elements[0].value.trim()||'Untitled';$('name').textContent=P.name;shelf();dialog.close()}
 }}
 actions[b.id]?.()
})
$('duration').onchange=e=>{
 before();let d=clamp(+e.target.value,1,120),r=d/P.duration
 for(let l of P.layers){l.start*=r;l.end=Math.min(d,l.end*r);for(let k of l.keys)k.at=Math.min(d,k.at*r)}
 P.duration=d;t*=r;render()
}
$('driver').onchange=e=>{before();P.driver=e.target.value;if(P.driver==='Scroll')toast('Scroll in Preview to scrub the scene')}
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return
 try{if(f.size>25000000)throw Error();const r=fromSpec(JSON.parse(await f.text()))
 if(r.kind==='project')return toast('This file is a page. Import it in the page builder.')
 if(r.kind==='template')add(elementLayer(r.template.id,r.template));else switchScene(r.scene)
 toast('Imported '+f.name)}catch{toast('Use a valid Lissome JSON file under 25 MB')}
}
$('photo').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return
 try{let img=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(1,1600/Math.max(img.width,img.height));c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();add(imageLayer(c.toDataURL('image/webp',.9)))}catch{toast('Could not open the image')}
}
document.onkeydown=e=>{
 if(dialog.open||e.target.matches('input,textarea,select'))return
 if(!e.target.isContentEditable)layerGesture.key(e,runtime.stage,layerEdit())
 let mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase()
 if(mod&&k==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
 if(k===' '&&!e.target.matches('button,a')){e.preventDefault();$('toggle').click()}
 if(k==='escape'&&document.body.classList.contains('focus'))$('expand').click()
 if(k==='delete'||k==='backspace')command('remove')
 if(mod&&k==='d'){e.preventDefault();command('clone')}
 if(k==='k'&&!mod)newkey()
}
panel('scenes');render()
const sectionIndex=new URLSearchParams(location.search).get('section')
if(sectionIndex!==null){$('pageAdd').setAttribute('aria-label','Update page section');$('pageAdd').title='Update page section';$('pageAdd').querySelector('span').textContent='Update page'}
$('pageAdd').onclick=()=>{try{sessionStorage.setItem('forma-page-add',JSON.stringify({page:P,index:sectionIndex===null?null:+sectionIndex}));location.href='builder.html'}catch{toast('Scene exceeds browser storage. Export JSON instead.')}}
try{let transfer=sessionStorage.getItem('forma-transfer');if(transfer){sessionStorage.removeItem('forma-transfer');let cfg=validate(JSON.parse(transfer));add(elementLayer(cfg.id,cfg));toast('Added '+L().name)}}catch{toast('Could not transfer the effect')}

matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)play(false)})
window.LissomeAnalytics&&LissomeAnalytics.track('composer_open',{source:new URLSearchParams(location.search).has('demo')?'home-demo':'direct'})
document.addEventListener('lissome:controls',()=>inspector(false))
