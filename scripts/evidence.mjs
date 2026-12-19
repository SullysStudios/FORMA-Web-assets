// Run from the repository root. Only trusted local sources are evaluated.
import compositedStill from './composited-still.cjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {parseArgs,isDeepStrictEqual} from 'node:util'
import {exportsForTest} from './browser.cjs'
const require=createRequire(import.meta.url),pw=require('playwright')
process.exitCode=2 // configuration or setup error until the runner starts
const {values:args}=parseArgs({options:{browser:{type:'string',default:'chromium'},ids:{type:'string'},sample:{type:'string'},out:{type:'string',default:'dist/evidence/data'}}})
const engines=['chromium','firefox','webkit']
const browsers=args.browser==='all'?engines:[args.browser]
if(!browsers.every(b=>engines.includes(b)))throw Error('Expected chromium, firefox, webkit or all')
const read=p=>fs.readFileSync(p,'utf8'), js=n=>read('dist/'+n+'.js')
const api=exportsForTest()
const F=new Function(['presets','lissome','components','spectra','scenes','gltf','portable','spec'].map(js).join('\n')+
 '\nreturn {metadata,retired,liveCount,usesMesh,fromSpec,validate}')()
if(typeof F.validate!=='function'||typeof F.fromSpec!=='function')throw Error('Missing runtime spec validator')
const {templates}=JSON.parse(read('dist/registry.json'))
if(templates.length!==api.presets.length||templates.some((t,i)=>t.id!==i||t.retired!==F.metadata(i).retired))throw Error('Registry out of date')
const live=templates.filter(t=>!F.retired.has(t.id))
if(live.length!==F.liveCount())throw Error('Live count mismatch')
console.log('Retired IDs (excluded): '+[...F.retired].join(', '))
const ids=args.ids?.split(',').map(Number)
if(args.ids!==undefined&&(!/^\d+(,\d+)*$/.test(args.ids)||ids.some(id=>!templates[id])))throw Error('Unknown ID')
if(args.sample!==undefined&&!/^[1-9]\d*$/.test(args.sample))throw Error('Expected positive sample size')
const selected=live.filter(t=>!ids||ids.includes(t.id)).slice(0,Number(args.sample)||Infinity)
const hash=createHash('sha256')
for(const p of ['scripts/evidence.mjs','scripts/composited-still.cjs','scripts/browser.cjs','dist/registry.json',...fs.readdirSync('dist').filter(n=>/\.(js|css|woff2)$/.test(n)).sort().map(n=>'dist/'+n),...live.map(t=>'dist/t/'+t.slug+'.html')]){
 hash.update(p+'\0').update(fs.readFileSync(p))
}
hash.update(require('axe-core/package.json').version).update(require('playwright/package.json').version)
const engineHash=hash.digest('hex')
const root=path.resolve('dist')
const server=createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost')
  if(url.pathname==='/export'){
   res.setHeader('Content-Type','text/html; charset=utf-8')
   return res.end(api.output(api.setup(Number(url.searchParams.get('id'))),'html'))
  }
  if(url.pathname==='/bench'){
   res.setHeader('Content-Type','text/html; charset=utf-8')
   return res.end('<!doctype html><style>body{margin:0}</style><script src="/presets.js"></script><script src="/lissome.js"></script><script src="/components.js"></script>')
  }
  const file=path.resolve(root,'.'+url.pathname)
  if(!file.startsWith(root+path.sep))throw Error()
  res.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'})[path.extname(file)]||'application/octet-stream')
  res.end(fs.readFileSync(file))
 }catch{res.writeHead(404).end()}
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const base='http://127.0.0.1:'+server.address().port
async function checked(fn){
 try{return await fn()}catch(e){return {pass:false,error:String(e).slice(0,600)}}
}
async function pageRun(browser,options,fn){
 const page=await browser.newPage({viewport:{width:600,height:366},...options})
 page.setDefaultTimeout(10000)
 try{return await fn(page)}finally{await page.close()}
}
async function bench(page,id,timing){
 await page.goto(base+'/bench')
 return page.evaluate(async({id,timing})=>{
  let seed=123456
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const font=new FontFace('Inter','url(/inter.woff2)')
  document.fonts.add(await font.load())
  const mesh=usesMesh(id),frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const output=[]
  for(let run=0;run<(timing?3:1);run++){
   const canvas=document.createElement('canvas')
   canvas.style.cssText='width:100vw;height:100vh;display:block'
   document.body.append(canvas)
   const renderer=(mesh?Forma:Studio)(canvas,setup(id),{clock:true,force:true,preview:true,sample:samplePath})
   const seek=t=>mesh?renderer.seek(t,t*1000):renderer.seek(t,.38,t*1000)
   if(timing){
    const gaps=[]
    let last=await frame()
    for(let i=0;i<15;i++){
     seek(1+i/60)
     const now=await frame()
     if(i>=3)gaps.push(now-last)
     last=now
    }
    gaps.sort((a,b)=>a-b)
    output.push({frames:gaps.length,width:canvas.width,height:canvas.height,dpr:devicePixelRatio,p50:(gaps[5]+gaps[6])/2,p95:gaps[11],droppedRatio:gaps.filter(t=>t>20).length/gaps.length})
   }else{
    for(const t of [.25,1.25,2.25]){
     seek(t)
     const copy=document.createElement('canvas')
     copy.width=canvas.width;copy.height=canvas.height
     const ctx=copy.getContext('2d')
     ctx.drawImage(canvas,0,0)
     const bytes=ctx.getImageData(0,0,copy.width,copy.height).data
     const hash=await crypto.subtle.digest('SHA-256',bytes)
     output.push(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join(''))
    }
   }
   renderer.destroy();canvas.remove()
  }
  return output
 },{id,timing})
}
async function cost(browser,id,card,chromium){
 const throttle=card&&chromium?4:1
 return pageRun(browser,{viewport:card?{width:390,height:240}:{width:1280,height:720},deviceScaleFactor:card?3:1},async page=>{
  if(throttle>1)await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:throttle})
  const runs=await bench(page,id,true)
  const median=k=>runs.map(r=>r[k]).sort((a,b)=>a-b)[1]
  return {throttle,p50:median('p50'),p95:median('p95'),droppedRatio:median('droppedRatio'),runs}
 })
}
async function still(browser,url,attribute){
 return pageRun(browser,{reducedMotion:attribute?'no-preference':'reduce'},async page=>{
  if(attribute)await page.addInitScript(()=>{
   const apply=()=>{if(document.documentElement){document.documentElement.dataset.motion='reduce';observer.disconnect()}}
   const observer=new MutationObserver(apply)
   observer.observe(document,{childList:true})
   apply()
  })
  await page.goto(url)
  await page.evaluate(async()=>{await document.fonts.ready})
  if(await page.locator('canvas').first().evaluate(c=>!!c.getContext('webgl')))return compositedStill(page,attribute)
  return page.evaluate(async attribute=>{
   const wait=t=>new Promise(ok=>setTimeout(ok,t))
   await wait(250)
   const canvas=document.querySelector('canvas')
   const copy=document.createElement('canvas')
   copy.width=canvas.width;copy.height=canvas.height
   const ctx=copy.getContext('2d')
   const pixels=()=>{
    ctx.clearRect(0,0,copy.width,copy.height)
    ctx.drawImage(canvas,0,0)
    return new Uint32Array(ctx.getImageData(0,0,copy.width,copy.height).data.buffer)
   }
   const first=pixels()
   await wait(500)
   const second=pixels()
   return (!attribute||document.documentElement.dataset.motion==='reduce')&&first.some(c=>c!==first[0])&&first.every((c,i)=>c===second[i])
  },attribute)
 })
}
async function measure(browser,name,t){
 const {id}=t,url=base+'/export?id='+id,checks={}
 const config=api.setup(id)
 checks.spec=await checked(()=>({pass:isDeepStrictEqual(F.fromSpec(t.defaults).template,F.validate(structuredClone(config)))}))
 checks.roundTrip=await checked(()=>{
  const saved=JSON.parse(api.output(config,'json'))
  const original=F.fromSpec(config)
  const imported=saved.forma===2?saved.options:saved
  const preset=isDeepStrictEqual(F.fromSpec(imported),original)
  const settings={}
  for(const format of ['html','embed']){
   const match=/const lissomeSettings = ([\s\S]*?);\n\/\/ End Lissome settings/.exec(api.output(config,format))
   settings[format]=!!match&&isDeepStrictEqual(F.fromSpec(JSON.parse(match[1])),original)
  }
  return {pass:preset&&settings.html&&settings.embed,preset,...settings}
 })
 checks.weight=await checked(()=>{
  const html=Buffer.byteLength(api.output(config,'html')),embed=Buffer.byteLength(api.output(config,'embed'))
  return {pass:html>0&&embed>0,html,embed}
 })
 await Promise.all([
  pageRun(browser,{},async page=>{
   const messages=[]
   page.on('pageerror',e=>messages.push(String(e)))
   page.on('console',m=>{if(m.type()==='error')messages.push(m.text())})
   page.on('requestfailed',r=>messages.push(r.url()))
   page.on('response',r=>{if(r.status()>=400)messages.push(r.status()+' '+r.url())})
   checks.errors=await checked(async()=>{
    await page.goto(url)
    await page.waitForTimeout(3000)
    return {pass:!messages.length,messages:messages.slice(0,20)}
   })
   checks.pause=await checked(async()=>{
    const button=page.getByRole('button',{name:'Pause animation',exact:true})
    if(!await button.isVisible())return {pass:false}
    const rect=await button.boundingBox()
    for(let i=0;i<4&&!await button.evaluate(b=>b===document.activeElement);i++)await page.keyboard.press('Tab')
    if(!await button.evaluate(b=>b===document.activeElement))return {pass:false}
    await page.keyboard.press('Space')
    const paused=await page.locator('canvas').evaluate(c=>c.forma.state().paused)
    await page.keyboard.press('Enter')
    const resumed=await page.locator('canvas').evaluate(c=>!c.forma.state().paused)
    return {pass:!!paused&&resumed&&await button.isVisible()&&rect.height>=44&&rect.x>=0&&rect.x+rect.width<=600&&rect.y>=0&&rect.y+rect.height<=367}
   })
  }),
  checked(async()=>{
   const preference=await still(browser,url,false),attribute=await still(browser,url,true)
   return {pass:preference&&attribute,preference,attribute}
  }).then(r=>checks.reducedMotion=r),
  checked(()=>pageRun(browser,{},async page=>{
   const hashes=await bench(page,id,false)
   const repeat=await bench(page,id,false)
   return {pass:isDeepStrictEqual(hashes,repeat),hashes,repeat}
  })).then(r=>checks.determinism=r),
  checked(()=>pageRun(browser,{reducedMotion:'reduce'},async page=>{
   if(!(await page.goto(base+'/t/'+t.slug+'.html')).ok())throw Error('Page unavailable')
   await page.evaluate(()=>document.fonts.ready)
   await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
   const violations=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>v.id))
   return {pass:!violations.length,violations}
  })).then(r=>checks.axe=r)
 ])
 checks.frameCost=await checked(async()=>({pass:true,card:await cost(browser,id,true,name==='chromium'),desktop:await cost(browser,id,false,name==='chromium')}))
 return checks
}
async function run(name){
 const browser=await pw[name].launch(name==='chromium'?{executablePath:process.env.LISSOME_CHROME||undefined,args:['--disable-gpu','--disable-webgl','--font-render-hinting=none']}: {})
 try{
  const webgl=await pageRun(browser,{},page=>page.evaluate(()=>{
   const gl=document.createElement('canvas').getContext('webgl')
   const ext=gl?.getExtension('WEBGL_debug_renderer_info')
   const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
   return {renderer,type:!gl?'unavailable':/swiftshader|llvmpipe|softpipe|software|warp/i.test(renderer)?'software':/nvidia|radeon|intel|apple m|adreno|mali/i.test(renderer)?'hardware':'unknown'}
  }))
  const version=browser.version(),platform=os.platform()+' '+os.release()+' '+os.arch()
  fs.mkdirSync(args.out,{recursive:true})
  for(const t of selected){
   const {id,slug,name:title,group}=t,file=path.join(args.out,id+'.json')
   const kind=F.usesMesh(id)?'3d':[20,21,22,61,62,63].includes(id)?'shader':'2d'
   let data={id,slug,name:title,group,kind,engineHash,browsers:{}}
   if(fs.existsSync(file)){
    const previous=JSON.parse(read(file))
    if(previous.engineHash===engineHash&&previous.id===id)data=previous
   }
   let record=data.browsers[name]
   const cached=['spec','roundTrip','weight','determinism','pause','errors','reducedMotion','axe','frameCost'].every(k=>typeof record?.checks?.[k]?.pass==='boolean')&&record.version===version&&record.os===platform&&isDeepStrictEqual(record.webgl,webgl)
   if(!cached){
    const checks=await measure(browser,name,t)
    record=data.browsers[name]={browser:name,version,os:platform,webgl,timestamp:new Date().toISOString(),checks}
    const tmp=file+'.'+process.pid+'.tmp'
    fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n')
    fs.renameSync(tmp,file)
   }
   const failures=Object.keys(record.checks).filter(k=>!record.checks[k].pass)
   if(failures.length)process.exitCode=1
   console.log(name,id,slug,cached?'cached':'measured',failures.length?'failed '+failures.join(','):'passed')
  }
 }finally{await browser.close()}
}
process.exitCode=0
try{for(const name of browsers)await run(name)}
catch(e){console.error(e);process.exitCode=2}
finally{server.close()}
