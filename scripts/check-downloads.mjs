// Guards the release-download setup (docs/DOWNLOADS.md): no zip or oversized file is committed,
// every site link to a download uses the release URL from dist/brand.json, and the build scripts
// and workflow agree on the file names.
import {execFileSync} from 'node:child_process'
import {readFileSync,statSync,existsSync} from 'node:fs'
const NAMES=['Lissome-Templates.zip','Lissome-Scenes.zip','Lissome-icons.zip']
const LIMIT=50*1024*1024 // GitHub rejects 100 MB; fail early at 50 MB so a growing asset is noticed
const read=f=>readFileSync(f,'utf8'),bad=[]
const tracked=execFileSync('git',['ls-files','-z'],{encoding:'utf8',maxBuffer:1<<28}).split('\0').filter(Boolean)

for(const f of tracked){
 if(/\.(zip|tar|tgz|gz|7z|rar)$/i.test(f))bad.push(f+' is a tracked archive. Build it in CI and attach it to a release instead.')
 else if(existsSync(f)&&statSync(f).size>LIMIT)bad.push(f+' is over 50 MB. GitHub rejects files over 100 MB.')
}

const base=JSON.parse(read('dist/brand.json')).downloads
if(!/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/download\/downloads\/$/.test(base||''))bad.push('dist/brand.json downloads must be a https://github.com/<owner>/<repo>/releases/download/downloads/ URL')

const used=new Set()
for(const f of tracked.filter(f=>/^dist\/[^/]+\.(html|js)$/.test(f))){
 const text=read(f)
 for(const m of text.matchAll(/(?:href|src)=["']([^"']*\.zip)["']/g)){
  const url=m[1]
  if(!url.startsWith(base))bad.push(f+': download link '+url+' does not use the release URL')
  else if(!NAMES.includes(url.slice(base.length)))bad.push(f+': '+url+' is not a known download')
  else used.add(url.slice(base.length))
 }
}
for(const n of NAMES)if(!used.has(n))bad.push('No page links to '+n)

const producers={'Lissome-Templates.zip':'scripts/build-pack.cjs','Lissome-Scenes.zip':'scripts/scenes-pack.cjs','Lissome-icons.zip':'scripts/icon-pack.cjs'}
const workflow=read('.github/workflows/release-downloads.yml')
for(const [n,f] of Object.entries(producers)){
 if(!read(f).includes(n))bad.push(f+' does not write '+n)
 if(!workflow.includes(n))bad.push('release-downloads.yml does not mention '+n)
}
if(bad.length){console.error('Download check failed:\n'+bad.join('\n'));process.exit(1)}
console.log('Downloads: no archives tracked, '+NAMES.length+' release links match brand.json')
