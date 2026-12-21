// One heading, three choices and their corresponding details are fully editable.
const items=Array.from({length:3},(_,i)=>words[i]||String(i+1))
const heading=words[3]||text
const selected=chosen>=0?chosen%3:hasFocus?focusIndex%3:floor(fract(t/13.5)*3)
const info=i=>words[4+i]||items[i]
const note=info(selected)
const day=[0,3,4,6,10,11,14,16,19].includes(n)
const surface=day?'#f3eee6':'#10151b',fg=day?'#171a1e':'#f9f7f2',rule=fg+'38'
const timeA=t*.78+mx*.0013, sway=S(timeA), amount=.45+f
const dots=(total,drawPoint)=>{for(let i=0;i<total;i++)drawPoint(i)}
const line=(X,Y,A,B,ink1=rule,lw=1)=>path([[X,Y],[A,B]],ink1,lw)
const shape=(pts,fill)=>path(pts,fill,1,true)
const oval=(X,Y,A,B,angle,color)=>{
 c.fillStyle=color;c.beginPath();c.ellipse(X,Y,A,B,angle,0,T);c.fill()
}
const label=(str,X,Y,size,width,weight=550,col=fg)=>{
 c.fillStyle=col;c.font=font(size,weight);c.textAlign='left';c.textBaseline='middle'
 c.fillText(str,X,Y,width)
}
const masked=(X,Y,A,B,r,fn)=>{
 c.save();box(X,Y,A,B,r,null);c.clip();fn();c.restore()
}
const option=(i,X,Y,A,B)=>{
 const on=i===selected
 box(X-A/2,Y-B/2,A,B,B/2,on?fg:surface,fg+'66')
 type(items[i],X,Y,21,on?surface:fg,A-29,570)
 if(on)disc(X-A/2+14,Y,4,k)
 hotspot(i,X,Y,A,B)
}
const headline=()=>{
 label(heading,-436,-225,59,847,580)
 line(-435,-163,435,-163)
}
const baseline=()=>{
 dots(3,i=>option(i,-308+i*176,215,159,57))
}
const stacked=()=>{
 label(heading,-436,-211,54,421,630)
 dots(3,i=>{
  const Y=-88+i*97,on=i===selected
  line(-435,Y-48,-45,Y-48)
  label(items[i],-433,Y,32,297,on?690:450)
  if(on)disc(-70,Y,11+1.5*sway,k)
  else line(-84,Y,-61,Y,fg,2)
  hotspot(i,-241,Y,379,78)
 })
 line(-435,155,-45,155)
 label(note,-435,215,23,415,470)
}
const footer=()=>{
 label(note,-435,215,27,398,500)
 dots(3,i=>option(i,52+i*155,215,142,55))
}
box(-w/2,-h/2,w,h,0,surface)
c.lineJoin='round'
switch(n){
 case 0:{
  stacked()
  const X=241,Y=2
  disc(X+7,Y+13,211,'#36170a24');disc(X,Y,211,'#fffdf8')
  disc(X,Y,173,'#ede6de');disc(X,Y,168,'#fffdf9')
  const food=['#973a45','#376043','#e5893b'][selected]
  dots(11,i=>{
   const a=i*T/11+timeA*.18,r=60+19*amount+18*S(i+timeA)
   const xx=X+C(a)*r,yy=Y+S(a)*r
   oval(xx+3,yy+4,42,26,a,'#30241932')
   oval(xx,yy,42,26,a,food);oval(xx,yy,36,21,a,k+'8c')
   oval(xx,yy,18,5,a+.93,'#395734')
  })
  dots(42,i=>disc(X+120*S(i)*rnd(i),Y+108*C(i)*rnd(i+6),1+2*rnd(i),i%2?'#fcdd7f':'#392b19'))
  break
 }
 case 1:{
  headline()
  const rooms=[[-430,-126,265,264],[-150,-126,350,264],[215,-126,215,264]]
  rooms.forEach(([X,Y,A,B],i)=>{
   const on=i===selected
   box(X,Y,A,B,3,on?soft:'#1d242d',on?k:rule)
   const arm=on?21+7*f:8
   line(X,Y,X+arm,Y,on?k:rule,5);line(X,Y,X,Y+arm,on?k:rule,5)
   masked(X,Y,A,B,0,()=>{
    if(on)disc(X+A/2+mx*.06,Y+130,(58+68*f)*(1+.09*sway),k+'22')
    dots(i===0?6:i===1?32:9,j=>{
     const cols=[3,8,3][i],xx=X+A*(.15+.7*(j%cols)/(cols-1)),yy=Y+56+floor(j/cols)*[88,34,48][i]
     if(i===2)disc(xx,yy,15+(j%2)*7,on?mid:rule)
     else box(xx-(i?7:20),yy-7,i?14:40,14,3,on?mid:rule)
    })
   })
   type(items[i],X+A/2,Y+B-43,25,fg,A-35)
   hotspot(i,X+A/2,Y+B/2,A-7,B-8)
  })
  type(note,0,212,37,k,804,510)
  break
 }
 case 2:{
  headline()
  for(let j=-6;j<=6;j++){
   line(-430,j*22,430,j*22,fg+'16')
   line(j*68,-133,j*68,133,fg+'16')
  }
  dots(140,i=>{
   const X=-418+rnd(i)*823,Y=-138+rnd(i+1)*275
   if(C(X*.014)+S(Y*.03)>-.6)disc(X,Y,1.7,fg+'4a')
  })
  const reach=[255,528,805][selected],arc=95+120*f,step=fract(timeA*.23)
  const route=q=>[-402+q*reach,72-arc*4*q*(1-q)]
  path(Array.from({length:81},(_,i)=>route(i/80)),k,3)
  for(const q of [0,1]){disc(...route(q),14,soft);disc(...route(q),6,k)}
  disc(...route(step),10,pale);disc(...route(step),22,soft)
  footer()
  break
 }
 case 3:{
  headline()
  dots(3,i=>{
   const X=-432+i*291,Y=14-i*(34+29*f)+(i===selected?5*sway:0)
   box(X,Y,277,183-Y,8,i===selected?k:'#e6dfd3')
   label('0'+(i+1),X+17,Y+37,29,196,450)
   label(items[i],X+17,141,33,247,690)
   hotspot(i,X+138,(183+Y)/2,264,168-Y)
  })
  label(note,-430,231,24,780,510)
  break
 }
 case 4:{
  stacked()
  const X=16,Y=-225,A=421,B=460
  masked(X,Y,A,B,200,()=>{
   box(X,Y,A,B,0,gradient(0,-220,0,155,[['#b8d4cb','#f5dec2','#91c2d4'][selected],k,pale]))
   disc(231+92*sway,-70,58,'#fffbdc')
   for(let j=0;j<5;j++){
    const horizon=[]
    for(let xx=X;xx<=X+A+6;xx+=4){
     const yy=2+46*j+(23+39*f)*S(xx*.014+j+sway*.22)+my*.016*j
     horizon.push([xx,yy])
     if(selected===0&&xx%20===0)horizon.push([xx+6,yy-48*rnd(xx+j)])
    }
    shape([...horizon,[450,260],[10,260]],['#284a40','#b76c43','#36678c'][selected]+['50','78','99','bb','ff'][j])
   }
   if(selected===2)for(let j=0;j<17;j++)line(12,88+j*9,445,88+j*9,'#ffffff47')
  })
  break
 }
 case 5:{
  stacked()
  const X=223,Y=5
  dots(3,j=>{
   const i=2-j,r=74+i*(45+25*f)
   disc(X,Y,r,i===selected?k+'44':surface)
   c.lineWidth=1.6;c.strokeStyle=i===selected?k:rule;c.stroke()
   dots(16,z1=>disc(X+r*C(z1*T/16),Y+r*S(z1*T/16),2,fg+'70'))
  })
  const radius=74+selected*(45+25*f)
  disc(X,Y,10,k);disc(X+radius*C(timeA),Y+radius*S(timeA),8,pale)
  line(X,Y,X+radius*C(timeA),Y+radius*S(timeA),k,2)
  break
 }
 case 6:{
  headline()
  dots(3,i=>{
   const X=(i-1)*277,on=i===selected
   c.save();c.translate(X,17);c.rotate(on ? .11*amount*sway:0)
   box(-115,-141,230,274,1,on?dark:'#d6d2c9')
   masked(-114,-140,228,207,0,()=>{
    for(let j=0;j<20;j++){
     const col=j%2?k:on?pale:dark
     if(i===0)box(-123,-126+j*10,145+64*C(timeA+j*.37),8,0,col)
     if(i===1)disc(0,-42,(20-j)*6,col)
     if(i===2)box((j%5-2)*43-17,floor(j/5)*44-121,34,34,2,j%3?k:col)
    }
   })
   type(items[i],0,99,28,on?pale:fg,180)
   hotspot(i,0,0,218,264);c.restore()
  })
  type(note,0,223,34,fg,817,490)
  break
 }
 case 7:{
  headline()
  const peak=62+67*f,offset=mx*.015+timeA*2
  dots(48,i=>{
   const X=-426+i*18.1
   const zone=i<16?0:i<32?1:2
   const value=72+peak*(1+.54*C(i*.31)+.24*S(i*.9+offset))*.91
   box(X,138-value,12,value,6,zone===selected?k:'#4a515a')
  })
  footer()
  break
 }
 case 8:{
  stacked()
  for(const i of [(selected+1)%3,(selected+2)%3,selected]){
   c.save();c.translate(230,9)
   c.rotate((i-selected)*(.09+.083*f)+sway*.046)
   box(-147,-200,294,400,6,[k,'#e3c08b','#a4c9fa'][i],'#282335')
   masked(-146,-198,292,309,5,()=>{
    dots(16,j=>{
     if(i===0)oval(0,-121+j*14,74+32*S(j*.44+timeA),33,0,j%2?surface:pale)
     if(i===1)line(-133+j*18,-200,128-j*17,110,surface,6)
     if(i===2)box(-126+j*16,-40-76*abs(S(timeA+j*.46)),8,155*abs(S(timeA+j*.46))+8,4,surface)
    })
   })
   type(items[i],0,151,44,dark,249)
   c.restore()
  }
  break
 }
 case 9:{
  stacked()
  for(let j=-11;j<=11;j++)for(let i=-10;i<=10;i++){
   const q=i/10,r=j/11
   const inside=[q*q+r*r<.7+.46*r,abs(r)<.94&&abs(q)<.84*(1-r*r)&&q*r<.16,abs(q)<.86&&r>abs(q)-.93&&r<.87][selected]
   if(!inside)continue
   const a=.6*S(i*.43+j*.4+timeA)
   disc(222+19*i+a*5,17*j+a*10,(3.8+3*f)*(1+a*.44),i===0?pale:k)
  }
  break
 }
 case 10:{
  headline()
  const way=q=>[-305+610*q,42-(40+90*f)*S(q*PI)]
  path(Array.from({length:91},(_,j)=>way(j/90)),fg+'65',3)
  disc(...way(fract(timeA*.22)),10,k)
  dots(3,i=>{
   const [X,Y]=way(i/2)
   disc(X,Y,49,selected===i?k:surface);c.lineWidth=2;c.strokeStyle=fg;c.stroke()
   type(String(i+1),X,Y,30,fg,60,500)
   type(items[i],X,Y+83,24,fg,256,650)
   hotspot(i,X,Y+14,210,160)
  })
  line(-430,172,430,172)
  type(note,0,223,35,fg,780,500)
  break
 }
 case 11:{
  stacked()
  const X=227,Y=30,spread=(16+40*f)*([.3,.7,1][selected]+.1*sway)
  const timber=gradient(X-165,0,X+166,0,['#764427',k,'#804220'])
  for(const i of [-1,1]){
   const leg=X+i*(93+spread)
   line(leg,Y,leg+i*19,Y+173,timber,18)
   line(leg-i*32,Y,leg-i*22,Y+126,'#75462b',13)
   line(leg-i*30,Y,leg-i*30,Y-171-spread,timber,12)
  }
  box(X-136,Y-24-spread*.38,272,39,14,timber)
  box(X-135,Y-211-spread*.72,270,74,24,timber)
  dots(8,i=>line(X-107,Y-198+i*6-spread*.72,X+107,Y-191+i*6-spread*.72,'#5839235c'))
  break
 }
 case 12:{
  headline()
  const X=-230
  disc(X,8,144,'#30313c')
  dots(20,i=>{
   disc(X,8,138-i*4,(i%2)?'#13161f':'#252830')
  })
  disc(X,8,57,k)
  type(items[selected],X,8,23,dark,96,700)
  disc(X+42*C(timeA),8+42*S(timeA),5,dark)
  for(let i=0;i<57;i++){
   const height=10+abs(S(i*.32+timeA)*C(i*(.7+selected*.19)))*(41+69*f)
   box(-28+8*i,8-height,4,height*2,2,i<28+20*sway?k:rule)
  }
  footer()
  break
 }
 case 13:{
  headline()
  const route=q=>[-337+674*q,-24+(35+65*f)*S(q*T)]
  const tracks=Array.from({length:121},(_,i)=>route(i/120))
  path(tracks,k,9);path(tracks,surface,4)
  dots(53,i=>{
   const [X,Y]=route(i/52)
   line(X,Y-8,X,Y+8,k,1.5)
  })
  dots(3,i=>{
   const [X,Y]=route(i/2)
   disc(X,Y,24,fg);disc(X,Y,16,selected===i?k:surface)
   type(items[i],X,Y+147,28,fg,231)
   hotspot(i,X,Y+146,224,60)
  })
  const q=clamp(selected*.5+.12*sway,.05,.95),[X,Y]=route(q)
  c.save();c.translate(X,Y);c.rotate(Math.atan2((35+65*f)*T*C(q*T),674))
  box(-45,-16,90,32,12,k);dots(4,i=>box(-34+i*18,-7,12,10,3,dark))
  c.restore()
  type(note,0,221,30,k,800,500)
  break
 }
 case 14:{
  stacked()
  const peak=106+43*f,wide=172+35*sway
  for(let i=-12;i<=12;i++){
   const X=226+wide*i/12,Y=peak+24*C(i/5)
   const A=226+(selected===2?59:wide)*i/12,B=-149+13*C(i/5)
   if(selected===2){
    const step=wide/12
    shape([[X,Y],[A,B],[A+59/12,B],[X+step,Y]],i%2?k:'#c76d36')
   }else{
    line(X,Y,A,B,selected===0?rule:k,selected===0?1:5)
    if(selected===0&&i%3===0)disc(A,B,4,fg)
   }
  }
  if(selected===2){oval(226,peak,wide+12,22,0,'#653517');oval(226,peak,wide,16,0,pale)}
  else{line(27,-181,427,-181,fg);line(27,214,427,214,fg)}
  break
 }
 case 15:{
  headline()
  for(let i=0;i<3;i++){
   const X=(i-1)*273,Y=6
   if(i<2)line(X,Y,X+273,Y,mid,3)
   dots(9,j=>{
    const a=j*T/9+timeA*(.18+i*.04)
    const radius=(i===selected?86:67)+f*32+10*C(j+timeA)
    const ax=X+radius*C(a),ay=Y+radius*S(a)
    line(X,Y,ax,ay,rule,1.5);disc(ax,ay,j%3===0?10:5,i===selected?k:fg)
   })
   disc(X,Y,55,i===selected?k:surface)
   type(items[i],X,Y,20,i===selected?dark:fg,94)
   hotspot(i,X,Y,212,216)
  }
  type(note,0,221,34,fg,790,510)
  break
 }
 case 16:{
  stacked()
  box(23,-217,412,434,30,'#51382b');box(37,-203,384,406,24,'#291e19')
  const total=[1,9,3][selected]
  dots(total,i=>{
   const X=229+(total===9?(i%3-1)*(95+20*f):total===3?(i-1)*(92+21*f):0)
   const Y=(total===9?floor(i/3)-1:0)*106+5*S(timeA+i)
   c.save();c.translate(X,Y);c.rotate((total===3?-.08:-.33)+.05*sway)
   const A=[136+17*f,44,40][selected],B=[120,44,165][selected]
   oval(6,7,A,B,0,'#170e09')
   oval(0,0,A,B,0,gradient(-A,-B,A,B,[k,'#d78439','#804322']))
   for(let j=-1;j<=1;j++)oval(0,j*B*.44,A*.65,B*.057,-.31,'#ffdfaa')
   c.restore()
  })
  dots(4,i=>path(Array.from({length:16},(_,j)=>[122+i*65+7*C(j*.5+timeA),-157-j*6]),'#fff9dd70',2))
  break
 }
 case 17:{
  headline()
  dots(3,i=>{
   const on=selected===i,X=-410+283*i,Y=-94-(on?19+25*f+8*sway:0)
   box(X+5,Y+8,254,199,20,'#0006')
   box(X,Y,254,199,20,on?k:'#252b38',on?pale:rule)
   for(let j=0;j<=i;j++){
    disc(X+48+20*j,Y+46,22,on?dark:k)
    disc(X+48+20*j,Y+46,19,on?k:'#252b38')
   }
   label(items[i],X+21,Y+148,32,212,640,on?dark:fg)
   hotspot(i,X+127,Y+99,246,192)
  })
  type(note,0,211,34,fg,792,500)
  break
 }
 case 18:{
  headline()
  const X=-140,Y=-11+S(t*7)*selected*2
  const progress=fract(timeA*.5)
  for(let i=0;i<44;i++){
   const xx=-428+((i-progress+44)%44)*19.5,r=selected===0?0:5+14*f
   line(xx,127,xx+20,127-r*rnd(i),selected===2?fg:k,selected?6:2)
   if(selected===2)disc(xx,141,9,fg)
  }
  disc(X,Y,129,k);disc(X,Y,111,surface)
  dots(24,j=>line(X,Y,X+111*C(j*T/24-timeA),Y+111*S(j*T/24-timeA),fg+'99',2))
  disc(X,Y,16,pale)
  dots(28,i=>{
   const u=fract(t*.9+i/28)
   disc(X+93+u*345,108-u*(1-u)*rnd(i)*390*amount,1+4*rnd(i),selected===2?pale:k)
  })
  footer()
  break
 }
 case 19:{
  stacked()
  for(let i=0;i<3;i++){
   const X=228,Y=(1-i)*(71+42*f)+(i===selected?-16+5*sway:0)
   const floorPoints=[[X-198,Y],[X-9,Y-85],[X+198,Y],[X+9,Y+85]]
   shape(floorPoints.map(([a,b])=>[a,b+12]),'#504034')
   shape(floorPoints,i===selected?k:'#dfd7c9')
   path([...floorPoints,floorPoints[0]],fg,1.5)
   line(X-118,Y-35,X+81,Y+53,fg,1.5)
   line(X+122,Y-29,X+15,Y+20,fg,1.5)
   if(i===selected)disc(X+53,Y-21,11,fg)
  }
  break
 }
}
