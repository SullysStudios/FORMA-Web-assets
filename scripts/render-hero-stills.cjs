// Renders one representative still per hero template into dist/posters/<slug>.webp (1440 wide) and <slug>-600.webp.
// Optional artwork refresh (needs Chromium with WebGL and Python Pillow for WebP). Not part of npm test.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
require('./browser.cjs').run(async({browser,url,api})=>{
 const out=path.join(__dirname,'../dist/posters'),tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'stills-'))
 fs.mkdirSync(out,{recursive:true})
 const only=process.argv.slice(2)
 const registry=JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/registry.json'),'utf8')).templates
 const page=await browser.newPage({viewport:{width:1440,height:878},deviceScaleFactor:2})
 for(const t of registry.filter(t=>t.use==='hero'&&!t.retired&&(!only.length||only.includes(t.slug)))){
  await page.goto(url+'/export?id='+t.id)
  await page.addStyleTag({content:'html,body{background:transparent!important}[data-forma-playback]{display:none!important}'})
  await page.waitForTimeout(1500)
  await page.locator('canvas').evaluate(c=>c.forma.set({paused:true}))
  await page.locator('canvas').screenshot({path:path.join(tmp,t.slug+'.png'),omitBackground:true})
  console.log('rendered',t.slug)
 }
 cp.execFileSync('python3',['-I','-c',`
import sys,glob,os
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
for f in sorted(glob.glob(src+'/*.png')):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGBA')
    im.resize((1440,round(im.height*1440/im.width)),Image.LANCZOS).save(out+'/'+n+'.webp','WEBP',quality=78,method=6)
    im.resize((600,round(im.height*600/im.width)),Image.LANCZOS).save(out+'/'+n+'-600.webp','WEBP',quality=78,method=6)
`,tmp,out])
 fs.rmSync(tmp,{recursive:true,force:true})
})
