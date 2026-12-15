import {esc} from './util.mjs'
import {field,submit} from './forms.mjs'
export default {
 slug:'coming-soon',hero:true,title:'Coming soon',blurb:'A dark launch page: huge live countdown, a rising sun, and an email notify form.',
 chrome:'bare',inNav:false,dark:true,forms:true,essentials:['countdown','field-validate','submit-states','count-up'],
 css:`.kit-coming-soon main{position:relative;isolation:isolate;min-height:calc(100vh - 5rem);display:flex;flex-direction:column;overflow:hidden}
.cs-top{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1.6rem clamp(1.25rem,5vw,4rem)}
.cs-mark{font-weight:850;font-size:1.3rem;letter-spacing:-.04em;color:var(--fx-ink);text-decoration:none}
.cs-top .k-eyebrow{margin:0}
.cs-hero{flex:1;display:grid;align-content:center;justify-items:center;text-align:center;gap:clamp(1.5rem,4vw,2.5rem);padding:2rem clamp(1.25rem,5vw,4rem) 9rem}
.cs-hero h1{font-size:clamp(2.4rem,7.5vw,6rem);max-width:15ch}
.cs-hero h1 em{font-style:normal;text-decoration:underline .08em var(--fx-accent);text-underline-offset:.1em}
.cs-lede{max-width:34rem;font-size:1.15rem;color:var(--fx-muted)!important}
.kit-coming-soon .fx-cd{gap:0;justify-content:center;flex-wrap:nowrap}
.kit-coming-soon .fx-cd>span{background:none;border:0;border-radius:0;min-width:0;padding:0 clamp(.5rem,2.6vw,2rem);position:relative}
.kit-coming-soon .fx-cd>span+span::before{content:"";position:absolute;left:0;top:12%;bottom:12%;border-left:1px solid var(--fx-line)}
.kit-coming-soon .fx-cd b{font-size:clamp(2.6rem,10.5vw,7rem);font-weight:800;letter-spacing:-.06em}
.kit-coming-soon .fx-cd small{font-size:clamp(.62rem,1.5vw,.8rem);margin-top:.6rem}
.cs-form{width:min(34rem,100%);text-align:left}
.cs-stage{width:min(62rem,100%)}
.cs-form .fx-submit-btn{min-width:9rem}
.cs-count{margin:0;color:var(--fx-muted);font-size:.95rem}
.cs-count [data-fx]{color:var(--fx-ink);font-weight:700}
.cs-sun{position:absolute;z-index:-1;left:50%;bottom:-38vmin;width:112vmin;height:112vmin;translate:-50% 0;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--k-accent) 70%,#fff) 0,var(--k-accent) 28%,color-mix(in srgb,var(--k-accent) 30%,transparent) 52%,transparent 70%);opacity:.55;filter:blur(8px);animation:cs-rise 2.2s cubic-bezier(.2,.7,.2,1) both,cs-breathe 8s ease-in-out 2.2s infinite}
.cs-grain{position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,transparent 0 3px,color-mix(in srgb,var(--fx-ink) 4%,transparent) 3px 4px);mask:linear-gradient(transparent 40%,#000)}
@keyframes cs-rise{from{translate:-50% 30%;opacity:0}}
@keyframes cs-breathe{50%{scale:1.05;opacity:.7}}
@media (max-width:520px){.cs-top .k-eyebrow{display:none}.kit-coming-soon .fx-cd>span{padding:0 .45rem}}`,
 body:({site,until,hero})=>`<main id="main">
${hero?'':'<div class="cs-sun" aria-hidden="true"></div>'}<div class="cs-grain" aria-hidden="true"></div>
<div class="cs-top"><a class="cs-mark" href="index.html">${site}</a><p class="k-eyebrow">Opening soon</p></div>
<div class="cs-hero">
<h1>Something good is <em>almost</em> here.</h1>
<p class="cs-lede">We&rsquo;re putting the final touches on ${site}. Leave your email and we&rsquo;ll write once, the day the doors open.</p>
${hero?`<div class="k-stage cs-stage">${hero}</div>`:''}
<div class="fx-cd" data-fx="countdown" data-until="${esc(until)}" role="group" aria-label="Time until launch"><span><b data-u="d">00</b><small>days</small></span><span><b data-u="h">00</b><small>hours</small></span><span><b data-u="m">00</b><small>mins</small></span><span><b data-u="s">00</b><small>secs</small></span><p class="fx-sr" aria-live="polite"></p></div>
<form class="k-form cs-form" data-kit-form data-endpoint="" data-thanks="You&rsquo;re on the list. We&rsquo;ll be in touch." novalidate>
${field('cs-email','Email address')}${submit('Notify me')}
<p data-kit-result role="status" hidden></p></form>
<p class="cs-count"><span data-fx="count-up" data-to="2184">2,184</span> people are already waiting</p>
</div>
</main>`
}
