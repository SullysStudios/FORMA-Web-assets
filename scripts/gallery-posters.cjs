// Optional artwork refresh. Uses the same canvas package as studies.cjs.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs')
process.chdir(__dirname+'/../dist')
const src=['presets','lissome'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
const {setup,Lissome}=new Function(src+'\nreturn {setup,Lissome}')()
const sheet=createCanvas(1500,915),ctx=sheet.getContext('2d')
const cards=[...fs.readFileSync('gallery.html','utf8').matchAll(/data-preview="(\d+)"[\s\S]*?href="library.html#[^?]+\?([^"]+)"/g)]
if(cards.length!==9)throw Error('Check gallery sprite dimensions')
cards.forEach(([,id,q],i)=>{
 const cfg=setup(+id),c=createCanvas(1000,610)
 for(const [key,value] of new URLSearchParams(q.replaceAll('&amp;','&')))cfg[key]=key==='tint'?value:Number(value)
 Forma({width:1000,height:610,getContext:k=>k==='2d'?c.getContext(k):null},{...cfg,time:1.1})
 ctx.drawImage(c,500*(i%3),305*Math.floor(i/3),500,305)
})
fs.writeFileSync('mixes.webp',sheet.toBuffer('image/webp',91))
