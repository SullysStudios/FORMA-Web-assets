// Page kits (V2-4): static checks on the scaffold output. Real-browser checks are in scripts/kits-browser.cjs.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {kits,kitList} from '../kits/index.mjs'
const slugs=['404','coming-soon','maintenance','link-in-bio','event','menu','case-study','waitlist']
assert.deepEqual(Object.keys(kits).sort(),[...slugs].sort(),'the eight page kits')
const essentials=new Set(JSON.parse(readFileSync('mcp/snapshot/catalogue.json','utf8')).essentials.items.map(e=>e.slug))
for(const k of kitList){
 assert(k.title&&k.blurb&&['nav','bare'].includes(k.chrome),k.slug+' metadata')
 for(const e of k.essentials)assert(essentials.has(e),k.slug+' uses unknown essential '+e)
 assert(/^\s*\./.test(k.css)||/^\s*[@:]/.test(k.css),k.slug+' css')
 assert(k.slug==='404'?k.css.includes('.kit-404'):k.css.includes('kit-'+k.slug)||/\.(cs|mt|lb|ev|mn|cs2|wl)[-a-z0-9]*[{ ,.]/.test(k.css),k.slug+' css is scoped')
 assert(!/(^|[},])\s*(body|main|header|nav|footer|h1|h2|a|button)(?=[\s{,.:\[>+~])/.test(k.css.replace(/@media[^{]*\{/g,'')),k.slug+' css must not restyle bare elements')
}
const dir=mkdtempSync(join(tmpdir(),'lissome-kits-')),cli=join(process.cwd(),'bin/lissome.mjs')
const run=(...a)=>spawnSync('node',[cli,...a],{cwd:dir,encoding:'utf8',env:{...process.env,LISSOME_LICENCE:''}})
try{
 const hostile='A <img src=x onerror=alert(1)>&"\'Co'
 let r=run('init','--pages','home,'+slugs.join(','),'--site',hostile,'--dir','all');assert.equal(r.status,0,r.stderr)
 writeFileSync(join(dir,'brand.json'),JSON.stringify({accent:'#c8a46b',ink:'#222222'}))
 const out=join(dir,'all'),css=readFileSync(join(out,'site.css'),'utf8'),js=readFileSync(join(out,'site.js'),'utf8')
 assert(!/<img|onerror=alert\(1\)>|&"/.test(readdirSync(out).filter(f=>f.endsWith('.html')).map(f=>readFileSync(join(out,f),'utf8')).join('')),'site name is sanitised everywhere')
 assert(css.includes('prefers-reduced-motion')&&css.includes('data-motion="reduce"'),'reduced motion rules in the shared stylesheet')
 assert.doesNotThrow(()=>new Function(js),'site.js parses')
 for(const f of readdirSync(out).filter(f=>f.endsWith('.html'))){
  const h=readFileSync(join(out,f),'utf8'),slug=f.replace('.html',''),name=slug==='index'?'home':slug
  assert.equal((h.match(/<h1[ >]/g)||[]).length,1,f+': exactly one h1')
  assert.equal((h.match(/<main /g)||[]).length,1,f+': one main landmark')
  assert(/<html lang="en">/.test(h)&&/<title>.+<\/title>/.test(h)&&h.includes('name="viewport"'),f+': document basics')
  assert(!/https?:\/\/(?!yoursite\.com|example\.com)/.test(h.replace(/<style[\s\S]*?<\/style>/g,'')),f+': no external URLs')
  assert(h.includes('data-fx="motion-toggle"'),f+': reduced motion switch present')
  const ids=[...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,f+': duplicate ids')
  for(const m of h.matchAll(/href="\/?([a-z0-9-]+\.html)"/g))assert(existsSync(join(out,m[1])),f+' links to missing '+m[1])
  for(const m of h.matchAll(/(?:aria-labelledby|aria-controls|aria-describedby|for)="([^"]+)"/g))assert(ids.includes(m[1]),f+' refers to missing id '+m[1])
  if(kits[name])assert(h.includes('kit-'+name),f+': kit class')
 }
 const nf=readFileSync(join(out,'404.html'),'utf8');assert(nf.includes('href="/site.css"')&&nf.includes('src="/site.js"')&&!nf.includes('aria-current'),'404 works at any path depth')
 const home=readFileSync(join(out,'index.html'),'utf8');assert(home.includes('case-study.html')&&!home.includes('maintenance.html'),'nav lists content pages, not status pages')
 // Brand kit reaches every kit through the shared variables.
 r=run('init','--pages','404,waitlist','--dir','b','--brand','brand.json');assert.equal(r.status,0,r.stderr);assert(readFileSync(join(dir,'b','site.css'),'utf8').includes('--fx-accent:#c8a46b'))
 // Existing generic pages are unchanged by kits: no kit CSS unless a kit is used.
 r=run('init','--pages','about,work','--dir','plain');assert.equal(r.status,0);assert(!readFileSync(join(dir,'plain','site.css'),'utf8').includes('kit:'),'plain scaffold has no kit CSS')
 assert(!readFileSync(join(dir,'plain','about.html'),'utf8').includes('class="kit'))
 // --base for hosting under a sub-path, and validation.
 r=run('init','--pages','404','--dir','sub','--base','/my-site/');assert.equal(r.status,0,r.stderr);{const h=readFileSync(join(dir,'sub','404.html'),'utf8');assert(h.includes('href="/my-site/site.css"')&&h.includes('href="/my-site/index.html"'))}
 for(const bad of ['x','../x','/a b/','//evil.com/','http://x/'])assert.equal(run('init','--pages','404','--dir','badbase','--base',bad).status,1,'--base '+bad)
 // --hero: one embedded 3D hero plus its still poster in the kits that have a slot, nowhere else.
 r=run('init','--pages','home,coming-soon,event,case-study,404,menu','--hero','liquid-knot','--dir','hero');assert.equal(r.status,0,r.stderr)
 for(const f of ['liquid-knot.webp','liquid-knot-600.webp'])assert(existsSync(join(dir,'hero',f)),'poster '+f)
 for(const [f,n] of [['coming-soon',1],['event',1],['case-study',1],['404',0],['menu',0],['index',0]]){const h=readFileSync(join(dir,'hero',f+'.html'),'utf8');assert.equal((h.match(/<canvas /g)||[]).length,n,f+' canvas count');if(n){assert(h.includes('data-poster="liquid-knot.webp"')&&/<canvas [^>]*aria-label=/.test(h),f+': poster wired, canvas labelled');assert(!/https?:\/\/(?!yoursite\.com|example\.com)[^"\s)]*\.(js|css|webp|png|jpg)/.test(h),f+': offline')}}
 assert(!existsSync(join(dir,'all','liquid-knot.webp')),'plain kits stay free of hero files')
 assert.equal(run('init','--pages','event','--hero','nope','--dir','h1').status,1);assert.equal(run('init','--pages','event','--hero','magnetic-cta','--dir','h2').status,1)
 r=run('init','--pages','menu','--hero','liquid-knot','--dir','h3');assert.equal(r.status,0);assert(/none of these pages has a hero slot/.test(r.stdout)&&!existsSync(join(dir,'h3','liquid-knot.webp')),'no stray files when no kit has a hero slot')
 // Starter copy must not ship invented results or sign-up counts that could be published as real.
 for(const s of slugs)for(const [,to] of readFileSync(join(dir,'all',s+'.html'),'utf8').matchAll(/data-fx="count-up" data-to="([^"]*)"/g))assert.equal(to,'0',s+': count-up figures ship as placeholders')
 // Overwrite protection and listing.
 r=run('init','--pages','404','--dir','all');assert.notEqual(r.status,0,'existing files need --force')
 r=run('kits');assert.equal(r.status,0);for(const s of slugs)assert(r.stdout.includes(s),'kits lists '+s)
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('Page kits: 8 kits scaffold with one h1 and one main, valid links and ids, no external URLs, reduced motion rules, brand kit and sanitised names.')
