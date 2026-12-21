// The focal point sits right of centre so an HTML headline can occupy the left.
const L = Math.max(w*.5+100,670)
const B = Math.max(h*.5+90,440)
const X = 239+mx*.18+15*C(t*.38)
const Y = my*.22+24*S(t*.42)
const night='#0b0d19'
const pearl='#fff8eb'
const violet='#44315c'
const paint=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(a,b,d,e)}
const poly=(pts,col)=>path(pts,col,1,true)
function sun(a,b,r,col,alpha){
 const light=c.createRadialGradient(a,b,0,a,b,r)
 light.addColorStop(0,col+alpha)
 light.addColorStop(1,col+'00')
 disc(a,b,r,light)
}
function ring(a,b,r,col,size){
 c.beginPath()
 c.arc(a,b,r,0,T)
 c.lineWidth=size
 c.strokeStyle=col
 c.stroke()
}
function orbit(j,r,angle,draw){
 c.save()
 c.translate(X,Y)
 c.rotate(angle)
 c.translate(r,0)
 draw(j)
 c.restore()
}
function stroke(col,size){
 c.strokeStyle=col
 c.lineWidth=size
 c.stroke()
}
paint(-L,-B,L*2,B*2,gradient(-500,-300,460,300,[night,'#191929',night]))
sun(X,Y,550,k,'44')
c.lineJoin='round'
switch(n){
 case 0:{
  for(let i=0;i<18;i++){
   const D=i*34-389+Y
   c.beginPath()
   c.moveTo(X+148+D*.7,-B)
   c.bezierCurveTo(X-360*f+80*C(i*.26+t),D,X+230*f,121+D*.61,-428+i*54,B)
   c.lineTo(L,B)
   c.lineTo(L,-B)
   c.fillStyle=gradient(-77,D+65,241,D-138,[violet,'#762b52',k,pearl,k,violet])
   c.fill()
   stroke(pearl+'4a',1.3)
  }
  break
 }
 case 1:{
  for(let i=0;i<32;i++){
   const r=25+rnd(i+54)*89
   const a=X+(rnd(i)-.45)*603+47*C(.38*t+i)
   const b=Y+(rnd(9+i)-.5)*865+27*S(.56*t+i)
   c.beginPath()
   for(let j=0;j<=54;j++){
    const angle=T*j/54
    const d=r*(.72+.47*f+.12*S(4*angle+t+i)+.09*C(3*angle+.52*t))
    c.lineTo(a+d*C(angle),b+d*S(angle))
   }
   c.fillStyle=gradient(a-r,b-r,a+r,b+r,[k+'79',night+'76',k+'12',k+'91'])
   c.fill()
   stroke(k+'6b',1)
   disc(a-r*.31,b-r*.44,2+r*.043,pearl+'87')
  }
  break
 }
 case 2:{
  for(let i=0;i<12;i++){
   const a=X-264+i*51+47*S(i*.32+t*.74)
   const b=Y+92*C(t*.61+i*.37)
   const d=156+211*f
   poly([[a-d*.21,B],[a,b-153],[a+d,-B],[a+106,B]],gradient(a-87,b,a+146,b,[k+'05',k+'34',k+'b0',night+'ca']))
   path([[a-d*.21,B],[a,b-153],[a+d,-B]],pearl+'90',1.3)
   poly([[a,b-153],[a+106,B],[a+d,-B]],gradient(a,b-153,a+161,b,[pearl+'77',k+'03']))
  }
  break
 }
 case 3:{
  sun(X,Y,350+270*f,k,'bf')
  for(let i=0;i<185;i++){
   const a=i*T/185+.035*t
   const radius=193+(84+99*f)*rnd(i+3)*(.7+.3*S(i+t))
   path([[X+171*C(a),Y+171*S(a)],[X+radius*C(a),Y+radius*S(a)]],k+'37',1)
  }
  disc(X,Y,176,pearl)
  disc(X+26*C(t*.47)+mx*.036,Y+18*S(t*.47),176,gradient(X-170,Y-120,X+149,Y+149,[night,'#171127',night]))
  sun(X-156,Y-77,137,k,'88')
  break
 }
 case 4:{
  paint(-L,-B,L*2,B*2,gradient(-400,-200,X+146,270,['#faf8f4','#edeae6',k]))
  for(let i=0;i<26;i++){
   const a=-2.26+i*(.045+.062*f)+.15*S(t*.61+i*.05)+my*.0006
   c.save()
   c.translate(X+106,277)
   c.rotate(a)
   const r=380+86*C(i*.23+t*.5)
   box(-38,-r,90,r+66,41,gradient(-38,0,52,0,[k,'#d5e0eb','#ffffff','#edeef6']),pearl)
   c.restore()
  }
  break
 }
 case 5:{
  for(let i=0;i<31;i++){
   const q=fract(i/31-t*.038)
   c.save()
   c.globalAlpha=S(q*PI)
   const points=[]
   for(let j=0;j<=80;j++){
    const a=T*j/80
    const d=54+q*(292+282*f)+20*S(5*a+q*12+t*.7)+16*C(3*a-q*5)
    points.push([X+d*C(a),Y+.78*d*S(a)])
   }
   path(points,i%6?k:pearl,i%6?1.1:2.7)
   c.restore()
  }
  sun(X,Y,128,k,'ab')
  disc(X,Y,11,pearl)
  break
 }
 case 6:{
  const point=q=>[X-717+1240*q+166*C(q*20+t*.45),Y+(99+141*f)*S(19*q+.4*t)]
  const trail=Array.from({length:258},(_,j)=>point(j/257))
  path(trail,k+'19',24)
  path(trail,k+'52',6)
  path(trail,k,2)
  for(let i=0;i<3;i++){
   const [a,b]=point(fract(t*.08+i/3))
   sun(a,b,86,k,'a8')
   disc(a,b,4.5,pearl)
  }
  break
 }
 case 7:{
  for(let i=0;i<12;i++){
   const r=85+i*i*3.15
   const a=X+i*9*(.58+f)+mx*.01*i
   c.beginPath()
   c.moveTo(a-r,B)
   c.arc(a,Y,r,PI,T)
   c.lineTo(a+r,B)
   stroke(gradient(a-r,0,a+r,0,['#161728',k,'#373562','#100f1f']),7+3.4*i)
   stroke(gradient(a,Y-r,a,B,[pearl+'b5',k+'35',night]),1.2)
  }
  break
 }
 case 8:{
  c.save()
  c.translate(X,Y)
  c.rotate(-.45+mx*.00021)
  const d=9+18*f
  for(let i=-15;i<15;i++)for(let j=-15;j<15;j++){
   const a=i*37,b=j*37
   const turn=(i+j)%2
   const light=clamp(1-abs(i+j-12*S(t*.43))/10)
   c.globalAlpha=.23+light*.7
   const shine=turn?gradient(a,b,a+d,b,[night,k,night]):gradient(a,b,a,b+d,[night,'#696b82',night])
   paint(a,b,turn?d:37,turn?37:d,shine)
  }
  c.restore()
  break
 }
 case 9:{
  function branch(a,b,angle,r,depth){
   const u=a+C(angle)*r,v=b+S(angle)*r
   path([[a,b],[u,v]],depth>2?k:pearl+'b6',.7+depth*.9)
   if(!depth)return
   for(const side of [-1,1])branch(u,v,angle+side*(.28+f*.51)+.12*S(depth+t),r*.71,depth-1)
   if(depth>3)branch(u,v,angle-.02,r*.68,depth-1)
  }
  for(let i=0;i<3;i++)branch(500+mx*.06,Y+i*190-190,PI+(i-1)*.26,166,6)
  sun(X,Y,320,k,'50')
  break
 }
 case 10:{
  const r=232+72*f
  c.save()
  c.translate(X,Y)
  c.rotate(-.3+my*.0008)
  disc(0,0,r,'#100e1a')
  for(let i=0;i<17;i++){
   const q=(i+1)*PI/18
   const b=r*C(q)
   path([[-r*S(q),b],[r*S(q),b]],k+'90',1)
  }
  for(let i=0;i<36;i++){
   const q=fract(i/36+t*.067)*PI
   const pts=[]
   for(let j=0;j<=36;j++)pts.push([r*C(q)*S(j*PI/36),r*C(j*PI/36)])
   path(pts,k,.65+1.6*S(q))
  }
  ring(0,0,r,pearl,1.6)
  c.restore()
  sun(X-150,Y-168,170,k,'71')
  break
 }
 case 11:{
  for(let j=0;j<15;j++){
   const pts=[]
   for(let i=-28;i<=28;i++){
    const a=i*26
    const b=Y+180+j*14-(a-X+420)*.37+(68+f*76)*S(a*.008+j*.16+.63*t)
    pts.push([a,b])
   }
   poly([...pts,[L,B],[-L,B]],gradient(-180,70,450,350,[j%3?k:'#813744','#e87048',j%2?night:violet]))
   path(pts,pearl+'57',1.5)
  }
  break
 }
 case 12:{
  c.save()
  c.translate(X,Y)
  c.rotate(-.23)
  for(let i=-40;i<=40;i++){
   const q=i/40
   const a=13*i,b=76*S(q*7+t*.45)
   const r=(.34+.66*C(q*1.44)**2)*(35+(98+f*173)*abs(C(i*.35+t*1.24))**2)
   box(a,b-r,8,r*2,4,gradient(a,b-r,a,b+r,[k+'1f',k,pearl,k,'#212640']))
  }
  c.restore()
  break
 }
 case 13:{
  for(let i=0;i<24;i++)orbit(i,58+232*rnd(i),i*2.4+t*(.04+.08*rnd(i+17)),()=>{
   const r=25+87*rnd(i+9)
   const peak=[r*f,-r]
   poly([peak,[r,30],[-r*.74,70]],gradient(0,-r,0,70,[pearl,k+'83',night+'38']))
   poly([peak,[0,35],[-r*.74,70]],k+'86')
   path([[-r*.74,70],peak,[r,30],[0,35],peak],pearl+'a8',1)
  })
  break
 }
 case 14:{
  for(let i=0;i<73;i++){
   const q=i/72
   const pts=[]
   for(let j=0;j<=134;j++){
    const a=j*T/134
    const r=181+(55+91*f)*C(a*3+q*2.6+t*.51)
    pts.push([X+r*C(a),Y+r*S(a)+62*S(q*3.6+2*a)])
   }
   path(pts,i%14?k+'5f':pearl+'ae',i%14?.8:1.4)
  }
  break
 }
 case 15:{
  c.save()
  c.translate(X,Y)
  c.rotate(.42)
  for(let i=-6;i<=6;i++)for(let j=-7;j<=7;j++){
   const a=61*i,b=61*j
   const q=S(hypot(i,j+mx/173)*.95-1.6*t)
   const d=55-(1+q)*(3+13*f)
   c.globalAlpha=.32+.29*(1+q)
   box(a,b,d,d,5,gradient(a,b,a+d,b+d,[rnd(i*29+j)>.5?pearl:k,k+'75',night]),k+'91')
  }
  c.restore()
  break
 }
 case 16:{
  for(let i=0;i<47;i++)orbit(i,92,i*T/47+.23*t,()=>{
   c.rotate(.18+.56*f)
   c.beginPath()
   c.moveTo(0,0)
   c.quadraticCurveTo(77,-94,224,-41)
   c.lineTo(209,-5)
   c.quadraticCurveTo(92,-29,0,0)
   c.fillStyle=gradient(0,-73,25,10,[night,k,pearl,k,night])
   c.fill()
  })
  disc(X,Y,96,night)
  ring(X,Y,97,k,2)
  break
 }
 case 17:{
  for(let i=-18;i<19;i++)for(let j=-15;j<16;j++){
   const a=34*i+(j%2)*17,b=30*j
   const d=clamp(1-hypot(a-X-92*S(.76*t),b-Y)/455)
   const r=.9+d*(5+10*f)
   disc(a,b,r,night)
   disc(a+1.6,b-1.6,r,gradient(a,b-r,a,b+r,[pearl,k,k+'23']))
  }
  break
 }
 case 18:{
  for(let i=0;i<120;i++){
   const a=(i-60)*9
   c.beginPath()
   c.moveTo(a-92,-B)
   c.bezierCurveTo(X+144*f*S(t*.58+i*.07),Y-156,X+102*C(i*.08+t*.37),Y+158,a+177,B)
   stroke(i%9?k+'90':pearl,.7+1.43*rnd(i))
  }
  break
 }
 case 19:{
  paint(-L,-B,2*L,2*B,gradient(-450,-190,430,190,['#ffe6c6',k,'#b96346']))
  const d=148
  c.beginPath()
  c.moveTo(X-d,153)
  c.arc(X,Y-22,d,PI,T)
  c.lineTo(X+d,153)
  c.fillStyle=gradient(X-d,Y,X+d,Y,['#58262b','#b95641','#ffa862'])
  c.fill()
  poly([[X-d,153],[X+d,153],[X-d*(1+3*f),B],[-L,B]],'#71333f77')
  for(let i=0;i<6;i++){
   const a=X-d-i*48,b=153+i*34
   paint(a,b,d*2+i*96,34,gradient(a,b,a+296,b,[k,'#9f4935']))
   paint(a,b,d*2+i*96,8,pearl+'a8')
  }
  break
 }
}
if(n!==4 && n!==19)paint(-L,-B,L*2,B*2,gradient(-560,0,250,0,[night,night+'cf',night+'00']))
