// Real-browser round trips for Lissome spec v1 (S2-C2): Library, Composer and the page builder each
// save a forma/1 envelope with their own buttons, and read it back, plus every older shape.
const assert=require('node:assert/strict'),fs=require('node:fs')
const text=f=>fs.readFileSync(f.path?f.path:f,'utf8')
const file=(doc,name='file.json')=>({name,mimeType:'application/json',buffer:Buffer.from(typeof doc==='string'?doc:JSON.stringify(doc))})
async function saved(page,click){
 const [download]=await Promise.all([page.waitForEvent('download'),click()])
 return {name:download.suggestedFilename(),text:text(await download.path())}
}
require('./browser.cjs').run(async({browser,url})=>{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',d=>d.accept())
  const label=s=>s+' @'+width

  // ---- Library: export a customised preset, import it back, then every older shape.
  await page.goto(url+'/library.html')
  await page.waitForFunction(()=>typeof choose==='function'&&typeof loadPreset==='function')
  await page.evaluate(()=>{choose(35,false);apply({tint:'#33aa88',speed:1.5,text:'Round trip'})})
  const before=await page.evaluate(()=>structuredClone(current()))
  await page.locator('#export').focus();await page.keyboard.press('Enter')
  await page.getByRole('button',{name:'Preset',exact:true}).click()
  const shown=JSON.parse(await page.locator('#code').inputValue())
  assert.deepEqual([shown.spec,shown.kind],['forma/1','template'],label('Library envelope'))
  assert.equal(shown.forma,undefined);assert.equal(shown.options,undefined)
  assert.deepEqual(shown.template,before,label('Library template body'))
  const exported=await saved(page,()=>page.locator('#download').click())
  assert(exported.name.endsWith('.forma.json'),label('Library file name '+exported.name))
  assert.deepEqual(JSON.parse(exported.text),shown)
  const importPreset=async(content,expect)=>{
   // The close handler clears the dialog contents. Wait before reusing it for tools.
   await page.evaluate(async()=>{
    const dialog=$('dialog')
    if(dialog.open)await new Promise(resolve=>{
     dialog.addEventListener('close',resolve,{once:true})
     dialog.close()
    })
    choose(5,false)
   })
   await page.locator('#tools').press('Enter')
   await page.getByRole('button',{name:/Import preset/}).click()
   await page.locator('#uploadPreset').setInputFiles(file(content))
   await page.waitForFunction(e=>e.ok?(state.id===e.id&&state.tint===e.tint):$('status').textContent.includes(e.say),expect,{timeout:20000})
  }
  await importPreset(exported.text,{ok:true,id:35,tint:'#33aa88'})
  assert.equal(await page.evaluate(()=>[state.text,state.speed].join()),'Round trip,1.5',label('Library round trip keeps settings'))
  await importPreset({forma:2,template:'Ripple Disc',options:before},{ok:true,id:35,tint:'#33aa88'})                // Library export before S2-C2
  await importPreset({spec:'forma/1',kind:'scene',scene:{version:3,layers:[]}},{say:'Composer'}) // wrong kind says where to go
  await importPreset({spec:'forma/1',kind:'project',project:{pages:[]}},{say:'page builder'})
  await importPreset({hello:1},{say:'valid Lissome preset'})

  // ---- Composer: export the open scene, reopen it, then older shapes and other kinds.
  await page.goto(url+'/composer.html')
  await page.waitForFunction(()=>typeof switchScene==='function'&&typeof P!=='undefined')
  await page.evaluate(()=>{switchScene(makeScene('Round trip scene',[elementLayer(35),elementLayer(12)]))})
  const scene0=await page.evaluate(()=>structuredClone(P))
  await page.locator('#export').click()
  await page.locator('#format').selectOption('json')
  const doc=JSON.parse(await page.locator('#source').inputValue())
  assert.deepEqual([doc.spec,doc.kind],['forma/1','scene'],label('Composer envelope'))
  assert.equal(doc.scene.name,'Round trip scene')
  const sceneFile=await saved(page,()=>page.locator('[data-c="download"]').click())
  assert.equal(sceneFile.name,'Round-trip-scene.forma.json',label('Composer file name'))
  assert.deepEqual(JSON.parse(sceneFile.text),doc)
  await page.keyboard.press('Escape')
  const reopen=async(content,check)=>{
   await page.evaluate(()=>switchScene(makeScene('Elsewhere',[])))
   await page.locator('#file').setInputFiles(file(content))
   await page.waitForFunction(check,null,{timeout:20000})
  }
  await reopen(sceneFile.text,()=>P.name==='Round trip scene'&&P.layers.length===2)
  assert.deepEqual(await page.evaluate(()=>structuredClone(P)),scene0,label('Composer scene survives export and import'))
  await reopen(JSON.stringify(scene0),()=>P.name==='Round trip scene'&&P.layers.length===2)               // bare scene saved before S2-C2
  await reopen(exported.text,()=>P.layers.length===1&&P.layers[0].cfg.id===35&&P.layers[0].cfg.tint==='#33aa88')       // Library envelope adds the effect
  await reopen({forma:2,template:'Ripple Disc',options:before},()=>P.layers.length===1&&P.layers[0].cfg.id===35)  // old Library file
  await page.evaluate(()=>switchScene(makeScene('Untouched',[])))
  await page.locator('#file').setInputFiles(file({spec:'forma/1',kind:'project',project:{pages:[]}}))
  await page.getByText('Import it in the page builder').waitFor({timeout:20000})
  assert.equal(await page.evaluate(()=>P.name),'Untouched',label('Composer leaves the scene alone for a page file'))

  // ---- Builder: save the page, load it back, then every older shape.
  await page.goto(url+'/builder.html')
  await page.waitForFunction(()=>typeof restore==='function'&&pages.length>0)
  await page.locator('#titleB').fill('Round trip page')
  await page.locator('#accent').evaluate(e=>{e.value='#336699';e.dispatchEvent(new Event('change'))})
  const page0=await page.evaluate(()=>JSON.parse(JSON.stringify(data())))
  await page.locator('#jsonB').focus()
  const pageFile=await saved(page,()=>page.keyboard.press('Enter'))
  assert.equal(pageFile.name,'Round-trip-page.forma.json',label('Builder file name'))
  const pageDoc=JSON.parse(pageFile.text)
  assert.deepEqual([pageDoc.spec,pageDoc.kind,pageDoc.project.title,pageDoc.project.accent,pageDoc.project.pages.length],['forma/1','project','Round trip page','#336699',page0.pages.length],label('Builder envelope'))
  const loadPage=async(content,check,arg)=>{
   await page.locator('#fileB').setInputFiles(file(content))
   await page.waitForFunction(check,arg,{timeout:20000})
  }
  await page.evaluate(()=>{restore({title:'Elsewhere',sync:false,accent:'#ba9bff',bg:'#0d0c13',pages:pages.slice(0,1)});render()})
  await loadPage(pageFile.text,()=>pages.length===3&&$('titleB').value==='Round trip page')
  assert.deepEqual(await page.evaluate(()=>JSON.parse(JSON.stringify(data()))),page0,label('Builder page survives save and load'))
  await page.evaluate(()=>{restore({title:'Elsewhere',sync:false,accent:'#ba9bff',bg:'#0d0c13',pages:pages.slice(0,1)});render()})
  await loadPage(JSON.stringify(page0),()=>pages.length===3&&$('titleB').value==='Round trip page')        // bare page saved before S2-C2
  await loadPage(sceneFile.text,()=>pages.length===4&&pages[3].name==='Round trip scene')                   // envelope scene adds a section
  await loadPage(scene0,()=>pages.length===5&&pages[4].name==='Round trip scene')                           // bare scene adds a section
  await loadPage(exported.text,()=>pages.length===6&&pages[5].layers[0].cfg.id===35&&pages[5].layers[0].cfg.tint==='#33aa88')  // a Library preset becomes a section
  await page.locator('#fileB').setInputFiles(file({hello:1}))
  await page.waitForFunction(()=>$('saved').textContent.includes('valid Lissome'),null,{timeout:20000})
  assert.equal(await page.evaluate(()=>pages.length),6,label('Builder keeps its sections on a bad file'))
  assert.deepEqual(errors,[],label('page errors'))
  await page.close()
 }
 console.log('Library, Composer and builder save forma/1 files and read them back at 1440 and 390 px; older bare files and the other kinds import as before.')
})
