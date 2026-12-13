const {PNG}=require('pngjs'),fs=require('node:fs'),path=require('node:path')
const {prepare}=require('./frames.cjs')
const update=process.argv.includes('--update')
if(update&&process.env.CI)throw Error('Baseline updates require local review')
const directory=path.resolve(__dirname,'../test/baselines')
const report=path.resolve(__dirname,'../reports/visual')
fs.mkdirSync(report,{recursive:true})
const decode=s=>PNG.sync.read(Buffer.from(s,'base64'))
const limit=.012
require('./browser.cjs').run(async({browser,url,api})=>{
 const page=await browser.newPage()
 await prepare(page,url)
 const rows=[]
 for(let start=0;start<api.presets.length;start+=32){
  const file=path.join(directory,'frames-'+start+'.json')
  const refs=update?{}:JSON.parse(fs.readFileSync(file,'utf8'))
  for(let id=start;id<Math.min(start+32,api.presets.length);id++){
   const {png}=await page.evaluate(i=>window.captureFrame(i),id)
   const name=api.presets[id][0]
   if(update)refs[id]={name,png}
   const actual=decode(png),expected=refs[id]&&decode(refs[id].png)
   const delta=new PNG({width:actual.width,height:actual.height})
   let changed=0
   for(let k=0;k<actual.data.length;k+=4){
    const diff=!expected||[0,1,2].some(c=>Math.abs(actual.data[k+c]-expected.data[k+c])>26)
    if(diff){changed++;delta.data[k]=255;delta.data[k+3]=255}
   }
   const ratio=changed/(actual.width*actual.height)
   const failed=refs[id]?.name!==name||ratio>limit
   rows.push({id,name,ratio,failed})
   if(failed){
    fs.writeFileSync(path.join(report,id+'-diff.png'),PNG.sync.write(delta))
    if(expected)fs.writeFileSync(path.join(report,id+'-before.png'),Buffer.from(refs[id].png,'base64'))
   }
   fs.writeFileSync(path.join(report,id+'.png'),Buffer.from(png,'base64'))
  }
  if(update)fs.writeFileSync(file,JSON.stringify(refs,null,2)+'\n')
 }
 fs.writeFileSync(path.join(report,'results.json'),JSON.stringify({seconds:1.25,limit,channelTolerance:26,rows},null,2))
 const failed=rows.filter(r=>r.failed)
 console.log(rows.length+' fixed-time frames, '+failed.length+' outside tolerance')
 if(failed.length){console.error(failed);process.exitCode=1}
})
