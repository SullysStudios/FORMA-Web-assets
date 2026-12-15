// A WebGL drawing buffer can be discarded after composition. Read the displayed
// pixels without enabling preserveDrawingBuffer or changing the renderer.
module.exports=async function compositedStill(page,attribute){
 const canvas=page.locator('canvas').first()
 // A poster, gradient or playback control must not make a blank canvas pass.
 await page.addStyleTag({content:'html,body,div,canvas{background:#fff!important}img,[data-forma-playback]{visibility:hidden!important}'})
 await page.waitForTimeout(250)
 async function frame(){
  const png=await canvas.screenshot({scale:'css'})
  return page.evaluate(async base64=>{
   const image=new Image()
   image.src='data:image/png;base64,'+base64
   await image.decode()
   const copy=document.createElement('canvas')
   copy.width=image.width;copy.height=image.height
   const ctx=copy.getContext('2d')
   ctx.drawImage(image,0,0)
   const bytes=ctx.getImageData(0,0,image.width,image.height).data
   const pixels=new Uint32Array(bytes.buffer)
   if(!pixels.some(pixel=>pixel!==pixels[0]))return null
   return [image.width,image.height,...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))]
  },png.toString('base64'))
 }
 const first=await frame()
 await page.waitForTimeout(500)
 const second=await frame()
 const mode=await page.evaluate(attr=>attr?document.documentElement.dataset.motion==='reduce':matchMedia('(prefers-reduced-motion: reduce)').matches,attribute)
 return mode&&first!==null&&JSON.stringify(first)===JSON.stringify(second)
}
