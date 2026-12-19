// Free and Pro (docs/LICENCE-TIERS.md): the tier list is sound, and the CLI gates honestly on a test key.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync,spawnSync} from 'node:child_process'
const tiers=JSON.parse(readFileSync('dist/tiers.json','utf8')),all=JSON.parse(readFileSync('dist/registry.json','utf8')).templates
// registry.json is the single source of truth the CLI, MCP and site read; it must match tiers.json exactly.
assert.deepEqual(all.filter(t=>t.tier==='pro').map(t=>t.slug).sort(),[...tiers.pro].sort(),'registry tier flags differ from tiers.json; run npm run build')
assert(all.every(t=>t.tier==='pro'||t.tier==='free'),'every template needs a tier')
const slugs=new Set(all.map(t=>t.slug)),live=all.filter(t=>!t.retired)
for(const s of tiers.pro)assert(slugs.has(s),'unknown Pro slug '+s)
assert.equal(new Set(tiers.pro).size,tiers.pro.length,'duplicate Pro slug')
const share=tiers.pro.length/live.length
assert(share>=.12&&share<=.18,'Pro should be roughly 15% of templates, is '+(share*100).toFixed(1)+'%')
for(const s of ['liquid-knot','helix-stack','spiral-galaxy','magnetic-cta','liquid-type','iris-portal'])assert(!tiers.pro.includes(s),s+' is a free flagship and must stay free')
for(const g of new Set(live.map(t=>t.group)))assert(live.some(t=>t.group===g&&!tiers.pro.includes(t.slug)),g+' must keep free templates')
assert(!tiers.pro.some(s=>/^(retired)$/.test(s)))
// CLI behaviour with a throwaway key pair.
const dir=mkdtempSync(join(tmpdir(),'lissome-tiers-')),priv=join(dir,'private.jwk')
try{
 const gen=execFileSync('node',['scripts/licence-keygen.mjs',priv],{encoding:'utf8'})
 writeFileSync(join(dir,'pub.json'),gen.trim().split('\n').pop())
 const key=execFileSync('node',['scripts/licence-issue.mjs',priv,'--holder','Test'],{encoding:'utf8'}).trim()
 const cli=join(process.cwd(),'bin/lissome.mjs'),run=(args,env={})=>spawnSync('node',[cli,...args],{cwd:dir,encoding:'utf8',env:{...process.env,LISSOME_LICENCE:'',...env}})
 const pub=['--public-key',join(dir,'pub.json')],pro='silk-canopy',free='liquid-knot'
 // Preview mode (no public key anywhere): everything open, no credit, a friendly note.
 let r=run(['add',pro,'--format','html','--out','pre']);assert.equal(r.status,0,r.stderr);assert(/free while licensing is in preview/.test(r.stdout))
 assert(!/Made with/.test(readFileSync(join(dir,'pre',pro+'.html'),'utf8')),'no credit before licensing launches')
 assert.match(run(['licence']).stdout,/not launched yet/)
 // Enforced, no licence: Pro template refused with an upgrade message; free template works with a credit.
 r=run(['add',pro,...pub,'--out','a']);assert.equal(r.status,1);assert(/Pro template/.test(r.stderr)&&/lissome list --free/.test(r.stderr),r.stderr);assert(!existsSync(join(dir,'a')))
 r=run(['add',free,'--format','html',...pub,'--out','b']);assert.equal(r.status,0,r.stderr)
 const html=readFileSync(join(dir,'b',free+'.html'),'utf8');assert(/Made with Lissome/.test(html)&&html.lastIndexOf('Made with')<html.lastIndexOf('</body>'),'credit sits inside the page')
 r=run(['add',free,'--format','module',...pub,'--out','c']);assert(readFileSync(join(dir,'c',free+'.mjs'),'utf8').startsWith('// Made with Lissome'))
 r=run(['add',free,'--format','vue',...pub,'--out','v']);assert(!/Made with/.test(readFileSync(join(dir,'v','liquid-knot.vue' ),'utf8')),'other formats are left untouched')
 assert.match(run(['licence',...pub]).stdout,/Free plan/)
 // Enforced, valid licence: Pro template, no credit, brand kit.
 r=run(['add',pro,'--format','html',...pub,'--licence',key,'--out','d']);assert.equal(r.status,0,r.stderr);assert(!/Made with/.test(readFileSync(join(dir,'d',pro+'.html'),'utf8')))
 writeFileSync(join(dir,'brand.json'),JSON.stringify({accent:'#c8a46b',ink:'#efe7da',paper:'#1c1713',radius:'6px',headingFont:"Georgia, serif"}))
 r=run(['add','toast','--brand','brand.json',...pub,'--licence',key,'--out','e']);assert.equal(r.status,0,r.stderr)
 const toast=readFileSync(join(dir,'e','toast.html'),'utf8');assert(toast.includes('--fx-accent:#c8a46b')&&toast.includes('--fx-radius:6px'))
 r=run(['add','toast','--brand','brand.json',...pub,'--out','f']);assert.equal(r.status,1);assert(/Brand kits needs a Pro licence/.test(r.stderr))
 // Brand kit values cannot smuggle markup or CSS.
 for(const bad of [{accent:'red;}</style><script>alert(1)</script>'},{radius:'1px}body{x:y'},{headingFont:'a</style>'},{nope:'#fff'},{}]){
  writeFileSync(join(dir,'bad.json'),JSON.stringify(bad));r=run(['add','toast','--brand','bad.json','--out','g']);assert.equal(r.status,1,JSON.stringify(bad))
 }
 // Multi-page scaffold (Pro).
 r=run(['init','--pages','about,work','--site','A <b>&"Co','--dir','site1']);assert.equal(r.status,0,r.stderr)
 for(const f of ['index.html','about.html','work.html','site.css','site.js'])assert(existsSync(join(dir,'site1',f)),f)
 const home=readFileSync(join(dir,'site1','index.html'),'utf8')
 for(const f of ['about.html','work.html'])assert(home.includes('href="'+f+'"'));assert(!/<b>|&"/.test(home),'site name is sanitised')
 r=run(['init','--pages','about,work','--dir','site2','--brand','brand.json',...pub,'--licence',key]);assert.equal(r.status,0,r.stderr);assert(readFileSync(join(dir,'site2','site.css'),'utf8').includes('--fx-accent:#c8a46b'))
 r=run(['init','--pages','about',...pub,'--dir','site3']);assert.equal(r.status,1);assert(/Multi-page scaffolding needs a Pro licence/.test(r.stderr)&&!existsSync(join(dir,'site3')))
 r=run(['poster','silk-canopy',...pub,'--out','p']);assert.equal(r.status,1);assert(/Brand-coloured posters needs a Pro licence/.test(r.stderr)&&!existsSync(join(dir,'p')),'poster is a Pro feature once licensing is live')
 for(const bad of ['../x','a b','Home,home','a,,a','x'.repeat(31),Array.from({length:13},(_,i)=>'p'+i).join(',')]){r=run(['init','--pages',bad,'--dir','site4']);assert.equal(r.status,1,bad)}
 assert(!existsSync(join(dir,'site4')))
 // An invalid key never silently downgrades when licensing is live.
 r=run(['add',free,...pub,'--licence','LISSOME1.a.b','--out','h']);assert.equal(r.status,1);assert(/Licence not valid/.test(r.stderr))
 r=run(['list','--pro','--limit','200']);assert(r.stdout.includes('silk-canopy'))
 r=run(['list','--free','--limit','200']);assert(!r.stdout.includes('silk-canopy')&&r.stdout.includes('liquid-knot'))
 // Regression guard: with no public key set, everything is open. Nothing is refused, no credit appears, bad keys are ignored.
const lib=await import('node:module').then(m=>m.createRequire(import.meta.url)('../dist/licence.js'))
if(readFileSync('dist/licence.js','utf8').includes('const LICENCE_PUBLIC_KEY=null')){
 assert.equal(lib.licenceEnforced(),false,'no key must mean not enforced')
 const open=mkdtempSync(join(tmpdir(),'lissome-open-'))
 try{
  writeFileSync(join(open,'brand.json'),JSON.stringify({accent:'#123456'}))
  const go=(args,env={})=>spawnSync('node',[join(process.cwd(),'bin/lissome.mjs'),...args],{cwd:open,encoding:'utf8',env:{...process.env,LISSOME_LICENCE:'',...env}})
  let n=0
  for(const slug of tiers.pro)for(const [fmt,env] of [['html',{}],['module',{LISSOME_LICENCE:'garbage'}]]){
   const r=go(['add',slug,'--format',fmt,'--out',join(open,slug+fmt)],env);assert.equal(r.status,0,slug+' '+fmt+': '+r.stderr)
   const out=readFileSync(join(open,slug+fmt,slug+(fmt==='html'?'.html':'.mjs')),'utf8');assert(!/Made with/.test(out),slug+' got a credit before licensing launched');n++
  }
  assert.equal(go(['add','toast','--brand','brand.json','--out','e']).status,0,'brand kits open before launch')
  assert.equal(go(['init','--pages','about','--dir','s']).status,0,'scaffold open before launch')
  assert.equal(go(['add','liquid-knot','--format','html','--licence','LISSOME1.junk.junk','--out','j']).status,0,'a bad key is ignored before launch')
  console.log('Open before launch: all '+n+' Pro template exports, brand kits and scaffolding work with no key, no credit.')
 }finally{rmSync(open,{recursive:true,force:true})}
}else console.log('A licence public key is set: skipping the pre-launch openness check.')
console.log('Tiers: '+tiers.pro.length+' Pro templates ('+(share*100).toFixed(0)+'%), preview mode open, gating, credit, brand kits and unsafe brand values checked.')
}finally{rmSync(dir,{recursive:true,force:true})}
