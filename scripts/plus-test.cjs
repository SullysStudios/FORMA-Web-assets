const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url})=>{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:width===390?'reduce':'no-preference'})
  page.setDefaultTimeout(3500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'/essentials.html')
  await page.evaluate(()=>{document.addEventListener('fx-change',e=>e.target.dataset.tested='yes')})
  const ids=await page.evaluate(()=>essentials.filter(e=>e.api?.includes('fx-change')).map(e=>e.slug))
  assert(ids.length)
  for(const id of ids){
   const root=page.locator('[data-fx="'+id+'"]')
   await root.evaluate(e=>{delete e.dataset.tested})
   if(['mail-signup','opening-list','contact-panel'].includes(id)){
    await root.locator('input').fill('reader@example.invalid')
    if(id==='contact-panel')await root.locator('textarea').fill('Dates?')
   }
   if(id==='faq-filter')await root.locator('input').fill('repair')
   else if(await root.locator('[type=range]').count())await root.locator('input').press('ArrowRight')
   else if(id==='command-search')await page.keyboard.press('Control+k')
   else await root.locator('button:visible,summary:visible').nth(id==='chapter-spy'?1:0).press('Enter')
   if(['command-search','mobile-drawer','zoom-print'].includes(id)){
    assert(await root.locator('dialog').isVisible(),id)
    await page.keyboard.press('Escape')
   }
   
   await page.waitForFunction(id=>document.querySelector('[data-fx="'+id+'"]').dataset.tested==='yes',id).catch(()=>assert.fail(id+' did not respond: '+errors))
   assert.deepEqual(errors,[],id)
   assert(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1),id+' overflow')
  }
  console.log(ids.length,'components exercised at',width)
  await page.close()
 }
})
