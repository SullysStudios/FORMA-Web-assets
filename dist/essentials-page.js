// Essentials gallery: live demos of every component, one shared motion system.
(function(){
 const $=id=>document.getElementById(id),root=document.documentElement
 const el=(tag,attrs={},kids=[])=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v)}e.append(...kids);return e}
 const motionToggle=essentials.find(e=>e.slug==='motion-toggle')

 // One stylesheet for every component.
 const style=document.createElement('style')
 style.textContent=essentials.map(e=>essentialParts(e).css).join('\n')
 document.head.appendChild(style)

 // Feel: personalities from the shared motion tokens.
 const bez=a=>'cubic-bezier('+a.join(',')+')'
 const feels={default:{label:'Default',dur:320,ease:[.2,0,0,1],spring:[.34,1.56,.64,1]}}
 for(const [n,s] of Object.entries(motionScale))feels[n]={label:n[0].toUpperCase()+n.slice(1),dur:s.durations[1],ease:s.easing,spring:s.spring}
 const setFeel=n=>{
  const f=feels[n]
  root.style.setProperty('--fx-dur',f.dur+'ms');root.style.setProperty('--fx-ease',bez(f.ease));root.style.setProperty('--fx-spring',bez(f.spring))
  $('feel').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===n))
  $('readout').textContent='--fx-dur: '+f.dur+'ms · --fx-spring: '+bez(f.spring)
 }
 for(const [n,f] of Object.entries(feels))$('feel').append(el('button',{type:'button',class:'chip','data-v':n,'aria-pressed':'false',text:f.label,onclick:()=>setFeel(n)}))

 // Accent colour.
 const swatches={Violet:'#6d4aff',Coral:'#ff5a4e',Lagoon:'#0aa5c2',Forest:'#1f8a5b',Ink:'#17171c'}
 const setAccent=c=>{root.style.setProperty('--fx-accent',c);$('accent').querySelectorAll('.sw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===c));$('pick').value=c}
 for(const [n,c] of Object.entries(swatches))$('accent').append(el('button',{type:'button',class:'sw','data-v':c,style:'--c:'+c,'aria-label':n,'aria-pressed':'false',onclick:()=>setAccent(c)}))
 $('accent').append(el('label',{class:'fx-sr',for:'pick',text:'Custom accent colour'}),el('input',{type:'color',id:'pick',value:'#6d4aff',oninput:e=>setAccent(e.target.value)}))

 // Surface: light or dark, through the same variables a site would set.
 const surfaces={Light:{paper:'#ffffff',ink:'#17171c',line:'#e4e4ea',muted:'#6b6b78'},Dark:{paper:'#1d1d23',ink:'#f2f1f6',line:'#34343c',muted:'#a3a1ad'}}
 const setSurface=n=>{const s=surfaces[n];for(const k in s)root.style.setProperty('--fx-'+k,s[k]);$('surface').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===n))}
 for(const n of Object.keys(surfaces))$('surface').append(el('button',{type:'button',class:'chip','data-v':n,'aria-pressed':'false',text:n,onclick:()=>setSurface(n)}))

 // The real reduce-motion switch component, used for the page itself.
 $('motionSlot').innerHTML=motionToggle.html

 // Cards.
 const grid=$('grid'),cards=[]
 const sizeOf=async text=>{
  const raw=new Blob([text]).size
  try{const gz=await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).blob();return {raw,gz:gz.size}}catch{return {raw}}
 }
 const kb=n=>(n/1024).toFixed(1)+' KB'
 const totals=[]
 const pending=new Map()
 function mountCard(card){
  const e=pending.get(card)
  if(!e)return
  pending.delete(card)
  const js=essentialParts(e).js
  if(js)try{new Function(js)()}catch(err){console.error(e.slug,err)}
 }
 const observe=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const card=entry.target
   if(entry.isIntersecting)mountCard(card)
   card.classList.toggle('demo-away',!entry.isIntersecting)
  }
 },{rootMargin:'180px'})
 style.textContent+=' .demo-away .stage *:not(.fx-prog){animation-play-state:paused!important}'
 for(const type of ['focusin','pointerdown','click','change','input','keydown'])grid.addEventListener(type,event=>mountCard(event.target.closest('article.card')),true)

 for(const e of essentials){
  if(e.slug==='motion-toggle')continue
  let source
  const getSource=()=>source??=essentialSource(e)
  const copy=el('button',{type:'button',class:'act primary',text:'Copy code'})
  copy.addEventListener('click',()=>{
   const ok=()=>{window.lissomeCue?.('Success');copy.classList.add('is-done');copy.textContent='Copied';setTimeout(()=>{copy.classList.remove('is-done');copy.textContent='Copy code'},1600)}
   if(navigator.clipboard)navigator.clipboard.writeText(getSource()).then(ok,()=>{copy.textContent='Copy failed'})
  })
  const download=el('button',{type:'button',class:'act',text:'Download',onclick:()=>{const a=el('a',{href:URL.createObjectURL(new Blob([getSource()],{type:'text/html'})),download:e.slug+'.html'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}})
  const size=el('span',{class:'size',text:'View code for size'})
  const stage=el('div',{class:'stage'});stage.innerHTML=e.demo||e.html
  if(e.demo&&e.demo.includes('fx-demo-scroll'))stage.dataset.wide=''
  const card=el('article',{class:'card',id:e.slug,'data-group':e.group,'data-text':(e.name+' '+e.summary+' '+e.group).toLowerCase(),'aria-labelledby':e.slug+'-h'},[
   el('header',{},[el('h2',{id:e.slug+'-h'},[el('a',{href:'#'+e.slug,text:e.name})]),el('span',{class:'tag',text:e.group})]),
   stage,
   el('p',{class:'about',text:e.summary}),
   ...(e.api?[el('p',{class:'api'},[el('code',{text:e.api})])]:[]),
   el('footer',{},[size,download,copy]),
   el('details',{class:'code'},[el('summary',{text:'View code'}),el('pre',{},[el('code',{text:''})])])
  ])
  grid.append(card);cards.push(card)
  pending.set(card,e);observe.observe(card)
  // Prepare dynamic controls, colour contrast, keyboard shortcuts and external APIs before first use.
  if(/\.fx[A-Z]/.test(e.api||"")||["view-transition","command-search","page-morph","file-drop","rating-burst","step-form","otp-code","mobile-drawer","story-shift","follow-morph","pin-toggle","watch-toggle"].includes(e.slug))mountCard(card)
  card.querySelector('details.code').addEventListener('toggle',function(){
   if(!this.open||this.dataset.loaded)return
   this.dataset.loaded='1';this.querySelector('code').textContent=getSource()
   sizeOf(source).then(s=>{size.textContent=s.gz?kb(s.gz)+' gzipped':kb(s.raw)})
  })
 }

 pending.set(grid,motionToggle);mountCard(grid)
 // Filters.
 let group='All'
 const apply=()=>{
  const q=$('q').value.trim().toLowerCase();let n=0
  for(const c of cards){const on=(group==='All'||c.dataset.group===group)&&(!q||c.dataset.text.includes(q));c.hidden=!on;n+=on}
  $('count').textContent=n===cards.length?n+' components, plus the motion switch above':'Showing '+n+' of '+cards.length
 }
 for(const g of ['All',...essentialGroups])$('groups').append(el('button',{type:'button',class:'chip','aria-pressed':g==='All','data-v':g,text:g,onclick:ev=>{group=g;$('groups').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===ev.currentTarget));apply()}}))
 $('q').addEventListener('input',apply)

 function stats(){
  const avg=totals.reduce((a,b)=>a+b,0)/totals.length
  // Sizes arrive asynchronously; the page may have been replaced by then (embeds, tests).
  if(!$('stats'))return
  $('stats').replaceChildren(...[[essentials.length,'working components'],[essentialGroups.length,'groups'],['0','dependencies'],['On demand','code previews'],['Built in','reduced motion']].map(([b,t])=>el('li',{},[el('b',{text:String(b)}),document.createTextNode(' '+t)])))
 }
 stats()
 setFeel('default');setAccent('#6d4aff');setSurface('Light');apply()
 if(location.hash){const t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView()}
})()
