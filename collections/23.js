const paper='#f2e7cc', coal='#181824', red='#c1352b', blue='#244780', gold='#d6a457'
const L=max(640,w/2),B=max(400,h/2)
const X=mx*.11+19*S(t*.58), Y=my*.13+12*C(.67*t)
const angle=t*.22+mx*.001
const paint=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(a,b,d,e)}
const poly=(pts,col)=>path(pts,col,1,true)
function turn(a,b,q,draw){
 c.save()
 c.translate(a,b)
 c.rotate(q)
 draw()
 c.restore()
}
function arc(a,b,r,start,end,col,size){
 c.beginPath()
 c.arc(a,b,r,start,end)
 c.strokeStyle=col
 c.lineWidth=size
 c.stroke()
}
function ring(r,col,size){arc(0,0,r,0,T,col,size)}
function leaf(r,width,fill,edge){
 c.beginPath()
 c.moveTo(0,0)
 c.bezierCurveTo(width,-r*.25,width,-r*.85,0,-r)
 c.bezierCurveTo(-width,-r*.85,-width,-r*.25,0,0)
 c.fillStyle=fill
 c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=2.6;c.stroke()}
}
function texture(count,col){
 for(let i=0;i<count;i++)paint(rnd(21+i)*1200-600,rnd(i+191)*680-340,1+rnd(i)*2,1.6,col)
}
paint(-L,-B,L*2,B*2,paper)
switch(n){
 case 0:{
  disc(-260+X*.3,-16,177,coal)
  turn(-236,-1,-.18+Y*.002,()=>{
   const spread=156+105*f
   poly([[13,-39],[L,-spread],[L,spread],[13,39]],k)
   poly([[-85,-62],[56,-92],[56,92],[-85,62]],paper)
   paint(-87,-64,24,128,k)
   paint(60,-105,17,210,coal)
   type(text,392+X,0,121,coal,524,930)
   paint(152,-127,345+X,11,coal)
   paint(240,112,300-X,16,paper)
  })
  poly([[-L,-B],[0,-B],[-L,-86]],k)
  texture(1200,'#00000019')
  break
 }
 case 1:{
  paint(-L,-B,L*2,B*2,blue)
  for(let i=-41;i<42;i++){
   const pts=[]
   for(let j=-108;j<=108;j++){
    const a=6*j,phase=a*.029+t*.33+mx*.002
    const d=abs(S(phase))**.45
    pts.push([a,14*i+(d-.5)*(72+135*f)+42*S(i*.44+a*.006+t*.38)+Y])
   }
   path(pts,[k,paper,coal,'#b75c47','#327577'][Math.abs(i)%5],20)
  }
  break
 }
 case 2:{
  disc(193+X,-121,79,red)
  poly([[-133,79],[145,-130],[441,85]],blue)
  poly([[65,-69],[145,-130],[223,-72],[176,-83],[154,-58],[139,-89],[90,-56]],paper)
  for(let i=0;i<10;i++){
   const b=81+i*30
   const a=-187+21*i+X
   const d=166+134*f
   c.beginPath()
   c.moveTo(-L,b)
   c.bezierCurveTo(a-77,b,a-115,b-d,a+112,b-d*.67)
   c.bezierCurveTo(a-46,b-d*.6,a+32,b+60,L,b+23)
   c.lineTo(L,B)
   c.lineTo(-L,B)
   c.fillStyle=[blue,'#163459',k][i%3]
   c.fill()
   c.strokeStyle=paper
   c.lineWidth=4
   c.stroke()
   for(let j=0;j<13;j++){
    const q=fract(t*.45+rnd(j))
    disc(a+79+q*116,b-d*.67+q*q*73-48*S(q*PI)+22*rnd(j+11),1+4*rnd(i+j),paper)
   }
  }
  texture(900,'#17122129')
  break
 }
 case 3:{
  const reach=142+77*f
  function mobile(depth,span){
   path([[0,0],[0,84]],coal,2)
   turn(0,84,.14*S(depth*1.8+t*.95)+mx*.00016,()=>{
    path([[-span,0],[span,0]],coal,3)
    for(const side of [-1,1])turn(side*span,0,0,()=>{
     if(depth>0 && (side>0||depth===2))mobile(depth-1,span*.46)
     else{
      path([[0,0],[0,110]],coal,2)
      turn(0,112,angle+side,()=>{
       c.scale(1,.62)
       disc(0,0,51+15*depth,depth?k:side>0?coal:blue)
      })
     }
    })
   })
  }
  turn(X*.44,-B,0,()=>{
   path([[0,0],[0,B-237]],coal,2)
   c.translate(0,B-237)
   mobile(2,reach)
  })
  break
 }
 case 4:{
  const d=17+62*f
  turn(X*.32,Y,-.09,()=>{
   c.globalCompositeOperation='multiply'
   type(text,-d*C(.86*t+mx*.002),-d*.4,271,'#20b8d6',788,900)
   type(text,d*C(.86*t+mx*.002),d*.4,271,k,788,900)
   type(text,0,0,271,coal,788,900)
   for(const s of [-1,1])for(const q of [-1,1])turn(s*421,q*191,0,()=>{
    ring(13,coal,1.5)
    paint(-22,-1,44,2,coal)
    paint(-1,-22,2,44,coal)
   })
  })
  texture(1300,'#ffffff42')
  break
 }
 case 5:{
  paint(-L,-B,L*2,B*2,coal)
  for(let i=-30;i<=30;i++){
   const offset=floor(4*S(i*.34+mx*.003+t*.48))*12+Y
   for(let j=-12;j<=12;j++){
    const pitch=42+30*f
    const a=i*22,b=j*pitch+offset
    paint(a,b,21,pitch-1,[paper,k,'#c34330',blue,coal][(j+15)%5])
    for(let u=0;u<4;u++)paint(a+u*5,b,2,pitch-1,'#ffffff27')
   }
  }
  break
 }
 case 6:{
  paint(-L,-B,L*2,B*2,k)
  for(let j=-3;j<=3;j++)turn(j*217+X,Y,-.36,()=>{
   const d=69+58*f
   paint(-d,-B*1.5,d*2,B*3,coal)
   paint(-d+11,-B*1.5,6,B*3,paper)
  })
  paint(-L,-90,L*2,180,paper)
  type(text,-X,0,207,coal,827,950)
  paint(-371,-53+Y,742,5,k)
  break
 }
 case 7:{
  for(let i=-5;i<6;i++)turn(i*127+X,Y,(i%2-.45)*.038,()=>{
   for(let j=-25;j<=25;j++)paint(-55,j*16,74+39*rnd(i*17+j),4.4,coal+'73')
  })
  for(let i=0;i<2;i++)turn(X*(i?1:-1),i?88:-87,(i?1:-1)*(.05+.11*f+.05*C(t)),()=>{
   const top=Array.from({length:42},(_,j)=>[j*18-368,-76+8*rnd(j)])
   poly([...top,[370,76],[-368,76]],i?k:coal)
   type(words[i]||text,0,0,144,i?coal:paper,646,920)
   paint(-318,-94,87,29,'#e7c97eb9')
  })
  texture(500,'#ffffff43')
  break
 }
 case 8:{
  paint(-L,-B,L*2,B*2,'#142829')
  turn(X*.45,Y*.36,angle*.34,()=>{
   for(let j=0;j<20;j++)turn(0,0,j*T/20,()=>{
    leaf(257,33+24*f,gradient(-23,0,27,-180,[coal,k,'#10544d']),gold)
    c.translate(0,-213)
    disc(0,0,8,gold)
   })
   ring(165,gold,4)
   disc(0,0,139,coal)
   for(let j=0;j<10;j++)turn(0,0,j*T/10-angle,()=>leaf(137,32,gradient(0,0,0,-135,[gold,red,coal]),gold))
   disc(0,0,28,gold)
   disc(0,0,18,k)
  })
  break
 }
 case 9:{
  paint(-412,-247,2,494,coal)
  paint(-378,-211,212,3,coal)
  type(text,-251,-154,32,coal,247,480)
  for(let i=0;i<14;i++)paint(-412,-208+i*32,17+(i%3===0?14:0),1,coal)
  turn(91,267,.12+X*.0013,()=>{
   path([[0,0],[12,-266],[0,-476]],'#475731',5)
   for(let i=0;i<10;i++)turn(5,-50-i*41,(i%2?1:-1)*(.97+.18*S(i+t*.64)),()=>{
    const r=(204-i*11)*(.69+f*.6)
    leaf(r,45+i,'#466438',coal)
    leaf(r,34,k)
    path([[0,-r],[0,0]],paper,1.4)
    for(let j=1;j<=6;j++)path([[-19,-r*j/8-15],[0,-r*j/8],[19,-r*j/8-15]],coal+'77',1)
   })
  })
  texture(550,coal+'28')
  break
 }
 case 10:{
  paint(-L,-B,L*2,B*2,'#90372f')
  const cols=[k,'#e89848','#42212d']
  for(let i=0;i<3;i++){
   const b=-273+i*191
   const d=102+68*f
   for(let j=0;j<37;j++)paint(-468+X+24*rnd(j),b+Y+22*rnd(i+j),888+43*rnd(j+15),d+18*rnd(i+4*j),cols[i]+'26')
  }
  texture(2100,'#ffefd524')
  break
 }
 case 11:{
  paint(-L,-B,L*2,B*2,'#b5c2b3')
  poly([[-L,33],[L,-33],[L,B],[-L,B]],paper)
  const D=94+55*f
  poly([[-156,185],[X+391,246],[101,74]],'#61514d47')
  turn(-104,12,-.1,()=>{
   disc(0,43,D,blue)
   arc(D*.77,3,68,PI*1.45,PI*2.54,blue,25)
   poly([[-D,-186],[53,-186],[37,16],[-55,16],[-46,-110]],blue)
   paint(-48,-166,19,67,k)
   arc(0,42,D*.71,2.2,3.72,paper,13)
  })
  for(let i=0;i<6;i++){
   const a=81+i*46,b=52+36*C(i*2)+Y*.21
   disc(a,b,47,i%2?k:red)
   disc(a-14+X*.1,b-16,10,paper+'9e')
  }
  arc(211,78,152,0,PI,coal,10)
  paint(49,71,327,18,coal)
  texture(1300,paper+'28')
  break
 }
 case 12:{
  disc(X,-59,166,k)
  c.globalCompositeOperation='multiply'
  for(let i=0;i<3;i++){
   const pts=[]
   for(let j=-32;j<=32;j++)pts.push([j*21,66+i*73+Y+(71+85*f)*C(j*.13+.44*t+i*1.7+mx*.001)])
   poly([...pts,[L,B],[-L,B]],['#d77b64','#358e99','#615e94'][i])
  }
  c.globalCompositeOperation='source-over'
  texture(2400,coal+'37')
  break
 }
 case 13:{
  turn(X,Y,angle,()=>{
   const r=207+35*f
   const points=Array.from({length:112},(_,i)=>[(r+i%2*12)*C(i*T/112),(r+i%2*12)*S(i*T/112)])
   poly(points,k)
   ring(r-15,coal,6)
   ring(r-24,coal,2)
   for(let i=0;i<24;i++)turn(0,0,i*T/24,()=>paint(-2,-r+37,4,17,coal))
   ring(r-65,coal,3)
   type(text,0,0,74,coal,271,900)
   for(const sign of [-1,1])paint(-97,sign*58,194,6,coal)
  })
  texture(1300,paper+'74')
  break
 }
 case 14:{
  const r=194
  path([[-436,194],[418,194]],coal,1)
  for(let j=-3;j<=3;j++)paint(j*125,-254,1,496,k+'56')
  turn(X,Y,-.48,()=>{
   ring(r,k,2)
   c.beginPath()
   c.arc(0,0,r,0,T)
   c.clip()
   for(let i=0;i<164+341*f;i++){
    const a=rnd(i+134)*415-208
    const b=280*rnd(i)-76-68*S(t*.65+mx*.002)+78*C(a*.011)
    path([[a,b],[a+24,251]],i%2?k:coal+'71',.6+2*rnd(i+79))
   }
  })
  break
 }
 case 15:{
  paint(-L,-B,L*2,B*2,coal)
  for(let j=-8;j<=9;j++)for(let i=-7;i<=7;i++){
   const a=i*108+(j%2)*54
   const b=j*53-(22+49*f)*(.5+.5*S(i*.8+j*.56-t*1.3+mx*.003))
   poly([[a,b-28],[a+53,b],[a,b+28],[a-53,b]],paper)
   poly([[a,b+28],[a-53,b],[a-53,b+92],[a,b+120]],k)
   poly([[a,b+28],[a+53,b],[a+53,b+92],[a,b+120]],blue)
  }
  break
 }
 case 16:{
  paint(-L,-B,L*2,B*2,coal)
  for(let j=0;j<24;j++)turn(0,0,j*T/24,()=>{
   const q=4+11*f
   const pigment=[k,red,blue,gold][j%4]
   poly([[-28,-211],[-85+q,-690],[82-q,-690],[26,-211]],gradient(-30,-192,X,-430,[coal,pigment,paper+'ca']))
  })
  disc(0,0,206,coal)
  for(let i=0;i<12;i++)turn(0,0,i*T/12+angle*.31,()=>leaf(198,56,i%2?k:gold,coal))
  disc(0,0,59,coal)
  disc(0,0,47,paper)
  break
 }
 case 17:{
  turn(173+X,Y,angle*3,()=>{
   disc(0,0,219,coal)
   for(let i=0;i<28;i++)ring(87+i*4.5,'#77778a',.5+f)
   disc(0,0,74,k)
   disc(0,0,8,paper)
   arc(0,0,153,.15,.51,paper+'20',119)
   arc(0,0,153,PI+.15,PI+.51,paper+'20',119)
  })
  paint(-408,-224,446,448,k)
  type(text,-184,-149,64,coal,345,860)
  type(words[1]||text,-184,159,48,coal,311,500)
  for(let i=0;i<12;i++)paint(-348+i*28,-99+Y,14,195,coal)
  break
 }
 case 18:{
  paint(-L,-B,L*2,B*2,coal)
  type(text,X,Y,233,k,867,920)
  for(let j=-3;j<=3;j++)paint(-L,j*42+Y+14*S(t+j),L*2,1+11*f,coal)
  for(let i=-3;i<=3;i++)paint(i*106+X+42*C(t*.75),-198,4+9*f,396,coal)
  for(let i=-4;i<=4;i++)paint(i*97-12,-216,24,9,k)
  break
 }
 case 19:{
  turn(X,Y,angle*.63,()=>{
   disc(0,0,268,coal+'32')
   disc(0,-5,265,'#fbf6e6')
   ring(249,k,7)
   ring(180,k,3)
   for(let i=0;i<42;i++)arc(0,0,216,i*T/42,i*T/42+.091,k,17+23*f)
   for(let j=0;j<16;j++)turn(0,0,j*T/16-angle,()=>{
    leaf(158,28,k)
    leaf(135,12,paper)
    disc(0,-167,5,k)
   })
   disc(0,0,34,gold)
   disc(0,0,13,k)
  })
  break
 }
}
