(()=>{const cues={"5":"*Reveal","6":"*Reveal","7":"*Reveal","8":"*Sweep","9":"*Sweep","10":"*Granular","11":"Tap","12":"*Ripple","14":"*Reveal","16":"*Select","23":"Select","24":"Select","45":"*Reveal","46":"*Reveal","47":"*Tick","48":"*Sweep","49":"*Sweep","50":"*Sweep","53":"*Impact","54":"Ripple","55":"Select","57":"Select","64":"Select","65":"Select","66":"Select","76":"Tap","77":"Success","78":"Toggle","81":"Success","94":"*Reveal","95":"*Reveal","96":"*Reveal","97":"*Reveal","98":"*Reveal","99":"*Reveal","100":"*Reveal","101":"*Reveal","103":"*Reveal","104":"*Reveal","107":"*Sweep","108":"*Sweep","109":"*Sweep","110":"*Sweep","119":"*Panel","122":"*Alert","124":"Panel","125":"Success","149":"*Ripple","151":"*Impact","153":"*Impact","154":"*Impact","155":"*Impact","156":"*Pluck","157":"*Impact","160":"*Ripple","161":"*Impact","162":"*Impact","172":"*Reveal","174":"*Tick","175":"*Reveal","177":"*Granular","178":"*Tick","180":"*Granular","181":"*Sweep","182":"*Sweep","183":"*Sweep","184":"*Sweep","185":"*Sweep","186":"*Ripple","187":"*Granular","188":"*Ripple","189":"*Sweep","190":"*Granular","191":"*Sweep","192":"*Sweep","201":"Select","204":"Select","215":"Pop","216":"Tap","217":"Toggle","218":"Success","219":"Select","220":"Success","221":"Success","222":"Panel","223":"Select","224":"*Reveal","225":"*Reveal","226":"*Reveal","227":"Select","228":"*Reveal","232":"*Reveal","233":"*Reveal","234":"Select","235":"Select","236":"Select","submit-states":"Success","copy-confirm":"Success","toast":"Alert","field-validate":"Success","count-up":"*Reveal","sparkline":"*Reveal","bar-reveal":"*Reveal","countdown":"*Alert","tab-indicator":"Select","mobile-drawer":"Select","intent-menu":"Panel","page-morph":"Select","fold-rail":"Panel","expand-find":"Panel","bottom-dock":"Select","period-switch":"Select","order-steps":"Select","locale-change":"Select","command-search":"Panel","accordion":"Panel","add-to-cart":"Success","price-toggle":"Select","like-burst":"Pop","star-rating":"Select","compare-slider":"*Select","magnetic":"Tap","motion-toggle":"Toggle","view-transition":"Tap","hold-confirm":"Success","basket-morph":"Success","split-export":"Success","echo-tap":"Ripple","copy-diff":"Success","rating-burst":"Select","remove-undo":"Remove","step-quantity":"Select","magnet-cluster":"Select","follow-morph":"Toggle","pin-toggle":"Toggle","watch-toggle":"Toggle","size-fit":"Select","delivery-window":"Select","spark-compare":"*Select","milestone-track":"Select","target-clock":"*Alert","goal-gauge":"*Select","donut-fill":"*Select","story-shift":"*Select","zoom-print":"Panel","invite-band":"Success","launch-reminder":"Success","session-prices":"Select","mail-signup":"Success","contact-panel":"Success","opening-list":"Success","otp-code":"Success","file-drop":"Success","step-form":"Success","inline-edit":"Success","offline-banner":"Alert","save-state":"Success","session-warning":"Alert","variant-swatch":"Select","discount-reveal":"Success","checkout-steps":"Success","reaction-bar":"Pop","snap-carousel":"Select","reorder-list":"Select","sort-table":"Select","lightbox":"Panel","mega-menu":"Panel","swipe-dismiss":"Remove"}
const key='lissome.sound.1', opt={on:false,music:6,effects:15,mode:'Auto'}
try{Object.assign(opt,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
document.body.append(host)
root.innerHTML=`<style>
:host{position:fixed;bottom:max(10px,env(safe-area-inset-bottom));right:12px;z-index:9999;font:14px system-ui;color:white;color-scheme:dark}
button,select,section{background:#19191f;color:white;border:1px solid #53535d;border-radius:14px;font:inherit;padding:10px}
button{cursor:pointer}button:hover{background:#343442}
section{position:absolute;bottom:48px;right:0;width:min(245px,75vw);box-shadow:0 10px 40px #0006;padding:16px}
label{display:block;margin:12px 0}input,select{display:block;width:100%;accent-color:#b8a1ff;margin:6px 0}output{float:right}
</style><button aria-expanded="false"></button><section hidden><button id="power"></button>
<label>Music <output></output><input type="range" max="100" name="music"></label>
<label>Effects <output></output><input type="range" max="100" name="effects"></label>
<label>Performance<select><option>Auto</option><option>Battery saver</option><option>High quality</option></select></label>
<button id="listen" hidden>Preview sound</button><small role="status"></small></section>`
const q=s=>root.querySelector(s),panel=q('section'),trigger=q('button')
let ctx,bed,fx,last=-Infinity,duck=false,voices=[]
function save(){try{localStorage.setItem(key,JSON.stringify(opt))}catch{}}
function mix(){
 trigger.textContent=opt.on?'♫ Sound on':'♫ Sound off'
 q('#power').textContent=opt.on?'Mute all':'Enable sound'
 if(!ctx)return
 const active=opt.on&&!document.hidden
 bed.gain.setTargetAtTime(active&&!duck?opt.music/100:0,ctx.currentTime,.16)
 fx.gain.setTargetAtTime(active?opt.effects/100:0,ctx.currentTime,.01)
 if(!active)setTimeout(()=>{if(!opt.on||document.hidden)ctx.suspend().catch(()=>{})},700)
}
function unlock(){
 if(!opt.on||document.hidden||(!opt.music&&!opt.effects))return
 try{
 if(!ctx){
 ctx=new AudioContext()
 bed=ctx.createGain();fx=ctx.createGain()
 bed.gain.value=fx.gain.value=0
 bed.connect(ctx.destination);fx.connect(ctx.destination)
 mix()
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>q('small').textContent=' Tap Enable sound to retry.')
 if(opt.music&&!bed.started){
 bed.started=true
 // Slow, interlocking sine voices. The modulation cycles repeat after 72 seconds.
 ;[146.83,220,277.18,329.63,440,493.88,659.25].forEach((freq,i)=>{
 const o=ctx.createOscillator(),volume=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain()
 o.frequency.value=freq
 lfo.frequency.value=(i+2)/72
 volume.gain.value=depth.gain.value=.063/(1+i*.42)
 lfo.connect(depth).connect(volume.gain);o.connect(volume).connect(bed)
 lfo.start();o.start()
 })
 }
 }catch{q('small').textContent=' Audio unavailable on this browser.'}
}
function play(name){
 if(!name||!opt.on||!opt.effects||document.hidden||duck||!ctx)return
 const now=ctx.currentTime
 if(now-last<.12)return
 last=now
 const [f,end,d,second]=({
 Tap:[520,260,.06],Select:[770,600,.08],Toggle:[420,700,.11],Panel:[240,390,.16],
 Sweep:[180,560,.23],Ripple:[620,240,.21],Reveal:[440,440,.27,659],Success:[554,554,.28,830],
 Error:[390,340,.19,260],Alert:[659,659,.22,587],Pop:[280,790,.12],Impact:[190,75,.13],
 Granular:[890,125,.15],Remove:[510,210,.13],Tick:[940,610,.07],Pluck:[330,325,.21]
 })[name]||[500,320,.07]
 function note(hz,to,t){
 voices=voices.filter(v=>v.end>now)
 if(voices.length>=3)voices.shift().o.stop()
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=['Impact','Pluck','Tick','Granular'].includes(name)?'triangle':'sine'
 o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(fx);o.start(t);o.stop(t+d);voices.push({o,end:t+d})
 }
 note(f,end,now);if(second)note(second,second,now+.075)
}
function show(open){
 panel.hidden=!open;trigger.setAttribute('aria-expanded',open)
 const cue=document.querySelector('#scene')&&typeof state!=='undefined'&&cues[state.id]
 q('#listen').hidden=!cue||!opt.on
 q('#listen').onclick=()=>play(cue.replace('*',''))
}
trigger.onclick=()=>show(panel.hidden)
document.addEventListener('pointerdown',e=>{if(e.target!==host)show(false)})
host.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);trigger.focus()}})
q('#power').onclick=()=>{opt.on=!opt.on;unlock();mix();save();show(true);play('Toggle')}
for(const input of root.querySelectorAll('input')){
 const out=input.previousElementSibling
 input.value=opt[input.name];out.value=input.value+'%'
 input.oninput=()=>{opt[input.name]=+input.value;out.value=input.value+'%';unlock();mix();save()}
 input.onchange=()=>{if(input.name==='effects')play('Select')}
}
q('select').value=opt.mode
q('select').onchange=e=>{opt.mode=e.target.value;save();dispatchEvent(new Event('lissome-quality'))}
mix()
document.addEventListener('visibilitychange',()=>{if(ctx&&!document.hidden)unlock();mix()})
for(const type of ['click','keydown'])document.addEventListener(type,e=>{if(e.isTrusted&&e.type==='click'||e.key==='Enter'||e.key===' ')unlock()},true)
window.lissomeCue=play
const submit=document.querySelector('[data-fx="submit-states"]')
if(submit)new MutationObserver(()=>{
 if(submit.dataset.state==='done')play('Success')
 if(submit.dataset.state==='error')play('Error')
}).observe(submit,{attributes:true,attributeFilter:['data-state']})
const copyStatus=document.querySelector('#copy-confirm .stage [role=status]')
if(copyStatus)new MutationObserver(()=>{
 if(copyStatus.textContent)play(copyStatus.textContent.includes('Copied')?'Success':'Error')
}).observe(copyStatus,{childList:true})
document.addEventListener('focusout',e=>{
 if(e.target.matches('#fx-field-email')&&e.target.value)setTimeout(()=>play(e.target.getAttribute('aria-invalid')==='true'?'Error':'Success'),0)
})
window.lissomeAction=id=>{const c=cues[id];if(c&&!c.startsWith("*")&&c!=="Success")play(c)}
document.addEventListener('click',e=>{
 if(!e.isTrusted||e.target===host)return
 if(e.target.id==='scene'&&typeof state!=='undefined'&&[11,54,76,216].includes(state.id))window.lissomeAction(state.id)
 const b=e.target.closest('button,summary,[role=button],a[download]')
 if(!b||b.matches(':disabled,[aria-disabled=true]'))return
 const card=b.closest('article.card'),id=card?.id
 if(id==='audio-scrubber'||b.matches('button[data-label][aria-pressed]')){
 const refresh=()=>{
   duck=b.getAttribute('aria-pressed')==='true'||b.textContent.trim()==='Pause'
   mix()
   if(!duck)watch.disconnect()
  }
  const watch=new MutationObserver(refresh)
  watch.observe(b,{attributes:true,attributeFilter:['aria-pressed'],childList:true})
  refresh()
 return
 }
 if(b.dataset.audition){play(b.dataset.audition);return}
 if(card&&b.closest('.stage')){
 const cue=cues[id]
 if(cue&&!cue.startsWith('*')&&cue!=='Success'&&!b.closest('[aria-disabled=true]'))play(cue)
 return
 }
 if(b.closest('#moods,.tile,[data-recipe]'))play('Select')
 else if(b.matches('#pause,#play'))play('Toggle')
 else if(b.matches('#undo,#redo,#add,#addLayer'))play('Tap')
 else if(b.matches('#delete,#remove'))play('Remove')
 else if(b.matches('a[download]'))play('Tap')
})
document.addEventListener('fx-change',e=>{
 const id=e.target.closest('article')?.id
 if(!opt.on||!cues[id]||cues[id].startsWith('*')||!e.target.getClientRects().length)return
 if(/failed|invalid|incorrect|wrong|unable|try again/i.test(e.detail))play('Error')
 else if(/copied|saved|received|added|prepared|downloaded|archived|restored|complete|applied|in bag/i.test(e.detail))play('Success')
})
if(document.querySelector('#grid'))for(const [id,cue] of Object.entries(cues)){
 const footer=document.getElementById(id)?.querySelector('footer')
 if(!footer||!cue.startsWith('*')||/^\d/.test(id))continue
 const b=document.createElement('button');b.className='act';b.textContent='Preview sound';b.dataset.audition=cue.slice(1)
 b.onclick=()=>{if(!opt.on){show(true);q('#power').focus()}}
 footer.append(b)
}
})()
