const labels = words.length ? words : [text]
const count = labels.length
const fraction = i => count === 1 ? .5 : i / (count - 1)
const step = 856 / count
const column = i => (i + .5) * step - 428
const row = i => (i + .5) * 462 / count - 231
const cycle = t * .42
const target = hasFocus ? focusIndex : hoverIndex >= 0 ? hoverIndex : chosen
const selected = target >= 0 ? min(count-1,target) : floor(fract(cycle/count)*count)
const emphasis = i => target >= 0 ? Number(i===selected) :
  max(0, 1 - abs(i-selected)) * (.78+.22*S(PI*fract(cycle)))
const accentInk = parseInt(k.slice(1,3),16)*.3 + parseInt(k.slice(3,5),16)*.59 + parseInt(k.slice(5),16)*.11 > 143 ? dark : pale
const seal = (X,Y,r,colour,weight=2,start=0,end=T) => {
  c.beginPath()
  c.arc(X,Y,r,start,end)
  c.strokeStyle=colour
  c.lineWidth=weight
  c.stroke()
}
const hit = (i,X,Y,width,height) => hotspot(i,X,Y,width,height)
const caption = (i,X,Y,width,size=25,colour=pale) => type(labels[i],X,Y,size,colour,width,i===selected?700:510)
const number = i => String(i+1).padStart(2,'0')
const each = fn => labels.forEach((label,i)=>fn(i,column(i),emphasis(i)))
const line = (a,b,colour,width=2) => path([a,b],colour,width)
c.lineCap='round'
c.lineJoin='round'
switch(n){
 case 0: {
  const valley = 32+66*f
  let last=[-432,-valley]
  each((i,X,e)=>{
    const Y = i%2 ? valley : -valley
    const bend = (X+last[0])/2
    path([last,[bend-16,last[1]],[bend+16,Y],[X,Y]],k,8)
    last=[X,Y]
  })
  line(last,[432,last[1]],k,8)
  each((i,X,e)=>{
    const Y=i%2?valley:-valley, direction=i%2?1:-1
    disc(X,Y,17,dark)
    seal(X,Y,14,pale,4)
    disc(X,Y,4+5*e,k)
    if(e)seal(X,Y,25+5*S(4*t),mid,3)
    caption(i,X,Y+direction*54,step-10,27,e?k:pale)
    hit(i,X,Y+direction*17,step-5,113)
  })
  const train=fract(t*.19)*864-432
  const j=clamp(floor((train+428)/step),0,count-1)
  const Y=(j%2?1:-1)*valley
  const edge=step/2-abs(train-column(j))
  const grade=(j>0&&train<column(j)||j<count-1&&train>column(j))?clamp(edge/16):1
  box(train-12,Y*grade-7,24,14,5,pale,dark)
  break
 }
 case 1:
  box(-448,-202,896,404,32,'#18191f','#ffffff38')
  each((i,X,e)=>{
    const width=min(step-22,125)
    const energy=(.32+.67*e)*(.71+.28*S(3*t+i)+.16*C(t*7+2*i))
    for(let j=0;j<17;j++){
      const lit=j<3+energy*(8+6*f)
      box(X-width/2,97-j*15,width,10,2,lit?(j>13?pale:k):'#31333d')
    }
    caption(i,X,154,step-14,25,e?k:pale)
    disc(X,-166,6,e?k:'#50515e')
    hit(i,X,0,step-8,366)
  })
  break
 case 2:
  each((i,X,e)=>{
    const r=min(113,step*.52),Y=(i%2?1:-1)*87
    c.save()
    c.translate(X,Y)
    c.rotate((i%2?-1:1)*(.04+f*.31)+.05*S(t+i))
    const col=e?k:'#c6c1b6'
    disc(0,0,r,'#24232a')
    seal(0,0,r,col,3)
    seal(0,0,r-8,col,1)
    for(let j=0;j<28;j++){
      const a=T*j/28+t*.16
      disc((r-17)*C(a),(r-17)*S(a),1.6,col)
    }
    box(-r-6,-22,2*r+12,44,2,e?k:'#24232a',col)
    caption(i,0,0,2*r-6,24,e?accentInk:col)
    type(number(i),0,r*.58,16,col)
    path([[-9,-r*.55],[-2,-r*.49],[10,-r*.67]],col,3)
    c.restore()
    if(e)seal(X,Y,r+9+3*S(3*t),soft,4)
    hit(i,X,Y,2*r,2*r)
  })
  break
 case 3:
  each((i,X,e)=>{
    const height=98+(1+S(i*13+1))*(40+53*f)+46*e
    const width=step-12
    box(X-width/2,126-height,width,height,5,gradient(X,126-height,X,126,[e?k:'#56576c','#1d1e2d']))
    const panes=floor(width/22)
    for(let j=0;j<panes;j++)for(let level=0;level<floor((height-14)/22);level++){
      box(X+(j-(panes-1)/2)*21-5,103-level*22,10,12,1,C(i+level+j*17+t)>.34?(e?pale:mid):'#14152194')
    }
    caption(i,X,164,width,24,e?k:pale)
    hit(i,X,151-height/2,width,height+51)
  })
  line([-430,127],[430,127],pale)
  break
 case 4:
  each((i,X,e)=>{
    const a=(fraction(i)-.5)*(1.22+f*.88)
    const len=291+36*e+6*S(2*t+i)
    c.save()
    c.translate(0,186)
    c.rotate(a)
    const width=min(100,313*(1.22+.88*f)/max(1,count-1)-6)
    path([[0,0],[-width/2,-len],[width/2,-len]],e?k:gradient(0,0,0,-len,[dark,mid]),1,true)
    line([0,-24],[0,34-len],e?accentInk:pale,1.5)
    disc(0,16-len,5,e?accentInk:pale)
    c.restore()
    const A=(len+34)*S(a),B=186-(len+34)*C(a)
    caption(i,A,B,min(step-4,112),23,e?k:pale)
    hit(i,A,B, min(step,124),78)
  })
  disc(0,186,16,pale)
  disc(0,186,7,dark)
  break
 case 5:
  each((i,X,e)=>{
    const Y=row(i)
    line([-421,Y+185/count],[421,Y+185/count],'#ffffff33',1)
    type(number(i),-372,Y,min(53,295/count),e?k:'#93919c',90,400)
    caption(i,-143+e*17,Y,312,min(43,255/count))
    for(let j=0;j<18;j++)disc(52+j*16,Y+2,1.5+e*(.5+3*f)*(.5+.5*C(t*4-j*.6)),e?k:'#777582')
    type('↗',379+e*9,Y-4*e,32,e?k:pale)
    hit(i,0,Y,842,418/count)
  })
  break
 case 6:
  each((i,X,e)=>{
    const Y=row(i),height=min(87,389/count)
    box(-401,Y-height/2,802,height,7,'#1c1f26','#40434d')
    type(number(i),-339,Y,height*.51,k)
    caption(i,0,Y,495,height*.55)
    const flap=height*(.15+.29*f)*(.82+.18*C(t*4+i))
    box(-256,Y-height/2,512,flap,4,e?soft:'#ffffff09')
    line([-400,Y],[400,Y],'#05070c88',1.5)
    for(let j=0;j<3;j++)disc(299+26*j,Y,6,e&&C(t*4-j)>-.7?k:'#474a53')
    hit(i,0,Y,802,height)
  })
  break
 case 7:
  each((i,X,e)=>{
    const height=114+fraction(i)*(94+145*f)
    box(X-step/2+2,169-height,step-4,height,5,e?k:gradient(0,169-height,0,169,[mid,soft]))
    type(number(i),X,206,18,e?k:pale)
    caption(i,X,210-height,step-15,25,e?accentInk:pale)
    if(e){
      const bounce=abs(S(t*3))
      disc(X,134-height-33*bounce,17,pale)
      box(X-13,155-height,26,4,2,mid)
    }
    hit(i,X,169-height/2,step-4,height)
  })
  break
 case 8:
  each((i,X,e)=>{
    const width=min(207,step-7),r=width*.45
    const Y=-18-e*(38+78*f)
    disc(X,Y,r,'#1a1922')
    for(let j=0;j<7;j++)seal(X,Y,r*(1-j*.09),'#ffffff38',1)
    seal(X,Y,r*.75,k,4,t+i,t+i+1)
    disc(X,Y,r*.31,k)
    disc(X,Y,4,dark)
    box(X-width/2,-35,width,width,5,gradient(X,-35,X,170,[e?k:'#494654','#1a1920']),'#ffffff44')
    type(number(i),X,width*.29-35,width*.32,pale)
    caption(i,X,width*.72-35,width-14,24)
    hit(i,X,0,width,355)
  })
  break
 case 9: {
  const cols=count<5?2:3,rows=Math.ceil(count/cols),height=416/rows
  each((i,X,e)=>{
    const j=floor(i/cols),span=min(cols,count-j*cols)
    const width=820/span,A=width*((i%cols)-(span-1)/2),B=(j-(rows-1)/2)*height
    const rise=e*(3+12*f)+3*S(t+i)
    box(A-width/2+6,B-height/2+9,width-12,height-15,15,'#16151d',mid)
    const top=B-height/2+2-rise
    box(A-width/2+6,top,width-12,height-15,15,e?k:'#33313a','#ffffff31')
    type(number(i),A-width/2+39,top+25,16,e?accentInk:k)
    caption(i,A,B-rise,width-52,32,e?accentInk:pale)
    hit(i,A,B-rise,width-12,height-15)
  })
  break
 }
 case 10: {
  const wave=(X,j)=>20+j*12+(21+27*f)*S(.012*X+t*1.2-j*.22)+12*C(.021*X-t)
  for(let j=0;j<12;j++){
    const points=[]
    for(let X=-443;X<=444;X+=4)points.push([X,wave(X,j)])
    path(points,j===0?k:soft,2)
  }
  each((i,X,e)=>{
    const Y=wave(X,0)
    line([X,Y-69],[X,Y],pale,3)
    path([[X-19,Y],[X-12,Y-33],[X+12,Y-33],[X+19,Y]],e?k:pale,1,true)
    disc(X,Y-70,8,k)
    if(e)seal(X,Y-70,17+6*S(t*3),mid)
    caption(i,X,Y-110,step-8,24,e?k:pale)
    hit(i,X,Y-55,step-6,152)
  })
  break
 }
 case 11:
  each((i,X,e)=>{
    const Y=row(i)
    const angle=t*.5+i*T/count
    const A=182+(81+65*f)*C(angle),B=(107+57*f)*S(angle)
    c.beginPath()
    c.moveTo(-135,Y)
    c.bezierCurveTo(34,Y,12,-Y,A,B)
    c.strokeStyle=e?k:soft
    c.lineWidth=e?6:2
    c.stroke()
    disc(A,B,e?14:6,e?k:pale)
    disc(-135,Y,5,e?k:pale)
    caption(i,-289,Y,245,min(37,200/count),e?k:pale)
    hit(i,-278,Y,298,404/count)
  })
  break
 case 12:
  each((i,X,e)=>{
    const width=min(step-9,157)
    const height=292+35*S(i*3.2+1)+e*(18+74*f)+4*C(t*2+i)
    const left=X-width/2
    box(left,186-height,width,height,9,e?k:gradient(left,0,left+width,0,['#302e3b','#595464','#302e3b']))
    for(const y of [205-height,212-height,161,168])line([left+6,y],[left+width-6,y],e?accentInk:mid)
    c.save()
    c.translate(X,186-height*.5)
    c.rotate(-PI/2)
    caption(i,0,0,height-82,33,e?accentInk:pale)
    c.restore()
    hit(i,X,186-height/2,width,height)
  })
  line([-436,189],[436,189],pale,4)
  break
 case 13:
  box(-397,-198,794,396,15,'#20282a',mid)
  line([0,-198],[0,198],mid)
  seal(0,0,47+42*f,mid)
  for(const sign of [-1,1]){
    box(sign*323-72,-82,144,164,0,null,mid)
    seal(sign*250,0,58,mid)
  }
  each((i,X,e)=>{
    const Y=(i%2?1:-1)*101
    const radius=28+9*e
    if(i){
      c.setLineDash([9,12])
      c.lineDashOffset=-t*33
      line([column(i-1),-Y],[X,Y],soft,3)
      c.setLineDash([])
    }
    disc(X,Y,radius,e?k:dark)
    seal(X,Y,radius,k)
    type(number(i),X,Y,20,e?accentInk:pale)
    caption(i,X,Y*1.61,step-6,23)
    hit(i,X,Y*1.1,step-6,137)
  })
  break
 case 14:
  each((i,X,e)=>{
    const width=min(277,step-15)
    box(X-width/2,-179,width,291,2,'#ede9df')
    c.save()
    c.beginPath()
    c.rect(X-width/2+12,-167,width-24,267)
    c.clip()
    const radius=width*(.29+.19*f+.04*e)
    const A=X+width*.13*S(.8*t+i)
    if(!photo(i,X-width/2+12,-167,width-24,267)){
      for(let j=0;j<10;j++)disc(A,-31+37*C(t+i),radius*(1.5-j*.134),j%2?k:dark)
    }
    c.restore()
    caption(i,X,155,width,26,e?k:pale)
    if(e)line([X-width*.32,188],[X+width*.32,188],k,4)
    hit(i,X,0,width,375)
  })
  break
 case 15: {
  const span=2.28+f*.68
  const angle=i=>-PI/2+span*(fraction(i)-.5)
  seal(0,144,272,soft,3,angle(0),angle(count-1))
  for(let j=0;j<=64;j++){
    const a=-PI/2+span*(j/64-.5)
    line([240*C(a),144+240*S(a)],[257*C(a),144+257*S(a)],mid)
  }
  const pointer=angle(selected)+.026*S(t*4)
  line([0,144],[246*C(pointer),144+246*S(pointer)],k,5)
  disc(0,144,17,k)
  each((i,X,e)=>{
    const a=angle(i)
    disc(272*C(a),144+272*S(a),e?13:7,e?k:pale)
    const A=343*C(a),B=144+343*S(a)
    caption(i,A,B,min(155,step-7),24,e?k:pale)
    hit(i,A,B,min(165,step),90)
  })
  break
 }
 case 16:
  box(-440,-188,880,182,24,'#292a30','#ffffff3a')
  each((i,X,e)=>{
    caption(i,X,-143,step-10,26,e?k:pale)
    seal(X,-69,31,e?k:'#999ba5',4)
    disc(X,-69,24,'#101117')
    disc(X,-69,9,e?k:'#5a5a60')
    hit(i,X,-96,step-6,157)
  })
  for(const [width,colour] of [[21,'#131215'],[14,k]]){
    c.beginPath()
    c.moveTo(-276,220)
    c.bezierCurveTo(-210,25-80*f,column(selected)+90*S(t),305,column(selected),-65)
    c.strokeStyle=colour
    c.lineWidth=width
    c.stroke()
  }
  box(column(selected)-13,-77,26,61,8,'#dbdbe4')
  break
 case 17:
  for(let j=0;j<18;j++){
    const points=[]
    for(let a=0;a<=T+.05;a+=.05){
      const r=(.15+j*.049)*(1+(.08+f*.08)*C(5*a+.3*t)+.09*S(a*3-.4*t))
      points.push([343*r*C(a),176*r*S(a)])
    }
    path(points,'#ffffff24',1.5)
  }
  each((i,X,e)=>{
    const Y=101*S(i*2.1+1)
    if(i)line([column(i-1),101*S((i-1)*2.1+1)],[X,Y],mid,4)
    disc(X,Y,15,dark)
    seal(X,Y,14,e?k:pale,4)
    if(e)disc(X,Y,6,k)
    box(X-step*.44,Y-68,step*.88,38,9,e?k:dark)
    caption(i,X,Y-49,step*.82,22,e?accentInk:pale)
    hit(i,X,Y-23,step-4,115)
  })
  break
 case 18:
  line([-438,-173],[438,-173],mid,5)
  each((i,X,e)=>{
    const width=min(step-15,211),lift=(12+30*f)*C(1.8*t+i)
    const col=e?k:gradient(X,-160,X,147,['#615e72','#282833'])
    path([[X-width/2,-169],[X+width/2,-169],[X+width/2+lift*.34,109],[X+lift,186],[X-width/2+lift*.34,109]],col,1,true)
    for(const y of [-127,-117])line([X-width*.39,y],[X+width*.39,y],e?accentInk:k)
    caption(i,X+lift*.15,-21,width-13,24,e?accentInk:pale)
    type(number(i),X+lift*.29,58,32,e?accentInk:k)
    hit(i,X,0,width,347)
  })
  break
 case 19:
  line([-281,-221],[-281,221],mid,3)
  each((i,X,e)=>{
    const Y=row(i)
    for(let tick=0;tick<4;tick++)line([-281,Y+tick*96/count],[-281+(tick?12:37),Y+tick*96/count],tick?soft:k,2)
    if(e){
      disc(-281,Y,11,k)
      seal(-281,Y,18+14*f+2*S(t*4),mid)
      box(-187,Y-183/count,509,366/count,9,soft)
    }
    caption(i,6,Y,315,min(57,219/count)*(1+e*.22),e?k:pale)
    type(number(i),272,Y,22,e?k:'#b3b0c0',69,420)
    hit(i,21,Y,689,409/count)
  })
  break
}
