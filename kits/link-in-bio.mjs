import {esc} from './util.mjs'
const links=[
 ['New: the spring collection','Free shipping this week','&#9733;',true],
 ['Read the journal','Ten minutes on how we make things','01'],
 ['Book a studio visit','Saturdays, by appointment','02'],
 ['Wholesale and press','Line sheets and image downloads','03'],
 ['Join the newsletter','One considered email a month','04']
]
export default {
 slug:'link-in-bio',title:'Links',blurb:'A mobile-first sticker-style link page: avatar, featured link, link cards and copy-link.',
 chrome:'bare',inNav:false,essentials:['copy-confirm','reveal'],
 css:`.kit-link-in-bio{background:var(--fx-paper)}
.kit-link-in-bio main{position:relative;overflow:hidden;isolation:isolate;min-height:calc(100vh - 5rem);padding:clamp(2rem,6vw,4rem) 1.25rem 3rem}
.kit-link-in-bio main::before,.kit-link-in-bio main::after{content:"";position:absolute;z-index:-1;border-radius:50%;filter:blur(70px);opacity:.45}
.kit-link-in-bio main::before{width:22rem;height:22rem;top:-6rem;left:-8rem;background:var(--k-accent)}
.kit-link-in-bio main::after{width:18rem;height:18rem;top:14rem;right:-9rem;background:color-mix(in srgb,var(--k-accent) 45%,#ffd166)}
.lb{width:min(28rem,100%);margin:0 auto;text-align:center}
.lb-avatar{position:relative;display:grid;place-items:center;width:7rem;aspect-ratio:1;margin:0 auto 1.2rem;border-radius:50%;background:conic-gradient(var(--k-accent),#ffd166,var(--k-accent));animation:lb-turn 12s linear infinite}
.lb-avatar span{display:grid;place-items:center;width:calc(100% - 8px);aspect-ratio:1;border-radius:50%;background:var(--fx-ink);color:var(--fx-paper);font:850 2.8rem/1 system-ui,sans-serif;letter-spacing:-.05em;animation:lb-turn 12s linear infinite reverse}
.lb h1{font-size:2rem;margin-bottom:.4rem}
.lb-handle{margin:0 0 .9rem!important;font:600 .9rem ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--fx-muted)}
.lb-bio{max-width:24rem;margin:0 auto 1.3rem!important}
.lb-copy{margin-bottom:2rem}
.lb-copy .fx-copy{background:color-mix(in srgb,var(--fx-paper) 80%,transparent);backdrop-filter:blur(6px)}
.lb-list{display:grid!important;gap:1rem;width:100%!important;grid-template-columns:1fr!important}
.lb-list>li{padding:0!important;border:0!important;background:none!important}
.lb-link{display:flex;align-items:center;gap:1rem;min-height:4.4rem;padding:.9rem 1.1rem;border:2.5px solid var(--fx-ink);border-radius:18px;background:var(--fx-paper);color:var(--fx-ink);text-align:left;text-decoration:none;box-shadow:5px 5px 0 var(--fx-ink);transition:transform 220ms var(--fx-spring,ease),box-shadow 220ms}
.lb-list li:nth-child(odd) .lb-link{rotate:-.5deg}.lb-list li:nth-child(even) .lb-link{rotate:.5deg}
.lb-link:hover,.lb-link:focus-visible{transform:translate(-2px,-3px);box-shadow:8px 8px 0 var(--fx-accent);rotate:0deg}
.lb-link b{flex:none;display:grid;place-items:center;width:2.4rem;height:2.4rem;border-radius:12px;background:var(--fx-ink);color:var(--fx-paper);font:700 .85rem ui-monospace,monospace}
.lb-link span{flex:1;display:grid;gap:.1rem;font-weight:750;font-size:1.05rem}
.lb-link small{font-weight:450;font-size:.85rem;color:var(--fx-muted)}
.lb-link::after{content:"\\2197";font-size:1.3rem}
.lb-feature .lb-link{background:var(--fx-ink);color:var(--fx-paper);box-shadow:5px 5px 0 var(--fx-accent)}
.lb-feature .lb-link small{color:var(--fx-paper);opacity:.85}
.lb-feature .lb-link b{background:var(--fx-accent);color:var(--fx-paper)}
.lb-feature .lb-link:hover{box-shadow:8px 8px 0 var(--fx-accent)}
.lb-social{display:flex;justify-content:center;gap:.6rem 1.4rem;flex-wrap:wrap;margin:2rem 0 0;padding:0;list-style:none}
.lb-social a{display:inline-flex;align-items:center;min-height:2.75rem;font-weight:650;color:var(--fx-ink)}
@keyframes lb-turn{to{transform:rotate(1turn)}}`,
 body:({site})=>{
  const initial=[...site.replace(/^the\s+/i,'')][0]||'F'
  return `<main id="main"><div class="lb">
<div class="lb-avatar" aria-hidden="true"><span>${esc(initial.toUpperCase())}</span></div>
<h1>${site}</h1><p class="lb-handle">@${esc(site.toLowerCase().replace(/[^a-z0-9]+/g,''))||'yourname'}</p>
<p class="lb-bio">Small-batch objects for slow mornings. Made by hand in a shared studio, shipped worldwide.</p>
<div class="lb-copy"><span class="fx-copy"><code class="fx-copy-code">yoursite.com/links</code><button type="button" class="fx-copy-btn" data-fx="copy-confirm" data-copy="https://yoursite.com/links"><span class="fx-copy-a">Copy link</span><span class="fx-copy-b" aria-hidden="true">Copied</span></button><span class="fx-sr" role="status"></span></span></div>
<ul class="fx-reveal lb-list" data-fx="reveal" data-stagger="90">
${links.map(([t,s,b,f])=>`<li${f?' class="lb-feature"':''}><a class="lb-link" href="#"><b aria-hidden="true">${b}</b><span>${t}<small>${s}</small></span></a></li>`).join('\n')}
</ul>
<ul class="lb-social" aria-label="Social profiles"><li><a href="#">Instagram</a></li><li><a href="#">Pinterest</a></li><li><a href="#">YouTube</a></li></ul>
</div></main>`}
}
