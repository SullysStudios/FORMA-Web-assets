// Compare coarse RGB grids so rasteriser differences do not dominate page layout.
const fs=require('node:fs'),path=require('node:path'),{PNG}=require('pngjs')
const update=process.argv.includes('--update')
if(update&&process.env.CI)throw Error('Review visual updates locally')
const file=path.resolve('test/baselines/catalogue.json')
const refs=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{},results={},failed=[]
const out=path.resolve('reports/catalogue')
fs.mkdirSync(path.dirname(file),{recursive:true})
fs.mkdirSync(out,{recursive:true})
function signature(bytes){
 const {width,height,data}=PNG.sync.read(bytes),grid=Buffer.alloc(12*12*3)
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){
  const sums=[0,0,0];let count=0
  for(let j=Math.floor(y*height/12);j<(y+1)*height/12;j+=2)
   for(let i=Math.floor(x*width/12);i<(x+1)*width/12;i+=2){
    for(let k=0;k<3;k++)sums[k]+=data[(j*width+i)*4+k]
    count++
   }
  sums.forEach((v,k)=>grid[(y*12+x)*3+k]=Math.round(v/count))
 }
 return grid
}
require('./browser.cjs').run(async({browser,url,root})=>{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'})
  const capture=async id=>{
   const key=width+'-'+id
   const png=await page.screenshot({animations:'disabled',path:path.join(out,key+'.png')})
   const rgb=signature(png),expected=Buffer.from(refs[key]||'','base64')
   results[key]=rgb.toString('base64')
   const error=rgb.reduce((sum,n,i)=>sum+Math.abs(n-expected[i]),0)/rgb.length
   if(!update&&(!Number.isFinite(error)||error>12))failed.push([key,error])
  }
  for(const name of fs.readdirSync(path.join(root,'brands')).filter(n=>n.endsWith('.html'))){
   await page.goto(url+'/brands/'+name)
   await page.locator('forma-motion button').waitFor()
   await page.evaluate(()=>document.fonts.ready)
   await page.waitForTimeout(250)
   const extended=name==='library'&&await page.evaluate(()=>typeof sectionControls!=='undefined')
   await capture(extended?'library-sections':name)
  }
  for(const name of ['composer','builder','library','essentials']){
   await page.goto(url+'/'+name+'.html')
   await page.evaluate(()=>document.fonts.ready)
   if(name==='library'){
    await page.locator('#sectionTab').click()
    await page.locator('#sectionPanel').evaluate(el=>el.scrollIntoView({block:'center'}))
   }
   if(name==='essentials')await page.locator('#hold-confirm').evaluate(el=>el.scrollIntoView({block:'center'}))
   await page.waitForTimeout(250)
   const extended=name==='library'&&await page.evaluate(()=>typeof sectionControls!=='undefined')
   await capture(extended?'library-sections':name)
  }
  await page.close()
 }
 if(update)fs.writeFileSync(file,JSON.stringify({...refs,...results},null,2)+'\n')
 if(failed.length)throw Error(JSON.stringify(failed))
 console.log(Object.keys(results).length+' catalogue views checked')
})
