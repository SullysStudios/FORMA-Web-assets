const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,url})=>{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'})
  page.on('pageerror',console.error)
  await page.goto(url+'/library.html')
  await page.evaluate(()=>{
   for(const [i,name] of groups.entries()){
    const id=presets.findIndex((p,j)=>category(j)===i&&!retired.has(j))
    if(id<0)continue
    choose(id,false);$('sectionTab').click()
    const el=$('sectionPanel').querySelector('input')
    if(!el?.labels.length||$('sectionTab').textContent!==name)throw Error(name)
    const k=el.id.slice(8),initial=state[k]
    el.value=initial==el.max?el.min:el.max
    el.dispatchEvent(new Event('input'))
    if(state[k]!==el.valueAsNumber)throw Error(k)
    $('sectionPanel').querySelector('button').click()
    if(state[k]!==initial)throw Error(name+' reset')
   }
  })
  const first=page.locator('#sectionPanel input').first()
  await first.press('Home',{timeout:3000})
  await first.press('ArrowRight')
  assert(await first.evaluate(e=>e.valueAsNumber>+e.min))
  await page.close()
 }
})
