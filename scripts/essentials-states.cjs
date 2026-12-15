const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
require('./browser.cjs').run(async({browser,url,root})=>{
 const src=['essentials','essentials-plus'].map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')).join('\n')
 const snippets=new Function(src+'\nreturn Object.fromEntries(essentials.map(e=>[e.slug,essentialSource(e)]))')()
 const ids=['follow-morph','pin-toggle','watch-toggle','rating-burst','week-heat','trail-pins','mobile-drawer','intent-menu','page-morph','partner-wall','story-shift','faq-filter','people-band','mail-signup','opening-list','contact-panel']
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:true,reducedMotion:width===390?'reduce':'no-preference'})
  page.setDefaultTimeout(5000)
  const errors=[],requests=[]
  page.on('pageerror',e=>errors.push(e.message))
  // Standalone snippets need no gallery scripts or pending font requests.
  // Allow navigation its own budget while retaining the five-second interaction limit.
  if(width!==390)await page.route(url+'/essentials.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Standalone</title>'}),{times:1})
  await page.goto(url+'/essentials.html',{timeout:30000})
  page.on('request',r=>requests.push(r.url()))
  const block=id=>page.locator('[data-fx="'+id+'"]')
  if(width!==390){
   await page.setContent('<!doctype html><html lang="en"><head><title>Standalone interaction tests</title><style>main{max-width:46rem;margin:auto}body{font:16px system-ui}</style></head><body><main>'+ids.map(id=>snippets[id]).join('')+snippets['rating-burst']+'</main></body></html>')
  }
  if(width===320)await page.evaluate(()=>document.documentElement.dataset.motion='reduce')
  for(const id of ids.slice(0,3)){
   const el=block(id),button=el.locator('button')
   const label=await button.innerText()
   await el.evaluate(x=>{x.calls=0;x.fxSave=on=>new Promise((resolve,reject)=>{x.calls++;x.reject=reject})})
   await button.press('Enter')
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   await button.press('Enter')
   assert.equal(await el.evaluate(x=>x.calls),1)
   await el.evaluate(x=>x.reject())
   assert.equal(await button.getAttribute('aria-pressed'),'false')
   assert.match(await el.locator('output').textContent(),/restored/)
   await el.evaluate(x=>x.fxSave=async()=>new Response(null,{status:503}))
   await button.press('Enter')
   assert.equal(await button.getAttribute('aria-pressed'),'false')
   await el.evaluate(x=>x.fxSave=async()=>{})
   await button.press('Space')
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   assert.equal(await button.innerText(),label)
  }
  const rating=block('rating-burst').first()
  await rating.locator('button').first().press('ArrowLeft')
  assert.equal(await rating.locator('[aria-checked=true]').getAttribute('aria-label'),'5 of 5')
  if(width!==390)assert.equal(await block('rating-burst').last().locator('[aria-checked=true]').count(),0)
  await rating.evaluate(x=>{x.querySelector('button').click();x.flecks=x.querySelectorAll('i').length})
  assert.equal(await rating.evaluate(x=>x.flecks),width===1440?8:0)
  await rating.locator('i').first().waitFor({state:'detached'})
  const heat=block('week-heat')
  await heat.locator('button').first().tap()
  await heat.locator('button').nth(4).tap()
  assert.match(await heat.locator('output').textContent(),/Friday vs Monday: \+6/)
  await block('trail-pins').getByText('Mill',{exact:true}).press('Enter')
  assert.match(await block('trail-pins').locator('article').textContent(),/footbridge/)
  for(const id of ['mobile-drawer','intent-menu']){
   const el=block(id),open=el.locator(id==='intent-menu'?'summary':'button').first()
   const openSel=id==='intent-menu'?'details':'dialog'
   await open.press('Enter')
   // wait for the real open state, not a timer: container open and first link visible and focused
   await el.locator(openSel+'[open]').first().waitFor({state:'attached'})
   const links=el.locator('nav a')
   await links.first().waitFor({state:'visible'})
   await links.first().focus()
   await page.waitForFunction(e=>e===document.activeElement,await links.first().elementHandle())
   for(const href of await links.evaluateAll(els=>els.map(e=>e.getAttribute('href'))))assert(fs.existsSync(path.join(root,href)),href)
   await page.keyboard.press('Escape')
   // wait for the real close condition, then for focus to return to the trigger
   await page.waitForFunction(e=>!e.querySelector('dialog[open],details[open]'),await el.elementHandle())
   await page.waitForFunction(e=>e===document.activeElement,await open.elementHandle())
  }
  // Native close restores focus synchronously, before the queued close handler.
  // Moving on immediately must not let that handler steal focus from the next menu.
  assert(await block('mobile-drawer').evaluate(root=>{
   const dialog=root.querySelector('dialog'),next=document.querySelector('[data-fx="intent-menu"] summary')
   root.querySelector('button').click()
   return new Promise(resolve=>{
    dialog.addEventListener('close',()=>resolve(document.activeElement===next),{once:true})
    dialog.close()
    next.focus()
   })
  }),'drawer closure stole focus from the next menu at '+width)
  const list=block('page-morph')
  await list.locator('[aria-label="Next results"]').press('Enter')
  assert.deepEqual(await list.locator('li:visible').allTextContents(),['Ash','Oak','Beech'])
  await list.locator('input').fill('not found')
  assert.equal(await list.locator('li:visible').count(),0)
  await list.locator('input').fill('')
  assert.equal(await list.locator('[aria-current]').textContent(),'1')
  const faq=block('faq-filter')
  await faq.locator('input').fill('year parts')
  await faq.locator('summary:visible').press('Enter')
  await faq.locator('input').fill('zzzzz')
  assert.match(await faq.locator('output').textContent(),/Nothing matched/)
  await faq.locator('button').press('Enter')
  assert.equal(await faq.locator('details[open]').count(),1)
  await block('partner-wall').locator('button').last().tap()
  assert.match(await block('partner-wall').locator('p').textContent(),/cinema/)
  await block('story-shift').locator('button').last().tap()
  assert.equal(await block('story-shift').locator('h3').innerText(),'6 min wait')
  // Sample the widest keyframe directly, even on fast runners.
  if(width===1440)await block('story-shift').locator('h3').evaluate(heading=>{
   for(const animation of heading.getAnimations()){
    if(animation.animationName!=='fx-land')continue
    animation.pause()
    animation.currentTime=animation.effect.getTiming().duration*.75
   }
  })
  const team=block('people-band')
  await team.locator('select').selectOption('Tuesday')
  assert.deepEqual(await team.locator('article:visible b').allTextContents(),['Rae'])
  for(const id of ids.slice(-3)){
   const el=block(id),button=el.locator('button'),input=el.locator('input')
   await el.evaluate(x=>{x.calls=[];x.fxConnect(data=>{x.calls.push(data);return new Promise(resolve=>x.resolve=resolve)})})
   await button.press('Enter')
   assert.equal(await el.evaluate(x=>x.calls.length),0)
   await input.fill('reader@example.invalid')
   if(id==='contact-panel')await el.locator('textarea').fill('Keep this draft')
   else await el.locator('select').selectOption({index:1})
   await button.press('Enter')
   await button.press('Space')
   assert.equal(await el.evaluate(x=>x.calls.length),1)
   assert.equal(await button.getAttribute('aria-disabled'),'true')
   await el.evaluate(x=>x.resolve(new Response(null,{status:503})))
   assert.equal(await button.innerText(),'Retry')
   assert.equal(await input.inputValue(),'reader@example.invalid')
   await button.press('Enter')
   await el.evaluate(x=>x.resolve(new Response(null,{status:204})))
   assert(await el.evaluate(x=>x.calls.length===2&&JSON.stringify(x.calls[0])===JSON.stringify(x.calls[1])))
   assert.equal(await input.inputValue(),'')
   assert.match(await el.locator('output').innerText(),/received/)
  }
  for(const id of ids)assert(await block(id).first().evaluate(x=>x.scrollWidth<=x.clientWidth+1),id+' overflow '+width)
  assert.deepEqual(errors,[])
  assert.deepEqual(requests.filter(u=>/^https?:/.test(u)),[])
  console.log('Passed',width,ids.length,'interactive components')
  await page.close()
 }
})
