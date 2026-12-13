process.chdir(require('path').join(__dirname,'..','dist'))
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),assert=require('assert/strict')
require('@napi-rs/canvas').GlobalFonts.registerFromPath(require('child_process').execFileSync('fc-match',['-f','%{file}','Arial:bold']).toString(),'Arial')
const source=['presets','components','forma'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const observer=class {disconnect(){}}
const {Forma,Studio,setup,usesMesh,presets}=new Function('document','devicePixelRatio','ResizeObserver','IntersectionObserver',source+'\nreturn {Forma,Studio,setup,usesMesh,presets}')({createElement:()=>createCanvas(1,1)},1,observer,observer)
function render(id,time){
 const c=createCanvas(1000,610)
 const cfg={...setup(id),time}
 if(usesMesh(id))Forma({width:1000,height:610,getContext:t=>t==='2d'?c.getContext(t):null},cfg)
 else{
  Object.assign(c,{clientWidth:1000,clientHeight:610,style:{},setAttribute(){},addEventListener(){}})
  Studio(c,cfg,{clock:true,force:true}).seek(time,time/5,1000)
 }
 const rgba=c.getContext('2d').getImageData(0,0,1000,610).data
 assert(rgba.filter((a,i)=>i%4===3&&a>15).length>600,presets[id][0])
 const small=createCanvas(600,366);small.getContext('2d').drawImage(c,0,0,600,366);return small.toBuffer('image/webp',90)
}
// Pass a start ID to redraw only newer templates, e.g. node scripts/studies.cjs 118
for(let id=Math.max(51,+process.argv[2]||51);id<presets.length;id++){
 const buf=render(id,id>=51?1.15:id>=48?.34:id===47?.38:id===29||id===34||id===35?.17:1.17)
 assert(!buf.equals(render(id,id>=94&&id<=99?2.72:3.85)),presets[id][0])
 fs.writeFileSync(id+'.webp',buf)
}
console.log('All new templates produced distinct nonempty frames')
