// Each installer is serialised with its own markup. Keep callbacks free of outer bindings.
;(()=>{
 const groups=['Buttons & micro-interactions','Data & stats','Navigation','Content blocks','Page sections']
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
   '&{padding:1.25rem;border-radius:0;background:var(--fx-paper,#fff);border:0;border-left:4px solid var(--fx-accent,#7452ef)}& h3{font-size:1.7em}& form button{background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}'
  ][group]
  const quiet=['bottom-dock','period-switch','page-morph','order-steps','locale-change','partner-wall','story-shift','session-prices','impact-band','leader-sort','bar-race','sales-funnel','quote-wheel','review-stack','project-history','feature-tiles','read-rest','release-notes','feature-tour','voices-band','questions-band','people-band'].includes(slug)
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
  add(0,slug,name,tip,button(a,'aria-pressed="false" data-off="'+a+'" data-on="'+z+'"'),({b:[el],say})=>{
   el.onclick=()=>{const on=el.getAttribute('aria-pressed')==='false';el.setAttribute('aria-pressed',on);el.textContent=on?el.dataset.on:el.dataset.off;say(el.textContent,el)}
  },'& button:before{content:"＋";display:inline-block;margin-right:.5em;transition:transform var(--fx-dur,320ms) var(--fx-spring,ease)}& [aria-pressed=true]:before{transform:rotate(135deg)}')
 }
 toggle('follow-morph','Follow morph','Follow','Following','Toggle a subscription without losing focus.')
 add(0,'remove-undo','Delete with undo','Remove a row and recover it without a timer.','<p>Draft proposal</p>'+button('Delete'),({b,one,say})=>{
  b[0].onclick=()=>{const p=one('p');p.hidden=!p.hidden;b[0].textContent=p.hidden?'Undo':'Delete';say(p.hidden?'Draft removed':'Draft recovered',b[0])}
 })
 choice('rating-burst','Rate this visit',['1','2','3','4','5'],['1 of 5 · Poor','2 of 5 · Fair','3 of 5 · Good','4 of 5 · Great','5 of 5 · Excellent'])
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
 add(1,'week-heat','Week heatmap','Inspect the busiest days without relying on colour.',[3,8,2,5,9,7,1].map((v,i)=>button(['Mo','Tu','We','Th','Fr','Sa','Su'][i]+' '+v,'style="box-shadow:inset 0 -'+v+'px var(--fx-accent,#7452ef)"')).join(''),({b,say})=>b.forEach(el=>el.onclick=()=>say(el.textContent+' visits · peak 9',el)))
 add(1,'kpi-delta','Revenue change','Switch between gross and net against last month.',section('£1,240','Gross · up 24%')+button('Show net'),({one,b,say})=>{
  let net=false;b[0].onclick=()=>{net=!net;one('h3').textContent=net?'£840':'£1,240';one('p').textContent=net?'Net · down 16%':'Gross · up 24%';b[0].textContent=net?'Show gross':'Show net';say('Previous month £1,000',one('h3'))}
 })
 add(1,'spark-compare','Trend comparison','Inspect weekly readings against a dashed baseline.','<svg aria-hidden="true" viewBox="0 0 120 50"><path d="M5 35L40 17L75 24L110 8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 26L40 28L75 14L110 18" fill="none" stroke="currentColor" stroke-dasharray="4"/><circle r="4" fill="var(--fx-accent,#7452ef)"/></svg><input type="range" min="1" max="4" value="1" aria-label="Week">',({one,say})=>{
  const f=one('input');f.oninput=()=>{const i=f.value-1,y=[35,17,24,8][i];one('circle').style.transform='translate('+(5+i*35)+'px,'+y+'px)';say('Week '+f.value+' · '+(50-y)+' vs '+[24,22,36,32][i])};f.oninput()
 },'& circle{transition:transform var(--fx-dur,320ms)}')
 add(1,'milestone-track','Milestones','Toggle each task to recalculate completion.','<progress max="3" value="0" aria-label="Project completion"></progress>'+buttons('Brief','Build','Review'),({b,one,say})=>{
  b.forEach(el=>{el.setAttribute('aria-pressed','false');el.onclick=()=>{el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');const n=b.filter(x=>x.getAttribute('aria-pressed')==='true').length;one('progress').value=n;say(n===3?'Ready to ship':n+' of 3 complete')}})
 })
 add(1,'trail-pins','Route pins','Choose a stop along the walking route.','<figure aria-label="Riverside walk">'+buttons('Pier','Mill','Lock')+'</figure>',({b,say})=>b.forEach((el,i)=>el.onclick=()=>say(el.textContent+' · '+[0,12,27][i]+' min from start',el)),'& figure{height:11rem;background:linear-gradient(153deg,transparent 44%,#77bddd77 45% 55%,transparent 56%),repeating-linear-gradient(50deg,transparent 0 20px,#80808026 21px 22px);position:relative}& button{position:absolute;bottom:4%;left:2%}& button:nth-child(2){bottom:35%;left:35%}& button:last-child{bottom:65%;left:auto;right:1%}')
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
  ['mobile-drawer','Menu drawer','<nav aria-label="Account">'+buttons('Orders','Returns','Settings')+'</nav>'],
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
   },slug==='mobile-drawer'?'& dialog{margin:0;height:100dvh;max-height:none;width:min(85vw,21rem)}& nav button{display:block;width:100%;margin-bottom:.6rem}':'& dialog button{margin:.3rem}')
 }
 add(2,'intent-menu','Product mega menu','Dwell to open or activate the summary. Escape dismisses.',
  '<details><summary>Products</summary>'+section('For teams','Shared workspaces and permissions')+buttons('Workspaces','Billing')+'</details>',({one,b,say})=>{
   const d=one('details');let t
   d.onpointerenter=e=>{if(e.pointerType==='mouse')t=setTimeout(()=>d.open=true,260)}
   d.onpointerleave=()=>clearTimeout(t);d.ontoggle=()=>{clearTimeout(t);say(d.open?'Products expanded':'Products closed')}
   d.onkeydown=e=>{if(e.key==='Escape'){d.open=false;one('summary').focus()}}
   b.forEach(el=>el.onclick=()=>{one('p').textContent=el===b[0]?'Invite collaborators by email.':'Manage seats and download invoices.';say(el.textContent)})
  })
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
 switcher(2,'page-morph','Result pages',[['1','01 Cedar · 02 Pine'],['2','03 Elm · 04 Ash'],['3','05 Oak · 06 Beech']])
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
 add(3,'faq-filter','Searchable answers','Search questions and answers together.','<input type="search" aria-label="Find answers" placeholder="Search answers">'+['Shipping · Two working days','Returns · Within 30 days','Repairs · Parts included'].map(t=>'<p>'+t+'</p>').join(''),({one,all,say})=>{
  const f=one('input');f.oninput=()=>{let n=0;for(const p of all('p')){p.hidden=!p.textContent.toLowerCase().includes(f.value.trim().toLowerCase());if(!p.hidden)n++}say(n?n+' answers':'No results. Try shipping.')}
 })
 disclosures(3,'feature-tiles','Feature grid',[['Sync','Pick up on another device.'],['Share','Send a read only link.'],['Restore','Roll back any edit.'],['Archive','Keep a private copy.']])
 switcher(3,'partner-wall','Partner wall',[['ELL / O','Identity · 2024'],['Nøra 7','Print · 2025'],['KIVV','Digital · 2026']])
 rotate(3,'review-stack','Client stack',['“The proofs came in a day.” · Kim','“A perfect match for the paper.” · Lou'])
 switcher(3,'story-shift','Before and after',[['Before','Four queues and a 26 minute wait.'],['After','One numbered ticket and a 6 minute wait.']])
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
 rotate(4,'people-band','Meet the team',['Ada · Letterpress tutor · Fridays','Rae · Paper maker · Tuesdays','Jo · Studio technician · Saturdays'])
 for(const [slug,title,copy] of [
  ['mail-signup','Studio newsletter','Monthly print techniques and new dates.'],
  ['contact-panel','Contact the studio','Ask about group bookings.'],
  ['opening-list','Opening soon','Hear when the second studio opens.']
 ]){
  add(4,slug,title,'Validate locally and prepare an email in your mail app.',section(title,copy)+'<form><input name="email" type="email" required autocomplete="email" aria-label="Your email" placeholder="Email">'+(slug==='contact-panel'?'<textarea name="message" required aria-label="Question" placeholder="Your question"></textarea>':'')+button('Prepare email')+'</form><a hidden>Open email app</a>',({one,b,say})=>{
   const form=one('form'),link=one('a')
   form.oninput=()=>link.hidden=true
   b[0].onclick=()=>form.requestSubmit()
   form.onsubmit=e=>{
    e.preventDefault()
    link.href='mailto:studio@example.invalid?subject='+encodeURIComponent(one('h3').textContent)+'&body='+encodeURIComponent([...new FormData(form).values()].join('\n'))
    link.hidden=false;say('Draft ready. Send it from your email app.');link.focus()
   }
  },'& form{display:grid;gap:.6rem}')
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
 // Wide layouts adapt to the embedding container, including narrow gallery cards.
 for(const e of essentials.filter(x=>x.slug==="feature-tiles"||x.slug==="feature-tour"))e.css+="."+e.scope+" details{flex:1 1 10rem}"
})()
