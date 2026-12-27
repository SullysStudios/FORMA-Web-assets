const $=id=>document.getElementById(id)
const icons={
 book:'M12 6C9 4 6 4 2 5v15q5-2 10 0 5-2 10 0V5q-6-1-10 1v14',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4q0-1 1-1Z',
 code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
 pause:'M8 6v12m8-12v12',play:'M6 4v16l13-8Z',
 rewind:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 7v3',
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 shrink:'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5',
 tune:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M11 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0m7 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0m-7 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 plus:'M5 12h14M12 5v14',check:'m5 12 5 5L20 7',close:'M6 6l12 12M6 18 18 6',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7'
}
Object.assign(icons,{
 list:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
 sections:'M4 4h16v5H4zM4 12h16v3H4zM4 18h10v2H4z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 monitor:'M3 4h18v13H3zM8 21h8M12 17v4',
 record:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 mix:'M5 3v9m0 5v4M3 12h4v5H3zM12 3v3m-2 0h4v5h-4zM12 11v10M19 3v10m-2 0h4v5h-4zM19 18v3',
 edit:'M4 20l4-1L20 7l-4-4L4 15zM14 5l4 4M13 20h8',
 shuffle:'M3 5h4c5 0 5 14 10 14h4M3 19h4c2 0 3-2 4-4m2-6c1-2 2-4 4-4h4M19 3l2 2-2 2m0 10 2 2-2 2',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0M15 15l6 6',
 cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 type:'M4 7V4h16v3M12 4v16M8 20h8',
 transitions:'M3 4h12v13H3zM9 8h12v13H9z',
 cursor:'M4 3l6 18 3-8 8-3z',
 product:'M4 7h16l1 14H3zM9 9V6a3 3 0 0 1 6 0v3',
 scroll:'M6 4h12M3 9h18v7H3zM6 21h12',
 waves:'M2 7q5-5 10 0t10 0M2 12q5-5 10 0t10 0M2 17q5-5 10 0t10 0',
 nav:'M3 6h18M3 12h14M3 18h10',
 mountains:'M2 19l7-14 5 9 3-5 5 10z',
 wand:'M4 17l10-10 3 3L7 20zM7 2v5M4.5 4.5H10M19 14v6m-3-3h6M19 2v4m-2-2h4',
 palette:'M12 3a9 9 0 1 0 0 18c4 0-2-5 3-6 9 0 8-12-3-12ZM7 10h1m3-3h1m3 2h1M7 14h1',
 gauge:'M3 18a10 10 0 1 1 18 0zM12 15l5-6',
 import:'M12 2v13M7 10l5 5 5-5M3 16v5h18v-5'
})
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3.5:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="' +(icons[k]||icons.cube)+ '"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>{el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));if(el.ariaLabel)el.title=el.ariaLabel})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const slug=n=>n.toLowerCase().replaceAll(' ','-')
const defaults=id=>({...setup(id),paused:reduced.matches})
let state=defaults(Math.max(0,presets.findIndex(([n])=>location.hash==='#'+slug(n)))),keep=false,saved=[],timer,paintTimer,engine,recording=null,group=-1
let stats={frames:0,fps:0,start:performance.now()}
try{saved=JSON.parse(localStorage.getItem('forma.presets.1')||'[]')}catch{}
function capture(x,y){
 let now=performance.now()
 stats.frames++
 if(now-stats.start>=800){stats.fps=Math.round(stats.frames*1000/(now-stats.start));stats.start=now;stats.frames=0}
 if(!recording)return
 let elapsed=(now-recording.start)/1000
 if(elapsed-recording.last>.032){
  recording.last=elapsed;recording.frames.push([+elapsed.toFixed(3),+x.toFixed(4),+y.toFixed(4)])
  $('recstatus').textContent='Recording  '+elapsed.toFixed(1)+' s'
  if(elapsed>=12)queueMicrotask(stopRecording)
 }
}
const signal={preview:true,sample:samplePath,frame:capture,activate(label,url){window.lissomeAction?.(state.id);notify((label||'Action')+(url?' · '+url:' · Add a destination in Edit content'))}}
addEventListener('lissome-quality',()=>mount())
function mount(){
 let mode
 try{mode=JSON.parse(localStorage.getItem('lissome.sound.1'))?.mode}catch{}
 const saver=mode==='Battery saver',lite=saver||mode!=='High quality'&&matchMedia('(max-width:850px), (pointer:coarse)').matches
 const preview=lite?{...state,quality:Math.min(state.quality,saver?.45:.62),frameCap:Math.min(state.frameCap||60,saver?18:30)}:state

 engine?.destroy()
 let old=$('scene'),el=old.cloneNode(false);old.replaceWith(el)
 el.removeAttribute('style');el.removeAttribute('role');el.setAttribute('aria-label',(state.model?'Imported model':presets[state.id][0])+'. Drag or use arrow keys.')
 engine=(usesMesh(state.id)?Forma:Studio)(el,preview,signal)
 stats={frames:0,fps:0,start:performance.now()}
 el.addEventListener('wheel',e=>{if(state.motion===3&&!state.paused&&!e.ctrlKey){{let p=engine.state().scroll;if((p===1&&e.deltaY>0)||(p===0&&e.deltaY<0))return}e.preventDefault();engine.scrub(e.deltaY)}},{passive:false})
 let touch
 el.addEventListener('touchstart',e=>touch=e.touches[0].clientY,{passive:true})
 el.addEventListener('touchmove',e=>{if(state.motion===3&&!state.paused){let y=e.touches[0].clientY;engine.scrub((touch-y)*2);touch=y}},{passive:true})
}
function stopRecording(){
 if(!recording)return
 let path=recording.frames;recording=null;$('record').classList.remove('busy');$('recstatus').hidden=true;$('record').title=$('record').ariaLabel='Record motion'
 if(path.length<3){notify('Record a slightly longer movement');return}
 path[0][0]=0;path.push([path.at(-1)[0]+.48,...path[0].slice(1)])
 apply({track:path,paused:false,restart:true});notify('Playing recorded path. Save or export to keep it.')
}
function record(){
 if(recording)return stopRecording()
 if(state.track.length){modal('Recorded motion','<p>Your '+state.track.at(-1)[0].toFixed(1)+' second loop is included in the preset and export.</p><div class="actions"><button class="action" id="clearTrack">Clear recording</button><button class="primary" id="again">Record again</button></div>')
 $('clearTrack').onclick=()=>{apply({track:[],restart:true});$('dialog').close()}
 $('again').onclick=()=>{$('clearTrack').click();record()};return}
 apply({track:[],paused:false,interactive:true,motion:state.motion===3?0:state.motion,speed:1,restart:true})
 recording={start:performance.now(),last:-1,frames:[]}
 $('recstatus').hidden=false;$('record').classList.add('busy');$('record').title=$('record').ariaLabel='Stop recording'
 notify(usesMesh(state.id)?'Drag the shape, then press record again to stop':'Move the pointer, then press record again to stop')
}
$('record').onclick=record
function apply(change){
 if(change.frameCap!==undefined)stats={frames:0,fps:0,start:performance.now()}
 if(recording&&change.paused)stopRecording()
 Object.assign(state,change);engine.set(change);delete state.restart;sync()
}
function loadPreset(c,personality=null){
 window.LissomeAnalytics&&LissomeAnalytics.track('template_view',{template:c.id,surface:'library'})
 libraryRecipe?.reset();recipePast.length=0;recipeFuture.length=0
 motionChoice=personality
 if(recording)stopRecording()
 clearTimeout(paintTimer)
 state={...defaults(c.id),...c}
 mount();renderTiles();sync();link();centreTile()
}
function choose(id,hold=keep){
 const next=defaults(id)
 if(hold)for(let k of [...Object.keys(labDefaults),'density','radius','tint','material','motion','speed','scale','interactive','physics','blend','damping','reverse','font','quality','track','frameCap'])next[k]=state[k]
 if(hold&&next.track.length&&(usesMesh(id))!==(usesMesh(state.id)))next.track=next.track.map(([t,x,y])=>usesMesh(id)?[t,y*.95,x*1.7]:[t,Math.tanh(y/1.7),Math.tanh(x)])
 if(state.shape&&usesMesh(id))next.shape=state.shape
 next.paused=state.paused
 if(hold&&motionChoice){
  const baseline=motionValues(defaults(id))
  const choice={name:motionChoice.name,baseline}
  loadPreset(applyPersonality({...next,...baseline},choice.name),choice)
 }else loadPreset(next)
}
function link(){history.replaceState(null,'','#'+slug(presets[state.id][0]))}
window.addEventListener('hashchange',()=>{let i=presets.findIndex(([name])=>location.hash==='#'+slug(name));if(i>=0)choose(i)})
function tile(i){
 const [name,tint]=presets[i],el=document.createElement('button')
 el.className='tile'+([20,21,22,26,27,28].includes(i)?' fill':'');el.style.setProperty('--c',tint);el.dataset.id=i
 el.innerHTML='<span class="art"><img loading="lazy" alt="" src="'+i+'.webp"></span><span class="caption">'+name+'</span><span class="check">'+icon('check')+'</span>'
 if(LissomePro.tierOf(slug(name))==='pro'){
  const badge=document.createElement('span');badge.className='proBadge'
  updateProBadge(badge);el.append(badge)
 }
 el.onclick=()=>{if($('dialog').open)$('dialog').close();choose(i);if(innerWidth<=900&&$('stage').getBoundingClientRect().top<0)$('stage').scrollIntoView({block:'start'})}
 return el
}
LissomePro.onProChange(state=>{
 document.querySelectorAll('.tile .proBadge').forEach(badge=>updateProBadge(badge,state))
})
groups.forEach((name,i)=>{
 if(typeof liveGroup==='function'&&!liveGroup(i))return
 let button=document.createElement('button')
 button.innerHTML=icon(['cube','type','transitions','cursor','product','scroll','waves','nav','mountains','palette','wand','waves','cursor','mouse','monitor','star','gauge','layers','grid','sections','list'][i]||'cube')+name
 button.onclick=()=>{if(group!==i)choose(presets.findIndex((v,j)=>category(j)===i&&!retired.has(j)))}
 button.dataset.category=i
 $('categories').append(button)
})
// Keep keyboard order identical to the featured collection order.
const categoryButtons=Array.from($('categories').children)
$('categories').prepend(...[0,10,11].map(i=>categoryButtons.find(b=>+b.dataset.category===i)))
categoryButtons[0].insertAdjacentHTML('afterend','<a class="motionLink" href="motion-icons.html">'+icon('wand')+'Motion icons <small>200</small></a>')
{const bar=$('categories'),edge=()=>{bar.dataset.more=bar.scrollLeft+bar.clientWidth<bar.scrollWidth-2?'end':'';bar.dataset.less=bar.scrollLeft>2?'start':''};bar.addEventListener('scroll',edge,{passive:true});addEventListener('resize',edge);requestAnimationFrame(edge)}
function renderTiles(){
 let index=category(state.id)
 if(index===group)return
 group=index;$('tiles').replaceChildren();$('tiles').classList.toggle('three',group!==0&&group!==9)
 presets.forEach((v,i)=>{if(category(i)===group&&!retired.has(i))$('tiles').append(tile(i))})
 $('collection').textContent=groups[group];document.querySelector('.count').textContent=$('tiles').childElementCount
 categoryButtons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.category===group))
 const bar=$('categories'),b=bar.querySelector('[data-category="'+group+'"]');bar.scrollLeft=b.offsetLeft-bar.offsetLeft-(bar.clientWidth-b.offsetWidth)/2
}
function centreTile(){let el=$('tiles').querySelector('[aria-pressed=true]');if(el)$('tiles').scrollLeft=el.offsetLeft-$('tiles').offsetLeft-($('tiles').clientWidth-el.offsetWidth)/2}
// Controls (Essentials) and motion icons are bundled data, read without running their pages.
let assets,assetsLoading
function loadAssets(){
 if(assetsLoading)return assetsLoading
 // Both Essentials files share lexical scope on the gallery page. Keep that
 // order here too, without leaking their short constant names into the editor.
 const read=async file=>{
  const response=await fetch(file)
  if(!response.ok)throw Error(file)
  return response.text()
 }
 const controls=Promise.all([read('essentials.js'),read('essentials-plus.js').catch(()=>'')])
  .then(([base,plus])=>({items:new Function(base+'\n'+plus+'\nreturn essentials')(),partial:!plus}))
  .catch(()=>({items:[],partial:true}))
 const icons=read('motion-icons.js').then(src=>new Function(src+'\nreturn MotionIcons')()).catch(()=>null)
 return assetsLoading=Promise.all([controls,icons]).then(([list,icons])=>{
  assets={controls:list.items,icons,partial:list.partial||!icons}
 })
}
function assetMatches(kind,words){
 if(!assets)return[]
 const hit=(...fields)=>{const text=fields.join(' ').toLowerCase();return words.every(w=>text.includes(w))}
 if(kind==='controls')return assets.controls.filter(e=>hit(e.name,e.group,e.summary)).map(e=>({name:e.name,group:e.group,text:e.summary,href:'essentials.html#'+(e.slug==='motion-toggle'?'motionSlot':e.slug)}))
 if(!assets.icons)return[]
 return assets.icons.items.filter(i=>hit(i.name,i.group,i.why)).map(i=>({name:i.name,group:i.group,text:i.why,href:'motion-icons.html?icon='+i.slug,art:assets.icons.svg(i,{trigger:'hover'})}))
}
$('browse').onclick=()=>{
 modal('Browse all '+liveCount()+' templates','<div class="row"><button id="downloadAll">Download all '+presets.length+'</button></div><input id="query" type="search" placeholder="Search templates, controls and icons" aria-label="Search templates, controls and icons"><div id="results"></div>',true)
 const filters=document.createElement('div');filters.className='filters'
 $('query').after(filters)
 // The legacy complexity tag in the shared metadata is not a device test.
 const meta=presets.map((_,i)=>{
  const m=metadata(i)
  return {...m,tags:m.tags.replace(/ mobile safe$/,'')}
 })
 const fields=['mood','colour','use']
 const selects=fields.map((k,j)=>{
  const el=document.createElement('select'),title=['All moods','All colours','All uses'][j]
  el.setAttribute('aria-label',title);el.add(new Option(title,''))
  for(const value of [...new Set(meta.filter(m=>!m.retired).map(m=>m[k]))].sort())el.add(new Option(value,value))
  filters.append(el);return el
 })
 filters.insertAdjacentHTML('afterend','<label><input type="checkbox" id="newOnly"> New additions</label>')
 function show(){
  const q=$('query').value.toLowerCase().trim().split(/\s+/)
  $('results').replaceChildren()
  const heading=(text,n)=>{const h=document.createElement('h3');h.className='rgroup';h.textContent=text+' · '+n;$('results').append(h)}
  const templates=[]
  meta.forEach((m,i)=>{
   if(m.retired||($('newOnly').checked&&i<240)||!q.every(t=>m.tags.includes(t))||selects.some((el,j)=>el.value&&m[fields[j]]!==el.value))return
   const item=tile(i),info=document.createElement('small')
   info.textContent=m.use+' · '+m.colour
   item.title=m.reason||m.tags;item.append(info);templates.push(item)
  })
  if(templates.length){heading('Templates',templates.length);$('results').append(...templates)}
  // Working controls and motion icons are separate libraries. Filters above apply to templates only.
  const extra=!selects.some(el=>el.value)&&!$('newOnly').checked&&q.join('')
  const sets=extra?[['Working controls',assetMatches('controls',q),'Essentials'],['Motion icons',assetMatches('icons',q),'Motion icon']]:[]
  for(const [title,found,label] of sets)if(found.length){
   heading(title,found.length)
   for(const hit of found){
    const a=document.createElement('a');a.className='rcard';a.href=hit.href
    a.innerHTML=(hit.art||'').replace('role="img"','aria-hidden="true"')+'<b></b><small></small>';a.querySelector('b').textContent=hit.name;a.querySelector('small').textContent=label+' · '+hit.group+' · '+hit.text
    $('results').append(a)
   }
  }
  if(extra&&!assets){
   $('results').insertAdjacentHTML('beforeend','<p class="rgroup" role="status">Loading controls and icons…</p>')
   if(!assetsLoading)loadAssets().then(()=>{if($('results'))$('query')?.dispatchEvent(new Event('input'))})
  }else if(extra&&assets.partial){
   $('results').insertAdjacentHTML('beforeend','<p class="rgroup" role="status">Some controls or icons could not load. Reload to try again.</p>')
  }
  if(!$('results').childElementCount)$('results').textContent='No matching templates, controls or icons.'
 }
 filters.onchange=$('newOnly').onchange=show
 $('downloadAll').onclick=downloadPack;$('query').oninput=show;show();$('query').focus()
}
function fillSelect(el,values){values.forEach((v,i)=>{if(el.id==='behaviour'||!retired.has(i))el.add(new Option(v,i))})}
fillSelect($('shape'),presets.map(v=>v[0]));fillSelect($('behaviour'),behaviours.map((n,i)=>n+' · '+['Drift','Spring','Wave','Twist','Orbit','Magnet','Elastic','Vortex'][i]))
fillSelect($('surface'),presets.map((v,i)=>v[0]+' · '+(setup(i).finish?finishNames[setup(i).finish]:['Chrome','Satin','Wire'][v[2]])));$('surface').add(new Option('Custom finish','custom'))
$('shape').onchange=e=>choose(+e.target.value,true)
$('behaviour').onchange=e=>apply({physics:+e.target.value,blend:state.blend||70})
$('surface').onchange=e=>{let p=presets[e.target.value];if(p)apply({material:p[2],tint:p[1],finish:solid(state.id)?setup(+e.target.value).finish:0});else switchTab(false)}
const solid=id=>usesMesh(id)&&!isCloud(id)
const labDefaults={finish:0,grain:50,angle:0,sheen:50,rig:0,travel:50}
function openLab(){
 modal('Material Lab','<div class="row"><label for="family">Collection</label><select id="family"></select></div><div id="samples"></div><div class="row"><button class="action" id="clearLab">Restore original</button><span>40 finishes</span></div>',true)
 const menu=$('family')
 fillSelect(menu,['All finishes',...finishGroups.map(g=>g[0])])
 function draw(){
  $('samples').replaceChildren()
  finishGroups.forEach(([name,...items],i)=>{
   if(+menu.value&&+menu.value!==i+1)return
   const title=document.createElement('h3'),row=document.createElement('div')
   title.textContent=name;row.className='finishGrid';$('samples').append(title,row)
   items.forEach((label,j)=>{
    const finish=1+5*i+j,button=document.createElement('button'),thumb=document.createElement('canvas')
    button.textContent=label;button.prepend(thumb);button.setAttribute('aria-pressed',finish===state.finish)
    thumb.width=thumb.height=80
    const pixels=Forma(null,{...state,finish,material:0},{atlasSize:80})
    thumb.getContext('2d').putImageData(new ImageData(pixels,80),0,0)
    button.onclick=()=>{apply({finish,material:0});$('dialog').close()}
    row.append(button)
   })
  })
 }
 menu.onchange=draw;draw()
 $('clearLab').onclick=()=>{apply({...labDefaults,finish:setup(state.id).finish,rig:state.rig,travel:state.travel,material:presets[state.id][2]});$('dialog').close()}
}
$('lab').onclick=$('mixLab').onclick=openLab
fillSelect($('rig'),rigs)
$('rig').onchange=()=>apply({rig:+$('rig').value})
function remix(){
 const seed=Math.max(1,Math.min(999999999,Math.trunc(+$('seed').value)||1))
 $('seed').value=seed
 if(typeof remixConfig==='function'){
  const next=remixConfig(state,seed,{motion:$('lockMotion').checked,finish:$('lockFinish').checked,camera:$('lockCamera').checked}),change={}
  for(const k of Object.keys(next))if(k!=='id'&&JSON.stringify(next[k])!==JSON.stringify(state[k]))change[k]=next[k]
  apply(change);notify('Mix '+seed);return
 }
 let r=seed
 const random=n=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return Math.floor(n*r/4294967296)}
 const motion={physics:random(8),blend:40+random(61),speed:(6+random(11))/10,reverse:!!random(2)}
 const surface={tint:presets[random(presets.length)][1],material:random(3),finish:0}
 if(solid(state.id))Object.assign(surface,{material:0,finish:1+random(40),angle:random(180),grain:20+random(61),sheen:30+random(51)})
 const rig={rig:1+random(5),travel:25+random(51)}
 apply({...($('lockMotion').checked?{}:motion),...($('lockFinish').checked?{}:surface),...(!usesMesh(state.id)||$('lockCamera').checked?{}:rig)})
 notify('Mix '+seed)
}
$('shuffle').onclick=()=>{$('seed').value=1+Math.floor(Math.random()*999999999);remix()}
$('repeatSeed').onclick=remix

