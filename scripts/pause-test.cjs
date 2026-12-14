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
 // Module exports: the pause button can be placed, styled with --forma-pause-* variables, or supplied by the caller.
 {
  let page=await browser.newPage({viewport:{width:900,height:600}})
  const code=api.output(api.setup(6),'module').replace('export const preset','const preset').replace('export function mount','function mount')
  const mounted=extra=>'<style>:root{--forma-pause-bg:#c8a46b;--forma-pause-ink:#111;--forma-pause-radius:4px;--forma-pause-right:40px;--forma-pause-bottom:30px}</style><div id=h style="width:600px;height:400px;position:relative"><canvas id=c></canvas></div><div id=slot></div><script>'+code+'\nwindow.e=mount(document.getElementById("c"),{'+extra+'})</script>'
  await page.setContent(mounted(''))
  const b=page.getByRole('button',{name:'Pause animation'})
  assert.equal(await b.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(200, 164, 107)')
  assert.equal(await b.evaluate(n=>getComputedStyle(n).borderRadius),'4px')
  assert.equal(await b.evaluate(n=>getComputedStyle(n).right),'40px')
  const fresh=async extra=>{await page.close();page=await browser.newPage({viewport:{width:900,height:600}});await page.setContent(mounted(extra))}
  await fresh('controls:"#slot"')
  assert.equal(await page.locator('#slot > button.forma-playback').count(),1,'controls selector places the button')
  await fresh('controls:false')
  assert.equal(await page.locator('button').count(),0,'controls:false adds no button')
  await page.evaluate(()=>e.set({paused:true}));assert(await page.locator('canvas').evaluate(c=>c.forma.state().paused))
  // poster: tint gradient behind the canvas, canvas fades in after the first frame, poster:false skips it, destroy restores.
  await fresh('')
  assert.match(await page.locator('#h').evaluate(n=>n.style.background),/radial-gradient/,'poster gradient painted')
  await page.waitForFunction(()=>document.querySelector('canvas').style.opacity==='1')
  await page.evaluate(()=>document.querySelector('canvas').forma.destroy())
  assert.equal(await page.locator('#h').evaluate(n=>n.style.background),'','destroy restores the host background')
  await fresh('posterImage:"data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"')
  assert.equal(await page.locator('#h img[aria-hidden]').count(),1,'poster image placed behind the canvas')
  await page.waitForFunction(()=>!document.querySelector('#h img'),null,{timeout:4000})
  await page.evaluate(()=>document.querySelector('canvas').forma.destroy())
  assert.equal(await page.locator('#h img').count(),0,'destroy removes the poster image')
  const gif='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
  await fresh('posterImage:"'+gif+'",posterSet:"'+gif+' 600w, '+gif+' 1440w"')
  assert.equal(await page.locator('#h img').getAttribute('sizes'),'100vw');assert.match(await page.locator('#h img').getAttribute('srcset'),/1440w/)
  // a hero whose canvas is layered with a negative z-index: the poster must sit one layer below it, not on top
  await page.close();page=await browser.newPage({viewport:{width:900,height:600}})
  await page.setContent(mounted('posterImage:"'+gif+'"').replace('<canvas id=c>','<canvas id=c style="position:absolute;inset:0;z-index:-1">'))
  assert.equal(await page.locator('#h img').evaluate(i=>i.style.zIndex),'-2','poster layered under a z-index:-1 canvas')
  await fresh('tint:"#c8a46b",posterImage:"'+gif+'",posterTint:"#37d3c4"')
  assert.equal(await page.locator('#h img').count(),0,'a retinted hero skips the default-coloured still')
  assert.match(await page.locator('#h').evaluate(n=>n.style.background),/radial-gradient/,'and keeps the tinted gradient')
  await fresh('tint:"#37D3C4",posterImage:"'+gif+'",posterTint:"#37d3c4"')
  assert.equal(await page.locator('#h img').count(),1,'same tint (any case) keeps the still')
  await fresh('posterImage:"missing.webp"')
  await page.waitForFunction(()=>!document.querySelector('#h img'))
  await fresh('poster:false')
  assert.equal(await page.locator('canvas').evaluate(c=>c.style.opacity),'','poster:false leaves the canvas alone')
  await fresh('poster:"#123456"')
  assert.match(await page.locator('#h').evaluate(n=>n.style.background),/rgb\(18, 52, 86\)/,'custom poster')
  await page.close()
 }
 for(let id=0;id<api.presets.length;id++){
  const o=api.setup(id)
  for(const s of [api.output(o,'embed'),api.output(o,'html'),api.reactCode(o,true)])assert(s.includes('Pause animation'))
 }
 console.log('Export playback labels, keyboard, viewport, motion preference and cleanup passed')
})
