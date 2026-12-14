// Free and Pro (docs/LICENCE-TIERS.md): the tier list is sound, and the CLI gates honestly on a test key.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdtempSync,rmSync,existsSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync,spawnSync} from 'node:child_process'
const tiers=JSON.parse(readFileSync('dist/tiers.json','utf8')),all=JSON.parse(readFileSync('dist/registry.json','utf8')).templates
const slugs=new Set(all.map(t=>t.slug)),live=all.filter(t=>!t.retired)
for(const s of tiers.pro)assert(slugs.has(s),'unknown Pro slug '+s)
assert.equal(new Set(tiers.pro).size,tiers.pro.length,'duplicate Pro slug')
const share=tiers.pro.length/live.length
assert(share>=.12&&share<=.18,'Pro should be roughly 15% of templates, is '+(share*100).toFixed(1)+'%')
for(const s of ['liquid-knot','helix-stack','spiral-galaxy','magnetic-cta','liquid-type','iris-portal'])assert(!tiers.pro.includes(s),s+' is a free flagship and must stay free')
for(const g of new Set(live.map(t=>t.group)))assert(live.some(t=>t.group===g&&!tiers.pro.includes(t.slug)),g+' must keep free templates')
assert(!tiers.pro.some(s=>/^(retired)$/.test(s)))
// CLI behaviour with a throwaway key pair.
const dir=mkdtempSync(join(tmpdir(),'forma-tiers-')),priv=join(dir,'private.jwk')
try{
 const gen=execFileSync('node',['scripts/licence-keygen.mjs',priv],{encoding:'utf8'})
 writeFileSync(join(dir,'pub.json'),gen.trim().split('\n').pop())
 const key=execFileSync('node',['scripts/licence-issue.mjs',priv,'--holder','Test'],{encoding:'utf8'}).trim()
 const cli=join(process.cwd(),'bin/forma.mjs'),run=(args,env={})=>spawnSync('node',[cli,...args],{cwd:dir,encoding:'utf8',env:{...process.env,FORMA_LICENCE:'',...env}})
 const pub=['--public-key',join(dir,'pub.json')],pro='silk-canopy',free='liquid-knot'
 // Preview mode (no public key anywhere): everything open, no credit, a friendly note.
 let r=run(['add',pro,'--format','html','--out','pre']);assert.equal(r.status,0,r.stderr);assert(/free while licensing is in preview/.test(r.stdout))
 assert(!/Made with/.test(readFileSync(join(dir,'pre',pro+'.html'),'utf8')),'no credit before licensing launches')
 assert.match(run(['licence']).stdout,/not launched yet/)
 // Enforced, no licence: Pro template refused with an upgrade message; free template works with a credit.
 r=run(['add',pro,...pub,'--out','a']);assert.equal(r.status,1);assert(/Pro template/.test(r.stderr)&&/forma list --free/.test(r.stderr),r.stderr);assert(!existsSync(join(dir,'a')))
 r=run(['add',free,'--format','html',...pub,'--out','b']);assert.equal(r.status,0,r.stderr)
 const html=readFileSync(join(dir,'b',free+'.html'),'utf8');assert(/Made with Forma/.test(html)&&html.lastIndexOf('Made with')<html.lastIndexOf('</body>'),'credit sits inside the page')
 r=run(['add',free,'--format','module',...pub,'--out','c']);assert(readFileSync(join(dir,'c',free+'.mjs'),'utf8').startsWith('// Made with Forma'))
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
 // An invalid key never silently downgrades when licensing is live.
 r=run(['add',free,...pub,'--licence','FORMA1.a.b','--out','h']);assert.equal(r.status,1);assert(/Licence not valid/.test(r.stderr))
 r=run(['list','--pro','--limit','200']);assert(r.stdout.includes('silk-canopy'))
 r=run(['list','--free','--limit','200']);assert(!r.stdout.includes('silk-canopy')&&r.stdout.includes('liquid-knot'))
 console.log('Tiers: '+tiers.pro.length+' Pro templates ('+(share*100).toFixed(0)+'%), preview mode open, gating, credit, brand kits and unsafe brand values checked.')
}finally{rmSync(dir,{recursive:true,force:true})}
