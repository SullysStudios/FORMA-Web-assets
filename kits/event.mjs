import {esc} from './util.mjs'
import {field,submit} from './forms.mjs'
const acts=[['Ines Marlow','Opening set','IM'],['The Long Table','Live supper session','LT'],['Oko & Dune','Closing sound bath','OD']]
const days=[['Friday','18:00|Doors and welcome drinks;19:00|Ines Marlow, opening set;20:30|Supper at the long table;22:00|Late bar and records'],['Saturday','11:00|Market opens;14:00|Maker talks in the barn;18:00|The Long Table, live;21:00|Oko & Dune, closing set']]
export default {
 slug:'event',hero:true,title:'Event',blurb:'A poster-style event page: big dates, ticket-stub RSVP, tabbed schedule, line-up and calendar download.',
 chrome:'bare',inNav:false,forms:true,essentials:['countdown','tab-indicator','accordion','field-validate','submit-states'],
 css:`.kit-event main{background:var(--fx-paper)}
.ev-bar{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;padding:1rem clamp(1.25rem,5vw,4rem);border-bottom:1.5px solid var(--fx-ink)}
.ev-bar a{color:var(--fx-ink);font-weight:700;text-decoration:none}.ev-bar nav{display:flex;gap:1.2rem;flex-wrap:wrap}.ev-bar nav a{display:inline-flex;align-items:center;min-height:2.75rem;font-weight:600;text-decoration:underline}
.ev-hero{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(1.5rem,4vw,4rem);padding:clamp(2rem,6vw,5rem) clamp(1.25rem,5vw,4rem);background:var(--fx-ink);color:var(--fx-paper);position:relative;isolation:isolate;overflow:hidden;border-bottom:.9rem solid var(--fx-accent)}
.ev-hero::after{content:"";z-index:-1;position:absolute;right:-8rem;bottom:-12rem;width:32rem;height:32rem;border-radius:50%;border:2px solid currentColor;opacity:.25;box-shadow:0 0 0 3rem #fff0,0 0 0 3.1rem currentColor}
.ev-date{font:900 clamp(3.4rem,13vw,10rem)/.86 system-ui,sans-serif;letter-spacing:-.07em;text-transform:uppercase}
.ev-date span{display:block;margin-top:.12em;padding-top:.06em;border-top:.09em solid var(--fx-accent)}
.ev-hero .k-eyebrow{margin-bottom:1.8rem;color:var(--fx-paper)}
.ev-hero p{max-width:30rem;font-size:1.2rem;margin:1.5rem 0 0}
.ev-hero .fx-cd{margin-top:2rem;color:var(--fx-paper)}.ev-hero .fx-cd>span{background:transparent;border-color:var(--fx-paper);color:var(--fx-paper);min-width:4.2rem}.ev-hero .fx-cd small{color:var(--fx-paper)}
.ev-stub .fx-field-msg{min-height:1.1rem;margin-top:.1rem;font-size:.8rem}
.ev-stub{position:relative;align-self:start;background:var(--fx-paper);color:var(--fx-ink);padding:1.8rem;border-radius:18px;--n:.9rem;-webkit-mask:radial-gradient(circle var(--n) at 0 38%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle var(--n) at 100% 38%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle var(--n) at 0 38%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle var(--n) at 100% 38%,#0000 98%,#000) right/51% 100% no-repeat;z-index:1}
.ev-stub h2{font-size:1.7rem;margin-bottom:.4rem}.ev-stub p{margin:0 0 1rem;font-size:1rem;color:var(--fx-muted)!important}
.ev-stub .k-form{display:grid}.ev-stub .fx-field{width:100%}.ev-stub .fx-submit-btn{width:100%}
.ev-stub select{height:3.4rem;border:1.5px solid var(--fx-line);border-radius:14px;padding:0 1rem;background:var(--fx-paper);color:var(--fx-ink);font:inherit}
.ev-stub label.ev-sel{display:grid;gap:.3rem;font-size:.85rem;color:var(--fx-muted)}
.ev-stage{padding:clamp(1.5rem,4vw,3rem) clamp(1.25rem,5vw,4rem) 0}
.ev-sec{padding:clamp(2.5rem,6vw,5rem) clamp(1.25rem,5vw,4rem);border-bottom:1.5px solid var(--fx-ink)}
.ev-sec>h2{font-size:clamp(1.8rem,4vw,3rem);margin-bottom:1.6rem}
.ev-sched{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:2rem}
.kit-event .fx-tabs{width:100%}
.kit-event .fx-tabs [role=tab]{font-size:1.1rem;padding:.9rem 1.2rem}
.ev-times{margin:0;padding:0;list-style:none;max-width:44rem}
.ev-times li{display:grid;grid-template-columns:5rem 1fr;gap:1rem;padding:.9rem 0;border-bottom:1px dashed var(--fx-line);font-size:1.1rem}
.ev-times time{font:700 1rem ui-monospace,monospace;color:var(--fx-muted)}
.ev-acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:1.2rem;margin:0;padding:0;list-style:none}
.ev-acts li{display:grid;gap:.3rem;padding:1.2rem;border:1.5px solid var(--fx-ink);border-radius:18px}
.ev-acts i{display:grid;place-items:center;width:100%;aspect-ratio:3/2;margin-bottom:.8rem;border-radius:12px;background:linear-gradient(135deg,var(--fx-accent),color-mix(in srgb,var(--fx-accent) 30%,var(--fx-paper)));color:var(--fx-paper);font:900 3rem system-ui;font-style:normal;letter-spacing:-.06em}
.ev-acts b{font-size:1.25rem}.ev-acts span{color:var(--fx-muted)}
.ev-venue{display:grid;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr));gap:2rem}
.ev-venue address{font-style:normal;font-size:1.3rem;line-height:1.5}
.ev-cal{margin-top:1.2rem}
.kit-event .fx-acc{width:min(100%,46rem)}
.kit-event footer{border-top:0}
@media(max-width:760px){.ev-hero{grid-template-columns:minmax(0,1fr)}.ev-sched{grid-template-columns:minmax(0,1fr)}.ev-hero .fx-cd{gap:.4rem}.ev-hero .fx-cd>span{min-width:0;flex:1}}`,
 body:({site,until,hero})=>{
  const d=new Date(until+'T00:00:00Z')
  const f=x=>x.toISOString().slice(0,10).replace(/-/g,'')
  const month=d.toLocaleString('en-GB',{month:'long',timeZone:'UTC'}),day=d.getUTCDate()
  const ics=encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lissome//Event kit//EN','BEGIN:VEVENT','UID:'+f(d)+'@event-kit','DTSTAMP:'+f(d)+'T000000Z','DTSTART:'+f(d)+'T180000Z','DTEND:'+f(new Date(d.getTime()+864e5))+'T230000Z','SUMMARY:'+site+' event weekend','LOCATION:The Maltings\\, 12 Quay Road\\, Harbourside AB1 2CD','END:VEVENT','END:VCALENDAR'].join('\r\n'))
  const tab=(i,[name,rows])=>`<div role="tabpanel" id="ev-p${i}" aria-labelledby="ev-t${i}" tabindex="0"${i?' hidden':''}><ul class="ev-times">${rows.split(';').map(r=>{const[t,w]=r.split('|');return `<li><time>${t}</time><span>${esc(w)}</span></li>`}).join('')}</ul></div>`
  return `<main id="main">
<header class="ev-bar"><a href="index.html">${site}</a><nav aria-label="On this page"><a href="#schedule">Schedule</a><a href="#lineup">Line-up</a><a href="#venue">Venue</a></nav></header>
<section class="ev-hero" aria-labelledby="ev-h">
<div><p class="k-eyebrow">${esc(site)} presents</p><h1 id="ev-h" class="ev-date">${day}&ndash;${day+1}<span>${esc(month)}</span></h1>
<p>Two days of food, records and makers in a converted malt house. Small crowds, long tables, no queues.</p>
<div class="fx-cd" data-fx="countdown" data-until="${esc(until)}T18:00:00Z" role="group" aria-label="Time until doors open"><span><b data-u="d">00</b><small>days</small></span><span><b data-u="h">00</b><small>hours</small></span><span><b data-u="m">00</b><small>mins</small></span><span><b data-u="s">00</b><small>secs</small></span><p class="fx-sr" aria-live="polite"></p></div></div>
<div class="ev-stub"><h2>Save your seat</h2><p>Free entry. RSVP so we can set enough tables.</p>
<form class="k-form" data-kit-form data-endpoint="" data-thanks="You&rsquo;re on the guest list." novalidate>${field('ev-name','Your name',{type:'text',name:'name',autocomplete:'name',error:'Please enter your name.'})}${field('ev-email','Email address')}<label class="ev-sel">Guests<select name="guests" aria-label="Number of guests"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>${submit('RSVP')}<p data-kit-result role="status" hidden></p></form></div>
</section>
${hero?`<div class="ev-stage"><div class="k-stage">${hero}</div></div>`:''}
<section class="ev-sec" id="schedule" aria-labelledby="ev-s"><h2 id="ev-s">Schedule</h2>
<div class="fx-tabs" data-fx="tab-indicator"><div role="tablist" aria-label="Event day">${days.map(([n],i)=>`<button role="tab" type="button" aria-selected="${i?'false':'true'}" aria-controls="ev-p${i}" id="ev-t${i}"${i?' tabindex="-1"':''}>${n}</button>`).join('')}<span class="fx-tabs-bar" aria-hidden="true"></span></div>${days.map((x,i)=>tab(i,x)).join('')}</div></section>
<section class="ev-sec" id="lineup" aria-labelledby="ev-l"><h2 id="ev-l">Line-up</h2><ul class="ev-acts">${acts.map(([n,r,m])=>`<li><i aria-hidden="true">${m}</i><b>${esc(n)}</b><span>${esc(r)}</span></li>`).join('')}</ul></section>
<section class="ev-sec" id="venue" aria-labelledby="ev-v"><h2 id="ev-v">Venue</h2><div class="ev-venue"><div><address>The Maltings<br>12 Quay Road<br>Harbourside, AB1 2CD</address><p><a class="k-btn ev-cal" href="data:text/calendar;charset=utf-8,${ics}" download="event.ics">Add to calendar</a></p></div>
<div class="fx-acc" data-fx="accordion"><details><summary>Is it accessible?</summary><div><p>Yes. Step-free entry, seated areas and a quiet room throughout both days.</p></div></details><details><summary>Can I bring children?</summary><div><p>Daytime on Saturday is family friendly. Evenings are 18+.</p></div></details><details><summary>How do I get there?</summary><div><p>Seven minutes from the station. Bike parking is free.</p></div></details></div></div></section>
</main>`}
}
