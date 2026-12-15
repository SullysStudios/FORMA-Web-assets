import {esc} from './util.mjs'
const menu=[
 ['Starters',[['Charred leeks','Hazelnut, brown butter, pickled shallot','7','V GF'],['Smoked trout rillettes','Rye crisp, dill oil, cucumber','9',''],['Heritage tomato salad','Whipped ricotta, basil, aged vinegar','8','V GF']]],
 ['Mains',[['Roast hen of the woods','Polenta, sage, burnt lemon','18','VG GF'],['Slow lamb shoulder','White beans, salsa verde, flatbread','24',''],['Hake and mussels','Saffron broth, fennel, grilled bread','22','GF'],['Wild garlic gnocchi','Brown butter, pecorino, peas','17','V']]],
 ['Sweets',[['Burnt honey tart','Crème fraîche, bee pollen','8','V'],['Dark chocolate pot','Olive oil, sea salt','7','VG GF']]],
 ['Drinks',[['House lemonade','Mint, a little salt','4','VG GF'],['Natural orange wine','Glass of the week','9','VG GF'],['Pour-over coffee','Roasted two streets away','3.5','VG GF']]]]
const tag={V:'Vegetarian',VG:'Vegan',GF:'Gluten free'}
export default {
 slug:'menu',title:'Menu',blurb:'A mobile-first QR menu: sticky category tabs, dotted-leader prices, dietary badges and allergen notes.',
 chrome:'bare',inNav:false,essentials:['tab-indicator','accordion'],
 css:`.kit-menu{--paper-warm:color-mix(in srgb,var(--fx-paper) 94%,var(--k-accent));background:var(--paper-warm);font-family:ui-serif,Georgia,'Times New Roman',serif}
.kit-menu main{width:min(40rem,100%);margin:0 auto;padding:2.2rem 1.25rem 3rem}
.mn-head{text-align:center;padding-bottom:1.6rem}
.mn-head a{font:italic 400 2.6rem/1 ui-serif,Georgia,serif;letter-spacing:-.03em;color:var(--fx-ink);text-decoration:none}
.mn-head p{margin:.6rem 0 0;font:600 .75rem/1.4 system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--fx-muted)!important}
.mn-head hr{width:3rem;border:0;border-top:2px solid var(--fx-accent);margin:1.2rem auto 0}
.kit-menu .fx-tabs{width:100%}
.kit-menu .fx-tabs [role=tablist]{position:sticky;top:0;z-index:5;overflow-x:auto;scrollbar-width:none;background:var(--paper-warm);justify-content:space-between;border-bottom:1.5px solid var(--fx-ink)}
.kit-menu .fx-tabs [role=tab]{flex:1 0 auto;font:600 .8rem/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted);padding:1.1rem .8rem;min-height:3rem}
.kit-menu .fx-tabs [role=tab][aria-selected=true]{color:var(--fx-ink)}
.mn-items{margin:0;padding:1.2rem 0 0;list-style:none}
.mn-items li{padding:1.1rem 0}
.mn-row{display:flex;align-items:baseline;gap:.6rem;font-size:1.25rem}
.mn-row b{font-weight:500}
.mn-row i{flex:1;min-width:1rem;border-bottom:2px dotted var(--fx-line);translate:0 -.25em}
.mn-price{font-variant-numeric:tabular-nums}
.mn-price::before{content:"\\00a3"}
.mn-desc{margin:.2rem 0 0;font:400 .98rem/1.5 system-ui,sans-serif;color:var(--fx-muted)!important}
.mn-tags{display:inline-flex;gap:.3rem;margin-left:.2rem}
.mn-tags abbr{display:inline-grid;place-items:center;min-width:1.5rem;height:1.5rem;padding:0 .3rem;border:1.5px solid var(--fx-ink);border-radius:99px;font:700 .66rem/1 system-ui,sans-serif;text-decoration:none;color:var(--fx-ink)}
.mn-key{display:flex;flex-wrap:wrap;gap:.4rem 1.2rem;margin:2.2rem 0 1.4rem;padding:1rem 0;border-block:1px solid var(--fx-line);font:.85rem system-ui,sans-serif;color:var(--fx-muted)}
.mn-key b{color:var(--fx-ink)}
.kit-menu .fx-acc{width:100%;font-family:system-ui,sans-serif}
.mn-note{margin:2rem 0 0!important;text-align:center;font:italic .95rem ui-serif,Georgia,serif;color:var(--fx-muted)!important}
.kit-menu footer{justify-content:center;gap:1.5rem}`,
 body:({site})=>`<main id="main">
<div class="mn-head"><a href="index.html">${site}</a><p>Seasonal kitchen &middot; Open Tue&ndash;Sun</p><hr></div>
<h1 class="fx-sr">Menu</h1>
<div class="fx-tabs" data-fx="tab-indicator"><div role="tablist" aria-label="Menu sections">${menu.map(([n],i)=>`<button role="tab" type="button" aria-selected="${i?'false':'true'}" aria-controls="mn-p${i}" id="mn-t${i}"${i?' tabindex="-1"':''}>${n}</button>`).join('')}<span class="fx-tabs-bar" aria-hidden="true"></span></div>
${menu.map(([n,items],i)=>`<div role="tabpanel" id="mn-p${i}" aria-labelledby="mn-t${i}" tabindex="0"${i?' hidden':''}><ul class="mn-items">${items.map(([name,desc,price,t])=>`<li><div class="mn-row"><b>${esc(name)}</b>${t?`<span class="mn-tags">${t.split(' ').map(x=>`<abbr title="${tag[x]}"><span aria-hidden="true">${x}</span><span class="fx-sr">${tag[x]}</span></abbr>`).join('')}</span>`:''}<i aria-hidden="true"></i><span class="mn-price">${price}</span></div><p class="mn-desc">${esc(desc)}</p></li>`).join('')}</ul></div>`).join('\n')}</div>
<p class="mn-key" aria-label="Dietary key"><span><b>V</b> Vegetarian</span><span><b>VG</b> Vegan</span><span><b>GF</b> Gluten free</span></p>
<div class="fx-acc" data-fx="accordion"><details><summary>Allergies and intolerances</summary><div><p>Please tell us about any allergy before you order. We handle nuts, gluten, dairy, eggs, fish and shellfish in our kitchen.</p></div></details><details><summary>Service and groups</summary><div><p>A 12.5% service charge is added for tables of six or more. All prices include VAT.</p></div></details></div>
<p class="mn-note">Print this page&rsquo;s address as a QR code for your tables.</p>
</main>`
}
