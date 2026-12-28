// Browser checks for the page kits: scaffold every kit with the CLI, serve it, then scan each page.
// Per page, at 1440 and 390 px and with motion on and reduced: zero axe violations, no console or page errors,
// no horizontal overflow, and no running animations under reduced motion. Brand kits (light accent, gold, dark) are scanned
// too, because contrast depends on the colours a site owner picks. Also drives forms (preview and live), tabs and keyboard.
//   node scripts/kits-browser.cjs [--shots dir]
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os')
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const shotsDir=process.argv.includes('--shots')?path.resolve(process.argv[process.argv.indexOf('--shots')+1]):null
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lissome-kits-'))
const slugs=['404','coming-soon','maintenance','link-in-bio','event','menu','case-study','waitlist']
const variants={default:null,light:{accent:'#ffd166'},gold:{accent:'#c8a46b',ink:'#2b2118',paper:'#faf6ee'},dark:{ink:'#f5f5f5',paper:'#111111',accent:'#7c5cff'},hero:null}
for(const [v,brand] of Object.entries(variants)){
 const args=[path.join(root,'bin/lissome.mjs'),'init','--pages','home,'+slugs.join(','),'--site','Halden Studio','--dir',path.join(dir,v),'--base','/'+v+'/']
 if(v==='hero')args.push('--hero','liquid-knot')
 if(brand){const f=path.join(dir,v+'.brand.json');fs.writeFileSync(f,JSON.stringify(brand));args.push('--brand',f)}
 execFileSync('node',args,{stdio:'pipe'})
}
const types={html:'text/html',js:'text/javascript',css:'text/css'}
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://x').pathname,p=path.join(dir,name)
 if(!p.startsWith(dir)||!fs.existsSync(p)||fs.statSync(p).isDirectory())return res.writeHead(404).end()
 res.setHeader('Content-Type',types[p.split('.').pop()]||'text/plain');res.end(fs.readFileSync(p))
})
;(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port
 const {chromium}=require('playwright'),axeSrc=require.resolve('axe-core/axe.min.js')
 const browser=await chromium.launch({executablePath:process.env.LISSOME_CHROME||undefined,args:['--disable-gpu','--font-render-hinting=none']})
 const rules=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'],failures=[]
 let scans=0
 try{
  for(const [variant,width,reduced] of process.argv.includes('--behaviour')?[]:[['default',1440,false],['default',1440,true],['default',768,false],['default',390,false],['default',390,true],...['light','gold','dark'].flatMap(v=>[[v,1440,false],[v,390,false]]),['hero',1440,false],['hero',1440,true],['hero',390,false],['hero',390,true]]){
   for(const slug of slugs){
    const ctx=await browser.newContext({viewport:{width,height:880},reducedMotion:reduced?'reduce':'no-preference'})
    const page=await ctx.newPage(),errors=[]
    page.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver Message|Automatic fallback to software WebGL has been deprecated/.test(m.text()))errors.push(m.text())})
    page.on('pageerror',e=>errors.push(String(e)))
    await page.goto(url+'/'+variant+'/'+slug+'.html');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(reduced?200:1600)
    const tag=slug+' ['+variant+'] @'+width+(reduced?' reduced':'')
    if(shotsDir&&!reduced&&(variant==='default'||width===1440)){fs.mkdirSync(shotsDir,{recursive:true});await page.screenshot({path:path.join(shotsDir,(variant==='default'?'':variant+'-')+slug+'-'+width+'.png'),fullPage:true})}
    await page.addScriptTag({path:axeSrc})
    const r=await page.evaluate(async t=>{const {violations}=await axe.run(document,{runOnly:{type:'tag',values:t}});return violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).slice(0,3).join(' | '))},rules)
    scans++
    if(r.length)failures.push(tag+' axe '+r.join(' ; '))
    if(errors.length)failures.push(tag+' console '+errors.join(' ; '))
    const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(over>0)failures.push(tag+' overflows by '+over+'px')
    if(variant==='hero'&&['coming-soon','event','case-study'].includes(slug)){
     const c=await page.evaluate(()=>[...document.querySelectorAll('canvas')].map(c=>({label:c.getAttribute('aria-label'),forma:!!c.forma,paused:c.forma?c.forma.state().paused:null,stage:!!c.closest('.k-stage')})))
     if(c.length!==1||!c[0].stage||!c[0].label||!c[0].forma)failures.push(tag+' hero canvas missing or not mounted: '+JSON.stringify(c))
     else if(reduced&&!c[0].paused)failures.push(tag+' hero is playing under reduced motion')
     if(!await page.getByRole('button',{name:/pause|play/i}).first().isVisible())failures.push(tag+' hero has no visible pause control')
    }
    if(reduced){
     const moving=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations===Infinity).map(a=>a.animationName||a.constructor.name))
     if(moving.length)failures.push(tag+' infinite animations under reduced motion: '+moving.join(','))
    }
    await ctx.close()
   }
  }
  // Behaviour: forms (preview and live), tabs, copy, motion switch, keyboard.
  const ctx=await browser.newContext({viewport:{width:1440,height:880}}),page=await ctx.newPage(),errors=[],B=url+'/default/'
  page.on('pageerror',e=>errors.push(String(e)))
  for(const slug of ['coming-soon','waitlist','event']){
   await page.goto(B+slug+'.html')
   const form=page.locator('form[data-kit-form]'),btn=form.locator('button[type=submit]')
   await btn.click()
   await form.locator('.fx-field[data-state=invalid]').first().waitFor({timeout:3000}).catch(()=>{throw Error(slug+': empty submit does not mark the field invalid')})
   assert((await form.locator('.fx-field-msg').first().textContent()).length>0,slug+': message shown')
   const fill=async()=>{for(const f of await form.locator('input').all())await f.fill((await f.getAttribute('type'))==='email'?'ada@example.com':'Ada Lovelace')}
   await fill();await btn.click()
   await page.locator('[data-kit-result]:visible, #wl-done:visible').first().waitFor({timeout:4000}).catch(async e=>{throw Error(slug+': no result after a valid submit. '+await page.evaluate(()=>JSON.stringify([...document.querySelectorAll('form input')].map(i=>[i.name,i.value,i.validity.valid]))+document.querySelector('form button').dataset.state+document.querySelector('[data-kit-result]').outerHTML)+' '+errors)})
   if(slug!=='waitlist')assert(/Preview only/.test(await page.locator('body').innerText()),slug+': preview notice')
   // Live mode: https endpoint success, server error, network failure, and a non-https typo.
   for(const [mode,expect] of [['ok',/You|Thank|list/],['500',/did not send/],['fail',/did not send/],['http',/not set up/]]){
    await page.goto(B+slug+'.html')
    await page.route('https://forms.test/**',r=>mode==='ok'?r.fulfill({status:200,body:'{}'}):mode==='500'?r.fulfill({status:500,body:'no'}):r.abort())
    await page.evaluate(m=>document.querySelector('form').dataset.endpoint=m==='http'?'http://forms.test/x':'https://forms.test/x',mode)
    await fill();await page.locator('form[data-kit-form] button[type=submit]').click()
    if(mode==='ok'&&slug==='waitlist'){await page.locator('#wl-done:visible').waitFor({timeout:4000});continue}
    const out=page.locator('[data-kit-result]');await out.waitFor({state:'visible',timeout:4000})
    const t=await out.textContent();assert(expect.test(t),slug+' '+mode+': '+t);assert(!/Preview only/.test(t),slug+' '+mode+': no preview notice when an endpoint is set')
    await page.unroute('https://forms.test/**')
   }
  }
  for(const slug of ['event','menu']){
   await page.goto(B+slug+'.html')
   const tabs=page.getByRole('tab');await tabs.first().focus();await page.keyboard.press('ArrowRight')
   assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true',slug+': arrow key moves tab')
   assert(await page.getByRole('tabpanel').filter({visible:true}).count()===1,slug+': one visible panel')
  }
  await page.goto(B+'link-in-bio.html')
  assert(await page.locator('a.lb-link').count()>=5)
  // The site switch stops every kit's own animation, not just the OS preference.
  for(const slug of slugs){
   await page.goto(B+slug+'.html');await page.getByRole('switch',{name:/reduce motion/i}).click()
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),'reduce',slug+': motion switch sets data-motion')
   const infinite=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().iterations===Infinity).length)
   assert.equal(infinite,0,slug+': the site switch stops infinite animation')
   await page.evaluate(()=>localStorage.clear())
  }
  // Keyboard: Tab moves through several different controls and each shows a visible focus indicator.
  for(const slug of slugs){
   await page.goto(B+slug+'.html');const seen=new Set()
   for(let i=0;i<6;i++){await page.keyboard.press('Tab');const info=await page.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const c=getComputedStyle(e);return {id:e.outerHTML.slice(0,80),ring:(c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0)||c.boxShadow!=='none'}});if(info){seen.add(info.id);assert(info.ring,slug+': focus indicator on '+info.id)}}
   assert(seen.size>=2,slug+': Tab reaches several controls')
  }
  // Changing page cross-fades. Reduced motion skips the transition, and the site switch stops its animation.
  for(const [motion,stored,want] of [['no-preference',null,'animated'],['reduce',null,'none'],['no-preference','reduce','still']]){
   const c=await browser.newContext({viewport:{width:1440,height:880},reducedMotion:motion}),p=await c.newPage()
   await p.addInitScript(()=>addEventListener('pagereveal',e=>{window.fxReveal=!e.viewTransition?'none':e.viewTransition.ready.then(()=>document.getAnimations().some(a=>String(a.effect.pseudoElement).startsWith('::view-transition'))?'animated':'still',()=>'skipped')}))
   await p.goto(B+'menu.html')
   if(stored)await p.evaluate(v=>localStorage.setItem('fx-motion',v),stored)
   await p.locator('a[href="index.html"]').first().click();await p.waitForURL(/index\.html$/);await p.waitForFunction(()=>window.fxReveal!==undefined)
   assert.equal(await p.evaluate(()=>window.fxReveal),want,'page change with motion '+motion+', switch '+stored)
   await c.close()
  }
  assert.deepEqual(errors,[],'page errors in behaviour pass')
  await ctx.close()
 }finally{await browser.close();server.close();fs.rmSync(dir,{recursive:true,force:true})}
 if(failures.length){console.log(failures.join('\n'));process.exitCode=1}
 else console.log('Page kits: '+scans+' axe scans (8 kits, 4 brand variants, 390 to 1440 px, motion on and reduced) with 0 violations, no console errors, no overflow; brand kits, forms (preview and live), tabs, keyboard and motion switch passed.')
})().catch(e=>{console.error(e);process.exit(1)})
