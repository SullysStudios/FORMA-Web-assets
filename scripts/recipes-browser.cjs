const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const axe=require.resolve('axe-core/axe.min.js')
const ids=[0,35,42,61,106,163]
const recipeKeys=['quiet-studio','clear-clinic','launch-night','weekend-club']

require('./browser.cjs').run(async({browser,url})=>{
 for(const width of [1440,390]){
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true})
  const page=await ctx.newPage(),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const go=async path=>{
   await page.goto(url+'/'+path+'.html')
   await page.waitForFunction(()=>controlMatrix&&document.querySelector('.rp'))
  }
  const option=key=>page.locator('[data-recipe="'+key+'"]')
  const chosen=key=>page.waitForFunction(key=>document.querySelector('[aria-selected=true][data-recipe]')?.dataset.recipe===key,key)
  const choose=async key=>{await option(key).click();await chosen(key)}
  const action=name=>page.getByRole('button',{name,exact:true}).click()
  const audit=async()=>{
   await page.addScriptTag({path:axe})
   const violations=await page.evaluate(async()=> (await window.axe.run('#recipePanel',{
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}
   })).violations.map(x=>x.id))
   assert.deepEqual(violations,[])
  }
  await go('library')
  // A canvas keeps its default 300 × 150 size until its thumbnail is drawn. A hidden panel must not build any: on a slow phone that froze the page for seconds.
  const drawnThumbs=()=>page.locator('.rp-opt canvas').evaluateAll(all=>all.filter(c=>c.width!==300||c.height!==150).length)
  await page.waitForTimeout(400)
  assert.equal(await drawnThumbs(),0,'Recipe thumbnails must wait until the Style panel is open')
  await action('Style')
  await page.waitForFunction(()=>[...document.querySelectorAll('.rp-opt canvas')].every(c=>c.width!==300||c.height!==150))
  // Library styles position every canvas absolutely, which once laid the thumbnail over the recipe's name.
  assert.deepEqual(await page.locator('.rp-opt').evaluateAll(all=>all.filter(o=>{
   const c=o.querySelector('canvas').getBoundingClientRect()
   return [...o.querySelectorAll('b,small')].some(t=>{const r=t.getBoundingClientRect();return r.left<c.right-1&&r.right>c.left+1&&r.top<c.bottom-1&&r.bottom>c.top+1})
  }).map(o=>o.dataset.recipe)),[],'A thumbnail must not cover its recipe name')
  for(const id of width===390?[35]:ids){
   await page.evaluate(id=>loadPreset(defaults(id)),id)
   for(const key of recipeKeys){
    await choose(key)
    assert.equal(await page.evaluate(()=>recipeDiffers(state,libraryRecipe.selection().applied,libraryRecipe.selection().baseline)),false)
   }
  }
  await page.evaluate(()=>loadPreset(defaults(35)))
  await page.waitForFunction(()=>!document.querySelector('[data-recipe][aria-selected=true]'))
  await option(recipeKeys[0]).focus()
  await page.keyboard.press('End')
  await page.keyboard.press('Space')
  await chosen(recipeKeys.at(-1))
  const styled=await page.evaluate(()=>recipeValues(state))
  await action('Undo recipe')
  await page.waitForFunction(()=>!document.querySelector('[data-recipe][aria-selected=true]'))
  await action('Redo recipe')
  await chosen(recipeKeys.at(-1))
  assert.deepEqual(await page.evaluate(()=>recipeValues(state)),styled)
  await page.evaluate(()=>apply({speed:2}))
  await action('Reset to recipe')
  assert.deepEqual(await page.evaluate(()=>recipeValues(state)),styled)
  await audit()
  const content=await page.evaluate(()=>output(current(),'json'))
  await page.evaluate(()=>{loadPreset(defaults(0));importPreset()})
  await page.locator('#uploadPreset').setInputFiles({name:'recipe.forma.json',mimeType:'application/json',buffer:Buffer.from(content)})
  await page.waitForFunction(()=>state.id===35)
  assert.deepEqual(JSON.parse(await page.evaluate(()=>output(current(),'json'))),JSON.parse(content))

  console.log('Library recipe checks passed at '+width+' px.')
  await go('composer')
  await page.evaluate(()=>{switchScene(makeScene('Recipe scene',[elementLayer(35)]));select(0,'design');panel('edit')})
  const original=await page.evaluate(()=>recipeValues(L().cfg))
  await choose('launch-night')
  const edited=await page.evaluate(()=>recipeValues(L().cfg))
  await page.locator('#undo').click()
  assert.deepEqual(await page.evaluate(()=>recipeValues(L().cfg)),original)
  await page.locator('#redo').click()
  await chosen('launch-night')
  assert.deepEqual(await page.evaluate(()=>recipeValues(L().cfg)),edited)
  await audit()
  await page.locator('#export').click()
  await page.locator('#format').selectOption('json')
  const sceneJSON=await page.locator('#source').inputValue()
  await page.keyboard.press('Escape')
  await action('Original')
  assert.deepEqual(await page.evaluate(()=>recipeValues(L().cfg)),original)
  await page.locator('#file').setInputFiles({name:'recipe.forma.json',mimeType:'application/json',buffer:Buffer.from(sceneJSON)})
  await page.waitForFunction(value=>P.layers[0]?.cfg?.tint===value,edited.tint)
  assert.deepEqual(await page.evaluate(()=>recipeValues(P.layers[0].cfg)),edited)

  console.log('Composer recipe checks passed at '+width+' px.')
  await go('builder')
  const initial=await page.evaluate(()=>JSON.stringify(data()))
  await choose('clear-clinic')
  assert.equal(await page.locator('#accent').inputValue(),'#7fd8be')
  assert.equal(await page.locator('#sync').isChecked(),true)
  assert.equal(await page.evaluate(()=>pageAssets().some((layer,i)=>recipeDiffers(layer.cfg,'clear-clinic',builderRecipe.selection().baseline.values[i]))),false)
  const recipePage=await page.evaluate(()=>JSON.stringify(data()))
  await page.locator('#undoB').click()
  assert.equal(await page.evaluate(()=>JSON.stringify(data())),initial)
  await page.locator('#redoB').click()
  await chosen('clear-clinic')
  assert.equal(await page.evaluate(()=>JSON.stringify(data())),recipePage)
  await audit()
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#jsonB').click()])
  const saved=readFileSync(await download.path())
  await action('Original')
  assert.equal(await page.evaluate(()=>JSON.stringify(data())),initial)
  page.once('dialog',dialog=>dialog.accept())
  await page.locator('#fileB').setInputFiles({name:'recipe.forma.json',mimeType:'application/json',buffer:saved})
  await page.waitForFunction(expected=>JSON.stringify(data())===expected,recipePage)
  assert.deepEqual(errors,[])
  await ctx.close()
 }
 console.log('Recipe picker browser checks passed at desktop and 390 px with reduced motion.')
}).catch(error=>{console.error(error);process.exitCode=1})
