// Rebuild the reviewed cover frames for the expanded catalogue, without touching legacy covers.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const times={76:.44,77:.78,78:2.15,79:1.8,80:3.7,81:1.2,183:.93,215:2.65,216:1.65,217:3,218:1.4,219:2.4,220:3.85,221:2.65,222:4,223:2.7}
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const ids=[14,15,16,55,56,57,64,...range(76,81),...range(100,105),...range(118,123),183,...range(205,239)]
require('./browser.cjs').run(async({browser,url,root})=>{
 const page=await browser.newPage()
 await require('./frames.cjs').prepare(page,url)
 for(const id of ids){
  const data=await page.evaluate(({id,time})=>{
   const canvas=document.body.appendChild(document.createElement('canvas'))
   canvas.style.cssText='width:1200px;height:732px'
   const engine=Studio(canvas,setup(id),{clock:true,force:true,preview:true,sample:samplePath})
   engine.seek(time,.38,1000*time)
   const small=document.createElement('canvas')
   small.width=600;small.height=366
   const ctx=small.getContext('2d')
   ctx.drawImage(canvas,0,0,600,366)
   engine.destroy();canvas.remove()
   if(!ctx.getImageData(0,0,600,366).data.some((x,i)=>i%4===3&&x>20))throw Error('Empty cover '+id)
   return small.toDataURL('image/webp',.92)
  },{id,time:times[id]??1.15})
  assert(data.startsWith('data:image/webp;'))
  fs.writeFileSync(path.join(root,id+'.webp'),Buffer.from(data.split(',')[1],'base64'))
 }
 await page.close()
 console.log('Rendered '+ids.length+' catalogue covers.')
})
