// One transaction across drag → pinch → drag. Rebase whenever contacts change.
const layerGesture=(()=>{
 let active
 function transform({layer,phone,begin,paint,end},stage){
  const rect=stage.getBoundingClientRect()
  let dirty=false
  const read=()=>phone&&layer.mobile||layer
  function change({x,y,w,h},dx,dy,factor=1){
   const scale=Math.max(1/w,1/h,Math.min(200/w,200/h,factor))
   const limit=v=>Math.max(-100,Math.min(200,+v.toFixed(3)))
   const next={x:limit(x+dx),y:limit(y+dy),w:w*scale,h:h*scale}
   for(const k of ['w','h'])next[k]=Math.min(200,Math.max(1,next[k]))
   if(Object.keys(next).every(k=>next[k]===read()[k]))return
   if(!dirty){begin();dirty=true}
   Object.assign(phone?(layer.mobile??={}):layer,next)
   paint(next)
  }
  return {rect,read,change,finish(){if(dirty)end()}}
 }
 function start(e,stage,select){
  if(e.button!==0||active)return
  e.preventDefault()
  const edit=transform(select(),stage),points=new Map(),ac=new AbortController()
  const on=(type,fn)=>window.addEventListener(type,fn,{signal:ac.signal,capture:true})
  const measure=()=>{
   const [a,b=a]=points.values()
   return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
  }
  let base,origin
  function reset(){origin=measure();base={...edit.read()}}
  function add(p){
   if(points.size>=2||p.pointerType!==e.pointerType||!p.composedPath().includes(stage))return
   stage.setPointerCapture(p.pointerId);points.set(p.pointerId,p);reset()
  }
  function finish(){ac.abort();active=false;edit.finish()}
  function remove(p){if(points.delete(p.pointerId))points.size?reset():finish()}
  active=true;add(e);on('pointerdown',add)
  on('pointermove',p=>{
   if(!points.has(p.pointerId))return
   points.set(p.pointerId,p)
   const {x,y,d}=measure(),{width,height}=edit.rect
   edit.change(base,100*(x-origin.x)/width,100*(y-origin.y)/height,origin.d>1?d/origin.d:1)
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(type,remove)
  on('blur',finish)
 }
 function key(e,stage,options){
  if(active||e.ctrlKey||e.metaKey||e.altKey||options.layer?.locked||!options.layer)return
  const n=e.shiftKey?5:1
  const delta=({ArrowUp:[0,-n],ArrowDown:[0,n],ArrowRight:[n,0],ArrowLeft:[-n,0],'+':[0,0,1.1],'-':[0,0,1/1.1]})[e.key]
  if(!delta)return
  e.preventDefault()
  const edit=transform(options,stage)
  edit.change(edit.read(),...delta);edit.finish()
 }
 return {start,key}
})()
