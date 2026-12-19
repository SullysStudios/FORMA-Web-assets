// Source for the static, editable brand examples. No customer data or network calls.
const fs=require('node:fs')
process.chdir(__dirname+'/../dist')
const read=name=>fs.readFileSync(name,'utf8')
const {essentials,essentialSource,recipes,motionScale}=new Function(['recipes.js','essentials.js','essentials-plus.js'].map(read).join('\n')+'\nreturn {essentials,essentialSource,recipes,motionScale}')()
const sites=[
 ['cinderfig','Cinderfig','Restaurant','solar-horizon','quiet-studio','#241713','#ffaf75',
 'Supper by the embers.','A twelve seat kitchen in a former pottery. One fire, a changing chalkboard and a long table.','See the menu','Request a table',
 'Recommended by the fictional Hearth Almanac','The evening',['Courtyard aperitif','Family style plates','Sweets by the kiln'],['12 seats','4 nights a week','1 oak fire'],
 'Tonight’s menu',['Charred pear, rye and chicory|£8','Ember squash, sage butter|£17','Fig leaf ice cream|£7'],
 ['I still think about that burnt pear. · Ali','The cook passed the bread straight from the oven. · Bea'],['Vegetarian options?|The entire menu is vegetarian. Ask before booking about allergens.','When do bookings open?|At noon on the first Sunday of each month.']],
 ['repflint','Repflint','Fitness','bellows','launch-night','#101411','#ccfa65',
 'Lift with intent.','A strength club for first timers. Learn your lifts in small groups, then build a programme you can repeat.','Compare passes','Request a session',
 'Built with the North Yard coaching collective','First week',['Meet your coach','Choose a training block','Log your first set'],['6 per group','45 minute sessions','3 coached lifts'],
 'Training passes',['Intro session|£10','Four sessions|£48','Open gym per month|£64'],
 ['My first session started with an empty bar. · Jay','I know what to do when I train alone now. · Mel'],['Do I need kit?|Bring flat shoes, water and a towel.','Can I pause?|Freeze your membership for up to a month.']],
 ['relayfern','Relayfern','SaaS','orbital-core','clear-clinic','#0c1a20','#84ebde',
 'The next shift starts here.','Give incoming teams a short, searchable handover. Every open task has an owner and a due time.','Compare plans','Request a demo',
 'In use at fictional teams Elm Transit and Grove Works','From desk to desk',['Collect notes from the floor','Flag blockers before clock out','Confirm receipt on the next shift'],['14 day trial','5 guest seats','90 day history'],
 'Monthly plans',['One team|£18','Three teams|£42','Unlimited guests|£79'],
 ['Monday starts with a list I can trust. · Jai','Our night crew finally sees the context. · Rae'],['Can I export?|Download notes as CSV at any time.','Do guests need a seat?|Read only guests are free within your allowance.']],
 ['oddpleat','Odd Pleat','Design studio','mobius-fold','quiet-studio','#18151f','#d6bdff',
 'Print that folds into space.','An independent type and exhibition practice. We take paper experiments from desk models to full scale installations.','View commissions','Send a brief',
 'Exhibiting at the fictional Parcel Room','Selected work',['Margin 08 · A folding field guide','Slipcase · Modular exhibition walls','Tuck · A typeface cut from card'],['24 editions','8 installations','2 makers'],
 'Commission guide',['Poster edition|From £380','Editorial system|From £900','Exhibition identity|From £2,400'],
 ['The signage became part of the show. · Paz','The smallest fold made the cover work. · Ed'],['Do you work remotely?|Yes. We post physical proofs before production.','Who arranges printing?|We can coordinate with your printer or ours.']],
 ['littleorbitry','Little Orbitry','Education','spiral-galaxy','weekend-club','#171b38','#ffe795',
 'Look up after school.','Join a family astronomy class. Build a star dial and map the night sky from your own window.','Choose a class','Ask about places',
 'A programme by the fictional Skylight Learning Circle','Inside the class',['Find north without a phone','Turn a paper star dial','Keep a seven night moon diary'],['8 families','60 minutes','1 take home kit'],
 'Family tickets',['Sat 2 · Moon mapping|£12','Sat 9 · Planets at dusk|£16','Sat 16, 23 & 30 · Three week club|£36'],
 ['We found the same stars from our garden. · Uma','The paper dial lives by the window. · Kit'],['What ages?|Activities suit ages eight and up with an adult.','What if it rains?|We use the indoor sky projector.']],
 ['reedmews','Reed Mews','Real estate','mist-forest','clear-clinic','#13221e','#e0e5bd',
 'A quieter side of town.','Courtyard homes beside the towpath. Compare floor plans and arrange a guided visit to the show flat.','View homes','Request a viewing',
 'A fictional residential collection by Larch Fold','Around the courtyard',['Secure cycle store','Shared roof garden','Step free entrance'],['18 homes','2 courtyards','6 min to rail'],
 'Available homes',['Studio · 39 m²|£875 pcm','One bed · 54 m²|£1,100 pcm','Two bed · 72 m²|£1,450 pcm'],
 ['The kitchen gets the early light. · Sal','I can walk to work along the canal. · Joe'],['Are pets welcome?|Ask the letting team about individual homes.','What is included?|Rent includes access to communal spaces. Bills are separate.']],
 ['velvetchalk','Velvet Chalk','Salon','ribbon-bloom','quiet-studio','#291922','#ffc7d9',
 'A cut that grows with you.','One chair, a quiet appointment and a shape designed around the way your hair dries at home.','View services','Request a time',
 'Independent chair at the fictional Peach Arcade','Your appointment',['Talk through your routine','Shape and finish','Take home a styling card'],['1 private chair','75 minute cut','2 late nights'],
 'Service menu',['Fringe refresh|£12','Wash and shape|£52','Restyle|£70'],
 ['I can do the finish myself in ten minutes. · Yas','No rush, just a thoughtful cut. · Dev'],['Can I book a quiet visit?|Mention it in your request. We keep conversation to the consultation.','How do I reschedule?|Email the studio at least a day before.']],
 ['phasequay','Phase Quay','Live music','plasma-rings','launch-night','#100f1c','#ff9777',
 'Bass on the water.','18 September · Dock Hall. A one night relay of live electronics, field recordings and a closing vinyl set.','Find tickets','Request tickets',
 'Curated by the fictional Canal Signal collective','Running order',['19:30 · Kite Dial','21:00 · Faint Ferry','23:00 · Mira Wharf'],['3 live sets','2 rooms','1 night'],
 'Ticket desk',['Early entry before 20:00|£12','Anytime|£19','Group of four|£64'],
 ['The ferry recordings melted into the bassline. · Ash','The small room was my favourite discovery. · Lin'],['Is there seating?|A seated balcony overlooks the main stage.','What time is last entry?|Anytime and group tickets allow entry until 22:30. Early entry closes at 20:00.']]
]

