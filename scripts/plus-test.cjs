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
  if(width===1440)await page.evaluate(()=>document.documentElement.dataset.motion='reduce')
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
   assert(await root.evaluate(el=>getComputedStyle(el.querySelector('button,input,summary')).transitionDuration.split(',').every(d=>parseFloat(d)<=.001)),id+' reduced motion')
   assert.deepEqual(errors,[],id)
   assert(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1),id+' overflow')
  }
  const hold=page.locator('[data-fx="hold-confirm"] button')
  await hold.press('Enter')
  assert.equal(await hold.innerText(),'Restore')
  await hold.press('Enter')
  assert.equal(await hold.innerText(),'Hold to archive')
  const drawer=page.locator('[data-fx="mobile-drawer"]')
  await drawer.locator('button').first().press('Enter')
  await page.keyboard.press('Tab')
  assert(await drawer.locator('dialog').evaluate(d=>d.contains(document.activeElement)))
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>document.activeElement===document.querySelector('[data-fx="mobile-drawer"] button'))
  const steps=page.locator('[data-fx="order-steps"]')
  await steps.locator('button').first().press('ArrowRight')
  assert.equal(await steps.locator('article').textContent(),'Next day · £4')
  assert.equal(await page.locator('[data-fx="faq-filter"] p:visible').count(),1)
  assert.equal(await page.locator('[data-fx="storage-choice"] button').first().getAttribute('aria-pressed'),'true')
  assert(await page.locator('[data-fx="contact-panel"] a').evaluate(a=>a.href.includes('Dates%3F')))
  console.log(ids.length,'components exercised at',width)
  await page.close()
 }
})
