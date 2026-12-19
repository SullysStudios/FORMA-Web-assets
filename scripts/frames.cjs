// Render with a manual clock. Use fresh instances for deterministic comparisons.
async function prepare(page,url){
 await page.goto(url+'/element.html')
 await page.setContent('<!doctype html><html lang="en"><title>Frame checks</title><body style="margin:0"></body></html>')
 for(const name of ['presets','lissome','components'])await page.addScriptTag({url:url+'/'+name+'.js'})
 await page.evaluate(async()=>{
  const font=new FontFace('Inter','url(/inter.woff2)',{weight:'100 900'})
  document.fonts.add(await font.load())
  window.captureFrame=(id,measure=false)=>{
   const canvas=document.createElement('canvas')
   canvas.style.cssText='width:600px;height:366px'
   document.body.append(canvas)
   const mesh=usesMesh(id),render=(mesh?Forma:Studio)(canvas,setup(id),{clock:true,force:true,preview:true,sample:samplePath})
   const seek=(time,now)=>mesh?render.seek(time,now):render.seek(time,.38,now)
   seek(1.25,1250)
   const image=document.createElement('canvas')
   image.width=160;image.height=98
   const ctx=image.getContext('2d')
   ctx.fillStyle='#141418';ctx.fillRect(0,0,160,98)
   ctx.drawImage(canvas,0,0,160,98)
   const samples=[]
   if(measure)for(let i=1;i<=23;i++){
    const start=performance.now()
    seek(1.25+i/30,1250+i*1000/30)
    if(i>3)samples.push(performance.now()-start)
   }
   render.destroy();canvas.remove()
   return {png:image.toDataURL().split(',')[1],samples}
  }
 })
}
module.exports={prepare}
