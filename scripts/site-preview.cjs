// See it on your site: sample page, screenshot upload, hero placement, component placement, no network.
const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url})=>{
 for(const [width,motion] of [[1440,'no-preference'],[390,'reduce']]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<500,reducedMotion:motion})
  page.setDefaultTimeout(8000)
  const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()))
  await page.goto(url+'/site-preview.html')
  await page.waitForFunction(()=>document.querySelectorAll('#template option').length>20)
  const say=()=>page.locator('#say').textContent()
  // Hero: a canvas mounts for the chosen template and placement/strength/blend apply.
  await page.locator('#template').selectOption('silk-canopy')
  await page.waitForFunction(()=>/Silk Canopy placed/i.test(document.getElementById('say').textContent))
  assert.equal(await page.locator('#layer canvas').count(),1)
  await page.locator('#place').selectOption('right');await page.locator('#blend').selectOption('screen')
  await page.locator('#opacity').fill('40')
  assert.deepEqual(await page.locator('#layer').evaluate(l=>[l.dataset.place,l.style.mixBlendMode,l.style.opacity]),['right','screen','0.4'])
  // Switching templates replaces the canvas, never stacks them.
  await page.locator('#template').selectOption({index:3});await page.waitForTimeout(500)
  assert.equal(await page.locator('#layer canvas').count(),1)
  // Pause keeps its state and announces it.
  await page.getByRole('button',{name:'Pause motion'}).click()
  assert.equal(await page.locator('#pause').getAttribute('aria-pressed'),'true');assert.match(await say(),/paused/)
  // Screenshot: stays local (a blob URL), replaces the sample page, and a non-image is refused.
  await page.locator('#shot').setInputFiles({name:'site.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64')})
  assert.equal(await page.locator('#shotImg').isVisible(),true);assert.equal(await page.locator('#sampleBg').isVisible(),false)
  assert.match(await page.locator('#shotImg').getAttribute('src'),/^blob:/)
  await page.locator('#shot').setInputFiles({name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('x')})
  assert.match(await say(),/image file/)
  await page.getByRole('button',{name:'Use a sample page'}).click();assert.equal(await page.locator('#sampleBg').isVisible(),true)
  // Component: a real Essential works inside the preview.
  await page.getByLabel('Working component').check()
  assert.equal(await page.locator('#layer').isVisible(),false)
  await page.locator('#essential').selectOption('empty-state')
  await page.locator('#comp').getByRole('button',{name:'Create project'}).click()
  assert.equal(await page.locator('#comp li').count(),1)
  await page.locator('#cplace').selectOption('bottom');assert.equal(await page.locator('#comp').getAttribute('data-place'),'bottom')
  // Copy gives the real command.
  await page.context().grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{})
  await page.getByRole('button',{name:'Copy the command'}).click()
  await page.waitForFunction(()=>/node bin\/lissome\.mjs add empty-state/.test(document.getElementById('say').textContent))
  // Layout: nothing overflows horizontally.
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'overflow '+width)
  assert.deepEqual(errors,[]);assert.deepEqual(requests.filter(u=>/^https?:/.test(u)&&!u.startsWith(url)),[])
  console.log('Site preview passed at',width,motion)
  await page.close()
 }
})
