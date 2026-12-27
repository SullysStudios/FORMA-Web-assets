// Real-browser analytics check: nothing sent by default, DNT/GPC silence it, and when a provider is set the Library, Composer
// and Builder emit only sanitised events with no cookies, no storage writes and no query or hash. Network is intercepted; nothing leaves the machine.
const assert=require('node:assert/strict'),{spawn}=require('node:child_process')
const {chromium}=require('playwright')
const PORT=4391,BASE='http://127.0.0.1:'+PORT,ENDPOINT='https://collect.example/lissome'
const fs=require('node:fs'),srcJS=fs.readFileSync('dist/analytics.js','utf8')
const live=srcJS.replace("var CONFIG={provider:'none'}","var CONFIG={provider:'endpoint',endpoint:'"+ENDPOINT+"',allowLocal:true}")
assert.notEqual(live,srcJS)
async function open(browser,{configured=true,init}={}){
 const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),events=[],requests=[]
 if(init)await context.addInitScript(init)
 await context.route('**/analytics.js',r=>r.fulfill({contentType:'text/javascript',body:configured?live:srcJS}))
 await context.route(ENDPOINT,async r=>{requests.push({headers:r.request().headers(),body:r.request().postData()});events.push(JSON.parse(r.request().postData()));await r.fulfill({status:202,body:''})})
 const page=await context.newPage();page.on('pageerror',e=>{throw e})
 return {context,page,events,requests}
}
const storage=page=>page.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage),document.cookie]))
;(async()=>{
 const server=spawn('node',['scripts/serve.mjs'],{env:{...process.env,PORT},stdio:'ignore'})
 await new Promise(r=>setTimeout(r,800))
 const browser=await chromium.launch({executablePath:process.env.LISSOME_CHROME||undefined,args:['--no-sandbox']})
 try{
  // Default build: nothing is sent.
  {const s=await open(browser,{configured:false});await s.page.goto(BASE+'/library.html#liquid-knot');await s.page.waitForTimeout(1200)
   assert.equal(await s.page.evaluate(()=>LissomeAnalytics.enabled()),false);assert.equal(s.events.length,0);await s.context.close()}
  // DNT and GPC: configured, still silent, even through the Export dialog.
  for(const init of ["Object.defineProperty(Navigator.prototype,'doNotTrack',{get:()=>'1'})","Object.defineProperty(Navigator.prototype,'globalPrivacyControl',{get:()=>true})"]){
   const s=await open(browser,{init});await s.page.goto(BASE+'/library.html');await s.page.waitForTimeout(1000)
   await s.page.locator('#export').click();await s.page.locator('#copy').click();await s.page.waitForTimeout(500)
   assert.equal(await s.page.evaluate(()=>LissomeAnalytics.enabled()),false);assert.equal(s.events.length,0,init);await s.context.close()}
  // Configured Library: template view, export copy and download; query and hash stay home; no cookies or storage writes.
  {const s=await open(browser);await s.page.goto(BASE+'/library.html#liquid-knot?tint=%23a69aff&speed=0.75');await s.page.waitForTimeout(1500)
   const before=await storage(s.page)
   await s.page.locator('#export').click();await s.page.locator('#copy').click()
   const [dl]=await Promise.all([s.page.waitForEvent('download'),s.page.locator('#download').click()]);await dl.cancel().catch(()=>{})
   await s.page.waitForTimeout(500)
   const names=s.events.map(e=>e.name);assert(names.includes('template_view'),names.join());
   assert(s.events.some(e=>e.name==='export'&&e.props.action==='copy'),'copy event');assert(s.events.some(e=>e.name==='export'&&e.props.action==='download'),'download event')
   for(const e of s.events){assert.equal(e.url,BASE+'/library.html');assert(Object.keys(e).every(k=>['name','url','props'].includes(k)),Object.keys(e).join())}
   for(const r of s.requests){assert(!('cookie' in r.headers),'no cookie header');assert(!/a69aff|liquid-knot\?|code|source/i.test(r.body.replace(/"template_view"/,'')) ,r.body)}
   assert.deepEqual(await s.context.cookies(),[],'no cookies set')
   assert.equal(await storage(s.page),before,'analytics wrote nothing to storage')
   await s.context.close()}
  // A redirecting endpoint is refused: the event body must not follow a 307 to another host.
  {const s=await open(browser);let leaked=0
   await s.context.route('https://elsewhere.example/**',r=>{leaked++;r.fulfill({status:202,body:''})})
   await s.context.unroute(ENDPOINT);await s.context.route(ENDPOINT,r=>r.fulfill({status:307,headers:{location:'https://elsewhere.example/steal'},body:''}))
   await s.page.goto(BASE+'/composer.html');await s.page.waitForTimeout(1200);assert.equal(leaked,0,'redirect must not be followed');await s.context.close()}
  // window.doNotTrack (legacy) is honoured too.
  {const s=await open(browser,{init:"window.doNotTrack='1'"});await s.page.goto(BASE+'/composer.html');await s.page.waitForTimeout(1000);assert.equal(s.events.length,0);await s.context.close()}
  // Composer: direct open, and the homepage demo hand-off.
  {const s=await open(browser);await s.page.goto(BASE+'/composer.html');await s.page.waitForTimeout(1500)
   assert.deepEqual(s.events.filter(e=>e.name==='composer_open').map(e=>e.props),[{source:'direct'}]);await s.context.close()}
  {const s=await open(browser);await s.page.goto(BASE+'/composer.html?demo=1');await s.page.waitForTimeout(1500)
   assert.deepEqual(s.events.filter(e=>e.name==='composer_open').map(e=>e.props),[{source:'home-demo'}]);await s.context.close()}
  // Builder export.
  {const s=await open(browser);await s.page.goto(BASE+'/builder.html');await s.page.waitForTimeout(1200)
   const [dl]=await Promise.all([s.page.waitForEvent('download'),s.page.locator('#jsonB').click()]);await dl.cancel().catch(()=>{});await s.page.waitForTimeout(400)
   assert.deepEqual(s.events.filter(e=>e.name==='export').map(e=>e.props),[{format:'json',action:'download',surface:'builder'}]);await s.context.close()}
  // Manual copy of the CLI command on Essentials.
  {const s=await open(browser);await s.page.goto(BASE+'/essentials.html');await s.page.waitForTimeout(800)
   await s.page.evaluate(()=>{const c=[...document.querySelectorAll('code')].find(c=>/node bin\/lissome\.mjs add/.test(c.textContent));const r=document.createRange();r.selectNodeContents(c);getSelection().removeAllRanges();getSelection().addRange(r);document.dispatchEvent(new ClipboardEvent('copy',{bubbles:true}))})
   await s.page.waitForTimeout(300);assert.deepEqual(s.events.map(e=>[e.name,e.props]),[['cli_copy',{command:'add'}]]);await s.context.close()}
  console.log('Analytics browser: default silent, DNT and GPC silent, events sanitised, no cookies or storage writes.')
 }finally{await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exit(1)})
