// S1-C2 compatibility matrix. Measures which of the six public controls change what each template draws
// and writes dist/controls.json, which build-pack.cjs copies into registry.json as `controls`.
//
//   speed        the Speed slider (and so the motion personalities' pace) moves the picture
//   intensity    Motion strength or Distortion changes the picture
//   colour       the tint changes the picture
//   personality  applyPersonality() (tokens.js) changes the picture
//   brand        applyBrand() changes the picture: its tint, or its font where the template sets text
//   shape        the template draws a supplied triangle mesh AND validate() accepts one (the 28 mesh
//                templates; S1-C4 opened it beyond Liquid Knot). Plain solids use the same path.
// Limits: pictures are compared with no pointer, click or scroll input, except that scroll-driven templates are
// driven along their scroll path. Effects that need a pointer to show are not seen; effects that appear only in
// bursts are caught by sampling ten moments across a loop.
//
// Needs @napi-rs/canvas, which is not a project dependency (same as grade-audit.cjs):
//   NODE_PATH=/path/to/node_modules node scripts/controls.cjs [--check] [--raw]
// --check re-measures and fails if dist/controls.json is clearly stale (see below); CI runs it nightly and on renderer changes. check-controls.mjs (npm test) checks the file
// without a canvas, so a normal checkout needs nothing extra.
process.chdir(require('path').join(__dirname,'..','dist'))
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas')
const tools=fs.readFileSync('tools.js','utf8')
const source=['presets','tokens','components','lissome','gltf'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\n'+tools.slice(tools.indexOf('const fileURL='),tools.indexOf('const isLink='))+tools.slice(tools.indexOf('function validate'),tools.indexOf('function importPreset'))
const observer=class {observe(){}disconnect(){}}
const E=new Function('document','devicePixelRatio','ResizeObserver','IntersectionObserver','cancelAnimationFrame',source+'\nreturn {Forma,Studio,setup,usesMesh,presets,applyPersonality,applyBrand,personalities,metadata,validate}')({createElement:()=>createCanvas(1,1)},1,observer,observer,()=>{})
const W=300,H=183,THRESHOLD=.0002,ORDER=['speed','intensity','colour','personality','brand','shape']
// Brand font is measured by drawing text in two named families. If this machine lacks them both fall back to one
// face and every text template would lose `brand`, so stop instead of writing a wrong file.
{const draw=f=>{const c=createCanvas(200,40),x=c.getContext('2d');x.font='28px "'+f+'"';x.fillText('Hamburgefonstiv',4,30);return Buffer.from(x.getImageData(0,0,200,40).data)}
 if(draw('Georgia').equals(draw('Courier New'))){console.error('This machine has no distinct Georgia and Courier New fonts, so the brand font check would be meaningless. Install them (or fonts-liberation and a serif) and retry.');process.exit(2)}}
// A small tetrahedron: enough for the 3D engine to draw a supplied shape.
const tetra={positions:[0,.7,0,-.6,-.4,.5,.6,-.4,.5,0,-.4,-.7],normals:[0,1,0,-.6,-.4,.5,.6,-.4,.5,0,-.4,-.7],indices:[0,1,2,0,2,3,0,3,1,1,3,2]}

// Scroll-driven templates (motion 3) are drawn along their scroll path: the engine maps scroll to time and
// warps the scroll by speed (components.js, scroll**(1/speed)), so progress is the input, not the clock.
function frame(id,over,t,progress){
 const c=createCanvas(W,H),cfg={...E.setup(id),...over}
 if(E.usesMesh(id)){E.Forma({width:W,height:H,getContext:k=>k==='2d'?c.getContext(k):null},{...cfg,time:t*cfg.speed})}
 else{
  Object.assign(c,{clientWidth:W,clientHeight:H,style:{},setAttribute(){},addEventListener(){}})
  const e=E.Studio(c,cfg,{clock:true,force:true});if(progress!==undefined)e.seek(progress*6/cfg.speed,progress,1000);else e.seek(t,(t/6)%1,1000+t*1000)
  if(e.destroy)e.destroy()
 }
 const px=c.getContext('2d').getImageData(0,0,W,H).data
 return px
}
const distance=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)d+=Math.abs(a[i]-b[i]);return d/(a.length*255)}
const TIMES=[.3,1.1,2,2.9,3.8,4.7,5.5,6.4,7.9,9.3]
// Largest picture change over a few moments, so a template that is quiet at one instant still counts.
// Once a pair is safely above the check tolerance, later samples cannot
// change the classification. Raw measurement reports still scan every frame.
function change(id,a,b){
 let peak=0
 for(const time of TIMES){
  peak=Math.max(peak,distance(frame(id,a,time),frame(id,b,time)))
  if(peak>THRESHOLD*3&&!process.argv.includes('--raw'))break
 }
 return peak
}

