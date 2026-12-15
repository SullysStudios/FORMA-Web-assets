import {esc} from './util.mjs'
export default {
 slug:'case-study',hero:true,title:'Case study',blurb:'A long-form portfolio case study: facts bar, count-up results, before and after slider, pull quote and next project.',
 chrome:'nav',inNav:true,essentials:['count-up','compare-slider','reveal'],
 css:`.kit-case-study main{padding-top:0}
.cs2-hero{padding:clamp(3rem,9vw,8rem) clamp(1.25rem,5vw,4rem) clamp(2rem,5vw,4rem);max-width:80rem;margin:0 auto}
.cs2-hero h1{font:400 clamp(2.8rem,8.5vw,7.5rem)/.95 ui-serif,Georgia,serif;letter-spacing:-.045em;max-width:14ch}
.cs2-hero h1 em{font-style:italic;text-decoration:underline .07em var(--fx-accent);text-underline-offset:.12em}
.cs2-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:1.2rem 2rem;max-width:80rem;margin:0 auto;padding:1.6rem clamp(1.25rem,5vw,4rem);border-block:1.5px solid var(--fx-ink)}
.cs2-meta div{display:grid;gap:.25rem}.cs2-meta dt{font:600 .72rem/1 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted)}.cs2-meta dd{margin:0;font-weight:650}
.cs2-stage{max-width:80rem;margin:0 auto;padding:clamp(1.5rem,4vw,3rem) clamp(1.25rem,5vw,4rem) 0}
.cs2-body{max-width:80rem;margin:0 auto;padding:clamp(2.5rem,6vw,6rem) clamp(1.25rem,5vw,4rem);display:grid;gap:clamp(3rem,7vw,7rem)}
.cs2-chap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:1.5rem clamp(1.5rem,5vw,5rem);align-items:start}
.cs2-chap>h2{position:sticky;top:5.5rem;font:600 .8rem/1.2 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted)}
.cs2-chap>h2 b{display:block;margin-bottom:.5rem;font:400 3rem/1 ui-serif,Georgia,serif;letter-spacing:-.04em;color:var(--fx-ink);padding-bottom:.3rem;border-bottom:.25rem solid var(--fx-accent);width:max-content}
.cs2-chap p{margin:0 0 1.2rem;font-size:clamp(1.15rem,2vw,1.4rem);line-height:1.6;max-width:40rem}
.cs2-chap p:first-of-type{font-size:clamp(1.5rem,3vw,2.2rem);line-height:1.25;letter-spacing:-.02em}
.cs2-stats{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:1rem}
.cs2-stats li{padding:1.4rem;border-radius:20px;background:var(--fx-ink);color:var(--fx-paper)}
.cs2-stats .fx-count{margin:0;display:grid;gap:.4rem}
.cs2-stats .fx-count [data-fx]{font:400 clamp(2.4rem,5vw,3.8rem)/1 ui-serif,Georgia,serif;letter-spacing:-.04em}
.cs2-stats .fx-count small{font-size:.9rem;color:var(--fx-paper)}
.kit-case-study .fx-cmp{width:100%;aspect-ratio:16/10;border-radius:22px;border:1.5px solid var(--fx-ink)}
.kit-case-study .fx-cmp-a{background:repeating-linear-gradient(0deg,#d9d6d0 0 2px,transparent 2px 38px),linear-gradient(#ece9e2,#d4d0c8)}
.kit-case-study .fx-cmp-a::after{content:"Before: dense, six menus";position:absolute;left:1.2rem;bottom:1.2rem;padding:.4rem .8rem;border-radius:99px;background:#fff;color:#222;font:600 .85rem system-ui}
.kit-case-study .fx-cmp-b{background:radial-gradient(circle at 75% 30%,color-mix(in srgb,var(--k-accent) 55%,#fff),transparent 50%),linear-gradient(150deg,var(--k-accent),color-mix(in srgb,var(--k-accent) 40%,#000))}
.kit-case-study .fx-cmp-b::after{content:"After: one clear path";position:absolute;right:1.2rem;bottom:1.2rem;padding:.4rem .8rem;border-radius:99px;background:#fff;color:#222;font:600 .85rem system-ui}
.cs2-quote{margin:0;padding:clamp(1.5rem,4vw,3rem);border-left:6px solid var(--fx-accent);background:color-mix(in srgb,var(--fx-accent) 8%,var(--fx-paper))}
.cs2-quote p{margin:0;font:italic 400 clamp(1.6rem,3.6vw,2.8rem)/1.25 ui-serif,Georgia,serif;letter-spacing:-.02em;max-width:34ch}
.cs2-quote footer{margin-top:1.2rem;padding:0;border:0;display:block;font-size:.95rem;color:var(--fx-muted)}
.cs2-next{display:flex;justify-content:space-between;align-items:center;gap:1.5rem;flex-wrap:wrap;padding:clamp(2rem,5vw,4rem) clamp(1.25rem,5vw,4rem);border-top:1.5px solid var(--fx-ink);max-width:80rem;margin:0 auto;text-decoration:none;color:var(--fx-ink)}
.cs2-next small{font:600 .75rem ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted)}
.cs2-next strong{display:block;font:400 clamp(2rem,6vw,4.5rem)/1 ui-serif,Georgia,serif;letter-spacing:-.04em;transition:translate 300ms var(--fx-spring,ease)}
.cs2-next:hover strong{translate:.6rem 0}
.cs2-next span{font-size:3rem}
@media (max-width:760px){.cs2-chap{grid-template-columns:1fr}.cs2-chap>h2{position:static}}`,
 body:({site,hero})=>`<main id="main">
<header class="cs2-hero"><p class="k-eyebrow">Case study &middot; Retail &middot; 2026</p><h1>Making Saltmarsh easy to <em>find</em> again</h1></header>
<dl class="cs2-meta"><div><dt>Client</dt><dd>Saltmarsh Goods</dd></div><div><dt>Role</dt><dd>Strategy, design, build</dd></div><div><dt>Team</dt><dd>${site}, 4 people</dd></div><div><dt>Timeline</dt><dd>Eight weeks</dd></div></dl>
${hero?`<div class="cs2-stage"><div class="k-stage">${hero}</div></div>`:''}
<div class="cs2-body">
<section class="cs2-chap" aria-labelledby="c1"><h2 id="c1"><b aria-hidden="true">01</b>The problem</h2><div><p>Customers loved the shop but couldn&rsquo;t find their way around the site.</p><p>Six overlapping menus, three product taxonomies and a checkout that asked for the same details twice. Returning visitors spent more time searching than buying.</p></div></section>
<section class="cs2-chap" aria-labelledby="c2"><h2 id="c2"><b aria-hidden="true">02</b>The approach</h2><div><p>We started by deleting. One path, one language, one promise on every page.</p><p>Drag the handle to compare the old navigation with the new.</p>
<div class="fx-cmp" data-fx="compare-slider" style="--pos:50%"><div class="fx-cmp-a" role="img" aria-label="Before: a dense page with six overlapping menus"></div><div class="fx-cmp-b" role="img" aria-label="After: a single clear path through the shop"></div><span class="fx-cmp-line" aria-hidden="true"></span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after"></div></div></section>
<section class="cs2-chap" aria-labelledby="c3"><h2 id="c3"><b aria-hidden="true">03</b>The result</h2><div><p>Eight weeks after launch, the numbers moved the right way.</p>
<ul class="cs2-stats"><li><p class="fx-count"><span data-fx="count-up" data-to="38" data-suffix="%">38%</span><small>more orders from returning visitors</small></p></li><li><p class="fx-count"><span data-fx="count-up" data-to="2.4" data-decimals="1" data-suffix="s">2.4s</span><small>faster to first product</small></p></li><li><p class="fx-count"><span data-fx="count-up" data-to="61" data-suffix="%">61%</span><small>fewer support questions</small></p></li></ul></div></section>
<blockquote class="cs2-quote"><p>&ldquo;For the first time, people find what they came for before they&rsquo;ve finished their tea.&rdquo;</p><footer>Mara Quinn, founder of Saltmarsh Goods</footer></blockquote>
</div>
<a class="cs2-next" href="index.html"><span><small>Next project</small><strong>Lantern &amp; Oak</strong></span><span aria-hidden="true">&rarr;</span></a>
</main>`
}
