// Issue a licence key. Needs the private key file made by licence-keygen.mjs.
//   node scripts/licence-issue.mjs <private-key-file> --holder "Name or email" [--tier pro] [--days 365] [--id L-0001]
// Omit --days for a lifetime key. Prints the key; nothing is stored.
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
const a=process.argv.slice(2),file=a[0],opt=n=>{const i=a.indexOf('--'+n);return i>0?a[i+1]:undefined}
if(!file||!opt('holder')){console.error('Usage: node scripts/licence-issue.mjs <private-key-file> --holder "Name" [--tier pro] [--days n] [--id L-0001]');process.exit(1)}
const jwk=JSON.parse(readFileSync(file,'utf8')),b64=b=>Buffer.from(b).toString('base64url')
const now=Math.floor(Date.now()/1000),days=opt('days')
const payload={v:1,id:opt('id')||'L-'+randomBytes(4).toString('hex'),tier:opt('tier')||'pro',holder:opt('holder'),iat:now,...(days&&{exp:now+Math.round(Number(days)*86400)})}
const body='LISSOME1.'+b64(JSON.stringify(payload))
const key=await crypto.subtle.importKey('jwk',jwk,{name:'Ed25519'},false,['sign'])
console.log(body+'.'+b64(await crypto.subtle.sign({name:'Ed25519'},key,new TextEncoder().encode(body))))
