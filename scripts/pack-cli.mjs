// Stage and pack the CLI as an installable npm package (S2-C5). Never publishes.
//   node scripts/pack-cli.mjs            writes build/cli and a .tgz beside it
//   node scripts/pack-cli.mjs --check    packs to a temp folder, installs it in a scratch project and runs it
import {readFileSync,writeFileSync,mkdirSync,rmSync,copyFileSync,mkdtempSync,existsSync,readdirSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),brand=JSON.parse(readFileSync(join(root,'dist/brand.json'),'utf8'))
const check=process.argv.includes('--check'),stage=check?mkdtempSync(join(tmpdir(),'lissome-pack-')):join(root,'build/cli')
const files=['LICENSE','bin/lissome.mjs','dist/platforms.js','dist/social.js','dist/licence.js','dist/credit.js','dist/brandkit.js','dist/brand.json','dist/tiers.json','mcp/snapshot/catalogue.json','mcp/worker/core.js','mcp/worker/stdio.js','mcp/scripts/local.mjs']
const pkgDir=join(stage,'pkg')
rmSync(pkgDir,{recursive:true,force:true})
for(const f of files){mkdirSync(dirname(join(pkgDir,f)),{recursive:true});copyFileSync(join(root,f),join(pkgDir,f))}
for(const f of readdirSync(join(root,'kits')).filter(f=>f.endsWith('.mjs'))){mkdirSync(join(pkgDir,'kits'),{recursive:true});copyFileSync(join(root,'kits',f),join(pkgDir,'kits',f))}
for(const f of readdirSync(join(root,'dist/posters'))){mkdirSync(join(pkgDir,'dist/posters'),{recursive:true});copyFileSync(join(root,'dist/posters',f),join(pkgDir,'dist/posters',f))}
const name=brand.npmPackage||'lissome-motion'
writeFileSync(join(pkgDir,'package.json'),JSON.stringify({name,version:'1.0.0',description:'Website motion from the terminal: add 3D templates and working components to any project.',license:'SEE LICENSE IN LICENSE',bin:{[brand.cliCommand||'lissome']:'bin/lissome.mjs'},files:[...files,'kits','dist/posters'],engines:{node:'>=20'}},null,2)+'\n')
writeFileSync(join(pkgDir,'README.md'),'# '+name+'\n\nRun `npx '+name+' init`, then `npx '+name+' add liquid-knot`. Offline; nothing is sent over the network. Commands: `lissome help`.\n')
const out=execFileSync('npm',['pack','--silent','--pack-destination',stage],{cwd:pkgDir,encoding:'utf8'}).trim().split('\n').pop()
const tgz=join(stage,out)
console.log('Packed '+tgz+' ('+Math.round(readFileSync(tgz).length/1024)+' KB)')
if(check){
 try{
  const proj=mkdtempSync(join(tmpdir(),'lissome-proj-'));writeFileSync(join(proj,'package.json'),JSON.stringify({name:'demo',private:true}))
  execFileSync('npm',['install','--no-audit','--no-fund','--ignore-scripts','--offline',tgz],{cwd:proj,stdio:'pipe'})
  writeFileSync(join(proj,'package.json'),JSON.stringify({name:'demo',private:true,dependencies:{react:'18.0.0'}}))
  const bin=join(proj,'node_modules/.bin/'+(brand.cliCommand||'lissome')),run=(...a)=>spawnSync(bin,a,{cwd:proj,encoding:'utf8'})
  assert.match(run('list','knot').stdout,/liquid-knot/)
  assert.equal(run('init').status,0);assert.equal(JSON.parse(readFileSync(join(proj,'lissome.config.json'),'utf8')).format,'react')
  {const r=run('add','liquid-knot');assert.equal(r.status,0,r.stderr)}assert(existsSync(join(proj,'motion/liquid-knot.jsx'))||readdirSync(join(proj,'motion')).some(f=>f.startsWith('liquid-knot')))
  {const r=run('init','--pages','404,waitlist','--dir','site');assert.equal(r.status,0,r.stderr);assert(existsSync(join(proj,'site/404.html'))&&existsSync(join(proj,'site/waitlist.html')),'packed CLI scaffolds page kits')}
  writeFileSync(join(proj,'kit.json'),JSON.stringify({accent:'#c8a46b',ink:'#222222'}))
  const branded=run('init','--pages','home,about,work','--site','Name','--brand','kit.json','--dir','branded')
  assert.equal(branded.status,0,branded.stderr)
  for(const [page,label] of Object.entries({'index.html':'Home','about.html':'About','work.html':'Work'})){
   const html=readFileSync(join(proj,'branded',page),'utf8')
   assert(html.includes('<title>'+label+' · Name</title>'))
   assert(html.includes('href="'+page+'" aria-current="page"'))
   assert(html.includes('href="site.css"')&&html.includes('src="site.js"'))
  }
  assert.match(readFileSync(join(proj,'branded/site.css'),'utf8'),/--fx-accent:#c8a46b/)
  const hero=run('init','--pages','event','--hero','liquid-knot','--dir','hero')
  assert.equal(hero.status,0,hero.stderr)
  assert.match(readFileSync(join(proj,'hero/event.html'),'utf8'),/liquid-knot[.]webp/)
  assert(existsSync(join(proj,'hero/liquid-knot.webp')))
  assert(existsSync(join(proj,'hero/liquid-knot-600.webp')))
  const mcp=spawnSync(bin,['mcp'],{cwd:proj,input:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/list'})+'\n',encoding:'utf8'})
  assert(JSON.parse(mcp.stdout).result.tools.length>0,'packed MCP server answers')
  console.log('Packed CLI installs from the tarball and runs: list, init, add and mcp passed.')
  rmSync(proj,{recursive:true,force:true})
 }finally{rmSync(stage,{recursive:true,force:true})}
}