function measure(id){
 const base=E.setup(id),m={}
 if(base.motion===3){m.speed=Math.max(...[.25,.5,.75].map(p=>{const a=frame(id,{speed:.4},0,Math.pow(p,1/.4)),b=frame(id,{speed:2.2},0,Math.pow(p,1/2.2));return distance(a,b)}))}
 else m.speed=change(id,{speed:.4},{speed:2.2})
 m.intensity=Math.max(change(id,{blend:5},{blend:95}),change(id,{detail:5},{detail:95}))
 m.colour=change(id,{tint:'#ff3355'},{tint:'#33ccff'})
 m.personality=Math.max(...Object.keys(E.personalities).map(n=>change(id,{},E.applyPersonality(base,n))))
 const tint=E.applyBrand(base,{tint:'#12c2a0'}),font=E.applyBrand(base,{font:'Georgia'})
 m.brand=Math.max(change(id,{},tint),base.text?change(id,{font:'Georgia'},{font:'Courier New'}):0,0)
 let accepts=false;try{E.validate({...E.setup(id),model:tetra});accepts=true}catch{}
 m.shape=E.usesMesh(id)&&accepts?change(id,{},{model:tetra}):0
 return m
}
// Measuring leaks native canvas memory, so the work runs in short-lived child processes of 12 templates each.
const argv=process.argv,at=argv.indexOf('--worker')
const slugOf=id=>E.presets[id][0].toLowerCase().replaceAll(' ','-')
if(at>=0){
 const rows={}
 for(let id=+argv[at+1];id<Math.min(+argv[at+2],E.presets.length);id++){const m=measure(id);rows[slugOf(id)]=Object.fromEntries(ORDER.map(k=>[k,+m[k].toFixed(5)]))}
 process.stdout.write(JSON.stringify(rows));process.exit(0)
}
const {execFileSync}=require('child_process'),rawOut={},out={}
for(let from=0;from<E.presets.length;from+=12)Object.assign(rawOut,JSON.parse(execFileSync(process.execPath,[__filename,'--worker',from,from+12,...argv.includes('--raw')?['--raw']:[]],{encoding:'utf8',maxBuffer:1<<26,cwd:process.cwd()})))
for(const [slug,m] of Object.entries(rawOut))out[slug]=ORDER.filter(k=>m[k]>THRESHOLD)
if(argv.includes('--raw'))fs.writeFileSync('/tmp/controls-raw.json',JSON.stringify(rawOut,null,1))
const file={version:1,_comment:'Generated by scripts/controls.cjs. Which public controls change what each template draws. Do not edit by hand.',controls:ORDER,threshold:THRESHOLD,templates:out}
const text=JSON.stringify(file,null,1)+'\n'
if(argv.includes('--check')){
 // Another machine rasterises text a little differently, so a borderline value may wobble. Fail only when a control
 // is clearly on the other side of the threshold from the committed answer (3x either way), or the file is incomplete.
 const committed=JSON.parse(fs.readFileSync('controls.json','utf8')),problems=[]
 for(const slug of Object.keys(rawOut)){
  const have=committed.templates[slug]
  if(!have){problems.push(slug+': missing from controls.json');continue}
  for(const k of ORDER){
   const v=rawOut[slug][k],on=have.includes(k)
   if(on&&v<THRESHOLD/3)problems.push(slug+' '+k+': committed as applying, measured '+v)
   if(!on&&v>THRESHOLD*3)problems.push(slug+' '+k+': committed as not applying, measured '+v)
  }
 }
 for(const slug of Object.keys(committed.templates))if(!(slug in rawOut))problems.push(slug+': in controls.json but not a template')
 if(problems.length){console.error('dist/controls.json is stale. Run node scripts/controls.cjs, review the changes and commit.\n'+problems.join('\n'));process.exit(1)}
 console.log('controls.json agrees with a fresh measurement of '+E.presets.length+' templates.')
}else{fs.writeFileSync('controls.json',text);console.log('Wrote dist/controls.json for '+E.presets.length+' templates.')}
