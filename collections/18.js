// Brand posters share a type scale, with a separate illustration for each identity.
const [actionLabel='Discover', brand=text, line='', edition='', specimen='Ag']=words
const paper='#f6f2e7', black='#171917'
const lightPage=[1,2,3,7,8,10,12,13,14,17,18].includes(n)
const bg=lightPage?paper:'#0c1116', fg=lightPage?black:paper
const phase=t*.52+mx*.0016+flip*.8, sway=S(phase), depth=.45+f*.8
const left=(str,X,Y,size,width,weight=550,color=fg)=>{
  c.font=font(size,weight)
  c.textAlign='left';c.textBaseline='middle';c.fillStyle=color
  c.fillText(str,X,Y,width)
}
const oval=(X,Y,A,B,angle,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(X,Y,A,B,angle,0,T);c.fill()
}
const rule=(x1,y1,x2,y2,color=fg,width=1)=>path([[x1,y1],[x2,y2]],color,width)
const fill=(points,color)=>path(points,color,1,true)
const crop=(X,Y,A,B,fn)=>{
  c.save();c.beginPath();c.rect(X,Y,A,B);c.clip();fn();c.restore()
}
const link=(X,Y,width=220)=>{
  const on=hasFocus||active&&abs(mx-X)<width/2&&abs(my-Y)<29
  box(X-width/2,Y-29,width,58,30,on?bg:fg,fg)
  type(actionLabel,X-15,Y,19,on?fg:bg,width-65,600)
  const ax=X+width/2-29+(on?4:0)
  path([[ax-9,Y+6],[ax+4,Y-7],[ax-8,Y-7],[ax+4,Y-7],[ax+4,Y+5]],on?fg:bg,2)
  hotspot(0,X,Y,width,58)
}
const side=(titleSize=104,width=395)=>{
  left(edition,-436,-228,16,410,650)
  left(brand,-440,-50,titleSize,width,700)
  left(line,-434,46,29,width,450)
  link(-323,209)
}
const mast=()=>{
  left(brand,-438,-206,84,576,700)
  left(edition,168,-214,16,264,620)
  rule(-434,-135,434,-135,fg+'55')
  left(line,-434,214,32,580,470)
  link(327,213)
}
box(-w/2,-h/2,w,h,0,bg)
c.lineJoin='round'
switch(n){
  case 0:{
    const sunY=-110+25*sway+my*.08
    disc(77+mx*.07,sunY,127,gradient(0,sunY-130,0,sunY+130,[paper,k]))
    for(let j=0;j<26;j++){
      const pts=[[-w/2,350]]
      for(let i=-w/2;i<=w/2+14;i+=14){
        const offset=S(.012*i-1.5*phase+j*.32)*24+C(.008*i+j*.15+phase)*28
        pts.push([i,1+j*12+depth*offset])
      }
      fill([...pts,[w/2,350]],bg)
      path(pts.slice(1),j%5===0?k:mid,j%5===0?3:1)
    }
    box(-w/2,120,w/2+375,205,0,gradient(0,120,0,205,[bg+'00',bg]))
    left(edition,-440,-227,17,360)
    left(brand,-447,-127,95,390,490)
    left(line,-440,220,29,500,470)
    link(324,220)
    break
  }
  case 1:{
    for(let i=3;i>=0;i--){
      c.save();c.translate(225+i*14,-13+i*8);c.rotate((i-1.5)*.073+sway*.06)
      box(-142,-202,284,404,3,i%2?k:black,black)
      if(!i){
        crop(-141,-201,282,402,()=>{
          for(let j=0;j<12;j++){
            const dx=(16+31*f)*S(phase+j*.32)
            box(-155+dx,-175+j*27,272,18,0,k)
            box(65-dx,-175+j*27,42,18,0,paper)
          }
          type(brand,0,169,46,paper,236,850)
        })
      }
      c.restore()
    }
    side()
    break
  }
  case 2:{
    const fruit=(X,Y,r,turn,color)=>{
      disc(X+5,Y+6,r+2,'#5434091c');disc(X,Y,r,color);disc(X,Y,r*.91,paper)
      for(let j=0;j<10;j++){
        const a=j*T/10+turn
        c.beginPath();c.moveTo(X+9*C(a),Y+9*S(a))
        c.arc(X,Y,r*.84,a-.28,a+.28);c.closePath();c.fillStyle=color;c.fill()
        oval(X+.56*r*C(a),Y+.56*r*S(a),6,2.5,a,paper)
      }
    }
    fruit(282,89,147,-phase*.45,'#ffa18b')
    fruit(164-42*depth*sway,-73,164,phase*.56,k)
    oval(339,-162-my*.06,92,32,-.7+sway*.14,'#366831')
    side(136)
    break
  }
  case 3:{
    crop(-448,-119,896,275,()=>{
      box(-448,-119,896,275,0,k+'65')
      for(let i=0;i<4;i++){
        const a=-251+(74+98*f)*C(phase+i*1.3),b=94-i*66
        fill([[a,b],[a+445,b],[a+521,b-28],[a+78,b-28]],paper)
        box(a,b,445,33,0,k)
        fill([[a+445,b],[a+521,b-28],[a+521,b+6],[a+445,b+33]],'#875339')
        box(a+50,b+33,352,33,0,black)
        for(let j=0;j<12;j++)rule(a+62+j*29,b+33,a+62+j*29,b+66,'#ffffff5a',3)
      }
    })
    mast()
    break
  }
  case 4:{
    for(let i=0;i<91;i++){
      const X=(i-45)*9.5,peak=exp(-(((X-285*sway)/165)**2))
      const amp=10+(30+95*f)*(.09+peak)*abs(C(t*1.8+i*.26)*S(i*.61+t))
      box(X-3,14-amp,6,2*amp,3,gradient(0,-amp,0,amp,[k,paper,k+'45']))
    }
    left(edition,-435,-237,16,480)
    left(brand,-440,-164,84,735,680)
    disc(412,-207,9+3*S(3*t),k)
    left(line,-435,216,31,530)
    link(326,213)
    break
  }
  case 5:{
    const X=239,Y=1
    for(let i=0;i<120;i++){
      const a=i*T/120,L=i%10===0?35+28*f:i%2?6:15
      rule(X+195*C(a),Y+195*S(a),X+(195-L)*C(a),Y+(195-L)*S(a),i%10?k:paper,i%10?1.4:4)
    }
    const hand=(q,l,col,r)=>rule(X,Y,X+l*C(q),Y+l*S(q),col,r)
    hand(-2.65+sway*.07,102,paper,9)
    hand(active?Math.atan2(my-Y,mx-X):t*.25-.85,152,k,4)
    hand(t*T/60+1,178,'#ff7655',2);disc(X,Y,11,k);disc(X,Y,4,bg)
    side()
    break
  }
  case 6:{
    crop(-w/2,-140,w,320,()=>{
      for(let row=-12;row<=12;row++){
        const pts=[]
        for(let X=-w/2;X<w/2+10;X+=12){
          const force=exp(-(((X-118-mx*.23)/195)**2))
          pts.push([X,20+row*12+Math.sign(row)*force*(45+85*f)+S(X*.009-phase*2)*12])
        }
        path(pts,row%3?k:paper,row%3?1.5:5)
      }
      const X=115+mx*.23,Y=15+my*.08
      disc(X,Y,135,bg);disc(X,Y,129,k);disc(X,Y,117,bg)
      for(let i=0;i<21;i++)rule(X,Y,X+118*C(i*T/21-t),Y+118*S(i*T/21-t),k,1.5)
      disc(X,Y,18,paper)
    })
    mast()
    break
  }
  case 7:{
    oval(210,214,189,18,0,'#43251428')
    const clay=gradient(34,0,377,0,['#714130',k,'#fad9b9',k,'#633c2d'])
    for(let i=-165;i<=190;i+=2){
      const q=(i+165)/355,r=68+(63+59*f)*S(q*PI)**2+16*C(q*T*1.4+phase*.6)
      oval(222,i,r,21,0,clay)
      if(i%8===0)oval(222,i+2,r,19,0,'#5a292715')
    }
    const mouth=68+16*C(phase*.6)
    oval(222,-166,mouth,21,0,'#f9dcc9');oval(222,-166,mouth-9,15,0,'#562d24')
    side(84)
    break
  }
  case 8:{
    const colors=['#166558',k,'#355593']
    crop(-434,-126,868,280,()=>{
      for(let i=0;i<3;i++){
        const pts=[]
        for(let j=0;j<=120;j++)pts.push([-446+j*7.5,13+(i-1)*47+(48+42*f)*S(j*.066+i*1.65)])
        path(pts,colors[i],14)
        for(let j=10;j<120;j+=20)disc(...pts[j],4,paper)
        const q=fract(phase*.16+i*.31)*120,j=floor(q)
        const ax=pts[j][0]+7.5*(q-j),ay=pts[j][1]+(pts[j+1][1]-pts[j][1])*(q-j)
        disc(ax,ay,14,black);disc(ax,ay,8,paper)
      }
    })
    mast()
    break
  }
  case 9:{
    const X=229,level=62-160*f+my*.13+24*sway
    box(X-49,-207,98,72,16,'#323c35')
    for(let i=-40;i<=40;i+=8)rule(X+i,-197,X+i,-166,'#b6deaa68',2)
    box(X-136,-150,272,362,62,'#24332d',k)
    c.save();c.clip()
    const water=[]
    for(let i=-145;i<=145;i+=5)water.push([X+i,level+10*S(i*.034+2*phase)])
    fill([...water,[X+145,218],[X-145,218]],gradient(0,level,0,214,[paper,k,'#64996d']))
    box(X-112,-130,16,290,9,'#ffffff36')
    type(brand,X,104,56,black,198,630)
    c.restore()
    side()
    break
  }
  case 10:{
    const X=220+mx*.09+30*sway,Y=-94+my*.14
    const strand=[]
    for(let i=0;i<70;i++){
      const q=i/69
      strand.push([X+q*(32+76*f)*S(q*T-phase)-175*q,Y+80+265*q])
    }
    path(strand,black,2)
    strand.forEach(([a,b],i)=>{if(i%11===6)fill([[a-18,b-6],[a+19,b+9],[a+13,b-12],[a-17,b+8]],k)})
    fill([[X,Y-133],[X+137,Y-34],[X,Y+111],[X-137,Y-34]],k)
    fill([[X,Y-133],[X,Y-34],[X-137,Y-34]],'#da4434')
    fill([[X,Y+111],[X,Y-34],[X+137,Y-34]],'#304e77')
    rule(X,Y-133,X,Y+111,black,2)
    side(87,417)
    break
  }
  case 11:{
    for(let i=0;i<14;i++){
      const height=230+rnd(i)*343,origin=18+39*i
      const kelp=[]
      for(let j=0;j<=36;j++){
        const q=j/36,a=origin+q*(S(q*6+i+phase)*(27+42*f)+mx*.12),b=320-q*height
        kelp.push([a,b])
        if(j>2&&j%3===0)oval(a+(j%2?15:-15),b-22,8,32,(j%2?.6:-.6)+.3*S(q*4+phase),i%3?k+'ab':'#1b5d50')
      }
      path(kelp,i%3?k:'#1b5d50',2)
    }
    side(87,386)
    break
  }
  case 12:{
    disc(226,14,197,'#4b231e18');disc(212,0,197,'#fffdf4')
    box(323,-32,113,64,27,'#dfdbc8');box(320,-16,93,32,15,paper)
    disc(212,0,163,'#eee8dc');disc(212,0,146,'#472011')
    for(let j=0;j<7;j++){
      const crema=[]
      for(let i=0;i<100;i++){
        const a=i*.066+j*T/7+phase*.64,r=2+i*1.29
        crema.push([212+r*C(a),r*S(a)])
      }
      path(crema,j%2?k:'#ffcf88',3+f*9)
    }
    side(101)
    break
  }
  case 13:{
    const spread=164+28*f
    rule(-74,-30,74,-30,black,13)
    for(const dir of [-1,1]){
      const X=dir*spread,Y=9
      disc(X,Y,137,black);disc(X,Y,125,gradient(X-95,-90,X+130,92,[paper,k,'#427da5']))
      c.save();c.clip()
      for(let i=-8;i<=8;i++){
        const xx=X+19*i+mx*.09+18*sway
        path([[xx-47,Y-130],[xx+52,Y+138]],i%4?'#fffaf538':'#fffaf592',i%4?3:8)
      }
      c.restore()
      rule(X+dir*124,-25,X+dir*210,-65,black,12)
    }
    mast()
    break
  }
  case 14:{
    disc(198+mx*.08,-33,163,k)
    for(let row=0;row<4;row++){
      const pts=[]
      for(let i=-10;i<=10;i++){
        const X=i*70+row*13+sway*row*16
        const Y=16+row*55-(65+f*96)*rnd(i+17*row)-C(X*.01)*35
        pts.push([X,Y])
      }
      fill([...pts,[700,350],[-700,350]],['#cfcbc3','#919391','#555b61','#202830'][row])
    }
    left(brand,-439,-212,91,590,770)
    left(edition,190,-228,16,249)
    left(line,-430,212,35,499,500,paper)
    link(317,210)
    break
  }
  case 15:{
    crop(5,-271,484,542,()=>{
      c.translate(269+mx*.05,7)
      c.transform(1,.22,-.25,.7+.21*f,0,0)
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
        const X=i*93-42,Y=j*93-42,shine=exp(-(((i+j-4*sway)/1.7)**2))
        box(X,Y,86,86,4,'#2b313d')
        box(X,Y,86,86,4,k+Math.round(220*shine+20).toString(16))
        for(let h1=1;h1<5;h1++)rule(X+h1*17,Y,X+h1*17,Y+86,'#ffffff3d',1.5)
      }
    })
    side(140)
    break
  }
  case 16:{
    const gap=6+46*f+18*sway
    for(const Y of [-108,126])rule(-w/2,Y,w/2,Y,k,1.3)
    const glyphs=Array.from(specimen)
    for(const d of [-1,1]){
      const X=d*(107+gap)
      type(glyphs[d===-1?0:1]||'g',X,-8,282,paper,213,650)
      for(const q of [-1,1])rule(X+q*106,-143,X+q*106,156,mid,1)
    }
    left(brand,-439,-221,68,484)
    left(edition,178,-218,16,263)
    left(line,-433,221,34,500)
    link(322,217)
    break
  }
  case 17:{
    const pitch=21+f*20
    crop(27,-242,419,485,()=>{
      const col=gradient(18,0,438,0,[k,'#ffe7b4',k])
      for(let j=-16;j<=16;j++){
        const Y=pitch*j+6*sway
        box(27,Y,419,pitch*.74,0,black)
      }
      for(let i=0;i<22;i++){
        const X=31+i*pitch+mx*.018+6*S(i+phase)
        box(X,-242,pitch*.72,485,0,col)
        for(let j=-16;j<=16;j++)if((i+j)%2===0)box(X,pitch*j+6*sway,pitch*.74,pitch*.74,0,black)
      }
    })
    side(94)
    break
  }
  case 18:{
    const X=230+mx*.05,Y=0
    for(let row=0;row<4;row++){
      const radius=105-24*row+22*f+10*S(phase+.7*row)
      for(let i=0;i<12;i++){
        const a=i*T/12+row*.3+phase*.1
        oval(X+radius*C(a),Y+radius*S(a),radius*.71,radius*.29,a+.2*S(phase+row),[k,'#f5afb2','#ed695e','#941d45'][row])
      }
    }
    disc(X,Y,30,'#ffcc54')
    for(let i=0;i<24;i++)disc(X+24*C(i*T/24),Y+24*S(i*T/24),2.4,black)
    side(90)
    break
  }
  case 19:{
    c.save()
    fill([[68,-177],[390,-177],[348,220],[111,220]],gradient(68,0,390,0,['#ae5427',k,'#ffc653','#994721']))
    c.clip()
    for(let i=0;i<100;i++){
      const r=2+4*rnd(i*3),q=fract(rnd(i)+t*(.07+.2*f)*r*.19)
      disc(70+rnd(i*4)*316+13*S(phase+i+q*7)+mx*.02,220-365*q,r,'#fff9c797')
    }
    box(109,-184,15,406,8,'#fff9eb40')
    c.restore()
    for(let i=0;i<12;i++)disc(86+26*i,-168+8*S(phase+i),26+15*rnd(i),paper)
    type(brand,228,24,72,black,244,880)
    side(88)
    break
  }
}