$('reverse').onclick=()=>apply({reverse:!state.reverse})
$('saveMix').onclick=()=>$('save').click()
function syncSection(){
 const name=groups[category(state.id)],panel=$('sectionPanel')
 const fallback=[{key:'detail',label:presets[state.id][5],min:0,max:100,step:1},
  ...(name==='Particles'?[{key:'density',label:'Density',min:10,max:100,step:1}]:[]),
  {key:'speed',label:'Speed',min:.1,max:2.5,step:.05,unit:'×'}]
 const extra=typeof sectionControls!=='undefined'&&sectionControls[name]
 const defs=extra?[fallback[0],...extra.filter(d=>d.key!=='detail'&&d.key!=='speed'),fallback[fallback.length-1]]:fallback
 if(panel.dataset.template!==String(state.id)){
  panel.dataset.template=state.id
  panel.replaceChildren()
  $('sectionTab').textContent=name
  const reset=document.createElement('button')
  reset.className='action';reset.textContent='Reset '+name
  reset.onclick=()=>{
   const original=defaults(state.id)
   apply(Object.fromEntries(defs.map(({key,value})=>[key,original[key]??value])))
   notify(name+' reset')
  }
  for(const {key,label,min,max,step} of defs){
   const input=document.createElement('input'),caption=document.createElement('label'),value=document.createElement('output')
   Object.assign(input,{type:'range',id:'section-'+key,min,max,step})
   caption.htmlFor=input.id;caption.textContent=label
   value.htmlFor.add(input.id)
   input.oninput=()=>apply({[key]:input.valueAsNumber})
   panel.append(caption,value,input)
  }
  panel.append(reset)
 }
 for(const {key,unit='',value:neutral} of defs){
  const input=$('section-'+key)
  input.value=state[key]??neutral
  input.previousElementSibling.value=input.value+unit
  input.setAttribute('aria-valuetext',input.value+unit)
  input.style.setProperty('--fill',100*(input.value-input.min)/(input.max-input.min)+'%')
 }
}
$('sectionTab').onclick=()=>switchTab('section')
function switchTab(m){
 const tab=m==='section'?'sectionTab':m==='style'?'styleTab':m?'mix':'customise'
 for(const [key,panel] of [['customise','basic'],['mix','mixer'],['sectionTab','sectionPanel'],['styleTab','stylePanel']]){
  $(panel).hidden=key!==tab
  $(key).setAttribute('aria-pressed',key===tab)
 }
 syncStyle()
}
$('mix').onclick=()=>switchTab(true);$('customise').onclick=()=>switchTab(false)
function notify(message){if(/failed|could not|unable/i.test(message))window.lissomeCue?.('Error');else if(/copied|downloaded|exported/i.test(message))window.lissomeCue?.('Success');$('toast').textContent=message;$('toast').className='on';clearTimeout(timer);timer=setTimeout(()=>$('toast').className='',2400)}
function write(a){try{localStorage.setItem('forma.presets.1',JSON.stringify(a));saved=a;return true}catch{return false}}
const colours={'Lavender':'#a886ff','Blue':'#659dff','Mint':'#58f3d5','Amber':'#ffa253','Rose':'#ff729d','Silver':'#e1e4eb'}
for(let [name,tint] of Object.entries(colours)){
 const b=document.createElement('button');b.className='swatch';b.style.setProperty('--sw',tint);b.title=name;b.ariaLabel=name;b.dataset.tint=tint;b.onclick=()=>apply({tint});$('palette').insertBefore(b,$('palette').lastElementChild)
}
const sliders=['density','radius','grain','angle','sheen','travel','speed','scale','detail','blend','damping']
// Hide controls this template ignores (controls.js). Values stay in state, exports are unchanged.
function syncControls(){
 const {id}=state,on=c=>supports(id,c),why=describeUnsupported(id)
 $('colourBox').hidden=!on('colour')
 $('brandColour').hidden=!on('colour')
 $('speedBox').hidden=!on('speed')
 $('detailBox').hidden=$('blendBox').hidden=!on('intensity')
 $('personalities').hidden=!on('personality')
 $('brandKit').hidden=!on('brand')
 if(!on('shape'))$('modelTools').hidden=true
 $('whyMissing').hidden=!why;$('whyText').textContent=why
 const unused=savedButUnused(id,state,setup(id)).filter(c=>c!=='shape').map(c=>CONTROL_LABELS[c])
 $('unusedNote').hidden=!unused.length
 $('unusedNote').textContent=unused.length?unused.join(' and ')+(unused.length>1?' are':' is')+' saved but not used by this template.':''
}
function sync(){
 syncSection()
 syncStyle()
 const {id,tint,paused,interactive,motion,material}=state
 $('detailsLink').href='t/'+slug(presets[id][0])+'.html'
 $('detailsLink').textContent=presets[id][0]+' details'
 $('detailsLink').hidden=!!state.model
 $('stage').classList.toggle('busyart',id>=17&&id<=28)
 $('lab').hidden=$('solidLab').hidden=!solid(id)
 $('legacySurface').hidden=false
 $('lab').textContent=$('mixLab').textContent='Material Lab · '+(state.finish?finishNames[state.finish]:'40 finishes')
 $('fine').hidden=!state.finish
 $('rigBox').hidden=$('camLock').hidden=!usesMesh(id)
 $('rig').value=state.rig
 $('travelBox').hidden=!state.rig&&motion!==3
 $('modelTools').hidden=!usesMesh(id);$('shapeSource').value=state.shape||'';$('shapeSource').disabled=!!state.model
 $('removeModel').hidden=!state.model
 $('modelStatus').textContent=state.model?state.model.indices.length/3+' triangles · Stored in this preset':'Local GLB or embedded glTF · 16 MB'
 $('cloudTools').hidden=!(id>=39&&id<=44||id>=420&&id<440)||!!state.shape||!!state.model
 $('shape').value=id;$('behaviour').value=state.physics
 let donor=presets.findIndex((v,i)=>!retired.has(i)&&v[1]===tint&&v[2]===material&&(!solid(id)||setup(i).finish===state.finish));$('surface').value=donor<0?'custom':donor
 $('reverse').setAttribute('aria-checked',state.reverse)
 $('edit').hidden=!presets[id][6]&&id!==22
 $('record').classList.toggle('hasPath',!!state.track.length)
 $('name').textContent=state.model?'Imported model':presets[id][0];$('live').textContent=paused?'Paused':motion===3?'Scroll':'Live';$('live').classList.toggle('still',paused)
 $('play').innerHTML=icon(paused?'play':'pause');$('play').title=$('play').ariaLabel=paused?'Play':'Pause'
 $('hint').innerHTML=motion===3?icon('mouse')+'Scroll to animate':state.track.length?'Recorded path':interactive?icon('mouse')+tips[id]:''
 document.documentElement.style.setProperty('--tint',tint)
 $('colour').value=tint;$('hex').textContent=tint.toUpperCase()
 document.querySelectorAll('.swatch').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tint===tint))
 document.querySelector('.more').classList.toggle('on',!Object.values(colours).includes(tint))
 $('interactive').setAttribute('aria-checked',interactive);$('motion').selectedIndex=motion
 $('keep').setAttribute('aria-checked',keep)
 Array.from($('tiles').children).forEach((el,i)=>el.setAttribute('aria-pressed',+el.dataset.id===id))
 $('materialLabel').textContent=isCloud(id)&&!state.shape&&!state.model?'Particle style':!usesMesh(id)?'Finish':'Material'
 Array.from($('material').children).forEach((el,i)=>{el.textContent=(isCloud(id)&&!state.shape&&!state.model?['Bright','Soft','Fine']:!usesMesh(id)?['Luminous','Soft','Outline']:['Chrome','Satin','Wireframe'])[i];el.setAttribute('aria-pressed',i===material&&(!solid(id)||!state.finish))})
 document.querySelector('label[for=detail]').textContent=presets[id][5]
 syncControls()
 sliders.forEach(k=>{
  let el=$(k);el.value=state[k];el.style.setProperty('--fill',(el.value-el.min)/(el.max-el.min)*100+'%')
  el.previousElementSibling.lastElementChild.textContent=k==='speed'?Number(state[k].toFixed(2))+'×':state[k]+(k==='angle'?'°':'%')
 })
 $('save').setAttribute('aria-pressed',saved.some(({config:c})=>Object.keys(defaults(id)).every(k=>k==='paused'||JSON.stringify(state[k])===JSON.stringify(c[k]))))
}
sliders.forEach(k=>$(k).oninput=()=>apply({[k]:+$(k).value}))
$('colour').oninput=()=>{let v=$('colour').value;$('hex').textContent=v.toUpperCase();clearTimeout(paintTimer);paintTimer=setTimeout(()=>apply({tint:v}),90)}
$('colour').onchange=()=>{clearTimeout(paintTimer);apply({tint:$('colour').value})}
Array.from($('material').children).forEach((el,i)=>el.onclick=()=>apply({material:i,finish:0}))
$('motion').onchange=()=>apply({motion:$('motion').selectedIndex})
$('interactive').onclick=()=>apply({interactive:!state.interactive})
$('keep').onclick=()=>{keep=!keep;sync();notify(keep?'Style carries across templates':'Each template uses its original style')}
$('reset').onclick=()=>{loadPreset(defaults(state.id))}
$('play').onclick=()=>apply({paused:!state.paused})
$('replay').onclick=()=>{engine.set({restart:true});sync()}
$('expand').onclick=()=>{
 let on=$('stage').classList.toggle('full');$('expand').innerHTML=icon(on?'shrink':'expand');$('expand').title=$('expand').ariaLabel=on?'Exit full screen':'Full screen'
 document.querySelectorAll('header,aside,.library,#categories').forEach(el=>el.inert=on)
}
document.addEventListener('keydown',e=>{if($('dialog').open)return;if(e.key==='Escape'&&$('stage').classList.contains('full'))$('expand').click();if(!e.defaultPrevented&&e.key===" "&&e.target===$("scene")){e.preventDefault();$('play').click()}})
function modal(title,html,wide=false){
 if(recording)stopRecording()
 $('dialog').classList.toggle('wide',wide);$('dialogtitle').textContent=title;$('inside').innerHTML=html
 if(!$('dialog').open)$('dialog').showModal()
 $('dialog').scrollTop=0
}
$('dialog').addEventListener('close',()=>{$('inside').replaceChildren();clearInterval(metricTimer)})
$('dialog').setAttribute('aria-labelledby','dialogtitle')
$('close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{let r=$('dialog').getBoundingClientRect();if(e.target===$('dialog')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))$('dialog').close()}
$('save').onclick=()=>{
 if(recording)stopRecording();let candidate=engine.state();delete candidate.restart
 modal('Save preset','<form id="saveform"><label for="presetname">Preset name</label><div class="row"><input id="presetname" type="text" maxlength="52" required autocomplete="off"></div><p>Saved on this device in this browser.</p><div class="actions"><button class="primary">Save preset</button></div></form>')
 $('presetname').value=presets[state.id][0]+' '+(saved.length+1);$('presetname').select()
 $('saveform').onsubmit=e=>{e.preventDefault();let title=$('presetname').value.trim();if(!title)return
  if(!write([{title,config:candidate},...saved])){$('inside').textContent='Browser storage is unavailable. Export your design as HTML to keep a copy.';return}
  $('dialog').close();sync();notify('Preset saved')
 }
}
function list(){
 modal('Saved presets',saved.length?'':'<p>Use the bookmark on any preview to save a custom version here.</p>')
 saved.forEach(({title,config},i)=>{
  let div=document.createElement('div');div.className='saveditem';div.innerHTML='<button><i></i><span></span></button><button aria-label="Delete preset">'+icon('trash')+'</button>';div.querySelector('span').textContent=title;div.querySelector('i').style.background=config.tint
  div.firstElementChild.onclick=()=>{loadPreset({...config,paused:config.paused||reduced.matches});$('dialog').close()}
  div.lastElementChild.onclick=e=>{if(!e.currentTarget.dataset.confirm){e.currentTarget.textContent='Delete?';e.currentTarget.dataset.confirm='1';return}if(write(saved.filter((v,j)=>j!==i))){list();sync()}}
  $('inside').append(div)
 })
}
$('saved').onclick=list
let motionChoice=null,styleReady=false,libraryRecipe
const recipePast=[],recipeFuture=[]
mount();renderTiles();sync();centreTile()
document.addEventListener('lissome:controls',()=>sync());if(typeof controlMatrix!=='undefined'&&controlMatrix)sync()
{const b=$('browse');if(b){b.querySelector('span').textContent='Browse all '+liveCount();b.ariaLabel=b.title='Browse all '+liveCount()+' templates'}}

// Store the motion fields before the first choice so mesh blend never compounds.
function motionValues({speed,damping,physics,blend}){return {speed,damping,physics,blend}}
let updateTokenPersonality
function syncStyle(){
 if(!styleReady)return
 libraryRecipe?.refresh()
 if(motionChoice){
  const expected=motionValues(applyPersonality({...state,...motionChoice.baseline},motionChoice.name))
  if(Object.keys(expected).some(key=>expected[key]!==state[key]))motionChoice=null
 }
 for(const button of $('personalities').children)button.setAttribute('aria-pressed',button.dataset.name===motionChoice?.name)
 $('originalMotion').disabled=!motionChoice
 updateTokenPersonality?.(motionChoice?.name)
 $('personalityHint').textContent=motionChoice?personalities[motionChoice.name].hint:'Choose a feel to preview the motion.'
 $('carryStyle').setAttribute('aria-checked',keep)
 $('brandTint').value=state.tint
 if(document.activeElement!==$('brandHex'))$('brandHex').value=state.tint.toUpperCase()
 if(document.activeElement!==$('brandFace'))$('brandFace').value=state.font
 for(const id of ['brandHex','brandFace'])if(document.activeElement!==$(id))$(id).removeAttribute('aria-invalid')
}
document.addEventListener('DOMContentLoaded',()=>{
 const key='forma.library.brand.1'
 const curves={calm:'M1 21 C13 21 22 5 39 5',luxury:'M1 21 C23 21 10 5 39 5',playful:'M1 21 Q8 -9 16 10 T28 8 T39 8',bold:'M1 21 L10 21 L17 5 L39 5'}
 for(const [name,p] of Object.entries(personalities)){
  const button=document.createElement('button')
  button.dataset.name=name;button.title=p.hint
  button.innerHTML='<svg viewBox="0 0 40 26" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="'+curves[name]+'"/></svg><span>'+p.label+'</span><small>'+p.speed+'×</small>'
  button.onclick=()=>{
   const baseline=motionChoice?.baseline||motionValues(state)
   motionChoice={name,baseline}
   apply(motionValues(applyPersonality({...state,...baseline},name)))
  }
  $('personalities').append(button)
 }
 function changeRecipe(values,selection,choice){
  recipePast.push({values:recipeValues(state),selection,choice:motionChoice})
  if(recipePast.length>35)recipePast.shift()
  recipeFuture.length=0
  clearTimeout(paintTimer)
  motionChoice=choice
  apply(values)
 }
 function recipeHistory(from,to){
  const {values,selection,choice}=from.pop()
  to.push({values:recipeValues(state),selection:libraryRecipe.selection(),choice:motionChoice})
  clearTimeout(paintTimer)
  motionChoice=choice
  apply(values)
  return selection
 }
 libraryRecipe=recipePicker($('recipePanel'),{
  templateId:()=>state.id,config:()=>state,snapshot:()=>recipeValues(state),
  apply(key,base,selection=libraryRecipe.selection()){
   const patch=recipePatch(state,key,base)
   const choice=supports(state.id,'personality')?{name:recipes[key].personality,baseline:motionValues(base)}:null
   changeRecipe(patch,selection,choice)
  },
  restore(base,selection){changeRecipe(base,selection,null)},
  modified:(key,base)=>recipeDiffers(state,key,base),
  undo:()=>recipeHistory(recipePast,recipeFuture),redo:()=>recipeHistory(recipeFuture,recipePast),
  canUndo:()=>!!recipePast.length,canRedo:()=>!!recipeFuture.length
 })
 document.addEventListener('lissome:controls',()=>libraryRecipe.refresh(true))
 $('originalMotion').onclick=()=>{const {baseline}=motionChoice;motionChoice=null;apply(baseline)}
 updateTokenPersonality=mountTokenPanel($('styleTokens'),motionChoice?.name)
 $('styleTab').onclick=()=>switchTab('style')
 $('carryStyle').onclick=()=>$('keep').click()
 $('scanBrand').onclick=()=>brand()
 const validTint=v=>/^#[0-9a-f]{6}$/i.test(v)
 const validFont=v=>typeof v==='string'&&v.trim()&&/^[- A-Za-z0-9_]{1,56}$/.test(v)
 const note=message=>$('brandNote').textContent=message
 function setBrand(brand){
  clearTimeout(paintTimer)
  const {tint,font}=applyBrand(state,brand)
  apply({tint,font})
  note('Use a font available on your site.')
 }
 $('brandTint').oninput=e=>setBrand({tint:e.target.value})
 $('brandHex').oninput=e=>{
  const tint='#'+e.target.value.trim().replace(/^#/,'')
  e.target.setAttribute('aria-invalid',!validTint(tint))
  if(validTint(tint))setBrand({tint})
  else note('Enter six hexadecimal digits.')
 }
 $('brandFace').oninput=e=>{
  e.target.setAttribute('aria-invalid',!validFont(e.target.value))
  if(validFont(e.target.value))setBrand({font:e.target.value})
  else note('Use a font name with letters, numbers, spaces, hyphens or underscores.')
 }
 for(const id of ['brandHex','brandFace'])$(id).onblur=()=>{if($(id).getAttribute('aria-invalid')==='true')return;$(id).value=id==='brandHex'?state.tint.toUpperCase():state.font }
 function readBrand(){
  try{
   const b=JSON.parse(localStorage.getItem(key))
   if(validTint(b?.tint)&&validFont(b?.font))return b
  }catch{}
 }
 $('recallBrand').disabled=!readBrand()
 $('storeBrand').onclick=()=>{
  const invalid=$('brandKit').querySelector('[aria-invalid=true]')
  if(invalid){invalid.focus();return note('Correct the highlighted field before saving.')}
  try{
   localStorage.setItem(key,JSON.stringify({tint:state.tint,font:state.font}))
   $('recallBrand').disabled=false
   note('Colour and typeface saved on this device.')
  }catch{note('Browser storage is unavailable. Export a preset instead.')}
 }
 $('recallBrand').onclick=()=>{
  const b=readBrand()
  if(!b)return note('No brand saved on this device.')
  setBrand(b);note('Saved colour and typeface applied.')
 }
 // Import from logo: palette and typeface hints from an SVG or image, all in this browser tab. Nothing is uploaded.
 const tierKeys=LissomePro.brandKeys()
 let logoKit=null,logoSeq=0
 const proLocked=()=>!window.lissomeProUnlocked()
 function syncBrandDownload(state=LissomePro.proState()){
  $('logoDownload').setAttribute('aria-disabled',!state.unlocked)
  updateProBadge($('brandProBadge'),state)
 }
 LissomePro.onProChange(syncBrandDownload)
 syncBrandDownload()
 const logoNote=text=>{$('logoNotes').textContent=text}
 $('logoPick').onclick=()=>$('logoFile').click()
 $('logoFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  const mine=++logoSeq
  try{
   if(file.size>8e6)throw Error('That file is larger than 8 MB.')
   let palette
   if(file.type==='image/svg+xml'||/\.svg$/i.test(file.name))palette=paletteFromSvg(await file.text())
   else if(/^image\/(png|jpeg|webp)$/.test(file.type)){
    const bmp=await createImageBitmap(file,{resizeWidth:256,resizeQuality:'low'}).catch(()=>createImageBitmap(file)),scale=Math.min(1,256/Math.max(bmp.width,bmp.height)),w=Math.max(1,Math.round(bmp.width*scale)),h=Math.max(1,Math.round(bmp.height*scale))
    const c=document.createElement('canvas');c.width=w;c.height=h
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0,w,h);bmp.close?.()
    palette=paletteFromPixels(w,h,g.getImageData(0,0,w,h).data)
   }else throw Error('Choose an SVG, PNG, JPEG or WebP logo.')
   const {kit,report}=buildBrandKit(palette,{name:file.name.replace(/\.[^.]+$/,'')})
   if(mine!==logoSeq)return
   logoKit=kit
   const first=kit.headingFont?kit.headingFont.split(',')[0].trim():null
   setBrand(first&&validFont(first)?{tint:kit.accent,font:first}:{tint:kit.accent})
   const list=$('logoSwatches');list.textContent=''
   for(const [label,key] of [['Accent','accent'],['Ink','ink'],['Muted','muted'],['Page','paper'],['Card','cardBg'],['Line','line']]){
    const li=document.createElement('li'),sw=document.createElement('i'),name=document.createElement('span'),code=document.createElement('code')
    sw.style.background=kit[key];sw.setAttribute('aria-hidden','true');name.textContent=label;code.textContent=kit[key]
    li.append(sw,name,code);list.append(li)
   }
   const c=report.contrast
   $('logoContrast').textContent='Contrast on the '+report.mode+' page: text '+c.inkOnPaper+':1, muted text '+c.mutedOnPaper+':1, accent '+c.accentOnPaper+':1. Text on the accent: '+(c.textOnAccent==='#ffffff'?'white':'black')+' ('+c.textOnAccentRatio+':1).'
   logoNote(report.notes.join(' '))
   $('logoResult').hidden=false
   syncBrandDownload()
   note('Colour'+(first?' and typeface':'')+' taken from your logo. Contrast checked.')
   $('logoHeading').tabIndex=-1;$('logoHeading').focus()
  }catch(err){
   if(mine!==logoSeq)return
   logoKit=null;$('logoResult').hidden=true;logoNote('')
   note(err.message&&err.message.length<140?err.message:'That logo could not be read.')
   $('logoPick').focus()
  }
 }
 $('logoDownload').onclick=()=>{
  if(!logoKit)return logoNote('Could not check the kit. Reload and try again.')
  if(proLocked())return logoNote('Brand kit files are part of Pro. Add your licence to download.')
  try{brandKitCss(logoKit,tierKeys)}catch{return logoNote('That kit did not pass validation.')}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(logoKit,null,2)+'\n'],{type:'application/json'}))
  a.download='brand.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  logoNote('Saved brand.json. Use it with: lissome add <template> --brand brand.json')
 }
 styleReady=true
 syncStyle()
})

