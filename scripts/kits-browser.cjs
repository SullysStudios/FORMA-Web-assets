// Browser checks for the page kits: scaffold every kit with the CLI, serve it, then scan each page.
// Per page, at 1440 and 390 px and with motion on and reduced: zero axe violations, no console or page errors,
// no horizontal overflow, and no running animations under reduced motion. Also drives forms, tabs and keyboard.
//   node scripts/kits-browser.cjs [--shots dir]
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os')
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const shotsDir=process.argv.includes('--shots')?path.resolve(process.argv[process.argv.indexOf('--shots')+1]):null
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'forma-kits-'))
const slugs=['404','coming-soon','maintenance','link-in-bio','event','menu','case-study','waitlist']
execFileSync('node',[path.join(root,'bin/forma.mjs'),'init','--pages','home,'+slugs.join(','),'--site','Halden Studio','--dir',dir],{stdio:'pipe'})
const types={html:'text/html',js:'text/javascript',css:'text/css'}
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://x').pathname,p=path.join(dir,name==='/'?'index.html':name)
 if(!p.startsWith(dir)||!fs.existsSync(p))return res.writeHead(404).end()
 res.setHeader('Content-Type',types[p.split('.').pop()]||'text/plain');res.end(fs.readFileSync(p))
})
;(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port
 const {chromium}=require('playwright'),axeSrc=require.resolve('axe-core/axe.min.js')
 const browser=await chromium.launch({executablePath:process.env.FORMA_CHROME||undefined,args:['--disable-gpu','--font-render-hinting=none']})
 const rules=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'],failures=[]
 let scans=0
 try{
  for(const width of [1440,390])for(const reduced of [false,true]){
   for(const slug of slugs){
    const ctx=await browser.newContext({viewport:{width,height:880},reducedMotion:reduced?'reduce':'no-preference'})
    const page=await ctx.newPage(),errors=[]
    page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())})
    page.on('pageerror',e=>errors.push(String(e)))
    await page.goto(url+'/'+slug+'.html');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(reduced?200:1600)
    const tag=slug+' @'+width+(reduced?' reduced':'')
    if(shotsDir&&!reduced){fs.mkdirSync(shotsDir,{recursive:true});await page.screenshot({path:path.join(shotsDir,slug+'-'+width+'.png'),fullPage:true})}
    await page.addScriptTag({path:axeSrc})
    const r=await page.evaluate(async t=>{const {violations}=await axe.run(document,{runOnly:{type:'tag',values:t}});return violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).slice(0,3).join(' | '))},rules)
    scans++
    if(r.length)failures.push(tag+' axe '+r.join(' ; '))
    if(errors.length)failures.push(tag+' console '+errors.join(' ; '))
    const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(over>0)failures.push(tag+' overflows by '+over+'px')
    if(reduced){
     const moving=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getTiming().iterations===Infinity).map(a=>a.animationName||a.constructor.name))
     if(moving.length)failures.push(tag+' infinite animations under reduced motion: '+moving.join(','))
    }
    await ctx.close()
   }
  }
  // Behaviour: forms, tabs, copy, motion switch, keyboard.
  const ctx=await browser.newContext({viewport:{width:1440,height:880}}),page=await ctx.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  for(const slug of ['coming-soon','waitlist','event']){
   await page.goto(url+'/'+slug+'.html')
   const form=page.locator('form[data-kit-form]'),btn=form.locator('button[type=submit]')
   await btn.click()
   await form.locator('.fx-field[data-state=invalid]').first().waitFor({timeout:3000}).catch(()=>{throw Error(slug+': empty submit does not mark the field invalid')})
   assert((await form.locator('.fx-field-msg').first().textContent()).length>0,slug+': message shown')
   for(const [i,f] of (await form.locator('input').all()).entries())await f.fill(i?'a@b.co':slug==='event'?'Ada Lovelace':'ada@example.com')
   if(slug==='event'){await form.locator('input[type=email]').fill('ada@example.com')}
   await btn.click()
   await page.locator('[data-kit-result]:visible, #wl-done:visible').first().waitFor({timeout:4000})
   assert(/Preview only/.test(await page.locator('body').innerText())||slug==='waitlist','preview notice')
  }
  await page.goto(url+'/waitlist.html');assert(await page.locator('#wl-done').isHidden())
  for(const slug of ['event','menu']){
   await page.goto(url+'/'+slug+'.html')
   const tabs=page.getByRole('tab');await tabs.first().focus();await page.keyboard.press('ArrowRight')
   assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true',slug+': arrow key moves tab')
   assert(await page.getByRole('tabpanel').filter({visible:true}).count()===1,slug+': one visible panel')
  }
  await page.goto(url+'/link-in-bio.html')
  assert(await page.locator('a.lb-link').count()>=5)
  await page.goto(url+'/404.html');await page.getByRole('switch',{name:/reduce motion/i}).click()
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.motion),'reduce','motion switch sets data-motion')
  const infinite=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().iterations===Infinity).length)
  assert.equal(infinite,0,'404: site switch stops the orbit')
  for(const slug of slugs){await page.goto(url+'/'+slug+'.html');for(let i=0;i<3;i++)await page.keyboard.press('Tab');assert(await page.evaluate(()=>document.activeElement&&document.activeElement!==document.body),slug+': keyboard reaches controls')}
  assert.deepEqual(errors,[],'page errors in behaviour pass')
  await ctx.close()
 }finally{await browser.close();server.close();fs.rmSync(dir,{recursive:true,force:true})}
 if(failures.length){console.log(failures.join('\n'));process.exitCode=1}
 else console.log('Page kits: '+scans+' axe scans (8 kits, 1440 and 390 px, motion on and reduced) with 0 violations, no console errors, no overflow; forms, tabs, keyboard and motion switch passed.')
})().catch(e=>{console.error(e);process.exit(1)})
