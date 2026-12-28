// Lissome Essentials: working interface components with motion.
// Real HTML (not canvas), keyboard accessible, no dependencies, a few KB each.
// Every component reads shared variables, so one change restyles them all:
//   --fx-accent --fx-ink --fx-muted --fx-line --fx-paper --fx-dur --fx-ease --fx-spring --fx-success --fx-danger
// Shape and type variables, all optional (each has the previous look as its default):
//   --fx-radius (cards)  --fx-card-pad  --fx-card-bg  --fx-card-ink  --fx-card-width  --fx-card-ratio (tilt card)
//   --fx-heading-size  --fx-heading-max  --fx-heading-font  (split heading)
//   --fx-reveal-width  --fx-reveal-gap  --fx-reveal-min  --fx-weight (reveal list)
// Every component honours prefers-reduced-motion and a site switch: <html data-motion="reduce">.

const essentialGroups=['Feedback & forms','Loading','Numbers & data','Navigation','Reveal & content','Shop & social','Pointer & attention','Site-wide']
const A='var(--fx-accent,#6d4aff)',INK='var(--fx-ink,#17171c)',MUTED='var(--fx-muted,#6b6b78)',LINE='var(--fx-line,#e4e4ea)',PAPER='var(--fx-paper,#fff)'
const D='var(--fx-dur,320ms)',EZ='var(--fx-ease,cubic-bezier(.2,0,0,1))',SP='var(--fx-spring,cubic-bezier(.34,1.56,.64,1))'
const OK='var(--fx-success,#1f9d61)',BAD='var(--fx-danger,#d23c3c)'
const OKT=`color-mix(in srgb,${OK} 70%,${INK})`
const SR='.fx-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}\n'
const FOCUS=`outline:3px solid ${A};outline-offset:3px`
// Scroll effects are shown inside their own scroll box in the gallery. Components find it by data-fx-scroller.
const scrollDemo=(label,inner)=>`<div class="fx-demo-scroll" data-fx-scroller tabindex="0" role="region" aria-label="Scrollable demo: ${label}"><p>Scroll this box.</p>${inner}<p style="height:12rem"></p></div>`
const stackHTML=`<div class="fx-stack" data-fx="section-stack"><section><small>Step 1</small><h3>Discover</h3><p>Ask the people who will use it what they need.</p><a href="#">Read about research</a></section><section><small>Step 2</small><h3>Design</h3><p>Sketch the flow and try it on a phone.</p><a href="#">See the sketches</a></section><section><small>Step 3</small><h3>Launch</h3><p>Ship a small version, then improve it.</p><a href="#">Read the plan</a></section></div>`
const parallaxHTML=`<div class="fx-plx" data-fx="parallax-layers"><svg style="--depth:-.8" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="240" fill="#2b2765"/><circle cx="292" cy="96" r="24" fill="#ffd27a"/></svg><svg style="--depth:-.35" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 164Q70 116 150 152T300 134T400 148V240H0Z" fill="#45409a"/></svg><svg style="--depth:.2" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 200Q90 160 190 192T400 184V240H0Z" fill="#17153b"/></svg><div style="--depth:.6"><h3>Depth in layers</h3><p>Three speeds, one scene.</p></div></div>`

