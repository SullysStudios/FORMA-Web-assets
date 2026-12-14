// Make an Ed25519 licence keypair. Run on a trusted machine, not in this repository.
//   node scripts/licence-keygen.mjs <private-key-file>
// Writes the private JWK to the file (mode 600) and prints the public JWK to paste into LICENCE_PUBLIC_KEY in dist/licence.js.
import {writeFileSync,existsSync} from 'node:fs'
import {resolve,relative,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
const repo=resolve(fileURLToPath(import.meta.url),'..','..')
const out=process.argv[2]
if(!out){console.error('Usage: node scripts/licence-keygen.mjs <private-key-file outside the repo>');process.exit(1)}
const file=resolve(out),rel=relative(repo,file)
if(!rel.startsWith('..')&&!isAbsolute(rel)){console.error('Refusing to write a private key inside the repository. Choose a path outside '+repo);process.exit(1)}
if(existsSync(file)){console.error('Refusing to overwrite '+file);process.exit(1)}
const {publicKey,privateKey}=await crypto.subtle.generateKey({name:'Ed25519'},true,['sign','verify'])
writeFileSync(file,JSON.stringify(await crypto.subtle.exportKey('jwk',privateKey))+'\n',{mode:0o600})
console.log('Private key written to '+file+'. Back it up offline; losing it means no new keys, leaking it means anyone can mint keys.')
console.log('Public key for dist/licence.js:\n'+JSON.stringify(await crypto.subtle.exportKey('jwk',publicKey)))
