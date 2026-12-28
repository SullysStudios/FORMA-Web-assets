// Each installer is serialised with its own markup. Keep callbacks free of outer bindings.
;(()=>{
 const groups=['Buttons & micro-interactions','Data & stats','Navigation','Content blocks','Page sections','Forms & app states','Commerce & media']
 for(const g of groups)if(!essentialGroups.includes(g))essentialGroups.push(g)
 const button=(label,attrs='')=>'<button type="button" '+attrs+'>'+label+'</button>'
 const buttons=(...names)=>names.map(n=>button(n)).join('')
 const section=(title,copy)=>'<h3>'+title+'</h3><p>'+copy+'</p>'
 function install(root,run){
  if(root.dataset.ready)return
  root.dataset.ready='true'
  const one=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  function say(message,target=one('output')){
   one('output').textContent=message
   target.classList.remove('fx-land')
   void target.offsetWidth
   target.classList.add('fx-land')
   root.dispatchEvent(new CustomEvent('fx-change',{bubbles:true,detail:message}))
  }
  run({root,one,all,say,b:all('button')})
 }
 function add(group,slug,name,summary,body,run,extra=''){
  const scope='fx-'+slug,S='.'+scope
  const family=[
   '&{justify-content:center;border:none;box-shadow:none;background:transparent;padding:.4rem}& button{border-radius:99px;box-shadow:0 3px 0 color-mix(in srgb,var(--fx-ink,#17171c) 25%,transparent)}& button:active{transform:translateY(3px);box-shadow:none}& output{text-align:center}',
   '&{font-variant-numeric:tabular-nums;background:var(--fx-paper,#fff);border-top:3px solid var(--fx-accent,#7452ef)}& input[type=range]{width:100%}& strong{font-weight:630}',
   '&{border-radius:14px;gap:.5rem}& button{font-size:.93em;padding-inline:.62em}',
   '&{padding:.65rem;background:transparent;box-shadow:none;border:none}& summary{border-radius:5px;border-width:0 0 1px}',
   '&{padding:1.25rem;border-radius:0;background:var(--fx-paper,#fff);border:0;border-left:4px solid var(--fx-accent,#7452ef)}& h3{font-size:1.7em}& form button{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}',
   '&{border-radius:16px;gap:.6rem}& input,& textarea{width:100%}& ul{list-style:none;margin:0;padding:0;display:grid;gap:.4rem}& li{display:flex;gap:.5rem;align-items:center;justify-content:space-between}',
   '&{border-radius:16px;gap:.6rem}& [role=group]{display:flex;gap:.5rem;flex-wrap:wrap;width:100%}& [aria-pressed=true],& [aria-checked=true]{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}'
  ][group]
  const quiet=['partner-wall','story-shift','bottom-dock','period-switch','order-steps','locale-change','session-prices','impact-band','leader-sort','bar-race','sales-funnel','quote-wheel','review-stack','project-history','feature-tiles','read-rest','release-notes','feature-tour','voices-band','questions-band'].includes(slug)
  const css=`${S}{box-sizing:border-box;width:100%;min-width:0;overflow-wrap:anywhere;display:flex;flex-wrap:wrap;align-items:center;gap:.7rem;padding:1rem;border:1px solid ${LINE};border-radius:18px;color:${INK};background:linear-gradient(130deg,color-mix(in srgb,${A} 8%,${PAPER}),${PAPER});font:inherit;line-height:1.45;box-shadow:0 12px 24px #1411200d}
${S} *{box-sizing:border-box;max-width:100%;min-width:0}
${S} :is(h3,p,output,figure,details,progress,article,form,table,svg){width:100%;margin:0}
${S} h3{font-size:1.45em;letter-spacing:-.035em;line-height:1.15}
${S} :is(input,textarea,button,select,a,summary){font:inherit;color:inherit;min-height:44px;padding:.55em .8em;border:1px solid currentColor;border-radius:12px;background:${PAPER}}
${S} :is(button,summary,a){cursor:pointer;font-weight:600;transition:transform ${D} ${SP}}
${S} :is(button:active,[aria-pressed=true],[aria-current],summary:hover){background:${INK};color:${PAPER}}
${S} :focus-visible{outline:3px solid ${INK};outline-offset:3px}
${S} :is(input,progress){accent-color:${A}}
${S} output{font-size:.92em;font-variant-numeric:tabular-nums}
${S} dialog{background:${PAPER};color:${INK};max-width:min(90vw,32rem);border:1px solid;border-radius:20px;padding:1.5rem}
${S} dialog::backdrop{background:#100e20bd}
${S} [hidden]{display:none!important}
${S} .fx-land{animation:fx-land ${D} ${SP}}
@keyframes fx-land{0%{transform:translateY(5px) scale(.91);opacity:.55}75%{transform:translateY(-2px) scale(1.025)}}
${S} output:empty{position:absolute}
${(family+extra).replaceAll('&',S)}
${quiet?S+' output{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}':''}`
  essentials.push({slug,name,group:groups[group],scope,summary,css,api:'Listen for fx-change on the component.',
   html:'<div class="'+scope+'" data-fx="'+slug+'">'+body+'<output aria-live="polite"></output></div>',
   js:`document.querySelectorAll('[data-fx="${slug}"]').forEach(root=>(${install})(root,${run}))`})
 }
 add(0,'hold-confirm','Hold to confirm','Hold for a second and release, or activate twice. Escape cancels.',button('Hold to archive')+'<progress max="100" value="0" aria-label="Hold progress"></progress>',({b:[btn],say,one})=>{
  let frame,armed=false,done=false,contact=null,ignore=false
  const meter=one('progress')
  function clear(){
   cancelAnimationFrame(frame);contact=null;meter.value=0;delete btn.dataset.holding
  }
  function cancel(){
   if(contact===null&&!armed)return
   ignore=contact!==null;armed=false;clear();say('Cancelled')
  }
  function finish(){clear();done=true;armed=false;btn.textContent='Restore';say('Archived',btn)}
  btn.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   ignore=false
   if(done)return
   btn.setPointerCapture(e.pointerId);contact=e.pointerId
   const start=performance.now()
   function tick(){
    meter.value=(performance.now()-start)/10
    if(meter.value>=100){btn.dataset.holding='ready';say('Release to archive')}
    else frame=requestAnimationFrame(tick)
   }
   tick()
  }
  btn.onpointermove=e=>{
   if(contact!==e.pointerId)return
   const r=btn.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cancel()
  }
  btn.onpointerup=e=>{
   if(e.pointerId!==contact)return
   const r=btn.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){cancel();return}
   if(btn.dataset.holding){ignore=true;finish()}
   else if(meter.value>25)cancel()
   else clear()
  }
  btn.onpointercancel=btn.onlostpointercapture=e=>{if(contact===e.pointerId)cancel()}
  btn.onblur=cancel
  btn.onclick=e=>{
   if(ignore&&e.detail){ignore=false;return}
   if(done){done=false;btn.textContent='Hold to archive';say('Restored')}
   else if(armed)finish()
   else{armed=true;say('Activate again to archive')}
  }
  btn.onkeydown=e=>{if(e.key==='Escape')cancel()}
 },'& progress{width:100%;height:.7rem}& button{touch-action:none;user-select:none;width:100%}& button[data-holding]{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}')
 add(0,'basket-morph','Basket counter','Switch from a purchase button to quantity controls.',buttons('Add to bag','Remove one'),({b,say})=>{
  let n=0;b[1].hidden=true
  b.forEach((el,i)=>el.onclick=()=>{n+=i?-1:1;b[0].textContent=n?'＋ Add another':'Add to bag';b[1].hidden=!n;if(!n)b[0].focus();say(n+' in bag',b[0])})
 })
 add(0,'split-export','Split download','Pick a format then save a local file.',button('Download')+'<select aria-label="Format"><option>CSV</option><option>JSON</option></select>',({one,b,say})=>{
  b[0].onclick=()=>{const f=one('select').value,a=document.createElement('a');a.download='items.'+f.toLowerCase();a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(f==='CSV'?'item,total\nTickets,2':'{"Tickets":2}');a.click();say(f+' prepared')}
 })
 add(0,'echo-tap','Ripple counter','A pulse expands from the contact point and settles.',button('Count tap')+'<span aria-hidden="true"></span>',({one,b,say})=>{
  let n=0;b[0].onclick=e=>{const ring=one('span');ring.style.left=(e.detail?e.offsetX:b[0].offsetWidth/2)+'px';ring.style.top=(e.detail?e.offsetY:b[0].offsetHeight/2)+'px';say(++n+' taps',ring)}
  b[0].append(one('span'))
 },'& button{position:relative;overflow:hidden}& span{position:absolute;pointer-events:none;opacity:0;border:2px solid;border-radius:50%;width:16px;height:16px}& span.fx-land{animation-name:fx-wave}@keyframes fx-wave{from{opacity:1;transform:scale(.3)}70%{opacity:.3;transform:scale(9)}to{opacity:0;transform:scale(7)}}')
 function choice(slug,name,labels,values){
  add(0,slug,name,values.join(' · '),labels.map((l,i)=>button(l,'aria-pressed="false" data-value="'+values[i]+'"')).join(''),({b,say,root})=>{
   for(const el of b){
    el.onclick=()=>{b.forEach(x=>x.setAttribute('aria-pressed',x===el));say(el.dataset.value,el)}
    if(root.dataset.fx==='magnet-cluster'){
     el.onpointermove=e=>{if(!calm()){const r=el.getBoundingClientRect();el.style.transform='translate('+((e.clientX-r.left-r.width/2)*.2)+'px,'+((e.clientY-r.top-r.height/2)*.2)+'px)'}}
     el.onpointerleave=()=>el.style.transform=''
    }
   }
  })
 }
 choice('magnet-cluster','Magnetic dispatch',['Bike','Van','Post'],['Today · £8','Tomorrow · £4','Friday · Free'])
 add(0,'copy-diff','Copy with changes','Compare your draft against the last successful copy.','<textarea aria-label="Draft">Hello</textarea>'+button('Copy'),({one,b,say})=>{
  let last='';const field=one('textarea')
  field.oninput=()=>say(field.value===last?'Unchanged':(field.value.length-last.length)+' characters vs last copy')
  b[0].onclick=async()=>{const text=field.value;try{await navigator.clipboard.writeText(text);last=text;say('Copied')}catch{field.select();say('Selected. Copy with your device controls.')}}
 })
 function toggle(slug,name,a,z,tip){
  const paths={
   'follow-morph':'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21q0-6 8-6t8 6M21 6v6m-3-3h6',
   'pin-toggle':'M8 3h9m-8 0v7l-4 5h15l-4-5V3m-4 12v7',
   'watch-toggle':'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0'
  }
  const icon='<svg aria-hidden="true" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="'+paths[slug]+'"/></svg>'
  add(0,slug,name,tip,button(icon+'<span>'+a+'</span>','aria-pressed="false" data-off="'+a+'" data-on="'+z+'"'),({root,b:[el],one,say})=>{
   function render(on){
    el.setAttribute('aria-pressed',on)
   }
   el.onclick=async()=>{
    if(el.hasAttribute('aria-busy'))return
    const old=el.getAttribute('aria-pressed')==='true'
    render(!old)
    try{
     if(root.fxSave){
      el.setAttribute('aria-busy','true')
      el.setAttribute('aria-disabled','true')
      one('output').textContent='Saving…'
      const result=await root.fxSave(!old)
      if(result===false||result?.ok===false)throw Error()
     }
     say(old?el.dataset.off+' · off':el.dataset.on,el)
    }catch{
     render(old);say('Could not save. Previous choice restored. Try again.')
    }finally{
     el.removeAttribute('aria-busy');el.removeAttribute('aria-disabled')
    }
   }
  },'& button{display:inline-flex;align-items:center;gap:.65rem;padding-inline:1.25rem}& button svg{width:1.35rem;transition:transform var(--fx-dur,320ms) var(--fx-spring,ease)}& button[aria-busy]{cursor:progress}& output{text-align:center}& button[aria-pressed=true] svg{transform:'+({'follow-morph':'scale(1.18)','pin-toggle':'rotate(36deg)','watch-toggle':'rotate(-22deg)'})[slug]+'}& button[aria-pressed=true]:after{content:"";width:.55em;height:.3em;border-left:2px solid;border-bottom:2px solid;transform:rotate(-45deg)}')
  essentials.at(-1).api='Assign root.fxSave = async enabled => { … }. Reject to restore the last choice. fx-change reports the outcome.'
 }
 toggle('follow-morph','Follow morph','Follow','Following','Keep focus while a subscription saves. A rejected change rolls back.')
 add(0,'rating-burst','Rate this visit','Select a score with the arrow keys or tap a star.',
  '<div role="radiogroup" aria-label="Visit rating">'+[1,2,3,4,5].map(n=>button('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.4 7 1-5 5 1.2 7-6.2-3.5-6.2 3.5 1.2-7-5-5 7-1z"/></svg>','role="radio" aria-checked="false" aria-label="'+n+' of 5" tabindex="'+(n===1?0:-1)+'"')).join('')+'</div>',({b,say,root})=>{
   b.forEach((el,i)=>{
    el.onclick=()=>{
     el.focus({preventScroll:true})
     b.forEach((x,j)=>{x.tabIndex=i===j?0:-1;x.setAttribute('aria-checked',i===j);x.toggleAttribute('data-lit',j<=i)})
     say((i+1)+' of 5 · '+['Poor','Fair','Good','Great','Excellent'][i],el)
     for(const dot of root.querySelectorAll('button i')){dot.getAnimations().forEach(animation=>animation.cancel());dot.remove()}
     if(calm()||!el.animate)return
     const duration=parseFloat(getComputedStyle(el).animationDuration)*1000||320
     for(let j=0;j<8;j++){
      const dot=document.createElement('i'),angle=j*Math.PI/4
      el.append(dot)
      const a=dot.animate([{transform:'scale(.6)'},{transform:'translate('+32*Math.cos(angle)+'px,'+32*Math.sin(angle)+'px)',opacity:0}],{duration,easing:'ease-out'})
      a.onfinish=a.oncancel=()=>dot.remove()
     }
    }
    el.onkeydown=e=>{
     const delta={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
     if(!delta)return
     e.preventDefault();const next=b[(i+delta+b.length)%b.length];next.focus();next.click()
    }
   })
  },'& [role=radiogroup]{display:flex;width:100%;justify-content:center}& button[role=radio]{position:relative;border:0;box-shadow:none;padding:.35em;width:20%;max-width:3rem;background:transparent;color:inherit}& svg{stroke:currentColor;fill:none}& [data-lit] svg{fill:currentColor}& [aria-checked=true]{border-bottom:3px solid currentColor!important}& i{position:absolute;pointer-events:none;top:50%;left:50%;width:5px;height:5px;border-radius:50%;background:var(--fx-accent,#7452ef)}')

 add(0,'remove-undo','Delete with undo','Remove a row and recover it without a timer.','<p>Draft proposal</p>'+button('Delete'),({b,one,say})=>{
  b[0].onclick=()=>{const p=one('p');p.hidden=!p.hidden;b[0].textContent=p.hidden?'Undo':'Delete';say(p.hidden?'Draft removed':'Draft recovered',b[0])}
 })
 toggle('pin-toggle','Pin to top','Pin item','Pinned','A reversible priority flag.')
 toggle('watch-toggle','Stock alerts','Notify me','Alerts on','Subscribe to restock events.')
 choice('size-fit','Size advice',['S','M','L'],['Chest 86–91 cm','Chest 92–99 cm','Chest 100–107 cm'])
 choice('delivery-window','Delivery slots',['Morning','Afternoon','Evening'],['08:00–11:00','12:00–16:00','18:00–20:00'])
 add(0,'tip-picker','Tip calculator','See the total before committing to a tip.','<input aria-label="Bill in pounds" type="number" min="0" value="30">'+buttons('0%','10%','15%'),({one,b,say})=>{
  let rate=0;const update=()=>say('Total £'+(Math.max(0,+one('input').value)*(1+rate/100)).toFixed(2))
  b.forEach(el=>el.onclick=()=>{rate=parseFloat(el.textContent);update()});one('input').oninput=update
 })
 add(0,'step-quantity','Limited quantity','Enforce a stock ceiling with visible feedback.',buttons('− Remove','＋ Add'),({b,say})=>{
  let n=1;b.forEach((el,i)=>el.onclick=()=>{n=Math.max(0,Math.min(5,n+(i?1:-1)));say(n===5?'All 5 reserved':n+' reserved')})
 })
 add(1,'live-ticker','Live ticket count','Play a sample feed or push a real count through fxUpdate.',section('124 tickets','Doors open at 19:00')+button('Start feed'),({one,b,root,say})=>{
  let n=124,t
  root.fxUpdate=value=>{n=value;one('h3').textContent=n+' tickets'}
  b[0].onclick=()=>{if(t){clearInterval(t);t=null}else t=setInterval(()=>root.isConnected?root.fxUpdate(n+1):clearInterval(t),2000)
   b[0].textContent=t?'Pause':'Start feed';say(t?'Live':'Paused at '+n)}
 })
 for(const [slug,name,arc] of [['goal-gauge','Capacity gauge',50],['donut-fill','Budget ring',100]]){
  add(1,slug,name,'Adjust the allocation and see what remains.',
   '<svg viewBox="0 0 110 '+(arc===50?60:110)+'" aria-hidden="true"><g fill="none" stroke-width="10" transform="rotate('+(arc===50?180:-90)+' 55 55)"><circle cx="55" cy="55" r="47" stroke="currentColor" opacity=".15"/><circle cx="55" cy="55" r="47" stroke="var(--fx-accent,#744aff)" pathLength="100" stroke-linecap="round"/></g></svg><input type="range" value="64" data-arc="'+arc+'" aria-label="'+name+' percentage">',({one,say})=>{
    const field=one('input')
    field.oninput=()=>{one('circle:last-child').style.strokeDasharray=field.value*field.dataset.arc/100+' 100';say(field.value+'% used · '+(100-field.value)+'% free')}
    field.oninput()
   },'& svg{max-width:10rem;margin:auto}& circle{transition:stroke-dasharray var(--fx-dur,320ms)}')
 }
 for(const [slug,name,labels] of [['bar-race','Regional race',['North','West','East']],['leader-sort','League standings',['Orbit','Mica','Flock']],['sales-funnel','Conversion funnel',['Visits','Trials','Paid']]]){
  add(1,slug,name,'Compare two periods with exact totals and relative bars.','<b></b>'+labels.map((l,i)=>'<article data-title="'+l+'" data-values="'+(slug==='sales-funnel'?['100,100','68,81','22,41']:['95,44','74,82','49,96'])[i]+'"><strong></strong><div></div></article>').join('')+button('Compare periods'),({all,b,root,say,one})=>{
   let index=1
   b[0].onclick=()=>{
    index=1-index
    const rows=all('article'),old=rows.map(r=>r.getBoundingClientRect().top)
    for(const row of rows){
     const v=row.dataset.values.split(',')[index]
     row.querySelector('strong').textContent=row.dataset.title+' · '+v+(root.dataset.fx==='sales-funnel'?'%':'')
     row.querySelector('div').style.transform='scaleX('+v/100+')'
     row.dataset.score=v
    }
    rows.slice().sort((x,y)=>y.dataset.score-x.dataset.score).forEach(r=>root.insertBefore(r,b[0]))
    if(!calm())rows.forEach((r,i)=>r.animate([{transform:'translateY('+(old[i]-r.getBoundingClientRect().top)+'px)'},{transform:'none'}],350))
    one('b').textContent=(index?'June':'May')+' / '+({'leader-sort':'Standings','sales-funnel':'Conversion','bar-race':'Regions'})[root.dataset.fx]
    b[0].textContent=index?'View May':'View June'
    say((index?'June':'May')+' · '+all('strong').map(s=>s.textContent).join(', '))
   };b[0].click()
  },slug==='leader-sort'?'&{counter-reset:rank}& article{counter-increment:rank;display:flex;align-items:center;gap:.6em;padding:.4em;border-bottom:1px solid}& article:before{content:counter(rank,decimal-leading-zero);font:600 1rem monospace}& article:first-of-type{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff);border-radius:8px}':slug==='sales-funnel'?'& article{text-align:center}& article div{height:1.3rem;background:var(--fx-accent,#7452ef);clip-path:polygon(0 0,100% 0,85% 100%,15% 100%);transition:transform var(--fx-dur,320ms)}':'& article div{height:.65rem;background:var(--fx-accent,#7452ef);border-radius:9px;transform-origin:left;transition:transform var(--fx-dur,320ms) var(--fx-spring,ease)}')
 }
 add(1,'week-heat','Week heatmap','Compare any two days. Each cell shows its exact count.',
  '<h3>Weekly visits</h3><div>'+[3,8,2,5,9,7,1].map((v,i)=>button(['Mo','Tu','We','Th','Fr','Sa','Su'][i]+'<strong>'+v+'</strong>','data-day="'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+'" aria-pressed="false" style="--heat:'+v*2+'px"')).join('')+'</div><p></p>',({one,b,say})=>{
   const count=el=>Number(el.querySelector('strong').textContent)
   const peak=b.reduce((x,y)=>count(x)>count(y)?x:y)
   one('p').textContent=b.reduce((sum,x)=>sum+count(x),0)+' total · Peak '+peak.dataset.day+' ('+count(peak)+')'
   let chosen=[]
   for(const el of b){
    el.setAttribute('aria-label',el.dataset.day+', '+count(el)+' visits')
    el.onclick=()=>{
     chosen=chosen.includes(el)?chosen.filter(x=>x!==el):[...chosen,el].slice(-2)
     b.forEach(x=>x.setAttribute('aria-pressed',chosen.includes(x)))
     const [a,z]=chosen
     say(z?z.dataset.day+' vs '+a.dataset.day+': '+(count(z)-count(a)>0?'+':'')+(count(z)-count(a))+' visits':a?a.dataset.day+' selected. Choose another day.':'Selection cleared')
    }
   }
  },'& div{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;width:100%}& div button{font-size:.8em;padding:6px 0 24px;border-radius:7px;box-shadow:inset 0 calc(-1 * var(--heat)) var(--fx-accent,#7452ef)}& strong{display:block;font-size:1.2em}')
 add(1,'trail-pins','Route pins','Explore the riverside walk by stop, including access and elapsed time.',
  '<figure aria-label="Riverside route diagram"><svg aria-hidden="true" viewBox="0 0 300 170"><path d="M-20 140Q90 160 140 85T320 25" stroke="#589cc6" stroke-width="34" fill="none" opacity=".42"/><path d="M32 113L92 104L150 60L201 76L263 52" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/></svg>'+['Pier','Mill','Lock'].map((n,i)=>button(n,'aria-pressed="false" data-min="'+[0,12,27][i]+'" data-note="'+['Start at the ferry gate. Level boarding ramp.','Cross the footbridge. Step free via the towpath.','Finish at the lock café. Accessible toilets.'][i]+'"')).join('')+'</figure><article></article>',({one,b,say})=>{
   b.forEach(el=>el.onclick=()=>{
    b.forEach(x=>x.setAttribute('aria-pressed',x===el))
    one('article').textContent=el.dataset.note
    say(el.textContent+' · '+el.dataset.min+' minutes from start',el)
   });b[0].click()
  },'& figure{position:relative;background:repeating-linear-gradient(45deg,transparent 0 16px,#80808018 16px 17px);border-radius:12px}& figure button{position:absolute;font-size:.86em;padding:.4em;min-width:44px;border-radius:50% 50% 50% 6px}& button:first-of-type{left:2%;bottom:5%}& button:nth-of-type(2){left:40%;top:15%}& button:last-of-type{right:2%;top:4%}& [aria-pressed=true]{transform:translateY(-4px)}')

 add(1,'kpi-delta','Revenue change','Switch between gross and net against last month.',section('£1,240','Gross · up 24%')+button('Show net'),({one,b,say})=>{
  let net=false;b[0].onclick=()=>{net=!net;one('h3').textContent=net?'£840':'£1,240';one('p').textContent=net?'Net · down 16%':'Gross · up 24%';b[0].textContent=net?'Show gross':'Show net';say('Previous month £1,000',one('h3'))}
 })
 add(1,'spark-compare','Trend comparison','Inspect weekly readings against a dashed baseline.','<svg aria-hidden="true" viewBox="0 0 120 50"><path d="M5 35L40 17L75 24L110 8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 26L40 28L75 14L110 18" fill="none" stroke="currentColor" stroke-dasharray="4"/><circle r="4" fill="var(--fx-accent,#7452ef)"/></svg><input type="range" min="1" max="4" value="1" aria-label="Week">',({one,say})=>{
  const f=one('input');f.oninput=()=>{const i=f.value-1,y=[35,17,24,8][i];one('circle').style.transform='translate('+(5+i*35)+'px,'+y+'px)';say('Week '+f.value+' · '+(50-y)+' vs '+[24,22,36,32][i])};f.oninput()
 },'& circle{transition:transform var(--fx-dur,320ms)}')
 add(1,'milestone-track','Milestones','Toggle each task to recalculate completion.','<progress max="3" value="0" aria-label="Project completion"></progress>'+buttons('Brief','Build','Review'),({b,one,say})=>{
  b.forEach(el=>{el.setAttribute('aria-pressed','false');el.onclick=()=>{el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');const n=b.filter(x=>x.getAttribute('aria-pressed')==='true').length;one('progress').value=n;say(n===3?'Ready to ship':n+' of 3 complete')}})
 })
 add(1,'target-clock','Deadline clock','Enter a local deadline. Pause the display without losing time.','<input type="datetime-local" aria-label="Target time"><h3>Set a target</h3>'+button('Start'),({one,b,say,root})=>{
  let timer;const f=one('input')
  function stop(){clearInterval(timer);timer=null;b[0].textContent='Start'}
  b[0].onclick=()=>{
   if(timer){stop();say('Paused');return}
   if(!f.value||new Date(f.value)<=new Date())return say('Choose a future time')
   timer=setInterval(()=>{const s=Math.ceil((new Date(f.value)-Date.now())/1000);if(!root.isConnected||!(s>0)){stop();say('Finished');one('h3').textContent='0 s'}else one('h3').textContent=Math.floor(s/60)+' min '+s%60+' s'},500)
   b[0].textContent='Pause';say('Counting down')
  }
 })
 const art='<svg viewBox="0 0 320 190" aria-hidden="true"><rect width="320" height="190" fill="#252343"/><circle cx="204" cy="78" r="52" fill="#ffbb77"/><path d="M0 140L100 50L250 190H0" fill="#9889ee"/><path d="M0 190L250 80L320 150V190" fill="#4c4283"/></svg>'
 for(const [slug,name,inside] of [
  ['command-search','Command palette','<input type="search" aria-label="Filter actions">'+buttons('Print','Back to top','Select text')],
  ['zoom-print','Print lightbox',art+'<p>Evening over the pass · Screen print</p>']
 ]){
  add(slug==='zoom-print'?3:2,slug,name,slug==='command-search'?'Ctrl or ⌘ K opens search. Escape returns focus.':'Open, explore and return with Escape.',
   button(slug==='zoom-print'?art+' Enlarge sunset':name)+'<dialog aria-label="'+name+'">'+inside+button('Close')+'</dialog>',({root,one,b,say})=>{
    const d=one('dialog'),f=one('input')
    let prior
    b[0].onclick=()=>{
     prior=document.activeElement;d.showModal();say('Opened',d)
     if(f){f.value='';f.oninput();f.focus()}
     if(root.dataset.fx==='zoom-print'&&!calm()){
      const a=b[0].getBoundingClientRect(),z=d.getBoundingClientRect()
      d.animate([{transform:'translate('+(a.left-z.left)+'px,'+(a.top-z.top)+'px) scale('+a.width/z.width+')'},{transform:'none'}],300)
     }
    }
    if(f){
     f.oninput=()=>{let count=0;for(const el of b.slice(1,-1)){el.hidden=!el.textContent.toLowerCase().includes(f.value.toLowerCase());if(!el.hidden)count++}f.placeholder=count?'Filter actions':'No results';d.querySelector('small').textContent=count+' results'}
     const info=document.createElement('small');info.setAttribute('role','status');f.after(info)
     document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&root.getClientRects().length&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!d.open)b[0].click()}})
    }
    d.onclose=()=>prior?.focus()
    b.slice(1).forEach(el=>el.onclick=()=>{
     d.close();say(el.textContent)
     if(f&&el===b[1])window.print()
     if(f&&el===b[2])window.scrollTo(0,0)
     if(f&&el===b[3])getSelection().selectAllChildren(root)
    })
   },'& dialog button{margin:.3rem}')
 }
 const destinations=(items)=>items.map(([name,url,desc])=>'<a href="'+url+'"><strong>'+name+'</strong><small>'+desc+'</small></a>').join('')
 const directory=destinations([['Components','./essentials.html','Accessible interface patterns'],['Motion library','./library.html','Find and customise a scene'],['Brand sites','./brands.html','Explore complete sites']])
 add(2,'mobile-drawer','Menu drawer','Open a navigation sheet. Escape or Close returns to the trigger.',
  button('☰ Menu','aria-haspopup="dialog" aria-expanded="false"')+'<dialog aria-label="Site navigation">'+button('Close')+'<nav aria-label="Site links">'+directory+'</nav></dialog>',({b,one,say})=>{
   const dialog=one('dialog')
   b[0].onclick=()=>{dialog.showModal();b[0].setAttribute('aria-expanded','true');say('Navigation opened',one('nav'))}
   b[1].onclick=()=>dialog.close()
   dialog.onclose=()=>{b[0].setAttribute('aria-expanded','false');if(document.activeElement===document.body||dialog.contains(document.activeElement))b[0].focus();say('Navigation closed')}
  },'& dialog{margin:0;height:100dvh;max-height:none;width:min(85vw,21rem);border-radius:0 20px 20px 0}& dialog[open]{animation:fx-slide-in var(--fx-dur,320ms) var(--fx-ease,ease)}@keyframes fx-slide-in{from{transform:translateX(-100%)}}& nav{margin-top:1.5rem;display:grid;gap:.6rem}& a{text-decoration:none}& small{display:block;font-weight:400}')
 add(2,'intent-menu','Product mega menu','Preview on hover or open with Enter. Escape returns to the summary.',
  '<details><summary>Explore Lissome</summary><nav aria-label="Product links">'+directory+destinations([['Page builder','./builder.html','Arrange and export sections'],['Composer','./composer.html','Edit a layered scene']])+'</nav></details>',({one,say})=>{
   const d=one('details'),summary=one('summary')
   let timer,preview=false
   function close(){clearTimeout(timer);preview=false;d.open=false}
   d.onpointerenter=e=>{
    if(e.pointerType==='mouse'&&!d.open&&!calm())timer=setTimeout(()=>{preview=true;d.open=true},320)
   }
   d.onpointerleave=()=>{clearTimeout(timer);if(preview&&!d.contains(document.activeElement))close()}
   summary.onclick=e=>{clearTimeout(timer);if(preview){e.preventDefault();preview=false}}
   d.onfocusout=e=>{if(!d.contains(e.relatedTarget))close()}
   d.ontoggle=()=>say(d.open?'Explore links expanded':'Links closed',summary)
   d.onkeydown=e=>{if(e.key==='Escape'){close();summary.focus()}}
  },'& nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(10rem,100%),1fr));gap:.5rem;padding-block:.8rem}& nav a{display:block;text-decoration:none}& nav a:hover{text-decoration:underline}& small{display:block;font-weight:400}')
 add(2,'page-morph','Result pages','Filter a collection and move through matching results without losing your place.',
  '<input type="search" aria-label="Filter trees" placeholder="Find a tree"><ul>'+['Cedar','Pine','Elm','Ash','Oak','Beech','Maple','Birch','Willow','Lime','Yew'].map(t=>'<li>'+t+'</li>').join('')+'</ul><nav aria-label="Results">'+button('‹','aria-label="Previous results"')+button('›','aria-label="Next results"')+'</nav>',({all,one,b,say})=>{
   const rows=all('li'),input=one('input'),size=3
   let current=0
   const pages=Array.from({length:Math.ceil(rows.length/size)},(_,i)=>{
    const el=document.createElement('button');el.type='button';el.textContent=i+1
    el.setAttribute('aria-label','Page '+(i+1));el.onclick=()=>show(i);b[1].before(el);return el
   })
   function show(n){
    const hits=rows.filter(x=>x.textContent.toLowerCase().includes(input.value.trim().toLowerCase()))
    const total=Math.ceil(hits.length/size)
    current=Math.max(0,Math.min(n,total-1))
    const visible=hits.slice(current*size,current*size+size)
    rows.forEach(x=>x.hidden=!visible.includes(x))
    pages.forEach((x,i)=>{x.hidden=i>=total;if(i===current&&total)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')})
    b[0].setAttribute('aria-disabled',current===0);b[1].setAttribute('aria-disabled',current>=total-1)
    one('nav').hidden=total<2
    say(total?'Page '+(current+1)+' of '+total+' · '+hits.length+' results':'No matches. Clear the search to start again.',one('ul'))
   }
   input.oninput=()=>show(0)
   b.forEach((x,i)=>x.onclick=()=>{if(x.getAttribute('aria-disabled')==='false')show(current+(i?1:-1))})
   show(0)
  },'& input,& ul,& nav{width:100%;margin:0;padding-inline:.4rem}& li{list-style:none;padding:.4em;border-bottom:1px solid var(--fx-line,#ccc)}& nav{display:flex;gap:3px;flex-wrap:wrap}& nav button{padding:.3em;min-width:30px;flex:1}& [aria-disabled=true]{border-style:dashed}')

 add(2,'chapter-spy','Chapter spy','Scroll inside the reader or jump by chapter.',buttons('Brief','Trial','Result')+'<div tabindex="0" role="region" aria-label="Case study">'+['Brief · Cut the wait for late trains.','Trial · Test a smaller platform display.','Result · Six more services fit the board.'].map(t=>'<article>'+t+'</article>').join('')+'</div>',({one,b,say})=>{
  const box=one('div');b.forEach((el,i)=>el.onclick=()=>box.scrollTop=i*box.clientHeight)
  box.onscroll=()=>{const i=Math.round(box.scrollTop/box.clientHeight);b.forEach((el,j)=>j===i?el.setAttribute('aria-current','location'):el.removeAttribute('aria-current'));say(b[i].textContent)};box.onscroll()
 },'& div{height:8rem;overflow:auto;scroll-snap-type:y mandatory}& article{height:100%;scroll-snap-align:start;padding:1rem}')
 add(2,'path-collapse','Short breadcrumbs','Expand intermediate folders in place.','<nav aria-label="Folder path"><a href="./">Home</a> '+button('…','aria-label="Show folders" aria-expanded="false"')+' <span hidden><a href="./work/">Work</a> / <a href="./work/art/">Art</a></span> / Prints</nav>',({one,b,say})=>{
  b[0].onclick=()=>{const x=one('span');x.hidden=!x.hidden;b[0].setAttribute('aria-expanded',!x.hidden);say(x.hidden?'Collapsed':'Folders shown')}
 },'& nav{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}& a{display:inline-block}')
 function switcher(group,slug,name,items){
  add(group,slug,name,'Select a view. Arrow keys move between choices.',items.map(([label,copy])=>button(label,'data-copy="'+copy+'" aria-pressed="false"')).join('')+'<article></article>',({root,one,b,say})=>{
   const panel=one('article')
   b.forEach((el,i)=>{
    el.onclick=()=>{
     b.forEach(x=>x.setAttribute('aria-pressed',x===el));panel.textContent=el.dataset.copy
     if(root.dataset.fx==='locale-change')panel.lang=['en','fr','es'][i]
     say(panel.textContent,panel)
    }
    el.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();const next=b[(i+(e.key==='ArrowRight'?1:-1)+b.length)%b.length];next.focus();next.click()}}
   });b[0].click()
  },'& article{padding:1em;background:var(--fx-paper,#fff);border-radius:14px}& [aria-pressed=true]{transform:translateY(-3px)}'+(slug==='bottom-dock'?'& article{order:-1}& button{flex:1 0 auto;padding-inline:.36em;white-space:nowrap}&{gap:.35rem}':''))
 }
 switcher(2,'bottom-dock','Bottom dock',[['Inbox','Two new messages'],['Saved','Five saved articles'],['Profile','Member since May']])
 switcher(2,'period-switch','Reporting period',[['Day','18 visits'],['Week','135 visits'],['Month','612 visits']])
 switcher(2,'order-steps','Order steps',[['Bag','2 items · £48'],['Post','Next day · £4'],['Review','Total · £52']])
 add(2,'fold-rail','Folding sidebar','Collapse labels while preserving accessible names.',button('Collapse','aria-expanded="true"')+'<nav aria-label="Project tools">'+button('⌂ <span>Home</span>','aria-label="Home"')+button('☆ <span>Saved</span>','aria-label="Saved"')+'</nav>',({all,b,say})=>{
  b[0].onclick=()=>{const open=b[0].getAttribute('aria-expanded')!=='true';b[0].setAttribute('aria-expanded',open);b[0].textContent=open?'Collapse':'Expand';all('span').forEach(s=>s.hidden=!open);say(b[0].textContent)}
  b.slice(1).forEach(el=>el.onclick=()=>say(el.getAttribute('aria-label')))
 },'& nav{display:grid;gap:.4rem}')
 add(2,'expand-find','Expandable search','Find a city or clear an empty result.',button('Find city','aria-expanded="false"')+'<input hidden type="search" aria-label="City"><p>Leeds · York · Bristol</p>',({one,b,say})=>{
  const f=one('input'),p=one('p'),cities=p.textContent.split(' · ')
  b[0].onclick=()=>{f.hidden=!f.hidden;b[0].setAttribute('aria-expanded',!f.hidden);if(!f.hidden)f.focus();else{f.value='';b[0].focus()}f.oninput()}
  f.oninput=()=>{const a=cities.filter(c=>c.toLowerCase().includes(f.value.toLowerCase()));p.textContent=a.join(' · ');say(a.length+' matches')}
  f.onkeydown=e=>{if(e.key==='Escape')b[0].click()}
 })
 switcher(2,'locale-change','Language switcher',[['EN','Welcome back'],['FR','Bon retour'],['ES','Te damos la bienvenida']])
 add(3,'snap-journal','Snap journal','Swipe or use buttons to read each stop.','<div tabindex="0" role="region" aria-label="Journey">'+['Depart · 08:15','Summit · 12:40','Return · 16:00'].map(t=>'<article>'+t+'</article>').join('')+'</div><progress aria-label="Journey progress" max="3" value="1"></progress>'+buttons('Previous','Next'),({one,b,say})=>{
  const rail=one('div'),p=one('progress')
  rail.onscroll=()=>{p.value=1+Math.round(rail.scrollLeft/rail.clientWidth);say(p.value+' of '+p.max)}
  b.forEach((el,i)=>el.onclick=()=>rail.scrollLeft=((p.value-1+(i?1:-1)+p.max)%p.max)*rail.clientWidth)
 },'& div{display:flex;overflow:auto;scroll-snap-type:x mandatory;width:100%;scroll-behavior:smooth}& article{flex:0 0 100%;padding:2rem 1rem;scroll-snap-align:start;border-left:4px solid}')
 function disclosures(group,slug,name,rows){
  add(group,slug,name,'Open each entry independently. Expanded content stays in reading order.',rows.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join(''),({all,say})=>{
   for(const d of all('details'))d.ontoggle=()=>say(d.querySelector('summary').textContent+(d.open?' expanded':' collapsed'),d)
  },'& details p{padding:1rem;border-left:3px solid var(--fx-accent,#7452ef)}')
 }
 disclosures(3,'project-history','Project timeline',[['March · Research','Twelve interviews mapped the gaps.'],['May · Prototype','Tested the first paper guide.'],['July · Release','Delivered to six neighbourhoods.']])
 disclosures(3,'read-rest','Read more',[['A town built around water','The old canal runs beneath the market. Every winter the lock gates open for repairs, revealing the original brickwork.']])
 add(3,'note-pop','Footnote popover','Read a reference without leaving the paragraph.','<p>Times are measured at the gate. '+button('[1]','aria-label="Reference 1" aria-expanded="false"')+'</p><aside hidden>1. Field notes, Tuesday, 08:00–10:00.</aside>',({one,b,say,root})=>{
  const note=one('aside');b[0].onclick=()=>{note.hidden=!note.hidden;b[0].setAttribute('aria-expanded',!note.hidden);say(note.hidden?'Closed':note.textContent)}
  root.onkeydown=e=>{if(e.key==='Escape'&&!note.hidden)b[0].click()}
 },'& aside{box-shadow:0 8px 24px #0002;padding:1em;border-radius:12px;background:var(--fx-paper,#fff)}')
 function rotate(group,slug,name,items){
  add(group,slug,name,'Browse at your own pace with wraparound controls.',items.map((t,i)=>'<article '+(i?'hidden':'')+'>'+t+'</article>').join('')+buttons('Previous','Next'),({all,b,say})=>{
   const cards=all('article');let n=0
   b.forEach((el,i)=>el.onclick=()=>{cards[n].hidden=true;n=(n+(i?1:-1)+cards.length)%cards.length;cards[n].hidden=false;say((n+1)+' of '+cards.length+' · '+cards[n].textContent,cards[n])})
  },'& article{font:italic 1.35em/1.35 Georgia,serif;background:var(--fx-paper,#fff);padding:1rem;border-radius:14px;box-shadow:0 5px 0 #87849844,0 9px 0 #87849822}')
 }
 rotate(3,'quote-wheel','Rotating quotes',['“Draw the gaps first.” · Mara','“Start with one line.” · Teo','“Leave some air.” · Kit'])
 add(3,'faq-filter','Searchable answers','Match words in any order. Clear the filter without losing expanded answers.',
  '<input type="search" aria-label="Find answers" placeholder="Search help">'+button('Clear')+
  [['Shipping','Your parcel leaves within two working days.'],['Returns','Return unused items within 30 days.'],['Repairs','Replacement parts are included during the first year.'],['Collection','Collect your order at the studio on Fridays.'],['Gift orders','Add a message at checkout.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join(''),
  ({one,all,b,say})=>{
   const f=one('input')
   f.oninput=()=>{
    const words=f.value.toLowerCase().trim().split(/\s+/)
    let n=0
    for(const row of all('details')){
     const source=[...row.children].map(x=>x.textContent).join(' ').toLowerCase()
     row.hidden=!words.every(w=>source.includes(w))
     if(!row.hidden)n++
    }
    say(n?n+(n===1?' answer':' answers'):'Nothing matched. Clear the search or try “returns”.')
   }
   b[0].onclick=()=>{f.value='';f.oninput();f.focus()}
  },'& input{flex:1}& details p{padding:.8em}')
 add(3,'partner-wall','Partner wall','Select a mark to explore the project and its deliverables.',
  ['ELL / O','Nøra 7','KIVV'].map((n,i)=>button('<svg aria-hidden="true" viewBox="0 0 60 40"><path fill="currentColor" fill-rule="evenodd" d="'+['M5 2h41v8H15v6h24v8H15v6h31v8H5z','M10 38V2h8l22 21V2h10v36h-8L20 17v21z','M6 3h14v12L35 3h18L30 20l23 17H35L20 25v12H6z'][i]+'"/></svg>'+n,'aria-pressed="false" data-project="'+['Identity · 2024|A stencil alphabet and shopfront lettering.','Print · 2025|A two colour catalogue and numbered editions.','Digital · 2026|A responsive type system for a cinema archive.'][i]+'"')).join('')+'<article><strong></strong><p></p></article>',({one,b,say})=>{
   b.forEach(el=>el.onclick=()=>{
    b.forEach(x=>x.setAttribute('aria-pressed',x===el))
    const [title,body]=el.dataset.project.split('|')
    one('strong').textContent=title;one('p').textContent=body;say(el.textContent+' '+title+' '+body,one('article'))
   });b[0].click()
  },'& button{flex:1 0 26%;font-size:.8rem;padding:.6em .2em}& svg{display:block;height:2rem;margin-bottom:.5em}& article{border-top:1px solid;padding-top:.6rem}')
 add(3,'story-shift','Before and after','Compare waiting times with labels and a common scale.',
  buttons('Before','After')+'<article><h3></h3><figure aria-hidden="true"><div></div></figure><p></p></article>',({b,one,say})=>{
   b.forEach((el,i)=>el.onclick=()=>{
    b.forEach(x=>x.setAttribute('aria-pressed',x===el))
    one('h3').textContent=(i?6:26)+' min wait'
    one('figure div').style.transform='scaleX('+(i?6/26:1)+')'
    one('p').textContent=i?'One numbered ticket saves 20 minutes per visit.':'Four separate queues for one visit.'
    say(one('h3').textContent+'. '+one('p').textContent,one('h3'))
   });b[0].click()
  },'& article h3{width:fit-content;max-width:96%}& figure{margin-block:.8rem;background:#8883;border-radius:18px;overflow:hidden}& figure div{height:1.6rem;background:var(--fx-accent,#7452ef);transform-origin:left;transition:transform var(--fx-dur,320ms) var(--fx-spring,ease)}')

 disclosures(3,'feature-tiles','Feature grid',[['Sync','Pick up on another device.'],['Share','Send a read only link.'],['Restore','Roll back any edit.'],['Archive','Keep a private copy.']])
 rotate(3,'review-stack','Client stack',['“The proofs came in a day.” · Kim','“A perfect match for the paper.” · Lou'])
 add(3,'price-grid','Plan comparison','Compare the full cost of each billing period and yearly savings.',
  buttons('Monthly','Annual')+'<table><caption>Plan costs</caption><thead><tr><th scope="col">Plan</th><th scope="col">Due now</th><th scope="col">Save / yr</th></tr></thead><tbody>'+
  ['Solo','Team'].map((name,i)=>'<tr data-rate="'+[9,21][i]+'"><th scope="row">'+name+'</th><td></td><td></td></tr>').join('')+'</tbody></table>',
  ({b,one,all,say})=>{
   b.forEach((el,i)=>el.onclick=()=>{
    b.forEach(x=>x.setAttribute('aria-pressed',x===el))
    one('caption').textContent=i?'One annual payment':'Monthly payments'
    for(const row of all('tbody tr')){
     const rate=Number(row.dataset.rate)
     row.cells[1].textContent='£'+rate*(i?10:1)
     row.cells[2].textContent='£'+rate*(i?2:0)
    }
    say(i?'Two months free per year':'Cancel each month',one('tbody'))
   });b[0].click()
  },'& table{border-collapse:collapse;font-variant-numeric:tabular-nums;text-align:right}& caption{text-align:left;padding:.6rem 0;font-weight:650}& th,& td{padding:.6em .25em;border-bottom:1px solid;font-size:.9em}& th:first-child{text-align:left}')

 add(4,'launch-hero','Workshop hero', 'Choose a session directly from the introduction.',art+section('Print after dark','An evening of handmade posters. Choose a start time.')+buttons('18:00','20:00'),({b,say})=>b.forEach(el=>el.onclick=()=>say('Selected '+el.textContent+' · £28 per person',el)))
 disclosures(4,'feature-tour','Workshop features',[['Ink bench','Mix your colours with a tutor.'],['Type case','Set a line from our wood type collection.'],['Drying racks','Collect the next morning or arrange delivery.']])
 switcher(4,'session-prices','Group pricing',[['One place','£28 including paper and two prints.'],['Pair','£50 for two places. Save £6.'],['Group','£138 for six places. Save £30.']])
 rotate(4,'voices-band','Student stories',['“I came with a sketch and left with a show poster.” · Noor','“We printed our own invitations in one night.” · Ana'])
 disclosures(4,'questions-band','Visitor FAQ',[['Do I need experience?','No. Your tutor will guide your first print.'],['Can I change dates?','Yes, up to two days before.'],['Is the studio accessible?','The ground floor has step free access.']])
 add(4,'invite-band','Invitation band','Share the current page with a friend.',section('Make it a night for two','Send the workshop link to your print partner.')+button('Share invitation'),({b,say})=>{
  b[0].onclick=async()=>{try{if(navigator.share)await navigator.share({url:location.href});else await navigator.clipboard.writeText(location.href);say(navigator.share?'Shared':'Link copied')}catch{say('Share cancelled. Use the page address.')}}
 })
 switcher(4,'impact-band','Impact report',[['2025','14 classes · 84 artists · 196 prints'],['2026','32 classes · 192 artists · 540 prints']])
 add(4,'people-band','Meet the team','Filter tutors by the day you can attend.',
  '<label>Available on <select><option>Any day</option><option>Tuesday</option><option>Friday</option><option>Saturday</option></select></label>'+
  [['Ada','Letterpress','Friday','10:00'],['Rae','Paper making','Tuesday','14:00'],['Jo','Studio support','Saturday','11:30']].map(([name,role,day,time])=>'<article data-day="'+day+'"><b>'+name+'</b><p>'+role+' · '+day+' '+time+'</p>'+button('Enquire about '+name)+'</article>').join('')+'<a hidden>Open email draft</a>',({one,all,b,say})=>{
   const field=one('select'),link=one('a')
   field.onchange=()=>{
    let n=0;link.hidden=true
    for(const card of all('article')){card.hidden=field.selectedIndex>0&&card.dataset.day!==field.value;if(!card.hidden)n++}
    say(n+(n===1?' tutor available':' tutors available'))
   }
   for(const el of b)el.onclick=()=>{
    const text=el.closest('article').querySelector('p').textContent
    link.href='mailto:studio@example.invalid?subject='+encodeURIComponent(el.textContent)+'&body='+encodeURIComponent(text)
    link.hidden=false;say(text);link.focus()
   }
  },'& article{padding:.8em;border-radius:12px;background:color-mix(in srgb,var(--fx-ink,#17171c) 6%,transparent)}& b{font-size:1.3em}& article button{margin-top:.55em}')
 for(const [slug,title,copy,choice,action] of [
  ['mail-signup','Studio newsletter','Choose what arrives in your inbox.','<label>Frequency <select name="frequency"><option>Monthly</option><option>Quarterly</option></select></label>','Subscribe'],
  ['contact-panel','Contact the studio','Ask about group bookings.','<label>Question <textarea name="message" required maxlength="600" aria-label="Question"></textarea></label>','Send question'],
  ['opening-list','Opening soon','Choose a preview for our second studio.','<label>Preview <select name="preview"><option>Saturday morning</option><option>Thursday evening</option></select></label>','Join waiting list']
 ]){
  add(4,slug,title,'Prepare a draft locally or connect a submission handler. Unsent details survive a retry.',
   section(title,copy)+'<form><label>Email <input name="email" type="email" required maxlength="254" autocomplete="email" aria-label="Your email"></label>'+choice+button('Prepare email','data-action="'+action+'"')+'</form><a hidden>Open email app</a>',({root,one,b:[submit],say})=>{
    const form=one('form'),link=one('a'),fields=[...form.querySelectorAll('input,select,textarea')]
    let handler,busy=false
    function reset(){
     link.hidden=true;link.removeAttribute('href')
     submit.textContent=handler?submit.dataset.action:'Prepare email'
     one('output').textContent=''
    }
    root.fxConnect=fn=>{
     if(busy||typeof fn!=='function')throw Error('Provide a submit function while idle')
     handler=fn;reset()
    }
    form.oninput=reset
    submit.onclick=()=>{if(!busy)form.requestSubmit()}
    form.onsubmit=async e=>{
     e.preventDefault()
     if(busy)return
     const data=Object.fromEntries(new FormData(form))
     if(!handler){
      link.href='mailto:studio@example.invalid?subject='+encodeURIComponent(one('h3').textContent)+'&body='+encodeURIComponent(Object.values(data).join('\n'))
      link.hidden=false;say('Draft ready. Send it from your email app.');link.focus();return
     }
     busy=true
     submit.setAttribute('aria-disabled','true')
     form.setAttribute('aria-busy','true')
     fields.forEach(x=>x.disabled=true)
     submit.textContent='Sending…';one('output').textContent='Sending…'
     try{
      const result=await handler(data)
      if(result===false||result?.ok===false)throw Error()
      form.reset();reset();say('Request received.',submit)
     }catch{
      submit.textContent='Retry';say('Could not send. Your details are still here.')
     }finally{
      busy=false;fields.forEach(x=>x.disabled=false)
      form.removeAttribute('aria-busy');submit.removeAttribute('aria-disabled')
     }
    }
   },'& form,& label{display:grid;gap:.6rem;width:100%}& form{gap:1rem}& input,& textarea,& select{width:100%}& textarea{min-height:6em}& form[aria-busy] button{cursor:progress}')
   essentials.at(-1).api='root.fxConnect(async fields => …) enables submission. Reject or return a failed response for retry. Listen for fx-change.'
 }

 add(4,'studio-footer','Studio footer','Contact and keyboard return to the start.',section('Ink room','Open Thursday to Saturday · 10–18')+'<a href="mailto:studio@example.invalid">Email studio</a>'+button('Back to top'),({b,say})=>{
  b[0].onclick=()=>{const el=document.querySelector('h1')||document.body;el.tabIndex=-1;el.focus({preventScroll:true});window.scrollTo(0,0);say('Top of page')}
 })
 add(4,'missing-route','404 recovery','Find a way back even with no site history.',section('404 · Off the press','That page is missing.')+'<a href="./">Home</a>'+button('Copy missing address'),({b,say})=>{
  b[0].onclick=async()=>{try{await navigator.clipboard.writeText(location.href);say('Address copied')}catch{say(location.href)}}
 })
 add(4,'storage-choice','Cookie notice','Optional storage stays off until explicitly accepted.',section('Optional analytics','Allow anonymous visit counts? Change your choice at any time.')+buttons('Reject','Allow'),({b,say})=>{
  function show(value){b.forEach(el=>el.setAttribute('aria-pressed',el.textContent===value));say(value==='Allow'?'Analytics permitted':'Analytics off')}
  try{show(localStorage.getItem('fx-analytics'))}catch{show(null)}
  b.forEach(el=>el.onclick=()=>{show(el.textContent);try{localStorage.setItem('fx-analytics',el.textContent)}catch{say('Choice applies to this visit only')}})
 })
 disclosures(4,'release-notes','Changelog',[['2.1 · Easier booking','Move a reservation to another date without calling.'],['2.0 · Group passes','Invite five friends with one link.']])

 add(5,'otp-code','One-time code','Six boxes that move on as you type, accept a pasted code and step back on Backspace.','<div role="group" aria-label="Verification code" class="fx-otp">'+[1,2,3,4,5,6].map(n=>'<input inputmode="numeric" autocomplete="one-time-code" maxlength="1" aria-label="Digit '+n+'">').join('')+'</div>',({all,say})=>{
  const f=all('input')
  const code=()=>f.map(i=>i.value).join('')
  const check=()=>{const c=code();say(c.length===6?'Code '+c+' entered':'')}
  f.forEach((el,i)=>{
   el.oninput=()=>{el.value=el.value.replace(/\D/g,'').slice(-1);if(el.value&&f[i+1])f[i+1].focus();check()}
   el.onkeydown=e=>{
    if(e.key==='Backspace'&&!el.value&&f[i-1]){f[i-1].value='';f[i-1].focus();check();e.preventDefault()}
    if(e.key==='ArrowLeft'&&f[i-1])f[i-1].focus()
    if(e.key==='ArrowRight'&&f[i+1])f[i+1].focus()
   }
   el.onpaste=e=>{
    const d=(e.clipboardData.getData('text')||'').replace(/\D/g,'').slice(0,6)
    if(!d)return
    e.preventDefault();f.forEach((x,k)=>x.value=d[k]||'');f[Math.min(d.length,5)].focus();check()
   }
   el.onfocus=()=>el.select()
  })
 },'& .fx-otp{display:flex;gap:.4rem;width:100%}& .fx-otp input{width:100%;text-align:center;font-size:1.3em;font-variant-numeric:tabular-nums;padding-inline:0}')
 add(5,'file-drop','File drop zone','Drop files or browse. Each file shows progress and can be removed. Nothing is uploaded.','<label class="fx-zone">Drop files here or <span>browse</span><input type="file" multiple aria-label="Choose files"></label><ul aria-label="Files"></ul>',({one,say})=>{
  const zone=one('.fx-zone'),input=one('input'),list=one('ul')
  function add(file){
   const li=document.createElement('li'),name=document.createElement('span'),bar=document.createElement('progress'),rm=document.createElement('button')
   name.textContent=file.name;bar.max=100;bar.value=0;bar.setAttribute('aria-label','Progress for '+file.name)
   rm.type='button';rm.textContent='Remove';rm.setAttribute('aria-label','Remove '+file.name)
   li.append(name,bar,rm);list.append(li)
   const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='reduce'
   const t=setInterval(()=>{bar.value=reduce?100:Math.min(100,bar.value+10);if(bar.value>=100){clearInterval(t);say(file.name+' ready')}},90)
   rm.onclick=()=>{clearInterval(t);li.remove();say(file.name+' removed');(list.querySelector('button')||input).focus()}
  }
  const take=files=>[...files].forEach(add)
  input.onchange=()=>{take(input.files);input.value=''}
  zone.ondragover=e=>{e.preventDefault();zone.dataset.over='true'}
  zone.ondragleave=zone.ondrop=e=>{e.preventDefault();delete zone.dataset.over;if(e.type==='drop')take(e.dataTransfer.files)}
 },'& .fx-zone{display:grid;place-items:center;width:100%;min-height:6rem;border:2px dashed currentColor;border-radius:14px;text-align:center;cursor:pointer;padding:1rem}& .fx-zone[data-over]{background:color-mix(in srgb,var(--fx-accent,#7452ef) 16%,transparent)}& .fx-zone span{text-decoration:underline}& .fx-zone input{position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0}& .fx-zone:focus-within{outline:3px solid var(--fx-ink,#17171c);outline-offset:3px}& li{flex-wrap:wrap}& li progress{flex:1 1 6rem;width:auto}')
 add(5,'step-form','Multi-step form','Three steps with a progress bar. Back keeps what you typed; the step heading takes focus.','<progress max="3" value="1" aria-label="Form progress"></progress><h3 tabindex="-1">Step 1 of 3: Your name</h3><label>Value<input aria-label="Answer" autocomplete="off"></label><div class="fx-nav"><button type="button">Back</button><button type="button">Next</button></div>',({one,b,say})=>{
  const titles=['Your name','Your email','Review'],bar=one('progress'),h=one('h3'),input=one('input'),vals=['','','']
  let i=0
  function show(move){
   bar.value=i+1;h.textContent='Step '+(i+1)+' of 3: '+titles[i]
   input.hidden=i===2;input.value=vals[i];b[0].disabled=i===0;b[1].textContent=i===2?'Finish':'Next'
   if(i===2)h.textContent+=' ('+vals[0]+', '+vals[1]+')'
   if(move){h.focus()}
   say(i===2?'Review your answers':'Step '+(i+1)+' of 3')
  }
  b[0].onclick=()=>{vals[i]=input.value;i--;show(true)}
  b[1].onclick=()=>{
   if(i===2){say('Submitted');return}
   vals[i]=input.value
   if(!vals[i].trim()){say('Fill this in to continue');input.focus();return}
   i++;show(true)
  }
  show(false);say('')
 },'& .fx-nav{display:flex;gap:.5rem;justify-content:space-between;width:100%}& label{width:100%;display:grid;gap:.25rem}& button:disabled{opacity:.5}')
 add(5,'inline-edit','Edit in place','Press Edit to change text where it sits. Enter saves, Escape cancels, focus returns to the button.','<p class="fx-val">Project Atlas</p><input hidden aria-label="Project name"><button type="button">Edit</button>',({one,b,say})=>{
  const val=one('.fx-val'),input=one('input')
  let editing=false
  function end(save){
   if(save&&input.value.trim())val.textContent=input.value.trim()
   editing=false;input.hidden=true;val.hidden=false;b[0].textContent='Edit';b[0].focus();say(save?'Saved':'Cancelled')
  }
  b[0].onclick=()=>{
   if(editing)return end(true)
   editing=true;input.value=val.textContent;val.hidden=true;input.hidden=false;b[0].textContent='Save';input.focus();input.select();say('Editing. Enter saves, Escape cancels')
  }
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();end(true)}if(e.key==='Escape')end(false)}
 },'& .fx-val{font-weight:650;font-size:1.15em;flex:1}& input{flex:1;width:auto}')
 add(5,'offline-banner','Offline banner','Announces when the connection drops and when it returns. Buttons simulate it for the demo.','<p class="fx-bar" hidden role="status">You are offline. Changes will sync when you reconnect.</p>'+buttons('Simulate offline','Simulate online'),({one,b,say})=>{
  const bar=one('.fx-bar')
  const set=on=>{bar.hidden=on;say(on?'Back online':'You are offline')}
  b[0].onclick=()=>set(false)
  b[1].onclick=()=>{if(!bar.hidden)set(true)}
  addEventListener('offline',()=>set(false));addEventListener('online',()=>{if(!bar.hidden)set(true)})
  if(navigator.onLine===false)set(false);else say('')
 },'& .fx-bar{padding:.6rem .8rem;border-radius:12px;background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}')
 add(5,'save-state','Saving indicator','Shows Saving, then Saved, after you stop typing. A failed save keeps your text and offers Retry.','<label>Notes<textarea rows="2" aria-label="Notes"></textarea></label><p class="fx-st" aria-hidden="true">All changes saved</p><button type="button" hidden>Retry</button>',({one,b,say})=>{
  const box=one('textarea'),st=one('.fx-st')
  let timer,fail=false
  function save(){
   st.textContent='Saving…';say('Saving')
   timer=setTimeout(()=>{
    if(box.value.includes('!fail')){st.textContent='Not saved';b[0].hidden=false;say('Save failed. Your text is kept.')}
    else{st.textContent='Saved '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});b[0].hidden=true;say('Saved')}
   },reduceLag())
  }
  function reduceLag(){return 600}
  box.oninput=()=>{clearTimeout(timer);b[0].hidden=true;st.textContent='Unsaved changes';timer=setTimeout(save,500)}
  b[0].onclick=()=>{box.value=box.value.replace('!fail','');save()}
  say('')
 },'& label{width:100%;display:grid;gap:.25rem}& .fx-st{margin:0;font-size:.9em;opacity:.8}')
 add(5,'session-warning','Session expiry warning','Warns before a session ends and lets people extend it. Start the short demo to see it.',button('Start 8 second demo')+'<dialog aria-labelledby="fx-sw-t"><h3 id="fx-sw-t">Still there?</h3><p>Your session ends in <span class="fx-left">5</span> seconds.</p><button type="button">Stay signed in</button></dialog>',({one,b,say})=>{
  const dlg=one('dialog'),left=one('.fx-left')
  let end,tick,warn
  function stop(){clearTimeout(warn);clearInterval(tick);if(dlg.open)dlg.close()}
  b[0].onclick=()=>{
   stop();say('Session started')
   warn=setTimeout(()=>{
    let n=5;left.textContent=n;dlg.showModal()
    tick=setInterval(()=>{n--;left.textContent=n;if(n<=0){stop();b[0].focus();say('Session ended')}},1000)
   },3000)
  }
  b[1].onclick=()=>{stop();b[0].focus();say('Session extended')}
  dlg.onclose=()=>clearInterval(tick)
  say('')
 })
 add(5,'empty-state','Empty state','An empty list explains itself and offers the next step. Adding an item replaces it; clearing brings it back.','<ul aria-label="Projects" hidden></ul><div class="fx-empty"><h3>No projects yet</h3><p>Create one to see it here.</p></div>'+buttons('Create project','Clear all'),({one,b,say})=>{
  const ul=one('ul'),empty=one('.fx-empty')
  let n=0
  const sync=()=>{ul.hidden=!n;empty.hidden=!!n;b[1].hidden=!n}
  b[0].onclick=()=>{n++;const li=document.createElement('li');li.textContent='Project '+n;ul.append(li);sync();say(n+' project'+(n>1?'s':''))}
  b[1].onclick=()=>{ul.textContent='';n=0;sync();b[0].focus();say('List cleared')}
  sync();say('')
 })

 add(6,'variant-swatch','Colour swatches','Pick a colour and the product name, preview and price follow. Arrow keys move between swatches.','<div class="fx-prev" aria-hidden="true"></div><p class="fx-vname"><strong>Linen tote</strong>, <span>Sand</span></p><div role="radiogroup" aria-label="Colour">'+[['Sand','#d9c7a3'],['Moss','#6f8a5b'],['Ink','#25263a']].map((c,i)=>'<button type="button" role="radio" aria-checked="'+(i===0)+'" aria-label="'+c[0]+'" tabindex="'+(i?-1:0)+'" data-c="'+c[1]+'" style="background:'+c[1]+'"></button>').join('')+'</div>',({one,all,say})=>{
  const sw=all('[role=radio]'),prev=one('.fx-prev'),name=one('.fx-vname span')
  function pick(i,focus){
   sw.forEach((b,k)=>{b.setAttribute('aria-checked',k===i);b.tabIndex=k===i?0:-1})
   prev.style.background=sw[i].dataset.c;name.textContent=sw[i].getAttribute('aria-label');if(focus)sw[i].focus();say(sw[i].getAttribute('aria-label')+' selected')
  }
  sw.forEach((b,i)=>{
   b.onclick=()=>pick(i)
   b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();pick((i+d+sw.length)%sw.length,true)}
  })
  prev.style.background=sw[0].dataset.c;say('')
 },'& .fx-prev{width:100%;height:5rem;border-radius:12px;transition:background .25s}& [role=radio]{width:44px;height:44px;border-radius:50%;padding:0;border-width:2px}& [role=radio][aria-checked=true]{outline:3px solid var(--fx-ink,#17171c);outline-offset:3px;background-clip:padding-box}& .fx-vname{width:100%}')
 add(6,'low-stock','Low stock notice','A calm stock message that updates as quantity drops. Pulses once, never loops.',button('Buy one')+'<p class="fx-stock" role="status">12 in stock</p>',({one,b,say})=>{
  let n=12;const st=one('.fx-stock')
  b[0].onclick=()=>{
   if(n<=0)return
   n--;st.textContent=n>5?n+' in stock':n>0?'Only '+n+' left':'Sold out'
   st.dataset.low=n<=5?'true':'';if(!n){b[0].disabled=true;b[0].textContent='Sold out'}
   st.classList.remove('fx-land');void st.offsetWidth;if(n<=5)st.classList.add('fx-land');say(st.textContent)
  }
  say('')
 },'& .fx-stock{margin:0;font-weight:600}& .fx-stock[data-low=true]{color:var(--fx-danger,#b3261e)}& button:disabled{opacity:.55}')
 add(6,'discount-reveal','Discount reveal','Enter a code to reveal the saving. Wrong codes explain themselves; the total updates once.','<label>Code<input aria-label="Discount code" autocomplete="off" placeholder="Try SWAY10"></label>'+button('Apply')+'<p class="fx-total">Total: <strong>$80.00</strong></p>',({one,b,say})=>{
  const input=one('input'),tot=one('.fx-total strong')
  b[0].onclick=()=>{
   const c=input.value.trim().toUpperCase()
   if(c==='SWAY10'){tot.textContent='$72.00';tot.closest('p').dataset.saved='true';say('Code applied. You save $8.00')}
   else{tot.textContent='$80.00';delete tot.closest('p').dataset.saved;say(c?'That code is not valid':'Enter a code first');input.focus()}
  }
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();b[0].click()}}
  say('')
 },'& label{width:100%;display:grid;gap:.25rem}& .fx-total{width:100%}& .fx-total[data-saved] strong{color:var(--fx-ok,#17663a)}')
 add(6,'checkout-steps','Checkout steps','Cart, details, pay: the current step is announced, finished steps stay reachable.','<ol class="fx-steps" aria-label="Checkout">'+['Cart','Details','Pay'].map((t,i)=>'<li'+(i?'':' aria-current="step"')+'>'+t+'</li>').join('')+'</ol><div class="fx-nav">'+buttons('Back','Continue')+'</div>',({one,all,b,say})=>{
  const li=all('li');let i=0
  function show(){li.forEach((x,k)=>{k===i?x.setAttribute('aria-current','step'):x.removeAttribute('aria-current');x.dataset.done=k<i?'true':''});b[0].disabled=i===0;b[1].textContent=i===2?'Place order':'Continue';say(i===3?'Order placed':'Step '+(i+1)+' of 3: '+li[i].textContent)}
  b[0].onclick=()=>{i--;show()}
  b[1].onclick=()=>{if(i===2){say('Order placed');return}i++;show()}
  b[0].disabled=true;say('')
 },'& .fx-steps{display:flex;gap:.4rem;list-style:none;margin:0;padding:0;width:100%}& .fx-steps li{flex:1;padding:.4rem;border-bottom:3px solid currentColor;opacity:.55;text-align:center}& .fx-steps li[aria-current]{opacity:1;font-weight:700}& .fx-steps li[data-done=true]{opacity:.85}& .fx-nav{display:flex;justify-content:space-between;width:100%}& button:disabled{opacity:.5}')
 add(6,'reaction-bar','Reaction bar','Toggle one reaction each, with live counts. Each button states its own state.','<div role="group" aria-label="Reactions">'+[['👍','Like',12],['🎉','Celebrate',4],['💡','Insightful',2]].map(r=>'<button type="button" aria-pressed="false" data-n="'+r[2]+'" aria-label="'+r[1]+', '+r[2]+'">'+r[0]+' <span>'+r[2]+'</span></button>').join('')+'</div>',({all,say})=>{
  all('button').forEach(b=>b.onclick=()=>{
   const on=b.getAttribute('aria-pressed')!=='true',base=+b.dataset.n,n=base+(on?1:0),label=b.getAttribute('aria-label').split(',')[0]
   b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=n;b.setAttribute('aria-label',label+', '+n);say(label+(on?' added':' removed')+', '+n)
  })
 })
 add(6,'snap-carousel','Snap carousel','Native scroll-snap with Previous and Next, a progress bar and a Pause for the auto-advance.','<div class="fx-track" tabindex="0" role="region" aria-label="Slides, scroll horizontally">'+[1,2,3,4].map(n=>'<figure><span>Slide '+n+'</span></figure>').join('')+'</div><progress max="4" value="1" aria-label="Slide position"></progress><div class="fx-nav">'+buttons('Previous','Next','Pause')+'</div>',({one,all,b,say})=>{
  const tr=one('.fx-track'),bar=one('progress'),slides=all('figure');let i=0,auto=true
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='reduce'
  function go(n,announce){i=(n+slides.length)%slides.length;tr.scrollTo({left:slides[i].offsetLeft-tr.offsetLeft,behavior:reduce()?'auto':'smooth'});bar.value=i+1;if(announce)say('Slide '+(i+1)+' of '+slides.length)}
  tr.onscroll=()=>{const k=Math.round(tr.scrollLeft/(slides[0].offsetWidth||1));if(k!==i&&k>=0&&k<slides.length){i=k;bar.value=i+1}}
  b[0].onclick=()=>go(i-1,true);b[1].onclick=()=>go(i+1,true)
  b[2].onclick=()=>{auto=!auto;b[2].textContent=auto?'Pause':'Play';say(auto?'Auto-advance on':'Auto-advance paused')}
  b[2].textContent='Play';auto=false
  tr.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();go(i+1,true)}if(e.key==='ArrowLeft'){e.preventDefault();go(i-1,true)}}
  setInterval(()=>{if(auto&&!reduce()&&!tr.matches(':focus-within'))go(i+1,false)},4000)
  say('')
 },'& .fx-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:.5rem;width:100%;border-radius:12px}& figure{flex:0 0 100%;scroll-snap-align:start;margin:0;min-height:7rem;display:grid;place-items:center;background:color-mix(in srgb,var(--fx-accent,#7452ef) 18%,var(--fx-paper,#fff));border-radius:12px;font-weight:650}& .fx-nav{display:flex;gap:.5rem;width:100%}& progress{height:.4rem}')
 add(6,'timeline','Timeline','A dated list that reads as an ordered list, with the latest event marked.','<ol class="fx-tl" aria-label="Order history">'+[['Order placed','Mon'],['Packed','Tue'],['Out for delivery','Thu']].map((r,i,a)=>'<li'+(i===a.length-1?' aria-current="step"':'')+'><time>'+r[1]+'</time> '+r[0]+'</li>').join('')+'</ol>'+button('Add next event'),({one,b,say})=>{
  const ol=one('ol'),next=['Delivered']
  b[0].onclick=()=>{
   if(!next.length)return
   ol.querySelector('[aria-current]').removeAttribute('aria-current')
   const li=document.createElement('li');li.setAttribute('aria-current','step');li.innerHTML='<time>Fri</time> '+next.shift();ol.append(li);say(li.textContent+' added')
   if(!next.length){b[0].disabled=true}
  }
  say('')
 },'& .fx-tl{margin:0;padding:0 0 0 1.2rem;border-left:3px solid currentColor;list-style:none;width:100%;display:grid;gap:.6rem}& .fx-tl li{position:relative;opacity:.7}& .fx-tl li[aria-current]{opacity:1;font-weight:700}& .fx-tl li::before{content:"";position:absolute;left:-1.62rem;top:.4em;width:.7rem;height:.7rem;border-radius:50%;background:var(--fx-ink,#17171c)}& time{font-variant-numeric:tabular-nums;margin-right:.4rem}& button:disabled{opacity:.5}')

 add(6,'reorder-list','Reorder list','Move items with the Up and Down buttons or Alt+Arrow keys; pointer drag works too. Changes are announced.','<ul aria-label="Priorities">'+['Design','Build','Ship'].map(t=>'<li tabindex="0"><span>'+t+'</span><span><button type="button" aria-label="Move '+t+' up">↑</button><button type="button" aria-label="Move '+t+' down">↓</button></span></li>').join('')+'</ul>',({one,all,say})=>{
  const ul=one('ul')
  const items=()=>[...ul.children]
  function move(li,d){
   const a=items(),i=a.indexOf(li),j=i+d
   if(j<0||j>=a.length){say(li.firstChild.textContent+' is already '+(d<0?'first':'last'));return}
   ul.insertBefore(li,d<0?a[j]:a[j].nextSibling);li.querySelector(d<0?'[aria-label$=up]':'[aria-label$=down]').focus()
   say(li.firstChild.textContent+' moved to position '+(j+1)+' of '+a.length)
  }
  all('li').forEach(li=>{
   const [up,down]=li.querySelectorAll('button')
   up.onclick=()=>move(li,-1);down.onclick=()=>move(li,1)
   li.onkeydown=e=>{if(e.altKey&&e.key==='ArrowUp'){e.preventDefault();move(li,-1);li.focus()}if(e.altKey&&e.key==='ArrowDown'){e.preventDefault();move(li,1);li.focus()}}
   li.onpointerdown=e=>{if(e.target.closest('button'))return;li.dataset.drag='true';li.setPointerCapture(e.pointerId)}
   li.onpointermove=e=>{
    if(!li.dataset.drag)return
    const a=items(),i=a.indexOf(li);const t=a[i+(e.movementY>0?1:-1)]
    if(!t)return;const r=t.getBoundingClientRect()
    if(e.clientY>r.top&&e.clientY<r.bottom){move(li,t===a[i+1]?1:-1);li.focus()}
   }
   li.onpointerup=li.onpointercancel=()=>{delete li.dataset.drag}
  })
  say('')
 },'& ul{width:100%}& li{padding:.4rem .6rem;border:1px solid currentColor;border-radius:12px;cursor:grab;touch-action:none}& li[data-drag]{box-shadow:0 8px 18px #1411203a;cursor:grabbing}& li button{min-width:44px;padding:.2em}& li:focus-visible{outline:3px solid var(--fx-ink,#17171c)}')
 add(6,'sort-table','Sortable table','Click a header to sort; the sorted column is marked and the top row is highlighted. Announces the order.','<table><caption class="fx-cap">Plans</caption><thead><tr><th scope="col" aria-sort="none"><button type="button">Plan</button></th><th scope="col" aria-sort="none"><button type="button">Price</button></th></tr></thead><tbody><tr><td>Studio</td><td>29</td></tr><tr><td>Starter</td><td>9</td></tr><tr><td>Team</td><td>79</td></tr></tbody></table>',({one,all,say})=>{
  const body=one('tbody'),ths=all('th')
  ths.forEach((th,c)=>th.querySelector('button').onclick=()=>{
   const dir=th.getAttribute('aria-sort')==='ascending'?-1:1
   ths.forEach(x=>x.setAttribute('aria-sort','none'));th.setAttribute('aria-sort',dir>0?'ascending':'descending')
   const rows=[...body.rows].sort((a,b)=>{const x=a.cells[c].textContent,y=b.cells[c].textContent;return (isNaN(x)?x.localeCompare(y):x-y)*dir})
   rows.forEach(r=>{r.removeAttribute('data-top');body.append(r)});rows[0].dataset.top='true'
   say('Sorted by '+th.textContent+', '+(dir>0?'ascending':'descending'))
  })
  say('')
 },'& table{border-collapse:collapse;width:100%}& th,& td{text-align:left;padding:.4rem .6rem;border-bottom:1px solid currentColor}& th button{border:0;padding:0;min-height:44px;background:transparent}& th[aria-sort=ascending] button::after{content:" ▲"}& th[aria-sort=descending] button::after{content:" ▼"}& tr[data-top] td{background:color-mix(in srgb,var(--fx-accent,#7452ef) 18%,transparent)}& .fx-cap{text-align:left;font-weight:650;margin-bottom:.3rem}')
 add(6,'lightbox','Image lightbox','A thumbnail grows into a larger view in a modal dialog. Escape closes it and focus returns to the thumbnail.','<button type="button" class="fx-thumb" aria-label="Open image: Harbour at dusk"><svg viewBox="0 0 120 80" role="img" aria-label="Harbour at dusk"><rect width="120" height="80" fill="#3b3f6b"/><circle cx="90" cy="22" r="10" fill="#ffd27a"/><path d="M0 60 Q30 48 60 60 T120 58 V80 H0Z" fill="#1f2347"/></svg></button><dialog aria-label="Harbour at dusk, enlarged"><svg viewBox="0 0 120 80" role="img" aria-label="Harbour at dusk, enlarged"><rect width="120" height="80" fill="#3b3f6b"/><circle cx="90" cy="22" r="10" fill="#ffd27a"/><path d="M0 60 Q30 48 60 60 T120 58 V80 H0Z" fill="#1f2347"/></svg><button type="button">Close</button></dialog>',({one,b,say})=>{
  const dlg=one('dialog'),thumb=b[0],close=one('dialog button'),small=thumb.querySelector('svg,img'),big=dlg.querySelector('svg,img')
  // The picture grows out of its thumbnail and shrinks back into it. Reduced motion, and Escape, skip the trip.
  const moving=()=>small&&big&&big.animate&&!calm()
  const rest=()=>{if(big&&big.getAnimations)big.getAnimations().forEach(a=>a.cancel());dlg.style.overflow=''}
  function fly(back){
   const a=small.getBoundingClientRect(),z=big.getBoundingClientRect()
   const frames=[{transformOrigin:'0 0',transform:'translate('+(a.left-z.left)+'px,'+(a.top-z.top)+'px) scale('+a.width/z.width+')'},{transformOrigin:'0 0',transform:'none'}]
   dlg.style.overflow='visible'
   return big.animate(back?frames.reverse():frames,{duration:320,easing:'cubic-bezier(.2,0,0,1)',fill:back?'forwards':'none'})
  }
  let leaving=false
  const shut=()=>{if(!moving())return dlg.close();if(leaving)return;leaving=true;rest();fly(true).onfinish=()=>dlg.close()}
  thumb.onclick=()=>{rest();dlg.showModal();if(moving())fly().onfinish=rest;say('Image opened')}
  close.onclick=shut
  dlg.onclose=()=>{leaving=false;rest();thumb.focus();say('Image closed')}
  dlg.onclick=e=>{if(e.target===dlg)shut()}
 },'& .fx-thumb{width:9rem;padding:0;overflow:hidden;border-radius:12px}& .fx-thumb svg{width:100%;display:block;transition:transform .25s}& .fx-thumb:hover svg{transform:scale(1.06)}& dialog{width:min(90vw,32rem)}& dialog svg{width:100%;border-radius:12px;display:block;margin-bottom:.8rem}@media (prefers-reduced-motion:no-preference){& dialog[open]::backdrop{animation:fx-lb-dim .32s both}}@keyframes fx-lb-dim{from{opacity:0}}')
 add(6,'mega-menu','Mega menu','A disclosure menu that opens on hover with intent delay or on Enter. Escape closes and returns focus.','<nav aria-label="Products"><button type="button" aria-expanded="false" aria-controls="fx-mega-p">Products</button><div id="fx-mega-p" hidden><a href="#templates">Templates</a><a href="#essentials">Essentials</a><a href="#composer">Composer</a><a href="#cli">CLI</a></div></nav>',({one,b,say})=>{
  const btn=b[0],panel=one('#fx-mega-p'),nav=one('nav');let t
  const set=on=>{clearTimeout(t);btn.setAttribute('aria-expanded',on);panel.hidden=!on;say(on?'Products menu open':'')}
  btn.onclick=()=>set(panel.hidden)
  nav.onpointerenter=e=>{if(e.pointerType==='mouse'){clearTimeout(t);t=setTimeout(()=>set(true),120)}}
  nav.onpointerleave=e=>{if(e.pointerType==='mouse'){clearTimeout(t);t=setTimeout(()=>set(false),200)}}
  nav.onkeydown=e=>{if(e.key==='Escape'&&!panel.hidden){set(false);btn.focus()}}
  nav.onfocusout=e=>{if(!nav.contains(e.relatedTarget)&&!panel.hidden)set(false)}
  say('')
 },'& nav{width:100%;position:relative}& [hidden]{display:none}& #fx-mega-p{display:grid;grid-template-columns:1fr 1fr;gap:.4rem;padding:.6rem;margin-top:.4rem;border:1px solid currentColor;border-radius:14px;background:var(--fx-paper,#fff)}& #fx-mega-p a{border:0;min-height:44px;display:flex;align-items:center}')

 add(6,'audio-scrubber','Audio player','A generated tone clip with a waveform scrubber. Space plays and pauses, arrows seek, and the slider announces the time.','<div class="fx-wave" aria-hidden="true">'+Array.from({length:32},(_,i)=>'<i style="height:'+(22+Math.round(Math.abs(Math.sin(i*.7))*60))+'%"></i>').join('')+'</div><label>Position<input type="range" min="0" max="30" value="0" step="1" aria-label="Seek" aria-valuetext="0 of 30 seconds"></label>'+button('Play'),({one,b,say})=>{
  const seek=one('input'),bars=[...one('.fx-wave').children];let t=0,id=0,ctx,osc
  const fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
  function paint(){seek.value=t;seek.setAttribute('aria-valuetext',fmt(t)+' of '+fmt(30));bars.forEach((x,i)=>x.dataset.on=i/bars.length<=t/30?'true':'')}
  function stop(){clearInterval(id);id=0;b[0].textContent='Play';try{osc&&osc.stop();ctx&&ctx.close()}catch(e){}osc=ctx=null}
  function play(){
   b[0].textContent='Pause'
   try{ctx=new (window.AudioContext||window.webkitAudioContext)();osc=ctx.createOscillator();const g=ctx.createGain();g.gain.value=.03;osc.connect(g);g.connect(ctx.destination);osc.frequency.value=330;osc.start()}catch(e){}
   id=setInterval(()=>{t++;paint();if(t>=30){stop();t=0;paint();say('Finished')}},1000)
  }
  b[0].onclick=()=>{if(id){stop();say('Paused at '+fmt(t))}else{play();say('Playing')}}
  seek.oninput=()=>{t=+seek.value;paint();say(fmt(t))}
  paint();say('')
 },'& .fx-wave{display:flex;align-items:center;gap:2px;height:3.4rem;width:100%}& .fx-wave i{flex:1;background:currentColor;opacity:.3;border-radius:2px}& .fx-wave i[data-on=true]{opacity:1;background:var(--fx-accent,#7452ef)}& label{width:100%;display:grid;gap:.25rem}')
 add(6,'swipe-dismiss','Swipe to dismiss','Swipe a card sideways to dismiss it, or press Delete or the Dismiss button. Undo restores it.','<ul aria-label="Notifications">'+['Invoice paid','New comment'].map(t=>'<li tabindex="0"><span>'+t+'</span><button type="button" aria-label="Dismiss '+t+'">Dismiss</button></li>').join('')+'</ul>'+button('Undo'),({one,all,b,say})=>{
  const ul=one('ul'),undo=b[b.length-1];let last=null
  undo.hidden=true
  function drop(li){
   last={li,next:li.nextSibling};li.remove();undo.hidden=false;say(li.firstChild.textContent+' dismissed');(ul.querySelector('li')||undo).focus()
  }
  all('li').forEach(li=>{
   let x0=null,dx=0
   li.querySelector('button').onclick=()=>drop(li)
   li.onkeydown=e=>{if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();drop(li)}}
   li.onpointerdown=e=>{if(e.target.closest('button'))return;x0=e.clientX;dx=0;li.setPointerCapture(e.pointerId)}
   li.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;li.style.transform='translateX('+dx+'px)';li.style.opacity=String(1-Math.min(Math.abs(dx)/240,.7))}
   li.onpointerup=li.onpointercancel=()=>{
    if(x0===null)return;const far=Math.abs(dx)>90;x0=null
    li.style.transform='';li.style.opacity='';if(far)drop(li)
   }
  })
  undo.onclick=()=>{if(!last)return;ul.insertBefore(last.li,last.next);say(last.li.firstChild.textContent+' restored');last.li.focus();last=null;undo.hidden=true}
  say('')
 },'& ul{width:100%}& li{padding:.5rem .7rem;border:1px solid currentColor;border-radius:12px;touch-action:pan-y;transition:transform .2s,opacity .2s}& li:focus-visible{outline:3px solid var(--fx-ink,#17171c)}& li button{min-height:44px}')
 // Interactive HTML counterparts to the Library's page-section scenes.
 add(4,'page-voices','Customer testimonials','Read customer stories using Previous and Next.',
  '<h3>In their words</h3>'+
  [['Shipped our launch page in an afternoon.','Avery Chen · Founder'],['Clients keep asking who built our site.','Rae Wilson · Creative director'],['Motion that never slows the page down.','Noor Ali · Product designer']].map(([quote,name],i)=>'<article'+(i?' hidden':'')+'><blockquote>'+quote+'</blockquote><p>'+name+'</p></article>').join('')+buttons('Previous','Next'),({all,b,say})=>{
   const stories=all('article');let active=0
   b.forEach((control,i)=>control.onclick=()=>{
    stories[active].hidden=true
    active=(active+(i?1:-1)+stories.length)%stories.length
    stories[active].hidden=false
    say('Story '+(active+1)+' of '+stories.length+' · '+stories[active].textContent,stories[active])
   })
  },'&{background:color-mix(in srgb,var(--fx-accent,#e6b27d) 12%,var(--fx-paper,#fff));border-radius:var(--fx-radius,16px)}& blockquote{font:1.5em/1.3 Georgia,serif;margin:.7em 0}& article p{font-size:.9em}')
 add(4,'launch-reminder','Launch reminder','Add the launch to your calendar.',
  '<h3>Launching soon</h3><p><time></time></p>'+button('Download calendar reminder'),({root,one,b,say})=>{
   const date=one('time')
   function target(){
    const configured=Date.parse(root.dataset.launchAt||'')
    return new Date(Number.isFinite(configured)?configured:Date.now()+7*86400000)
   }
   function display(when){
    date.dateTime=when.toISOString()
    date.textContent=new Intl.DateTimeFormat(undefined,{dateStyle:'full',timeStyle:'short'}).format(when)
   }
   let when=target();display(when)
   root.fxSetLaunchDate=value=>{root.dataset.launchAt=value;when=target();display(when)}
   b[0].onclick=()=>{
    const timestamp=value=>value.toISOString().replace(/[-:]|\.\d+/g,'')
    const start=timestamp(when)
    const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lissome//Launch Reminder//EN','BEGIN:VEVENT','UID:'+start+'@lissome','DTSTAMP:'+timestamp(new Date()),'DTSTART:'+start,'SUMMARY:Product launch','END:VEVENT','END:VCALENDAR',''].join('\r\n')
    const url=URL.createObjectURL(new Blob([content],{type:'text/calendar'}))
    const link=document.createElement('a')
    link.href=url;link.download='launch.ics';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
    say('Calendar file downloaded')
   }
  },'&{border-radius:var(--fx-radius,22px)}& button{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}')
 essentials.at(-1).api='Set data-launch-at to an ISO 8601 date containing a timezone or call root.fxSetLaunchDate(isoDate). Listen for fx-change.'
 function pageDetails(slug,title,intro,rows,style){
  add(4,slug,title,intro,section(title,intro)+rows.map(([label,body])=>'<details><summary>'+label+'</summary><p>'+body+'</p></details>').join(''),({all,say})=>{
   all('details').forEach(row=>row.ontoggle=()=>{
    if(row.open)say(row.querySelector('summary').textContent+' expanded',row)
   })
  },'& details p{padding:1em}& summary{background:transparent;list-style-position:inside}& details[open] summary{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}'+style)
 }
 pageDetails('summit-programme','Fieldwork Summit','Thursday 10 September · Programme',[
  ['09:30 · Research in the wild','Rae Wilson · Main hall. Turn street observations into a field journal.'],
  ['11:00 · Prototyping with clay','Noor Ali · Studio B. Bring an idea and leave with a physical prototype.'],
  ['14:00 · Designing for repair','Avery Chen · Main hall. Design a product around its most replaceable part.']
 ],'&{border-radius:var(--fx-radius,14px)}& summary{font-variant-numeric:tabular-nums}')
 pageDetails('journal-edition','Common Ground','Read the latest edition.',[
  ['Field notes','Along the estuary, fishers mark repair jobs with a spare length of cord. Each knot represents a morning of work.'],
  ['In conversation','Rae Wilson on why the smallest workshop in town leaves its doors open on Fridays.'],
  ['From the archive','A 1976 map records the route of a long-closed tram line. Its cobbles still surface after heavy rain.']
 ],'&{background:color-mix(in srgb,var(--fx-accent,#e6b27d) 8%,var(--fx-paper,#fff))}& h3{font-family:Georgia,serif}')
 pageDetails('service-health','System status','All systems operational · Sample data',[
  ['API · Operational','No active issues. The last recorded incident was an elevated error rate during a deployment.'],
  ['Dashboard · Operational','No active issues. The last recorded incident affected sign-in for eight minutes.'],
  ['Exports · Operational','No active issues. The last recorded incident delayed report downloads.']
 ],'&{border-radius:var(--fx-radius,18px)}& details{border-bottom:1px solid var(--fx-line,#e4e4ea)}')

 // Wide layouts adapt to the embedding container, including narrow gallery cards.
 for(const e of essentials.filter(x=>x.slug==="feature-tiles"||x.slug==="feature-tour"))e.css+="."+e.scope+" details{flex:1 1 10rem}"
})()
