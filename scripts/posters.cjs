process.chdir(require('path').join(__dirname,'..','dist'))
const {createCanvas,GlobalFonts,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
let devicePixelRatio=1
const {starters,spectra}=new Function('devicePixelRatio',['presets','scenes','spectra'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\nreturn {starters,spectra}')(1)
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/artifacts/inter/Inter_700Bold.ttf','Inter')
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/artifacts/inter/Inter_400Regular.ttf','Inter')
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/artifacts/lora/Lora_400Regular_Italic.ttf','Georgia')
async function build(scene,i){
 let can=createCanvas(984,600),c=can.getContext('2d'),w=can.width,h=can.height
 let grad=c.createRadialGradient(660,285,20,660,285,610);grad.addColorStop(0,scene.halo);grad.addColorStop(1,scene.bg);c.fillStyle=scene.bg;c.fillRect(0,0,w,h);c.globalAlpha=.48;c.fillStyle=grad;c.fillRect(0,0,w,h);c.globalAlpha=1
 for(let L of scene.layers.slice().reverse()){
  let W=Math.round(w*L.w/100),H=Math.round(h*L.h/100)
  c.save();c.translate(L.x*w/100,L.y*h/100);c.rotate(L.angle*Math.PI/180);c.globalAlpha=L.alpha/100
  if(L.kind==='light'){
   let b=createCanvas(W,H);b.clientWidth=W;b.clientHeight=H
   spectra(b,L).draw(.9);c.drawImage(b,-W/2,-H/2)
  }
  if(L.kind==='asset'){
   let img=await loadImage(L.cfg.id+'.webp'),s=(L.cfg.id>=20?Math.max:Math.min)(W/img.width,H/img.height)
   if(L.cfg.id===0)c.filter='grayscale(1)'
   c.drawImage(img,-s*img.width/2,-s*img.height/2,img.width*s,img.height*s)
  }
  if(L.kind==='text'){
   let size=L.size*w/100
   c.font=(L.italic?'italic ':'')+(L.weight>600?700:400)+' '+size+'px '+L.font
   c.fillStyle=L.tint;c.textAlign=L.align;c.textBaseline='middle'
   c.letterSpacing=L.tracking/100*size+'px'
   let lines=L.text.split('\n')
   lines.forEach((text,i)=>c.fillText(text,L.align==='center'?0:-W/2,size*L.leading/100*(i-(lines.length-1)/2)))
  }
  if(L.kind==='button'){
   c.fillStyle=L.tint;c.beginPath();c.roundRect(-W/2,-H/2,W,H,40);c.fill();c.fillStyle=L.ink;c.font='500 17px Inter';c.textAlign='center';c.textBaseline='middle';c.fillText(L.text,0,0)
  }
  c.restore()
 }
 let thumb=createCanvas(492,300);thumb.getContext('2d').drawImage(can,0,0,492,300);fs.writeFileSync('scene'+i+'.webp',thumb.toBuffer('image/webp',92))
}
Promise.all(starters().map(build)).catch(console.error)
