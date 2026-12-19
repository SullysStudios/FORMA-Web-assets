// Separate sample population. Standalone components don't have template IDs.
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
const source=['essentials','essentials-plus'].map(n=>fs.readFileSync(path.join(__dirname,'../dist',n+'.js'),'utf8')).join('\n')
const {essentials,essentialSource}=new Function(source+'\nreturn {essentials,essentialSource}')()
const file=process.argv[2]||'reports/essentials-cost.json'
async function measure(){
 const samples=[]
 for(let i=-4;i<12;i++){
  const t=await new Promise(requestAnimationFrame)
  if(i>=0)samples.push(t-last)
  var last=t
 }
 samples.sort((a,b)=>a-b)
 return {frames:samples.length,p95:+samples.at(-1).toFixed(2),p50:+((samples[5]+samples[6])/2).toFixed(2),droppedRatio:samples.filter(t=>t>20).length/samples.length}
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.LISSOME_CHROME,args:['--disable-gpu','--disable-webgl']})
 try{
  const report={browser:'chromium',version:browser.version(),os:process.platform,hash:crypto.createHash('sha256').update(source).digest('hex'),timestamp:new Date().toISOString(),items:{}}
  fs.mkdirSync(path.dirname(file),{recursive:true})
  for(const [profile,width,height,deviceScaleFactor,throttle] of [['card',390,240,3,4],['desktop',1280,720,1,1]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,reducedMotion:'no-preference'})
   const session=await page.context().newCDPSession(page)
   await session.send('Emulation.setCPUThrottlingRate',{rate:throttle})
   await page.route('**/*',route=>route.abort())
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   for(const e of essentials){
    const runs=[]
    for(let i=0;i<3;i++){
     await page.goto('about:blank')
     await page.setContent('<!doctype html><meta charset="utf-8"><body>'+essentialSource(e))
     runs.push(await page.evaluate(measure))
    }
    if(errors.length)throw Error(e.slug+' '+errors.join('; '))
    report.items[e.slug]??={}
    report.items[e.slug][profile]={throttle,runs}
    fs.writeFileSync(file,JSON.stringify(report)+'\n')
   }
   await page.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
