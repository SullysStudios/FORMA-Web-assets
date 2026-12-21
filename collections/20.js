// Compact cards keep labels and values together in a smaller footprint than full-page sections.
const opts=Array.from({length:3},(_,i)=>words[i]||String(i+1))
const heading=words[3]||text
const pick=chosen>=0?chosen%3:hasFocus?focusIndex%3:floor(fract(t/11.4)*3)
const detailOf=i=>words[i+4]||opts[i]
const detail=detailOf(pick)
const bright=[1,2,5,8,9,12,13,14,16,18].includes(n)
const card=bright?'#f8f5ec':'#181d25',fg=bright?'#1b2426':'#f4f5f9',line=fg+'38'
const pulse=t*.81+mx*.002,dip=S(pulse),amount=.5+f
const marks=(count,fn)=>{for(let i=0;i<count;i++)fn(i)}
const stroke=(X,Y,A,B,col=line,width=1.2)=>path([[X,Y],[A,B]],col,width)
const oval=(X,Y,A,B,angle,col)=>{
 c.beginPath();c.ellipse(X,Y,A,B,angle,0,T);c.fillStyle=col;c.fill()
}
const arc=(X,Y,r,a,b,col,width)=>{
 c.beginPath();c.arc(X,Y,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
const label=(str,X,Y,size,width,weight=540,col=fg)=>{
 c.font=font(size,weight);c.fillStyle=col;c.textAlign='left';c.textBaseline='middle';c.fillText(str,X,Y,width)
}
const controls=(X=-196,Y=156,A=182)=>{
 marks(3,i=>{
  const xx=X+A*i,on=i===pick
  box(xx-A/2+5,Y-25,A-10,50,13,on?fg:card,on?fg:line)
  type(opts[i],xx,Y,20,on?card:fg,A-40,on?680:500)
  hotspot(i,xx,Y,A-12,50)
 })
}
const split=()=>{
 label(heading,-315,-149,39,355,670)
 marks(3,i=>{
  const Y=-54+i*74,on=i===pick
  box(-320,Y-29,269,58,13,on?fg:card,line)
  label(opts[i],-296,Y,23,190,570,on?card:fg)
  if(on)disc(-80,Y,7,k)
  hotspot(i,-185,Y,263,56)
 })
 label(detail,-314,168,22,600,520)
}
const rows=()=>{
 label(heading,-315,-152,39,507,650)
 label(detail,-313,90,24,617,480)
 controls(-208,162,208)
}
const panel=(drawCard)=>{
 c.save();box(-327,-111,654,163,17,fg+'0b');c.clip();drawCard();c.restore()
}
box(-w/2,-h/2,w,h,0,gradient(-370,-300,410,320,['#11161e','#262831','#0a1119']))
disc(mx*.06-145,15+my*.035,258+12*dip,soft)
box(-362,-214,736,457,34,'#00000038')
box(-368,-225,736,450,32,card,line)
c.lineCap='round';c.lineJoin='round'
switch(n){
 case 0:{
  const glyph=words[6]||'Aa',weight=[300,510,900][pick]
  label(heading,-310,-155,38,316,650)
  label(detailOf(0),-310,-58,67,249,weight)
  label(detailOf(1),-310,11,23,260,450)
  disc(158,-46,129,soft)
  c.save();c.clip()
  type(glyph,151+dip*17,-55+my*.03,183+123*f,k,490,weight)
  c.restore()
  controls(-208,158,208)
  break
 }
 case 1:{
  rows()
  const count=2+2*pick,r=32+12*f
  panel(()=>marks(count,i=>{
   const X=(i-(count-1)/2)*101,Y=-24+6*S(pulse+i*.72)
   disc(X+2,Y+4,r+4,'#30241922');disc(X,Y,r+3,'#fffcf6');disc(X,Y,r,k)
   disc(X,Y,r*.77,'#b97642')
   marks(13,j=>oval(X+19*S(j*7),Y+19*C(j*3),5,2,j+pulse,'#f5d5a0'))
  }))
  break
 }
 case 2:{
  split()
  const X=157
  box(X-54,24,108,87,16,'#bb7554')
  if(pick===2)marks(42,i=>disc(X-43+86*rnd(i),40+60*rnd(i+4),2+i%3,'#583521'))
  if(pick===0)disc(X+97,-125,28+4*dip,'#f2ba4f')
  if(pick===1)marks(24,i=>{
   const xx=61+216*rnd(i),yy=-176+162*fract(t*.41+rnd(i*3))
   stroke(xx,yy,xx-4,yy+9,'#5c94ca',3)
  })
  marks(7,i=>{
   const a=(i-3)*(.24+.13*f)+.05*dip
   const X1=X+S(a)*94,Y1=25-C(a)*130
   stroke(X,30,X1,Y1,'#225d3e',3)
   oval(X1,Y1,22,48,a,i%2?k:'#276b4d')
   stroke(X1,Y1,X1+27*S(a),Y1-27*C(a),'#fff7ce88',1.5)
  })
  break
 }
 case 3:{
  rows()
  panel(()=>{
   box(-312+208*pick,-113,208,167,0,soft)
   marks(104,i=>{
    const X=-308+6*i,a=7+(25+39*f)*abs(S(i*.29)*C(i*.67))
    box(X-1.6,-26-a,3.2,a*2,2,floor(i/35)===pick?k:line)
   })
   const xx=-310+208*pick+206*fract(pulse*.31)
   stroke(xx,-96,xx,39,pale,2);disc(xx,-94,4,k)
  })
  break
 }
 case 4:{
  rows()
  const points=[[-297,29],[-150,-49-47*f],[99,-34],[303,29]]
  panel(()=>{
   marks(13,i=>stroke(i*49-294,30,i*49-294,-98,fg+'1a'))
   path(points,fg+'56',3)
   const [X,Y]=points[pick],[A,B]=points[pick+1],u=fract(pulse*.32)
   stroke(X,Y,A,B,k,5)
   disc(X+u*(A-X),Y+u*(B-Y),10,pale)
   for(const point of points)disc(...point,5,k)
  })
  break
 }
 case 5:{
  label(heading,-313,-155,36,499,630)
  stroke(-308,-102,-308,82,k,7)
  type('“',-246,-14,134,fg,74,800)
  label(detail,-174,-20,39,476,520)
  stroke(-173,40,-169+(157+125*f)*(.74+.24*dip),40,k,5)
  controls(-206,152,206)
  break
 }
 case 6:{
  rows()
  panel(()=>{
   const ridge=q=>[q*623-312,33-107*q-(9+15*f)*S(q*18)-6*S(q*47)]
   const route=Array.from({length:126},(_,i)=>ridge(i/125))
   path([[-312,52],...route,[312,52]],soft,1,true);path(route,k,2.5)
   const [X,Y]=ridge([.16,.64,.91][pick])
   stroke(X,51,X,Y,k,2);disc(X,Y,16+5*dip,mid);disc(X,Y,6,pale)
  })
  break
 }
 case 7:{
  rows()
  panel(()=>{
   stroke(-195,-93,195,-93,k,4)
   marks(3,i=>marks(13,j=>{
    const X=(j-6)*(29+6*i),Y=-56+39*i-(9+16*f)*((j-6)/6)**2
    box(X-10,Y,20,15,5,i===pick?k:line)
    if(i===pick)box(X-10,Y+13,20,4,2,pale+'88')
   }))
   disc(dip*175,-93,5,pale)
  })
  break
 }
 case 8:{
  split()
  const X=162
  oval(X,86,135,27,0,'#28313a29')
  c.save();box(X-128,52,256,69,34,'#305f66');c.restore()
  for(let i=0;i<3;i++){
   const Y=40-i*(49+23*f)-(i===pick?13+4*dip:0)
   oval(X,Y,128,29,0,i===pick?[fg,'#cf612f','#4d7b3c'][i]:'#e4dfd3')
   marks(43,j=>{
    const a=j*2.4,r=sqrt(j/43)
    oval(X+111*r*C(a),Y+21*r*S(a),[7,13,17][i],i+3,a,i===pick?[k,'#ffcc69',k][i]:'#fffdf5')
   })
  }
  break
 }
 case 9:{
  rows()
  panel(()=>{
   const u=15+27*f
   box(-328,-113,656,168,0,k)
   for(let row=-7;row<=7;row++){
    if(pick===0)stroke(-332,row*u+11*dip,334,row*u-45+11*dip,fg,u*.34)
    else for(let col=-24;col<=24;col++){
     const X=col*u+10*dip,Y=row*u
     if(pick===2)disc(X,Y,u*.23,fg)
     else if((row+col)%2===0)box(X,Y,u,u,0,fg)
    }
   }
  })
  break
 }
 case 10:{
  split()
  const X=146,Y=-28,r=102+29*f
  disc(X,Y,r,'#0b1015')
  const start=([9,4,18][pick]-6)*T/24
  arc(X,Y,r-24,start,start+T/8,k,23)
  marks(24,i=>{
   const a=i*T/24
   stroke(X+(r-9)*C(a),Y+(r-9)*S(a),X+r*C(a),Y+r*S(a),pale,i%6?1:4)
  })
  const a=start+(1+dip)*PI/8
  stroke(X,Y,X+(r-25)*C(a),Y+(r-25)*S(a),pale,3);disc(X,Y,7,k)
  break
 }
 case 11:{
  label(heading,-314,-157,44,577,680)
  marks(3,i=>{
   const Y=-62+91*i,on=i===pick
   box(-319,Y-36,638,72,16,on?soft:fg+'09')
   if(on)box(-313,Y-27,5,54,2,k)
   label(opts[i],-285,Y,22,121,680,on?k:fg)
   label(detailOf(i),-122,Y,24,392,490)
   if(on)stroke(-121,Y+21,-120+(95+154*f)*(.8+.18*dip),Y+21,k,2)
   hotspot(i,0,Y,628,70)
  })
  break
 }
 case 12:{
  split()
  const X=160,A=88+pick*(19+13*f),B=113+pick*53
  const Y=87-B+6*dip
  box(X-25,Y-28,50,50,9,null,fg)
  box(X-A/2,Y,A,B,15,k,fg)
  marks(4,i=>stroke(X-A*.3+A*i*.2,Y+17,X-A*.3+A*i*.2,Y+B-17,fg+'60',3))
  for(const d of [-1,1])disc(X+d*A*.31,Y+B+7,8,fg)
  stroke(X-A*.7,117,X+A*.7,117,fg)
  break
 }
 case 13:{
  split()
  box(18,-105,268,22,8,k,fg)
  for(const d of [-1,1])stroke(153+d*86,-82,153+d*97,91,fg,14)
  stroke(65,0,243,0,fg,7)
  const X=[67,263,250][pick]+6*dip,Y=[-87,-103,81][pick],r=36+18*f
  disc(X,Y,r,card);c.save();c.clip()
  box(X-r,Y-9,r*2,21,3,k,fg)
  if(pick===0)box(X-12,Y-3,24,r,2,'#9d5d38',fg)
  if(pick===2)box(X-r,Y+13,r*2,9,3,fg)
  c.restore();arc(X,Y,r,0,T,fg,4)
  break
 }
 case 14:{
  rows()
  panel(()=>{
   const width=76+64*f
   marks(3,i=>{
    const X=(i-1)*(width+16)-width/2
    const Y=i===pick?-93+5*dip:-62
    box(X,Y,width,182,8,i===pick?k:'#30313c')
    stroke(X+11,Y+6,X+11,62,pale+'54',2)
    type(opts[i],X+width/2+4,Y+39,22,i===pick?dark:pale,width-28,650)
    stroke(X+20,Y+69,X+width-14,Y+69,pale,2)
   })
  })
  break
 }
 case 15:{
  rows()
  panel(()=>marks(3,i=>{
   const Y=-30+(i-1)*(30+22*f),col=i===pick?k:line
   stroke(-282,Y,282,Y,col,2)
   for(const X of [-282,282])disc(X,Y,6,col)
   const X=-272+544*fract(pulse*[.1,.22,.39][i])
   box(X-13,Y-7,26,14,7,col)
   if(i===pick)disc(X,Y,4,dark)
  }))
  break
 }
 case 16:{
  rows()
  panel(()=>{
   box(-332,-116,666,172,0,gradient(-317,-102,321,32,[k,pale]))
   const shift=(1-pick)*(50+71*f)+10*dip
   marks(4,i=>{
    const X=-242+i*110
    path([[X,-103],[X+79,-103],[X+79+shift,55],[X+shift,55]],'#fffcefdb',1,true)
   })
   box(-317,-109,14,164,0,'#48261d60')
  })
  break
 }
 case 17:{
  split()
  const X=163,Y=-30,r=126
  for(let i=2;i>=0;i--){
   const radius=[46,99,126][i]
   disc(X,Y,radius,i===pick?k:['#f8c885','#b95738','#2e577c'][i])
   arc(X,Y,radius,0,T,line,2)
  }
  const a=.64*pulse,radius=[19,69,111][pick]+8*f
  disc(X+radius*C(a),Y+radius*S(a),6,pale)
  break
 }
 case 18:{
  split()
  box(30,33,267,78,0,k)
  oval(124,43,74,18,0,'#32291428')
  oval(124,-7,48,73,0,'#a15b37')
  box(102,-117,44,86,12,'#a15b37')
  disc(209,23,39,'#343941')
  const [X,Y]=[[205,19],[118,-63],[59,76]][pick]
  const A=X+(pick===0?-1:1)*(56+51*f)
  path([[X,Y],[A,Y-37],[A,Y-72]],fg,2)
  disc(X,Y,11+3*dip,soft);disc(X,Y,5,pale);disc(A,Y-72,6,fg)
  break
 }
 case 19:{
  split()
  const X=158,Y=-24,r=112
  marks(3,i=>{
   const start=i*T/3-PI/2,end=start+T/3-.17
   arc(X,Y,r,start,end,i===pick?k:line,12+18*f)
   if(i===pick){
    const a=start+fract(pulse*[.18,.47,.24][pick])*(end-start)
    disc(X+r*C(a),Y+r*S(a),8,pale)
   }
  })
  type(opts[pick],X,Y,28,pale,158,580)
  break
 }
}
