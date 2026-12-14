import {field,submit} from './forms.mjs'
export default {
 slug:'waitlist',title:'Waitlist',blurb:'An app waitlist: big promise, email capture, queue position with a share link, and a floating phone.',
 chrome:'bare',inNav:false,forms:true,essentials:['field-validate','submit-states','copy-confirm','count-up'],
 css:`.kit-waitlist main{position:relative;isolation:isolate;overflow:hidden;min-height:calc(100vh - 5rem);display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center;gap:clamp(2rem,5vw,5rem);padding:clamp(1.5rem,5vw,5rem);background:radial-gradient(60rem 40rem at 90% 10%,color-mix(in srgb,var(--k-accent) 20%,transparent),transparent 70%)}
.wl-copy>*+*{margin-top:1.4rem}
.wl-brand{font-weight:850;font-size:1.25rem;letter-spacing:-.04em;display:block;width:max-content;margin-bottom:clamp(1.5rem,5vw,3.5rem);color:var(--fx-ink);text-decoration:none}
.wl-copy h1{font-size:clamp(2.6rem,6.2vw,5.4rem)}
.wl-copy h1 mark{background:linear-gradient(transparent 62%,color-mix(in srgb,var(--k-accent) 42%,transparent) 62% 92%,transparent 92%);color:inherit}
.wl-lede{max-width:32rem;font-size:1.2rem;color:var(--fx-muted)!important}
.wl-form{max-width:34rem}
.wl-perks{margin:2rem 0 0;padding:0;list-style:none;display:grid;gap:.7rem;max-width:32rem}
.wl-perks li{display:flex;gap:.8rem;align-items:baseline}
.wl-perks li::before{content:"";flex:none;width:.55rem;height:.55rem;border-radius:2px;background:var(--fx-accent);rotate:45deg;translate:0 -.1em}
.wl-count{display:flex;align-items:center;gap:.8rem;margin-top:1.8rem!important;font-size:.95rem;color:var(--fx-muted)!important}
.wl-count [data-fx]{color:var(--fx-ink);font-weight:800}
.wl-faces{display:flex}.wl-faces i{width:2rem;height:2rem;border-radius:50%;border:2.5px solid var(--fx-paper);margin-left:-.55rem;background:var(--c)}
.wl-faces i:first-child{margin-left:0}
.wl-done{display:grid;gap:1rem;padding:1.6rem;border:1.5px solid var(--fx-ink);border-radius:20px;background:var(--fx-paper);max-width:34rem;box-shadow:6px 6px 0 var(--fx-accent)}
.wl-done[hidden]{display:none}
.wl-done h2{font-size:1.7rem}.wl-done p{margin:0}
.wl-phone{position:relative;justify-self:center;width:min(19rem,100%);aspect-ratio:9/18.5;border:10px solid var(--fx-ink);border-radius:2.6rem;background:linear-gradient(170deg,color-mix(in srgb,var(--k-accent) 28%,var(--fx-paper)),var(--fx-paper) 60%);box-shadow:0 40px 70px -20px color-mix(in srgb,var(--k-accent) 55%,transparent);animation:wl-float 7s ease-in-out infinite}
.wl-phone::before{content:"";position:absolute;top:.6rem;left:50%;translate:-50% 0;width:34%;height:1.1rem;border-radius:99px;background:var(--fx-ink)}
.wl-screen{position:absolute;inset:3.2rem 1rem 1.2rem;display:grid;align-content:start;gap:.8rem}
.wl-screen b{font-size:1.1rem;letter-spacing:-.03em}
.wl-card{padding:.9rem;border-radius:16px;background:var(--fx-paper);box-shadow:0 8px 20px #0000001a;font-size:.85rem;display:grid;gap:.25rem}
.wl-card small{color:var(--fx-muted)}
.wl-bar{height:.5rem;border-radius:9px;background:var(--fx-line);overflow:hidden}.wl-bar::after{content:"";display:block;height:100%;width:var(--w);background:var(--fx-accent)}
.wl-c2{animation:wl-bob 5s ease-in-out infinite;margin-left:1.4rem;margin-right:-1.4rem}
@keyframes wl-float{50%{translate:0 -14px;rotate:-1deg}}
@keyframes wl-bob{50%{translate:-6px 6px}}
@media (max-width:860px){.kit-waitlist main{grid-template-columns:1fr}.wl-phone{width:min(15rem,70%)}}`,
 body:({site})=>`<main id="main">
<div class="wl-copy">
<a class="wl-brand" href="index.html">${site}</a>
<p class="k-eyebrow">Early access · iOS and Android</p>
<h1>Your week, <mark>finally in order.</mark></h1>
<p class="wl-lede">${site} turns scattered reminders into one calm plan. We&rsquo;re letting people in a few hundred at a time. Join the waitlist and move up by inviting friends.</p>
<form class="k-form wl-form" data-kit-form data-endpoint="" data-thanks="You&rsquo;re in." novalidate>${field('wl-email','Email address')}${submit('Join the waitlist')}<p data-kit-result role="status" hidden></p></form>
<section class="wl-done" id="wl-done" aria-labelledby="wl-done-h" hidden><h2 id="wl-done-h">You&rsquo;re number <span data-wl-pos>2,185</span> in line.</h2><p>Share your link and every friend who joins moves you up five places.</p><span class="fx-copy"><code class="fx-copy-code">yoursite.com/r/you</code><button type="button" class="fx-copy-btn" data-fx="copy-confirm" data-copy="https://yoursite.com/r/you"><span class="fx-copy-a">Copy</span><span class="fx-copy-b" aria-hidden="true">Copied</span></button><span class="fx-sr" role="status"></span></span></section>
<ul class="wl-perks"><li>Founding-member price, locked in for life</li><li>A say in what we build first</li><li>Invites for the people you plan with</li></ul>
<p class="wl-count"><span class="wl-faces" aria-hidden="true"><i style="--c:#f6b8a0"></i><i style="--c:#a8d5c0"></i><i style="--c:#b9b3f0"></i></span><span><span data-fx="count-up" data-to="2184">2,184</span> people joined this month</span></p>
</div>
<div class="wl-phone" aria-hidden="true"><div class="wl-screen"><b>Thursday</b><div class="wl-card"><span>Plan the launch</span><small>3 of 5 done</small><span class="wl-bar" style="--w:60%"></span></div><div class="wl-card wl-c2"><span>Call with Maya</span><small>Moved to 4 pm</small></div><div class="wl-card"><span>Pick up flowers</span><small>On your way home</small></div><div class="wl-card wl-c2"><span>Dinner at 7</span><small>Table for four</small></div><div class="wl-card"><span>Weekly review</span><small>Friday, 5 pm</small><span class="wl-bar" style="--w:25%"></span></div></div></div>
</main>`,
 js:`document.addEventListener('kit:sent',function(e){var f=e.target.closest('.wl-form');if(!f)return;var d=document.getElementById('wl-done');if(d){d.hidden=false;f.hidden=true;d.querySelector('h2').setAttribute('tabindex','-1');d.querySelector('h2').focus()}})`
}
