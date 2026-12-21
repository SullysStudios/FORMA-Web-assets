// Library search spans templates, working controls and motion icons. Run with the CI Playwright.
const {run}=require('./browser.cjs')
const assert=require('node:assert/strict')

run(async({browser,url})=>{
 const errors=[]
 for(const [width,reduce] of [[1440,'no-preference'],[390,'reduce']]){
  const page=await browser.newPage({viewport:{width,height:900}})
  await page.emulateMedia({reducedMotion:reduce})
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(url+'/library.html')
  await page.click('#browse')
  await page.fill('#query','toast')
  const groups=()=>page.locator('#results .rgroup').allTextContents()
  await page.waitForSelector('#results .rcard')
  const found=await groups()
  assert(found.some(t=>t.startsWith('Working controls')),String(found))
  assert.equal(await page.locator('#results .rcard[href="essentials.html#toast"]').count(),1)
  await page.fill('#query','backup')
  await page.waitForSelector('#results .rcard[href^="motion-icons.html?icon="]')
  assert.equal(await page.locator('#results .rcard[href^="motion-icons.html?icon="]').count(),2)
  assert(await page.evaluate(()=>document.querySelector('#results .rcard svg').getAttribute('aria-hidden')==='true'))
  await page.fill('#query','zzzzqqq')
  assert.match(await page.textContent('#results'),/No matching/)
  // Keyboard: a result link is reachable and activates with Enter.
  await page.fill('#query','parcel signed')
  await page.waitForSelector('#results .rcard')
  await page.locator('#results .rcard').first().focus()
  await Promise.all([page.waitForURL('**/motion-icons.html?icon=*'),page.keyboard.press('Enter')])
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('Library unified search: templates, controls and icons, keyboard, 1440 and 390 px, reduced motion passed')
})
