// A continuous illustration and three editable chapter lines, all seekable.
const q=clamp(o.reverse?1-p:p)
const stage=(a,b)=>ease(clamp((q-a)/(b-a)))
const first=stage(0,.56), last=stage(.49,1)
const coal='#10141e',milk='#f7f3ee',slate='#344154',muted='#bfc9d8'
const L=max(620,w/2),B=max(380,h/2)
const paint=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(a,b,d,e)}
const poly=(pts,col)=>path(pts,col,1,true)
function ring(a,b,r,col,size=2){
 c.beginPath()
 c.arc(a,b,r,0,T)
 c.strokeStyle=col
 c.lineWidth=size
 c.stroke()
}
function line(a,b,d,e,col,size=2){path([[a,b],[d,e]],col,size)}
function swing(a,b,angle,fn){
 c.save()
 c.translate(a,b)
 c.rotate(angle)
 fn()
 c.restore()
}
function hatch(a,b,d,count,col){
 for(let i=0;i<count;i++)paint(a,b+i*8,i===count-1?d*.64:d,2.6,col)
}
function trace(pts,amount,col,width){
 const v=clamp(amount)*(pts.length-1)
 const u=floor(v)
 const partial=pts.slice(0,u+1)
 if(u+1<pts.length)partial.push(pts[u].map((z0,j)=>z0+(v-u)*(pts[u+1][j]-z0)))
 path(partial,col,width)
 return partial[partial.length-1]
}
function oval(a,b,rx,ry,col){
 c.beginPath()
 c.ellipse(a,b,rx,ry,0,0,T)
 c.fillStyle=col
 c.fill()
}
paint(-L,-B,L*2,B*2,gradient(-360,-220,455,310,[coal,'#1b2232','#151721']))
c.lineCap='round'
c.lineJoin='round'
c.save()
c.translate(206+mx*.032,my*.027)
c.beginPath()
c.rect(-264,-267,528,534)
c.clip()
for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++)disc(i*31,j*31,1,'#d8ebff29')
switch(n){
 case 0:{
  const gap=21+first*(25+26*f)
  for(let i=0;i<6;i++){
   const a=(i-2.5)*gap
   const d=114-38*S(i*.7)
   oval(a,0,26,d,gradient(a-25,0,a+26,0,[slate,k+'8a',milk+'af',slate]))
   c.strokeStyle=k
   c.lineWidth=3
   c.stroke()
  }
  c.globalAlpha=.16+.84*last
  for(let i=-2;i<=2;i++)path([[-244,i*36],[0,i*36],[215,0]],k,1.8)
  paint(215,-104,3,208,milk)
  break
 }
 case 1:{
  for(let i=0;i<14;i++){
   const pts=[]
   for(let j=0;j<=60;j++){
    const a=j*T/60,d=35+i*17+18*S(a*5+i*.4)
    pts.push([-107+d*C(a),-88+d*S(a)])
   }
   path(pts,'#98cbb54d',1.6)
  }
  const river=Array.from({length:73},(_,i)=>[-104+i*3+S(i*.16)*(38+45*f),-230+i*6])
  path(river,slate,10)
  for(let i=1;i<4;i++){
   const [a,b]=river[i*17]
   trace([[a-140,b-75],[a-63,b-69],[a-50,b-24],[a,b]],stage(.2*i,.2*i+.21),k,4)
  }
  const tip=trace(river,q,k,9)
  disc(...tip,10,milk)
  break
 }
 case 2:{
  for(const sign of [-1,1]){
   c.save()
   c.scale(sign,1)
   c.translate((1-first)*(46+21*f),0)
   poly([[0,-119],[34,-162],[95,-123],[111,177],[0,177]],k)
   poly([[94,-123],[156,-64],[181,127],[127,143],[106,-32]],first>.94?k:slate)
   poly([[0,-119],[34,-162],[61,-96],[6,-66]],milk)
   line(10,-48,11+f*13,176,coal,2)
   box(37,44,53,52,4,coal+'49',milk)
   c.restore()
  }
  for(let i=0;i<7*last;i++)disc(0,-42+i*32,4,coal)
  break
 }
 case 3:{
  disc(-120,326,215,gradient(-150,130,-150,275,[k,slate,coal]))
  const d=39+48*f
  disc(111,-111,d,milk)
  for(let i=0;i<7;i++)disc(111+d*.61*C(i),-111+d*.55*S(i),5+11*rnd(i),slate+'38')
  const pts=Array.from({length:81},(_,i)=>{
   const v=i/80
   const a=(v-.49)*T*1.25+PI
   return v<.49?[-120+(111-d-36+120)*v/.49,111-222*v/.49]:[111+(d+36)*C(a),-111+(d+36)*S(a)]
  })
  path(pts,soft,2)
  const tip=trace(pts,q,k,3)
  disc(...tip,11,milk)
  ring(...tip,16,k)
  break
 }
 case 4:{
  for(let i=-2;i<=2;i++)line(-221,82*i,221,82*i,mid,1)
  c.font=font(384,400+floor(first*(300+184*f)))
  c.textBaseline='middle'
  c.textAlign='center'
  c.lineWidth=2+f*3
  c.strokeStyle=k
  const glyph=Array.from(text)[0]||'A'
  c.strokeText(glyph,0,9,390)
  c.globalAlpha=first
  c.fillStyle=k
  c.fillText(glyph,0,9,390)
  c.globalAlpha=last
  line(-174,169,174,169,milk,4)
  for(let i=-8;i<=8;i++)paint(i*21,176,1,i%2?6:13,milk)
  break
 }
 case 5:{
  for(let i=0;i<6;i++){
   const b=159-i*(9+first*(29+26*f))
   const pts=[[0,b-69],[183,b],[0,b+69],[-183,b]]
   poly(pts,i===5?k:slate)
   path([...pts,pts[0]],milk,2)
   if(i<5)for(const side of [-1,1])line(side*126,b-6,side*126,b-6-31*first,k,5)
   if(i===5)for(let j=-2;j<=2;j++)disc(j*48,b-12,17*last,'#365958')
  }
  break
 }
 case 6:{
  const r=182*last
  disc(0,0,r,coal)
  for(let i=0;i<22*last;i++)ring(0,0,46+i*6.2,mid,1.5)
  for(let j=-24;j<=24;j++){
   const d=(30+abs(S(j*1.7+q*5))*(45+96*f))*(1-last)
   const a=j*9
   const b=(1-first)*C(j*2.67+q*17)*d*.49
   line(a,b-first*d*.65,a,b+d*.22,k,5)
  }
  disc(0,0,46*last,k)
  disc(0,0,6*last,coal)
  break
 }
 case 7:{
  for(let i=-6;i<=6;i++){
   const pts=[]
   for(let j=0;j<41;j++){
    const mix=clamp(first*1.4-j/100)
    pts.push([-234+j*10,(i*22+11*S(j*.49+i))*(1-mix)+mix*22*S(j*(.34+.58*f)+i*.41+q*14)])
   }
   path(pts,i%2?milk:k,2.4)
  }
  box(80,-175,111,350,14,slate,milk)
  for(let i=0;i<58*last;i++)line(58,142-i*5,213,140-i*5,i%3?k:milk,4)
  break
 }
 case 8:{
  poly([[-120,-170],[120,-170],[31,-40],[-31,-40]],milk)
  poly([[-92,-154],[92,-154],[29,-49],[-29,-49]],'#6b3722')
  oval(0,-144,82,9+(12+19*f)*first,k)
  path([[-54,33],[-110,179],[110,179],[54,33]],milk,5)
  const level=172-last*91
  const wide=104-last*36
  poly([[-wide,level],[wide,level],[103,174],[-103,174]],k)
  for(let i=0;i<4;i++)disc(0,-37+fract(i*.25+q*(4+4*f))*(level+37),5*first,k)
  break
 }
 case 9:{
  paint(-252,126,505,140,k+'44')
  const height=74+first*(118+105*f)
  for(const side of [-1,1]){
   paint(side*122-16,156-height,32,height,slate)
   paint(side*122-18,147-height,36,11,milk)
  }
  const cable=[]
  for(let i=-20;i<=20;i++){
   const a=i*12,b=156-height+(.83*height-48)*(1-(a/122)**2)
   const top=abs(a)>122?156-height+(abs(a)-122)*height*.006:b
   cable.push([a,top])
   if(i%2===0&&last>.16)line(a,top,a,113,k,1.6)
  }
  trace(cable,stage(.36,.85),k,4)
  paint(-250,111,501*last,14,milk)
  break
 }
 case 10:{
  const a=-219+438*q,b=-20-(91+107*f)*S(q*PI)
  const pts=Array.from({length:61},(_,i)=>[-219+438*i/60,-20-(91+107*f)*S(i*PI/60)])
  path(pts,mid,2)
  disc(a,b,33,k)
  poly([[-250,136],[0,44],[250,136],[0,232]],slate)
  poly([[0,158],[86,126],[87-a*.66,147],[-a*.66,185]],coal)
  poly([[-86,126],[-86,31],[0,-3],[86,31],[86,126],[0,161]],milk)
  poly([[0,161],[0,66],[86,31],[86,126]],gradient(-120,0,120,0,[slate,a>0?k:coal]))
  poly([[-86,31],[0,-3],[86,31],[0,66]],k)
  break
 }
 case 11:{
  for(let j=0;j<12;j++){
   const pts=[]
   for(let i=-13;i<=13;i++)pts.push([i*22,33+j*73-q*540+22*S(i*.3+j)+i*f*5])
   poly([...pts,[287,1200],[-287,1200]],[k,'#804431','#ae6b4a','#6b4e51',slate][j%5])
   path(pts,milk+'7c',1.6)
  }
  paint(-13,-280,26,289,coal)
  poly([[-13,7],[13,7],[0,39]],milk)
  for(let j=0;j<23;j++)paint(-9,-j*12,18,3,k)
  break
 }
 case 12:{
  function tree(a,b,r,angle,depth){
   const frac=stage((5-depth)*.122,(5-depth)*.122+.27)
   const u=a+r*frac*S(angle),v=b-r*frac*C(angle)
   line(a,b,u,v,depth>2?milk:k,2+depth*2.6)
   if(depth>0){
    for(const side of [-1,1])tree(u,v,r*.73,angle+side*(.35+f*.38),depth-1)
   }else disc(u,v,11*last,k+'b3')
  }
  line(-142,188,142,188,mid,2)
  tree(0,188,106,0,5)
  break
 }
 case 13:{
  box(-208,-163,416,326,8,k)
  for(const sign of [-1,1]){
   paint(sign<0?-194:0,-151,194,302,milk)
   for(let j=0;j<3;j++)hatch(sign<0?-177:24,j*88-120,144,8,slate+'5c')
  }
  for(let i=0;i<6;i++){
   const v=1-stage(.09*i,.52+.096*i)
   const a=197*C(v*PI),b=(29+44*f)*S(v*PI)
   poly([[0,-149],[a,-149-b],[a,149-b],[0,149]],i===5?k:milk)
   line(a,-149-b,a,149-b,coal+'91',1.5)
  }
  line(0,-151,0,151,coal+'69',4)
  break
 }
 case 14:{
  oval(0,160,197,43,slate)
  for(let i=0;i<=74;i++){
   const v=i/74
   const r=91+53*S(PI*v)-51*first*v+last*(f*60+15)*v**12
   const b=140-v*(96+221*first)
   oval(0,b,r,23,gradient(-147,0,147,0,[coal,k,milk,'#8a4831']))
   if(i%4===0){c.strokeStyle=coal+'44';c.lineWidth=1;c.stroke()}
   if(i===74)oval(0,b,r-11,16,'#603522')
  }
  break
 }
 case 15:{
  const d=75+63*f
  const routes=[
   [[-222,0],[-d,0],[0,0],[d,0],[222,0]],
   [[-d,179],[-d,0],[0,-d],[0,-217]],
   [[222,181],[d,181],[d,0],[0,-d],[-159,-d]],
   [[0,0],[0,d],[82,213]]
  ]
  routes.forEach((pts,i)=>{
   path(pts,slate,5)
   const amount=stage(.19*i,.41+.19*i)
   trace(pts,amount,[k,'#ff997a',milk,'#9fe7da'][i],9)
   pts.forEach(([a,b],j)=>{if(amount>=j/(pts.length-1)){disc(a,b,12,milk);disc(a,b,6,coal)}})
  })
  break
 }
 case 16:{
  swing(0,0,(q-.5)*.16,()=>{
   paint(-209,-201,418,402,coal)
   for(let i=0;i<12;i++)for(const sign of [-1,1])paint(i*32-189,sign*172-9,19,18,slate)
   for(let i=0;i<2;i++){
    c.save()
    c.beginPath()
    c.rect(-179,-136,i===0?358:358*q,272)
    c.clip()
    paint(-179,-136,358,272,i?k:slate)
    disc(74,-58,41,i?milk:coal)
    for(let j=0;j<4;j++)poly([[-240,146],[-134+j*81,-66+j*27+f*52],[220,146]],i?[muted,slate,coal,'#29303d'][j]:milk)
    c.restore()
   }
   line(-179+358*q,-136,-179+358*q,136,milk,2)
  })
  break
 }
 case 17:{
  for(let i=0;i<7;i++){
   const a=(i-3)*(.15+.09*f)*first
   swing(0,158-(i===6?184*last:0),a*(1-last*.72),()=>{
    box(-107,-274,214,264,9,i===6?k:milk,coal)
    paint(-84,-248,66,34,coal)
    hatch(-85,-175,162,8,slate+'97')
    paint(-85,-71,108,22,slate)
   })
  }
  paint(-240,127,480,96,slate)
  box(-66,154,132,31,6,coal,k)
  break
 }
 case 18:{
  for(let i=-12;i<=12;i++)line(-231,i*18,231,i*18,'#ffffff12',1)
  const pts=Array.from({length:261},(_,i)=>{
   const a=i/260
   const amp=.04+Math.exp(-abs(a-.38)*18)+.51*Math.exp(-abs(a-.68)*19)
   return [-230+460*a,(85+119*f)*amp*S(167*a)*(.5+.5*rnd(i+10))]
  })
  const [a,b]=trace(pts,q,k,3)
  line(a,-220,a,b,milk,2)
  disc(a,b,8,k)
  box(a-14,-232,28,52,3,milk)
  break
 }
 case 19:{
  const b=-75+187*q
  disc(0,515,364,gradient(0,122,0,319,[k,slate,coal]))
  const heat=S(PI*q)**2
  for(let i=-6;i<=6;i++){
   const a=i*12
   line(a,b+26,a*(1.7+f),b-29-(98+82*f)*heat*rnd(i+46),k+'76',7)
  }
  poly([[-69,b+35],[-31,b-57],[31,b-57],[69,b+35]],milk)
  paint(-72,b+32,144,15,coal)
  disc(0,b-14,17,slate)
  if(last>0){
   const r=149*last
   for(const side of [-1,1])line(0,b-55,r*side,b-153,k,2)
   c.beginPath()
   c.arc(0,b-153,r,PI,T)
   c.fillStyle=k
   c.fill()
  }
  break
 }
}
c.restore()
const index=q<.333?0:q<.667?1:2
const label=words[index+1]||words[1]||text
type(text,-257,-113,30,k,345,540)
type(label,-257,-24,55,milk,352,690)
for(let i=0;i<3;i++){
 const a=-421+113*i
 box(a,67,103,5,2,slate)
 const amount=clamp(q*3-i)
 if(amount>0)box(a,67,103*amount,5,2,k)
}
type(String(Math.round(100*q))+'%',-257,119,19,muted,230,460)
