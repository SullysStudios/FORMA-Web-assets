// Real-browser checks for Lissome Essentials and its gallery page. No connection to production.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const out=path.resolve(__dirname,'../reports/essentials')
fs.mkdirSync(out,{recursive:true})
require('./browser.cjs').run(async({browser,url})=>{
 for(const [width,reducedMotion] of [[1440,'no-preference'],[390,'no-preference'],[1440,'reduce']]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion})
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(url+'/essentials.html');await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.locator('.card').count(),await page.evaluate(()=>essentials.filter(e=>e.slug!=='motion-toggle').length))
  const tag=width+'-'+reducedMotion
  // Audio is silent until deliberately enabled, including on compact screens.
  const sound=page.getByRole('button',{name:/♫ Sound off/})
  await sound.click()
  await page.getByRole('button',{name:'Enable sound',exact:true}).click()
  assert.equal(await page.locator('input[name=music]').inputValue(),'6')
  await page.getByRole('button',{name:'Mute all',exact:true}).click()
  await sound.click()
  assert.equal(await page.locator('[data-audition]').count(),10)
  // Feel and surface change every component through shared variables.
  await page.getByRole('button',{name:'Playful'}).click()
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.fx-submit-btn')).getPropertyValue('--fx-dur').trim()),'320ms')
  await page.getByRole('button',{name:'Dark'}).click()
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.stage')).backgroundColor),'rgb(29, 29, 35)')
  await page.getByRole('button',{name:'Light'}).click()
  // Submit states.
  const submit=page.locator('[data-fx="submit-states"]');await submit.click()
  assert.equal(await submit.getAttribute('data-state'),'loading');await page.waitForTimeout(1300);assert.equal(await submit.getAttribute('data-state'),'done')
  // Field validation from the keyboard.
  const email=page.locator('#fx-field-email');await email.fill('not-an-email');await email.press('Tab')
  assert.equal(await page.locator('.fx-field').getAttribute('data-state'),'invalid')
  assert.equal(await email.getAttribute('aria-invalid'),'true')
  await email.fill('mo@example.com');assert.equal(await page.locator('.fx-field').getAttribute('data-state'),'valid')
  // Password strength.
  await page.locator('#fx-pw-input').fill('Sw4yform-2027!');assert.equal(await page.locator('.fx-pw').getAttribute('data-level'),'4')
  // Tabs with arrow keys.
  await page.getByRole('tab',{name:'Overview'}).focus();await page.keyboard.press('ArrowRight')
  assert.equal(await page.getByRole('tab',{name:'Features'}).getAttribute('aria-selected'),'true')
  assert(await page.getByRole('tabpanel').filter({hasText:/[0-9]+ templates/}).isVisible())
  // Accordion opens (native or animated).
  await page.locator('.fx-acc summary').first().click();await page.waitForTimeout(450)
  assert.equal(await page.locator('.fx-acc details').first().evaluate(d=>d.open),true)
  // Star rating by keyboard.
  await page.locator('#fx-star-3').focus();await page.keyboard.press('ArrowLeft')
  assert.equal(await page.locator('.fx-stars input:checked').getAttribute('value'),'4')
  // Compare slider by keyboard.
  const range=page.locator('.fx-cmp input');await range.focus();for(let i=0;i<5;i++)await range.press('ArrowLeft')
  assert.equal(await page.locator('.fx-cmp').evaluate(e=>e.style.getPropertyValue('--pos')),'45%')
  // Price toggle, like, toast, add to basket.
  await page.getByRole('switch',{name:/Yearly/}).click();await page.waitForTimeout(600)
  assert.equal(await page.locator('.fx-price-amount b').textContent(),'19')
  await page.locator('[data-fx="like-burst"]').click();assert.equal(await page.locator('.fx-like-n').textContent(),'129')
  await page.locator('[data-fx="toast"]').click();await page.locator('.fx-toast.is-in').waitFor()
  await page.locator('.fx-cart-add').click();await page.waitForTimeout(900);assert.equal(await page.locator('.fx-cart-bag b').textContent(),'1')
  // View transition grid to detail and back, focus managed.
  await page.locator('.fx-vt-grid button').first().click();await page.waitForTimeout(500)
  assert(await page.locator('.fx-vt-detail').isVisible());assert.equal(await page.evaluate(()=>document.activeElement.className),'fx-vt-back')
  await page.locator('.fx-vt-back').click();await page.waitForTimeout(500);assert(await page.locator('.fx-vt-grid').isVisible())
  // Reduced-motion behaviour: counts and reveals show final state at once.
  if(reducedMotion==='reduce'){
   assert.equal(await page.locator('[data-fx="count-up"]').textContent(),'12,840+')
   assert.equal(await page.locator('[data-fx="reveal"]').evaluate(l=>l.classList.contains('is-armed')),false)
   assert.equal(await page.locator('[data-fx="motion-toggle"]').getAttribute('aria-checked'),'true')
  }
  // The visitor switch calms everything and is remembered.
  if(reducedMotion!=='reduce'){
   await page.locator('[data-fx="motion-toggle"]').click()
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),'reduce')
   assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.fx-think i')).animationDuration),'0.001s')
   await page.reload();assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),'reduce')
   await page.locator('[data-fx="motion-toggle"]').click();assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),undefined)
  }
  // Reading bar: a true readout of the page scroll, with or without motion.
  const bar=page.locator('[data-fx="scroll-progress"]')
  for(const part of [.5,1]){
   await page.evaluate(p=>scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*p,behavior:'instant'}),part);await page.waitForTimeout(150)
   const [shown,real]=await bar.evaluate(e=>[new DOMMatrix(getComputedStyle(e).transform).a,scrollY/(document.documentElement.scrollHeight-innerHeight)])
   assert(Math.abs(shown-real)<.03,tag+' reading bar shows '+shown.toFixed(2)+' at '+real.toFixed(2))
  }
  // Parallax layers move with their own scroll box and hold still under reduced motion.
  const plx=page.locator('[data-fx="parallax-layers"]'),plxBox=page.locator('[data-fx-scroller]').filter({has:plx})
  const drift=async top=>{await plxBox.evaluate((b,t)=>b.scrollTop=t,top);await page.waitForTimeout(150);return plx.locator('svg').first().evaluate(e=>getComputedStyle(e).translate)}
  await plx.scrollIntoViewIfNeeded();await page.waitForTimeout(250)
  const low=await drift(0),high=await drift(9999)
  if(reducedMotion==='reduce')assert.deepEqual([low,high],['none','none'],tag+' parallax is still')
  else{
   assert.notEqual(low,high,tag+' parallax moves')
   // The gallery pauses a card that is off screen. Coming back must not leave the layers behind the scroll.
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(300)
   await plx.scrollIntoViewIfNeeded();await page.waitForTimeout(300)
   assert.deepEqual([await drift(0),await drift(9999)],[low,high],tag+' parallax resumes')
  }
  // Stacking sections: a later panel covers an earlier one, and keyboard focus is never left underneath.
  const stack=page.locator('[data-fx="section-stack"]'),box=page.locator('[data-fx-scroller]').filter({has:stack}),panels=stack.locator(':scope>section')
  await stack.scrollIntoViewIfNeeded();await page.waitForTimeout(250)
  if(reducedMotion==='reduce')assert.equal(await panels.first().evaluate(e=>getComputedStyle(e).position),'relative',tag+' stack is a plain list')
  else{
   let covered=0
   for(let top=0;top<=700&&covered<.9;top+=10){await box.evaluate((b,t)=>b.scrollTop=t,top);await page.waitForTimeout(40);covered=Number(await panels.first().evaluate(e=>e.style.getPropertyValue('--covered')))}
   assert(covered>=.9,tag+' first panel gets covered: '+covered)
   assert(await panels.first().evaluate(a=>{const r=a.getBoundingClientRect(),n=a.nextElementSibling.getBoundingClientRect(),y=(Math.max(r.top,n.top)+Math.min(r.bottom,n.bottom))/2;return a.nextElementSibling.contains(document.elementFromPoint(r.left+r.width/2,y))}),tag+' second panel is drawn over the first')
   assert(await panels.first().evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).a)<1,tag+' covered panel eases back')
   await box.focus();await page.keyboard.press('Tab');await page.waitForTimeout(150)
   assert(await panels.first().locator('a').evaluate(a=>{const r=a.getBoundingClientRect();return document.activeElement===a&&a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),tag+' focused link is not hidden under the next panel')
  }
  // Search and group filters.
  await page.locator('#q').fill('password');assert.equal(await page.locator('.card:visible').count(),1);await page.locator('#q').fill('')
  await page.screenshot({path:path.join(out,tag+'.png'),fullPage:false})
  assert.deepEqual(errors,[],tag)
  await page.close()
 }
 const axeRun=async(page,label)=>{
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const v=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(x=>x.id+' '+x.nodes.map(n=>n.target).join(' ')))
  assert.deepEqual(v,[],label)
 }
 // Dark surface passes the same accessibility rules.
 {const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});await page.goto(url+'/essentials.html');await page.getByRole('button',{name:'Dark'}).click();await axeRun(page,'dark surface');await page.close()}
 // Each exported snippet works, and passes accessibility rules, on its own blank page.
 const {essentials,essentialSource}=new Function(['essentials','essentials-plus'].map(n=>fs.readFileSync(path.resolve(__dirname,'../dist/'+n+'.js'),'utf8')).join('\n')+'\nreturn {essentials,essentialSource}')()
 const page=await browser.newPage()
 for(const e of essentials){
  const errors=[];const h=x=>errors.push(x.message);page.on('pageerror',h)
  await page.setContent('<!doctype html><html lang="en"><head><title>'+e.name+'</title></head><body><main>'+essentialSource(e)+'</main></body></html>')
  await page.waitForTimeout(60);page.off('pageerror',h)
  assert.deepEqual(errors,[],e.slug)
  await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.effect.getTiming().iterations===Infinity),null,{timeout:4000}).catch(()=>{})
  await axeRun(page,e.slug)
 }
 // On a real page parallax follows the page scroll, and the script takes over where a parent's overflow: hidden would freeze it.
 const plx=essentials.find(e=>e.slug==='parallax-layers')
 await page.setViewportSize({width:1200,height:700})
 for(const wrap of ['','<div style="overflow:hidden">']){
  await page.setContent('<!doctype html><html lang="en"><body><div style="height:900px"></div>'+wrap+essentialSource(plx)+(wrap?'</div>':'')+'<div style="height:900px"></div></body></html>')
  const at=async y=>{await page.evaluate(v=>scrollTo(0,v),y);await page.waitForTimeout(150);return page.locator('.fx-plx svg').first().evaluate(e=>getComputedStyle(e).translate)}
  assert.notEqual(await at(400),await at(1000),'parallax on a page'+(wrap?' inside overflow hidden':''))
  assert.equal(await page.locator('.fx-plx').evaluate(e=>e.classList.contains('is-js')),!!wrap,'parallax uses CSS alone where it can')
 }
 // A panel that grows taller than the screen, say when an image arrives, sticks later so its last lines can still be read.
 await page.setContent('<!doctype html><html lang="en"><body>'+essentialSource(essentials.find(e=>e.slug==='section-stack'))+'</body></html>')
 const first=page.locator('.fx-stack>section').first(),sticksAt=()=>first.evaluate(e=>parseFloat(getComputedStyle(e).top))
 assert(await sticksAt()>=0,'short panel sticks at the top')
 await first.evaluate(e=>e.style.minHeight='900px');await page.waitForTimeout(200)
 assert(await sticksAt()<0,'grown panel sticks below its end')
 await page.close()
 console.log('Essentials: All gallery cards checked at 1440 and 390 px and with reduced motion; all standalone snippets run without errors; dark surface and every snippet pass WCAG 2.2 AA axe rules.')
})
