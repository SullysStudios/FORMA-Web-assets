// Product portraits. The display name sits outside the moving illustration.
const progress = ease(clamp(.5 + (active ? mx/900 : .49*S(t*1.15))))
const lift = ease(clamp(.5 - (active ? my/560 : .48*C(t*.96))))
const phase = t + .18*S(2*t)
const black = '#11141a', steel = '#94969f', ivory = '#f1efe7'
const metal = (left,width,colour=k) => gradient(left,0,left+width,0,
  ['#22232b',colour,'#fffef6',colour,colour,'#43414a',colour])
const shade = (left,width) => gradient(left,0,left+width,0,
  ['#15171b','#393b43','#24252d','#111117','#0c0d11','#292c30'])
function oval(X,Y,A,B,colour,edge,width=1){
  c.beginPath()
  c.ellipse(X,Y,abs(A),abs(B),0,0,T)
  if(colour){c.fillStyle=colour;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function glow(X,Y,r,colour){
  const light=c.createRadialGradient(X,Y,0,X,Y,r)
  light.addColorStop(0,colour)
  light.addColorStop(1,colour.slice(0,7)+'00')
  disc(X,Y,r,light)
}
function place(X,Y,angle,drawPart){
  c.save();c.translate(X,Y);c.rotate(angle);drawPart();c.restore()
}
function etch(X,Y,A,B,count,colour){
  for(let i=0;i<count;i++){
    const u=i/(count-1)
    path([[X+u*A,Y],[X+u*A,Y+B]],colour,1.5)
  }
}
function enamel(X,Y,A,B,r,colour=k){
  box(X,Y+5,A,B,r,'#0a0a10')
  box(X,Y,A,B,r,gradient(X,Y,X+A*.55,Y+B,[ivory,colour,colour,'#242532']),'#ffffff66')
}
function artwork(X,Y,A,B){
  c.save()
  c.beginPath();c.rect(X,Y,A,B);c.clip()
  if(!photo(0,X,Y,A,B)){
    box(X,Y,A,B,0,k)
    for(let j=0;j<19;j++){
      const slope= j*B/20
      c.beginPath();c.moveTo(X,Y+slope+35)
      c.bezierCurveTo(X+A*.5,Y+slope+70*S(.4*j+phase*.32),X+A*.6,Y+slope-100,X+A,Y+slope+10)
      c.strokeStyle=black;c.lineWidth=B*.023;c.stroke()
    }
  }
  c.restore()
}
c.lineCap='round';c.lineJoin='round'
glow(mx*.06,-40,395,k+'2b')
oval(0,173,245,14,'#00000035')
type(text,0,217,37,pale,790,580)
if(words[1])type(words[1],0,257,19,'#c4c4ce',765,460)
c.translate(0,-38)
c.scale(.92,.92)
c.rotate(.024*mx/500)
switch(n){
  case 0:{
    const pull=80+(100+130*f)*progress
    place(pull*.57,0,phase*.8+mx*.004,()=>{
      disc(0,0,215,'#090a0d')
      for(let r=91;r<215;r+=3)oval(0,0,r,r,null,'#ffffff27')
      for(let j=0;j<2;j++){
        c.rotate(PI)
        path([[0,0],[-90,-188],[0,-212],[61,-199]],'#ffffff12',1,true)
      }
      disc(0,0,78,k);disc(0,0,9,black)
      type(text,0,-35,16,black,117)
      path([[-24,35],[24,35]],black,3)
    })
    const left=-220-pull*.62
    box(left-4,-223,450,450,4,ivory)
    artwork(left,-220,442,442)
    box(left,-220,442,442,2,gradient(left,0,left+442,0,['#ffffff38','#ffffff00','#09091200','#09091255']))
    break
  }
  case 1:{
    const angle=.12+(.25+f*.48)*progress
    place(-55,-72,angle,()=>{
      oval(-202,17,75,96,null,k,29)
      box(-186,-117,267,299,[28,32,89,75],metal(-186,267),ivory)
      path([[27,-113],[139,-120],[60,-24]],k,1,true)
      oval(-49,-113,135,21,'#463633',ivory,6)
      for(let j=0;j<6;j++)oval(-53,81+j*8,130-j*2,12,null,'#2a202138',2)
    })
    const endX=-55+139*C(angle)+120*S(angle),endY=-72+139*S(angle)-120*C(angle)
    if(angle>.3){
      c.beginPath();c.moveTo(endX,endY);c.quadraticCurveTo(195,endY+15,205,110)
      c.strokeStyle='#d5e8ea90';c.lineWidth=1+11*clamp((angle-.3)*4);c.stroke()
    }
    oval(299,152,39,43,null,k,15)
    box(115,104,166,116,[8,8,35,35],metal(115,166))
    oval(198,105,80,13,'#61473c',ivory,5)
    oval(205,104,18+14*S(t*6),5,null,'#ffffff70',2)
    break
  }
  case 2:{
    box(-222,-154,75,29,7,metal(-222,75,steel))
    box(-261,-132,522,295,41,shade(-261,522),steel)
    box(-258,-132,516,90,[38,38,4,4],metal(-258,516))
    etch(-232,0,95,135,28,'#ffffff21')
    box(-226,-112,64,46,9,black,ivory)
    box(148,-110,81,41,5,ivory)
    etch(153,-106,72,33,19,'#a9a8aa')
    const push=(12+36*f)*progress
    for(let j=0;j<6;j++){
      const r=137-j*10
      disc(49+push*j/5,30-push*j/8,r,j%2?black:metal(-93,275,steel))
    }
    const X=49+push,Y=30-push*5/8
    disc(X,Y,80,'#081424')
    glow(X-14,Y+23,69,mid)
    for(let a=0;a<8;a++)place(X,Y,a*PI/4+progress,()=>path([[-26,-68],[29,-29],[-10,-27]],'#00000080',1,true))
    disc(X,Y,29,'#080a11');glow(X-29+mx*.05,Y-27,24,'#ffffffc8')
    break
  }
  case 3:{
    const X=90+100*progress,Y=-145+my*.09+9*S(t*1.8)
    const radius=110+f*143
    path([[X-56,Y],[X+56,Y],[X+radius,190],[X-radius,190]],gradient(0,Y,0,190,[k+'95',k+'05']),1,true)
    oval(X,189,radius,18,k+'39')
    path([[-205,178],[-276,-54],[X,Y-53]],steel,21)
    path([[-198,174],[-268,-49],[X,Y-48]],black,12)
    for(const [a,b] of [[-205,170],[-276,-54],[X,Y-53]]){
      disc(a,b,23,metal(a-23,46));disc(a,b,9,black)
    }
    box(-305,168,201,39,[40,40,9,9],shade(-305,201),steel)
    box(X-106,Y-70,212,97,[99,99,8,8],metal(X-106,212))
    oval(X,Y+23,104,11,ivory);glow(X,Y+23,100,k+'66')
    break
  }
  case 4:{
    for(let j=0;j<65;j++){
      const a=j*13,r=2+10*rnd(j)
      const Y=246-492*fract(rnd(j*4)+t*(.045+.14*f)*(1+r/15))
      const X=(j%2?1:-1)*(143+162*rnd(j+9))+13*S(a+Y*.02)+mx*.096
      oval(X,Y,r,r,k+'1c',k+'72',1.3);disc(X-.35*r,Y-.38*r,r*.18,ivory)
    }
    place(0,0,-.15+.1*(progress-.5),()=>{
      box(-108,-216,216,430,34,metal(-108,216,steel))
      box(-124,-193,248,389,37,metal(-124,248))
      for(let j=0;j<8;j++)oval(0,113,95-j*9,55-j*5,null,'#16191f75',3)
      oval(0,-207,104,16,steel,ivory,4);oval(0,-206,34,9,black,ivory,4)
      place(0,-41,-.08,()=>type(text,0,0,60,black,221,820))
      oval(0,207,97,9,null,steel,6)
    })
    break
  }
  case 5:{
    c.transform(1,.115,-.24,.88,0,0)
    box(-358,-176,716,378,44,shade(-358,716),steel)
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){
      const X=-274+col*110,Y=-100+row*111
      const travel=(8+22*f)*exp(-(((X-(active?mx:420*S(t*1.6)))/78)**2+((Y-my)/135)**2))
      box(X-51,Y-45,102,113,19,black)
      box(X-48,Y-61+travel,96,110-travel,14,shade(X-48,96))
      enamel(X-48,Y-66+travel,96,86,14,col===row+2?k:'#babec5')
      type(['QWERTY','ASDFGH','ZXCVBN'][row][col],X,Y-25+travel,31,black,64)
    }
    break
  }
  case 6:{
    const travel=145+progress*(140+145*f)
    c.rotate(-.11)
    const X=-233+travel*.5
    box(X,-161,466,322,12,'#4e484d',steel)
    box(X+8,-153,450,301,8,'#22202b')
    for(let j=0;j<3;j++)place(X+90+142*j,0,0,()=>{
      box(-58,-129,116,261,21,black)
      box(-40,-76,80,176,14,metal(-40,80,j===1?ivory:k))
      box(-31,-113,62,55,8,shade(-31,62),steel)
      type('0'+(j+1),0,19,30,black)
    })
    const left=X-travel
    box(left,-172,472,342,8,k,'#ffffff9e')
    for(let r=1;r<=12;r++)oval(left+236,-15,r*9,r*9,null,'#10141b77',2)
    box(left+71,-44,330,58,1,k)
    type(text,left+236,-15,40,black,292)
    break
  }
  case 7:{
    const axle=85
    for(const X of [-240,240]){
      oval(X,axle,131,131,null,black,28);oval(X,axle,124,124,null,steel,3)
      for(let j=0;j<24;j++){
        const a=j*T/24+phase*1.3+mx*.008
        path([[X,axle],[X+123*C(a),axle+123*S(a)]],'#ccd5de42',2)
        path([[X+108*C(a),axle+108*S(a)],[X+108*C(a+.04+f*.1),axle+108*S(a+.04+f*.1)]],mid,3)
      }
      disc(X,axle,14,k)
    }
    path([[-240,85],[-107,-91],[151,-120],[172,-60],[-26,105],[-240,85]],k,16)
    path([[-26,105],[-128,-156]],k,19)
    path([[240,85],[136,-166],[222,-166],[230,-138],[201,-111]],ivory,12)
    box(-189,-176,127,25,14,black,steel)
    oval(-26,105,35,35,null,steel,9)
    place(-26,105,phase+mx*.002,()=>path([[-56,0],[56,0]],ivory,8))
    break
  }
  case 8:{
    box(-274,-200,414,400,31,shade(-274,414),steel)
    enamel(-278,-209,556,132,27)
    oval(-179,-143,35,35,black,steel,6)
    path([[-179,-143],[-179+15*progress,-166]],ivory,3)
    box(-96,-78,192,52,9,metal(-96,192,steel))
    box(76,-68,318,34,12,shade(76,318),steel)
    for(const X of [-19,19])path([[X,-26],[X+1.8*S(10*t),101]],'#cc8757',4+f*5)
    box(-254,190,527,33,13,metal(-254,527,steel))
    oval(117,130,41,43,null,ivory,14)
    box(-101,69,202,118,[6,6,75,75],metal(-101,202,ivory))
    oval(0,69,100,20,black,ivory,5)
    oval(0,82-lift*13,77+lift*16,7+lift*9,'#9d572d','#e4ab70',3)
    break
  }
  case 9:{
    const open=lift*(68+94*f)
    box(-178,-93-open*.6,356,130,[85,85,22,22],metal(-178,356),ivory)
    box(-169,-70-open*.6,338,98,[73,73,14,14],shade(-169,338))
    oval(0,7,189,41,black,steel,6)
    for(const side of [-1,1])place(side*(82+open*.58),-48-open*.71,side*.45*lift,()=>{
      box(-20,0,40,119,24,metal(-20,40,ivory),ivory)
      oval(0,-2,51,42,metal(-51,102,ivory))
      oval(-side*37,-2,19,27,black,steel,3)
      box(-10,11,20,7,5,black)
    })
    box(-192,7,384,188,[7,7,79,79],metal(-192,384),ivory)
    disc(0,64,6,black);glow(0,64,20,k)
    break
  }
  case 10:{
    path([[-336,-74],[-267,-179],[104,-105],[179,-117]],steel,18)
    path([[336,-74],[267,-179],[-104,-105],[-179,-117]],steel,18)
    path([[-56,-63],[0,-76],[56,-63]],ivory,13)
    for(const sgn of [-1,1])place(183*sgn,30,-sgn*.11,()=>{
      box(-162,-121,324,252,[58,60,132,119],black,steel)
      box(-143,-107,286,219,[42,48,118,105],gradient(0,-107,0,112,[black,k,black]),ivory)
      c.clip()
      path([[-162,21],[-64,-21],[0,8],[61,-44],[161,4],[161,144],[-161,144]],'#12141994',1,true)
      place(-165+330*progress,-41,.52,()=>box(-16,-162,22+55*f,327,1,'#ffffff4a'))
    })
    break
  }
  case 11:{
    box(-51,-231,102,58,12,metal(-51,102,steel))
    etch(-40,-225,80,30,16,'#00000077')
    place(144,-129,.74,()=>box(-30,-65,59,63,9,metal(-30,59,steel)))
    oval(0,10,210,210,metal(-210,420,steel),ivory,4)
    oval(0,10,192,192,shade(-192,384),k,3)
    place(0,10,0,()=>{
      for(let j=0;j<60;j++)place(0,0,j*T/60,()=>path([[0,-179],[0,j%5?-169:-155]],j%5?steel:pale,j%5?2:5))
      for(let j=0;j<12;j++)type(String(j?j*5:60),132*S(j*T/12),-132*C(j*T/12),20,pale,45)
      oval(0,68,48,48,black,steel,2)
      for(let j=0;j<12;j++)place(0,68,j*T/12,()=>disc(0,38,2,ivory))
      place(0,68,t*2.4,()=>path([[0,0],[0,-31]],k,3))
      place(0,0,phase*.4+progress*2+f*PI,()=>path([[0,32],[0,-160]],k,5))
      disc(0,0,11,k)
    })
    break
  }
  case 12:{
    for(let j=2;j>=0;j--){
      const reach=30+(f*.7+.3)*136*lift
      place(j*reach*.35,-25-reach*j*.55,.13*j*(1+lift)-.14,()=>{
        enamel(-205,-109,410,218,22,[k,'#b1b0b9','#e4d4c5'][j])
        box(-168,-45,58,45,10,metal(-168,58,'#c4ae89'))
        oval(135,-49,28,28,null,black,3);oval(157,-49,28,28,null,black,3)
      })
    }
    box(-254,-26,508,250,33,shade(-254,508),steel)
    c.setLineDash([6,6]);box(-242,-13,484,224,24,null,'#ffffff85');c.setLineDash([])
    type(text,0,100,36,k,360)
    break
  }
  case 13:{
    const steps=150
    function pointOnInk(j){
      const u=j/steps
      return [-371+605*u+43*S(u*32),110+47*C(u*32)+17*S(u*11)]
    }
    for(let j=0;j<steps*progress;j++)path([pointOnInk(j),pointOnInk(j+1)],k,(2+f*9)*(1+.48*S(j*.4)))
    const [X,Y]=pointOnInk(steps*progress)
    place(X,Y,.69,()=>{
      box(-37,-383,74,254,[30,30,6,6],shade(-37,74),steel)
      box(-40,-167,80,26,6,metal(-40,80))
      path([[0,0],[-49,-96],[-29,-134],[29,-134],[49,-96]],metal(-49,98),1,true)
      path([[0,-1],[0,-75]],black,3)
      disc(0,-75,8,black)
      path([[-22,-103],[0,-122],[22,-103]],black,3)
    })
    break
  }
  case 14:{
    const beat=abs(S(phase*3))**6
    for(let j=0;j<4;j++){
      const r=200+fract(j*.25+t*.38)*175
      oval(0,53,r,r*.45,null,k+'45',1.2)
    }
    box(-159,-232,334,460,27,metal(-159,334,steel))
    box(-175,-225,328,460,24,shade(-175,328),steel)
    for(const [Y,r] of [[-131,72],[70,132]]){
      const push=beat*(.04+f*.07)+lift*.04
      oval(-12,Y,r,r,black,steel,3)
      oval(-12,Y,r*.92,r*.92,null,k,4)
      oval(-12,Y,r*(.74+push),r*(.74+push),shade(-115,210),'#45454e',8)
      oval(-12,Y,r*(.32+push),r*(.32+push),metal(-58,90,steel))
    }
    break
  }
  case 15:{
    c.transform(1,.015,-.04,.86,0,0)
    for(const sign of [-1,1]){
      const X=sign<0?-366:0
      box(X,-211,366,451,13,k)
      for(let j=4;j>=0;j--)box(X,-214+j*4,366,424,10,ivory,'#bdb9aa')
      if(sign===1)artwork(25,-189,317,375)
      else{
        type(text,-184,-99,38,black,298)
        for(let j=0;j<12;j++)box(-319,-25+j*14,269-107*(j%5===4),4,2,'#57524e60')
      }
    }
    box(-17,-208,34,416,0,gradient(-17,0,17,0,['#00000000','#0000005c','#00000000']))
    const reach=340*(1-2*progress)
    const height=218+(14+52*f)*(1-abs(2*progress-1))
    c.beginPath();c.moveTo(0,-207)
    c.quadraticCurveTo(reach*.6,-height-32,reach,-height)
    c.lineTo(reach,403-height);c.quadraticCurveTo(reach*.55,181,0,206);c.closePath()
    c.fillStyle=gradient(0,0,reach||1,0,['#d2cfc7',ivory,'#ffffff','#d6d3cc']);c.fill()
    if(abs(reach)>45)type(words[1]||text,reach*.5,-6,26,black,abs(reach)*.87)
    break
  }
  case 16:{
    for(let j=0;j<2;j++){
      const d=j?1:-1
      place(d*(38+progress*118),d*34,d*.62+.1*S(t),()=>{
        const band=19+f*27
        for(let r=band;r>=0;r-=2)oval(0,r-band/2,204,114,null,r<2?metal(-204,408):r>band*.6?'#786151':'#b98b52',band*.69)
        oval(0,-band*.5,204,114,null,ivory,2)
        const a=phase+d
        glow(204*C(a),114*S(a)-band*.5,29,'#ffffffcb')
      })
    }
    break
  }
  case 17:{
    box(-114,37,228,181,24,gradient(-114,0,114,0,['#ffffff48','#ffffff08','#ffffff26']),steel)
    for(let j=0;j<170;j++)disc((rnd(j+6)-.5)*201,203-rnd(j)*43,4+rnd(j)*4,'#805d41')
    for(let j=0;j<25;j++)disc((rnd(j)-.5)*76,48+112*fract(t*1.4+j*.617),2+k.length*.09,k)
    const gap=29*(lift+f)
    box(-121,-148-gap,242,200,15,shade(-121,242),steel)
    etch(-107,-127-gap,214,144,32,'#ffffff33')
    box(-124,20-gap,248,26,6,metal(-124,248))
    const crank=phase*2+mx*.01
    path([[0,-149-gap],[0,-172-gap],[231*C(crank),-174-gap+36*S(crank)]],ivory,12)
    oval(231*C(crank),-174-gap+36*S(crank),36,25,metal(231*C(crank)-36,72))
    break
  }
  case 18:{
    const top=-115-lift*(67+54*f)
    for(const X of [-80,80]){
      box(X-9,top,18,156,3,metal(X-9,18,steel))
      box(X-21,183,42,52,17,shade(X-21,42),steel)
    }
    box(-103,top,206,25,15,shade(-103,206),steel)
    box(-168,-111,336,311,45,shade(-168,336),steel)
    box(-169,-111,300,311,43,metal(-169,300))
    for(let j=0;j<7;j++)box(-141+j*38,-78,16,242,10,'#18192647','#ffffff65')
    box(-66,-25,99,38,9,black,steel)
    type(text,-17,-6,17,ivory,87)
    box(137,-20,37,92,10,black,steel)
    break
  }
  case 19:{
    const gap=(19+f*47)*lift
    place(0,-gap,-.047,()=>{
      c.beginPath();c.moveTo(-338,59)
      c.quadraticCurveTo(-354,-51,-326,-105)
      c.bezierCurveTo(-260,-154,-237,15,-131,-74)
      c.lineTo(-91,-153);c.lineTo(128,-26)
      c.bezierCurveTo(200,15,356,-7,347,54)
      c.quadraticCurveTo(204,107,-338,59)
      c.fillStyle=gradient(-334,-97,143,95,[black,k,k,ivory]);c.fill()
      c.save();c.clip()
      for(let j=0;j<38;j++)path([[-311+j*20,105],[-413+j*20,-165]],'#15161c24',2)
      path([[-354,-53],[-210,-15],[-178,70],[-366,56]],black,1,true)
      path([[-153,10],[-53,-42],[36,23],[156,-10]],black,17)
      c.restore()
      for(let j=0;j<6;j++)path([[-95+j*36,-130+j*21],[-135+j*36,-79+j*21]],ivory,8)
    })
    path([[-342,75],[-125,82],[162,71],[351,47],[320,103],[118,135],[-233,135],[-337,112]],gradient(0,74,0,135,[ivory,'#9d9da3']),1,true)
    for(let j=0;j<15;j++)box(-320+j*42,145+gap-.0005*(j*42-259)**2,39,20,7,j%3?black:k,steel)
    break
  }
}
