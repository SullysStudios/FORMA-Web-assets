process.chdir(require('path').join(__dirname,'..','dist'))
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),assert=require('assert/strict')
require('@napi-rs/canvas').GlobalFonts.registerFromPath(require('child_process').execFileSync('fc-match',['-f','%{file}','Arial:bold']).toString(),'Arial')
require('@napi-rs/canvas').GlobalFonts.registerFromPath(require('path').join(__dirname,'..','dist','inter.woff2'),'Inter')
// Pass a list such as 5,6,7 to redraw specific templates, or a start ID for everything after it.
const only=(process.argv[2]||'').includes(',')?process.argv[2].split(',').map(Number):null
const source=['presets','components','lissome'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const observer=class {disconnect(){}}
const {Lissome,Studio,setup,usesMesh,presets}=new Function('document','devicePixelRatio','ResizeObserver','IntersectionObserver',source+'\nreturn {Lissome,Studio,setup,usesMesh,presets}')({createElement:()=>createCanvas(1,1)},1,observer,observer)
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
for(const id of only||Array.from({length:presets.length},(_,i)=>i).filter(i=>i>=Math.max(51,+process.argv[2]||51))){
 const capture={100:2.4,101:2.4,102:2.4,103:2.4,104:2.4,105:2.4,228:2.4,229:2.4,230:2.4,231:2.4,232:2.4,233:2.4,6:2.95,8:.34,9:.34,10:.34,18:3.2,78:2.3,80:2.0,96:2.9,155:3.3,161:2.45,162:1.72,165:2.4,171:3.6,172:.75,174:2.6,175:1.6,178:3.3,180:1.85,181:.36,182:.36,183:.36,184:.36,185:.36,186:.36,187:.36,188:.36,189:.36,190:.36,191:.36,192:.55}
 const buf=render(id,capture[id]??(id>=51?1.15:id>=48?.34:id===47?.38:id===29||id===34||id===35?.17:1.17))
 assert(!buf.equals(render(id,id>=94&&id<=99?2.72:3.85)),presets[id][0])
 fs.writeFileSync(id+'.webp',buf)
}
console.log('All new templates produced distinct nonempty frames')
