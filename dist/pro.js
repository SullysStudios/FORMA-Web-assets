// Pro state in the browser (S2-A3). Offline and honour-based, like the CLI: dist/licence.js verifies, dist/tiers-data.js says what Pro covers,
// dist/credit.js writes the credit. This file only holds the state and wires them together. Nothing leaves the device and nothing is a lock.
// Load after tiers-data.js, licence.js and credit.js.
//
// FormaPro.proState()        -> {enforced, active, preview, unlocked, pending, tier, holder, id, issued, expires, reason, memoryOnly, hasKey}
//     enforced: a public key exists, so gating applies. preview: not enforced yet, everything is open. active: a verified Pro licence is held.
//     unlocked: Pro features may be used (active, or preview). reason: why a stored or offered key is not active (malformed, bad-signature, expired, ...).
//     memoryOnly: the key could not be saved on this device, so Pro lasts for this tab only.
// FormaPro.activateLicence(key) -> Promise<{ok, reason, state}>. A bad key never changes the current state.
// FormaPro.clearLicence()    -> forgets the key. Exported code keeps working; only the credit returns.
// FormaPro.onProChange(fn)   -> fn(state) after any change; returns an unsubscribe function.
// FormaPro.applyCredit(source, format)  -> the source, with the credit when this export needs one. FormaPro.creditNote(format) says so in words.
// FormaPro.tierOf(slug)      -> 'pro' or 'free', the one place the site reads a template's tier (it matches registry.json, which check-tiers enforces).
// FormaPro.ready             -> resolves once a stored key has been checked.
// FormaPro.configure({publicKey, now, storage}) is a TEST HOOK for scripts/check-pro.mjs and scripts/pro-test.cjs. It swaps the verification key, the clock
//     and the storage so tests need no real key. It is not read from the URL, a global or the page; production never calls it.
const FormaPro=(()=>{
 const STORE='forma-licence',REASONS=['malformed','bad-signature','expired','not-yet-valid','no-public-key','unsupported']
 let hooks={},key='',verdict=null,pending=false,memoryOnly=false,seq=0,timer=0,done=Promise.resolve()
 const listeners=new Set()
 const store=()=>{try{return hooks.storage||globalThis.localStorage||null}catch{return null}}
 const verifyOptions=()=>({...(hooks.publicKey?{publicKey:hooks.publicKey}:{}),...(hooks.now===undefined?{}:{now:hooks.now})})
 const enforced=()=>licenceEnforced(verifyOptions())
 function snapshot(){
  const e=enforced(),v=verdict&&verdict.valid?verdict:null,active=e&&!!v
  return Object.freeze({
   enforced:e,active,preview:!e,unlocked:active||!e,pending,tier:active?'pro':e?'free':'preview',
   holder:v?v.holder:'',id:v?v.id:'',issued:v?v.issued:null,expires:v?v.expires:null,
   reason:verdict&&!verdict.valid?verdict.reason:(!e&&key?'no-public-key':''),memoryOnly,hasKey:!!key
  })
 }
 function emit(){const s=snapshot();for(const fn of [...listeners]){try{fn(s)}catch{}}}
 function expiry(){
  clearTimeout(timer);const s=snapshot()
  if(!s.active||!s.expires||typeof setTimeout!=='function')return
  const ms=s.expires*1000-(hooks.now===undefined?Date.now():hooks.now)+1000
  if(ms>0&&ms<2147483647)timer=setTimeout(()=>{check()},ms)
 }
 async function check(){
  const mine=++seq
  if(!key||!enforced()){verdict=null;pending=false;expiry();emit();return}
  pending=true
  const r=await verifyLicence(key,verifyOptions())
  if(mine!==seq)return
  verdict=r;pending=false;expiry();emit()
 }
 function load(){
  key='';verdict=null;memoryOnly=false
  try{const s=store(),v=s&&s.getItem(STORE);if(typeof v==='string')key=v.trim()}catch{key=''}
  done=check()
 }
 function save(value){
  try{const s=store();if(!s)throw 0;if(value)s.setItem(STORE,value);else s.removeItem(STORE);return true}catch{return false}
 }
 const api={
  proState:snapshot,
  async activateLicence(input){
   const candidate=String(input||'').trim()
   if(!candidate)return {ok:false,reason:'malformed',state:snapshot()}
   if(!enforced())return {ok:false,reason:'no-public-key',state:snapshot()}
   const r=await verifyLicence(candidate,verifyOptions())
   if(!r.valid)return {ok:false,reason:REASONS.includes(r.reason)?r.reason:'malformed',state:snapshot()}
   seq++;key=candidate;verdict=r;pending=false;memoryOnly=!save(candidate);expiry();emit()
   return {ok:true,reason:'',state:snapshot()}
  },
  clearLicence(){
   seq++;key='';verdict=null;pending=false;memoryOnly=false;save('');expiry();emit()
   return snapshot()
  },
  onProChange(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
  applyCredit(source,format){
   const s=snapshot()
   return !s.enforced||s.active?source:creditSource(source,format,{...formaTiers.brand,creditFormats:formaTiers.creditFormats,commentFormats:formaTiers.commentFormats})
  },
  creditNote(format){
   const s=snapshot()
   if(!s.enforced||s.active)return ''
   if(formaTiers.creditFormats.includes(format))return 'Free plan: this export carries a small "'+creditText(formaTiers.brand)+'" credit. A Pro licence removes it and covers commercial use.'
   if(formaTiers.commentFormats.includes(format))return 'Free plan: this file starts with a "'+creditText(formaTiers.brand)+'" comment. A Pro licence removes it and covers commercial use.'
   return ''
  },
  socialCredit(){const s=snapshot();return !s.enforced||s.active?'':creditText(formaTiers.brand)},
  tierOf(slug){return formaTiers.pro.includes(slug)?'pro':'free'},
  slugOf(name){return String(name).toLowerCase().replaceAll(' ','-')},
  // Templates are numbered in the site and named in tiers.json; this is the one bridge. Needs the global `presets` (presets.js).
  tierOfId(id){return typeof presets!=='undefined'&&presets[id]?api.tierOf(api.slugOf(presets[id][0])):'free'},
  // True when Pro features are held back: licensing is live and no valid licence is present. Previewing is never held back.
  locked(){return !snapshot().unlocked},
  // Names of the Pro templates a scene uses, so an export or a page can say exactly what needs a licence.
  proNamesIn(scene){
   const out=[];for(const l of (scene&&scene.layers)||[]){const id=l&&l.cfg&&l.cfg.id;if(Number.isInteger(id)&&api.tierOfId(id)==='pro'&&!out.includes(presets[id][0]))out.push(presets[id][0])}
   return out
  },
  get ready(){return done},
  configure(next){hooks={...next};load();return done},
  brandKeys:()=>formaTiers.brandKeys
 }
 load()
 if(typeof addEventListener==='function')addEventListener('storage',e=>{if(e.key===STORE||e.key===null)load()})
 return api
})()
// The Library asks this before it hands out a brand kit file (dist/app.js proLocked). True when Pro may be used: a verified licence, or licensing not switched on yet.
if(typeof window!=='undefined')window.formaProUnlocked=()=>FormaPro.proState().unlocked
