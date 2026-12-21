// Draw past both edges so the band remains continuous in wide and shallow embeds.
const half=min(6000,w/(2*max(.4,z)))+75
const limit=min(4300,h/(2*max(.4,z)))+30
const steer=active?mx:S(t*.77)*348
const phase=t+steer*.003
const accent=gradient(0,-72,0,116,[pale,k,mid])
const below=(topLine,tone)=>{
  path([[-half,limit],...topLine,[half,limit]],tone,1,true)
}
function series(step,fn){
  const points=[]
  for(let j=-half;j<=half+step;j+=step)points.push([j,fn(j)])
  return points
}
function repeat(spacing,fn){
  const count=Math.ceil(half/spacing)
  for(let j=-count;j<=count;j++)fn(j*spacing,j)
}
function local(px,py,angle,drawAt){
  c.save();c.translate(px,py);c.rotate(angle)
  drawAt()
  c.restore()
}
const arc=(px,py,r,from,to,tone,width=2)=>{
  c.beginPath();c.arc(px,py,r,from,to)
  c.lineWidth=width;c.strokeStyle=tone;c.stroke()
}
c.lineJoin='round'
if(n===0){
  for(let i=0;i<4;i++){
    const ridge=series(9,px=>{
      const u=px+(i+1)*(steer*.055+18*S(t*.6))
      const rock=abs(S(u*.009+2*i))*.68+abs(S(u*.028+1.72*i))*.21+.08*rnd(floor(u/22))
      return 6+i*52-rock*(79+f*141)
    })
    below(ridge,[soft,mid,k,dark][i])
    path(ridge,i===3?mid:'#ffffff41',2)
  }
}else if(n===1){
  const width=42+47*f
  repeat(width,(px,i)=>{
    const drop=61+44*S(i*.45-phase)
    const glint=px+width*(.52+.35*S(phase+i*.48))
    const strip=[[px,-80],[px+width+.7,-80],[px+width+.7,88+40*S((i+1)*.45-phase)],[glint,drop],[px,88+40*S(i*.45-phase)]]
    path(strip,gradient(px,0,px+width,0,[dark,k,i%2?k:pale,mid,dark]),1,true)
  })
  box(-half,-83,half*2,5,0,pale)
}else if(n===2){
  const sag=84+100*f
  const cable=px=>{
    const u=(px+230)/460
    return -135+4*sag*fract(u)*(1-fract(u))+.022*steer*S(u*T)*S(t*1.3)
  }
  repeat(460,px=>box(px-237,-165,14,342,5,k))
  repeat(23,px=>path([[px,cable(px)],[px,101]],mid,1.7))
  path(series(5,cable),pale,4)
  box(-half,97,half*2,14,1,k)
  disc(steer,87,7,pale)
}else if(n===3){
  const offset=36+19*f
  path([[-half,0],[half,0]],soft)
  repeat(102,(px,i)=>{
    disc(px,0,42,dark)
    disc(px,0,38,accent)
    c.save()
    disc(px,0,38,accent);c.clip()
    disc(px+offset*S(phase+i*.54),-6,36,dark)
    c.restore()
    arc(px,0,39,0,T,mid)
  })
}else if(n===4){
  box(-half,-92,half*2,20,0,pale)
  repeat(28,(px,i)=>{
    const curl=exp(-(((px-steer)/152)**2))
    const drop=84+f*(45+78*rnd(72+i))
    const lean=24*S(phase+i*.35)+30*curl
    path([[px,-71],[px+26,-71],[px+26+lean,drop-71-72*curl],[px+lean,drop-70-54*curl]],i%3?accent:mid,1,true)
  })
}else if(n===5){
  const loudness=px=>8+(30+87*f)*(exp(-(((px-steer)/135)**2))+.39*exp(-(((px+steer*.72)/116)**2)))
  const wave=px=>loudness(px)*(.84+.14*C(px*.076-phase*4))
  path([...series(3,wave),...series(3,px=>-wave(px)).reverse()],gradient(0,-116,0,116,[pale,k,soft,k,pale]),1,true)
  path(series(3,px=>S(px*.079+t*4)*wave(px)*.75),pale,2)
}else if(n===6){
  const gap=34+61*f
  for(let i=-1;i<=1;i++){
    const route=px=>i*gap*Math.tanh((px-steer*.46)/120)+14*S(px*.006-phase)
    path(series(6,route),[mid,pale,k][i+1],9)
    const stop=steer*.46+i*191
    disc(stop,route(stop),15,dark)
    disc(stop,route(stop),9,k)
  }
}else if(n===7){
  repeat(34,(px,i)=>{
    const tilt=.1+(.16+.24*f)*S(px*.008-phase)+.11*C(i+phase)
    const stem=118+76*rnd(i+79)
    local(px,109,tilt,()=>{
      path([[0,0],[0,-stem]],mid,3)
      for(let j=0;j<8;j++){
        const side=j%2?1:-1
        const base=-stem+j*6
        path([[0,base],[side*10,base-20],[side*11,base-9],[0,base+5]],j%2?k:pale,1,true)
      }
    })
  })
  below([[-half,99],[half,99]],k)
}else if(n===8){
  const pitch=T*82/16
  const pos=phase*62
  const teeth=13+f*9
  const gear=[]
  for(let i=0;i<64;i++){
    const a=i*T/64-pos/82
    const r=82+(i%4<2?1:-1)*teeth*.47
    gear.push([r*C(a),r*S(a)-45])
  }
  path(gear,accent,1,true)
  disc(0,-45,57,dark)
  local(0,-45,-pos/82,()=>{
    for(let i=0;i<6;i++){
      c.rotate(T/6)
      box(-4,-62,8,62,2,k)
    }
    disc(0,0,19,k);disc(0,0,8,dark)
  })
  const rack=[]
  repeat(pitch,(px)=>{
    const x0=px+pos%pitch
    for(let j=0;j<4;j++)rack.push([x0+j*pitch/4,38+(j%4<2?1:-1)*teeth*.47])
  })
  below(rack,k)
}else if(n===9){
  path([[-half,0],[half,0]],soft,2)
  repeat(58,px=>{
    const intensity=exp(-(((px-steer)/(56+114*f))**2))
    const rad=4+12*intensity
    disc(px,0,rad*3,k+'19')
    disc(px,0,rad*1.9,soft)
    disc(px,0,rad,k)
    disc(px,0,rad*.42,pale)
  })
}else if(n===10){
  for(let i=-10;i<=10;i++){
    const contour=series(7,px=>{
      const dx=(px-steer*.73+46*C(i*.28-phase))/(124+6*i)
      return i*(4+7*f)-(79-i*4)*exp(-dx*dx)+22*C(px*.012+i*.16+t*.6)
    })
    path(contour,i===0?pale:i%5?mid:k,i%5?1:3)
  }
}else if(n===11){
  const line=px=>64+S(px*.007+phase)*28
  path(series(9,line),mid,2)
  repeat(110,(px,i)=>{
    const distance=47+f*90+27*C(i+t)
    const tilt=.25*S(t+i)+steer*.0007
    local(px,line(px),tilt,()=>{
      path([[0,0],[-15,-distance*.52],[0,-distance]],soft,2)
      path([[0,-distance-32],[28,-distance],[0,-distance+41],[-28,-distance]],k,1,true)
      path([[0,-distance-32],[28,-distance],[0,-distance]],pale,1,true)
      path([[0,-distance+41],[-28,-distance],[0,-distance]],dark+'88',1,true)
    })
  })
}else if(n===12){
  const length=i=>55+f*(29+70*rnd(i+165))+22*S(phase+i)
  repeat(94,(px,i)=>{
    const apex=px+47+25*C(phase+i*.42)
    const left=[px,-length(i)*.58],right=[px+94,-length(i+1)*.58]
    const base=[apex,length(i)]
    path([left,right,base],gradient(px,-105,px+94,116,[pale,k,mid]),1,true)
    path([left,[px+47,0],base],dark+'55',1,true)
    path([right,[px+47,0],base],'#ffffff36',1,true)
  })
}else if(n===13){
  const lead=active?mx:460*S(.57*t)
  const direction=active?1:Math.sign(C(.57*t))
  local(lead,0,direction<0?PI:0,()=>{
    for(let i=-5;i<=5;i++){
      const trace=[]
      for(let j=16;j<950;j+=8)trace.push([-j,i*(.08+.19*f)*Math.sqrt(j*13)*.6+5*S(.04*j-phase*4)])
      path(trace,i%2?soft:k,2)
    }
    path([[-24,-13],[26,0],[-24,13]],pale,1,true)
    disc(-7,0,4,dark)
  })
}else if(n===14){
  const width=25+54*f
  for(let j=-half;j<half;j+=4){
    const a=j*.012+phase
    const r=width*abs(C(a))
    const centre=37*S(a)
    box(j,centre-r,4.6,r*2,0,C(a)>0?k:mid)
    box(j,centre-r,4.6,2.5,0,pale)
  }
}else if(n===15){
  const level=xLine=>45+17*C(xLine*.017+phase)
  below(series(4,level),k)
  repeat(53,(px,i)=>{
    const float=fract(t*.28+rnd(i+91))
    const xPoint=px+15*S(phase+i)
    const radius=(5+15*rnd(93-i))*(1-.54*float)
    const yPoint=level(px)-(51+133*f)*float
    disc(px,level(px)-3,17,k)
    arc(xPoint,yPoint,radius,0,T,mid,2)
    arc(xPoint,yPoint,radius*.72,3.5,4.6,pale,2)
  })
}else if(n===16){
  const pitch=31-f*15
  for(let j=-3;j<=3;j++)path([[-half,j*20],[half,j*20]],j%2?k:mid,14)
  repeat(pitch,(px,i)=>{
    const dx=px+4*S(t+steer*.01+i*.14)
    for(let j=-3;j<=3;j++)if((i+j)%2)box(dx,j*20-15,pitch*.76,30,4,gradient(0,j*20-15,0,j*20+15,[dark,pale,k,dark]))
  })
}else if(n===17){
  for(let i=0;i<94;i++){
    const life=fract(t*.37+rnd(2*i))
    const xPoint=steer-879*life
    const yPoint=(rnd(i+232)-.5)*life*(63+169*f)+14*S(phase+life*8)
    const r=1+(1-life)*3
    path([[xPoint,yPoint],[xPoint+42*(1-life),yPoint]],i%7?mid:pale,r)
  }
  const flame=c.createRadialGradient(steer,14*S(phase),1,steer,14*S(phase),45)
  flame.addColorStop(0,pale);flame.addColorStop(.27,k);flame.addColorStop(1,k+'00')
  disc(steer,14*S(phase),45,flame)
}else if(n===18){
  const top=-91-46*f
  repeat(153,px=>{
    const glow=exp(-(((px-steer)/210)**2))
    const colour=gradient(px-72,0,px+72,0,[k,glow>.55?pale:k,mid])
    c.beginPath();c.moveTo(px-75,123);c.lineTo(px-75,top)
    c.lineTo(px+78,top);c.lineTo(px+78,123)
    c.lineTo(px+62,123);c.arc(px,top+94,62,0,PI,true)
    c.lineTo(px-62,123);c.closePath()
    c.fillStyle=colour;c.fill()
    box(px-75,114,30,14,2,pale)
  })
}else{
  const survey=px=>-28-(44+56*f)*(.5+.26*S(px*.016+t*.79)+.18*C(px*.029)+.09*S(px*.08))
  path(series(4,survey),k,2.5)
  path([[-half,10],[half,10]],pale,2)
  repeat(16,(px,i)=>path([[px,10],[px,i%5?23:42]],i%5?mid:pale,2))
  box(steer-2,survey(steer),4,78-survey(steer),0,k)
  disc(steer,survey(steer),7,pale)
  path([[steer-12,82],[steer,67],[steer+12,82]],k,1,true)
}
