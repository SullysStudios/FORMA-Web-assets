// Render text on the same centred baseline for all masks, cutaways and reflections.
const cursorX=active?mx:395*S(.79*t)
const cursorY=active?my:120*S(.93*t)
function headline(size=202,weight=850,width=846){
  c.font=font(size,weight)
  c.textAlign='center'
  c.textBaseline='middle'
  const metrics=c.measureText(text)
  const widthScale=min(1,width/max(1,metrics.width))
  const centre=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2||size*.04
  return (fill,x=0,y=0,line=0)=>{
    c.save()
    c.translate(x,y+centre)
    c.scale(widthScale,1)
    if(line){c.lineWidth=line;c.strokeStyle=fill;c.strokeText(text,0,0)}
    else {c.fillStyle=fill;c.fillText(text,0,0)}
    c.restore()
  }
}
function windowed(x,y,width,height,fn){
  c.save()
  c.beginPath()
  c.rect(x,y,width,height)
  c.clip()
  fn()
  c.restore()
}
function glyphs(size,weight,space,fn){
  const chars=Array.from(text).slice(0,48)
  c.save()
  c.font=font(size,weight)
  c.textAlign='center'
  c.textBaseline='middle'
  const spans=chars.map(ch=>c.measureText(ch).width+space)
  const len=spans.reduce((a,b)=>a+b,0)
  const ratio=min(1,835/max(1,len))
  c.scale(ratio,min(1,ratio*2.1))
  let edge=-len/2
  for(let i=0;i<chars.length;i++){
    const centre=edge+spans[i]/2
    c.save()
    c.translate(centre,0)
    fn(chars[i],i,centre*ratio,spans[i],ratio)
    c.restore()
    edge+=spans[i]
  }
  c.restore()
  return len*ratio
}
c.lineJoin='round'
if(n===0){
  const write=headline(190)
  write(gradient(0,-155,0,6,[pale,k]),0,-89)
  for(let i=0;i<28;i++){
    const level=6+i*6
    const shift=(2+f*i*1.3)*S(i*1.8-t*3+cursorX*.01)
    windowed(-480,level,960,4.8,()=>{
      c.translate(shift,8)
      c.scale(1,-1)
      c.globalAlpha*=.54*(1-i/28)
      write(k,0,-89)
    })
  }
  path([[-456,4],[456,4]],mid)
  for(let i=0;i<8;i++)box(348*S(6*i+t*.5),10+i*17,20+36*rnd(i),1,0,mid)
}else if(n===1){
  const write=headline(212,770)
  c.rotate(-.06)
  write(pale)
  const span=14+26*f, end=cursorX*.96
  for(let i=0;i<2;i++){
    const yLine=(i?1:-1)*13
    path([[-440,yLine],[440,yLine]],'#12111c88',3)
    for(let xLine=-436;xLine<437;xLine+=span)disc(xLine,yLine,3,dark)
  }
  const thread=[]
  let parity=1
  for(let xLine=-436;xLine<end;xLine+=span){
    thread.push([xLine,parity*13])
    parity*=-1
  }
  thread.push([end,0])
  path(thread,dark,9)
  path(thread,k,5)
  c.strokeStyle=k;c.lineWidth=4;c.beginPath()
  c.moveTo(end,0)
  c.bezierCurveTo(end+100,-74,end-85,-188,end+49,-177+cursorY*.15)
  c.stroke()
}else if(n===2){
  const write=headline(255,620)
  const beam=cursorX*.95
  write('#623f2a',0,4,3)
  write(gradient(0,-112,0,112,['#704938',k,'#fff8db',k,'#885639',k]),0,0,2)
  write(gradient(beam-300,-30,beam+300,80,[k,'#885533',k,pale,k,'#91562e',k]))
  c.globalAlpha*=.35+.65*f
  write(gradient(beam-96,-40,beam+96,0,['#ffffff00','#ffffff20','#fffde5','#ffffff00']))
  for(const side of [-1,1]){
    const px=side*373,py=side*102
    const extent=10+27*f*(.5+.5*S(t*2+side))
    path([[px,py-extent],[px+2,py-2],[px+extent,py],[px+2,py+2],[px,py+extent],[px-2,py+2],[px-extent,py],[px-2,py-2]],k,1,true)
  }
}else if(n===3){
  const write=headline(218,880)
  write(pale)
  const centre=cursorX*.83,radius=85+36*f
  for(let i=-16;i<16;i++){
    const cx=centre+i*radius/16
    const rel=(i+.5)/16
    windowed(cx,-169,radius/16+.26,338,()=>{
      box(cx,-170,radius/16+1,340,0,dark)
      const bow=(1-rel*rel)*f
      c.scale(1,1+bow*.52)
      write(k,rel*radius*bow*.66)
    })
  }
  box(centre-radius,-171,2*radius,342,13,gradient(centre-radius,0,centre+radius,0,['#ffffff45','#ffffff05','#ffffff00','#ffffff25']),k)
  box(centre-radius+10,-155,3,310,1,'#ffffff77')
}else if(n===4){
  const curve=a=>S(a*.006+t*.64+cursorX*.002)*(24+78*f)+a*.045
  const trail=[]
  for(let i=-435;i<=435;i+=5)trail.push([i,curve(i)+93])
  path(trail,soft,5)
  c.setLineDash([5,10]);path(trail,k,2);c.setLineDash([])
  disc(cursorX,curve(cursorX)+93,8,k)
  glyphs(166,695,2,(ch,i,px)=>{
    c.translate(0,curve(px))
    c.rotate(Math.atan((curve(px+1)-curve(px-1))/2))
    c.fillStyle=abs(px-cursorX)<72?k:pale
    c.fillText(ch,0,0)
  })
}else if(n===5){
  const write=headline(220,950,759)
  const dx=cursorX*.00095+.34,dy=.58+cursorY*.001
  c.transform(1,-.14,-.12,1,-10,-16)
  const steps=12+floor(f*37)
  for(let i=steps;i>=1;i--){
    write(i===steps?k:i%6?'#6e3430':'#aa5136',i*dx,i*dy,2)
  }
  write(gradient(0,-115,0,100,[pale,k,'#e38962']))
}else if(n===6){
  path([[-431,-204],[431,-204]],mid,2)
  glyphs(139,750,8,(ch,i,px)=>{
    const swing=(.035+.085*f)*S(t*(1.65+i*.047)+i*.78+cursorX*.004)
    disc(0,-204,4,k)
    c.translate(0,-204)
    c.rotate(swing)
    path([[0,4],[0,127]],'#ffffff66',1.4)
    disc(0,130,4,pale)
    c.fillStyle=abs(px-cursorX)<80?k:pale
    c.fillText(ch,0,205)
  })
}else if(n===7){
  box(-450,-204,900,408,6,'#eee9dc')
  for(const a of [-1,1])for(const b of [-1,1]){
    const px=a*411,py=b*165
    path([[px-10,py],[px+10,py]],dark)
    path([[px,py-10],[px,py+10]],dark)
    c.beginPath();c.arc(px,py,7,0,T);c.strokeStyle=dark;c.stroke()
  }
  c.globalCompositeOperation='multiply'
  const write=headline(218,920,753),sep=5+23*f
  write('#249dce',-sep*cursorX/395,sep*S(t))
  write(k,sep*cursorX/395,-sep*S(t))
  write('#39244499',0,0)
}else if(n===8){
  const write=headline(186,990,705)
  c.transform(1,0,-.24,1,30,0)
  const pull=50+f*85+cursorX*.09
  for(let i=0;i<22;i++){
    const offset=pull*(.3+.7*rnd(31+i))*(.8+.2*S(t*4+i))
    windowed(-475,-85+8*i,930,2+4*rnd(i),()=>write(mid,-offset))
  }
  write(k)
  for(let i=0;i<5;i++)windowed(-460,-60+29*i,920,2.5,()=>write(pale,-pull*.19))
  path([[-407,100],[350,100]],k,3)
  path([[350,100],[326,86],[391,100],[326,114]],k,1,true)
}else if(n===9){
  const orbit=[]
  for(let i=0;i<=56;i++){
    const a=i*T/56
    orbit.push([412*C(a),(.48+.55*f)*204*S(a)+75*C(a)+cursorY*.12])
  }
  path(orbit,soft)
  for(let i=0;i<100;i++){
    const px=880*(rnd(i)-.5),py=472*(rnd(i+190)-.5)
    disc(px,py,1+.7*C(t*1.7+i),i%5?mid:pale)
  }
  headline(183,390,682)(pale)
  for(let i=0;i<3;i++){
    const a=t*.65+cursorX*.002+i*2.1
    const px=412*C(a),py=(.48+.55*f)*204*S(a)+75*C(a)+cursorY*.12
    disc(px,py,18,k+'24')
    disc(px,py,5,k)
    path([[px-16,py],[px+16,py]],pale)
    path([[px,py-16],[px,py+16]],pale)
  }
}else if(n===10){
  const write=headline(202,950,796)
  const span=82
  for(let i=-5;i<5;i++){
    const rise=(9+36*f)*(1+.36*S(t+cursorX*.004))*(i%2?1:-1)
    c.save()
    c.transform(1,rise/span,0,1,0,-rise*(i+.5))
    windowed(i*span,-150,span+.33,300,()=>{
      box(i*span,-150,span+1,300,0,rise>0?k:pale)
      write(dark)
      box(i*span,-150,span+1,300,0,gradient(i*span,0,(i+1)*span,0,rise>0?['#18142c57','#00000000']:['#00000000','#18142c57']))
    })
    c.restore()
  }
}else if(n===11){
  const span=glyphs(139,680,7+(1+cursorX/520)*f*24,ch=>{
    c.fillStyle=pale
    c.fillText(ch,0,0)
  })
  for(const side of [-1,1]){
    const edge=side*(span/2+10)
    path([[edge,-119],[edge,143]],k,2)
    disc(edge,143,5,k)
  }
  path([[-445,143],[445,143]],soft)
  for(let i=-32;i<=32;i++){
    const px=13.75*i
    path([[px,143],[px,i%4?151:163]],abs(px)<span/2?k:soft,1.5)
  }
  type(Math.round(span)+' px',0,-143,21,k,180,500)
}else if(n===12){
  const write=headline(222,880,710)
  for(let i=6;i>=1;i--){
    c.globalAlpha=.97-i*.13
    write(k,i*(2+5*f),i*(2+4*f),1.5)
  }
  c.globalAlpha=1
  write(dark)
  write(pale,0,0,2)
  const edge=cursorX*1.25
  c.beginPath();c.moveTo(-520,-170);c.lineTo(edge+69,-170)
  c.lineTo(edge-69,170);c.lineTo(-520,170);c.clip()
  write(k)
}else if(n===13){
  const shift=cursorX*.25*f
  type(text,-101+shift,-96,183,pale,556,875)
  type(words[1]||text,101-shift,86,183,k,556,875)
  for(const s of [-1,1]){
    c.save();c.translate(s*(331-shift),-s*93);c.rotate(.15*S(t)+PI*(s<0))
    path([[-50,0],[50,0]],pale,10)
    path([[6,-44],[50,0],[6,44]],pale,10)
    c.restore()
  }
  path([[-422,-4],[422,-4]],mid)
}else if(n===14){
  glyphs(178,825,5,(ch,i,px,span)=>{
    const proximity=exp(-(((px-cursorX)/146)**2))
    const angle=(.26+f*.97)*proximity+.1*S(t+i)
    c.translate(0,-19*proximity)
    const side=span*.25*S(angle)
    const width=span*C(angle)
    box(-width/2-side,-122,side+4,244,2,mid)
    c.scale(C(angle),1)
    box(-span/2+1,-122,span-2,244,6,i%2?k:pale)
    c.fillStyle=dark
    c.fillText(ch,0,0)
  })
}else if(n===15){
  const write=headline(320,560,530)
  const scan=cursorX*(.2+.48*f)
  for(const base of [-163,-93,83,154]){
    path([[-397,base],[397,base]],soft)
    for(const side of [-1,1])disc(side*396,base,3,k)
  }
  write(pale)
  c.save()
  disc(scan,0,104,dark);c.clip()
  c.translate(-.32*scan,0)
  c.scale(1.32,1.32)
  write(k)
  c.restore()
  c.beginPath();c.arc(scan,0,104,0,T);c.strokeStyle=k;c.lineWidth=2;c.stroke()
  path([[scan,-206],[scan,206]],mid)
}else if(n===16){
  const write=headline(186,930)
  write(k,0,0,3)
  c.globalCompositeOperation='source-atop'
  box(-455,-155,910,310,0,gradient(0,-155,0,155,[k,dark,k]))
  for(let i=-13;i<=13;i++){
    const vein=[]
    for(let j=-460;j<=460;j+=6){
      const phase=j*.018+i*.095+t*.6+cursorX*.002
      vein.push([j,i*12+24*S(phase)+15*S(phase*2.2)+6*C(j*.08+t)])
    }
    path(vein,i%4===0?pale:k,1+f*4*rnd(20+i))
  }
  c.globalCompositeOperation='source-over'
  write(pale,0,0,1.4)
}else if(n===17){
  c.rotate(-.085)
  box(-411,-137,601,274,14,k)
  type(text,-111,0,143,dark,526,910)
  const tilt=.04+.13*cursorX/500
  c.save();c.translate(195,-137);c.rotate(-tilt)
  box(0,0,205,274,12,pale)
  c.translate(107,137);c.rotate(PI/2)
  type(words[1]||text,0,0,78,dark,226,740)
  c.restore()
  for(let i=-6;i<=6;i++){
    const d=5+6*f
    disc(192,i*21,d*(1+.24*C(i*.86-t*4)),dark)
    for(const xLine of [-385,374])disc(xLine,i*20,d*.44,dark)
  }
}else if(n===18){
  const write=headline(224,870)
  const sunX=cursorX*.51,sunY=46*S(t*.89)+cursorY*.14
  write(pale)
  c.save()
  disc(sunX,sunY,124+68*f,gradient(0,-200,0,216,[pale,k,'#bf5d53']))
  c.clip()
  write('#322039')
  for(let i=0;i<13;i++)box(-500,88+10*i,1000,1+i*.43,0,dark)
  c.restore()
}else{
  glyphs(154,820,42,(ch,i,px,span)=>{
    const rise=(36+78*f)*exp(-(((px-cursorX)/104)**2))
    c.translate(0,47-rise);c.rotate(rise*.0012*(i%2?1:-1))
    box(-span/2+5,-88,span-10,200,16,'#563851')
    box(-span/2+5,-98,span-10,200,16,i%2?pale:k)
    box(-span/2+13,-90,span-26,184,10,null,'#12121b66')
    c.fillStyle=dark;c.fillText(ch,0,0)
  })
}
