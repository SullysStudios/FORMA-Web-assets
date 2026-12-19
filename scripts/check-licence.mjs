// Licence keys: sign, verify, tamper, expiry, malformed input, and the issuing scripts' safety rails.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync,spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
const {verifyLicence}=createRequire(import.meta.url)('../dist/licence.js')
const dir=mkdtempSync(join(tmpdir(),'forma-licence-')),priv=join(dir,'private.jwk')
try{
 const gen=execFileSync('node',['scripts/licence-keygen.mjs',priv],{encoding:'utf8'})
 const publicKey=JSON.parse(gen.trim().split('\n').pop())
 assert(!('d' in publicKey),'public key must not carry the private part')
 assert.equal(spawnSync('node',['scripts/licence-keygen.mjs',priv]).status,1,'must not overwrite a key')
 assert.equal(spawnSync('node',['scripts/licence-keygen.mjs','./inrepo.jwk']).status,1,'must refuse a path inside the repo')
 assert(!existsSync('inrepo.jwk'))
 const issue=(...x)=>execFileSync('node',['scripts/licence-issue.mjs',priv,...x],{encoding:'utf8'}).trim()
 const life=issue('--holder','Ada','--id','L-test')
 const r=await verifyLicence(life,{publicKey});assert.deepEqual([r.valid,r.tier,r.id,r.holder,r.expires],[true,'pro','L-test','Ada',null])
 assert.equal((await verifyLicence('  '+life+'\n',{publicKey})).valid,true,'whitespace is trimmed')
 const dated=issue('--holder','Bo','--days','30'),t=Date.now()
 assert.equal((await verifyLicence(dated,{publicKey,now:t})).valid,true)
 assert.equal((await verifyLicence(dated,{publicKey,now:t+31*86400e3})).reason,'expired')
 assert.equal((await verifyLicence(dated,{publicKey,now:t-3*86400e3})).reason,'not-yet-valid')
 const [p,body,sig]=life.split('.')
 const forged=Buffer.from(JSON.stringify({...JSON.parse(Buffer.from(body,'base64url')),tier:'pro',holder:'Mallory'})).toString('base64url')
 assert.equal((await verifyLicence([p,forged,sig].join('.'),{publicKey})).reason,'bad-signature')
 assert.equal((await verifyLicence([p,body,sig.slice(0,10)+(sig[10]==='A'?'B':'A')+sig.slice(11)].join('.'),{publicKey})).valid,false)
 const other=JSON.parse(execFileSync('node',['scripts/licence-keygen.mjs',join(dir,'other.jwk')],{encoding:'utf8'}).trim().split('\n').pop())
 assert.equal((await verifyLicence(life,{publicKey:other})).reason,'bad-signature','a different key must not verify')
 writeFileSync(join(dir,'pub.json'),JSON.stringify(publicKey))
 const cli=(...x)=>spawnSync('node',['bin/lissome.mjs','licence',...x,'--public-key',join(dir,'pub.json')],{encoding:'utf8'})
 assert.match(cli(life).stdout,/Valid pro licence L-test for Ada, no expiry/)
 assert.equal(cli(life.slice(0,-3)+'AAA').status,1)
 for(const junk of ['',null,undefined,'x','LISSOME1.a','LISSOME2.a.b','LISSOME1.a.b.c','LISSOME1.%%%.!!!',{}])assert.equal((await verifyLicence(junk,{publicKey})).valid,false,String(junk))
 assert.equal((await verifyLicence(life)).reason,'no-public-key','ships without a key until the owner sets one')
 assert(!/BEGIN|"d"\s*:/.test(readFileSync('dist/licence.js','utf8')),'no private material in dist')
 console.log('Licence: sign, verify, expiry, tamper, wrong key and malformed input passed; keygen refuses repo paths and overwrites.')
}finally{rmSync(dir,{recursive:true,force:true})}
