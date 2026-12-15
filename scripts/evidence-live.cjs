// Investigation only. Compare normal adaptive previews with the fixed-clock report.
// These longer traces never feed the budgets or the PR gate.
const assert=require('node:assert/strict')
const {templates}=require('../dist/registry.json')
const requested=process.argv.slice(2).map(Number)
const ids=requested.length?requested:[5,70,106,107,95,12,28,74,89,92]
require('./browser.cjs').run(async({browser,url})=>{
 const page=await browser.newPage({viewport:{width:390,height:240},deviceScaleFactor:3,reducedMotion:'no-preference'})
 await page.context().newCDPSession(page).then(s=>s.send('Emulation.setCPUThrottlingRate',{rate:4}))
 await page.goto(url+'/element.html')
 await page.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block;width:390px;height:240px}</style><body></body>')
 for(const file of ['presets','components'])await page.addScriptTag({url:url+'/'+file+'.js'})
 await page.evaluate(async()=>document.fonts.add(await new FontFace('Inter','url(/inter.woff2)').load()))
 for(const id of ids){
  assert(templates[id]&&!templates[id].retired)
  const trace=await page.evaluate(id=>new Promise((resolve,reject)=>{
   if(usesMesh(id))return reject(Error('Canvas templates only'))
   const canvas=document.body.appendChild(document.createElement('canvas'))
   const gaps=[],widths=[]
   let last
   const deadline=setTimeout(()=>reject(Error('No complete live trace for '+id)),60000)
   const instance=Studio(canvas,setup(id),{preview:true,sample:samplePath,frame(){
    const now=performance.now()
    if(last!==undefined)gaps.push(now-last)
    last=now
    if(canvas.width!==widths.at(-1))widths.push(canvas.width)
    if(gaps.length===120){
     clearTimeout(deadline)
     queueMicrotask(()=>{
      instance.destroy()
      canvas.remove()
      resolve({widths,late:gaps.filter(v=>v>20).length,first30:gaps.slice(0,30).filter(v=>v>20).length,last30:gaps.slice(-30).filter(v=>v>20).length})
     })
    }
   }})
  }),id)
  console.log(JSON.stringify({id,name:templates[id].name,...trace}))
 }
 await page.close()
})
