// Lissome licence check (S2-C3). Offline, no accounts, no network.
// A key is LISSOME1.<payload>.<signature>: base64url JSON payload, Ed25519 signature over "LISSOME1.<payload>".
// verifyLicence() is shared by the site, CLI and MCP. It never throws and never phones home.
// Keys are issued with scripts/licence-issue.mjs. The private key stays off this repository.
const LICENCE_PREFIX='LISSOME1'
// Public verification key (JWK, kty OKP, crv Ed25519). null until the owner runs scripts/licence-keygen.mjs and pastes it here.
const LICENCE_PUBLIC_KEY=null
const LICENCE_TIERS=['pro']
function licenceB64(s){
 s=String(s).replace(/-/g,'+').replace(/_/g,'/')
 s+='='.repeat((4-s.length%4)%4)
 const bin=atob(s),out=new Uint8Array(bin.length)
 for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i)
 return out
}
async function verifyLicence(key,options={}){
 const bad=reason=>({valid:false,reason})
 try{
  const jwk=options.publicKey||LICENCE_PUBLIC_KEY,subtle=globalThis.crypto&&globalThis.crypto.subtle
  if(!jwk)return bad('no-public-key')
  if(!subtle)return bad('unsupported')
  const parts=String(key||'').trim().split('.')
  if(parts.length!==3||parts[0]!==LICENCE_PREFIX||!/^[A-Za-z0-9_-]+$/.test(parts[1]+parts[2]))return bad('malformed')
  let publicKey
  try{publicKey=await subtle.importKey('jwk',jwk,{name:'Ed25519'},false,['verify'])}catch{return bad('unsupported')}
  const data=new TextEncoder().encode(parts[0]+'.'+parts[1])
  if(!await subtle.verify({name:'Ed25519'},publicKey,licenceB64(parts[2]),data))return bad('bad-signature')
  const p=JSON.parse(new TextDecoder().decode(licenceB64(parts[1])))
  if(!p||p.v!==1||!LICENCE_TIERS.includes(p.tier)||typeof p.id!=='string')return bad('malformed')
  const now=Math.floor((options.now===undefined?Date.now():options.now)/1000)
  if(Number.isFinite(p.iat)&&p.iat>now+86400)return bad('not-yet-valid')
  if(p.exp!==undefined&&(!Number.isFinite(p.exp)||p.exp<now))return bad('expired')
  return {valid:true,tier:p.tier,id:p.id,holder:typeof p.holder==='string'?p.holder:'',issued:p.iat||null,expires:p.exp||null}
 }catch{return bad('malformed')}
}
// True once a public key exists, so gating can apply. Before that, nothing can be sold or verified and every feature stays open.
function licenceEnforced(options={}){return !!(options.publicKey||LICENCE_PUBLIC_KEY)}
if(typeof module!=='undefined'&&module.exports)module.exports={verifyLicence,licenceEnforced,LICENCE_PREFIX,LICENCE_TIERS}
