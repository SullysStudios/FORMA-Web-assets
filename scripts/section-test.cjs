const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url,api})=>{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'/library.html')
  await page.evaluate(()=>{
   for(const [i,name] of groups.entries()){
    const id=presets.findIndex((p,j)=>category(j)===i&&!retired.has(j))
    if(id<0)continue
    choose(id,false);$('sectionTab').click()
    const fields=[...$('sectionPanel').querySelectorAll('input')]
    if(!fields.length)throw Error(name)
    for(const el of fields){
    if(!el?.labels.length||$('sectionTab').textContent!==name)throw Error(name)
    const k=el.id.slice(8),initial=el.valueAsNumber
    const def=typeof sectionControls==='undefined'?null:sectionControls[name]?.find(c=>c.key===k)
    if(initial!==(state[k]??def?.value))throw Error(name+' initial '+k)
    el.value=initial==el.max?el.min:el.max
    el.dispatchEvent(new Event('input'))
    if(state[k]!==el.valueAsNumber)throw Error(k)
    $('sectionPanel').querySelector('button').click()
    if(el.valueAsNumber!==initial)throw Error(name+' reset '+k)
    }
   }
  })
  const first=page.locator('#sectionPanel input').first()
  await first.press('Home',{timeout:3000})
  await first.press('ArrowRight')
  assert(await first.evaluate(e=>e.valueAsNumber>+e.min))
  assert.deepEqual(errors,[])
  await page.close()
 }
 const posterPage=await browser.newPage({reducedMotion:'reduce'})
 await posterPage.goto(url+'/library.html')
 await posterPage.evaluate(()=>{choose(0,false);$('sectionTab').click()})
 await posterPage.locator('#section-opacity').fill('0.35')
 await posterPage.locator('#export').click()
 const mix=await posterPage.locator('#mixAddress').inputValue()
 const reopened=await browser.newPage({reducedMotion:'reduce'})
 await reopened.goto(mix)
 await reopened.waitForFunction(()=>current().opacity===.35)
 await reopened.close()
 const download=posterPage.waitForEvent('download')
 await posterPage.getByRole('button',{name:'Download PNG poster'}).click()
 const {PNG}=require('pngjs')
 const poster=PNG.sync.read(require('node:fs').readFileSync(await (await download).path()))
 let peakAlpha=0
 for(let i=3;i<poster.data.length;i+=4)peakAlpha=Math.max(peakAlpha,poster.data[i])
 assert(peakAlpha>0&&peakAlpha<=90,'The PNG contains a 35% opacity effect')
 const recordingOpacity=await posterPage.evaluate(()=>{
  const original=CanvasRenderingContext2D.prototype.drawImage
  let opacity
  CanvasRenderingContext2D.prototype.drawImage=function(...args){
   if(this.canvas.id==='videoCanvas')opacity=this.globalAlpha
   return original.apply(this,args)
  }
  try{document.getElementById('videoOpen').click()}finally{CanvasRenderingContext2D.prototype.drawImage=original}
  return opacity
 })
 assert.equal(recordingOpacity,.35,'Video and GIF frames are composited at the chosen opacity')
 await posterPage.close()

 const exportPage=await browser.newPage()
 await exportPage.setContent(api.output({...api.setup(0),paused:true,opacity:.35},'html'))
 const canvas=exportPage.locator('canvas')
 await exportPage.waitForFunction(()=>document.querySelector('canvas').style.opacity==='0.35')
 await exportPage.waitForFunction(()=>getComputedStyle(document.querySelector('canvas')).opacity==='0.35')
 const translucent=await canvas.screenshot()
 await canvas.evaluate(el=>el.forma.set({opacity:1}))
 await exportPage.waitForFunction(()=>getComputedStyle(document.querySelector('canvas')).opacity==='1')
 assert(!translucent.equals(await canvas.screenshot()),'Opacity changes the rendered 3D effect')
 await exportPage.close()

 const composer=await browser.newPage({reducedMotion:'reduce'})
 await composer.addInitScript(cfg=>sessionStorage.setItem('forma-transfer',JSON.stringify(cfg)),api.setup(0))
 await composer.goto(url+'/composer.html')
 const opacity=composer.locator('input[type="range"][data-k="cfg.opacity"]')
 assert.equal(await opacity.inputValue(),'1')
 await opacity.fill('0.35')
 await composer.waitForFunction(()=>[...document.getElementById('host').shadowRoot.querySelectorAll('[data-layer] canvas')].some(el=>el.style.opacity==='0.35'))
 await composer.close()

})
