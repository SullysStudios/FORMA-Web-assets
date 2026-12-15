process.chdir(require("path").join(__dirname,"..","dist"))
const fs=require('fs'),assert=require('assert'),path=require('path'),os=require('os'),{execFileSync}=require('child_process')
const read=n=>fs.readFileSync(n+'.js','utf8'),root=fs.mkdtempSync(path.join(os.tmpdir(),'forma-export-'))
let body=read('tools')
let code=['presets','components','forma','spec'].map(read).join('\n')+'\n'+body.slice(0,body.indexOf('function encodeFile'))+body.slice(body.indexOf('function mountTemplate'),body.indexOf('function current'))+body.slice(body.indexOf('function validate'),body.indexOf('function importPreset'))
const {output,validate,fromSpec,presets,setup,groups,category,metadata}=new Function(code+'\nreturn {output,validate,fromSpec,presets,setup,groups,category,metadata}')()
let controlMatrix // measured by scripts/controls.cjs
try{controlMatrix=JSON.parse(fs.readFileSync('controls.json','utf8')).templates}catch{throw Error('dist/controls.json is missing or unreadable. Run node scripts/controls.cjs (needs @napi-rs/canvas) or restore it from git.')}
const registry={version:1,usage:'Download a module next to your page. Import { mount } and call mount(canvas, overrides) inside a sized container. Call .destroy() when unmounting. Keep navigation and headings in HTML. Scroll scenes require a sticky container inside a taller section.',templates:[]}
// Free or Pro comes from tiers.json (docs/LICENCE-TIERS.md); registry.json carries it for the site, CLI and MCP.
const pairs=JSON.parse(fs.readFileSync('pairs.json','utf8'))
const proSlugs=new Set(JSON.parse(fs.readFileSync('tiers.json','utf8')).pro)
fs.mkdirSync('registry',{recursive:true})
let items='',slug=s=>s.toLowerCase().replaceAll(' ','-')
for(let id=0;id<presets.length;id++){
 let c=setup(id),name=presets[id][0],dir=slug(name),group=groups[category(id)]
 const modulePath='registry/'+dir+'.mjs'
 fs.writeFileSync(modulePath,output(c,'module',false))
 if(!controlMatrix[dir])throw Error('No controls for '+dir+'. Run node scripts/controls.cjs (needs @napi-rs/canvas).')
 registry.templates.push({...metadata(id),id,name,group,slug:dir,controls:controlMatrix[dir],tier:proSlugs.has(dir)?'pro':'free',...(pairs[dir]&&{essentials:pairs[dir]}),preview:'library.html#'+dir,thumbnail:id+'.webp',...(fs.existsSync('posters/'+dir+'.webp')&&{poster:{src:'posters/'+dir+'.webp',srcset:'posters/'+dir+'-600.webp 600w, posters/'+dir+'.webp 1440w'}}),module:modulePath,defaults:c})
 fs.mkdirSync(path.join(root,dir))
 for(let format of ['embed','html','module','json']){
  let value=output(c,format,format!=='embed')
  if(format==='json'){const doc=JSON.parse(value);assert.deepStrictEqual([doc.spec,doc.kind],['forma/1','template']);assert.deepStrictEqual(fromSpec(doc).template,c)}
  else if(format==='module')new Function(value.replaceAll('export ',''))
  else {new Function(value.split('<script>')[1].split('</script>')[0]);assert.equal((output({...c,text:'</script>'},format).match(/<\/script>/g)||[]).length,1)}
  let file={html:'index.html',embed:'embed.txt',module:'motion.mjs',json:'preset.json'}[format]
  fs.writeFileSync(path.join(root,dir,file),value)
 }
 fs.copyFileSync(id+'.webp',path.join(root,dir,'cover.webp'))
 items+='<a href="'+dir+'/index.html"><img src="'+dir+'/cover.webp" alt=""><small>'+group+'</small>'+name+'</a>'
}
for(const base of ['.',root])fs.writeFileSync(path.join(base,'registry.json'),JSON.stringify(base==='.'?registry:{...registry,templates:registry.templates.map(t=>({...t,poster:undefined,module:t.slug+'/motion.mjs',thumbnail:t.slug+'/cover.webp',preview:t.slug+'/index.html'}))},null,2))
const readme='Open index.html to browse the '+presets.length+' previews. Each folder is independent.\n\nindex.html runs as a standalone page.\nembed.txt contains HTML and inline JavaScript with a transparent container. Paste into an HTML block that permits inline scripts.\nmotion.mjs is a JavaScript module for bundlers or a local development server.\npreset.json reopens in Forma under Studio tools, then Import preset.\n\nModule example\n\nimport {mount} from "./liquid-knot/motion.mjs"\nconst scene = mount(document.querySelector("canvas"), { tint: "#46c6ee" })\nscene.set({speed: 0.7})\n// Call scene.destroy() when removing the canvas.\n\nGive the canvas parent a fixed or responsive height. For scroll effects, copy the two wrappers in embed.txt. The outer wrapper defines the scroll distance. Use one mount per canvas.\n\nChange text, colours, motion or images in Forma, then export the customised component. A navigation item with no URL dispatches a forma:select event on the canvas. Listen for event.detail.label and event.detail.index, or supply urls when mounting. Set accessible headings and navigation in your HTML. Every component starts paused when reduced motion is requested.\n'
fs.writeFileSync(path.join(root,'README.txt'),readme)
fs.writeFileSync(path.join(root,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><title>Forma | '+presets.length+' motion templates</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#101014;color:white;font:16px system-ui;margin:5vw}h1{font-weight:600;letter-spacing:-.04em}main{display:grid;gap:15px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-top:30px}main a{border:1px solid #34343d;padding:18px;border-radius:16px;color:white;text-decoration:none;background:#1a1a21;font-size:19px}img{width:100%;height:160px;object-fit:contain}small{display:block;color:#bcb0eb;font-size:14px}a{color:#d0bbff}a:hover{border-color:#bea8ff}</style><h1>Forma · Motion Library</h1><a href="README.txt">How to use these components</a><main>'+items+'</main></html>')
execFileSync('python',['-c','import sys,shutil;shutil.make_archive(sys.argv[2],"zip",sys.argv[1])',root,'Forma-'+presets.length])
// Keep only the current pack and the legacy 118 pack; older numbered packs are stale build output (about 30 MB each).
// Point the homepage download at the current pack (it was hard-coded to an older one).
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace(/Forma-\d+\.zip/g,m=>m==='Forma-118.zip'?m:'Forma-'+presets.length+'.zip'))
for(const f of fs.readdirSync('.'))if(/^Forma-\d+\.zip$/.test(f)&&f!=='Forma-'+presets.length+'.zip'&&f!=='Forma-118.zip')fs.rmSync(f)
console.log(presets.length+' preset round trips, '+presets.length+' modules and '+presets.length*2+' script blocks passed.',root)
fs.rmSync(root,{recursive:true,force:true})
