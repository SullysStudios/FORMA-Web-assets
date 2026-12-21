const by=id=>document.getElementById(id),create=tag=>document.createElement(tag),slug=id=>presets[id][0].toLowerCase().replaceAll(' ','-')
const looks=[
 ['Calm SaaS',51,'#78dedc',0,.43,0,'#080f13'],
 ['Bold Launch',31,'#ff795c',36,1.32,3,'#160b0e'],
 ['Luxury Product',36,'#f4c48d',2,.53,4,'#120f0d'],
 ['Playful',34,'#ff96d2',11,1.05,6,'#160e1a']
]
let mood=-1,reduce=matchMedia('(prefers-reduced-motion: reduce)'),paused=reduce.matches,progress=0,typing,chosen=51
const live=new Map()
function styleFor(id,m=mood){
 const a=setup(id)
 if(m>=0){
  const [, ,tint,finish,speed,force]=looks[m]
  Object.assign(a,{tint,speed,physics:force,blend:usesMesh(id)?49:18,material:m===0?1:0})
  if(usesMesh(id)&&!isCloud(id)){a.finish=finish;a.material=0}
 }
 if(id===0){a.scale=113;a.detail=58;a.speed*=.64;a.blend=35}
 return a
}
function openScene(id,title='',custom){
 const a=custom||styleFor(id),asset=elementLayer(id,a)
 Object.assign(asset,{w:100,h:100,mobile:{x:50,y:50,w:100,h:100}})
 const layers=[asset]
 if(title){
  Object.assign(asset,{x:73,w:58,mobile:{x:50,y:31,w:100,h:55}})
  layers.unshift({...copyLayer(title,29,46,7.5),w:49,weight:570,tag:'h1'})
  if(id===0||id===51)layers.unshift({...caption('Pick it, tune it, export it.'),mark:false,x:29,y:65,size:2.25,tracking:-2,mobile:{x:50,y:81,w:86,h:8}})
 }
 const p=makeScene(title||presets[id][0],layers,mood<0?'#09090c':looks[mood][6],a.tint)
 p.ambient=16
 sessionStorage.setItem('forma-demo',JSON.stringify(p));location.href='composer.html?demo='+Date.now()
}
function media(el,id,fixed=null){
 const canvas=create('canvas');el.append(canvas)
 const rec={id,fixed,canvas,engine:null}
 live.set(el,rec);el.style.setProperty('--tone',styleFor(id,fixed??mood).tint)
 watch.observe(el)
}
let studioLoad
const loadStudio=()=>studioLoad||(studioLoad=new Promise((ok,fail)=>{const s=create('script');s.src='components.js';s.onload=ok;s.onerror=()=>{studioLoad=null;fail()};document.head.append(s)}))
function start(el,r){
 if(!r.wanted||document.hidden||r.engine)return
 const a=styleFor(r.id,r.fixed??mood)
 const hero=el===by('knot')
 const opts={...a,quality:compact()? (hero?.60:.48):hero?1:.78,paused,frameCap:compact()?(saving()?18:hero?30:18):hero?60:24,interactive:r.fixed===null&&a.interactive,morph:hero?progress:0}
 if(r.fixed!==null)r.canvas.tabIndex=-1
 if(opts.interactive){r.canvas.setAttribute('role','img');r.canvas.setAttribute('aria-label',presets[r.id][0]+', interactive 3D preview. Drag or use the arrow keys to rotate.')}else r.canvas.setAttribute('aria-hidden','true')
 if(!usesMesh(r.id)&&typeof Studio==='undefined'){loadStudio().then(()=>{if(live.get(el)===r&&!r.engine&&r.canvas.isConnected)start(el,r)});return}
 r.engine=(usesMesh(r.id)?Forma:Studio)(r.canvas,opts,{preview:true,morph:hero,sample:(...a)=>samplePath(...a)})
 if(!hero&&a.motion===3){let phase=0;r.clock=setInterval(()=>{if(!paused){phase+=.026;r.engine.set({scroll:.5-.49*Math.cos(phase)})}},55)}
}
function stop(r){
 clearInterval(r.clock);r.engine?.destroy();r.engine=null
 const el=r.canvas.cloneNode(false);r.canvas.replaceWith(el);r.canvas=el
}
function mode(){try{return JSON.parse(localStorage.getItem('lissome.sound.1'))?.mode||'Auto'}catch{return 'Auto'}}
const saving=()=>mode()==='Battery saver'
const compact=()=>saving()||mode()==='Auto'&&matchMedia('(max-width: 850px), (pointer:coarse)').matches
let settle
function reconcile(){
 clearTimeout(settle)
 settle=setTimeout(()=>{
  const visible=[...live].filter(([,r])=>r.ratio>0&&!document.hidden)
  visible.sort((a,b)=>b[1].ratio-a[1].ratio)
  const chosen=new Set(visible.slice(0,compact()?(saving()?1:2):Infinity).map(([el])=>el))
  for(const [el,r] of live){
   r.wanted=chosen.has(el)
   if(!r.wanted&&r.engine)stop(r)
   if(!r.wanted&&r.ratio>0&&!r.canvas.style.backgroundImage)r.canvas.style.background='center / contain no-repeat url('+r.id+'.webp)'
   if(r.wanted&&!r.engine){r.canvas.style.background='';start(el,r)}
  }
 },document.hidden?0:85)
}
const watch=new IntersectionObserver(entries=>{
 for(const entry of entries)live.get(entry.target).ratio=entry.intersectionRatio
 reconcile()
},{threshold:[0,.01,.25,.5,.75,1]})
document.addEventListener('visibilitychange',reconcile)
addEventListener('lissome-quality',()=>{for(const r of live.values())if(r.engine)stop(r);reconcile()})
addEventListener('resize',reconcile)
media(by('knot'),0)
function scrollHero(){
 progress=reduce.matches?0:Math.min(1,Math.max(0,scrollY/Math.max(1,document.querySelector('.track').offsetHeight-document.querySelector('.hero').offsetHeight)))
 live.get(by('knot')).engine?.set({morph:progress*progress*(3-2*progress)})
 by('assetName').textContent=progress>.55?'Torus Tide':'Liquid Knot'
}
addEventListener('scroll',scrollHero,{passive:true});scrollHero()
function toggle(v){
 paused=v
 for(const r of live.values())r.engine?.set({paused})
 by('pause').textContent=v?'▷':'Ⅱ';by('pause').setAttribute('aria-label',v?'Play motion':'Pause motion')
 if(paused)code()
}
by('pause').onclick=()=>toggle(!paused)
reduce.onchange=()=>{toggle(reduce.matches);scrollHero()}
by('heroOpen').onclick=()=>openScene(0,'3D motion\nfor websites.',{...styleFor(0),morph:progress*progress*(3-2*progress)})
function card(parent,id,label,fixed=null){
 const card=create(fixed===null?'article':'button'),art=create('span'),name=create('strong')
 art.className='art';card.className='card';name.textContent=label
 card.append(art,name);by(parent).append(card);media(art,id,fixed)
 if(fixed===null){
  const b=create('button');b.className='chip';b.textContent='Open in composer';b.onclick=()=>openScene(id)
  card.append(b)
 }else card.onclick=()=>chooseMood(fixed)
 return card
}
looks.forEach(([name,id],i)=>card('moods',id,name,i))
function chooseMood(i){
 mood=i;const [name,id,tint,finish,speed,force,bg]=looks[i];chosen=id
 document.documentElement.style.setProperty('--accent',tint);document.documentElement.style.setProperty('--bg',bg)
 document.documentElement.style.setProperty('--panel','color-mix(in srgb,'+tint+' 6%, '+bg+')')
 document.querySelectorAll('#moods button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 by('selection').textContent=name+' · '+(finishNames[finish]==='Original'?'Chrome':finishNames[finish])+' · '+speed+'×'
 by('start').hidden=false
 for(const [el,r] of live)if(r.fixed===null){
  const a=styleFor(r.id);el.style.setProperty('--tone',a.tint)
  if(r.engine)r.engine.set({tint:a.tint,speed:a.speed,material:a.material,physics:a.physics,blend:a.blend,finish:a.finish})
 }
 code()
}
by('start').onclick=by('vibeOpen').onclick=()=>openScene(chosen,'',styleFor(chosen,mood<0?0:mood))
const stars=[240,263,285,306,321,346,367,384,408,425,441,463,484,501,527,546,565,582,605,623,643,665]
const shown=new Set();[...stars,70,77,82,88,94,102,108,115,118,124,130,136,142,148].forEach(id=>{const g=category(id);if(shown.has(g)||retired.has(id))return;shown.add(g);card('reel',id,groups[g])})
for(const [key,sign] of [['prev',-1],['next',1]])by(key).onclick=()=>by('reel').scrollBy({left:sign*(by('reel').firstChild.offsetWidth+18),behavior:paused?'instant':'smooth'})
by('reel').onwheel=e=>{
 const el=e.currentTarget
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey&&(e.deltaY>0?el.scrollLeft<el.scrollWidth-el.clientWidth-1:el.scrollLeft>1)){
 e.preventDefault();el.scrollLeft+=e.deltaY}
}
media(by('demo'),3)
by('exportOpen').onclick=()=>openScene(3)
let source=''
function code(){
 const a=styleFor(3),path='registry/ribbon-bloom.mjs'
 by('module').href=path;by('module').download='ribbon-bloom.mjs'
 source='<div style="height:65vh">\n  <canvas aria-label="Ribbon Bloom"></canvas>\n</div>\n<script type="module">\n  import { mount } from "./ribbon-bloom.mjs";\n  mount(document.querySelector(\'canvas[aria-label="Ribbon Bloom"]\'), '+JSON.stringify({tint:a.tint,speed:a.speed,finish:a.finish,material:a.material,blend:a.blend,physics:a.physics},null,2)+');\n</script>'
 clearInterval(typing)
 let n=0;by('snippet').textContent=paused?source:''
 if(!paused)typing=setInterval(()=>{by('snippet').textContent=source.slice(0,n+=5);if(n>=source.length)clearInterval(typing)},22)
}
new IntersectionObserver(([e])=>{if(e.isIntersecting)code()}).observe(by('snippet'))
by('copy').onclick=async()=>{
 window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:'snippet',action:'copy',surface:'home'});
 clearInterval(typing);by('snippet').textContent=source
 try{await navigator.clipboard.writeText(source);by('copy').textContent='Copied';window.lissomeCue?.('Success')}catch{window.lissomeCue?.('Error');getSelection().selectAllChildren(by('snippet'));by('copy').textContent='Select and copy'}
 setTimeout(()=>by('copy').textContent='Copy code',2200)
}
;[113,114,116].forEach((id,i)=>card('sites',id,['Ironwell','Kestrel Academy','Atelier Nine'][i]))
media(by('stars'),27);by('endOpen').onclick=()=>openScene(27,'Make it yours.')
toggle(paused)
