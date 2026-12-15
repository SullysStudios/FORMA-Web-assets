// Controls follow the template, in a real browser: the Library and Composer show exactly the controls the measured
// matrix (dist/controls.json) lists, saved values for hidden controls survive an export and re-import byte for byte,
// the "Why are some controls missing?" disclosure works from the keyboard and by touch, and axe finds nothing.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const matrix=JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/controls.json'),'utf8')).templates
const slug=n=>n.toLowerCase().replaceAll(' ','-')
// Across groups: 3D object, particle cloud, flat art, logo reveal, divider, brand kit, and the three fixed-palette art styles.
const IDS=[0,35,42,61,94,106,136,163,164,171]
const rules=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
require('./browser.cjs').run(async({browser,url})=>{
 for(const width of [1440,390]){
  const phone=width<500
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true,hasTouch:phone,isMobile:phone})
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
  const label=s=>s+' @'+width
  await page.goto(url+'/library.html')
  await page.waitForFunction(()=>typeof state!=='undefined'&&engine&&controlMatrix)
  // Visible means rendered: no hidden attribute on it or an ancestor, and it takes space.
  const visible=sel=>page.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.getClientRects().length>0},sel)
  const tab=async id=>{await page.evaluate(i=>switchTab(i==='tune'?false:i==='mix'?true:i),id)}
  for(const id of IDS){
   const want=matrix[await page.evaluate(i=>slugOf=presets[i][0].toLowerCase().replaceAll(' ','-'),id)]
   await page.evaluate(i=>loadPreset(defaults(i)),id)
   await page.evaluate(i=>sync(),id)
   await tab('tune')
   const seen={
    speed:await visible('#speedBox'),colour:await visible('#colourBox'),intensity:await visible('#detailBox'),shape:await visible('#shapeSource')
   }
   assert.equal(seen.speed,want.includes('speed'),label('speed on '+id))
   assert.equal(seen.colour,want.includes('colour'),label('colour on '+id))
   assert.equal(seen.intensity,want.includes('intensity'),label('intensity on '+id))
   assert.equal(seen.shape,want.includes('shape'),label('shape on '+id))
   await tab('mix')
   assert.equal(await visible('#blendBox'),want.includes('intensity'),label('motion strength on '+id))
   await tab('style')
   assert.equal(await visible('#personalities'),want.includes('personality'),label('personality on '+id))
   assert.equal(await visible('#brandKit'),want.includes('brand'),label('brand on '+id))
   assert.equal(await visible('#brandColour'),want.includes('colour'),label('brand colour on '+id))
   // The disclosure lists exactly the unsupported controls and is hidden when nothing is missing.
   const why=await page.evaluate(()=>({shown:!$('whyMissing').hidden,text:$('whyText').textContent}))
   const missing=['speed','intensity','colour','personality','brand','shape'].filter(c=>!want.includes(c))
   assert.equal(why.shown,missing.length>0,label('disclosure shown on '+id))
   for(const c of missing)assert(why.text.toLowerCase().includes({intensity:'distortion',personality:'motion personality'}[c]||c),label(c+' listed on '+id))
   // No dangling label, and no aria-describedby that points nowhere.
   const broken=await page.evaluate(()=>[...document.querySelectorAll('label[for]')].filter(l=>l.getClientRects().length&&!document.getElementById(l.htmlFor)).map(l=>l.htmlFor)
    .concat([...document.querySelectorAll('[aria-describedby]')].filter(e=>e.getAttribute('aria-describedby').split(/\s+/).some(i=>!document.getElementById(i))).map(e=>e.id)))
   assert.deepEqual(broken,[],label('no dangling labels on '+id))
   await tab('tune')
  }

  // A saved value for a hidden control: kept, noted, exported and re-imported byte for byte.
  await page.evaluate(()=>{loadPreset({...defaults(163),tint:'#112233'})})
  assert.equal(await page.evaluate(()=>state.tint),'#112233',label('tint kept on a template that ignores it'))
  assert.equal(await visible('#colourBox'),false,label('colour hidden on Bauhaus Beat'))
  assert.match(await page.locator('#unusedNote').innerText(),/^Colour is saved but not used by this template\.$/,label('one-line note'))
  const exportJSON=()=>page.evaluate(()=>output(current(),'json'))
  const hidden=await exportJSON()
  await page.evaluate(()=>setControlMatrix(null));await page.evaluate(()=>sync())
  assert.equal(await visible('#colourBox'),true,label('fallback shows every control'))
  assert.equal(await exportJSON(),hidden,label('hiding a control does not change the export'))
  await page.evaluate(m=>{setControlMatrix(m)},matrix);await page.evaluate(()=>sync())
  const file=path.join(require('node:os').tmpdir(),'controls-roundtrip-'+width+'.forma.json');fs.writeFileSync(file,hidden)
  await page.evaluate(()=>loadPreset(defaults(0)))
  await page.evaluate(()=>importPreset())
  await page.locator('#uploadPreset').setInputFiles(file)
  await page.waitForFunction(()=>state.id===163)
  assert.equal(await page.evaluate(()=>state.tint),'#112233',label('imported tint'))
  assert.equal(await exportJSON(),hidden,label('export, import, export is byte for byte'))
  fs.unlinkSync(file)

  // Disclosure by keyboard (desktop) or touch (phone).
  await page.evaluate(()=>{$('dialog').open&&$('dialog').close()})
  const summary=page.locator('#whyMissing summary')
  if(phone){await summary.tap()}else{await summary.focus();await page.keyboard.press('Enter')}
  assert.equal(await page.evaluate(()=>$('whyMissing').open),true,label('disclosure opens'))
  assert.match(await page.locator('#whyText').innerText(),/Colour does not apply: this template uses its own fixed palette/,label('reason is plain language'))
  const box=await summary.boundingBox();assert(box.height>=44-1,label('disclosure target is at least 44 px tall, got '+box.height))
  if(!phone){await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>$('whyMissing').open),false,label('Enter closes it again'));await page.keyboard.press('Space');assert.equal(await page.evaluate(()=>$('whyMissing').open),true,label('Space opens it'))}
  // No horizontal overflow from the new rows.
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,label('no horizontal overflow'))
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const lib=await page.evaluate(async t=>{const r=await axe.run(document,{runOnly:{type:'tag',values:t}});return r.violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).slice(0,3).join(' | '))},rules)
  assert.deepEqual(lib,[],label('axe on the Library'))

  // Composer: the layer panel follows the same matrix and offers the same disclosure.
  await page.goto(url+'/composer.html')
  await page.waitForFunction(()=>typeof controlMatrix!=='undefined'&&controlMatrix&&typeof add==='function')
  for(const id of [0,163]){
   await page.evaluate(i=>{add(elementLayer(i,validate(setup(i))))},id)
   if(phone)await page.locator('#mobile [data-panel=edit]').tap()
   const fields=await page.evaluate(()=>({tint:!!document.querySelector('#fields [data-k="cfg.tint"]'),speed:!!document.querySelector('#fields [data-k="cfg.speed"]'),why:!!document.querySelector('#fields .whyMissing')}))
   const want=matrix[slug(await page.evaluate(i=>presets[i][0],id))]
   assert.equal(fields.tint,want.includes('colour'),label('composer tint on '+id))
   assert.equal(fields.speed,want.includes('speed'),label('composer speed on '+id))
   assert.equal(fields.why,want.length<6,label('composer disclosure on '+id))
  }
  // Saved tint on Bauhaus Beat survives in the layer data and the project export.
  await page.evaluate(()=>{const l=L();l.cfg.tint='#223344';inspector(false)})
  assert.match(await page.locator('#fields .unusedNote').innerText(),/Colour is saved but not used/,label('composer note'))
  assert.equal(await page.evaluate(()=>L().cfg.tint),'#223344',label('composer keeps the tint'))
  const sum=page.locator('#fields .whyMissing summary')
  if(phone)await sum.tap();else{await sum.focus();await page.keyboard.press('Enter')}
  assert.equal(await page.evaluate(()=>document.querySelector('#fields .whyMissing').open),true,label('composer disclosure opens'))
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const comp=await page.evaluate(async t=>{const r=await axe.run(document,{runOnly:{type:'tag',values:t}});return r.violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).slice(0,3).join(' | '))},rules)
  assert.deepEqual(comp,[],label('axe on the Composer'))
  assert.deepEqual(errors,[],label('no page errors'))
  await ctx.close()
 }
 console.log('Controls UI: '+IDS.length+' templates match the matrix in the Library and Composer at 1440 and 390 px; hidden values round-trip byte for byte; disclosure works by keyboard and touch; axe clean.')
})
