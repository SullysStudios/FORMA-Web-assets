// Static checks for Lissome Essentials. Browser behaviour is covered by scripts/essentials-browser.cjs.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const X=new Function(['essentials','essentials-plus'].map(n=>readFileSync('dist/'+n+'.js','utf8')).join('\n')+'\nreturn {essentials,essentialGroups,essentialParts,essentialSource}')()
const slugs=new Set()
for(const e of X.essentials){
 for(const k of ['slug','name','group','scope','summary','html','css'])assert(typeof e[k]==='string'&&e[k].length,e.slug+' '+k)
 assert(/^[a-z0-9-]+$/.test(e.slug)&&!slugs.has(e.slug),e.slug);slugs.add(e.slug)
 assert(X.essentialGroups.includes(e.group),e.slug+' group')
 const p=X.essentialParts(e),src=X.essentialSource(e)
 assert(p.css.includes('.'+e.scope),e.slug+' scope')
 assert(p.css.includes('prefers-reduced-motion')&&p.css.includes('[data-motion="reduce"]'),e.slug+' reduced motion')
 if(p.js){new Function(p.js);assert(!/\beval\(|new Function|document\.write/.test(p.js),e.slug+' unsafe js');if(e.slug!=='motion-toggle'&&e.slug!=='top-loader'&&e.slug!=='toast')assert(p.js.includes('data-fx="'+e.slug+'"')||p.js.includes("[data-fx=\""+e.slug),e.slug+' selector')}
 assert(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(src),e.slug+' external URL')
 assert(Buffer.byteLength(src)<9000,e.slug+' too large: '+src.length)
 // Interactive controls are real buttons, inputs, links or details.
 assert(!/<div[^>]*onclick/.test(e.html),e.slug+' div click')
 // Every button has a type, every input a label or aria-label.
 for(const b of e.html.match(/<button[^>]*>/g)||[])assert(/type="button"/.test(b),e.slug+' button type')
 for(const i of (e.html.match(/<(input|textarea)[^>]*>/g)||[]))assert(/aria-label=|id="[^"]+"/.test(i),e.slug+' input label')
}
assert.equal(X.essentials.length,slugs.size)
for(const g of X.essentialGroups)assert(X.essentials.some(e=>e.group===g),g)
// Shape and type variables listed in the file header are really read, each with a fallback (so the default look is unchanged).
const themeVars=['--fx-radius','--fx-card-pad','--fx-card-bg','--fx-card-ink','--fx-card-width','--fx-card-ratio','--fx-heading-size','--fx-heading-max','--fx-heading-font','--fx-reveal-width','--fx-reveal-gap','--fx-reveal-min','--fx-weight']
const allCss=X.essentials.map(e=>X.essentialParts(e).css).join('\n')
for(const v of themeVars)assert(new RegExp('var\\('+v+',[^)]').test(allCss),v+' is documented but no component reads it with a fallback')
console.log('Essentials: '+slugs.size+' components in '+X.essentialGroups.length+' groups, scoped, reduced-motion aware, no external URLs, all under 9 KB.')
