const xPos=active?mx/500:.74*S(t*.66+.2)
const yPos=active?my/300:.72*C(t*.83)
const X=xPos*384,Y=yPos*202
const arc=(a,b,r,colour,width=2,start=0,end=T)=>{
  c.beginPath()
  c.arc(a,b,r,start,end)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
const halo=(a,b,r,colour=k)=>{
  const fill=c.createRadialGradient(a,b,0,a,b,r)
  fill.addColorStop(0,colour+'95')
  fill.addColorStop(1,colour+'00')
  disc(a,b,r,fill)
}
const points=(len,fn)=>Array.from({length:len},(_,i)=>fn(i))
const polygon=(pts,fill)=>path(pts,fill,1,true)
const pick=hasFocus?focusIndex:hoverIndex>=0?hoverIndex:chosen
c.lineCap='round'
c.lineJoin='round'
switch(n){
 case 0:{
  const spacing=46
  for(let j=-8;j<=8;j++) for(let i=-5;i<=5;i++)disc(j*spacing,i*spacing,1.5,'#ffffff31')
  const curve=u=>[
    295*S(u)+87*C(u*(2+3*f)+xPos*3+t*.13),
    155*S(3*u+yPos*2)+73*C(5*u+xPos+t*.24)
  ]
  for(let j=0;j<9;j++){
    const segment=points(101,i=>curve((j*100+i)*T/300+t*.21))
    path(segment,j===8?k:mid,1.3+j*.13)
  }
  const [a,b]=curve(3*T+t*.21)
  halo(a,b,47)
  disc(a,b,7,pale)
  break
 }
 case 1:{
  const sectors=12,span=T/sectors
  for(let i=0;i<sectors;i++){
    c.save()
    c.rotate(span*i+t*.047)
    if(i%2)c.scale(1,-1)
    else c.rotate(-span)
    // Adjacent wedges share one mirrored edge.
    for(let j=0;j<6;j++){
      const a=span*(.5+.37*S(j+xPos+t*.24))
      const r=244-36*j
      const centre=[(r-23+16*yPos)*C(a),(r-23+16*yPos)*S(a)]
      const left=[r,0],right=[r*C(span),r*S(span)]
      const tip=[(r+9+32*f)*C(span*.5),(r+9+32*f)*S(span*.5)]
      polygon([left,centre,tip],j%2?mid:pale)
      polygon([right,centre,tip],j%2?k:soft)
    }
    c.restore()
  }
  break
 }
 case 2:{
  const peak=(a,b)=>exp(-.012*((a-10*xPos)**2+(b-7*yPos)**2))
  const project=(a,b)=>[(a-b)*13,(a+b)*6+66-(90+74*f)*peak(a,b)-16*S(.32*a+t)*C(.29*b)]
  for(let j=-14;j<=14;j++){
    const ridge=points(36,i=>project(i-17,j))
    polygon([...ridge,...points(36,i=>project(18-i,j+1))],gradient(0,-115,0,163,[mid,dark]))
    path(ridge,k,1.6)
    for(let i=-17;i<=18;i+=2)path([project(i,j),project(i,j+1)],soft,1)
  }
  const [a,b]=project(10*xPos,7*yPos)
  disc(a,b,7,pale)
  path([[a,b-7],[a,b-49]],pale,2)
  disc(a,b-49,4,k)
  break
 }
 case 3:{
  box(-410,-215,820,430,23,'#10121f','#ffffff25')
  const radius=87+184*f
  for(let j=-12;j<=12;j++)for(let i=-24;i<=24;i++){
    const a=i*16,b=j*16
    const d=hypot(a-X,b-Y)/radius
    const energy=clamp((1-d*.7+.06*S(18*d-t*4))**3)
    const colour=energy>.52?'#fff9d7':energy>.19?k:energy>.034?'#b45e91':'#353655'
    box(a-6,b-6,12,12,3,colour)
  }
  halo(X,Y,radius*.64)
  arc(X,Y,27,pale,2)
  for(let i=0;i<4;i++){
    const a=i*T/4
    path([[X+18*C(a),Y+18*S(a)],[X+34*C(a),Y+34*S(a)]],pale,2)
  }
  break
 }
 case 4:{
  const angle=(pick>=0?pick*2-1:xPos)*(.1+f*.26)
  polygon([[-98,210],[0,-94],[98,210]],gradient(-90,0,90,0,[soft,mid,soft]))
  box(-126,207,252,14,6,k)
  for(const side of [-1,1]){
    const a=side*269*C(angle),b=-88+side*269*S(angle)
    path([[0,-88],[a,b]],k,10)
    path([[a-108,b+141],[a,b],[a+108,b+141]],pale,2)
    disc(a,b,9,pale)
    box(a-116,b+139,232,14,6,k)
    type(words[side===1?1:0]||text,a,b+187,26,pale,220)
    hotspot(side===1?1:0,a,b+115,230,193)
  }
  disc(0,-88,23,pale)
  disc(0,-88,13,dark)
  break
 }
 case 5:
  for(let i=2;i>=0;i--){
    const a=254*(i-1),b=(i-1)*-49
    const focus=exp(-((xPos*1.36+1-i)**2)*(.7+3*f))
    c.save()
    c.globalAlpha=.26+.74*focus
    for(let j=0;j<26;j++){
      const angle=T*j/26+t*.058
      disc(a+114*C(angle),b+114*S(angle),7+17*(1-focus),j%2?k:pale)
      path([[a+55*C(angle),b+55*S(angle)],[a+97*C(angle),b+97*S(angle)]],k,3)
    }
    disc(a,b,54,soft)
    arc(a,b,41,pale,1)
    c.restore()
    type(words[i]||'',a,204,24,focus>.5?pale:k,236)
  }
  break
 case 6:{
  const source=X*.72
  for(const side of [-1,1]){
    const a=side*316
    box(a-83,-152,166,304,23,'#282930','#ffffff33')
    for(const [b,r] of [[-82,40],[43,67]]){
      disc(a,b,r,'#111119')
      const gain=clamp(1-abs(a-source)/580)
      arc(a,b,r*.8,k,1+6*gain)
      disc(a,b,r*(.37+.14*gain*S(9*t)),mid)
    }
    type(words[side>0?1:0]||'',a,194,26,pale,172)
  }
  for(let j=0;j<5;j++){
    const d=fract(j/5+t*.63)
    c.save()
    c.globalAlpha=1-d
    arc(source,Y*.43,22+d*(96+f*147),k,3)
    c.restore()
  }
  disc(source,Y*.43,13,pale)
  break
 }
 case 7:{
  const print=()=>{
    box(-391,-212,782,424,4,k)
    for(let j=0;j<119;j++){
      const B=j*3-174
      const pts=points(96,i=>{
        const a=i*7.6-361
        return [a,B+21*C(a*.018+j*.04+t*.3)*C(a*.005)]
      })
      path(pts,dark,1)
    }
    box(-275,-54,550,108,0,k)
    type(text,0,0,70,dark,490)
  }
  print()
  const a=X*.85,b=Y*.79
  c.save()
  c.beginPath()
  c.arc(a,b,106,0,T)
  c.clip()
  c.translate(a,b)
  c.scale(1.35+f*1.65,1.35+f*1.65)
  c.translate(-a,-b)
  print()
  c.restore()
  arc(a,b,110,dark,8)
  arc(a,b,114,pale,3)
  arc(a,b,97,'#ffffffa0',4,3.8,4.8)
  break
 }
 case 8:
  box(-395,-211,790,422,8,gradient(0,-211,0,211,['#20222a',k,'#887157']))
  disc(0,-78,80,pale)
  for(let i=0;i<25;i++){
    const A=i*31-372
    const angle=.23+1.23*exp(-(((A-X)/(99+135*f))**2))
    const width=29*C(angle),drop=31*S(angle)
    polygon([[A-13,-207],[A-13+width,-207+drop],[A-13+width,207],[A-13,207-drop]],gradient(A-13,0,A-13+width,0,['#1b1c24','#666471']))
    path([[A-13,-207],[A-13,207-drop]],'#eeeeff99',1.5)
  }
  break
 case 9:{
  const rooms=[[-137,-86],[137,-86],[-137,86],[137,86]]
  const index=pick>=0?pick:(xPos>=0?1:0)+(yPos>=0?2:0)
  rooms.forEach(([a,b],i)=>{
    const rise=i===index?28+34*f:0
    const B=b-rise
    const corners=[[a-132,B],[a,B-71],[a+132,B],[a,B+71]]
    const shade=i===index?k:mid
    polygon([[a-132,B],[a,B+71],[a+132,B],[a+132,b+26],[a,b+97],[a-132,b+26]],gradient(a,B,a,b+97,[shade,dark]))
    polygon(corners,i===index?k:'#383740')
    path([...corners,corners[0]],pale,2)
    type(words[i]||'',a,B,21,i===index?dark:pale,171)
    hotspot(i,a,B,210,113)
  })
  break
 }
 case 10:{
  c.save()
  c.beginPath()
  c.roundRect(-403,-215,806,430,22)
  c.clip()
  box(-403,-215,806,430,22,gradient(0,-215,0,215,['#26243d',k,'#fff2d7']))
  disc(211,-82,70,pale)
  for(let j=0;j<7;j++)box(-403,j*34-34,116+j*63,205,3,j%2?'#2f3242':'#3b4052')
  for(let j=0;j<9;j++){
    const wave=points(101,i=>[i*8.1-405,-xPos*148+17*j+(6+17*f)*S(i*.16-t*2+j*.59)])
    polygon([...wave,[405,230],[-405,230]],j===0?'#2e5166':'#152d428a')
    path(wave,j?k:pale,2)
  }
  c.restore()
  for(const i of [0,1])type(words[i]||'',i?300:-300,250,25,xPos*(2*i-1)>0?k:pale,260)
  break
 }
 case 11:{
  const letters=Array.from(text).slice(0,28)
  const step=812/max(1,letters.length)
  const size=min(123,step*1.34)
  for(let i=0;i<letters.length;i++){
    const a=(i-(letters.length-1)/2)*step
    const glow=exp(-(((a-X)/(85+151*f))**2))
    c.save()
    c.shadowBlur=29*glow
    c.shadowColor=k
    type(letters[i],a,0,size,glow>.38?k:'#9f96aa',step,550)
    c.restore()
    if(glow>.61)type(letters[i],a,0,size*.94,pale,step*.96,320)
  }
  path([[-409,105],[409,105]],mid)
  disc(X,105,7,k)
  break
 }
 case 12:{
  const entry=Y*.43
  halo(-84,entry,114)
  path([[-428,Y*.92],[-84,entry],[91,-.1*entry]],pale,6)
  const spectrum=['#ff908c','#ffb763','#fff981','#a3ffb4','#94d5ff','#aaa5ff','#dc93f4']
  spectrum.forEach((colour,i)=>{
    const b=(i-3)*(21+37*f)-entry*.51
    path([[91,-.1*entry],[429,b]],colour,6)
  })
  const prism=[[-171,169],[0,-196],[171,169]]
  polygon(prism,gradient(-100,-130,120,140,[soft,'#ffffff20',mid]))
  path([...prism,prism[0]],k,3)
  path([[-148,154],[0,-164],[148,154],[-148,154]],'#ffffff75',2)
  break
 }
 case 13:{
  const image=()=>{
    box(-294,-187,588,305,0,gradient(0,-187,0,125,[k,'#f5ede4']))
    disc(127,-71,66,pale)
    for(let j=0;j<5;j++){
      const pts=points(99,i=>[i*6-294,-55+j*27+39*C(i*.059+j)+14*S(i*.15+j*4)])
      polygon([...pts,[294,118],[-294,118]],'#17242b78')
    }
  }
  box(-316,-208,632,419,3,'#e9e0d5')
  type(text,0,165,25,dark,482)
  image()
  c.save()
  const wave=points(99,i=>[i*6-294,clamp(Y*.91-34+(5+18*f)*C(i*.18+t*2),-187,118)])
  c.beginPath()
  c.moveTo(-294,118)
  for(const [a,b] of wave)c.lineTo(a,b)
  c.lineTo(294,118)
  c.clip()
  box(-294,-187,588,305,0,'#47222b')
  c.restore()
  path(wave,k,3)
  break
 }
 case 14:{
  disc(-75,0,227,'#121217')
  for(let j=0;j<48;j++)arc(-75,0,87+j*2.84,j%7===0?mid:'#ffffff2b',.6+f)
  for(const a of [t*1.3,t*1.3+PI])arc(-75,0,162,'#ffffff14',138,a,a+.51)
  disc(-75,0,78,k)
  disc(-75,0,9,dark)
  type(words[manual&&flip>.5?1:0]||text,-75,31,21,dark,108)
  c.save()
  c.translate(250,-184)
  c.rotate(.36*(.5-xPos))
  path([[0,0],[-95,157],[-149,179]],pale,12)
  box(-178,166,61,26,6,k)
  c.restore()
  disc(250,-184,34,'#92939a')
  disc(250,-184,17,pale)
  hotspot(0,-75,0,454,454)
  break
 }
 case 15:{
  const r=71+66*f
  const angle=active?PI*xPos:t*1.35
  const a=-190+r*C(angle),b=r*S(angle)
  const slider=a+sqrt(354**2-b**2)
  disc(-190,0,150,'#292934')
  for(let i=0;i<9;i++){
    const q=i*T/9+angle
    disc(-190+113*C(q),113*S(q),28,dark)
  }
  arc(-190,0,150,k,4)
  for(const side of [-1,1])box(-44,side*58-5,459,10,5,mid)
  box(slider-42,-48,98,96,8,gradient(slider-42,0,slider+56,0,[pale,k,mid]))
  path([[-190,0],[a,b]],k,26)
  path([[a,b],[slider,0]],pale,17)
  for(const pt of [[-190,0],[a,b],[slider,0]]){
    disc(...pt,20,k)
    disc(...pt,9,dark)
  }
  break
 }
 case 16:{
  const a=X*.41,b=Y*.48
  for(let j=-13;j<=13;j++){
    const stream=points(119,i=>{
      const d=i*7.3-431-a
      const lift=exp(-(((d+20)/146)**2))*exp(-abs(j)*.17)
      const wake=clamp(d/200)*S(t*3-d*.052+j*.27)
      return [a+d,b*.42+j*14+(j<1?-59:41)*lift+wake*(3+13*f)]
    })
    path(stream,soft,1.5)
    const [u,v]=stream[floor(fract(t*.33+j*.43)*119)]
    disc(u,v,2.6,k)
  }
  c.beginPath()
  c.moveTo(a-95,b*.42)
  c.bezierCurveTo(a-95,b*.42-57,a+55,b*.42-31,a+123,b*.42+15)
  c.bezierCurveTo(a+13,b*.42,a-94,b*.42+39,a-95,b*.42)
  c.fillStyle=gradient(0,b*.42-32,0,b*.42+16,[pale,k,'#435264'])
  c.fill()
  break
 }
 case 17:{
  const strands=17+floor(f*28)
  for(let j=0;j<strands;j++){
    const a=741*(j/(strands-1)-.5)
    const d=(a-X)*exp(-(((a-X)/116)**2))
    c.beginPath()
    c.moveTo(a,-218)
    c.bezierCurveTo(a+d,Y*.7-90,a+d,Y*.7+90,a,218)
    c.strokeStyle=j%3?k:pale
    c.lineWidth=7
    c.stroke()
  }
  for(let j=-9;j<=9;j++){
    const b=j*21
    const d=exp(-(((b-Y)/97)**2))
    const row=points(68,i=>[i*11-368,b+d*31*C((i*11-368-X)*.012)])
    path(row,j%2?'#282837bd':mid,8)
  }
  disc(X*.83,Y*.88,19,pale)
  break
 }
 case 18:{
  const angle=active?Math.atan2(Y,X):t*.74
  for(let i=1;i<=5;i++)arc(0,0,i*46,mid,1.25)
  for(let j=0;j<48;j++){
    const a=j*T/48
    path([[225*C(a),225*S(a)],[239*C(a),239*S(a)]],mid,2)
  }
  for(let j=0;j<48;j++){
    const a=angle-j*(.012+.017*f)
    c.save()
    c.globalAlpha=1-j/48
    path([[0,0],[224*C(a),224*S(a)]],soft,5)
    c.restore()
  }
  for(let j=0;j<21;j++){
    const radius=41+166*rnd(j+7)
    const a=rnd(j+14)*T
    const proximity=clamp((C(angle-a)-.54)*2.2)
    disc(radius*C(a),radius*S(a),3+6*proximity,proximity>.34?pale:mid)
  }
  break
 }
 case 19:{
  const gap=19+(.5-.5*yPos)*(49+53*f)
  for(let j=3;j>=0;j--){
    const b=(j-1.5)*gap,a=-96+j*7
    const panel=[[a-226,b],[a,b-86],[a+226,b],[a,b+86]]
    polygon(panel.map(([u,v])=>[u,v+10]),'#2b2934')
    polygon(panel,gradient(a-220,b,a+220,b,[soft,j===0?pale:k,mid]))
    path([...panel,panel[0]],pale,1.8)
    path([[a+154,b-18],[194,b-18],[228,b-39]],mid,2)
    disc(a+154,b-18,5,pale)
    type(words[j]||'',322,b-39,min(25,gap*.8),pale,166)
  }
  break
 }
}