const essentials=[
// ───────────── Feedback & forms
{slug:'submit-states',name:'Submit button states',group:'Feedback & forms',scope:'fx-submit',
 summary:'One button for the whole request: sending, sent or failed, announced to screen readers.',
 api:'Add data-manual, then call button.fxState("loading" | "done" | "error" | "").',
 html:`<span class="fx-submit"><button type="button" class="fx-submit-btn" data-fx="submit-states"><span class="fx-submit-label">Send message</span><span class="fx-submit-spin" aria-hidden="true"></span><svg class="fx-submit-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><span class="fx-sr" role="status"></span></span>`,
 css:SR+`.fx-submit{display:inline-flex;position:relative}
.fx-submit-btn{display:inline-grid;place-items:center;min-width:11rem;height:3rem;padding:0 1.5rem;border:0;border-radius:999px;background:${A};color:#fff;font:inherit;font-weight:600;cursor:pointer;transition:background ${D} ${EZ},transform 160ms ${EZ}}
.fx-submit-btn>*{grid-area:1/1}
.fx-submit-btn:active{transform:scale(.97)}
.fx-submit-btn:focus-visible{${FOCUS}}
.fx-submit-label{transition:opacity 200ms,transform ${D} ${EZ}}
.fx-submit-spin{width:1.25rem;height:1.25rem;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;opacity:0;animation:fx-submit-spin .8s linear infinite;transition:opacity 200ms}
.fx-submit-tick{width:1.5rem;height:1.5rem;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;opacity:0}
.fx-submit-btn[data-state=loading]{cursor:progress}
.fx-submit-btn[data-state=loading] .fx-submit-label,.fx-submit-btn[data-state=done] .fx-submit-label{opacity:0;transform:translateY(-6px)}
.fx-submit-btn[data-state=loading] .fx-submit-spin{opacity:1}
.fx-submit-btn[data-state=done]{background:${OK}}
.fx-submit-btn[data-state=done] .fx-submit-tick{opacity:1;stroke-dashoffset:0;transition:stroke-dashoffset 420ms ${EZ} 80ms}
.fx-submit-btn[data-state=error]{background:${BAD};animation:fx-submit-shake 420ms ${EZ}}
@keyframes fx-submit-spin{to{transform:rotate(1turn)}}
@keyframes fx-submit-shake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}`,
 js:`document.querySelectorAll('[data-fx="submit-states"]').forEach(function(b){
 if(b.fxState)return
 var live=b.parentNode.querySelector('[role=status]'),tries=0
 var words={loading:b.dataset.loading||'Sending…',done:b.dataset.done||'Sent',error:b.dataset.error||'Something went wrong. Please try again.'}
 b.fxState=function(s){
  b.dataset.state=s||'';b.setAttribute('aria-busy',s==='loading'?'true':'false');live.textContent=words[s]||''
  if(s==='done'||s==='error')setTimeout(function(){if(b.dataset.state===s)b.fxState('')},2400)
 }
 if(!b.hasAttribute('data-manual'))b.addEventListener('click',function(){
  if(b.dataset.state)return
  b.fxState('loading');tries++
  setTimeout(function(){b.fxState(tries%3===0?'error':'done')},1200)
 })
})`},

{slug:'copy-confirm',name:'Copy with confirmation',group:'Feedback & forms',scope:'fx-copy',
 summary:'Copies text to the clipboard and morphs to "Copied", with a spoken confirmation.',
 api:'Set data-copy="text", or data-target="#id" to copy an element\'s text.',
 html:`<span class="fx-copy"><code class="fx-copy-code">npm run dev</code><button type="button" class="fx-copy-btn" data-fx="copy-confirm" data-copy="npm run dev"><span class="fx-copy-a">Copy</span><span class="fx-copy-b" aria-hidden="true">Copied</span></button><span class="fx-sr" role="status"></span></span>`,
 css:SR+`.fx-copy{display:inline-flex;align-items:center;gap:.5rem;padding:.35rem .35rem .35rem .9rem;border:1px solid ${LINE};border-radius:12px;background:${PAPER};color:${INK}}
.fx-copy-code{font:500 .9rem ui-monospace,SFMono-Regular,Menlo,monospace}
.fx-copy-btn{position:relative;display:inline-grid;min-width:5.5rem;height:2.25rem;padding:0 .9rem;border:0;border-radius:9px;background:${INK};color:${PAPER};font:inherit;font-size:.85rem;font-weight:600;cursor:pointer;overflow:hidden}
.fx-copy-btn:focus-visible{${FOCUS}}
.fx-copy-btn>span{grid-area:1/1;align-self:center;transition:transform ${D} ${SP},opacity 200ms}
.fx-copy-b{transform:translateY(120%);opacity:0}
.fx-copy-btn.is-done{color:#fff}
.fx-copy-btn.is-done{background:${OK}}
.fx-copy-btn.is-done .fx-copy-a{transform:translateY(-120%);opacity:0}
.fx-copy-btn.is-done .fx-copy-b{transform:none;opacity:1}`,
 js:`document.querySelectorAll('[data-fx="copy-confirm"]').forEach(function(b){
 if(b.fxReady)return;b.fxReady=1
 var live=b.parentNode.querySelector('[role=status]'),timer
 b.addEventListener('click',function(){
  var t=b.dataset.target&&document.querySelector(b.dataset.target),text=t?t.textContent:b.dataset.copy||''
  var done=function(ok){b.classList.toggle('is-done',ok);if(live)live.textContent=ok?'Copied to clipboard':'Copy failed';clearTimeout(timer);timer=setTimeout(function(){b.classList.remove('is-done');if(live)live.textContent=''},1800)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(function(){done(true)},function(){done(false)})
  else done(false)
 })
})`},

{slug:'toast',name:'Toast notifications',group:'Feedback & forms',scope:'fx-toasts',
 summary:'Stacking notices that slide in, pause while hovered or focused, and can be dismissed.',
 api:'Call fxToast("Saved", {tone: "success" | "error" | "info", time: 4000}).',
 html:`<button type="button" class="fx-toast-demo" data-fx="toast">Show a toast</button>`,
 css:`.fx-toast-demo{height:2.75rem;padding:0 1.2rem;border:1px solid ${LINE};border-radius:999px;background:${PAPER};color:${INK};font:inherit;font-weight:600;cursor:pointer}
.fx-toast-demo:focus-visible{${FOCUS}}
.fx-toasts{position:fixed;z-index:2147483000;right:1rem;bottom:1rem;display:flex;flex-direction:column;gap:.5rem;width:min(22rem,calc(100vw - 2rem));pointer-events:none}
.fx-toast{display:flex;align-items:center;gap:.75rem;padding:.8rem .8rem .8rem 1rem;border-radius:14px;background:${INK};color:${PAPER};box-shadow:0 12px 32px rgba(0,0,0,.22);font-size:.95rem;pointer-events:auto;transform:translateY(12px) scale(.96);opacity:0;transition:transform ${D} ${SP},opacity ${D} ${EZ}}
.fx-toast.is-in{transform:none;opacity:1}
.fx-toast.is-out{transform:translateX(24px);opacity:0}
.fx-toast::before{content:"";flex:none;width:.6rem;height:.6rem;border-radius:50%;background:${A}}
.fx-toast[data-tone=success]::before{background:${OK}}
.fx-toast[data-tone=error]::before{background:${BAD}}
.fx-toast p{margin:0;flex:1}
.fx-toast button{flex:none;width:2rem;height:2rem;border:0;border-radius:8px;background:rgba(127,127,127,.22);color:inherit;font:inherit;cursor:pointer}
.fx-toast button:focus-visible{outline:2px solid currentColor;outline-offset:2px}`,
 js:`if(!window.fxToast){
 var box
 window.fxToast=function(message,o){
  o=o||{}
  if(!box){box=document.createElement('div');box.className='fx-toasts';box.setAttribute('role','region');box.setAttribute('aria-label','Notifications');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  var t=document.createElement('div'),p=document.createElement('p'),x=document.createElement('button'),left=o.time||4000,start,timer
  t.className='fx-toast';t.dataset.tone=o.tone||'info';p.textContent=message;x.type='button';x.setAttribute('aria-label','Dismiss');x.textContent='×'
  t.append(p,x);box.appendChild(t)
  var close=function(){clearTimeout(timer);t.classList.add('is-out');setTimeout(function(){t.remove()},400)}
  var run=function(){start=Date.now();timer=setTimeout(close,left)},hold=function(){clearTimeout(timer);left-=Date.now()-start}
  x.onclick=close;t.addEventListener('mouseenter',hold);t.addEventListener('mouseleave',run);t.addEventListener('focusin',hold);t.addEventListener('focusout',run)
  requestAnimationFrame(function(){requestAnimationFrame(function(){t.classList.add('is-in')})});run()
  return close
 }
}
var n=0,notes=[['Changes saved','success'],['Link copied','info'],['Upload failed. Check your connection.','error']]
document.querySelectorAll('[data-fx="toast"]').forEach(function(b){if(b.fxReady)return;b.fxReady=1;b.addEventListener('click',function(){var m=notes[n++%3];fxToast(m[0],{tone:m[1]})})})`},

{slug:'field-validate',name:'Field with live validation',group:'Feedback & forms',scope:'fx-field',
 summary:'Floating label, a tick when valid, a gentle shake and a clear message when not. Waits until you leave the field.',
 api:'Works with any input that has browser validation (required, type, pattern). Set data-error for a custom message.',
 html:`<div class="fx-field" data-fx="field-validate"><input id="fx-field-email" type="email" required placeholder=" " autocomplete="email" aria-describedby="fx-field-email-msg"><label for="fx-field-email">Email address</label><svg class="fx-field-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><p id="fx-field-email-msg" class="fx-field-msg"></p></div>`,
 css:`.fx-field{position:relative;width:min(100%,20rem);color:${INK}}
.fx-field input{box-sizing:border-box;width:100%;height:3.4rem;padding:1.3rem 2.6rem .4rem .95rem;border:1.5px solid ${LINE};border-radius:12px;background:${PAPER};color:inherit;font:inherit;transition:border-color ${D} ${EZ},box-shadow ${D} ${EZ}}
.fx-field input:focus{outline:none;border-color:${A};box-shadow:0 0 0 4px color-mix(in srgb,${A} 18%,transparent)}
.fx-field label{position:absolute;left:.95rem;top:1.05rem;color:${MUTED};pointer-events:none;transform-origin:left top;transition:transform ${D} ${EZ},color ${D}}
.fx-field input:focus+label,.fx-field input:not(:placeholder-shown)+label{transform:translateY(-.62rem) scale(.78);color:${A}}
.fx-field-tick{position:absolute;right:.9rem;top:1.05rem;width:1.3rem;height:1.3rem;fill:none;stroke:${OK};stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset 420ms ${EZ}}
.fx-field-msg{min-height:1.2rem;margin:.35rem 0 0 .2rem;color:${BAD};font-size:.85rem;opacity:0;transform:translateY(-4px);transition:opacity 200ms,transform ${D} ${EZ}}
.fx-field[data-state=valid] .fx-field-tick{stroke-dashoffset:0}
.fx-field[data-state=valid] input{border-color:${OK}}
.fx-field[data-state=invalid] input{border-color:${BAD}}
.fx-field[data-state=invalid] label{color:${BAD}}
.fx-field[data-state=invalid] .fx-field-msg{opacity:1;transform:none}
.fx-field.is-shake input{animation:fx-field-shake 380ms ${EZ}}
@keyframes fx-field-shake{25%,75%{transform:translateX(-5px)}50%{transform:translateX(5px)}}`,
 js:`document.querySelectorAll('[data-fx="field-validate"]').forEach(function(f){
 if(f.fxReady)return;f.fxReady=1
 var i=f.querySelector('input'),m=f.querySelector('.fx-field-msg'),touched=false
 var check=function(shake){
  if(!touched)return
  var ok=i.checkValidity()&&i.value!==''
  f.dataset.state=ok?'valid':'invalid';i.setAttribute('aria-invalid',ok?'false':'true')
  m.textContent=ok?'':(f.dataset.error||i.validationMessage||'Please check this field')
  if(!ok&&shake){f.classList.remove('is-shake');void f.offsetWidth;f.classList.add('is-shake')}
 }
 i.addEventListener('blur',function(){if(i.value)touched=true;check(true)})
 i.addEventListener('input',function(){check(false)})
})`},

{slug:'password-strength',name:'Password strength meter',group:'Feedback & forms',scope:'fx-pw',
 summary:'A meter that fills and changes colour as the password gets stronger, with a plain-English label.',
 html:`<div class="fx-pw" data-fx="password-strength"><label for="fx-pw-input">Create a password</label><input id="fx-pw-input" type="password" autocomplete="new-password" aria-describedby="fx-pw-label"><div class="fx-pw-bar" aria-hidden="true"><i></i></div><p id="fx-pw-label" class="fx-pw-label" aria-live="polite">Use 12 or more characters</p></div>`,
 css:`.fx-pw{display:grid;gap:.45rem;width:min(100%,20rem);color:${INK}}
.fx-pw label{font-size:.9rem;font-weight:600}
.fx-pw input{height:2.9rem;padding:0 .9rem;border:1.5px solid ${LINE};border-radius:12px;background:${PAPER};color:inherit;font:inherit}
.fx-pw input:focus{outline:none;border-color:${A};box-shadow:0 0 0 4px color-mix(in srgb,${A} 18%,transparent)}
.fx-pw-bar{height:6px;border-radius:99px;background:${LINE};overflow:hidden}
.fx-pw-bar i{display:block;height:100%;width:100%;border-radius:inherit;background:${BAD};transform:scaleX(0);transform-origin:left;transition:transform ${D} ${SP},background ${D}}
.fx-pw[data-level="1"] .fx-pw-bar i{transform:scaleX(.25)}
.fx-pw[data-level="2"] .fx-pw-bar i{transform:scaleX(.5);background:#e08a1e}
.fx-pw[data-level="3"] .fx-pw-bar i{transform:scaleX(.75);background:#b9a400}
.fx-pw[data-level="4"] .fx-pw-bar i{transform:scaleX(1);background:${OK}}
.fx-pw-label{margin:0;color:${MUTED};font-size:.85rem}`,
 js:`document.querySelectorAll('[data-fx="password-strength"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var i=w.querySelector('input'),l=w.querySelector('.fx-pw-label'),names=['Use 12 or more characters','Weak','Fair','Good','Strong']
 i.addEventListener('input',function(){
  var v=i.value,s=0
  if(v.length>=8)s++
  if(v.length>=12)s++
  if(/[a-z]/.test(v)&&/[A-Z]/.test(v))s++
  if(/\\d/.test(v)&&/[^\\w\\s]/.test(v))s++
  if(!v)s=0;else s=Math.max(1,s)
  w.dataset.level=s;l.textContent=s?'Strength: '+names[s]:names[0]
 })
})`},

{slug:'char-counter',name:'Character counter ring',group:'Feedback & forms',scope:'fx-chars',
 summary:'A ring that fills as you type and warns near the limit. Screen readers hear it only at useful moments.',
 html:`<div class="fx-chars" data-fx="char-counter"><label for="fx-chars-text">Short bio</label><textarea id="fx-chars-text" maxlength="160" rows="3"></textarea><div class="fx-chars-foot"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="fx-chars-v" cx="18" cy="18" r="15"/></svg><span class="fx-chars-n" aria-hidden="true">160</span><span class="fx-sr" aria-live="polite"></span></div></div>`,
 css:SR+`.fx-chars{display:grid;gap:.45rem;width:min(100%,22rem);color:${INK}}
.fx-chars label{font-size:.9rem;font-weight:600}
.fx-chars textarea{padding:.75rem .9rem;border:1.5px solid ${LINE};border-radius:12px;background:${PAPER};color:inherit;font:inherit;resize:vertical}
.fx-chars textarea:focus{outline:none;border-color:${A};box-shadow:0 0 0 4px color-mix(in srgb,${A} 18%,transparent)}
.fx-chars-foot{display:flex;align-items:center;justify-content:flex-end;gap:.4rem;font-size:.8rem;color:${MUTED}}
.fx-chars svg{width:1.6rem;height:1.6rem;transform:rotate(-90deg)}
.fx-chars circle{fill:none;stroke:${LINE};stroke-width:4}
.fx-chars .fx-chars-v{stroke:${A};stroke-linecap:round;stroke-dasharray:94.25;stroke-dashoffset:94.25;transition:stroke-dashoffset 200ms ${EZ},stroke ${D}}
.fx-chars[data-state=near] .fx-chars-v{stroke:#e08a1e}
.fx-chars[data-state=full] .fx-chars-v{stroke:${BAD}}
.fx-chars[data-state=full] svg{animation:fx-chars-pop 300ms ${SP}}
@keyframes fx-chars-pop{50%{transform:rotate(-90deg) scale(1.25)}}`,
 js:`document.querySelectorAll('[data-fx="char-counter"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var t=w.querySelector('textarea'),ring=w.querySelector('.fx-chars-v'),n=w.querySelector('.fx-chars-n'),live=w.querySelector('[aria-live]'),max=+t.maxLength||160,said=''
 var up=function(){
  var left=max-t.value.length,state=left<=0?'full':left<=20?'near':''
  ring.style.strokeDashoffset=94.25*(1-Math.min(1,t.value.length/max));n.textContent=left;w.dataset.state=state
  var say=state==='full'?'Character limit reached':state==='near'&&left%10===0?left+' characters left':''
  if(say&&say!==said)live.textContent=say;said=say||said
 }
 t.addEventListener('input',up);up()
})`},

// ───────────── Loading
{slug:'skeleton',name:'Skeleton loading card',group:'Loading',scope:'fx-skel',
 summary:'A calm shimmer that holds the layout while content loads, so nothing jumps.',
 api:'Keep aria-busy="true" while loading; swap in real content and set it to false.',
 html:`<div class="fx-skel" role="status" aria-busy="true"><span class="fx-sr">Loading article</span><div class="fx-skel-img"></div><div class="fx-skel-line" style="width:72%"></div><div class="fx-skel-line"></div><div class="fx-skel-line" style="width:56%"></div></div>`,
 css:SR+`.fx-skel{display:grid;gap:.65rem;width:min(100%,18rem);padding:1rem;border:1px solid ${LINE};border-radius:16px;background:${PAPER}}
.fx-skel>div{border-radius:8px;background:linear-gradient(90deg,${LINE} 0 40%,color-mix(in srgb,${LINE} 40%,#fff) 50%,${LINE} 60% 100%) 0 0/300% 100%;animation:fx-skel 1.6s ${EZ} infinite}
.fx-skel-img{height:8.5rem;border-radius:12px!important}
.fx-skel-line{height:.8rem}
@keyframes fx-skel{from{background-position:100% 0}to{background-position:0 0}}`},

{slug:'progress-ring',name:'Progress ring',group:'Loading',scope:'fx-ring',
 summary:'A determinate ring with the percentage in the middle, exposed as a real progress bar.',
 api:'Call ring.fxSet(0–100). Remove data-demo to stop the demo loop.',
 html:`<div class="fx-ring" data-fx="progress-ring" data-demo role="progressbar" aria-label="Upload progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="fx-ring-v" cx="22" cy="22" r="19"/></svg><span>0%</span></div>`,
 css:`.fx-ring{position:relative;display:grid;place-items:center;width:5.5rem;height:5.5rem;color:${INK}}
.fx-ring svg{position:absolute;inset:0;transform:rotate(-90deg)}
.fx-ring circle{fill:none;stroke:${LINE};stroke-width:4}
.fx-ring .fx-ring-v{stroke:${A};stroke-linecap:round;stroke-dasharray:119.4;stroke-dashoffset:119.4;transition:stroke-dashoffset ${D} ${EZ},stroke ${D}}
.fx-ring span{font-weight:700;font-variant-numeric:tabular-nums}
.fx-ring[aria-valuenow="100"] .fx-ring-v{stroke:${OK}}`,
 js:`document.querySelectorAll('[data-fx="progress-ring"]').forEach(function(r){
 if(r.fxSet)return
 var v=r.querySelector('.fx-ring-v'),s=r.querySelector('span')
 r.fxSet=function(p){p=Math.max(0,Math.min(100,Math.round(p)));v.style.strokeDashoffset=119.4*(1-p/100);s.textContent=p+'%';r.setAttribute('aria-valuenow',p)}
 if(r.hasAttribute('data-demo')){var p=0;setInterval(function(){p=p>=100?0:Math.min(100,p+7+Math.random()*12);r.fxSet(p)},700)}
})`},

{slug:'thinking-dots',name:'AI thinking indicator',group:'Loading',scope:'fx-think',
 summary:'The "assistant is typing" bubble, announced once to screen readers. Pure CSS.',
 html:`<div class="fx-think" role="status"><span class="fx-sr">Assistant is typing</span><i></i><i></i><i></i></div>`,
 css:SR+`.fx-think{display:inline-flex;gap:.3rem;padding:.8rem 1rem;border-radius:18px 18px 18px 6px;background:${LINE}}
.fx-think i{width:.5rem;height:.5rem;border-radius:50%;background:${MUTED};animation:fx-think 1.2s ${EZ} infinite}
.fx-think i:nth-of-type(2){animation-delay:.15s}
.fx-think i:nth-of-type(3){animation-delay:.3s}
@keyframes fx-think{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-5px);opacity:1}}`},

{slug:'top-loader',name:'Page top loader',group:'Loading',scope:'fx-top',
 summary:'A slim bar across the top of the page for route changes and slow requests. Trickles, then completes.',
 api:'fxTopLoader.start() when a request begins, fxTopLoader.done() when it ends.',
 html:`<div class="fx-top" data-fx="top-loader" role="progressbar" aria-label="Page loading" aria-hidden="true"></div>`,
 demo:`<div class="fx-top" data-fx="top-loader" role="progressbar" aria-label="Page loading" aria-hidden="true"></div><button type="button" class="fx-top-demo" onclick="fxTopLoader.start();setTimeout(fxTopLoader.done,1800)">Simulate a page load</button>`,
 css:`.fx-top{position:fixed;z-index:2147483001;top:0;left:0;right:0;height:3px;background:${A};transform:scaleX(0);transform-origin:left;opacity:0;transition:transform ${D} ${EZ},opacity 300ms;box-shadow:0 0 12px ${A}}
.fx-top.is-on{opacity:1}
.fx-top-demo{height:2.75rem;padding:0 1.2rem;border:1px solid ${LINE};border-radius:999px;background:${PAPER};color:${INK};font:inherit;font-weight:600;cursor:pointer}`,
 js:`if(!window.fxTopLoader){
 var p=0,timer,bars=function(){return document.querySelectorAll('[data-fx="top-loader"]')}
 var set=function(v){p=v;bars().forEach(function(b){b.style.transform='scaleX('+p+')'})}
 window.fxTopLoader={
  start:function(){clearInterval(timer);bars().forEach(function(b){b.classList.add('is-on');b.removeAttribute('aria-hidden')});set(.08);timer=setInterval(function(){set(p+(.9-p)*.12)},300)},
  done:function(){clearInterval(timer);set(1);setTimeout(function(){bars().forEach(function(b){b.classList.remove('is-on');b.setAttribute('aria-hidden','true')});setTimeout(function(){set(0)},300)},250)}
 }
}`},

// ───────────── Numbers & data
{slug:'count-up',name:'Count-up number',group:'Numbers & data',scope:'fx-count',
 summary:'Counts up when it scrolls into view. The real number is in the HTML, so search engines and screen readers get it straight away.',
 api:'data-to (number), optional data-prefix, data-suffix, data-decimals.',
 html:`<p class="fx-count"><span data-fx="count-up" data-to="12840" data-suffix="+">12,840+</span><small>teams onboard</small></p>`,
 css:`.fx-count{display:grid;margin:0;color:${INK}}
.fx-count span{font-size:clamp(2.2rem,6vw,3.4rem);font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1}
.fx-count small{color:${MUTED};font-size:.95rem}`,
 js:`document.querySelectorAll('[data-fx="count-up"]').forEach(function(el){
 if(el.fxReady)return;el.fxReady=1
 var to=+el.dataset.to,dec=+(el.dataset.decimals||0),pre=el.dataset.prefix||'',suf=el.dataset.suffix||''
 var fmt=new Intl.NumberFormat(document.documentElement.lang||undefined,{minimumFractionDigits:dec,maximumFractionDigits:dec})
 var show=function(v){el.textContent=pre+fmt.format(v)+suf}
 el.setAttribute('aria-label',pre+fmt.format(to)+suf);show(to)
 if(calm())return
 show(0)
 inView(el,function(){var t0=performance.now(),dur=1400;(function step(now){var k=Math.min(1,(now-t0)/dur);show(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0)})
})`},

{slug:'sparkline',name:'Drawing sparkline',group:'Numbers & data',scope:'fx-spark',
 summary:'A tiny trend line that draws itself in from your own numbers, with a text description for screen readers.',
 api:'data-values="4,6,5,9" and a meaningful aria-label.',
 html:`<figure class="fx-spark"><svg data-fx="sparkline" data-values="4,6,5,9,8,12,11,15,14,19" viewBox="0 0 160 48" role="img" aria-label="Weekly sign-ups rising from 4 to 19"></svg><figcaption>Sign-ups <b>+375%</b></figcaption></figure>`,
 css:`.fx-spark{display:grid;gap:.35rem;width:min(100%,14rem);margin:0;color:${INK}}
.fx-spark svg{width:100%;height:auto;overflow:visible}
.fx-spark .fx-spark-line{fill:none;stroke:${A};stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;transition:stroke-dashoffset 1.2s ${EZ}}
.fx-spark .fx-spark-area{fill:${A};opacity:0;transition:opacity .8s ${EZ} .6s}
.fx-spark .fx-spark-dot{fill:${A};transform-box:fill-box;transform-origin:center;transform:scale(0);transition:transform 400ms ${SP} 1.1s}
.fx-spark.is-in .fx-spark-area{opacity:.12}
.fx-spark.is-in .fx-spark-dot{transform:none}
.fx-spark figcaption{font-size:.85rem;color:${MUTED}}
.fx-spark b{color:${OKT}}`,
 js:`document.querySelectorAll('[data-fx="sparkline"]').forEach(function(svg){
 if(svg.fxReady)return;svg.fxReady=1
 var v=svg.dataset.values.split(',').map(Number),vb=(svg.getAttribute('viewBox')||'0 0 160 48').split(/[ ,]+/).map(Number),w=vb[2],h=vb[3],pad=4
 var lo=Math.min.apply(0,v),hi=Math.max.apply(0,v),x=function(i){return pad+i*(w-pad*2)/(v.length-1)},y=function(n){return h-pad-(n-lo)/((hi-lo)||1)*(h-pad*2)}
 var d=v.map(function(n,i){return(i?'L':'M')+x(i).toFixed(1)+' '+y(n).toFixed(1)}).join(' '),ns='http://www.w3.org/2000/svg'
 var mk=function(tag,cls,attrs){var e=document.createElementNS(ns,tag);e.setAttribute('class',cls);for(var k in attrs)e.setAttribute(k,attrs[k]);svg.appendChild(e);return e}
 mk('path','fx-spark-area',{d:d+' L'+x(v.length-1)+' '+h+' L'+x(0)+' '+h+' Z'})
 var line=mk('path','fx-spark-line',{d:d});mk('circle','fx-spark-dot',{cx:x(v.length-1),cy:y(v[v.length-1]),r:3.5})
 var fig=svg.closest('.fx-spark')||svg,len=line.getTotalLength?line.getTotalLength():400
 if(calm()){fig.classList.add('is-in');return}
 line.style.strokeDasharray=len;line.style.strokeDashoffset=len
 inView(svg,function(){fig.classList.add('is-in');line.style.strokeDashoffset=0})
})`},

{slug:'bar-reveal',name:'Bar chart reveal',group:'Numbers & data',scope:'fx-bars',
 summary:'Horizontal bars that grow in turn when seen. Every label and value is real text.',
 api:'Set --v (0–100) on each item.',
 html:`<ul class="fx-bars" data-fx="bar-reveal" aria-label="Visits by channel"><li style="--v:72"><span>Search</span><b>72%</b></li><li style="--v:48"><span>Social</span><b>48%</b></li><li style="--v:31"><span>Email</span><b>31%</b></li><li style="--v:12"><span>Referral</span><b>12%</b></li></ul>`,
 css:`.fx-bars{display:grid;gap:.6rem;width:min(100%,22rem);margin:0;padding:0;list-style:none;color:${INK}}
.fx-bars li{position:relative;display:flex;justify-content:space-between;padding:.55rem .75rem;border-radius:10px;background:${LINE};overflow:hidden;font-size:.9rem;isolation:isolate}
.fx-bars li::before{content:"";position:absolute;inset:0;z-index:-1;background:color-mix(in srgb,${A} 28%,transparent);transform:scaleX(calc(var(--v)/100));transform-origin:left;transition:transform 900ms ${EZ};transition-delay:calc(var(--i,0)*90ms)}
.fx-bars.is-armed:not(.is-in) li::before{transform:scaleX(0)}
.fx-bars b{font-variant-numeric:tabular-nums}`,
 js:`document.querySelectorAll('[data-fx="bar-reveal"]').forEach(function(l){
 if(l.fxReady)return;l.fxReady=1
 Array.prototype.forEach.call(l.children,function(li,i){li.style.setProperty('--i',i)})
 if(calm())return
 l.classList.add('is-armed');inView(l,function(){l.classList.add('is-in')})
})`},

{slug:'countdown',name:'Countdown timer',group:'Numbers & data',scope:'fx-cd',
 summary:'Days, hours, minutes and seconds to a launch, with digits that tick. Tells screen readers once a minute, not every second.',
 api:'data-until="2027-03-01T09:00:00Z". Without it, the demo counts down three days.',
 html:`<div class="fx-cd" data-fx="countdown"><span><b data-u="d">00</b><small>days</small></span><span><b data-u="h">00</b><small>hours</small></span><span><b data-u="m">00</b><small>mins</small></span><span><b data-u="s">00</b><small>secs</small></span><p class="fx-sr" aria-live="polite"></p></div>`,
 css:SR+`.fx-cd{display:flex;gap:.5rem;color:${INK}}
.fx-cd>span{display:grid;justify-items:center;min-width:4rem;padding:.7rem .5rem;border-radius:14px;background:${PAPER};border:1px solid ${LINE}}
.fx-cd b{font-size:1.9rem;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
.fx-cd b.is-tick{animation:fx-cd-tick 400ms ${SP}}
.fx-cd small{color:${MUTED};font-size:.72rem;text-transform:uppercase;letter-spacing:.08em}
@keyframes fx-cd-tick{from{transform:translateY(-35%);opacity:.2}}`,
 js:`document.querySelectorAll('[data-fx="countdown"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var end=w.dataset.until?Date.parse(w.dataset.until):Date.now()+3*864e5,live=w.querySelector('[aria-live]'),lastMin=-1
 var put=function(u,n){var b=w.querySelector('[data-u="'+u+'"]'),s=String(n).padStart(2,'0');if(b.textContent!==s){b.textContent=s;b.classList.remove('is-tick');void b.offsetWidth;b.classList.add('is-tick')}}
 var tick=function(){
  var t=Math.max(0,end-Date.now()),d=Math.floor(t/864e5),h=Math.floor(t/36e5)%24,m=Math.floor(t/6e4)%60,s=Math.floor(t/1e3)%60
  put('d',d);put('h',h);put('m',m);put('s',s)
  if(m!==lastMin){lastMin=m;live.textContent=t?d+' days, '+h+' hours and '+m+' minutes to go':'We are live'}
  if(!t)clearInterval(id)
 }
 var id=setInterval(tick,1000);tick()
})`},

// ───────────── Navigation
{slug:'scroll-progress',name:'Reading progress bar',group:'Navigation',scope:'fx-prog',
 summary:'A bar that fills as the reader moves through the page or an article.',
 api:'Optional data-target="#article" to measure one element instead of the whole page.',
 html:`<div class="fx-prog" data-fx="scroll-progress" aria-hidden="true"></div>`,
 demo:`<div class="fx-prog" data-fx="scroll-progress" aria-hidden="true"></div><p class="fx-demo-note">Scroll the page. The bar along the very top of your screen is this component.</p>`,
 css:`.fx-prog{position:fixed;z-index:2147482999;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,${A},color-mix(in srgb,${A} 55%,#fff));transform:scaleX(0);transform-origin:left}
@supports (animation-timeline:scroll()){.fx-prog:not([data-target]){animation:fx-prog-fill linear both;animation-timeline:scroll(root)}}
@keyframes fx-prog-fill{to{transform:scaleX(1)}}`,
 js:`document.querySelectorAll('[data-fx="scroll-progress"]').forEach(function(bar){
 if(bar.fxReady)return;bar.fxReady=1
 // Browsers with scroll-driven animations fill the whole-page bar from the CSS alone, off the main thread.
 if(!bar.dataset.target&&window.CSS&&CSS.supports('animation-timeline: scroll()'))return
 var target=bar.dataset.target&&document.querySelector(bar.dataset.target),queued=false
 var up=function(){queued=false
  var k
  if(target){var r=target.getBoundingClientRect();k=(innerHeight-r.top)/(r.height+innerHeight)}
  else{var h=document.documentElement;k=h.scrollTop/((h.scrollHeight-h.clientHeight)||1)}
  bar.style.transform='scaleX('+Math.max(0,Math.min(1,k)).toFixed(4)+')'
 }
 addEventListener('scroll',function(){if(!queued){queued=true;requestAnimationFrame(up)}},{passive:true});addEventListener('resize',up);up()
})`},

{slug:'tab-indicator',name:'Tabs with sliding indicator',group:'Navigation',scope:'fx-tabs',
 summary:'Proper ARIA tabs: arrow keys, Home and End. The underline glides to the chosen tab and panels cross-fade.',
 html:`<div class="fx-tabs" data-fx="tab-indicator"><div role="tablist" aria-label="Plans"><button role="tab" type="button" aria-selected="true" aria-controls="fx-tab-p1" id="fx-tab-1">Overview</button><button role="tab" type="button" aria-selected="false" aria-controls="fx-tab-p2" id="fx-tab-2" tabindex="-1">Features</button><button role="tab" type="button" aria-selected="false" aria-controls="fx-tab-p3" id="fx-tab-3" tabindex="-1">Pricing</button><span class="fx-tabs-bar" aria-hidden="true"></span></div><div role="tabpanel" id="fx-tab-p1" aria-labelledby="fx-tab-1" tabindex="0">Everything in one place, ready in minutes.</div><div role="tabpanel" id="fx-tab-p2" aria-labelledby="fx-tab-2" tabindex="0" hidden>154 templates, 32 essentials, exports for every framework.</div><div role="tabpanel" id="fx-tab-p3" aria-labelledby="fx-tab-3" tabindex="0" hidden>One payment. Yours to keep.</div></div>`,
 css:`.fx-tabs{width:min(100%,24rem);color:${INK}}
.fx-tabs [role=tablist]{position:relative;display:flex;gap:.25rem;border-bottom:1px solid ${LINE}}
.fx-tabs [role=tab]{padding:.75rem .9rem;border:0;background:none;color:${MUTED};font:inherit;font-weight:600;cursor:pointer;transition:color ${D}}
.fx-tabs [role=tab][aria-selected=true]{color:${INK}}
.fx-tabs [role=tab]:focus-visible{${FOCUS};border-radius:8px}
.fx-tabs-bar{position:absolute;left:0;bottom:-1px;height:3px;width:var(--w,0);border-radius:3px;background:${A};transform:translateX(var(--x,0));transition:transform ${D} ${SP},width ${D} ${EZ}}
.fx-tabs [role=tabpanel]{padding:1rem .25rem;animation:fx-tabs-in ${D} ${EZ}}
.fx-tabs [role=tabpanel]:focus-visible{${FOCUS};border-radius:8px}
@keyframes fx-tabs-in{from{opacity:0;transform:translateY(6px)}}`,
 js:`document.querySelectorAll('[data-fx="tab-indicator"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var tabs=Array.prototype.slice.call(w.querySelectorAll('[role=tab]')),bar=w.querySelector('.fx-tabs-bar')
 var place=function(t){bar.style.setProperty('--x',t.offsetLeft+'px');bar.style.setProperty('--w',t.offsetWidth+'px')}
 var pick=function(t,focus){tabs.forEach(function(o){var on=o===t;o.setAttribute('aria-selected',on);o.tabIndex=on?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!on});place(t);if(focus)t.focus()}
 tabs.forEach(function(t,i){
  t.addEventListener('click',function(){pick(t)})
  t.addEventListener('keydown',function(e){var n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(n===undefined)return;e.preventDefault();pick(tabs[(n+tabs.length)%tabs.length],true)})
 })
 var on=tabs.filter(function(t){return t.getAttribute('aria-selected')==='true'})[0]||tabs[0]
 place(on);addEventListener('resize',function(){place(w.querySelector('[aria-selected=true]'))})
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){place(w.querySelector('[aria-selected=true]'))})
})`},

{slug:'shrink-header',name:'Shrinking sticky header',group:'Navigation',scope:'fx-head',
 summary:'A header that tightens and gains a backdrop once you scroll, giving content more room.',
 api:'Watches the window. Put it inside an element with data-fx-scroller to watch that instead.',
 html:`<header class="fx-head" data-fx="shrink-header"><a href="#" class="fx-head-logo">Northlight</a><nav aria-label="Main"><a href="#">Work</a><a href="#">Studio</a><a href="#">Contact</a></nav></header>`,
 demo:`<div class="fx-demo-scroll" data-fx-scroller tabindex="0" aria-label="Scrollable demo page"><header class="fx-head" data-fx="shrink-header"><a href="#" class="fx-head-logo">Northlight</a><nav aria-label="Demo"><a href="#">Work</a><a href="#">Studio</a><a href="#">Contact</a></nav></header><p>Scroll this box.</p><p style="height:500px"></p></div>`,
 css:`.fx-head{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.4rem 1.5rem;color:${INK};transition:padding ${D} ${EZ},background ${D},box-shadow ${D},backdrop-filter ${D}}
.fx-head-logo{font-weight:800;font-size:1.25rem;color:inherit;text-decoration:none;transition:font-size ${D} ${EZ}}
.fx-head nav{display:flex;gap:1rem}
.fx-head nav a{color:inherit;text-decoration:none;font-weight:500}
.fx-head a:focus-visible{${FOCUS};border-radius:6px}
.fx-head.is-compact{padding:.7rem 1.5rem;background:color-mix(in srgb,${PAPER} 82%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 1px 0 ${LINE},0 8px 24px rgba(0,0,0,.06)}
.fx-head.is-compact .fx-head-logo{font-size:1.05rem}`,
 js:`document.querySelectorAll('[data-fx="shrink-header"]').forEach(function(h){
 if(h.fxReady)return;h.fxReady=1
 var s=h.closest('[data-fx-scroller]'),src=s||window,top=function(){return s?s.scrollTop:scrollY}
 var up=function(){h.classList.toggle('is-compact',top()>24)}
 src.addEventListener('scroll',up,{passive:true});up()
})`},

{slug:'back-to-top',name:'Back to top',group:'Navigation',scope:'fx-btt',
 summary:'Appears after a long scroll, shows how far down you are, and takes you back up (instantly if motion is reduced).',
 api:'Watches the window, or the nearest data-fx-scroller.',
 html:`<button type="button" class="fx-btt" data-fx="back-to-top" aria-label="Back to top"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle class="fx-btt-v" cx="20" cy="20" r="18"/><path d="M20 26V14m-6 6 6-6 6 6"/></svg></button>`,
 demo:`<div class="fx-demo-scroll" data-fx-scroller tabindex="0" aria-label="Scrollable demo page"><p>Scroll this box down.</p><p style="height:900px"></p><button type="button" class="fx-btt" data-fx="back-to-top" aria-label="Back to top"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle class="fx-btt-v" cx="20" cy="20" r="18"/><path d="M20 26V14m-6 6 6-6 6 6"/></svg></button></div>`,
 css:`.fx-btt{position:fixed;right:1.25rem;bottom:1.25rem;z-index:20;display:grid;place-items:center;width:3.25rem;height:3.25rem;padding:0;border:0;border-radius:50%;background:${PAPER};color:${INK};box-shadow:0 8px 24px rgba(0,0,0,.14);cursor:pointer;opacity:0;transform:translateY(14px) scale(.9);pointer-events:none;transition:opacity ${D},transform ${D} ${SP}}
[data-fx-scroller] .fx-btt{position:sticky;margin:0 0 .5rem auto}
.fx-btt.is-on{opacity:1;transform:none;pointer-events:auto}
.fx-btt:focus-visible{${FOCUS}}
.fx-btt svg{width:100%;height:100%;transform:rotate(-90deg)}
.fx-btt circle{fill:none;stroke:${LINE};stroke-width:2.5}
.fx-btt .fx-btt-v{stroke:${A};stroke-dasharray:113.1;stroke-dashoffset:113.1}
.fx-btt path{fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;transform:rotate(90deg);transform-origin:center}`,
 js:`document.querySelectorAll('[data-fx="back-to-top"]').forEach(function(b){
 if(b.fxReady)return;b.fxReady=1
 var s=b.closest('[data-fx-scroller]'),el=s||document.documentElement,src=s||window,ring=b.querySelector('.fx-btt-v')
 var up=function(){var k=el.scrollTop/((el.scrollHeight-el.clientHeight)||1);b.classList.toggle('is-on',el.scrollTop>(s?150:600));ring.style.strokeDashoffset=113.1*(1-k)}
 src.addEventListener('scroll',up,{passive:true});up()
 b.addEventListener('click',function(){(s||window).scrollTo({top:0,behavior:calm()?'auto':'smooth'});var f=s||document.querySelector('main,h1,body');if(f){if(!f.hasAttribute('tabindex'))f.setAttribute('tabindex','-1');f.focus({preventScroll:true})}})
})`},

// ───────────── Reveal & content
{slug:'reveal',name:'Reveal on scroll',group:'Reveal & content',scope:'fx-reveal',
 summary:'Items rise into place one after another as they enter the screen. Content stays visible if scripts fail.',
 api:'Put data-fx="reveal" on a list or grid. Optional data-stagger in ms.',
 html:`<ul class="fx-reveal" data-fx="reveal"><li>Plan</li><li>Design</li><li>Build</li><li>Launch</li></ul>`,
 css:`.fx-reveal{display:grid;grid-template-columns:repeat(auto-fit,minmax(var(--fx-reveal-min,7rem),1fr));gap:var(--fx-reveal-gap,.6rem);width:var(--fx-reveal-width,min(100%,26rem));margin:0;padding:0;list-style:none}
.fx-reveal>li{padding:var(--fx-card-pad,1.1rem);border-radius:var(--fx-radius,14px);background:${PAPER};border:1px solid ${LINE};color:${INK};font-weight:var(--fx-weight,600)}
.fx-reveal.is-armed>*{opacity:0;transform:translateY(18px)}
.fx-reveal.is-in>*{opacity:1;transform:none;transition:opacity 600ms ${EZ},transform 700ms ${SP};transition-delay:calc(var(--i,0)*var(--stagger,80ms))}`,
 js:`document.querySelectorAll('[data-fx="reveal"]').forEach(function(l){
 if(l.fxReady)return;l.fxReady=1
 if(l.dataset.stagger)l.style.setProperty('--stagger',l.dataset.stagger+'ms')
 Array.prototype.forEach.call(l.children,function(c,i){c.style.setProperty('--i',i)})
 if(calm())return
 l.classList.add('is-armed');inView(l,function(){l.classList.add('is-in')})
})`},

{slug:'section-stack',name:'Stacking sections',group:'Reveal & content',scope:'fx-stack',
 summary:'Each section slides up over the one before, which eases back as it is covered. With reduced motion it is a plain list.',
 api:'Put your panels inside data-fx="section-stack". Optional --fx-stack-top, --fx-stack-peek, --fx-stack-gap and --fx-stack-height. Use overflow: clip, not overflow: hidden, on parents.',
 html:stackHTML,
 demo:scrollDemo('stacking sections',stackHTML.replace('data-fx="section-stack"','data-fx="section-stack" style="--fx-stack-height:9rem;--fx-stack-gap:5rem;--fx-stack-top:.5rem;--fx-stack-peek:.4rem;--fx-card-pad:1rem;width:calc(100% - 1.5rem);margin:0 auto"')),
 css:`.fx-stack{display:flex;flex-direction:column;gap:var(--fx-stack-gap,35vh);width:var(--fx-stack-width,min(100%,32rem));color:${INK}}
.fx-stack>*{position:sticky;top:calc(var(--fx-stack-top,1rem) + var(--i,0)*var(--fx-stack-peek,.75rem));display:grid;align-content:start;gap:.5rem;box-sizing:border-box;min-height:var(--fx-stack-height,16rem);margin:0;padding:var(--fx-card-pad,1.5rem);border:1px solid ${LINE};border-radius:var(--fx-radius,20px);background:${PAPER};box-shadow:0 -10px 30px -18px rgba(0,0,0,.45);transform-origin:50% 0;transform:scale(calc(1 - var(--covered,0)*.06))}
.fx-stack>*::after{content:"";position:absolute;inset:-1px;border-radius:inherit;background:#000;opacity:calc(var(--covered,0)*.16);pointer-events:none}
.fx-stack h3{margin:0;font-size:1.4rem;letter-spacing:-.02em}
.fx-stack p{margin:0}
.fx-stack small{color:${MUTED};font-weight:700}
.fx-stack a{justify-self:start;color:inherit;font-weight:600}
.fx-stack a:focus-visible{${FOCUS}}
@media (prefers-reduced-motion:reduce){.fx-stack{gap:1rem}.fx-stack>*{position:relative;top:auto!important;transform:none}.fx-stack>*::after{display:none}}
:root[data-motion="reduce"] .fx-stack{gap:1rem}
:root[data-motion="reduce"] .fx-stack>*{position:relative;top:auto!important;transform:none}
:root[data-motion="reduce"] .fx-stack>*::after{display:none}`,
 js:`document.querySelectorAll('[data-fx="section-stack"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var panels=Array.prototype.slice.call(w.children),box=w.closest('[data-fx-scroller]'),queued=false
 var view=function(){return box?box.clientHeight:innerHeight}
 var fit=function(){panels.forEach(function(p,i){
  p.style.setProperty('--i',i);p.style.top=''
  // A panel taller than the screen sticks later, so its last lines can still be read.
  var room=view()-p.offsetHeight-8
  if(!calm()&&(parseFloat(getComputedStyle(p).top)||0)>room)p.style.top=room+'px'})}
 var paint=function(){queued=false
  panels.forEach(function(p,i){
   var next=panels[i+1],k=next&&!calm()?(p.getBoundingClientRect().top+p.offsetHeight-next.getBoundingClientRect().top)/p.offsetHeight:0
   p.style.setProperty('--covered',Math.max(0,Math.min(1,k)).toFixed(3))})}
 var ask=function(){if(!queued){queued=true;requestAnimationFrame(paint)}}
 var redo=function(){fit();ask()}
 ;(box||window).addEventListener('scroll',ask,{passive:true})
 addEventListener('resize',redo);addEventListener('fx:motion',redo)
 // Images or fonts that arrive later change a panel's height, and with it where the panel has to stick.
 if(window.ResizeObserver){var watch=new ResizeObserver(redo);panels.forEach(function(p){watch.observe(p)})}
 // Keyboard users must never land on something a later section is hiding.
 w.addEventListener('focusin',function(e){
  var i=panels.findIndex(function(p){return p.contains(e.target)}),p=panels[i],next=panels[i+1]
  if(!next||calm()||!e.target.matches(':focus-visible')||next.getBoundingClientRect().top>=e.target.getBoundingClientRect().bottom)return
  var natural=w.getBoundingClientRect().top,gap=parseFloat(getComputedStyle(w).rowGap)||0
  for(var j=0;j<i;j++)natural+=panels[j].offsetHeight+gap
  var offset=e.target.getBoundingClientRect().top-p.getBoundingClientRect().top
  var want=Math.min(parseFloat(getComputedStyle(p).top)||0,view()/2-offset)
  ;(box||window).scrollBy({top:natural-(box?box.getBoundingClientRect().top+box.clientTop:0)-want,behavior:'instant'})
 })
 fit();paint()
})`},

{slug:'parallax-layers',name:'Parallax layers',group:'Reveal & content',scope:'fx-plx',
 summary:'Layers drift at different speeds as the scene scrolls past, which reads as depth. A still picture with reduced motion.',
 api:'Give each layer style="--depth:.5", between -1 and 1. Positive moves faster than the page, negative slower. Optional --fx-plx-travel and --fx-plx-height.',
 html:parallaxHTML,
 demo:scrollDemo('parallax layers','<p style="height:5rem"></p>'+parallaxHTML.replace('data-fx="parallax-layers"','data-fx="parallax-layers" style="--fx-plx-height:9rem;width:calc(100% - 1.5rem);margin:0 auto"')),
 css:`.fx-plx{position:relative;overflow:clip;isolation:isolate;width:var(--fx-plx-width,min(100%,32rem));height:var(--fx-plx-height,18rem);border-radius:var(--fx-radius,20px);background:#2b2765;color:#fff;view-timeline:--fx-plx block}
.fx-plx>*{position:absolute;left:0;top:calc(var(--fx-plx-travel,40px)*-1);width:100%;height:calc(100% + var(--fx-plx-travel,40px)*2);margin:0}
.fx-plx>div{display:grid;place-content:center;gap:.4rem;box-sizing:border-box;padding:1rem;text-align:center}
.fx-plx h3,.fx-plx p{margin:0}
.fx-plx h3{font-size:1.6rem;letter-spacing:-.02em}
@supports (animation-timeline:view()){@media (prefers-reduced-motion:no-preference){.fx-plx>*{animation:fx-plx-drift linear both;animation-timeline:--fx-plx}}}
@keyframes fx-plx-drift{from{translate:0 calc(var(--depth,0)*var(--fx-plx-travel,40px))}to{translate:0 calc(var(--depth,0)*var(--fx-plx-travel,40px)*-1)}}
.fx-plx.is-js>*{animation:none;translate:0 calc(var(--p,0)*var(--depth,0)*var(--fx-plx-travel,40px))}
@media (prefers-reduced-motion:reduce){.fx-plx>*{animation:none!important;translate:none!important}}
:root[data-motion="reduce"] .fx-plx>*{animation:none!important;translate:none!important}`,
 js:`document.querySelectorAll('[data-fx="parallax-layers"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var box=w.closest('[data-fx-scroller]'),native=!!window.CSS&&CSS.supports('animation-timeline: view()'),queued=false
 // A parent with overflow: hidden would become the timeline's scroller and freeze it, so the script takes over there.
 for(var p=w.parentElement;p&&p!==box&&p!==document.body&&p!==document.documentElement;p=p.parentElement){var o=getComputedStyle(p).overflowY;if(o==='hidden')native=false;if(o!=='visible'&&o!=='clip')break}
 if(native)return
 w.classList.add('is-js')
 var paint=function(){queued=false
  var r=w.getBoundingClientRect(),edge=box?box.getBoundingClientRect().top+box.clientTop:0,h=box?box.clientHeight:innerHeight
  var k=calm()?.5:(r.top-edge+r.height)/(h+r.height)
  w.style.setProperty('--p',(Math.max(0,Math.min(1,k))*2-1).toFixed(3))}
 var ask=function(){if(!queued){queued=true;requestAnimationFrame(paint)}}
 ;(box||window).addEventListener('scroll',ask,{passive:true})
 addEventListener('resize',ask);addEventListener('fx:motion',ask);paint()
})`},

{slug:'accordion',name:'Smooth accordion',group:'Reveal & content',scope:'fx-acc',
 summary:'Built on native details and summary, so it works without scripts. Scripts add a smooth open and close.',
 html:`<div class="fx-acc" data-fx="accordion"><details><summary>Do I need a framework?</summary><div><p>No. Every piece is plain HTML, CSS and a little JavaScript.</p></div></details><details><summary>Does it respect reduced motion?</summary><div><p>Yes, both the system setting and a site switch.</p></div></details><details><summary>Can I change the colours?</summary><div><p>Set --fx-accent once and everything follows.</p></div></details></div>`,
 css:`.fx-acc{width:min(100%,26rem);color:${INK}}
.fx-acc details{border-bottom:1px solid ${LINE}}
.fx-acc summary{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem .25rem;font-weight:600;cursor:pointer;list-style:none}
.fx-acc summary::-webkit-details-marker{display:none}
.fx-acc summary::after{content:"";flex:none;width:.6rem;height:.6rem;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-25%) rotate(45deg);transition:transform ${D} ${SP}}
.fx-acc details[open] summary::after{transform:translateY(25%) rotate(-135deg)}
.fx-acc summary:focus-visible{${FOCUS};border-radius:8px}
.fx-acc details>div{overflow:hidden}
.fx-acc p{margin:0 .25rem 1rem;color:${MUTED}}`,
 js:`document.querySelectorAll('[data-fx="accordion"] details').forEach(function(d){
 if(d.fxReady)return;d.fxReady=1
 var s=d.querySelector('summary'),body=d.querySelector('summary+*'),anim
 s.addEventListener('click',function(e){
  if(calm()||!body||!body.animate)return
  e.preventDefault();if(anim)anim.cancel()
  var opening=!d.open,dur=parseFloat(getComputedStyle(d).getPropertyValue('--fx-dur'))||320
  if(opening)d.open=true
  var h=body.scrollHeight
  anim=body.animate({height:opening?[0,h+'px']:[h+'px',0],opacity:opening?[0,1]:[1,0]},{duration:dur,easing:'cubic-bezier(.2,0,0,1)'})
  anim.onfinish=function(){anim=null;if(!opening)d.open=false}
 })
})`},

{slug:'split-heading',name:'Word-by-word heading',group:'Reveal & content',scope:'fx-split',
 summary:'A headline whose words rise in turn. The full sentence stays readable to search engines and screen readers.',
 html:`<h2 class="fx-split" data-fx="split-heading">Motion that earns its place</h2>`,
 css:`.fx-split{max-width:var(--fx-heading-max,20ch);margin:0;color:${INK};font-family:var(--fx-heading-font,inherit);font-size:var(--fx-heading-size,clamp(1.8rem,5vw,2.8rem));line-height:1.08;letter-spacing:-.02em}
.fx-split .fx-w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em}
.fx-split .fx-w>span{display:inline-block;transform:translateY(105%);transition:transform 800ms ${SP};transition-delay:calc(var(--i)*70ms)}
.fx-split.is-in .fx-w>span{transform:none}`,
 js:`document.querySelectorAll('[data-fx="split-heading"]').forEach(function(h){
 if(h.fxReady||calm())return;h.fxReady=1
 var text=h.textContent.trim(),words=text.split(/\\s+/)
 h.setAttribute('aria-label',text);h.textContent=''
 words.forEach(function(w,i){var o=document.createElement('span'),n=document.createElement('span');o.className='fx-w';o.setAttribute('aria-hidden','true');n.textContent=w;n.style.setProperty('--i',i);o.appendChild(n);h.appendChild(o);if(i<words.length-1)h.appendChild(document.createTextNode(' '))})
 inView(h,function(){h.classList.add('is-in')})
})`},

{slug:'marquee',name:'Accessible marquee',group:'Reveal & content',scope:'fx-mq',
 summary:'An endless logo or quote strip with a real pause button. Pauses on hover and focus, and becomes a static list when motion is reduced.',
 html:`<div class="fx-mq" data-fx="marquee"><div class="fx-mq-track"><ul aria-label="Clients"><li>Northlight</li><li>Kestrel</li><li>Atelier Nine</li><li>Ironwell</li><li>Calder</li><li>Saltmarsh</li></ul></div><button type="button" class="fx-mq-btn" aria-pressed="false">Pause</button></div>`,
 css:`.fx-mq{position:relative;display:flex;align-items:center;gap:.75rem;width:100%;color:${INK}}
.fx-mq-track{flex:1;overflow:hidden;-webkit-mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.fx-mq-move{display:flex;width:max-content;animation:fx-mq 22s linear infinite}
.fx-mq ul{display:flex;gap:2.5rem;margin:0;padding:0 1.25rem;list-style:none;font-weight:700;font-size:1.15rem;white-space:nowrap}
.fx-mq:hover .fx-mq-move,.fx-mq:focus-within .fx-mq-move,.fx-mq.is-paused .fx-mq-move{animation-play-state:paused}
.fx-mq-btn{flex:none;height:2.2rem;padding:0 .8rem;border:1px solid ${LINE};border-radius:999px;background:${PAPER};color:${INK};font:inherit;font-size:.8rem;font-weight:600;cursor:pointer}
.fx-mq-btn:focus-visible{${FOCUS}}
@keyframes fx-mq{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion: reduce){.fx-mq .fx-mq-move{animation:none!important;width:auto}.fx-mq ul{flex-wrap:wrap;white-space:normal}.fx-mq ul[aria-hidden]{display:none}.fx-mq-btn{display:none}}
:root[data-motion="reduce"] .fx-mq .fx-mq-move{animation:none!important;width:auto}
:root[data-motion="reduce"] .fx-mq ul{flex-wrap:wrap;white-space:normal}
:root[data-motion="reduce"] .fx-mq ul[aria-hidden],:root[data-motion="reduce"] .fx-mq-btn{display:none}`,
 js:`document.querySelectorAll('[data-fx="marquee"]').forEach(function(m){
 if(m.fxReady)return;m.fxReady=1
 var track=m.querySelector('.fx-mq-track'),list=track.querySelector('ul'),move=document.createElement('div'),copy=list.cloneNode(true),b=m.querySelector('.fx-mq-btn')
 move.className='fx-mq-move';copy.setAttribute('aria-hidden','true');copy.removeAttribute('aria-label');track.appendChild(move);move.append(list,copy)
 b.addEventListener('click',function(){var p=!m.classList.contains('is-paused');m.classList.toggle('is-paused',p);b.setAttribute('aria-pressed',p);b.textContent=p?'Play':'Pause'})
})`},

// ───────────── Shop & social
{slug:'add-to-cart',name:'Add to basket flight',group:'Shop & social',scope:'fx-cart',
 summary:'The product thumbnail arcs into the basket and the count bumps, so shoppers see where it went.',
 api:'data-fx on the wrapper; .fx-cart-img is the image that flies; .fx-cart-bag is the basket.',
 html:`<div class="fx-cart" data-fx="add-to-cart"><div class="fx-cart-item"><div class="fx-cart-img" role="img" aria-label="Ceramic mug in sage"></div><p>Ceramic mug · £18</p><button type="button" class="fx-cart-add">Add to basket</button></div><a href="#" class="fx-cart-bag" aria-label="Basket, 0 items"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7Zm3 0a3 3 0 0 1 6 0"/></svg><b>0</b></a><span class="fx-sr" role="status"></span></div>`,
 css:SR+`.fx-cart{display:flex;align-items:flex-start;justify-content:space-between;gap:2rem;width:min(100%,24rem);color:${INK}}
.fx-cart-item{display:grid;gap:.5rem;width:10rem}
.fx-cart-img{aspect-ratio:1;border-radius:14px;background:radial-gradient(circle at 35% 30%,#e9f2ea,#9fbfa3 60%,#6f9474)}
.fx-cart-item p{margin:0;font-size:.9rem}
.fx-cart-add{height:2.5rem;border:0;border-radius:10px;background:${INK};color:${PAPER};font:inherit;font-weight:600;cursor:pointer}
.fx-cart-add:focus-visible,.fx-cart-bag:focus-visible{${FOCUS}}
.fx-cart-bag{position:relative;display:grid;place-items:center;width:3rem;height:3rem;border-radius:50%;border:1px solid ${LINE};color:${INK}}
.fx-cart-bag svg{width:1.4rem;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
.fx-cart-bag b{position:absolute;top:-.3rem;right:-.3rem;min-width:1.3rem;height:1.3rem;padding:0 .3rem;border-radius:99px;background:${A};color:#fff;font-size:.72rem;line-height:1.3rem;text-align:center}
.fx-cart-bag.is-bump{animation:fx-cart-bump 500ms ${SP}}
@keyframes fx-cart-bump{40%{transform:scale(1.22)}}
.fx-cart-fly{position:fixed;z-index:2147483000;border-radius:14px;pointer-events:none}`,
 js:`document.querySelectorAll('[data-fx="add-to-cart"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var img=w.querySelector('.fx-cart-img'),bag=w.querySelector('.fx-cart-bag'),n=w.querySelector('.fx-cart-bag b'),live=w.querySelector('[role=status]'),count=0
 var bump=function(){count++;n.textContent=count;bag.setAttribute('aria-label','Basket, '+count+(count===1?' item':' items'));live.textContent='Added to basket';bag.classList.remove('is-bump');void bag.offsetWidth;bag.classList.add('is-bump')}
 w.querySelector('.fx-cart-add').addEventListener('click',function(){
  if(calm()||!img.animate)return bump()
  var a=img.getBoundingClientRect(),b=bag.getBoundingClientRect(),f=img.cloneNode(true)
  f.className='fx-cart-fly';f.removeAttribute('role');f.removeAttribute('aria-label');f.style.cssText+=';left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';document.body.appendChild(f)
  var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2)
  f.animate([{transform:'none',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-90)+'px) scale(.55)',opacity:1,offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.12)',opacity:.4}],{duration:750,easing:'cubic-bezier(.45,0,.2,1)'}).onfinish=function(){f.remove();bump()}
 })
})`},

{slug:'price-toggle',name:'Monthly or yearly pricing',group:'Shop & social',scope:'fx-price',
 summary:'A real switch that rolls the prices to their new values and shows the saving.',
 html:`<div class="fx-price" data-fx="price-toggle"><button type="button" role="switch" aria-checked="false" class="fx-price-switch"><span>Monthly</span><i aria-hidden="true"></i><span>Yearly <em>save 20%</em></span></button><p class="fx-price-amount">£<b data-monthly="24" data-yearly="19">24</b><small>/month</small></p></div>`,
 css:`.fx-price{display:grid;justify-items:start;gap:1rem;color:${INK}}
.fx-price-switch{display:flex;align-items:center;gap:.6rem;padding:0;border:0;background:none;color:${INK};font:inherit;font-weight:600;cursor:pointer}
.fx-price-switch:focus-visible{${FOCUS};border-radius:999px}
.fx-price-switch i{position:relative;width:3rem;height:1.7rem;border-radius:99px;background:${LINE};transition:background ${D}}
.fx-price-switch i::after{content:"";position:absolute;top:.2rem;left:.2rem;width:1.3rem;height:1.3rem;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transition:transform ${D} ${SP}}
.fx-price-switch[aria-checked=true] i{background:${A}}
.fx-price-switch[aria-checked=true] i::after{transform:translateX(1.3rem)}
.fx-price-switch em{margin-left:.25rem;padding:.1rem .45rem;border-radius:99px;background:color-mix(in srgb,${OK} 16%,transparent);color:${OKT};font-style:normal;font-size:.75rem}
.fx-price-amount{margin:0;font-size:1.4rem;font-weight:700}
.fx-price-amount b{font-size:3rem;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.fx-price-amount small{color:${MUTED};font-size:1rem;font-weight:500}`,
 js:`document.querySelectorAll('[data-fx="price-toggle"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var sw=w.querySelector('[role=switch]'),nums=w.querySelectorAll('[data-monthly]')
 sw.addEventListener('click',function(){
  var yearly=sw.getAttribute('aria-checked')!=='true';sw.setAttribute('aria-checked',yearly)
  nums.forEach(function(b){
   var from=+b.textContent,to=+(yearly?b.dataset.yearly:b.dataset.monthly),t0=performance.now()
   if(calm()){b.textContent=to;return}
   ;(function step(now){var k=Math.min(1,(now-t0)/450);b.textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0)
  })
 })
})`},

{slug:'like-burst',name:'Like with burst',group:'Shop & social',scope:'fx-like',
 summary:'A toggle button: the heart pops and throws a small ring of sparks. Announces its state properly.',
 html:`<button type="button" class="fx-like" data-fx="like-burst" aria-pressed="false"><span class="fx-like-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20Z"/></svg></span><span class="fx-like-n">128</span><span class="fx-sr"> likes</span></button>`,
 css:SR+`.fx-like{display:inline-flex;align-items:center;gap:.5rem;height:2.75rem;padding:0 1rem 0 .7rem;border:1px solid ${LINE};border-radius:999px;background:${PAPER};color:${INK};font:inherit;font-weight:600;cursor:pointer}
.fx-like:focus-visible{${FOCUS}}
.fx-like-icon{position:relative;display:grid;width:1.5rem;height:1.5rem}
.fx-like svg{width:100%;fill:transparent;stroke:currentColor;stroke-width:1.8;transition:fill 200ms,stroke 200ms}
.fx-like[aria-pressed=true] svg{fill:#e5345b;stroke:#e5345b;animation:fx-like-pop 450ms ${SP}}
.fx-like-icon::before,.fx-like-icon::after{content:"";position:absolute;inset:-.55rem;border-radius:50%;pointer-events:none;opacity:0}
.fx-like-icon::before{border:2px solid #e5345b}
.fx-like-icon::after{background:radial-gradient(circle,#e5345b 0 2px,transparent 3px) 50% 0/6px 6px no-repeat,radial-gradient(circle,#ffb020 0 2px,transparent 3px) 100% 50%/6px 6px no-repeat,radial-gradient(circle,#e5345b 0 2px,transparent 3px) 50% 100%/6px 6px no-repeat,radial-gradient(circle,#ffb020 0 2px,transparent 3px) 0 50%/6px 6px no-repeat,radial-gradient(circle,#7c5cff 0 2px,transparent 3px) 85% 15%/6px 6px no-repeat,radial-gradient(circle,#7c5cff 0 2px,transparent 3px) 15% 85%/6px 6px no-repeat}
.fx-like.is-burst .fx-like-icon::before{animation:fx-like-ring 500ms ${EZ}}
.fx-like.is-burst .fx-like-icon::after{animation:fx-like-sparks 600ms ${EZ}}
@keyframes fx-like-pop{40%{transform:scale(1.3)}}
@keyframes fx-like-ring{from{opacity:.8;transform:scale(.3)}to{opacity:0;transform:scale(1.4)}}
@keyframes fx-like-sparks{from{opacity:1;transform:scale(.4)}to{opacity:0;transform:scale(1.7)}}`,
 js:`document.querySelectorAll('[data-fx="like-burst"]').forEach(function(b){
 if(b.fxReady)return;b.fxReady=1
 var n=b.querySelector('.fx-like-n')
 b.addEventListener('click',function(){
  var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);n.textContent=+n.textContent+(on?1:-1)
  b.classList.remove('is-burst');if(on){void b.offsetWidth;b.classList.add('is-burst')}
 })
})`},

{slug:'star-rating',name:'Star rating',group:'Shop & social',scope:'fx-stars',
 summary:'Real radio buttons dressed as stars: hover to preview, click or use arrow keys to choose. Pure CSS.',
 html:`<fieldset class="fx-stars"><legend>Rate your stay</legend><div class="fx-stars-row"><input type="radio" id="fx-star-5" name="fx-stars" value="5"><label for="fx-star-5" title="5 stars"><span class="fx-sr">5 stars</span></label><input type="radio" id="fx-star-4" name="fx-stars" value="4"><label for="fx-star-4" title="4 stars"><span class="fx-sr">4 stars</span></label><input type="radio" id="fx-star-3" name="fx-stars" value="3"><label for="fx-star-3" title="3 stars"><span class="fx-sr">3 stars</span></label><input type="radio" id="fx-star-2" name="fx-stars" value="2"><label for="fx-star-2" title="2 stars"><span class="fx-sr">2 stars</span></label><input type="radio" id="fx-star-1" name="fx-stars" value="1"><label for="fx-star-1" title="1 star"><span class="fx-sr">1 star</span></label></div></fieldset>`,
 css:SR+`.fx-stars{margin:0;padding:0;border:0;color:${INK}}
.fx-stars legend{margin-bottom:.4rem;font-weight:600}
.fx-stars-row{display:inline-flex;flex-direction:row-reverse;gap:.15rem}
.fx-stars input{position:absolute;opacity:0;width:1px;height:1px}
.fx-stars label{width:2.1rem;height:2.1rem;cursor:pointer;background:${LINE};-webkit-mask:var(--fx-star) center/contain no-repeat;mask:var(--fx-star) center/contain no-repeat;transition:background 150ms,transform 300ms ${SP};--fx-star:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z'/%3E%3C/svg%3E")}
.fx-stars label:hover,.fx-stars label:hover~label,.fx-stars input:checked~label{background:#f5b301}
.fx-stars-row:hover input:checked~label:not(:hover):not(:hover~label){background:${LINE}}
.fx-stars input:checked+label{animation:fx-stars-pop 400ms ${SP}}
.fx-stars input:focus-visible+label{outline:3px solid ${A};outline-offset:2px;border-radius:4px}
@keyframes fx-stars-pop{50%{transform:scale(1.3) rotate(-8deg)}}`},

{slug:'compare-slider',name:'Before and after slider',group:'Shop & social',scope:'fx-cmp',
 summary:'Drag or use the arrow keys to compare two images. It is a real range input underneath.',
 api:'Replace the two demo panels with <img> elements of the same size.',
 html:`<div class="fx-cmp" data-fx="compare-slider" style="--pos:50%"><div class="fx-cmp-a" role="img" aria-label="Before: flat grey room"></div><div class="fx-cmp-b" role="img" aria-label="After: warm, styled room"></div><span class="fx-cmp-line" aria-hidden="true"></span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div>`,
 css:`.fx-cmp{position:relative;width:min(100%,24rem);aspect-ratio:4/3;border-radius:16px;overflow:hidden;--pos:50%}
.fx-cmp>div{position:absolute;inset:0}
.fx-cmp-a{background:linear-gradient(160deg,#c9c9c9,#8d8d8d)}
.fx-cmp-b{background:radial-gradient(circle at 70% 30%,#ffd9a8,transparent 45%),linear-gradient(160deg,#e9b88a,#8a4b2f);clip-path:inset(0 0 0 var(--pos))}
.fx-cmp-line{position:absolute;top:0;bottom:0;left:var(--pos);width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 8px rgba(0,0,0,.3);pointer-events:none}
.fx-cmp-line::after{content:"‹ ›";position:absolute;top:50%;left:50%;display:grid;place-items:center;width:2.4rem;height:2.4rem;border-radius:50%;background:#fff;color:#222;font-weight:700;transform:translate(-50%,-50%);transition:transform 250ms ${SP}}
.fx-cmp:hover .fx-cmp-line::after,.fx-cmp:focus-within .fx-cmp-line::after{transform:translate(-50%,-50%) scale(1.12)}
.fx-cmp input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}
.fx-cmp:focus-within{outline:3px solid ${A};outline-offset:3px}`,
 js:`document.querySelectorAll('[data-fx="compare-slider"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var r=w.querySelector('input[type=range]')
 r.addEventListener('input',function(){w.style.setProperty('--pos',r.value+'%')})
})`},

// ───────────── Pointer & attention
{slug:'magnetic',name:'Magnetic button',group:'Pointer & attention',scope:'fx-mag',
 summary:'The button leans toward the cursor as it gets close. Only on precise pointers and never with reduced motion.',
 html:`<a href="#" class="fx-mag" data-fx="magnetic"><span>Start a project</span></a>`,
 css:`.fx-mag{display:inline-grid;place-items:center;height:3.4rem;padding:0 1.8rem;border-radius:999px;background:${INK};color:${PAPER};font-weight:600;text-decoration:none;transition:transform 450ms ${SP}}
.fx-mag span{display:block;transition:transform 450ms ${SP}}
.fx-mag:focus-visible{${FOCUS}}
.fx-mag.is-near{transition-duration:120ms}
.fx-mag.is-near span{transition-duration:120ms}`,
 js:`if(matchMedia('(pointer: fine)').matches)document.querySelectorAll('[data-fx="magnetic"]').forEach(function(b){
 if(b.fxReady)return;b.fxReady=1
 var reach=90
 addEventListener('pointermove',function(e){
  if(calm())return
  var r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,dist=Math.hypot(dx/(r.width/2+reach),dy/(r.height/2+reach))
  if(dist<1){b.classList.add('is-near');b.style.transform='translate('+dx*.3+'px,'+dy*.35+'px)';b.firstElementChild.style.transform='translate('+dx*.12+'px,'+dy*.12+'px)'}
  else if(b.classList.contains('is-near')){b.classList.remove('is-near');b.style.transform='';b.firstElementChild.style.transform=''}
 },{passive:true})
})`},

{slug:'tilt-card',name:'Tilt card with glare',group:'Pointer & attention',scope:'fx-tilt',
 summary:'A card that tilts towards the pointer with a moving highlight, then settles back. Touch and reduced motion get a still card.',
 html:`<article class="fx-tilt" data-fx="tilt-card" tabindex="0"><span class="fx-tilt-tag">Case study</span><h3>Saltmarsh rebrand</h3><p>Identity, site and motion system in six weeks.</p><span class="fx-tilt-glare" aria-hidden="true"></span></article>`,
 css:`.fx-tilt{position:relative;display:grid;align-content:end;gap:.35rem;width:var(--fx-card-width,min(100%,17rem));aspect-ratio:var(--fx-card-ratio,4/5);padding:var(--fx-card-pad,1.4rem);border-radius:var(--fx-radius,20px);background:var(--fx-card-bg,linear-gradient(150deg,color-mix(in srgb,${A} 85%,#fff),color-mix(in srgb,${A} 70%,#000)));color:var(--fx-card-ink,#fff);overflow:hidden;transform:perspective(800px) rotateX(var(--rx,0)) rotateY(var(--ry,0));transition:transform 600ms ${SP};box-shadow:0 20px 40px -18px rgba(0,0,0,.45)}
.fx-tilt.is-live{transition-duration:80ms}
.fx-tilt:focus-visible{${FOCUS}}
.fx-tilt h3{margin:0;font-size:1.4rem}
.fx-tilt p{margin:0;opacity:.85;font-size:.9rem}
.fx-tilt-tag{justify-self:start;padding:.2rem .55rem;border-radius:99px;background:rgba(255,255,255,.2);font-size:.75rem;font-weight:600}
.fx-tilt-glare{position:absolute;inset:0;background:radial-gradient(circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.38),transparent 55%);opacity:0;transition:opacity 300ms;pointer-events:none}
.fx-tilt.is-live .fx-tilt-glare{opacity:1}`,
 js:`if(matchMedia('(pointer: fine)').matches)document.querySelectorAll('[data-fx="tilt-card"]').forEach(function(c){
 if(c.fxReady)return;c.fxReady=1
 c.addEventListener('pointermove',function(e){
  if(calm())return
  var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  c.classList.add('is-live');c.style.setProperty('--ry',((x-.5)*14).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-y)*12).toFixed(2)+'deg');c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')
 })
 c.addEventListener('pointerleave',function(){c.classList.remove('is-live');c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')})
})`},

{slug:'idle-nudge',name:'Idle call-to-action nudge',group:'Pointer & attention',scope:'fx-nudge',
 summary:'If a visitor goes quiet while the button is on screen, it gives one gentle wiggle. Never repeats, never with reduced motion.',
 api:'data-after = seconds of inactivity (default 8).',
 html:`<a href="#" class="fx-nudge" data-fx="idle-nudge" data-after="5">Book a free call</a>`,
 css:`.fx-nudge{position:relative;display:inline-grid;place-items:center;height:3.2rem;padding:0 1.6rem;border-radius:999px;background:${A};color:#fff;font-weight:600;text-decoration:none}
.fx-nudge:focus-visible{${FOCUS}}
.fx-nudge::after{content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid ${A};opacity:0}
.fx-nudge.is-nudge{animation:fx-nudge 900ms ${EZ}}
.fx-nudge.is-nudge::after{animation:fx-nudge-ring 1s ${EZ}}
@keyframes fx-nudge{15%{transform:rotate(-4deg) scale(1.04)}30%{transform:rotate(3deg) scale(1.04)}45%{transform:rotate(-2deg)}60%{transform:none}}
@keyframes fx-nudge-ring{from{opacity:.8;transform:scale(1)}to{opacity:0;transform:scale(1.35)}}`,
 js:`document.querySelectorAll('[data-fx="idle-nudge"]').forEach(function(b){
 if(b.fxReady)return;b.fxReady=1
 var wait=(+b.dataset.after||8)*1000,seen=false,done=false,timer
 var arm=function(){clearTimeout(timer);if(!done)timer=setTimeout(fire,wait)}
 var fire=function(){if(done||!seen||calm()||document.hidden)return arm();done=true;b.classList.add('is-nudge');stop()}
 var evs=['pointermove','keydown','scroll','touchstart'],stop=function(){evs.forEach(function(e){removeEventListener(e,arm)})}
 evs.forEach(function(e){addEventListener(e,arm,{passive:true})})
 if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(b);else seen=true
 b.addEventListener('focus',function(){done=true;stop()})
 arm()
})`},

// ───────────── Site-wide
{slug:'motion-toggle',name:'Reduce motion switch',group:'Site-wide',scope:'fx-motion',
 summary:'A visitor-facing switch that calms every Lissome component on the site at once, remembered between visits. Starts from their system setting.',
 api:'Sets <html data-motion="reduce"> and fires a "fx:motion" event.',
 html:`<button type="button" class="fx-motion" data-fx="motion-toggle" role="switch" aria-checked="false"><i aria-hidden="true"></i>Reduce motion</button>`,
 css:`.fx-motion{display:inline-flex;align-items:center;gap:.6rem;padding:0;border:0;background:none;color:${INK};font:inherit;font-weight:600;cursor:pointer}
.fx-motion:focus-visible{${FOCUS};border-radius:999px}
.fx-motion i{position:relative;width:2.8rem;height:1.6rem;border-radius:99px;background:${LINE};transition:background ${D}}
.fx-motion i::after{content:"";position:absolute;top:.2rem;left:.2rem;width:1.2rem;height:1.2rem;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);transition:transform ${D} ${SP}}
.fx-motion[aria-checked=true] i{background:${A}}
.fx-motion[aria-checked=true] i::after{transform:translateX(1.2rem)}`,
 js:`(function(){
 var key='fx-motion',root=document.documentElement,stored=null
 try{stored=localStorage.getItem(key)}catch(e){}
 var os=matchMedia('(prefers-reduced-motion: reduce)').matches
 var apply=function(on,save){if(on)root.dataset.motion='reduce';else delete root.dataset.motion
  document.querySelectorAll('[data-fx="motion-toggle"]').forEach(function(b){b.setAttribute('aria-checked',on)})
  if(save)try{localStorage.setItem(key,on?'reduce':'full')}catch(e){}
  dispatchEvent(new CustomEvent('fx:motion',{detail:{reduce:on}}))}
 apply(stored?stored==='reduce':root.dataset.motion==='reduce'||os,false)
 document.querySelectorAll('[data-fx="motion-toggle"]').forEach(function(b){if(b.fxReady)return;b.fxReady=1;b.addEventListener('click',function(){apply(root.dataset.motion!=='reduce',true)})})
})()`},

{slug:'view-transition',name:'Smooth view change',group:'Site-wide',scope:'fx-vt',
 summary:'Uses the browser\'s View Transitions API so a card grows into its detail view. Older browsers just switch instantly.',
 api:'For page-to-page transitions on multi-page sites, add @view-transition { navigation: auto; } to both pages.',
 html:`<div class="fx-vt" data-fx="view-transition"><ul class="fx-vt-grid"><li><button type="button" data-colour="#ff7a6b">Coral</button></li><li><button type="button" data-colour="#5ad1e6">Lagoon</button></li><li><button type="button" data-colour="#d6ed87">Lime</button></li></ul><div class="fx-vt-detail" hidden><div class="fx-vt-swatch"></div><h3></h3><p>Tap back to return to the grid.</p><button type="button" class="fx-vt-back">Back</button></div></div>`,
 css:`.fx-vt{width:min(100%,22rem);color:${INK}}
.fx-vt-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin:0;padding:0;list-style:none}
.fx-vt-grid button{width:100%;aspect-ratio:1;border:0;border-radius:14px;background:var(--c);color:#17171c;font:inherit;font-weight:700;cursor:pointer}
.fx-vt-grid button:focus-visible,.fx-vt-back:focus-visible{${FOCUS}}
.fx-vt-detail{display:grid;gap:.5rem}
.fx-vt-swatch{height:9rem;border-radius:18px;background:var(--c)}
.fx-vt-detail h3,.fx-vt-detail p{margin:0}
.fx-vt-detail p{color:${MUTED};font-size:.9rem}
.fx-vt-back{justify-self:start;height:2.4rem;padding:0 1rem;border:1px solid ${LINE};border-radius:999px;background:${PAPER};color:${INK};font:inherit;font-weight:600;cursor:pointer}
::view-transition-group(fx-vt-hero){animation-duration:var(--fx-dur,320ms);animation-timing-function:var(--fx-ease,cubic-bezier(.2,0,0,1))}`,
 js:`document.querySelectorAll('[data-fx="view-transition"]').forEach(function(w){
 if(w.fxReady)return;w.fxReady=1
 var grid=w.querySelector('.fx-vt-grid'),det=w.querySelector('.fx-vt-detail'),sw=det.querySelector('.fx-vt-swatch'),last
 grid.querySelectorAll('button').forEach(function(b){b.style.setProperty('--c',b.dataset.colour)})
 var go=function(fn){if(document.startViewTransition&&!calm())document.startViewTransition(fn);else fn()}
 grid.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;last=b
  b.style.viewTransitionName='fx-vt-hero'
  go(function(){b.style.viewTransitionName='';sw.style.viewTransitionName='fx-vt-hero';det.style.setProperty('--c',b.dataset.colour);det.querySelector('h3').textContent=b.textContent;grid.hidden=true;det.hidden=false;det.querySelector('.fx-vt-back').focus()})})
 det.querySelector('.fx-vt-back').addEventListener('click',function(){
  go(function(){sw.style.viewTransitionName='';if(last)last.style.viewTransitionName='fx-vt-hero';det.hidden=true;grid.hidden=false;if(last)last.focus()})
  setTimeout(function(){if(last)last.style.viewTransitionName=''},600)})
})`}
]

