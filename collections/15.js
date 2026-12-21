// Draw the supplied artwork at its natural aspect ratio inside each reveal.
const upload=img[0]
const supplied=!!upload?.naturalWidth
const sweep=ease(clamp(.56+.54*S(t*1.27+.36)))
const unfold=active?ease(clamp(.5+mx/780)):sweep
const amount=(1-unfold)*(.3+.7*f)
const horizontal=[1,2,4,8,10,13,15,18].includes(n)
const accent=gradient(-100,-120,110,109,[pale,k,k,k+'a9'])
const solid=(points,fill=k)=>path(points,fill,1,true)
function imageMark(){
  const ratio=min(238/upload.naturalWidth,238/upload.naturalHeight)
  const a=upload.naturalWidth*ratio,b=upload.naturalHeight*ratio
  c.drawImage(upload,-a/2,-b/2,a,b)
}
function layer(angle,x,y,render){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  render()
  c.restore()
}
function ring(radius,width,tone,start=0,extent=T){
  c.beginPath()
  c.arc(0,0,radius,start,start+extent)
  c.strokeStyle=tone
  c.lineWidth=width
  c.stroke()
}
function revealLogo(){
  if(!supplied)return
  c.save()
  // The image travels through the same family of masks as the drawn emblem.
  if([0,5,6,9,15,16,19].includes(n)){
    const turn=[5,15,16].includes(n)?amount*1.26:0
    c.rotate(turn)
    c.beginPath();c.moveTo(0,0)
    c.arc(0,0,173,-PI/2,-PI/2+T*(1-amount*.8))
    c.closePath();c.clip()
    imageMark()
  }else if([2,3,7,11,17].includes(n)){
    c.beginPath();c.rect(-124,-124+229*amount,248,248);c.clip()
    c.translate(0,26*amount)
    imageMark()
  }else if([1,4,10,12,14,18].includes(n)){
    for(let i=-1;i<=1;i+=2){
      c.save()
      c.translate(i*amount*53,-i*amount*27)
      c.beginPath();c.rect(i<0?-120:0,-120,120,240);c.clip()
      imageMark()
      c.restore()
    }
  }else{
    c.beginPath();c.rect(-120,-120,241-220*amount,240);c.clip()
    imageMark()
  }
  c.restore()
}
c.lineCap='round'
c.lineJoin='round'
c.translate(horizontal?-222:0,horizontal?0:-59)
if(n===0){
  if(!supplied)for(let i=-4;i<=4;i++){
    const a=i*.339*(1-.76*amount)
    layer(a,0,76,()=>{
      box(-25,-183,50,193,6,gradient(0,-183,0,0,[i===4?pale:k,k,'#734429']),dark)
      path([[-16,-163],[-16,-20]],'#ffffff61',2)
    })
  }
  disc(0,75,11,dark)
  disc(0,75,6,pale)
}else if(n===1){
  if(!supplied){
    const d=32*amount
    layer(0,-d,0,()=>solid([[-92,-57],[0,-108],[0,11],[-92,77]],accent))
    layer(0,d,-d,()=>solid([[10,-108],[92,-59],[92,65],[10,11]],k))
    layer(0,0,d,()=>solid([[5,22],[86,74],[0,113],[-82,84]],mid))
  }
}else if(n===2){
  const offset=228*fract(t*.33)-114
  if(!supplied)for(let i=-5;i<=5;i++){
    const height=(103-14*abs(i))*(1-.86*amount)*(.9+.09*S(3*t+i))
    box(i*22-8,-height,16,2*height,8,i===0?pale:k)
  }
  path([[-134,134],[134,134]],soft)
  disc(offset,134,4+f*2,k)
}else if(n===3){
  if(!supplied)for(let i=0;i<12;i++){
    const length=(i%2?85:122)*(1-amount*(i%2?.25:.72))
    layer(i*T/12+amount*.49,0,0,()=>{
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-39,-22,-30,-length*.91,0,-length)
      c.bezierCurveTo(30,-length*.91,39,-22,0,0)
      c.fillStyle=gradient(0,0,0,-length,[dark,k,i%2?k:pale]);c.fill()
    })
  }
  if(!supplied)disc(0,0,15,pale)
}else if(n===4){
  if(!supplied){
    for(const side of [-1,1]){
      layer(side===1?0:PI,side*amount*42,0,()=>{
        solid([[-126,-70],[-57,-70],[76,70],[5,70]],gradient(-90,-70,32,70,[pale,k,'#8a443e']))
        solid([[-126,-70],[-97,-38],[-126,4],[-153,-27]],mid)
      })
    }
    solid([[-29,-35],[31,28],[58,-2],[0,-64]],accent)
  }
}else if(n===5){
  for(let i=0;i<32;i++)layer(i*T/32,0,0,()=>{
    path([[0,-148],[0,i%4?-142:-131]],i%4?soft:k,i%4?1.5:3)
  })
  if(!supplied)layer(.46-(1.2*amount)+my*.001,0,0,()=>{
    solid([[0,-112],[39,35],[0,9]],k)
    solid([[0,-112],[-39,35],[0,9]],pale)
    solid([[-13,40],[0,103],[13,40],[0,34]],mid)
  })
}else if(n===6){
  const moon=-91+168*unfold
  ring(132,1.5,mid,.3+t*.38,4.6)
  if(!supplied){
    disc(0,0,104,accent)
    c.save();c.globalCompositeOperation='destination-out'
    disc(moon,-16,93,dark);c.restore()
    ring(104,2,k)
  }
  disc(132*C(.3+t*.38),132*S(.3+t*.38),5,pale)
}else if(n===7){
  const strike=exp(-((amount-.17)**2)*170)
  box(-135,-134-amount*64,270,6,3,k)
  if(!supplied){
    c.scale(1+strike*.08,1-.12*strike)
    box(-110,-106,220,212,12,k)
    box(-97,-93,194,186,3,dark)
    type(Array.from(text)[0]||'P',0,5,150,pale,164,900)
    for(let i=0;i<42;i++)disc(rnd(i)*212-106,rnd(i+91)*202-101,1+rnd(i+151),dark)
  }
}else if(n===8){
  const split=38+(1-amount)*67
  for(let i=-1;i<=1;i++){
    path([[81,8],[176,split*i]],i===0?pale:i>0?k:mid,3)
  }
  path([[-177,8],[-64,8]],pale,3)
  if(!supplied){
    solid([[0,-117],[120,93],[-120,93]],gradient(-82,-18,58,90,[pale,k,mid]))
    solid([[0,-117],[1,27],[120,93]],'#ffffff5a')
    solid([[0,-48],[44,42],[-54,42]],dark)
  }
}else if(n===9){
  if(!supplied)for(let i=0;i<4;i++){
    const radius=104-i*24
    const rise=amount*(110-i*19)
    c.beginPath();c.moveTo(-radius,104)
    c.arc(0,-9+rise,radius,PI,T)
    c.lineTo(radius,104)
    c.lineWidth=15;c.strokeStyle=i%2?k:pale;c.stroke()
  }
  path([[-129,126],[129,126]],k,3)
}else if(n===10){
  if(!supplied)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const d=abs(i)+abs(j)
    if(d>3)continue
    const angle=T*rnd(75*i+j)
    const scatter=amount*(20+64*rnd(i+j))
    disc(35*i+scatter*C(angle),35*j+scatter*S(angle),14-d*.7,d===3?k:pale)
  }
}else if(n===11){
  const water=55-92*amount
  if(!supplied){
    c.save();c.beginPath();c.rect(-128,-119,256,water+119);c.clip()
    solid([[-103,0],[-7,-99],[-7,0]],pale)
    solid([[6,-87],[74,0],[6,0]],k)
    solid([[-119,12],[113,12],[81,51],[-90,51]],accent)
    c.restore()
  }
  for(let i=0;i<3;i++){
    const wave=[]
    for(let j=-20;j<=20;j++)wave.push([j*(6-i),water+18*i+4*C(j*.43-t*2+i)])
    path(wave,i===0?k:mid,5-i)
  }
}else if(n===12){
  if(!supplied){
    const tip=102-amount*118
    solid([[-124,-tip],[0,-22],[16,81],[-76,18]],accent)
    solid([[130,-tip],[63,56],[16,81],[-15,-25]],k)
    solid([[-15,-25],[16,81],[-64,9]],'#bc634e')
    solid([[-15,-25],[32,-74],[60,-61],[31,-59],[12,6]],pale)
  }
}else if(n===13){
  const joints=[[-101,92],[-101,-30],[-41,-92],[20,-30],[-40,31],[-101,-30],[41,-30],[101,-92],[101,92],[41,33],[101,-30]]
  const position=(joints.length-1)*(1-.8*amount)
  const i=min(joints.length-2,floor(position))
  const needle=joints[i].map((v,j)=>v+(joints[i+1][j]-v)*(position-i))
  if(!supplied){
    path(joints,soft,3)
    path([...joints.slice(0,i+1),needle],k,11)
    for(const [xNode,yNode] of joints)disc(xNode,yNode,4,pale)
  }
  path([[needle[0],-132],[needle[0],136]],soft)
  path([[-136,needle[1]],[136,needle[1]]],soft)
  disc(...needle,8,pale)
}else if(n===14){
  if(!supplied)for(let i=-2;i<=2;i++){
    const offset=i*(28+14*amount)
    c.beginPath()
    c.moveTo(-122,offset-43)
    c.bezierCurveTo(34,offset-43,-34,offset+43,122,offset+43)
    c.strokeStyle=i===0?pale:k;c.lineWidth=15;c.stroke()
  }
}else if(n===15){
  if(!supplied){
    for(let i=0;i<6;i++)layer(i*T/6+amount*1.5,0,0,()=>{
      c.beginPath();c.moveTo(0,-22)
      c.quadraticCurveTo(-82,-60,-30,-115)
      c.quadraticCurveTo(24,-124,15,-42)
      c.fillStyle=gradient(0,-116,0,-23,[pale,k,mid]);c.fill()
    })
    disc(0,0,19+amount*12,k)
  }
}else if(n===16){
  const radius=114+amount*26
  ring(radius,4,k)
  for(const s of [-1,1])path([[s*153,0],[s*204,0]],mid,3)
  if(!supplied)layer(amount*1.6,0,0,()=>{
    disc(0,0,94,k)
    c.beginPath();c.moveTo(-101,19)
    c.bezierCurveTo(-40,56,-42,-72,57,-36)
    c.bezierCurveTo(15,-26,10,35,101,12)
    c.lineTo(100,49);c.quadraticCurveTo(12,69,-18,17)
    c.quadraticCurveTo(-66,79,-101,55);c.fillStyle=dark;c.fill()
  })
}else if(n===17){
  const loops=[]
  for(let i=0;i<=144;i++){
    const a=i*T/144
    loops.push([113*C(a),76*S(a*2+amount*.8)])
  }
  if(!supplied){
    path(loops,mid,4)
    path(loops.slice(0,145-floor(96*amount)),accent,20)
    for(const i of [0,144-floor(96*amount)])disc(...loops[i],10,pale)
  }
}else if(n===18){
  if(!supplied){
    for(const s of [-1,1])layer(s>0?PI:0,-s*amount*42,0,()=>{
      path([[0,-92],[82,-92],[82,19],[52,49]],s>0?k:pale,31)
    })
    layer(amount*PI/2,0,0,()=>solid([[0,-40],[40,0],[0,40],[-40,0]],k))
  }
}else{
  for(let i=0;i<=14;i++)layer(PI*(i/14-.5),0,41,()=>{
    path([[0,-99],[0,-109-(1-amount)*(i%2?19:54)]],i%2?pale:k,8)
  })
  if(!supplied){
    c.save();c.beginPath();c.rect(-105,-121,210,162);c.clip()
    disc(0,41+60*amount,82,accent)
    c.restore()
    for(let i=0;i<4;i++)box(-116+i*20,54+i*17,232-i*40,7,4,i%2?mid:k)
  }
}
revealLogo()
c.globalAlpha*=.78+.22*unfold
if(horizontal)type(text,365+amount*16,3,98,pale,443,720)
else type(text,0,226+amount*9,68,pale,690,635)
