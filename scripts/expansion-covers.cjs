// Use the actual Library renderers at a fixed moment, including software fallbacks.
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url,root})=>{
 const page=await browser.newPage()
 await require('./frames.cjs').prepare(page,url)
 const ids=await page.evaluate(()=>presets.map((_,id)=>id).slice(240).filter(id=>designNotes[id]))
 const filters=process.argv.slice(2).map(Number)
 for (const id of ids){
  if(filters.length&&!filters.includes(id))continue
  try{
   const data=await page.evaluate(id=>{
    const canvas=document.body.appendChild(document.createElement('canvas'))
    canvas.style.cssText='width:1000px;height:610px'
    const mesh=usesMesh(id),options=setup(id)
    const engine=(mesh?Forma:Studio)(canvas,options,{clock:true,force:true,preview:true,sample:samplePath})
    const small=document.createElement('canvas')
    small.width=600;small.height=366
    const ctx=small.getContext('2d',{willReadFrequently:true})
    function capture(t){
     const progress=t/6
     if(mesh)engine.seek(t,t*1000)
     else engine.seek(t,progress,t*1000)
     ctx.clearRect(0,0,600,366)
     ctx.drawImage(canvas,0,0,600,366)
     return ctx.getImageData(0,0,600,366).data
    }
    const still=capture(0)
    const cover=capture(options.motion===3?2.4:id>=280&&id<300?2.1:1.6)
    if(!cover.some((x,i)=>i%4===3&&x>30))throw Error('Empty preview')
    const result=small.toDataURL('image/webp',.89)
    if(!still.some((x,i)=>Math.abs(x-cover[i])>12))console.warn('Review motion for '+id)
    engine.set({detail:100,text:options.text?'A single long title for an independent design practice':''})
    capture(4.8)
    engine.set({detail:0,text:options.text})
    capture(3.3)
    engine.destroy()
    canvas.remove()
    return result
   },id)
   assert(data.startsWith('data:image/webp;'))
   fs.writeFileSync(path.join(root,id+'.webp'),Buffer.from(data.split(',')[1],'base64'))
  }catch(error){
   console.error(id,error.message.slice(0,430))
   process.exitCode=1
  }
 }
 await page.close()
 console.log('Rendered expansion covers and checked detail extremes.')
})
