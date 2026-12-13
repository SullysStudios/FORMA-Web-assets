const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url,api})=>{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:850}})
  for(const id of [0,6,17]){
   await page.goto(url+'/export?id='+id)
   const toggle=page.getByRole('button',{name:/^(Pause|Play) animation$/})
   assert.equal(await toggle.innerText(),'Pause animation')
   const rect=await toggle.boundingBox()
   assert(rect.height>=44&&rect.x>=0&&rect.x+rect.width<=width&&rect.y+rect.height<=851)
   await toggle.focus();await page.keyboard.press('Space')
   assert(await page.locator('canvas').evaluate(c=>c.forma.state().paused))
   await page.keyboard.press('Enter')
   assert.equal(await toggle.innerText(),'Pause animation')
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.getByText('Play animation',{exact:true}).waitFor()
   await page.reload()
   assert.equal(await toggle.innerText(),'Play animation')
   await page.locator('canvas').evaluate(c=>c.forma.destroy())
   assert.equal(await toggle.count(),0)
   await page.emulateMedia({reducedMotion:'no-preference'})
  }
  await page.close()
 }
 for(let id=0;id<api.presets.length;id++){
  const o=api.setup(id)
  for(const s of [api.output(o,'embed'),api.output(o,'html'),api.reactCode(o,true)])assert(s.includes('Pause animation'))
 }
 console.log('Export playback labels, keyboard, viewport, motion preference and cleanup passed')
})
