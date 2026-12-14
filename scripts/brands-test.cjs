const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
async function exercise(page,file,width){
 const $=s=>page.locator(s)
 const draft=async()=>new URL(await $('.end a').getAttribute('href')).searchParams.get('body')
 const choose=async i=>{await $('dt button').nth(i).press('Enter');assert.equal(await $('dt button[aria-pressed=true]').count(),1)}
 const pick=(id,index)=>$('#'+id).selectOption({index})
 if(width<=390)assert(await page.evaluate(()=>[...document.querySelectorAll('.spread')].every(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length===1)),file+' narrow layout')
 await choose(1)
 switch(file){
  case 'cinderfig.html':
   await pick('night',1);await pick('party',3);await pick('sitting',1)
   assert.match(await draft(),/Ember squash.*Friday at 20:30.*Party of 4/)
   break
  case 'repflint.html':
   await pick('level',2)
   assert.equal(await $('[data-level]:visible').count(),2)
   assert.match(await draft(),/Tue 18:00/)
   await $('[data-level]:visible input').last().press('Space')
   assert.match(await draft(),/Sat 10:30/)
   await pick('level',1)
   assert.match(await draft(),/Mon 07:30/)
   break
  case 'relayfern.html':
   for(const input of await $('#handover input').all())await input.press('Space')
   assert.match(await $('#openCount').textContent(),/ready/)
   await $('#handover input').first().press('Space')
   assert.equal(await $('#openCount').textContent(),'1 outstanding')
   break
  case 'oddpleat.html':
   for(const button of await $('[data-case]').all()){
    await button.press('Enter')
    assert(await $('dialog').isVisible())
    assert.equal(await $('dialog h3').textContent(),await button.evaluate(el=>el.lastChild.textContent))
    // Focus may return before the queued close event. Observe that event before pressing Escape.
    await $('dialog').evaluate(el=>{
     delete el.dataset.closed
     el.addEventListener('close',()=>{el.dataset.closed='yes'},{once:true})
    })
    await page.keyboard.press('Escape')
    await $('dialog[data-closed="yes"]').waitFor({state:'attached'})
    assert(await button.evaluate(el=>document.activeElement===el))
   }
   break
  case 'littleorbitry.html':
   await pick('phase',1)
   assert.match(await draft(),/Sat 9.*Full moon/)
   assert.match(await $('#activity').textContent(),/dark patches/)
   assert.match(await $('#calendar > p').textContent(),/eight.*indoor/)
   break
  case 'reedmews.html':
   await pick('visit',1)
   for(const [i,area] of [39,54,72].entries()){
    await choose(i)
    assert((await draft()).includes(area+' m²'))
    assert((await draft()).includes(['£875','£1,100','£1,450'][i]))
    assert.match(await draft(),/Weekend viewing/)
    assert.equal(await $('.plans figure:visible rect').count(),i===2?4:3)
   }
   break
  case 'velvetchalk.html':
   await pick('slot',2);await $('#quiet').press('Space')
   assert.match(await draft(),/75 minutes.*Evening.*Quiet appointment/)
   await choose(0)
   assert.match(await draft(),/20 minutes.*Quiet appointment/)
   break
  case 'phasequay.html':
   await pick('qty',1);await choose(2)
   assert.match(await draft(),/8 attending.*£128 total.*22:30/)
   await choose(0)
   assert.match(await draft(),/2 attending.*£24 total.*20:00/)
   break
  default:throw Error('No journey test for '+file)
 }
 assert.equal(await $('.end a').getAttribute('href'),await $('.receipt a').getAttribute('href'))
 assert.equal(await draft(),await $('#receipt').innerText())
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file+' after selection')
}

require('./browser.cjs').run(async({browser,url,root})=>{
 const names=fs.readdirSync(path.join(root,'brands')).filter(f=>f.endsWith('.html'))
 const out=path.resolve('reports/brands')
 fs.mkdirSync(out,{recursive:true})
 for(const width of [320,390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:844},reducedMotion:width===390?'reduce':'no-preference'})
  const index=await ctx.newPage(),page=await ctx.newPage(),errors=[]
  for(const p of [index,page]){
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(8000)
  }
  await index.goto(url+'/brands.html')
  assert.equal(await index.locator('iframe').count(),names.length)
  for(const file of names){
   await page.goto(url+'/brands/'+file)
   const playback=page.locator('forma-motion button[data-forma-playback]')
   await playback.waitFor()
   if(width===390)assert.equal(await playback.innerText(),'Play animation')
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file)
   await page.screenshot({path:path.join(out,width+'-'+file+'.png')})
   await exercise(page,file,width)
   assert((await page.locator('.end a').getAttribute('href')).includes('body='))
   await page.locator('summary').first().press('Enter')
   assert(await page.locator('details').first().evaluate(d=>d.open))
   await page.getByRole('button',{name:'Next',exact:true}).press('Enter')
   assert.equal(await page.locator('article:visible').count(),1)
   if(width===390){
    const slug=file.slice(0,-5)
    const link=index.locator('a[target="frame-'+slug+'"]').last()
    const targetHash=(await link.getAttribute('href')).split('#')[1]
    await link.click()
    const frame=index.frameLocator('iframe[name="frame-'+slug+'"]')
    await frame.locator('#'+targetHash).waitFor()
    await frame.locator('body').evaluate((el,id)=>{
     if(el.ownerDocument.location.hash!=='#'+id)throw Error('Preview missed '+id)
    },targetHash)
    const download=index.waitForEvent('download')
    await index.locator('[data-site="'+file.slice(0,-5)+'"]').click()
    const target=path.join(out,file)
    await (await download).saveAs(target)
    await page.goto(pathToFileURL(target).href)
    assert(await page.evaluate(async()=>{await document.fonts.ready;return [...document.fonts].some(f=>f.family==='Inter'&&f.status==='loaded')}),'Offline Inter missing')
    await playback.waitFor()
    assert.equal(await playback.innerText(),'Play animation')
    await exercise(page,file,width)
    fs.unlinkSync(target)
   }
   assert.deepEqual(errors,[],file)
   console.log(width,file)
  }
  await ctx.close()
 }
})
