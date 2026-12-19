// Historical display-name helper. The Lissome rename is already applied. Do not rerun --apply.
// Brand switch helper (S2-C4). Reads dist/brand.json.
//   node scripts/rebrand.mjs            dry run: classify and count every display-name occurrence
//   node scripts/rebrand.mjs --apply    rewrite display names in source files, then run build, sync:mcp and test
// Only display text changes. Frozen identifiers (saved-file markers, storage keys, events, CSS variables,
// element names, engine function names, pack file names) are never touched. See brand.json "frozen".
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {join,relative,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=join(fileURLToPath(import.meta.url),'..','..')
const brand=JSON.parse(readFileSync(join(root,'dist','brand.json'),'utf8'))
const from=brand.legacyName,to=brand.name
// Generated output is rebuilt by npm run build; packs and snapshots are rebuilt by their scripts.
const skipDir=new Set(['.git','node_modules','t','registry','snapshot','baselines','docs','test'])
const exts=new Set(['.html','.js','.mjs','.cjs','.css','.json','.md','.svg','.txt','.xml'])
const skipFile=new Set(['index.js','registry.json','brand.json','sitemap.xml','package-lock.json'])
// A display occurrence is the capitalised word, not part of an identifier, not the engine function, not a pack name.
const re=new RegExp('(?<![A-Za-z0-9_$.?&{,\\\\-])'+from+'(?![A-Za-z0-9_$(\\-]|:Studio|\\.[A-Za-z])','g')
export function classify(text){const hits=[];let m;re.lastIndex=0;while((m=re.exec(text)))hits.push(m.index);return hits}
export function rewrite(text){return text.replace(re,to)}
export function* walk(dir){for(const n of readdirSync(dir)){if(skipDir.has(n)||skipFile.has(n))continue;const p=join(dir,n),s=statSync(p);if(s.isDirectory())yield* walk(p);else if(exts.has(extname(n)))yield p}}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const apply=process.argv.includes('--apply');let files=0,total=0
 const dirs=['dist','bin','examples','mcp/worker','mcp/scripts','scripts','schema'].map(d=>join(root,d)).concat(['README.md','ARCHITECTURE.md'].map(f=>join(root,f)))
 for(const d of dirs){const list=statSync(d).isDirectory()?[...walk(d)]:[d];for(const f of list){
  if(f===fileURLToPath(import.meta.url)||f.endsWith('check-brand.mjs'))continue
  const t=readFileSync(f,'utf8'),n=classify(t).length;if(!n)continue
  files++;total+=n;console.log(String(n).padStart(4),relative(root,f))
  if(apply)writeFileSync(f,rewrite(t))}}
 console.log((apply?'Rewrote ':'Would rewrite ')+total+' display occurrences of "'+from+'" to "'+to+'" in '+files+' files.')
 if(apply)console.log('Next: npm run build && npm run sync:mcp && npm test')
}
