// Pro in the browser (S2-A3): credit in Library, Composer and Builder exports, preview vs enforced vs Pro, persistence, and the credit's own accessibility.
// The key pair is generated here in memory. Nothing is written to the repository.
const assert=require('node:assert/strict'),fs=require('node:fs'),{webcrypto:wc}=require('node:crypto')
const b64=b=>Buffer.from(b).toString('base64url')
async function keys(){
 const {publicKey,privateKey}=await wc.subtle.generateKey({name:'Ed25519'},true,['sign','verify'])
 const issue=async(extra={})=>{
  const now=Math.floor(Date.now()/1000),body='LISSOME1.'+b64(JSON.stringify({v:1,id:'L-browser',tier:'pro',holder:'Browser Test',iat:now,...extra}))
  return body+'.'+b64(await wc.subtle.sign({name:'Ed25519'},privateKey,new TextEncoder().encode(body)))
 }
 return {publicKey:await wc.subtle.exportKey('jwk',publicKey),issue}
}
require('./browser.cjs').run(async({browser,url})=>{
 const {publicKey,issue}=await keys(),key=await issue()
 const ctx=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:900}}),page=await ctx.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const credited=s=>(s.match(/data-lissome-credit/g)||[]).length
 const state=()=>page.evaluate(()=>LissomePro.proState())
 // ---------- Library
 await page.goto(url+'/library.html');await page.waitForFunction(()=>typeof LissomePro!=='undefined'&&document.getElementById('export'));await page.waitForTimeout(800)
 const libraryCode=async name=>{await page.getByRole('button',{name,exact:true}).click();return {code:await page.inputValue('#code'),note:await page.textContent('#note')}}
 const open=async()=>{await page.click('#export');await page.waitForSelector('#code')}
 const close=()=>page.keyboard.press('Escape')
 // Preview (shipped state: no public key): nothing is credited and nothing is promised.
 let s=await state();assert.deepEqual([s.enforced,s.preview,s.unlocked,s.active],[false,true,true,false])
 await open()
 for(const f of ['HTML','Embed','Module','React','Webflow']){const r=await libraryCode(f);assert(!/Made with/.test(r.code),f+' has no credit in preview');assert(!/Free plan/.test(r.note))}
 await close()
 assert.equal(await page.evaluate(()=>window.lissomeProUnlocked()),true,'brand kit files stay open in preview')
 // Licence panel and badges at phone width, with reduced motion and keyboard operation.
 await page.setViewportSize({width:390,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 const summary=page.locator('#licencePanel summary')
 await summary.focus();await page.keyboard.press('Enter')
 assert.match(await page.textContent('#licenceStatus'),/Preview access/)
 assert.equal(await page.locator('#licenceKey').isVisible(),false)
 await page.locator('#browse').click()
 await page.locator('#query').fill('silk canopy')
 const proBadge=page.locator('#results .proBadge')
 assert.equal(await proBadge.textContent(),'Pro')
 await page.evaluate(k=>LissomePro.configure({publicKey:k}),publicKey)
 assert.equal(await proBadge.textContent(),'Pro · Locked')
 await page.locator('#close').focus();await page.keyboard.press('Enter')
 await page.waitForFunction(()=>!document.getElementById('dialog').open)
 const input=page.getByLabel('Licence key',{exact:true})
 await summary.focus();await page.keyboard.press('Tab')
 assert.equal(await input.evaluate(el=>el===document.activeElement),true)
 await input.fill('bad-key');await page.keyboard.press('Enter')
 await page.waitForFunction(()=>document.getElementById('licenceFeedback').textContent==='Enter a valid Lissome licence key.')
 assert.equal((await state()).hasKey,false)
 await input.fill(key);await page.keyboard.press('Enter')
 await page.waitForFunction(()=>document.getElementById('licenceStatus').textContent==='Pro active.')
 assert.equal(await page.inputValue('#licenceKey'),'')
 const remove=page.getByRole('button',{name:'Remove licence'})
 assert.equal(await remove.evaluate(el=>el===document.activeElement),true)
 await page.keyboard.press('Enter')
 assert.equal(await input.evaluate(el=>el===document.activeElement),true)
 assert.equal(await page.textContent('#licenceStatus'),'Free plan.')
 await page.setViewportSize({width:1440,height:900})
 await page.locator('#styleTab').click()
 await page.locator('#logoFile').setInputFiles({
  name:'Browser Test.svg',mimeType:'image/svg+xml',
  buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#7352d6"/></svg>')
 })
 await page.waitForSelector('#logoResult')
 assert.equal(await page.textContent('#brandProBadge'),'Pro · Locked')
 assert.equal(await page.getAttribute('#logoDownload','aria-disabled'),'true')
 await page.locator('#logoDownload').focus();await page.keyboard.press('Enter')
 assert.match(await page.textContent('#logoNotes'),/Add your licence to download/)
 await page.evaluate(k=>LissomePro.activateLicence(k),key)
 assert.equal(await page.textContent('#brandProBadge'),'Pro')
 assert.equal(await page.getAttribute('#logoDownload','aria-disabled'),'false')
 const [brandDownload]=await Promise.all([page.waitForEvent('download'),page.click('#logoDownload')])
 assert.equal(brandDownload.suggestedFilename(),'brand.json')
 await page.evaluate(()=>LissomePro.clearLicence())
 assert.equal(await page.getAttribute('#logoDownload','aria-disabled'),'true')
 // Enforced, free.
 await page.evaluate(k=>LissomePro.configure({publicKey:k}),publicKey);s=await state();assert.deepEqual([s.enforced,s.active,s.tier],[true,false,'free'])
 assert.equal(await page.evaluate(()=>window.lissomeProUnlocked()),false,'brand kit files are Pro once licensing is live')
 await open()
 let html=await libraryCode('HTML');assert.equal(credited(html.code),1);assert(html.code.lastIndexOf('data-lissome-credit')<html.code.lastIndexOf('</body>'));assert.match(html.note,/Free plan: this export carries a small "Made with Lissome" credit/)
 const embed=await libraryCode('Embed');assert.equal(credited(embed.code),1)
 const webflow=await libraryCode('Webflow');assert.equal(credited(webflow.code),1)
 const mod=await libraryCode('Module');assert(mod.code.startsWith('// Made with Lissome (free plan)'));assert.match(mod.note,/comment/)
 const react=await libraryCode('React');assert(react.code.startsWith('// Made with Lissome (free plan)'))
 for(const f of ['Vue','Svelte','Framer','WordPress','Shopify','Preset']){const r=await libraryCode(f);assert(!/Made with/.test(r.code),f+' stays untouched');assert(!/Free plan/.test(r.note),f)}
 // The downloaded file is the text shown, credit included.
 await libraryCode('HTML')
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);assert.equal(fs.readFileSync(await dl.path(),'utf8'),(await libraryCode('HTML')).code)
 await close()
 // Pro: activate, the credit goes, and it survives a reload.
 let r=await page.evaluate(k=>LissomePro.activateLicence(k),key);assert.equal(r.ok,true,JSON.stringify(r))
 assert.equal(await page.evaluate(()=>window.lissomeProUnlocked()),true)
 await open();for(const f of ['HTML','Embed','Module','React','Webflow'])assert(!/Made with/.test((await libraryCode(f)).code),f+' is clean for Pro');await close()
 assert.equal(await page.evaluate(()=>localStorage.getItem('forma-licence')),key)
 await page.reload();await page.waitForFunction(()=>typeof LissomePro!=='undefined'&&document.getElementById('export'))
 await page.evaluate(k=>LissomePro.configure({publicKey:k}),publicKey);s=await state();assert.deepEqual([s.active,s.holder],[true,'Browser Test'],'a stored key is verified again after a reload')
 // Removing the key brings the credit back; an expired key does too.
 await page.evaluate(()=>LissomePro.clearLicence());assert.equal((await state()).active,false);assert.equal(await page.evaluate(()=>localStorage.getItem('forma-licence')),null)
 const old=await issue({iat:Math.floor(Date.now()/1000)-400*86400,exp:Math.floor(Date.now()/1000)-86400})
 await page.evaluate(k=>localStorage.setItem('forma-licence',k),old);await page.evaluate(k=>LissomePro.configure({publicKey:k}),publicKey)
 s=await state();assert.deepEqual([s.active,s.reason,s.hasKey],[false,'expired',true])
 await open();assert.equal(credited((await libraryCode('HTML')).code),1,'an expired key means the credit returns');await close()
 await page.evaluate(()=>{localStorage.removeItem('forma-licence')})

 // ---------- Composer: free, then Pro. The saved scene is identical either way, so a credit never reaches a project file.
 await page.goto(url+'/composer.html');await page.waitForFunction(()=>typeof LissomePro!=='undefined'&&typeof switchScene==='function'&&typeof P!=='undefined')
 await page.evaluate(k=>LissomePro.configure({publicKey:k}),publicKey)
 await page.evaluate(()=>switchScene(makeScene('Credit cycle',[elementLayer(35),elementLayer(12)])))
 const composer=async()=>{const out={};await page.click('#export');for(const f of ['html','embed','module','json']){await page.selectOption('#format',f);out[f]=await page.inputValue('#source');out[f+'Help']=await page.textContent('#help')}await close();return out}
 const free=await composer()
 assert.equal(credited(free.html),1);assert.equal(credited(free.embed),1);assert(free.module.startsWith('// Made with Lissome'));assert(!/Made with/.test(free.json))
 assert.match(free.htmlHelp,/Free plan/);assert(!/Free plan/.test(free.jsonHelp))
 await page.evaluate(k=>LissomePro.activateLicence(k),key)
 const pro=await composer()
 for(const f of ['html','embed','module'])assert(!/Made with/.test(pro[f]),f);assert.equal(pro.json,free.json,'the saved scene does not depend on the plan')
 assert.equal(free.html.replace(/\n<!-- Made with[\s\S]*?<\/(span|a)>\n/,''),pro.html,'Pro output is the free output minus the credit')
 // Re-import the JSON exported on the free plan.
 await page.evaluate(()=>switchScene(makeScene('Elsewhere',[])))
 const file=require('node:path').join(require('node:os').tmpdir(),'pro-cycle-'+process.pid+'.forma.json');fs.writeFileSync(file,free.json)
 try{await page.setInputFiles('#file',file);await page.waitForFunction(()=>P.name==='Credit cycle')
  assert.equal(await page.evaluate(()=>P.layers.length),2)}finally{fs.rmSync(file,{force:true})}
 assert.deepEqual(await page.evaluate(()=>JSON.parse(portable(P,'json')).scene.layers.length),2)

 // ---------- Builder: the page file is an HTML export.
 await page.evaluate(()=>LissomePro.clearLicence())
 await page.goto(url+'/builder.html');await page.waitForFunction(()=>typeof LissomePro!=='undefined'&&document.getElementById('htmlB'))
 await page.evaluate(k=>LissomePro.configure({publicKey:k}),publicKey)
 const built=async()=>{const [d]=await Promise.all([page.waitForEvent('download',{timeout:20000}),page.click('#htmlB')]);return fs.readFileSync(await d.path(),'utf8')}
 const freePage=await built();assert.equal(credited(freePage),1);assert(freePage.lastIndexOf('data-lissome-credit')<freePage.lastIndexOf('</body>'))
 await page.evaluate(k=>LissomePro.activateLicence(k),key);assert(!/Made with/.test(await built()))
 // The JSON from the builder is unaffected.
 const [jd]=await Promise.all([page.waitForEvent('download'),page.click('#jsonB')]);assert(!/Made with/.test(fs.readFileSync(await jd.path(),'utf8')))

 // ---------- The credit itself: keyboard reachable as a link, readable on light and dark pages, no layout shift, hidden in print.
 await page.goto(url+'/library.html');await page.waitForFunction(()=>typeof LissomePro!=='undefined')
 const sample=await page.evaluate(()=>creditSource('<!doctype html><body><main style="height:2000px"><h1>Page</h1></main></body>','html',{name:'Lissome',site:'https://example.com/',creditFormats:['html']}))
 for(const [mode,bg] of [['light','#ffffff'],['dark','#050507']]){
  const p=await ctx.newPage();await p.emulateMedia({colorScheme:mode,reducedMotion:'reduce'});await p.setContent(sample.replace('<body>','<body style="margin:0;background:'+bg+'">'))
  const before=await p.evaluate(()=>document.querySelector('h1').getBoundingClientRect().top)
  await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement&&document.activeElement.hasAttribute('data-lissome-credit')),true,mode+': reachable by keyboard')
  const ring=await p.evaluate(()=>{const c=getComputedStyle(document.activeElement);return {style:c.outlineStyle,width:parseFloat(c.outlineWidth)}});assert.deepEqual([ring.style,ring.width>=2],['solid',true],mode+': visible focus')
  const fg=await p.evaluate(()=>{const e=document.querySelector('[data-lissome-credit]'),c=getComputedStyle(e);return {fg:c.color,bg:c.backgroundColor,pos:c.position,move:c.transitionDuration+c.animationName}})
  const lum=c=>{const [r,g,b]=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
  const bgRgb=bg==='#ffffff'?[255,255,255]:[5,5,7],a=Number(fg.bg.match(/[\d.]+/g)[3]),m=fg.bg.match(/[\d.]+/g).slice(0,3).map(Number)
  const mix='rgb('+m.map((v,i)=>v*a+bgRgb[i]*(1-a)).join(',')+')',L1=lum(fg.fg),L2=lum(mix),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05)
  assert(ratio>=4.5,mode+': contrast '+ratio.toFixed(2));assert.equal(fg.pos,'fixed');assert.equal(fg.move,'0snone',mode+': nothing animates')
  assert.equal(await p.evaluate(()=>document.querySelector('h1').getBoundingClientRect().top),before,mode+': no layout shift')
  await p.emulateMedia({media:'print'});assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('[data-lissome-credit]')).display),'none',mode+': hidden in print')
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Pro (browser): licence panel, badges, brand-kit download, preview, enforced and Pro exports in Library, Composer and Builder; reload, removal and expiry; JSON unaffected and re-imported; credit is keyboard reachable, readable on light and dark, static and hidden in print.')
})
