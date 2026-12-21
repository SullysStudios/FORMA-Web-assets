// A distant painted sky, a moving middle ground and a dark foreground.
const pan = mx * .12 + 13*S(t*.21)
const rise = my*.08 + 6*C(t*.32)
const deep = '#0a1021'
const sea = '#142543'
const white = '#fff6df'
const L = Math.max(w/2+140,740)
const B = Math.max(h/2+60,390)
const poly = (pts,col)=>path(pts,col,1,true)
const rect = (x0,y0,width,height,col)=>{
 c.fillStyle=col
 c.fillRect(x0,y0,width,height)
}
function shine(X,Y,radius,col){
 const light = c.createRadialGradient(X,Y,0,X,Y,radius)
 light.addColorStop(0,col)
 light.addColorStop(1,col.slice(0,7)+'00')
 disc(X,Y,radius,light)
}
function sky(top,bottom,lightX,lightY,r){
 rect(-L,-B,L*2,B*2,gradient(0,-320,0,150,[top,bottom]))
 shine(lightX,lightY,330,k+'77')
 if(r)disc(lightX,lightY,r,white)
}
function stars(count){
 for(let i=0;i<count;i++){
  const X=(rnd(i+30)-.5)*1380+pan*.3
  const Y=rnd(i+130)*430-350+rise*.45
  disc(X,Y,.3+rnd(i*23)*1.35,'#ffffff'+(S(i+t*1.3)>.35?'de':'65'))
 }
}
function ridge(j,Y,height,col){
 const points=[]
 for(let i=0;i<=90;i++){
  const X=L*(i/45-1)
  const a=(X-pan*j*.42)/120+j*16
  points.push([X,Y+rise*j*.25-height*(.27+.38*C(a)+.27*S(2.3*a)+.08*C(7*a)+rnd(i+23*j)*.07)])
 }
 poly([...points,[L,B],[-L,B]],col)
}
function water(level,reflection,colour){
 rect(-L,level,L*2,B-level,gradient(0,level,0,310,[colour,deep]))
 for(let i=0;i<145;i++){
  const q=rnd(i+200)
  const X=i%3?(rnd(i+45)-.5)*1350:reflection+(rnd(i*3)-.5)*(60+q*270)
  const Y=level+4+q*(335-level)
  rect(X+11*S(t*1.15+i),Y,4+q*(6+39*rnd(i+9)),1+q,i%3?'#eaffe629':k+'88')
 }
}
function birds(X,Y,num){
 for(let i=0;i<num;i++){
  const bx=X+i*35+29*S(.6*t+i*.25)
  const by=Y+20*C(i*.84+t*.32)
  const wing=6*C(t*3.5+i)
  path([[bx-9,by-wing],[bx,by],[bx+9,by-wing]],deep,2)
 }
}
function city(offset,base,width,height,col){
 for(let i=-28;i<=28;i++){
  const X=i*width+offset
  const Y=base-height*(.16+rnd(i+42)*.87)
  rect(X,Y,width-2,base-Y,col)
  for(let row=Y+10;row<base;row+=15)
   for(let j=5;j<width-4;j+=10)
    if(rnd(j+row+87*i)>.71)rect(X+j,row,4,6,rnd(i+j)>.52?k+'92':'#dce8ff65')
 }
}
function station(X,Y,s,col){
 c.save()
 c.translate(X,Y)
 c.scale(s,s)
 rect(-48,-59,96,59,col)
 poly([[-62,-56],[0,-95],[62,-56]],col)
 rect(23,-88,12,30,col)
 rect(-28,-41,19,24,white)
 rect(10,-41,19,24,white)
 c.restore()
}
c.lineJoin='round'
switch(n){
 case 0:{
  sky('#080a28','#705c94',-153+pan,-80,0)
  stars(140)
  c.save()
  c.translate(-168+pan*.6,-75+rise)
  c.rotate(.028*t)
  for(let i=0;i<96;i++){
   const a=rnd(i+52)*T
   c.beginPath()
   c.arc(0,0,17+3.2*i,a,a+.12+f*rnd(i)*.8)
   c.strokeStyle=i%3?'#e7eaff45':k+'86'
   c.lineWidth=i%9?1:2.5
   c.stroke()
  }
  c.restore()
  ridge(1,150,140,'#393659')
  ridge(2,216,120,'#1d2043')
  c.save()
  c.translate(186+pan,130+rise)
  disc(0,0,95,deep)
  c.save()
  c.rotate(-.63+S(.35*t)*.18+my*.0006)
  rect(-14,-155,29,105,deep)
  rect(-17,-153,35,6,k)
  rect(-5,-93,9,88,k+'66')
  c.restore()
  rect(-108,-5,216,111,deep)
  rect(-109,0,218,3,k+'88')
  for(let i=-3;i<=3;i++)rect(i*24-6,20,13,7,i===2?white:k+'73')
  c.restore()
  ridge(3,257,72,deep)
  break
 }
 case 1:{
  const X=222+pan,Y=-69+rise
  sky('#0e1936','#cf7590',X,Y,0)
  stars(80)
  ridge(1,112,48,'#4d405f')
  water(105,X,'#385479')
  const beam=.2*S(t*.75)+my*.0007
  poly([[X,Y],[-L,Y+1000*beam-55-f*140],[-L,Y+1000*beam+55+f*140]],gradient(X,Y,-L,Y,[white+'af',k+'44',k+'00']))
  for(let i=0;i<3;i++)poly([[X-14-i*3,Y+i*50],[X+14+i*3,Y+i*50],[X+17+i*3,Y+50+i*50],[X-17-i*3,Y+50+i*50]],i===1?'#e15c46':white)
  rect(X-18,Y-14,36,24,deep)
  poly([[X-24,Y-14],[X,Y-31],[X+24,Y-14]],deep)
  rect(X-11,Y-9,22,13,white)
  shine(X,Y,64,k+'da')
  station(X+66,Y+150,.69,deep)
  poly([[X-148,305],[X-88,217],[X-70,107],[X-35,Y+135],[X+300,Y+126],[L,19],[L,B],[X-180,B]],deep)
  for(let i=0;i<4;i++)disc(-355+76*i,99,2,white)
  break
 }
 case 2:{
  sky('#ea9297','#ffe1a9',192+pan*.4,-131+rise,69)
  ridge(1,66,129,'#c8757c')
  ridge(2,113,81,'#824264')
  water(124,192,'#b66579')
  const X=-256+pan
  for(let i=0;i<3;i++){
   const Y=69-i*73,D=100-i*18
   rect(X-D*.47,Y-26,D*.94,75,'#46213b')
   for(let b=-2;b<=2;b++)rect(X+b*15-4,Y+3,8,23,white+'a6')
   poly([[X-D,Y-20],[X-D*.65,Y-18],[X,Y-68],[X+D*.65,Y-18],[X+D,Y-20],[X+D*.7,Y],[X-D*.7,Y]],deep)
  }
  rect(X-3,-190,6,67,deep)
  for(let i=-15;i<=15;i++){
   const X=i*24,Y=148-(55+65*f)*(1-(i/15)**2)+rise
   rect(X-2,Y-33,5,46,'#a42035')
   if(i<15){
    const next=148-(55+65*f)*(1-((i+1)/15)**2)+rise
    path([[X,Y],[X+24,next]],deep,18)
    path([[X,Y-30],[X+24,next-30]],'#db3c3b',7)
   }
  }
  for(const sign of [-1,1])disc(sign*480,520,381,deep)
  for(let i=0;i<55;i++)disc(rnd(i+3)*1160-580+45*S(i+t),fract(t*.068+rnd(92+i))*710-355,1+rnd(i)*4,'#fff1e4d9')
  break
 }
 case 3:{
  sky('#653857','#ffbb7a',90+pan*.4,-76+rise,69)
  ridge(1,142,95,'#f19666')
  for(let i=0;i<7;i++){
   const X=[-328,312,213,-175,434,-440,614][i]+pan*(.23+i*.22)
   const Y=80-(.4+f)*[181,192,107,67,246,289,310][i]+rise
   const D=25+10*i
   const pts=[[X-2*D,227],[X-D,Y+77],[X-D*.8,Y+7],[X+D*.47,Y],[X+D,Y+30],[X+D*1.3,Y+109],[X+D*2,224]]
   poly(pts,gradient(X-D,Y,X+D,Y,[i<3?'#a44e52':'#4a213b',k,'#e07b54']))
   poly([pts[0],pts[1],pts[2],[X+.08*D,Y+13],[X-D*.07,110],[X+15,219]],i<3?'#aa4944':'#702c39')
   for(let j=0;j<9;j++)rect(X-D*.7,Y+27+j*18,D*1.35,2,'#7121334a')
  }
  ridge(2,204,43,'#a44738')
  ridge(3,275,91,'#38182e')
  for(let i=0;i<65;i++)rect(fract(rnd(i)+t*.07)*1200-600,93+rnd(i+26)*116,8+rnd(i)*60,1.6,'#ffdeb969')
  birds(-70,-120,4)
  break
 }
 case 4:{
  sky('#295d83','#a6edd8',164,-49,46)
  water(56,165,'#31738a')
  for(let i=0;i<5;i++){
   const X=[-369,-108,323,52,-222][i]+pan*(.21+i*.22)
   const Y=59+i*i*5
   const D=.43+i*.19
   c.save()
   c.translate(X,Y)
   c.scale(D,D)
   poly([[-9,0],[-4,-192],[4,-192],[9,0]],white)
   rect(-10,-23,20,24,k)
   for(let j=0;j<11;j++)rect(-4+7*S(j+t),j*6+3,13,2,white+'66')
   c.translate(0,-192)
   c.rotate(t*(.36+.17*rnd(i+1))+i)
   for(let j=0;j<3;j++){
    c.rotate(T/3)
    poly([[-4,0],[-12,-35],[0,-90-f*70],[3,-43],[4,0]],white)
   }
   disc(0,0,9,sea)
   c.restore()
  }
  birds(180,-172,4)
  break
 }
 case 5:{
  sky('#07091d','#3a2553',100+pan,-55,0)
  stars(215)
  c.save()
  c.translate(pan, rise)
  c.rotate(-.21+my*.0006)
  function rings(start){
   for(let i=0;i<49;i++){
    const R=194+3*i
    c.beginPath()
    c.ellipse(0,0,R,R*(.12+.27*f),0,start,start+PI)
    c.strokeStyle=i>29&&i<34?'#ffffff10':i%5?k+'79':white+'cd'
    c.lineWidth=i%5?2:3
    c.stroke()
   }
  }
  rings(PI)
  disc(0,0,153,k)
  c.save()
  c.clip()
  for(let j=0;j<30;j++){
   const Y=-180+j*12
   const pts=[]
   for(let i=-15;i<=15;i++)pts.push([i*11,Y+18*C(i*.1)+3*C(i*.53+j+t*.54)])
   path(pts,j%3?'#984e9450':white+'65',3+rnd(j)*13)
  }
  rect(-170,-165,340,330,gradient(-140,-84,126,92,['#ffffff59','#31155320','#140e32de','#0d0a21']))
  c.restore()
  rings(0)
  c.restore()
  for(let i=0;i<24;i++)disc(430*C(i+t*.05),215*S(i+t*.05)+rise,2+rnd(i)*7,i%2?k:sea)
  break
 }
 case 6:{
  sky('#6880c2','#c3d3f1',-202,-165,47)
  ridge(1,17,140,'#8593c3')
  ridge(2,141,185,'#4e6287')
  ridge(3,240,146,sea)
  for(let j=0;j<2;j++){
   const wire=X=>-153+(1-(X/650)**2)*(36+120*f)+j*54+rise
   const pts=[]
   for(let i=-16;i<=16;i++)pts.push([i*50,wire(i*50)])
   path(pts,deep,3)
   const X=(fract(.33+t*.057)-.5)*1420*(j===1?1:-1)+pan
   const Y=wire(X)
   c.save()
   c.translate(X,Y)
   c.rotate(.038*S(2*t+j))
   rect(-3,0,6,39,deep)
   box(-48,31,96,72,17,k,deep)
   box(-44,39,88,39,10,sea)
   rect(-3,37,6,48,k)
   rect(-42,86,84,5,'#ffffff8f')
   c.restore()
  }
  break
 }
 case 7:{
  sky('#42838c','#ffe2a1',-110+pan*.5,-121,54)
  ridge(1,25,135,'#568475')
  ridge(2,73,97,'#396657')
  for(let j=0;j<11;j++){
   const pts=[]
   const Y=35+j*26
   for(let i=-40;i<=40;i++){
    const a=(i*20-pan*j*.12)/145
    pts.push([i*20,Y+rise+27*C(a+j*.43)+f*35*S(1.84*a+j*.23)])
   }
   poly([...pts,[800,B],[-800,B]],'#163f3a')
   path(pts,gradient(-470,0,400,0,['#4b9079',k,'#b0d797','#275849']),14+j*.8)
   path(pts,gradient(-400+170*S(t*.62),0,140,0,['#103e59',white,'#286a68']),7)
  }
  station(250+pan,45+rise,.54,deep)
  birds(-300,-160,5)
  break
 }
 case 8:{
  sky('#1d8b94','#072032',158,-279,0)
  for(let j=0;j<9;j++){
   const X=140+j*37+pan
   poly([[X,-340],[X+22,-340],[X-228+70*C(.6*t+j),266],[X-402,266]],gradient(0,-300,0,230,[k+'2a',k+'00']))
  }
  for(let j=0;j<38;j++){
   const X=fract(rnd(j)+t*.034)*1200-600
   const Y=195*rnd(j+90)-128+19*S(j+t)+rise
   const D=7+14*rnd(j+43)
   poly([[X-D,Y],[X,Y-D*.36],[X+D,Y],[X,Y+D*.36]],deep)
   poly([[X-D*.7,Y],[X-D*1.6,Y-D*.5],[X-D*1.6,Y+D*.5]],deep)
  }
  for(let i=0;i<43;i++){
   const X=rnd(i+7)*1240-620+pan
   const height=(120+abs(X)*.7)*(.3+rnd(i))
   const pts=[]
   for(let j=0;j<=22;j++)pts.push([X+j*(.6+f*1.8)*S(j*.28+i+.87*t),332-height*j/22])
   path(pts,i%3?'#082736':'#0f5254',3+9*rnd(i+10))
   if(!(i%3))for(let u=0;u<12;u++)disc(X+12*S(u+t),310-650*fract(u*.19+i+t*.045),1.5,k+'87')
  }
  break
 }
 case 9:{
  sky('#130c29','#833e77',-105,-63,72)
  stars(66)
  city(pan*.2,49,43,205,'#34284e')
  city(pan*.45,111,61,181,'#171534')
  const lane=(q,d)=>[pan-183+q*(276+mx*.22)+160*S(q*5)*f+d*(.22+q*2.6),41+320*q*q]
  const road=d=>Array.from({length:48},(_,i)=>lane(i/47,d))
  poly([...road(-96),...road(96).reverse()],deep)
  for(const d of [-93,0,93])path(road(d),k+'99',3)
  for(let i=0;i<76;i++){
   const q=fract(i*.618+t*(i%2?.25:-.19))
   const d=(i%2?1:-1)*(15+73*rnd(i+5))
   path([lane(q,d),lane(q+.034,d)],i%2?white:k,1+q*4)
  }
  break
 }
 case 10:{
  sky('#110e23','#85323a',pan,-40+rise,0)
  stars(66)
  ridge(1,158,165,'#402138')
  c.save()
  c.translate(pan,rise)
  poly([[-580,266],[-280,150],[-113,38],[-64,-44],[62,-44],[214,102],[L,273],[L,B],[-L,B]],gradient(0,-80,0,232,['#ba4b38','#301832',deep]))
  shine(0,-56,155,k+'ab')
  rect(-62,-48,123,7,white)
  for(let i=0;i<15;i++){
   const pts=[]
   for(let j=0;j<=16;j++)pts.push([(i-7)*6*(1+j*.37)+9*S(j*2+i),-39+j*15])
   path(pts,i%4?k+'62':k,1+3*rnd(i))
  }
  for(let i=0;i<126;i++){
   const q=fract(rnd(i)+t*.45)
   const X=(rnd(i+53)-.5)*335*q
   const Y=-47-(110+290*f)*q*(1-q)*(1+1.5*rnd(i+43))+66*q*q
   disc(X,Y,1+2*rnd(i),i%3?k:white)
  }
  c.restore()
  ridge(3,264,72,deep)
  break
 }
 case 11:{
  sky('#5d5586','#ffc98c',229+pan*.3,-75,89)
  for(let i=0;i<4;i++)ridge(i+1,134+i*53,140,['#bd7470','#91516a','#4e3452',deep][i])
  for(let i=0;i<5;i++){
   c.save()
   c.translate([373,-365,108,248,-148][i]+pan*(.36+.21*i),[75,-115,-202,-40,-64][i]+rise+14*S(t*.55+i))
   const D=(.27+i*.2)*(.68+.62*f)
   c.scale(D,D)
   for(let j=-4;j<4;j++){
    const side=(v)=>[-94*C((v+4)*PI/8), -15]
    const X=side(j)[0],Y=side(j+1)[0]
    c.beginPath()
    c.moveTo(0,-110)
    c.bezierCurveTo(X,-110,X,-55,X,-15)
    c.quadraticCurveTo(X,26,X*.23,95)
    c.lineTo(Y*.23,95)
    c.quadraticCurveTo(Y,26,Y,-15)
    c.bezierCurveTo(Y,-55,Y,-110,0,-110)
    c.fillStyle=j%2?gradient(-79,0,90,0,['#982b43',k,white]):gradient(-79,0,90,0,['#591f44','#dc5147','#f88d54'])
    c.fill()
   }
   path([[-19,91],[-11,120],[11,120],[19,91]],deep,3)
   rect(-14,115,28,19,deep)
   c.restore()
  }
  break
 }
 case 12:{
  sky('#2e3864','#efa383',-285,-91,67)
  ridge(1,84,122,'#b06a74')
  ridge(2,126,127,'#74435a')
  const span=90+97*f
  for(let i=-8;i<=8;i++){
   const X=span*i+pan
   rect(X-12,66,24,B,deep)
   c.beginPath()
   c.moveTo(X,62)
   c.lineTo(X+span,62)
   c.lineTo(X+span,179)
   c.bezierCurveTo(X+span,44,X,44,X,179)
   c.fillStyle=deep
   c.fill()
  }
  rect(-L,51,L*2,19,deep)
  for(let i=-10;i<14;i++){
   const X=149*i+pan+fract(t*.73)*149
   box(X,5,145,42,6,k)
   for(let j=0;j<7;j++)rect(X+8+j*19,13,14,18,j%3?white:sea)
   rect(X+3,39,139,4,sea)
  }
  ridge(3,299,92,sea)
  birds(83,-124,6)
  break
 }
 case 13:{
  sky('#84b9b1','#fff0bb',189+pan,-117,63)
  ridge(1,64,136,'#8b9f68')
  ridge(2,99,88,'#5d7e54')
  c.save()
  c.translate(pan+42,rise+37)
  station(0,0,.93,'#924531')
  rect(-L,0,2*L,B,'#c6a15c')
  for(let j=-10;j<=10;j++){
   const d=j*(82+85*f)
   poly([[d*.12,0],[d*.12+9,0],[d*1.7+125,370],[d*1.7,370]],'#7a572f')
   for(let i=0;i<=11;i++){
    const q=i/11
    const X=d*(.12+1.6*q*q)
    const Y=q*q*360
    const r=7+q*q*56
    rect(X,Y-r*1.11,r*.2,r*1.2,deep)
    disc(X,Y-r*1.32,r*.95,'#29523c')
    disc(X+r*.25+2*S(t+j+i),Y-r*1.65,r*.81,'#658a3b')
    disc(X+r*.39+3*S(t+j+i),Y-r*1.93,r*.42,k+'a8')
   }
  }
  c.restore()
  break
 }
 case 14:{
  sky('#061a29','#103636',10,-40,0)
  ridge(1,193,82,'#0c2227')
  for(let i=0;i<8;i++){
   const X=[390,-410,147,-278,56,263,-125,-451][i]+pan*.16*i
   const Y=[-81,40,75,-74,151,-96,-137,110][i]+rise+6*S(.72*t+i)
   const D=(33+i*13)*(.63+.66*f)
   shine(X,Y,D*1.6,k+'39')
   poly([[X-7,Y],[X+7,Y],[X+24,305],[X-20,305]],gradient(X-20,0,X+22,0,[deep,'#458578',deep]))
   c.beginPath()
   c.ellipse(X,Y,D,D*.67,0,PI,T)
   c.fillStyle=gradient(X,Y-D*.71,X,Y,[k,'#143039'])
   c.fill()
   for(let j=-11;j<=11;j++)path([[X+j*D/11,Y],[X+j*.65,Y+D*.19]],k+'9f',2)
   disc(X-D*.32,Y-D*.36,D*.057,white)
  }
  for(let i=0;i<104;i++)disc(rnd(i)*1220-610+22*S(i+t*.66),320-fract(t*.057+rnd(i+33))*680,1+2*rnd(i+72),k+'ab')
  break
 }
 case 15:{
  sky('#4294ad','#edffd7',-132+pan*.4,-76,47)
  water(42,-143,'#7db5c4')
  const X=120+pan
  const monolith=[[X-96,42],[X-56,-120],[X+71,-195],[X+112,42]]
  for(let i=0;i<2;i++){
   c.save()
   if(i){
    c.translate(12,42)
    c.scale(1,-.24-.64*f)
    c.translate(0,-42)
    c.globalAlpha=.46
   }
   poly(monolith,sea)
   poly([monolith[1],monolith[2],[X+11,42],monolith[0]],gradient(X-88,0,X+62,0,['#255169',k]))
   c.restore()
  }
  for(let i=0;i<7;i++){
   const Y=95+i*i*6
   for(let j=-9;j<=9;j++){
    const X=(j+i%2*.5)*(52+i*28)+pan
    const pts=[]
    for(let u=0;u<7;u++)pts.push([X+(30+i*16)*S(u*T/6),Y+(8+i*i)*C(u*T/6)])
    path(pts,'#f7fbff93',1+i*.34)
   }
  }
  break
 }
 case 16:{
  sky('#3d84ae','#9fe9ed',130,-118,59)
  ridge(1,73,50,'#396c8c')
  water(83,130,'#176690')
  for(let i=0;i<6;i++){
   const X=[201,-354,-167,348,42,-235][i]+pan*.23*i+31*S(.23*t+i)
   const Y=82+i*23+4*C(1.55*t+i)
   const scale=.3+i*.18
   c.save()
   c.translate(X,Y)
   c.scale(scale,scale)
   c.rotate(.035*S(t+i))
   path([[0,-188],[0,0]],deep,3)
   poly([[0,-180],[-24-f*53,-38],[-6,-32]],k)
   c.beginPath()
   c.moveTo(5,-165)
   c.quadraticCurveTo(29+65*f,-109,80,-27)
   c.lineTo(5,-38)
   c.fillStyle=white
   c.fill()
   poly([[-90,-17],[85,-17],[65,0],[-73,0]],deep)
   path([[-66,5],[65,4],[212,13]],'#fffbdf8e',2)
   c.restore()
  }
  break
 }
 case 17:{
  sky('#4c7899','#dff6ff',223,-175,60)
  for(let i=0;i<6;i++){
   const X=[-452,386,0,-255,116,457][i]+pan*.3*i
   const Y=[-120,-140,-195,-81,-53,-89][i]+rise
   const D=185+i*30
   const face=[X+27,266]
   poly([[X-D,267],[X,Y],face],i<3?'#87b3c8':'#365673')
   poly([[X+D,267],[X,Y],face],i<3?'#5480ab':'#182f53')
   for(let j=-4;j<=4;j++){
    const length=(.1+f*.52)*(.52+rnd(i*30+j+19))
    const tip=[X+j*D*.24*length,Y+(266-Y)*length]
    poly([[X,Y],tip,[tip[0]-D*.33*length,tip[1]-length*41]],j<=0?white:k+'92')
   }
  }
  ridge(2,260,104,sea)
  for(let i=0;i<225;i++)disc(rnd(i)*1400-700+S(.84*t+i)*45,fract(rnd(i+21)+t*.16)*660-330,.5+2*rnd(i+6),white+'aa')
  break
 }
 case 18:{
  sky('#132348','#32384f',-225,90,0)
  city(pan*.6,104,48,154,'#13152b')
  water(101,-228,sea)
  for(let i=0;i<55;i++){
   const X=rnd(i)*1120-560+pan
   const Y=rnd(i+81)*210-50+rise
   const lamp=i%4?k:'#ff9768'
   shine(X,Y,12+53*rnd(i),lamp+'9a')
   disc(X,Y,2+13*rnd(22+i),lamp+'88')
  }
  for(let i=0;i<150;i++){
   const X=rnd(i*5)*1210-605
   const Y=fract(rnd(i+36)+t*.037*(.21+rnd(i)*2))*680-340
   const D=1+(3+9*f)*rnd(i+57)
   disc(X,Y,D,'#08102692')
   disc(X+D*.21,Y+D*.34,D*.43,k+'ba')
   disc(X-D*.23,Y-D*.45,D*.17,white)
  }
  for(const sign of [-1,1])rect(sign*427-15+pan*1.2,-B,30,2*B,deep)
  break
 }
 case 19:{
  sky('#493e67','#ff9c68',-34,-75,93)
  city(pan*.45,116,53,149,'#68445a')
  water(116,0,'#534259')
  for(let j=0;j<3;j++){
   const X=j*307-405+pan
   const Y=-182+45*(j%2)+rise
   path([[X-42,120],[X,Y],[X+53,120]],deep,16)
   path([[X-82,Y],[X+237,Y]],deep,17)
   path([[X-75,Y],[X,Y-52],[X+180,Y]],deep,4)
   const rope=62+(32+99*f)*(.5+.5*C(t+j))
   rect(X+119,Y,3,rope,deep)
   rect(X+84,Y+rope,74,31,k)
  }
  rect(-L,97,2*L,27,deep)
  for(let i=0;i<17;i++){
   const X=66*i-537+pan
   for(let j=0;j<1+floor(3*rnd(i+1));j++){
    rect(X,67-j*31,63,29,j%2?sea:'#923c43')
    for(let u=0;u<9;u++)rect(X+6+6*u,72-j*31,2,19,k+'76')
   }
  }
  const X=-122+pan+140*S(t*.19)
  poly([[X-175,174],[X+151,174],[X+117,211],[X-137,211]],deep)
  rect(X-120,126,80,50,deep)
  rect(X-111,134,61,9,k)
  break
 }
}
