// Automated part of the Lissome Grade audit. Needs @napi-rs/canvas (not a project dependency).
// Usage: NODE_PATH=/path/to/node_modules node scripts/grade-audit.cjs > audit.json
process.chdir(require('path').join(__dirname,'..','dist'))
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas')
const source=['presets','components','lissome'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const observer=class {observe(){}disconnect(){}}
const {Lissome,Studio,setup,usesMesh,presets,groups,category}=new Function('document','devicePixelRatio','ResizeObserver','IntersectionObserver',source+'\nreturn {Lissome,Studio,setup,usesMesh,presets,groups,category}')({createElement:()=>createCanvas(1,1)},1,observer,observer)
const W=500,H=305
function mount(id,over={}){
 const c=createCanvas(W,H),cfg={...setup(id),...over}
 // Outside a browser Lissome draws one frame and returns, so each step renders afresh at that time.
 if(usesMesh(id))return {c,seek:t=>{c.getContext('2d').clearRect(0,0,W,H);Forma({width:W,height:H,getContext:k=>k==='2d'?c.getContext(k):null},{...cfg,time:t*cfg.speed})}}
 Object.assign(c,{clientWidth:W,clientHeight:H,style:{},setAttribute(){},addEventListener(){}})
 const e=Studio(c,cfg,{clock:true,force:true});return {c,seek:t=>e.seek(t,(t/6)%1,1000+t*1000)}
}
const pixels=c=>c.getContext('2d').getImageData(0,0,W,H).data
function stats(a,b){
 let filled=0,edge=0,diff=0,lum=[]
 const m=Math.round(W*.04)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=(y*W+x)*4,al=a[i+3]
  if(al>20){filled++;if(x<m||x>=W-m||y<m||y>=H-m)edge++;lum.push((a[i]*.3+a[i+1]*.59+a[i+2]*.11)*al/255)}
  if(b)diff+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])
 }
 lum.sort((x,y)=>x-y)
 return {filled:filled/(W*H),edge:filled?edge/filled:0,diff:diff/(W*H*4*255),range:lum.length?lum[Math.floor(lum.length*.98)]-lum[Math.floor(lum.length*.02)]:0}
}
const out=[]
for(let id=0;id<presets.length;id++){
 const r={id,name:presets[id][0],group:groups[category(id)],mesh:usesMesh(id)}
 try{
  const m=mount(id),times=[]
  let prev=null,motion=[],fill=[],edges=[],range=[]
  for(const t of [1,1.1,2.5,2.6,4,4.1,6,6.1]){
   const s=process.hrtime.bigint();m.seek(t);times.push(Number(process.hrtime.bigint()-s)/1e6)
   const px=pixels(m.c),st=stats(px,prev&&(t*10)%10>.5?prev:null)
   if((t*10)%10>.5)motion.push(st.diff);fill.push(st.filled);edges.push(st.edge);range.push(st.range);prev=px
  }
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
  Object.assign(r,{ms:r.mesh?null:+avg(times.slice(2)).toFixed(1),fill:+avg(fill).toFixed(3),edge:+avg(edges).toFixed(3),motion:+avg(motion).toFixed(4),motionSpread:+(Math.max(...motion)-Math.min(...motion)).toFixed(4),contrast:Math.round(avg(range))})
  // Robustness: long text, single item, seven items and each material must not throw or blank out.
  const p=setup(id),checks=[]
  for(const over of [{text:'An unusually long headline that keeps on going'},{text:'A'},{text:'One|Two|Three|Four|Five|Six|Seven'},{material:1},{material:2},{detail:0},{detail:100}]){
   try{const x=mount(id,over);x.seek(2.2);if(stats(pixels(x.c)).filled<.002)checks.push('blank:'+Object.keys(over)[0]+'='+Object.values(over)[0])}catch(e){checks.push('error:'+Object.keys(over)[0]+':'+e.message.slice(0,60))}
  }
  r.issues=checks
 }catch(e){r.error=e.message}
 out.push(r)
}
console.log(JSON.stringify(out,null,1))