// Shared helpers, added to a component's script only when it uses them.
const essentialHelpers={
 calm:"var calm=function(){return matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='reduce'}",
 inView:"var inView=function(el,fn){if(!('IntersectionObserver' in window))return fn();var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:.25});o.observe(el)}"
}
function essentialCalmCSS(scope){
 const rule='{animation-duration:1ms!important;animation-iteration-count:1!important;transition-duration:1ms!important;transition-delay:0s!important;scroll-behavior:auto!important}'
 const sel=pre=>['','.'+scope+' *','.'+scope+' *::before','.'+scope+' *::after'].map((s,i)=>pre+(i?s:'.'+scope)).join(',')
 return '\n@media (prefers-reduced-motion: reduce){'+sel('')+rule+'}\n'+sel(':root[data-motion="reduce"] ')+rule
}
function essentialParts(e){
 let js=''
 if(e.js){
  const helpers=[e.js.includes('calm()')&&essentialHelpers.calm,e.js.includes('inView(')&&essentialHelpers.inView].filter(Boolean)
  js='(function(){\n'+(helpers.length?helpers.join('\n')+'\n':'')+e.js+'\n})();'
 }
 return {html:e.html,css:e.css+essentialCalmCSS(e.scope),js}
}
function essentialSource(e){
 const p=essentialParts(e)
 return '<!-- Lissome Essentials · '+e.name+' · no dependencies · respects reduced motion -->\n<style>\n'+p.css+'\n</style>\n'+p.html+'\n'+(p.js?'<script>\n'+p.js+'\n</script>\n':'')
}