$('modelPick').onclick=()=>$('modelFile').click()
$('modelFile').onchange=async e=>{
 const file=e.target.files[0],before=state
 if(!file)return
 e.target.value=''
 try{
  const model=await loadModel(file)
  if(state!==before)return
  // Any 3D template can wear the model: it keeps its own material, finish and camera. A 2D template falls back to template 0.
  const keepTemplate=usesMesh(state.id),{shape,...rest}=state
  loadPreset(keepTemplate?{...rest,model}:{...defaults(0),model,tint:state.tint,finish:state.finish,material:state.material,paused:state.paused,physics:0,blend:0})
  notify('Model loaded locally. Export a preset to keep the geometry.')
 }catch(error){$('modelStatus').textContent='Cannot import. '+error.message.slice(0,120)}
}
$('shapeSource').onchange=e=>{const value=e.target.value;if(value)apply({shape:value});else{const {shape,...config}=state;loadPreset(config)}}
$('removeModel').onclick=()=>{const {model,...config}=state;loadPreset(config)}

for(const [id,[name]] of presets.entries()){
 if(retired.has(id))continue
 const link=document.createElement('a')
 link.href='t/'+slug(name)+'.html';link.textContent=name
 $('pageIndex').append(link)
}
reduced.addEventListener('change',e=>{if(e.matches)apply({paused:true})})
// Preserve the mix hash when skipping navigation.
document.querySelector('.skipLissome').onclick=e=>{
 e.preventDefault()
 document.getElementById('mainLissome').focus()
}
