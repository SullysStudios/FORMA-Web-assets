process.chdir(require('path').join(__dirname,'..','dist'))
const fs=require('fs'),assert=require('node:assert/strict')
// Static downloads carry the free-plan credit regardless of licence enforcement.
const {creditSource}=require('../dist/credit.js')
const {creditFormats,commentFormats}=require('../dist/tiers.json')
const {name,site}=require('../dist/brand.json')
const packCredit=(source,format)=>creditSource(source,format,{name,site,creditFormats,commentFormats})
let source=['presets','lissome','components','scenes','spectra','player','portable','spec','font'].map(id=>fs.readFileSync(id+'.js','utf8')).join('\n')
let {starters,portable,readScene,fromSpec,elementLayer,pose,presets}=new Function(source+'\nreturn {starters,portable,readScene,fromSpec,elementLayer,pose,presets}')()
const dir=fs.mkdtempSync('/tmp/scenes-')
let cards=''
for(const [i,p] of starters().entries()){
 const folder=p.name.replace(' ','-')
 fs.mkdirSync(dir+'/'+folder)
 for(let [f,file] of Object.entries({html:'index.html',embed:'embed.txt',module:'scene.mjs',json:'project.json'})){
  const data=portable(p,f)
  if(f==='json'){const doc=JSON.parse(data);assert.deepEqual([doc.spec,doc.kind],['forma/1','scene']);assert.deepEqual(fromSpec(doc).scene,p)}
  if(f==='module')new Function(data.replaceAll('export ',''))
  if(f==='embed'||f==='html')new Function(data.split('<script>')[1].split('</script>')[0])
  fs.writeFileSync(dir+'/'+folder+'/'+file,packCredit(data,f))
 }
 fs.copyFileSync('scene'+i+'.webp',dir+'/'+folder+'/cover.webp')
 cards+='<a href="'+folder+'/index.html"><img src="'+folder+'/cover.webp">'+p.name+'</a>'
}
let p=starters()[0]
p.layers[0].text='</script><script>alert(1)</script>';p.layers[3].colors[0]='#1188ee';p.layers[3].mobile.x=12
for(let start=0;start<presets.length;start+=30){
p.layers.length=5
for(let i=start;i<Math.min(start+30,presets.length);i++)p.layers.push(elementLayer(i))
assert.deepEqual(fromSpec(JSON.parse(portable(p,'json'))).scene,p)
assert.equal(portable(p,'html').split('</script>').length,2)
}
assert.equal(pose(p.layers[3],2).scale,100)
fs.writeFileSync(dir+'/index.html','<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lissome Scenes</title><style>body{background:#121216;color:white;font:16px system-ui;margin:5vw}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:28px}a{color:#d6c6ff;text-decoration:none}img{display:block;width:100%;border-radius:12px;margin-bottom:10px}</style><h1>Lissome · Scenes</h1><p>Open a scene to play it. Each folder includes a project, HTML page, module and embed snippet. <a href="README.txt">Integration notes</a></p><main>'+cards+'</main>')
fs.writeFileSync(dir+'/README.txt',`Open index.html to browse the eight scenes offline. Audio starts only when pressed.
Import project.json via Assets → Import to keep editing in Lissome.
Replace sample links such as #work before shipping. Set meaningful alt text for images.
Each scene’s index.html includes the font and its licence. Other formats use Inter when available, or a system fallback.
Paste embed.txt into an HTML page that permits inline scripts. Use a JS module on sites with tighter script policies.
For a module, serve the folder over HTTP. Add an empty div with id="hero" and use a module script containing
import { mount, project } from './scene.mjs'
const player = mount(document.querySelector('#hero'))
// player.play(false), player.seek(2), player.play(true), player.destroy()
The host owns its shadow root. Use unique hosts and clean up with destroy() when leaving a route.
The mobile layout takes effect below 640px of host width. For Scroll playback give the parent height:300vh and the host position:sticky and top:0.
Use a pause control linked to player.play(false) for prominently animated sections. A keyboard pause control and initial reduced motion check are built in.`)
// Release download, not a tracked file. See docs/DOWNLOADS.md.
require('child_process').execFileSync('python',[require('path').join(__dirname,'zip-dir.py'),dir,require('path').join(__dirname,'..','build','downloads','Lissome-Scenes.zip')])
console.log('8 round trips, 8 modules, 16 scripts and all '+presets.length+' assets passed',dir)
fs.rmSync(dir,{recursive:true})
