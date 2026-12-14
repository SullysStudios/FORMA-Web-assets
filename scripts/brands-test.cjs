const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
require('./browser.cjs').run(async({browser,url,root})=>{
 const names=fs.readdirSync(path.join(root,'brands')).filter(f=>f.endsWith('.html'))
 const out=path.resolve('reports/brands')
 fs.mkdirSync(out,{recursive:true})
 for(const width of [390,1440]){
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
   await page.locator('dt button').first().press('Enter')
   assert((await page.locator('.end a').getAttribute('href')).includes('body='))
   await page.locator('summary').first().press('Enter')
   assert(await page.locator('details').first().evaluate(d=>d.open))
   await page.getByRole('button',{name:'Next',exact:true}).press('Enter')
   assert.equal(await page.locator('article:visible').count(),1)
   if(width===390){
    const download=index.waitForEvent('download')
    await index.locator('[data-site="'+file.slice(0,-5)+'"]').click()
    const target=path.join(out,file)
    await (await download).saveAs(target)
    await page.goto(pathToFileURL(target).href)
    await playback.waitFor()
    assert.equal(await playback.innerText(),'Play animation')
    fs.unlinkSync(target)
   }
   assert.deepEqual(errors,[],file)
   console.log(width,file)
  }
  await ctx.close()
 }
})
