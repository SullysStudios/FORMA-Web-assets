// Page kits for `lissome init --pages`. Each kit is a complete, designed page built from Essentials plus
// its own scoped CSS. Pure data and string functions: no network, no dependencies, nothing evaluated.
import notFound from './404.mjs'
import comingSoon from './coming-soon.mjs'
import maintenance from './maintenance.mjs'
import linkInBio from './link-in-bio.mjs'
import event from './event.mjs'
import menu from './menu.mjs'
import caseStudy from './case-study.mjs'
import waitlist from './waitlist.mjs'

import {esc} from './util.mjs'
export {esc}
export {FORM_JS,field,submit} from './forms.mjs'

// Shared by every kit. Brand kits set --fx-* on :root; --k-* captures them once so dark kits can swap ink and paper.
export const BASE=`:where(:root){--fx-ink:#17171c;--fx-paper:#fff;--fx-muted:color-mix(in srgb,var(--fx-ink) 66%,var(--fx-paper));--fx-line:color-mix(in srgb,var(--fx-ink) 14%,var(--fx-paper));--fx-accent:#6d4aff}
:root{--k-accent:var(--fx-accent,#6d4aff);--k-ink:var(--fx-ink,#17171c);--k-paper:var(--fx-paper,#fff);--k-muted:var(--fx-muted,#6b6b78);--k-line:var(--fx-line,#e4e4ea)}
.fx-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.kit{overflow-x:clip}
.kit [hidden]{display:none!important}
.kit-dark{--fx-paper:color-mix(in srgb,var(--k-ink) 94%,#000);--fx-ink:var(--k-paper);--fx-muted:color-mix(in srgb,var(--k-paper) 70%,var(--k-ink));--fx-line:color-mix(in srgb,var(--k-paper) 24%,transparent);--fx-accent:color-mix(in srgb,var(--k-accent) 60%,#fff)}
.kit main{box-sizing:border-box;width:auto;max-width:none;margin:0;padding:0;display:block;gap:0}
.kit main p{max-width:none;color:inherit}
:where(.kit main) :where(h1,h2,h3){margin:0;font-size:inherit;line-height:1.02;letter-spacing:-.035em;text-wrap:balance}
.kit footer{border-top:1px solid var(--fx-line,#e4e4ea);align-items:center;color:var(--fx-ink,#17171c)}
.kit footer small{color:var(--fx-muted,#6b6b78);font-size:.875rem}
.kit a{text-underline-offset:.25em}
.kit :focus-visible{outline:3px solid var(--fx-accent,#6d4aff);outline-offset:3px;border-radius:6px}
.k-eyebrow{display:inline-flex;align-items:center;gap:.6rem;margin:0 0 1.2rem;font:600 .78rem/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted,#6b6b78)}
.k-btn{display:inline-flex;align-items:center;justify-content:center;gap:.6rem;min-height:3.2rem;padding:0 1.7rem;border:0;border-radius:999px;background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff);font:inherit;font-weight:650;text-decoration:none;cursor:pointer;transition:transform 300ms var(--fx-spring,cubic-bezier(.34,1.56,.64,1))}
.k-btn:hover{transform:translateY(-3px)}
.k-ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}
.k-stage{position:relative;overflow:hidden;border-radius:clamp(1rem,3vw,2rem);background:var(--fx-ink);isolation:isolate}
.k-stage>div,.k-stage>div>div{height:clamp(240px,42vh,460px)!important}
.k-row{display:flex;flex-wrap:wrap;gap:.8rem;align-items:center}
.k-form{display:flex;flex-wrap:wrap;gap:.8rem;align-items:flex-start}
.k-form .fx-field{flex:1 1 15rem}
.k-form [data-kit-result]{flex-basis:100%;margin:0;font-weight:600}
.k-form .fx-submit{flex:0 0 auto}
.kit .fx-submit-btn{height:3.4rem;background:var(--fx-ink,#17171c);color:var(--fx-paper,#fff)}
.kit .fx-submit-spin{border-color:color-mix(in srgb,var(--fx-paper,#fff) 35%,transparent);border-top-color:var(--fx-paper,#fff)}
.kit .fx-submit-tick{stroke:#fff}
.kit .fx-submit-spin{animation-play-state:paused}
.kit .fx-submit-btn[data-state=loading] .fx-submit-spin{animation-play-state:running}
.kit .fx-field input{border-radius:14px}
.kit .fx-field label{color:var(--fx-muted,#6b6b78)}
.kit .fx-field input:focus+label,.kit .fx-field input:not(:placeholder-shown)+label{color:var(--fx-ink,#17171c)}
.kit .fx-field-msg{color:var(--fx-danger,#b3261e)}
.kit-dark .fx-field-msg{color:#ffb4ab}
.kit-dark .fx-field[data-state=invalid] label{color:#ffb4ab}
@media (prefers-reduced-motion:reduce){.kit *,.kit *::before,.kit *::after{animation:none!important;transition-duration:1ms!important;scroll-behavior:auto!important}}
:root[data-motion="reduce"] .kit *,:root[data-motion="reduce"] .kit *::before,:root[data-motion="reduce"] .kit *::after{animation:none!important;transition-duration:1ms!important;scroll-behavior:auto!important}
`

export const kits={}
for(const k of [notFound,comingSoon,maintenance,linkInBio,event,menu,caseStudy,waitlist])kits[k.slug]=k
export const kitList=Object.values(kits)
