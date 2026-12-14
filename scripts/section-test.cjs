const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url})=>{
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
})