function component(slug,html){
 const item=essentials.find(e=>e.slug===slug)
 return essentialSource({...item,html:item.html.replace(/^(<div [^>]+>).*?(<output .*?$)/s,(_,a,b)=>a+html+b)})
}
// Render only the selected site's markup and behaviour into its offline file.
const select=(id,label,values)=>`<label>${label}<select id="${id}">${values.map(v=>`<option>${v}</option>`).join('')}</select></label>`
const group=(title,content)=>`<section><h2>${title}</h2>${content}</section>`
const columns=(a,b)=>`<div class="spread">${a}${b}</div>`
const heading=(text,sub)=>`<div class="chapter"><small>${sub}</small><h2>${text}</h2></div>`

function activate(update){
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const choices=all('dt button'),contact=$('.end a'),base=contact.href
 const value=id=>$('#'+id).value
 let index=0
 function refresh(){
  const choice=choices[index]
  choices.forEach(b=>b.setAttribute('aria-pressed',String(choice===b)))
  const label=choice.textContent+' · '+choice.closest('dt').nextElementSibling.textContent
  const extra=update({$,all,value,index})
  const message=[label,extra].filter(Boolean).join(' — ')
  for(const a of all('[data-enquire]'))a.href=base+'&body='+encodeURIComponent(message)
  const receipt=$('#receipt')
  receipt.textContent=message
  receipt.classList.remove('stamp')
  void receipt.offsetWidth
  receipt.classList.add('stamp')
 }
 choices.forEach((b,i)=>b.onclick=()=>{index=i;refresh()})
 for(const field of all('main select,main input'))field.onchange=refresh
 refresh()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(!reduced.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return
   observer.unobserve(target)
   if(!reduced.matches)target.classList.add('arrive')
  }))
  all('main section, .stats li').forEach(el=>observer.observe(el))
 }
}

