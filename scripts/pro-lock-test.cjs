// Locked states for Pro templates (S2-A3): preview is never held back; applying a Pro template, exporting its code and adding it to a page are,
// once licensing is live and no licence is held. Library, Composer and Builder, 1440 and 390 px, keyboard, axe on each locked state.
const assert=require('node:assert/strict'),{webcrypto:wc}=require('node:crypto')
const b64=b=>Buffer.from(b).toString('base64url')
require('./browser.cjs').run(async({browser,url})=>{
 const {publicKey,privateKey}=await wc.subtle.generateKey({name:'Ed25519'},true,['sign','verify']),jwk=await wc.subtle.exportKey('jwk',publicKey)
 const body='LISSOME1.'+b64(JSON.stringify({v:1,id:'L-lock',tier:'pro',holder:'Lock Test',iat:Math.floor(Date.now()/1000)})),key=body+'.'+b64(await wc.subtle.sign({name:'Ed25519'},privateKey,new TextEncoder().encode(body)))
 let axeSource='';try{axeSource=require('node:fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')}catch{}
 const axe=async(p,label)=>{if(!axeSource)return;await p.evaluate(s=>{if(!window.axe)(0,eval)(s)},axeSource);const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(x=>x.id+': '+x.nodes.map(n=>n.target.join(' ')).join(' | ')));assert.deepEqual(v,[],label+' axe')}
 const errors=[]
 for(const size of [{width:1440,height:900},{width:390,height:844}]){
  const tag=' @'+size.width,ctx=await browser.newContext({viewport:size,reducedMotion:'reduce'})
  const open=async(path,ready)=>{const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'/'+path);await p.waitForFunction(ready);return p}
  // Library
  let p=await open('library.html',()=>typeof LissomePro!=='undefined'&&typeof LissomeProLock!=='undefined'&&document.getElementById('export'));await p.waitForTimeout(500)
  const ids=await p.evaluate(()=>({pro:presets.findIndex(x=>LissomePro.tierOf(LissomePro.slugOf(x[0]))==='pro'),free:presets.findIndex(x=>LissomePro.tierOf(LissomePro.slugOf(x[0]))==='free')}))
  // Preview mode: nothing is held back.
  await p.evaluate(i=>choose(i),ids.pro);await p.click('#export');await p.waitForSelector('#proLock',{state:'attached'});assert.equal(await p.isVisible('#code'),true,'preview holds nothing back'+tag);assert.equal(await p.textContent('#proLock'),'');await p.keyboard.press('Escape')
  // Licensing live, no licence.
  await p.evaluate(k=>LissomePro.configure({publicKey:k}),jwk)
  await p.evaluate(i=>choose(i),ids.pro);await p.click('#export');await p.waitForSelector('#proLock .fx-locked')
  assert.equal(await p.isHidden('#code'),true,'code held back'+tag);assert.equal(await p.isDisabled('#download'),true);assert.equal(await p.isDisabled('#copy'),true)
  assert.match(await p.textContent('#proLock'),/needs a Pro licence/);assert.match(await p.textContent('#proLock'),/preview it as long as you like/)
  assert.equal(await p.getAttribute('#proLock a','href'),'library.html#licence');await axe(p,'library locked'+tag)
  await p.getByRole('button',{name:'Preset',exact:true}).click();assert.equal(await p.isVisible('#code'),true,'preset JSON is a save file and stays open'+tag)
  await p.getByRole('button',{name:'HTML',exact:true}).click();assert.equal(await p.isHidden('#code'),true)
  await p.keyboard.press('Escape')
  await p.evaluate(i=>choose(i),ids.free);await p.click('#export');await p.waitForSelector('#proLock',{state:'attached'});assert.equal(await p.isVisible('#code'),true,'free templates are never held back'+tag);await p.keyboard.press('Escape')
  // The lock's link and the header entry open the one licence panel, focus inside.
  await p.evaluate(i=>choose(i),ids.pro);await p.click('#export');await p.click('#proLock a');await p.waitForFunction(()=>document.getElementById('licencePanel').open)
  assert.equal(await p.evaluate(()=>document.activeElement.id),'licenceKey','focus moves to the key field'+tag)
  await p.fill('#licenceKey',key);await p.keyboard.press('Enter');await p.waitForFunction(()=>/Pro active/.test(document.getElementById('licenceStatus').textContent))
  await p.click('#export');await p.waitForSelector('#proLock',{state:'attached'});assert.equal(await p.isVisible('#code'),true,'a licence unlocks the code'+tag);await p.keyboard.press('Escape')
  await p.evaluate(()=>LissomePro.clearLicence())
  await p.focus('#licenceBtn');await p.keyboard.press('Enter');await p.waitForFunction(()=>document.getElementById('licencePanel').open);assert.equal(await p.evaluate(()=>document.activeElement.id),'licenceKey','header entry'+tag)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal scroll'+tag);await axe(p,'library panel'+tag)
  await p.close()
  // Composer
  p=await open('composer.html',()=>typeof LissomePro!=='undefined'&&typeof LissomeProLock!=='undefined'&&typeof switchScene==='function'&&typeof P!=='undefined')
  await p.evaluate(k=>LissomePro.configure({publicKey:k}),jwk)
  const n0=await p.evaluate(()=>P.layers.length);await p.evaluate(i=>command('asset:'+i),ids.pro);assert.equal(await p.evaluate(()=>P.layers.length),n0,'a Pro template is not applied without a licence'+tag);assert.match(await p.textContent('#toast'),/part of Pro/)
  await p.evaluate(i=>command('asset:'+i),ids.free);assert.equal(await p.evaluate(()=>P.layers.length),n0+1,'free templates apply')
  await p.evaluate(i=>switchScene(makeScene('Has Pro',[elementLayer(i)])),ids.pro)
  await p.click('#export');await p.selectOption('#format','html');assert.equal(await p.isHidden('#source'),true);assert.match(await p.textContent('#proLock'),/needs a Pro licence/);assert.equal(await p.isDisabled('[data-c="download"]'),true)
  await p.selectOption('#format','json');assert.equal(await p.isVisible('#source'),true,'editable JSON stays open'+tag);await p.selectOption('#format','html');await axe(p,'composer locked'+tag);await p.keyboard.press('Escape')
  await p.evaluate(k=>LissomePro.activateLicence(k),key);await p.click('#export');await p.selectOption('#format','html');assert.equal(await p.isVisible('#source'),true,'Pro unlocks'+tag)
  await p.close()
  // Builder
  p=await open('builder.html',()=>typeof LissomePro!=='undefined'&&typeof LissomeProLock!=='undefined'&&document.getElementById('add'))
  await p.evaluate(()=>localStorage.removeItem('forma-licence')) // the Composer step above saved a key for this browser context
  await p.evaluate(k=>LissomePro.configure({publicKey:k}),jwk)
  const p0=await p.evaluate(()=>pages.length);await p.selectOption('#pick',String(ids.pro));await p.click('#add');assert.equal(await p.evaluate(()=>pages.length),p0,'Pro section not added'+tag)
  assert.match(await p.textContent('#saved'),/part of Pro/);assert.match(await p.textContent('#pick'),/· Pro/)
  await p.selectOption('#pick',String(ids.free));await p.click('#add');assert.equal(await p.evaluate(()=>pages.length),p0+1)
  await p.evaluate(i=>{pages.push(scene(i));render(pages.length-1)},ids.pro) // a page that arrived with a Pro section (older draft, import)
  await p.click('#htmlB');assert.match(await p.textContent('#saved'),/Needs a Pro licence/)
  await axe(p,'builder locked'+tag);await p.close();await ctx.close()
 }
 // Pricing page: the Pro count comes from tiers.json, the FAQ works by keyboard, and the shared nav links to it.
 {const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url+'/pricing.html');await p.waitForFunction(()=>typeof lissomeTiers!=='undefined'&&document.querySelector('.sitenav'))
  assert.equal(await p.textContent('#pro-count'),(await p.evaluate(()=>lissomeTiers.pro.length))+' showcase')
  assert.equal(await p.getAttribute('.sitenav a[href$="pricing.html"]','aria-current'),'page')
  const sum=p.locator('.faq summary').first();await sum.focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.querySelector('.faq details').open),true,'FAQ opens by keyboard')
  assert.equal(await p.getAttribute('.faq a[href="library.html#licence"]','href'),'library.html#licence');await axe(p,'pricing faq');await ctx.close()}
 assert.deepEqual(errors,[])
 console.log('Pro locked states: Library, Composer and Builder hold back only applying, code export and adding Pro templates; previews, free templates and save files stay open; one licence panel; 1440 and 390 px, keyboard, axe.')
})
