import {esc} from './util.mjs'
export default {
 slug:'404',title:'Not found',blurb:'A lost-in-the-margin error page with an orbiting zero and links back into the site.',
 chrome:'nav',inNav:false,root:true,dark:true,essentials:['magnetic'],
 css:`.kit-404 main{position:relative;min-height:calc(100vh - 9rem);display:grid;place-items:center;text-align:center;padding:2rem 1.25rem 5rem;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--k-accent) 26%,transparent),transparent 46%),radial-gradient(circle,var(--fx-line) 1px,transparent 1.5px) 0 0/30px 30px}
.k404{width:min(44rem,100%)}
.k404-code{display:flex;justify-content:center;align-items:center;gap:clamp(.2rem,2vw,1rem);margin:0 0 1.5rem;font-size:clamp(5.5rem,24vw,13rem);font-weight:900;line-height:1;letter-spacing:-.07em;font-variant-numeric:tabular-nums}
.k404-code svg{width:.92em;height:.92em;overflow:visible}
.k404-ring{fill:none;stroke:var(--fx-ink);stroke-width:13}
.k404-dot{fill:var(--fx-accent)}
.k404-orbit{transform-origin:60px 60px;animation:k404-spin 9s linear infinite}
.k404 h1{font-size:clamp(2rem,6vw,3.6rem);margin-bottom:1rem}
.k404-lede{max-width:34rem;margin:0 auto 2rem!important;color:var(--fx-muted)!important;font-size:1.15rem}
.k404-try{margin-top:3.2rem}
.k404-try h2{font:600 .78rem/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted);margin-bottom:1rem}
.k404-try ul{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:center;margin:0;padding:0;list-style:none}
.k404-try a{display:inline-flex;align-items:center;min-height:2.75rem;padding:0 1.15rem;border-radius:99px;border:1.5px solid var(--fx-line);color:var(--fx-ink);text-decoration:none;font-weight:600;transition:border-color 200ms,transform 300ms var(--fx-spring,ease)}
.k404-try a:hover{border-color:var(--fx-accent);transform:translateY(-2px)}
@keyframes k404-spin{to{transform:rotate(1turn)}}`,
 body:({pages,base})=>`<main id="main">
<div class="k404">
<p class="k404-code" role="img" aria-label="Error 404"><span aria-hidden="true">4</span><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="k404-ring" cx="60" cy="60" r="46"/><g class="k404-orbit"><circle class="k404-dot" cx="60" cy="14" r="9"/></g></svg><span aria-hidden="true">4</span></p>
<h1>This page wandered off.</h1>
<p class="k404-lede">The link may be old or the address mistyped. Nothing is wrong on your side, so let&rsquo;s get you back on the map.</p>
<a class="fx-mag" data-fx="magnetic" href="${base}index.html"><span>Back to the homepage</span></a>
${pages.length?`<nav class="k404-try" aria-labelledby="k404-try"><h2 id="k404-try">Or try one of these</h2><ul>${pages.map(p=>`<li><a href="${base}${esc(p.href)}">${esc(p.title)}</a></li>`).join('')}</ul></nav>`:''}
</div>
</main>`
}