const journeys={
 cinderfig({offer,features,stats,proof,receipt}){
  const table=`<aside class="slip">${heading('Join the table','Sittings / Thu–Sun')}
  ${select('night','Evening',['Thursday','Friday','Saturday','Sunday'])}
  ${select('sitting','Sitting',['18:00','20:30'])}${select('party','Seats',[1,2,3,4,5,6])}
  <p>Pick a dish to ask the kitchen about. We’ll confirm your table by email.</p>${receipt}</aside>`
  return {action:'Plan your evening',body:columns(offer,table)+proof+features+stats,
   update:({value})=>value('night')+' at '+value('sitting')+' · Party of '+value('party')}
 },
 repflint({offer,features,stats,proof,receipt}){
  const classes=[['Mon','07:30','First lifts','Beginner'],['Tue','18:00','Barbell club','Intermediate'],['Thu','17:30','Squat workshop','Beginner'],['Sat','10:30','Strength circuit','Intermediate']]
  const timetable=`<section id="schedule">${heading('Pick a session','The training week')}
   ${select('level','Training level',['All levels','Beginner','Intermediate'])}
   <div class="sessions">${classes.map(([day,time,name,level],i)=>`<label data-level="${level}"><input type="radio" name="session" value="${day} ${time} · ${name}" ${i?'':'checked'}><b>${day} ${time}</b><span>${name}<small>${level}</small></span></label>`).join('')}</div></section>`
  return {action:'See the timetable',anchor:'schedule',body:stats+columns(timetable,'<div>'+offer+receipt+'</div>')+features+proof,
   update:({$,all,value})=>{
    const rows=all('[data-level]')
    for(const row of rows)row.hidden=value('level')!=='All levels'&&value('level')!==row.dataset.level
    if($('input:checked').closest('label').hidden)rows.find(r=>!r.hidden).querySelector('input').checked=true
    return $('input:checked').value
   }}
 },
 relayfern({offer,features,stats,proof,receipt}){
  const board=`<section id="handover" class="board">${heading('Evening handover','Try the demo / Grove Works')}
  <output id="openCount"></output><progress max="3" value="0" aria-label="Tasks acknowledged"></progress>
  ${['Confirm collection window|Mila · 17:00','Check stock in bay 4|Jan · 17:30','Share closing notes|Lee · 18:00'].map(row=>`<label><input type="checkbox"><span>${row.split('|')[0]}<small>${row.split('|')[1]}</small></span></label>`).join('')}
  <p>Tick a task to acknowledge it. Changes stay in this preview.</p></section>`
  return {action:'Try a handover',anchor:'handover',body:columns(board,features)+proof+offer+receipt+stats,
   update:({$,all})=>{
    const total=all('#handover input').length,done=all('#handover :checked').length
    $('progress').value=done
    $('#openCount').textContent=done===total?'Shift ready to close':(total-done)+' outstanding'
    return 'Product demonstration'
   }}
 },
 oddpleat({offer,stats,proof,receipt,list}){
  const work=group('Selected work',`<div class="editions">${list.map((name,i)=>`<button type="button" data-case="${i}" aria-haspopup="dialog"><span class="print p${i}" aria-hidden="true"><i>${['08','S','Tt'][i]}</i></span>${name} ↗</button>`).join('')}</div>
  <dialog aria-label="Project details"><button type="button">Close project</button><div></div><h3></h3><p></p></dialog>`)
  return {action:'Explore projects',anchor:'projects',body:`<div id="projects">${work}</div>`+stats+columns(offer,receipt)+proof,
   update:({$,all})=>{
    const modal=$('dialog')
    all('[data-case]').forEach((button,i)=>button.onclick=()=>{
     modal.querySelector('div').replaceChildren(button.querySelector('.print').cloneNode(true))
     modal.querySelector('h3').textContent=button.lastChild.textContent
     modal.querySelector('p').textContent=[
      'A pocket guide for a canal trail. Eight concertina folds let walkers read one landmark at a time or unfold the whole route.',
      'A touring exhibition needed a room inside a room. Twelve slotted card walls pack flat and rebuild without adhesive.',
      'The letters began as paper cuts. A family of folded counters unifies the poster alphabet and the smaller programme headings.'
     ][i]
     modal.onclose=()=>button.focus({preventScroll:true})
     modal.querySelector('button').onclick=()=>modal.close()
     modal.showModal()
    })
    return 'Commission enquiry'
   }}
 },
 littleorbitry({features,stats,proof,receipt,offer}){
  const dial=`<aside class="sky">${heading('Your moon dial','At the window / activity 01')}
   <div class="moon" aria-hidden="true"></div>
   ${select('phase','Choose a phase',['First quarter','Full moon','Last quarter'])}
   <p id="activity"></p></aside>`
  return {action:'See family dates',anchor:'calendar',body:`<div id="calendar">${heading('Autumn sky club','Family calendar / October 2027')}<p>For children aged eight and over with an adult. In wet weather we use our indoor sky projector.</p>
  ${columns('<div>'+offer+receipt+'</div>',dial)}</div>`+features+stats+proof,
   update:({$,value})=>{
    const phase=$('#phase').selectedIndex
    $('.moon').dataset.phase=phase
    $('#activity').textContent=['Sketch the bright right half. Mark the straight edge where day meets night.','Find the dark patches on the full Moon. Draw the largest three.','Draw the bright left half. Compare it with your first quarter sketch.'][phase]
    return 'Family ticket · '+value('phase')+' activity'
   }}
 },
 reedmews({offer,features,stats,proof,receipt}){
  const plans=[
   [['Living / sleep','5 × 5 m',0,0,5,5],['Kitchen','4 × 2 m',5,0,4,2],['Bath','2 × 3 m',5,2,2,3]],
   [['Living','6 × 5 m',0,0,6,5],['Bedroom','4 × 4 m',6,0,4,4],['Bath','4 × 2 m',6,4,4,2]],
   [['Living','6 × 6 m',0,0,6,6],['Bed 1','4 × 4 m',6,0,4,4],['Bed 2','4 × 3 m',6,4,4,3],['Bath','2 × 4 m',10,0,2,4]]
  ]
  const drawings=plans.map(rooms=>`<figure hidden><svg viewBox="-4 -4 368 222" aria-hidden="true">${rooms.map(([name,size,x,y,w,h])=>`<rect x="${30*x}" y="${30*y}" width="${30*w}" height="${30*h}" fill="${x?'#dbe4d2':'#fcf7eb'}" stroke="#1b4233" stroke-width="2"/><g text-anchor="middle" font-size="11" fill="#13221e" transform="translate(${30*x+15*w} ${30*y+15*h})"><text>${name}</text><text y="15">${size}</text></g>`).join('')}</svg><figcaption>${rooms.map(([n,d])=>n+' '+d).join(' · ')}</figcaption></figure>`).join('')
  return {action:'Compare layouts',body:columns(offer,`<aside class="plans"><small>Room areas / illustrative</small>${drawings}${select('visit','Viewing',['Weekday','Weekend'])}${receipt}</aside>`)+proof+stats+features,
   update:({all,index,value})=>{
    all('.plans figure').forEach((fig,i)=>fig.hidden=i!==index)
    return value('visit')+' viewing'
   }}
 },
 velvetchalk({offer,features,stats,proof,receipt}){
  const card=`<aside class="mirror">${heading('Your visit','One chair / one appointment')}
  <strong id="duration"></strong>${select('slot','Time of day',['Morning','Afternoon','Evening'])}
  <label><input type="checkbox" id="quiet"> Quiet appointment</label>
  <p>We’ll agree the cut together, then keep conversation to a minimum if you prefer.</p>${receipt}</aside>`
  return {action:'Choose your visit',body:proof+columns(offer,card)+features+stats,
   update:({$,value,index})=>{
    const time=[20,75,100][index]+' minutes'
    $('#duration').textContent=time
    return [time,value('slot'),$('#quiet').checked?'Quiet appointment':'Standard appointment'].join(' · ')
   }}
 },
 phasequay({offer,features,stats,proof,receipt}){
  const box=`<div class="ticket">${offer}${select('qty','Quantity',[1,2,3,4])}<output id="total"></output>${receipt}</div>`
  return {action:'Line-up and tickets',anchor:'doors',body:`<div id="doors">${columns(features,box)}</div>`+stats+proof,
   update:({$,value,index})=>{
    const n=Number(value('qty')),guests=n*(index===2?4:1)
    const total=Number($('dt button[aria-pressed=true]').closest('dt').nextElementSibling.textContent.slice(1))*n
    const text=guests+' attending · £'+total+' total · '+(index===0?'Enter before 20:00':'Last entry 22:30')
    $('#total').textContent=text
    return text
   }}
 }
}


