// S1-C4 in a real browser: any 3D template takes a shape source (a primitive or an imported model) and keeps
// its own ID, material and camera. Covers the Library control, export and re-import, and the 2D templates.
const assert=require('node:assert/strict')
const glb=(()=>{ // one triangle as a binary glTF
 const bin=Buffer.from(new Float32Array([-.6,-.5,0,.6,-.5,0,0,.6,0]).buffer)
 const doc={asset:{version:'2.0'},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:3}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0}],scenes:[{nodes:[0]}]}
 const bytes=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([bytes,Buffer.alloc((4-bytes.length%4)%4,32)])
 const u=(...a)=>Buffer.from(new Uint32Array(a).buffer)
 return Buffer.concat([u(0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a),json,u(bin.length,0x004e4942),bin])
})()
require('./browser.cjs').run(async({browser,url})=>{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  const label=s=>s+' @'+width
  await page.goto(url+'/library.html#ripple-disc')
  await page.waitForFunction(()=>typeof state!=='undefined'&&state.id===35&&engine)
  // A frame settles after two animation frames; compare short hashes so a failure prints something readable.
  const picture=()=>page.evaluate(async()=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,60))))
   const c=$('stage').querySelector('canvas'),u=c.toDataURL();let h=0;for(let i=0;i<u.length;i++)h=Math.imul(h^u.charCodeAt(i),16777619)>>>0
   return h.toString(16)+':'+u.length
  })
  const base=await picture()
  const baseCfg=await page.evaluate(()=>({material:state.material,finish:state.finish,rig:state.rig,tint:state.tint}))

  // Every primitive on a 3D template: ID, material and camera stay; the picture changes; it is not blank.
  const seen=new Set([base])
  for(const shape of ['sphere','cube','torus','cylinder','cone']){
   await page.locator('#shapeSource').selectOption(shape)
   const s=await page.evaluate(()=>({id:state.id,shape:state.shape,material:state.material,finish:state.finish,rig:state.rig,tint:state.tint}))
   assert.deepEqual(s,{id:35,shape,...baseCfg},label('state keeps the template for '+shape))
   const now=await picture();seen.add(now)
   assert.notEqual(now,base,label(shape+' changes the picture'))
   const filled=await page.evaluate(()=>{const c=$('stage').querySelector('canvas'),d=c.getContext('2d')?.getImageData(0,0,c.width,c.height).data;if(!d)return 1;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n/(d.length/4)})
   assert(filled>.005,label(shape+' draws something, filled '+filled))
  }
  assert.equal(seen.size,6,label('five different shapes, all different from the template surface'))

  // Keyboard: the select is a normal control.
  await page.locator('#shapeSource').focus();await page.keyboard.press('Home')
  assert.equal(await page.evaluate(()=>state.shape),undefined,label('first option returns to the template surface'))
  assert.equal(await picture(),base,label('removing the shape restores the template picture'))

  // Export, then import the file into a different template: the shape comes back with the template.
  await page.locator('#shapeSource').selectOption('torus')
  await page.locator('#export').click()
  await page.getByRole('button',{name:'Preset',exact:true}).click()
  const doc=JSON.parse(await page.locator('#code').inputValue())
  assert.deepEqual([doc.template?.id??doc.options?.id,doc.template?.shape??doc.options?.shape],[35,'torus'],label('export carries the shape'))
  await page.evaluate(()=>{$('dialog').close();choose(5,false)})
  await page.locator('#tools').click()
  await page.getByRole('button',{name:/Import preset/}).click()
  await page.locator('#uploadPreset').setInputFiles({name:'x.forma.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))})
  await page.waitForFunction(()=>state.id===35&&state.shape==='torus',null,{timeout:20000})

  // An imported model keeps the template too (it used to switch to template 0).
  await page.evaluate(()=>{if($('dialog').open)$('dialog').close();choose(35,false)})
  await page.locator('#modelFile').setInputFiles({name:'tri.glb',mimeType:'model/gltf-binary',buffer:glb})
  await page.waitForFunction(()=>state.model&&state.id===35,null,{timeout:20000})
  assert.equal(await page.evaluate(()=>$('shapeSource').disabled),true,label('shape select yields to an imported model'))
  assert.notEqual(await picture(),base,label('model changes the picture'))
  await page.locator('#removeModel').click()
  await page.waitForFunction(()=>!state.model&&state.id===35)

  // The shape persists across a template switch (3D only) and in the mix link.
  await page.locator('#shapeSource').selectOption('cube')
  await page.evaluate(()=>choose(40,false))
  assert.equal(await page.evaluate(()=>[state.id,state.shape,$('shapeSource').value]+''),'40,cube,cube',label('shape survives a switch to another 3D template'))
  assert.equal(await page.evaluate(()=>$('cloudTools').hidden),true,label('Density and Point size are hidden while a shape is active'))
  assert.equal(await page.evaluate(()=>$('materialLabel').textContent+'|'+$('material').children[2].textContent),'Material|Wireframe',label('cloud template shows solid material names on a shape'))
  await page.locator('#shapeSource').selectOption('')
  assert.equal(await page.evaluate(()=>$('cloudTools').hidden),false,label('cloud sliders return with the template surface'))
  await page.locator('#shapeSource').selectOption('cone')
  const mix=await page.evaluate(()=>mixURL(state))
  assert(mix.includes('shape=cone'),label('mix link carries the shape'))
  await page.goto(mix);await page.reload()
  await page.waitForFunction(()=>typeof state!=='undefined'&&state.shape==='cone'&&state.id===40,null,{timeout:20000})
  await page.evaluate(()=>choose(10,false))
  assert.equal(await page.evaluate(()=>state.shape),undefined,label('a 2D template drops the shape'))

  // 2D templates have no shape source.
  await page.evaluate(()=>choose(10,false))
  assert.equal(await page.evaluate(()=>$('modelTools').hidden),true,label('2D template hides the shape tools'))
  assert.deepEqual(errors,[],label('page errors'))
  await page.close()
 }
 console.log('Shape source: five primitives and an imported model on a 3D template keep its ID, material and camera; export and re-import work; 2D templates have none. 1440 and 390 px, reduced motion.')
})
