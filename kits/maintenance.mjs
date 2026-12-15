export default {
 slug:'maintenance',title:'Maintenance',blurb:'A calm blueprint-style status page with a progress ring, step list and return time.',
 chrome:'bare',inNav:false,essentials:['progress-ring','accordion'],
 css:`.kit-maintenance{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.kit-maintenance main{min-height:calc(100vh - 5rem);padding:clamp(1.25rem,5vw,4rem);background:linear-gradient(var(--fx-line) 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,var(--fx-line) 1px,transparent 1px) 0 0/48px 48px;background-color:var(--fx-paper)}
.mt-sheet{max-width:68rem;margin:0 auto;border:1.5px solid var(--fx-ink);background:var(--fx-paper);box-shadow:10px 10px 0 var(--fx-accent)}
.mt-bar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5rem 1.5rem;padding:.9rem 1.5rem;border-bottom:1.5px solid var(--fx-ink);font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}
.mt-bar a{color:inherit;font-weight:700}
.mt-status{display:inline-flex;align-items:center;gap:.6rem;font-weight:700}
.mt-status i{width:.7rem;height:.7rem;border-radius:50%;background:var(--fx-accent);box-shadow:0 0 0 0 var(--fx-accent);animation:mt-ping 2s infinite}
.mt-grid{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}
.mt-main{padding:clamp(1.5rem,4vw,3.5rem);border-right:1.5px solid var(--fx-ink)}
.mt-main h1{font:850 clamp(2.2rem,5.5vw,4.4rem)/1 system-ui,sans-serif;letter-spacing:-.045em;margin-bottom:1.3rem}
.mt-main p{max-width:34rem;font:400 1.05rem/1.6 system-ui,sans-serif;color:var(--fx-muted)!important}
.mt-times{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:1rem;margin:2rem 0 0;padding:0}
.mt-times div{border-top:3px solid var(--fx-ink);padding-top:.6rem}
.mt-times dt{font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:var(--fx-muted)}
.mt-times dd{margin:.2rem 0 0;font-size:1.3rem;font-weight:800}
.mt-side{padding:clamp(1.5rem,4vw,2.5rem);display:grid;gap:1.6rem;align-content:start}
.kit-maintenance .fx-ring{width:8.5rem;height:8.5rem;margin:0 auto}
.kit-maintenance .fx-ring span{font-size:1.6rem}
.kit-maintenance .fx-ring circle{stroke-width:3.2}
.mt-steps{margin:0;padding:0;list-style:none;display:grid;gap:.7rem;font-size:.95rem}
.mt-steps li{display:flex;gap:.8rem;align-items:center}
.mt-steps li::before{content:"";flex:none;width:1.1rem;height:1.1rem;border:1.5px solid var(--fx-ink);border-radius:50%}
.mt-steps .is-done::before{background:var(--fx-ink)}
.mt-steps .is-now::before{background:var(--fx-accent);border-color:var(--fx-accent)}
.mt-foot{padding:0 clamp(1.5rem,4vw,3.5rem) clamp(1.5rem,4vw,2.5rem);border-top:1.5px solid var(--fx-ink)}
.kit-maintenance .fx-acc{width:100%;font-family:system-ui,sans-serif}
.kit-maintenance .fx-acc summary{padding-block:1.1rem}
@keyframes mt-ping{70%{box-shadow:0 0 0 .7rem transparent}}
@media (max-width:760px){.mt-grid{grid-template-columns:1fr}.mt-main{border-right:0;border-bottom:1.5px solid var(--fx-ink)}.mt-sheet{box-shadow:6px 6px 0 var(--fx-accent)}}`,
 js:`document.querySelectorAll('[data-progress]').forEach(function(r){if(r.fxSet)r.fxSet(+r.dataset.progress)})`,
 body:({site})=>`<main id="main">
<div class="mt-sheet">
<div class="mt-bar"><span class="mt-status"><i aria-hidden="true"></i>Scheduled maintenance</span><span>${site} / status</span><a href="mailto:hello@example.com">Contact support</a></div>
<div class="mt-grid">
<div class="mt-main"><h1>Back shortly. We&rsquo;re tuning things up.</h1>
<p>${site} is offline while we upgrade our database and speed up the pages you use most. Nothing is lost, and your orders and saved work are safe.</p>
<dl class="mt-times"><div><dt>Started</dt><dd><time datetime="02:00">02:00 UTC</time></dd></div><div><dt>Expected back</dt><dd><time datetime="04:00">04:00 UTC</time></dd></div><div><dt>Impact</dt><dd>Full site</dd></div></dl></div>
<div class="mt-side"><div class="fx-ring" data-fx="progress-ring" data-progress="60" role="progressbar" aria-label="Maintenance progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="fx-ring-v" cx="22" cy="22" r="19"/></svg><span>0%</span></div>
<ol class="mt-steps" aria-label="Maintenance steps"><li class="is-done">Backups verified</li><li class="is-done">Site paused safely</li><li class="is-now">Database upgrade <span class="fx-sr">(in progress)</span></li><li>Smoke tests</li><li>Back online</li></ol></div>
</div>
<div class="mt-foot"><div class="fx-acc" data-fx="accordion"><details><summary>Will I lose anything?</summary><div><p>No. Everything is backed up before we begin and restored automatically.</p></div></details><details><summary>Where can I follow progress?</summary><div><p>This page updates as each step completes. Refresh it or check back at the time above.</p></div></details></div></div>
</div>
</main>`
}