const header=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
const previewLinks={}
for(const [slug,name,industry,template,recipe,paper,ink,title,intro,,cta,proof,feature,list,stats,menu,prices,quotes,faq] of sites){
 const feel=motionScale[recipes[recipe].personality]
 const reviews=component('voices-band',quotes.map((t,i)=>`<article ${i?'hidden':''}>“${t.split(' · ')[0]}” <br>${t.split(' · ')[1]}</article>`).join('')+'<button type="button">Previous</button><button type="button">Next</button>')
 const questions=component('questions-band',faq.map(q=>`<details><summary>${q.split('|')[0]}</summary><p>${q.split('|')[1]}</p></details>`).join(''))
 const mail='hello@'+slug+'.invalid'
 const href='mailto:'+mail+'?subject='+encodeURIComponent(cta)
 const offer=`<section id="offer"><h2>${menu}</h2><dl>${prices.map(t=>`<div><dt><button type="button" aria-pressed="false">${t.split('|')[0]}</button></dt><dd>${t.split('|')[1]}</dd></div>`).join('')}</dl></section>`
 const features=group(feature,`<ol>${list.map((t,i)=>`<li><b>0${i+1}</b>${t}</li>`).join('')}</ol>`)
 const receipt=`<div class="receipt"><small>Enquiry preview</small><output id="receipt"></output><a class="cta" data-enquire href="${href}">${cta} ↗</a><small>Demo · Opens an email draft</small></div>`
 const journey=journeys[slug]({offer,features,receipt,list,proof:`<p class="proof">${proof}</p>`,
  stats:`<ul class="stats">${stats.map(t=>`<li><strong>${t.split(' ')[0]}</strong>${t.slice(t.indexOf(' '))}</li>`).join('')}</ul>`})
 const anchor=journey.anchor||'offer'
 previewLinks[slug]={anchor,label:journey.action}
 const theme=({oddpleat:['#f7f3ed','#31234b'],reedmews:['#f4f1e7','#163e34'],velvetchalk:['#fff1ed','#662943'],relayfern:['#eff7f7','#0b4847']})[slug]||[paper,ink]


 const document=`${header}<title>${name} · ${industry}</title>
<meta name="description" content="${intro}">
<link rel="stylesheet" href="site.css">
<style>:root{--paper:${theme[0]};--ink:${theme[1]};--fx-paper:var(--paper);--fx-ink:var(--ink);--fx-accent:var(--ink);--fx-line:color-mix(in srgb,var(--ink) 36%,transparent);--fx-dur:${feel.durations[1]}ms;--fx-spring:cubic-bezier(${feel.spring});--fx-ease:cubic-bezier(${feel.easing})}</style>
<script defer src="../element.js"></script></head>
<body class="${slug}"><header><a href="#start" class="word">${name}</a><nav aria-label="Page"><a href="#${anchor}">${journey.action}</a><a href="#questions">FAQ</a></nav></header>
<main id="start"><div class="hero"><div class="intro">
<small>${industry} &nbsp; / &nbsp; ${name}</small><h1>${title}</h1><p>${intro}</p><a class="cta" href="#${anchor}">${journey.action} ↓</a></div>
<div class="art"><forma-motion template="${template}" config='{"tint":"${ink}","motion":0,"interactive":false,"speed":0.72}' role="group" aria-label="Abstract motion for ${name}"></forma-motion><span aria-hidden="true">${({cinderfig:"☼",repflint:"↗",relayfern:"⇄",oddpleat:"◩",littleorbitry:"✧",reedmews:"⌂",velvetchalk:"❀",phasequay:"≋"})[slug]}</span></div></div>
${journey.body}
<div class="pair"><section><h2>In their words</h2>${reviews}</section>
<section id="questions"><h2>Questions</h2>${questions}</section></div>
<section class="end"><h2>${cta}</h2><p>Your choices are included in the email draft.</p><a class="cta" data-enquire href="${href}">${mail} ↗</a></section></main>
<footer>${name} · Fictional demo, sample prices and reviews. Replace the email before publishing. <a href="#start">Back to top ↑</a></footer>
<script>
;(${activate})(${journey.update})
</script></body></html>`
 fs.writeFileSync('brands/'+slug+'.html',document)
}
fs.writeFileSync('brands.html',header+`<title>Brand templates · Lissome</title><meta name="description" content="Brand-style motion templates built with Lissome: study a site collection, then open it in the composer or download it.">
<link rel="stylesheet" href="brands/site.css"></head><body class="catalogue">
<header><a class="word" href="library.html">Lissome</a><a href="essentials.html">Essentials ↗</a></header>
<main><small>Site collection / 02</small><h1>Brand templates</h1><p>Jump to a working feature inside each preview. Choose “Use this” to download a single editable HTML file with its animation built in. Replace the sample details before publishing.</p>
<div class="previews">${sites.map(([slug,name,industry,template,,,ink])=>`<article style="--ink:${ink}"><small>${industry}</small><h2>${name}</h2>
<nav aria-label="${name} preview"><a href="brands/${slug}.html#start" target="frame-${slug}">Intro</a><a href="brands/${slug}.html#${previewLinks[slug].anchor}" target="frame-${slug}">${previewLinks[slug].label} ↓</a></nav>
<div class="preview"><iframe name="frame-${slug}" loading="lazy" title="${name} live site" src="brands/${slug}.html"></iframe></div>
<a aria-label="Open site · ${name}" href="brands/${slug}.html">Open site ↗</a> <button type="button" data-site="${slug}" data-motion="${template}" aria-label="Use this · ${name}">Use this ↓</button><output></output></article>`).join('')}</div></main>
<script src="brands/download.js"></script><script src="sitenav.js"></script></body></html>`)

