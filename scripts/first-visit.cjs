// Measure layout before input. Delay the application scripts so the initial
// HTML paints even on a local server. No analytics or production URLs.
const assert=require('node:assert/strict')
async function checkLayout(page,url,name){
 const script=name==='library'?'app.js':'essentials-page.js'
 await page.route('**/'+script,async route=>{
  const response=await route.fetch()
  await new Promise(resolve=>setTimeout(resolve,300))
  await route.fulfill({response})
 })
 await page.goto(url+'/'+name+'.html')
 await page.waitForSelector(name==='library'?'#categories button':'#groups button')
 const result=await page.evaluate(async()=>{
  await document.fonts.ready
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  const {entries,observer}=window.layoutTest
  entries.push(...observer.takeRecords())
  observer.disconnect()
  let score=0,start=0,last=0,peak=0
  const shifts=[]
  for(const entry of entries){
   if(entry.hadRecentInput)continue
   const t=entry.startTime
   if(!score||t-last>=1000||t-start>=5000){start=t;score=0}
   score+=entry.value;last=t;peak=Math.max(score,peak)
   shifts.push([entry.value,entry.sources.map(s=>s.node?.id||s.node?.className||s.node?.nodeName)])
  }
  return {peak,shifts,overflow:document.documentElement.scrollWidth>innerWidth}
 })
 console.log(name,page.viewportSize().width,JSON.stringify(result))
 assert.equal(result.overflow,false,name+' overflows')
 assert(result.peak<.1,name+' CLS '+result.peak)
}
async function firstVisit(browser,url){
 if(browser.browserType().name()!=='chromium')return
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:width===390?'reduce':'no-preference'})
  await page.addInitScript(()=>{
   const entries=[],observer=new PerformanceObserver(list=>entries.push(...list.getEntries()))
   observer.observe({type:'layout-shift',buffered:true})
   window.layoutTest={entries,observer}
  })
  await checkLayout(page,url,'essentials')
  await checkLayout(page,url,'library')
  await page.locator('#export').press('Enter')
  const tabs=page.locator('#formats button'),names=new Set()
  for(const tab of await tabs.all()){
   await tab.press('Enter')
   const button=page.locator('#download'),label=await button.innerText()
   assert.match(label,/^Download /)
   assert(!names.has(label),label)
   names.add(label)
   assert.equal(await page.getByRole('button',{name:label,exact:true}).count(),1)
   if(['Embed','HTML','React'].includes(await tab.innerText())){
    const pending=page.waitForEvent('download')
    await button.press('Enter')
    const file=await pending
    assert.equal(await file.failure(),null)
    assert.equal(file.suggestedFilename(),{'Download embed code':'lissome-liquid-knot.embed.html','Download complete page':'lissome-liquid-knot.html','Download React component':'LissomeLiquidKnot.jsx'}[label])
   }
  }
  assert.equal(names.size,11)
  await page.close()
 }
}
module.exports={firstVisit}
