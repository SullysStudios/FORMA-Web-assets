// Run with the Playwright, axe-core and pngjs versions from browser CI.
const {run}=require('./browser.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {PNG}=require('pngjs')

run(async({browser,url})=>{
 const errors=[]
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}})
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('console',m=>{if(m.type()==='error')errors.push([m.text(),m.location().url])})
  await page.goto(url+'/library.html')
  await page.locator('.motionLink').click()
  await page.waitForURL('**/motion-icons.html')
  assert.equal(await page.locator('.tile').count(),200)
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.fill('#search','backup')
  assert.equal(await page.locator('.tile').count(),2)
  await page.locator('.tile').last().press('Enter')
  assert.equal(await page.textContent('#title'),'Recovery codes')
  if(width===1440){
    assert.equal(await page.evaluate(()=>document.activeElement.id),'title')
    await page.keyboard.press('Escape')
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Recovery codes')
  }
  // Real-size bench: four contexts on two surfaces, size control, contrast note.
  assert.equal(await page.locator('#stages .stage').count(),2)
  assert.equal(await page.locator('#stages .stage').first().locator('svg').count(),4)
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#stages svg')).width),'24px')
  await page.locator('.sizes button[data-size="16"]').click()
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#stages svg')).width),'16px')
  assert.equal(await page.getAttribute('.sizes button[data-size="16"]','aria-pressed'),'true')
  assert.match(await page.textContent('#contrast'),/ink 1\.1:1 on light|3:1/)
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.click('#star')
  await page.locator('#duration').press('ArrowRight')
  await page.selectOption('#trigger','hover')
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#download')])
  const source=fs.readFileSync(await download.path(),'utf8')
  assert.match(source,/:focus-visible/)
  assert.match(source,/950ms/)
  assert.equal(download.suggestedFilename(),'recovery-codes.svg')
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  assert.deepEqual(await page.evaluate(async()=>(await axe.run()).violations.map(v=>v.id)),[])
  if(width===390)await page.keyboard.press('Escape')
  await page.click('#clear')
  await page.click('#saved')
  assert.equal(await page.locator('.tile').count(),1)
  // Branded shortlist ZIP: kit colours applied, light and dark pairs, manifest and contrast warning.
  if(width===390)await page.locator('.tile').first().press('Enter')
  assert(await page.isEnabled('#ship'))
  await page.setInputFiles('#kit',{name:'kit.json',mimeType:'application/json',buffer:Buffer.from('{"ink":"#fafafa","accent":"#c3acff"}')})
  await page.waitForFunction(()=>document.getElementById('shipStatus').textContent)
  assert.match(await page.textContent('#shipStatus'),/Applied ink and accent from kit\.json/)
  const [bundle]=await Promise.all([page.waitForEvent('download'),page.click('#ship')])
  assert.equal(bundle.suggestedFilename(),'lissome-icon-shortlist.zip')
  const zipPath=await bundle.path()
  const listing=require('node:child_process').execFileSync('unzip',['-Z1',zipPath],{encoding:'utf8'}).trim().split('\n').sort()
  assert.deepEqual(listing,['manifest.json','recovery-codes-dark.svg','recovery-codes-light.svg'])
  require('node:child_process').execFileSync('unzip',['-tq',zipPath])
  const manifest=JSON.parse(require('node:child_process').execFileSync('unzip',['-p',zipPath,'manifest.json'],{encoding:'utf8'}))
  assert.equal(manifest.brandKit,'kit.json')
  assert.equal(manifest.icons[0].files.light.inkAdjusted,true)
  assert.equal(manifest.icons[0].files.dark.inkAdjusted,false)
  assert(manifest.warnings.some(w=>/recovery-codes light/.test(w)))
  assert.match(await page.textContent('#shipStatus'),/1 icons?, 2 SVGs/)
  await page.setInputFiles('#kit',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"ink":"red"}')})
  await page.waitForFunction(()=>/Could not/.test(document.getElementById('shipStatus').textContent))
  assert.match(await page.textContent('#shipStatus'),/Could not use that kit/)
  if(width===390)await page.keyboard.press('Escape')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(url+'/motion-icons.html?icon=recovery-codes&trigger=hover&duration=950')
  const [again]=await Promise.all([page.waitForEvent('download'),page.click('#download')])
  assert.equal(fs.readFileSync(await again.path(),'utf8'),source)
  assert(await page.isDisabled('#play'))
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0)
  if(width===390)await page.keyboard.press('Escape')
  // The pack is a GitHub release asset (docs/DOWNLOADS.md), so check the link, not a local download.
  const packHref=await page.getAttribute('.pack','href')
  assert(/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/download\/downloads\/Lissome-icons\.zip$/.test(packHref),packHref)
  assert.equal(await page.getAttribute('.pack','rel'),'noopener')
  if(width===390){await page.close();continue}

  // Freeze every animation at identical offsets, then compare individual tiles.
  await page.goto('about:blank')
  await page.addScriptTag({path:'dist/motion-icons.js'})
  await page.setViewportSize({width:600,height:1200})
  await page.evaluate(()=>{
    document.head.innerHTML='<style>svg{overflow:visible}</style>'
    document.body.style='margin:0;display:grid;grid-template-columns:repeat(10,60px);background:black'
    document.body.innerHTML=MotionIcons.items.map(i=>'<div style="padding:6px;display:flex">'+MotionIcons.svg(i,{weight:3.5})+'</div>').join('')
  })
  const shot=async t=>{
    await page.evaluate(t=>{
      for(const a of document.getAnimations()){a.pause();a.currentTime=t}
    },t)
    return PNG.sync.read(await page.screenshot())
  }
  const still=await shot(0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  assert(await page.evaluate(()=>[...document.querySelectorAll('svg')].every(el=>el.getAnimations({subtree:true}).length>0)))
  const changed=new Set(),clipped=new Set()
  for(const t of [50,240,400,600,720,900]){
    const frame=await shot(t)
    for(let y=0;y<1200;y++) for(let x=0;x<600;x++){
      const j=(y*600+x)*4,id=1+Math.floor(y/60)*10+Math.floor(x/60)
      if(Math.abs(frame.data[j]-still.data[j])>32)changed.add(id)
      if(frame.data[j]>10 && (x%60<6||x%60>53||y%60<6||y%60>53))clipped.add(id)
    }
  }
  console.log('Animated icons',changed.size,'clipped icons at maximum weight',Array.from(clipped))
  assert.equal(changed.size,200)
  assert.equal(clipped.size,0)
  await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('Library, keyboard, favourites, downloads, settings, reduced motion and axe passed at both widths.')
}).catch(e=>{console.error(e);process.exitCode=1})
