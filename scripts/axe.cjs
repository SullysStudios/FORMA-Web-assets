const fs=require('node:fs'),path=require('node:path')
const out=path.resolve(__dirname,'../reports/axe')
fs.mkdirSync(out,{recursive:true})
require('./browser.cjs').run(async({browser,url,root})=>{
 const templates=JSON.parse(fs.readFileSync(path.join(root,'registry.json'))).templates
 const pages=['/library.html','/composer.html','/builder.html','/export','/gallery.html','/privacy.html','/essentials.html','/site-preview.html','/element.html','/index.html','/404.html']
 pages.push('/brands.html',...fs.readdirSync(path.join(root,'brands')).filter(f=>f.endsWith('.html')).map(f=>'/brands/'+f))
 const results=[]
 const rules=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
 const quick=process.argv.includes('--sample')
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:880},reducedMotion:'reduce'})
  const targets=templates.filter((t,i)=>!quick||i===0).map(t=>'/t/'+t.slug+'.html')
  for(const route of [...pages,...targets]){
   const response=await page.goto(url+route)
   if(!response.ok())throw Error(route)
   await page.evaluate(()=>document.fonts.ready)
   if(route==='/export'){
    const c=page.locator('canvas')
    await page.getByRole('button',{name:'Play animation'}).waitFor({timeout:3000})
    const still=await c.evaluate(async el=>{
     const a=el.toDataURL()
     await new Promise(resolve=>setTimeout(resolve,180))
     return a===el.toDataURL()&&el.forma.state().paused
    })
    if(!still)throw Error('Reduced motion export moved')
   }
   await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
   const result=await page.evaluate(async tags=>{
    const {violations,incomplete}=await axe.run(document,{runOnly:{type:'tag',values:tags}})
    return {violations:violations.map(v=>({id:v.id,impact:v.impact,help:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,message:n.failureSummary}))})),manual:incomplete.map(v=>v.id)}
   },rules)
   results.push({width,route,...result})
  }
  await page.close()
 }
 const failed=results.filter(r=>r.violations.length)
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({rules,results},null,2))
 console.log(results.length+' axe scans, '+failed.length+' with violations')
 if(failed.length){console.log(failed.slice(0,10).map(r=>[r.route,r.width,r.violations.map(v=>v.id).join(',')]));process.exitCode=1}
})
