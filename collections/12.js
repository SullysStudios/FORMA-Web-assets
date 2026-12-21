const cycle=fract(t/5.4)
// Start the first real activation from the visible side of the demonstration.
if(!manual){
  flip=clamp(min((cycle-.18)*6,(.91-cycle)*6))
  light=Number(flip>=.5)
}
const state=ease(clamp(flip))
const onState=state>=.5
const goal=onState?(words[1]||text):text
const phase=4*state*(1-state)
const lightTint=(parseInt(k.slice(1,3),16)*.3+parseInt(k.slice(3,5),16)*.59+parseInt(k.slice(5),16)*.11)>145
const over=lightTint?dark:pale
const white='#f7f6fd'
const surface='#23232d'
const edge='#ffffff39'
const enter=hoverIndex===0 || hasFocus
const depth=down&&enter?6:0
const action=(width,height,X=0,Y=0)=>hotspot(0,X,Y,width,height)
const title=(X,Y,limit=300,colour=white,sz=37)=>{
  type(goal,X,Y+phase*4,sz*(1-phase*.07),colour,limit,610)
}
const bar=(X,Y,width,height,colour,rad=height/2)=>box(X-width/2,Y-height/2,width,height,rad,colour)
const stroke=(pts,colour=white,width=5)=>path(pts,colour,width)
const arc=(X,Y,r,a,b,colour,width=5)=>{
  c.beginPath()
  c.arc(X,Y,r,a,b)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
const panel=(width,height,radius,colour=surface,Y=0)=>{
  box(-width/2+1,Y-height/2+13-depth,width,height,radius,'#00000050')
  box(-width/2,Y-height/2,width,height,radius,colour,enter?k:edge)
}
const check=(X,Y,sz,colour)=>stroke([[X-sz,Y],[X-sz*.24,Y+sz*.65],[X+sz,Y-sz*.7]],colour,sz*.27)
const magnification=1.12*(enter&&!down?1.04:1)
c.scale(magnification,magnification)
c.translate(0,depth+2*S(t*2.5))
c.lineCap='round'
c.lineJoin='round'
switch(n){
 case 0:{
  panel(494,144,22)
  const tip=31+state*(76+f*57)
  bar(-148,-38,96,13,dark)
  path([[-181,-38],[-115,-38],[-115,tip],[-148,tip-26],[-181,tip]],gradient(0,-38,0,tip,[k,pale,k]),1,true)
  if(onState)check(-148,13,16,dark)
  title(54,0,307)
  action(494,144)
  break
 }
 case 1:
  panel(562,142,71)
  disc(-203,0,53,k)
  if(onState){
    for(const side of [-1,1])bar(-203+side*10,0,11,40,over)
  }else path([[-214,-22],[-214,22],[-180,0]],over,1,true)
  title(-53,0,166)
  for(let j=0;j<18;j++){
    const amp=(.1+state*.9)*abs(S(j*1.7+t*5)*C(j*.14+t*2))
    bar(52+10*j,0,6,10+amp*(37+44*f),j<18*state?k:'#888895')
  }
  action(562,142)
  break
 case 2:{
  const lift=(28+44*f)*phase
  panel(485,146,26)
  box(-205,-47,103,101,11,'#fbf8f0')
  box(-205,-47,103,26,7,k)
  for(let i=0;i<2;i++)bar(-176+i*44,-48,8,23,surface)
  if(onState)check(-153,15,21,dark)
  else stroke([[-173,16],[-133,16]],dark)
  if(!onState)stroke([[-153,-4],[-153,36]],dark)
  path([[-204,-20],[-103,-20],[-103,-20-lift],[-154,-20-lift*.88],[-204,-20-lift*.67]],'#e4e0dc',1,true)
  title(51,0,255)
  action(485,146)
  break
 }
 case 3:{
  const position=-183+366*state
  panel(524,144,72,'#f1eddb')
  c.save()
  c.beginPath()
  c.roundRect(-262,-72,524,144,72)
  c.clip()
  box(-270,-76,position+270,152,0,'#16192e')
  c.restore()
  disc(position,0,55,onState?k:'#ffa64c')
  if(onState)disc(position-22, -14,32+f*11,'#16192e')
  else for(let j=0;j<10;j++){
    const a=j*T/10+t*.6
    disc(position+(36+9*f)*C(a),(36+9*f)*S(a),3,dark)
  }
  title(onState?-61:61,0,244,onState?white:dark)
  action(524,144)
  break
 }
 case 4:{
  const gap=9+34*(1-state)
  for(const side of [-1,1]){
    const X=side*(123+gap/2)
    box(X-123,-84,246,168,12,gradient(X,-84,X,84,[k,'#977258']),'#ffffff5c')
    bar(X,-54,241,2,'#5139289c')
    stroke([[X-61,55],[X+61,55]],'#5c4435',2)
  }
  bar(0,0,(30+f*82)*state,179,'#ffefca',3)
  bar(0,0,344,81,dark,8)
  title(0,0,295)
  action(532,178)
  break
 }
 case 5:{
  panel(545,144,31)
  const d=18+14*f
  for(const sign of [-1,1]){
    const Y=sign*d,tail=Y*(1-2*state),colour=sign<0?k:white
    c.beginPath()
    c.moveTo(-229,Y)
    c.bezierCurveTo(-141,Y,-211,tail,-119,tail)
    c.strokeStyle=colour
    c.lineWidth=6
    c.stroke()
    stroke([[-132,tail-13],[-119,tail],[-132,tail+13]],colour)
  }
  title(68,0,295)
  action(545,144)
  break
 }
 case 6:{
  panel(481,197,48,gradient(0,-104,0,103,['#383842','#191920']))
  const rot=PI*(1.26+state*(.36+.25*f))
  for(let j=0;j<=24;j++){
    const angle=PI+.041*PI*j
    stroke([[-126+61*C(angle),18+61*S(angle)],[-126+74*C(angle),18+74*S(angle)]],angle<=rot?k:'#777887',3)
  }
  stroke([[-126,18],[-126+54*C(rot),18+54*S(rot)]],k,6)
  disc(-126,18,12,white)
  disc(-126,18,6,dark)
  bar(-126,51,123,3,mid)
  title(82,0,222)
  action(481,197)
  break
 }
 case 7:
  for(let i=3;i>0;i--){
    const d=(19+f*20)*state*i
    c.save()
    c.translate(i*17*state,-i*13-d)
    c.rotate(.018*state*i)
    panel(474-i*21,123,25,gradient(-200,0,200,0,['#393644',mid]))
    for(let j=0;j<3;j++)bar(36+j*43,-44,33,5,'#ffffff99')
    c.restore()
  }
  panel(480,127,28,k)
  disc(-180,0,25,over)
  for(let j=-1;j<=1;j++)disc(-180+j*11,0,3,k)
  title(32,0,306,over)
  action(480,127)
  break
 case 8:{
  panel(566,207,30)
  bar(0,-31,508,104,dark,15)
  if(onState)type(words[2]||'••••',0,-31,42,k,430,560)
  else for(let j=0;j<6;j++)disc((j-2.5)*(38+f*36),-31-14*phase,10,k)
  title(0,62,273,pale,26)
  if(onState)bar(0,81,86+94*f,2,k)
  action(566,207)
  break
 }
 case 9:
  for(let i=-3;i<=3;i++){
    c.save()
    c.globalAlpha=.55*(1-state*(.45+.55*f))
    for(const side of [-1,1])bar(side*(333+state*53),i*29,110+39*S(i+side),8,k)
    c.restore()
  }
  panel(421,134,15)
  title(0,0,333)
  for(const side of [-1,1])bar(0,side*(44+phase*11),84+state*199,3,k)
  action(421,134)
  break
 case 10:{
  panel(449,157,80)
  const radius=28+18*f
  for(const side of [-1,1]){
    c.save()
    c.translate(-144,0)
    c.rotate((side===1?0:PI)+state*t*2)
    arc(0,0,radius,-.7,1.32+state*.5,k,6)
    stroke([[radius*.96,-radius*.16],[radius*.76,-radius*.66],[radius*.3,-radius*.49]],k)
    c.restore()
  }
  disc(-144,0,8,onState?k:'#62656f')
  title(57,0,249)
  action(449,157)
  break
 }
 case 11:{
  const width=382+state*(80+112*f)
  panel(width,123,63,k)
  const X=71-width/2
  disc(X,0,43,over)
  bar(X,0,41,5,k)
  bar(X,0,5,41*(1-state),k)
  title(52,0,width-162,over)
  action(width,123)
  break
 }
 case 12:{
  panel(516,166,32)
  const r=19+f*26
  for(const side of [-1,1]){
    const X=-144+side*49*C(state*PI),Y=side*r*S(state*PI)
    disc(X,Y,20,side===1?k:pale)
    if(side===1)disc(X,Y,8,over)
  }
  const sign=onState?-1:1
  stroke([[-159,0],[-129,0]],k,4)
  stroke([[-144,10],[-144+sign*15,0],[-144,-10]],k,4)
  title(82,0,272)
  action(516,166)
  break
 }
 case 13:{
  panel(491,167,24)
  const d=34+(12+f*12)*state
  for(const a of [-1,1])for(const b of [-1,1]){
    stroke([[-143+a*(d-17),b*d],[-143+a*d,b*d],[-143+a*d,b*(d-17)]],white,4)
  }
  bar(-143,0,1.34*d,1.14*d,k,4)
  title(70,0,270)
  action(491,167)
  break
 }
 case 14:{
  const stub=52+state*(61+62*f)
  box(-162,-39-stub,324,stub+14,6,'#f7f0d4')
  for(let j=0;j<23;j++)bar((j-11)*11,-13-stub,3+j%5,27,dark,0)
  if(onState)check(0,-78,17,dark)
  panel(515,138,28,k,25)
  for(const side of [-1,1]){
    for(let j=0;j<7;j++)disc(185*side,25+(j-3)*17,3,over)
    disc(257*side,25,18,dark)
  }
  title(0,25,322,over)
  action(515,138,0,25)
  break
 }
 case 15:{
  panel(548,172,25)
  box(-248,-58,139,116,10,dark,edge)
  const width=28+state*(43+41*f)
  box(-248,-58,width,116,9,k)
  for(let j=-1;j<=1;j++)disc(-233,16*j,3,over)
  title(79,0,282)
  action(548,172)
  break
 }
 case 16:
  panel(528,142,29)
  for(let j=0;j<5;j++){
    const height=16+(9+11*f)*j
    bar(-215+j*21,45-height/2,13,height,j<2+state*3?k:'#575862')
  }
  title(68,0,273)
  action(528,142)
  break
 case 17:{
  panel(522,173,39)
  stroke([[-200,22],[-200,45],[-113,45],[-113,22]],k)
  const Y=-18+(25+f*28)*phase
  if(onState)check(-157,Y,24,k)
  else{
    stroke([[-157,Y-26],[-157,Y+22]],white)
    stroke([[-175,Y+4],[-157,Y+22],[-139,Y+4]],white)
  }
  title(70,0,277)
  action(522,173)
  break
 }
 case 18:{
  panel(509,162,28)
  const d=24+f*15
  for(let j=0;j<2;j++)bar(-145+(phase*24),d*(j-1+state),102,13,'#858593')
  bar(-145-phase*14,d*(1-2*state),102,19,k)
  title(72,0,260)
  action(509,162)
  break
 }
 case 19:{
  panel(502,156,78)
  const points=[],position=fract(t*(.35+f*.6))
  for(let j=0;j<=64;j++){
    const a=(j/64)*T
    points.push([-164-51*C(a*.5*(1+state)),31*S(a)*(1+state)*.5])
  }
  stroke(points,k,6)
  const [X,Y]=points[floor(position*64)]
  disc(X,Y,11,pale)
  title(61,0,241)
  action(502,156)
  break
 }
}
