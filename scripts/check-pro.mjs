// Browser Pro state (S2-A3, PR 1): the state machine, expiry, tampering, corrupt storage, and credit parity with the CLI.
// dist/pro.js is a browser script, so it runs here in a vm context with a fake storage. Keys come from a throwaway pair in a temp dir outside the repo.
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync,spawnSync} from 'node:child_process'
const read=f=>readFileSync(f,'utf8'),tiers=JSON.parse(read('dist/tiers.json')),brand=JSON.parse(read('dist/brand.json'))
// The generated script must be exactly what the build writes from tiers.json and brand.json.
const gen=read('dist/tiers-data.js'),{_comment,...rest}=tiers
assert.equal(gen.split('\n')[1],'const lissomeTiers='+JSON.stringify({...rest,brand:{name:brand.name,site:brand.site||null}}),'dist/tiers-data.js is stale; run npm run build')
assert(/forma-licence/.test(read('dist/pro.js'))&&brand.frozen.storagePrefixes.includes('forma-licence'),'storage name must be a frozen identifier')
assert(!/location\.|URLSearchParams|window\.[A-Z_]*KEY/.test(read('dist/pro.js')),'the test hook must not read the URL or a page global')
const dir=mkdtempSync(join(tmpdir(),'lissome-pro-')),priv=join(dir,'private.jwk')
const sources=['dist/tiers-data.js','dist/licence.js','dist/credit.js','dist/pro.js'].map(read)
function fakeStorage(seed={}){const m=new Map(Object.entries(seed));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>void m.set(k,String(v)),removeItem:k=>void m.delete(k),_m:m}}
function load(extra={}){
 const ctx=vm.createContext({crypto:globalThis.crypto,TextEncoder,TextDecoder,atob,setTimeout,clearTimeout,console,...extra})
 for(const s of sources)vm.runInContext(s,ctx)
 return {ctx,pro:vm.runInContext('LissomePro',ctx)}
}
try{
 const out=execFileSync('node',['scripts/licence-keygen.mjs',priv],{encoding:'utf8'}),publicKey=JSON.parse(out.trim().split('\n').pop())
 const other=JSON.parse(execFileSync('node',['scripts/licence-keygen.mjs',join(dir,'other.jwk')],{encoding:'utf8'}).trim().split('\n').pop())
 const issue=(...x)=>execFileSync('node',['scripts/licence-issue.mjs',priv,...x],{encoding:'utf8'}).trim()
 const life=issue('--holder','Ada','--id','L-pro'),dated=issue('--holder','Bo','--days','30','--id','L-dated'),t=Date.now()
 const flip=k=>{const [a,b,c]=k.split('.');return [a,b,c.slice(0,8)+(c[8]==='A'?'B':'A')+c.slice(9)].join('.')}

 // Preview: no public key in the shipped dist/licence.js, so nothing is enforced and nothing is credited.
 {
  const {pro}=load({localStorage:fakeStorage()});await pro.ready
  const s=pro.proState();assert.deepEqual([s.enforced,s.active,s.preview,s.unlocked,s.tier],[false,false,true,true,'preview'])
  assert.equal(pro.applyCredit('<body></body>','html'),'<body></body>');assert.equal(pro.creditNote('html'),'');assert.equal(pro.socialCredit(),'')
  const r=await pro.activateLicence(life);assert.deepEqual([r.ok,r.reason],[false,'no-public-key'],'a key cannot be accepted before licensing exists')
  assert.equal(pro.proState().hasKey,false,'and nothing is stored')
  assert.equal(vm.runInContext('window.lissomeProUnlocked',vm.createContext({window:{}}))===undefined,true)
 }
 // Enforced, no key: free, credit applied.
 const st=fakeStorage(),{ctx,pro}=load({localStorage:st,window:{}})
 await pro.configure({publicKey,now:t,storage:st})
 let s=pro.proState();assert.deepEqual([s.enforced,s.active,s.preview,s.unlocked,s.tier,s.reason],[true,false,false,false,'free',''])
 assert(/Made with Lissome/.test(pro.applyCredit('<body>x</body>','html')))
 for(const badge of ['<a class="forma-credit">Made with Forma</a>',"<span data-forma-credit>Made with Forma</span>",pro.applyCredit('<body></body>','html')]){
  assert.equal(pro.applyCredit(badge,'html'),badge)
 }
 const events=[];const off=pro.onProChange(x=>events.push(x.active))
 // Wrong key, tampered, malformed, empty: refused, state untouched, nothing stored.
 for(const [k,reason] of [[life.replace(/\.[^.]+$/,'.'+'A'.repeat(86)),'bad-signature'],[flip(life),'bad-signature'],['LISSOME1.x',"malformed"],['',"malformed"],['not a key','malformed']]){
  const r=await pro.activateLicence(k);assert.equal(r.ok,false,k);assert.equal(r.reason,reason,k)
  assert.equal(pro.proState().active,false);assert(!st._m.has('forma-licence'))
 }
 await pro.configure({publicKey:other,now:t,storage:st});assert.equal((await pro.activateLicence(life)).reason,'bad-signature','a key from another issuer');await pro.configure({publicKey,now:t,storage:st});events.length=0
 assert.equal(events.length,0,'a refused key emits nothing')
 // Valid key: active, stored, credit gone, listeners told.
 let r=await pro.activateLicence('  '+life+'\n');assert.equal(r.ok,true)
 s=pro.proState();assert.deepEqual([s.active,s.tier,s.holder,s.id,s.expires,s.unlocked],[true,'pro','Ada','L-pro',null,true])
 assert.equal(st._m.get('forma-licence'),life);assert.deepEqual(events,[true])
 assert.equal(pro.applyCredit('<body>x</body>','html'),'<body>x</body>');assert.equal(pro.creditNote('react'),'')
 assert.equal(vm.runInContext('window.lissomeProUnlocked()',ctx),true,'the Library brand kit hook')
 // A new page load re-verifies the stored key.
 {const {pro:p2}=load({localStorage:st,window:{}});await p2.configure({publicKey,now:t,storage:st});assert.equal(p2.proState().active,true);assert.equal(p2.proState().holder,'Ada')}
 // Remove: back to free; the exported code keeps working (nothing to revoke).
 pro.clearLicence();s=pro.proState();assert.deepEqual([s.active,s.hasKey,st._m.has('forma-licence')],[false,false,false]);assert.deepEqual(events,[true,false])
 // Expiry: valid today, expired later, kept on the device so the panel can say why.
 await pro.activateLicence(dated);assert.equal(pro.proState().active,true);assert(pro.proState().expires>t/1000)
 {const st2=fakeStorage({'forma-licence':dated}),{pro:p3}=load({localStorage:st2,window:{}})
  await p3.configure({publicKey,now:t+31*86400e3,storage:st2});s=p3.proState()
  assert.deepEqual([s.active,s.reason,s.hasKey,s.tier],[false,'expired',true,'free']);assert(/Made with/.test(p3.applyCredit('<body></body>','embed')),'an expired key means the credit returns')
  await p3.configure({publicKey,now:t-3*86400e3,storage:st2});assert.equal(p3.proState().reason,'not-yet-valid')}
 // Corrupt, blocked and missing storage never throw.
 for(const bad of ['garbage','LISSOME1.%%%.!!!','{"a":1}','\u0000','x'.repeat(5000)]){
  const sb=fakeStorage({'forma-licence':bad}),{pro:p}=load({localStorage:sb,window:{}});await p.configure({publicKey,now:t,storage:sb})
  assert.equal(p.proState().active,false);assert.equal(p.proState().reason,'malformed');assert(/Made with/.test(p.applyCredit('<body></body>','html')))
 }
 {const throwing={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')},removeItem(){throw Error('blocked')}}
  const {pro:p}=load({window:{}});await p.configure({publicKey,now:t,storage:throwing})
  assert.equal(p.proState().active,false)
  r=await p.activateLicence(life);assert.equal(r.ok,true,'Pro still works for this session');assert.equal(p.proState().memoryOnly,true,'and the UI is told it was not saved')
  p.clearLicence();assert.equal(p.proState().active,false)
  const blocked=vm.createContext({crypto:globalThis.crypto,TextEncoder,TextDecoder,atob,setTimeout,clearTimeout,window:{}})
  Object.defineProperty(blocked,'localStorage',{get(){throw Error('SecurityError')}})
  for(const x of sources)vm.runInContext(x,blocked)
  assert.equal(vm.runInContext('LissomePro.proState().active',blocked),false,'a blocked localStorage getter does not throw at load')}
 // Preview with a stored key (a key saved earlier, public key removed): nothing is verified, nothing is credited.
 {const sp=fakeStorage({'forma-licence':life}),{pro:p}=load({localStorage:sp,window:{}});await p.ready
  s=p.proState();assert.deepEqual([s.enforced,s.active,s.unlocked,s.reason],[false,false,true,'no-public-key'])}
 off()
 // Pro templates come from tiers.json through one adapter and agree with the registry.
 const reg=JSON.parse(read('dist/registry.json')).templates
 for(const x of reg)assert.equal(pro.tierOf(x.slug),x.tier,x.slug)

 pro.clearLicence();assert.equal(pro.proState().active,false)
 // Credit parity with the CLI: whatever `lissome add` writes for a free plan equals the browser's credit applied to the same plain file.
 writeFileSync(join(dir,'pub.json'),JSON.stringify(publicKey))
 const cli=(args,cwd)=>spawnSync('node',[join(process.cwd(),'bin/lissome.mjs'),...args],{cwd:dir,encoding:'utf8',env:{...process.env,LISSOME_LICENCE:''}})
 const name='liquid-knot',pubArg=['--public-key',join(dir,'pub.json')]
 const files=o=>{const d=join(dir,o);return readdirSync(d).filter(f=>!/\.(webp|png|jpe?g)$/.test(f)).map(f=>[f,read(join(d,f))])}
 let checked=[]
 for(const format of ['html','embed','webflow','module','react','preset','vue','svelte','framer','wordpress','shopify']){
  let a=cli(['add',name,'--format',format,'--out','raw-'+format]);assert.equal(a.status,0,format+a.stderr)
  a=cli(['add',name,'--format',format,...pubArg,'--out','free-'+format]);assert.equal(a.status,0,format+a.stderr)
  const raw=files('raw-'+format),free=files('free-'+format)
  assert.deepEqual(raw.map(x=>x[0]),free.map(x=>x[0]))
  raw.forEach(([file,text],i)=>{
   const credited=free[i][1]
   // react writes the component and a companion module; the companion is credited as a module. Every other file is credited by its format.
   const fmt=format==='react'&&/\.mjs$/.test(file)?'module':format
   assert.equal(pro.applyCredit(text,fmt),credited,format+' '+file+': browser and CLI credit differ')
   checked.push(format+(credited===text?' (untouched)':' (credited)'))
  })
 }
 assert(/Made with Lissome/.test(files('free-html')[0][1])&&/lissome-credit/.test(files('free-html')[0][1]))
 for(const f of ['vue','svelte','framer','wordpress','shopify','preset'])assert(!/Made with/.test(files('free-'+f).map(x=>x[1]).join('')),f+' must stay untouched')
 // With a site in brand.json the credit is a keyboard-reachable link to it, otherwise plain text.
 if(brand.site){const h=files('free-html')[0][1];assert(h.includes('<a class="lissome-credit" data-lissome-credit href="'+brand.site+'" rel="noopener">'),'credit links to the brand site')}
 // The credit never breaks a page: one pill, before </body>, print-hidden, focus ring defined.
 const html=files('free-html')[0][1];assert.equal((html.match(/data-lissome-credit/g)||[]).length,1);assert(html.lastIndexOf('data-lissome-credit')<html.lastIndexOf('</body>'));assert(/@media print\{\.lissome-credit\{display:none\}\}/.test(html)&&/:focus-visible/.test(html))
 console.log('Pro (browser): state machine, expiry, tamper, wrong key, corrupt and blocked storage, preview vs enforced, and credit parity with the CLI passed ('+[...new Set(checked)].join(', ')+').')
}finally{rmSync(dir,{recursive:true,force:true})}
