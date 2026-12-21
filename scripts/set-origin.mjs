// Change the production origin everywhere it is written: node scripts/set-origin.mjs https://example.com
// Then run npm run build && npm run sync:mcp so generated downloads and the catalogue pick it up.
import fs from 'node:fs'
import path from 'node:path'
const root=path.resolve(import.meta.dirname,'..'),file=path.join(root,'scripts/origin.json')
const next=(process.argv[2]||'').replace(/\/+$/,'')
if(!/^https:\/\/[a-z0-9.-]+$/i.test(next))throw Error('Pass an https origin with no path, for example https://lissome.example')
const {origin:old}=JSON.parse(fs.readFileSync(file,'utf8'))
const scan=['dist','mcp/worker','mcp/snapshot','README.md']
const text=/\.(html|js|mjs|cjs|json|xml|txt|md|css)$/
let changed=0
function visit(p){
 const stat=fs.statSync(p)
 if(stat.isDirectory())return fs.readdirSync(p).forEach(n=>visit(path.join(p,n)))
 if(!text.test(p))return
 const s=fs.readFileSync(p,'utf8')
 if(s.includes(old)){fs.writeFileSync(p,s.replaceAll(old,next));changed++}
}
for(const p of scan)if(fs.existsSync(path.join(root,p)))visit(path.join(root,p))
fs.writeFileSync(file,JSON.stringify({origin:next})+'\n')
console.log('Origin '+old+' -> '+next+' in '+changed+' files')
