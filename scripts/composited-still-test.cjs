const assert=require('node:assert/strict')
const still=require('./composited-still.cjs')
require('./browser.cjs').run(async({browser,url})=>{
 const page=await browser.newPage({viewport:{width:390,height:240},reducedMotion:'reduce'})
 await page.goto(url+'/export?id=0')
 await page.setContent('<div style="background:linear-gradient(red,blue)"><canvas width="200" height="100"></canvas><button data-forma-playback style="position:absolute;left:0;top:0">Pause</button></div>')
 assert.equal(await still(page,false),false,'blank canvas with a decorated host')
 await page.evaluate(()=>document.querySelector('canvas').getContext('2d').fillRect(5,5,20,20))
 assert.equal(await still(page,false),true,'static nonblank canvas')
 assert.equal(await still(page,true),false,'missing document motion flag')
 await page.evaluate(()=>{
  document.documentElement.dataset.motion='reduce'
  const ctx=document.querySelector('canvas').getContext('2d')
  let x=0
  setInterval(()=>ctx.fillRect(++x,40,1,5),25)
 })
 assert.equal(await still(page,true),false,'moving canvas')
 await page.close()
 console.log('Composited canvas detected a blank frame, a still, a missing flag and motion.')
})
