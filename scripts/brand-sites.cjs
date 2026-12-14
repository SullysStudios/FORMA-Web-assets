// Source for the static, editable brand examples. No customer data or network calls.
const fs=require('node:fs')
process.chdir(__dirname+'/../dist')
const read=name=>fs.readFileSync(name,'utf8')
const {essentials,essentialSource,recipes,motionScale}=new Function(['recipes.js','essentials.js','essentials-plus.js'].map(read).join('\n')+'\nreturn {essentials,essentialSource,recipes,motionScale}')()
const sites=[
 ['cinderfig','Cinderfig','Restaurant','solar-horizon','quiet-studio','#241713','#ffaf75',
 'Supper by the embers.','A twelve seat kitchen in a former pottery. One fire, a changing chalkboard and a long table.','See the menu','Reserve seats',
 'Recommended by the fictional Hearth Almanac','The evening',['18:00 · Courtyard aperitif','19:00 · Family style plates','21:00 · Sweets by the kiln'],['12 seats','4 nights a week','1 oak fire'],
 'Tonight’s menu',['Charred pear, rye and chicory|£8','Ember squash, sage butter|£17','Fig leaf ice cream|£7'],
 ['I still think about that burnt pear. · Ali','The cook passed the bread straight from the oven. · Bea'],['Vegetarian options?|The entire menu is vegetarian. Ask before booking about allergens.','When do bookings open?|At noon on the first Sunday of each month.']],
 ['repflint','Repflint','Fitness','bellows','launch-night','#101411','#ccfa65',
 'Lift with intent.','A strength club for first timers. Learn your lifts in small groups, then build a programme you can repeat.','Compare passes','Book a tour',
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
 'Family tickets',['Moon mapping|£12','Planets at dusk|£16','Three week club|£36'],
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
 ['The ferry recordings melted into the bassline. · Ash','The small room was my favourite discovery. · Lin'],['Is there seating?|A seated balcony overlooks the main stage.','What time is last entry?|Doors close at 22:30 for anytime tickets.']]
]

function component(slug,html){
 const item=essentials.find(e=>e.slug===slug)
 return essentialSource({...item,html:item.html.replace(/^(<div [^>]+>).*?(<output .*?$)/s,(_,a,b)=>a+html+b)})
}
const header=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
for(const [slug,name,industry,template,recipe,paper,ink,title,intro,action,cta,proof,feature,list,stats,menu,prices,quotes,faq] of sites){
 const feel=motionScale[recipes[recipe].personality]
 const reviews=component('voices-band',quotes.map((t,i)=>`<article ${i?'hidden':''}>“${t.split(' · ')[0]}” <br>${t.split(' · ')[1]}</article>`).join('')+'<button type="button">Previous</button><button type="button">Next</button>')
 const questions=component('questions-band',faq.map(q=>`<details><summary>${q.split('|')[0]}</summary><p>${q.split('|')[1]}</p></details>`).join(''))
 const mail='hello@'+slug+'.invalid'
 const document=`${header}<title>${name} · ${industry}</title>
<meta name="description" content="${intro}">
<link rel="stylesheet" href="site.css">
<style>:root{--paper:${paper};--ink:${ink};--fx-paper:var(--paper);--fx-ink:var(--ink);--fx-accent:var(--ink);--fx-line:color-mix(in srgb,var(--ink) 36%,transparent);--fx-dur:${feel.durations[1]}ms;--fx-spring:cubic-bezier(${feel.spring});--fx-ease:cubic-bezier(${feel.easing})}</style>
<script defer src="../element.js"></script></head>
<body class="${slug}"><header><a href="#start" class="word">${name}</a><nav aria-label="Page"><a href="#offer">${menu}</a><a href="#questions">FAQ</a></nav></header>
<main id="start"><div class="hero"><div class="intro">
<small>${industry} &nbsp; / &nbsp; ${name}</small><h1>${title}</h1><p>${intro}</p><a class="cta" href="#offer">${action} ↓</a></div>
<div class="art"><forma-motion template="${template}" config='{"tint":"${ink}","motion":0,"interactive":false,"speed":0.72}' role="group" aria-label="Abstract motion for ${name}"></forma-motion><span aria-hidden="true">${({cinderfig:"☼",repflint:"↗",relayfern:"⇄",oddpleat:"◩",littleorbitry:"✧",reedmews:"⌂",velvetchalk:"❀",phasequay:"≋"})[slug]}</span></div></div>
<p class="proof">${proof}</p>
<section><h2>${feature}</h2><ol>${list.map((t,i)=>`<li><b>0${i+1}</b>${t}</li>`).join('')}</ol></section>
<ul class="stats">${stats.map(t=>`<li><strong>${t.split(' ')[0]}</strong>${t.slice(t.indexOf(' '))}</li>`).join('')}</ul>
<section id="offer"><h2>${menu}</h2><p>Choose an option to include in your email.</p><dl>${prices.map(t=>`<div><dt><button type="button" aria-pressed="false">${t.split('|')[0]}</button></dt><dd>${t.split('|')[1]}</dd></div>`).join('')}</dl><output aria-live="polite"></output></section>
<div class="pair"><section><h2>In their words</h2>${reviews}</section>
<section id="questions"><h2>Questions</h2>${questions}</section></div>
<section class="end"><h2>${cta}</h2><p>Tell us what you’re interested in and which dates suit you.</p><a class="cta" href="mailto:${mail}?subject=${encodeURIComponent(cta)}">${mail} ↗</a></section></main>
<footer>${name} · Fictional demo, sample prices and reviews. Replace the email before publishing. <a href="#start">Back to top ↑</a></footer>
<script>
const contact=document.querySelector('.end a'),base=contact.href
const choices=document.querySelectorAll('dt button')
for(const button of choices)button.onclick=()=>{
 const active=button.getAttribute('aria-pressed')!=='true'
 for(const other of choices)other.setAttribute('aria-pressed',String(active&&other===button))
 const message=active?'Interested in '+button.textContent+' · '+button.closest('dt').nextElementSibling.textContent:''
 contact.href=base+(active?'&body='+encodeURIComponent(message):'')
 document.querySelector('#offer output').textContent=message||'Selection cleared'
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
if(!reduced.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(!reduced.matches)target.classList.add('arrive')
 }))
 document.querySelectorAll('main section, .stats li').forEach(el=>observer.observe(el))
}
</script></body></html>`
 fs.writeFileSync('brands/'+slug+'.html',document)
}
fs.writeFileSync('brands.html',header+`<title>Brand templates · Forma</title><meta name="description" content="Brand-style motion templates built with Forma: study a site collection, then open it in the composer or download it.">
<link rel="stylesheet" href="brands/site.css"></head><body class="catalogue">
<header><a class="word" href="library.html">Forma</a><a href="essentials.html">Essentials ↗</a></header>
<main><small>Site collection / 01</small><h1>Brand templates</h1><p>Explore a live site or save an editable HTML file with its motion built in. Replace the fictional details before publishing.</p>
<div class="previews">${sites.map(([slug,name,industry,template,,,ink])=>`<article style="--ink:${ink}"><small>${industry}</small><h2>${name}</h2>
<div class="preview"><iframe loading="lazy" title="${name} live site" src="brands/${slug}.html"></iframe></div>
<a href="brands/${slug}.html">Open site ↗</a> <button type="button" data-site="${slug}" data-motion="${template}" aria-label="Use this · ${name}">Use this ↓</button><output></output></article>`).join('')}</div></main>
<script src="brands/download.js"></script><script src="sitenav.js"></script></body></html>`)

