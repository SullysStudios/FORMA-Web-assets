// Screen coordinates are local to the glass. Each panel accepts a user image.
const slide = ease(clamp(active ? .5+mx/900 : .5+.48*S(t*.9)))
const rise = ease(clamp(active ? .5-my/550 : .5+.49*C(t*1.1)))
const phase = t+.23*S(t*.8)
const black = '#0a0b10', grey = '#636773', white = '#fbfaf6'
const shell = (X,A) => gradient(X,0,X+A,0,['#292b35',white,'#656773','#18191e','#454750','#cdced4','#343844'])
function at(X,Y,angle,fn){
  c.save();c.translate(X,Y);c.rotate(angle);fn();c.restore()
}
function ring(X,Y,r,start,length,colour,width){
  c.beginPath();c.arc(X,Y,r,start,start+length)
  c.strokeStyle=colour;c.lineWidth=width;c.stroke()
}
function glow(X,Y,r,colour){
  const light=c.createRadialGradient(X,Y,0,X,Y,r)
  light.addColorStop(0,colour);light.addColorStop(1,colour.slice(0,7)+'00')
  disc(X,Y,r,light)
}
function hardware(A,B,R){
  box(-A/2-6,-B/2+5,A+12,B+7,R+5,'#05060990')
  box(-A/2-5,-B/2-5,A+10,B+10,R+5,shell(-A/2,A))
  box(-A/2,-B/2,A,B,R,black,'#e9e9fc69')
}
function panel(i,A,B,R,art,overlay){
  c.save()
  box(-A/2,-B/2,A,B,R,black)
  c.clip()
  if(!photo(i,-A/2,-B/2,A,B))art()
  const sheen=gradient(-A/2,-B/2,A/2,B/2,['#ffffff18','#ffffff04','#ffffff00','#ffffff08'])
  box(-A/2,-B/2,A,B,0,sheen)
  if(overlay)overlay()
  c.restore()
}
function landscape(A,B,seed){
  box(-A/2,-B/2,A,B,0,gradient(0,-B/2,0,B/2,[k,white,grey]))
  disc(A*.23,-B*.21,B*.12,white)
  for(let j=0;j<5;j++){
    const points=[[-A/2,B/2]]
    for(let r=0;r<=90;r++){
      const a=r/90
      const u=seed+j+a*7+.08*S(phase*.4+j)+mx*.0004*j
      const v=.105*S(1.3*u+j)+.043*C(2.1*u)+.02*S(7*u)+.018*rnd(r+j*54)
      points.push([A*(a-.5),B*(-.07+j*.104+v)])
    }
    points.push([A/2,B/2])
    path(points,['#7e8292','#555867','#343743','#1d202a','#0e1118'][j],1,true)
  }
}
function levels(X,Y,A,B,count){
  for(let j=0;j<count;j++){
    const height=B*(.2+.78*abs(S(phase*2+j*.47)*C(j+phase*.9)))
    box(X+j*A/count,Y-height/2,A/count*.56,height,4,j/count<slide?k:'#ffffff58')
  }
}
function map(A,B){
  box(-A/2,-B/2,A,B,0,'#242931')
  for(let j=-10;j<=10;j++){
    const r=j*41+20*slide
    path([[-A,r-A*.26],[A,r+A*.26]],'#fff2',j%3?2:6)
    path([[r+B*.26,-B],[r-B*.26,B]],'#fff2',j%3?2:6)
  }
  path([[-A*.4,B*.41],[-A*.3,-B*.14],[A*.26,-B*.08],[A*.35,-B*.38]],k,9)
  disc(A*.26,-B*.08,19,soft);disc(A*.26,-B*.08,10,white)
}
const second=words[1]||'',third=words[2]||''
glow(0,-30,458,k+'26')
c.lineCap='round';c.lineJoin='round'
c.rotate(mx*.000044)
switch(n){
  case 0:{
    const bend=(.1+.68*f)*(.08+.92*(1-slide))
    for(const side of [-1,1]){
      c.save();c.transform(C(bend),-side*.2*S(bend),0,.96,0,0)
      c.translate(side*182,24*S(bend))
      hardware(349,460,30)
      panel(side<0?0:1,328,438,24,()=>{
        if(side<0)landscape(328,438,2)
        else{
          box(-164,-219,328,438,0,white)
          type(third,0,-148,18,black,239)
          type(text,0,-46,49,black,276,540)
          type(second,0,10,21,black,264)
          for(let j=0;j<8;j++)box(-122,67+j*10,j===7?119:243,3,2,'#34374268')
        }
      })
      c.restore()
    }
    box(-7,-211,14,433,7,shell(-7,14))
    break
  }
  case 1:{
    c.rotate(-.14+.11*slide)
    box(-96,-277,192,554,47,k)
    for(let i=-4;i<=4;i++)for(const side of [-1,1])box(i*19-3,side*222-27,6,53,4,black+'55')
    box(165,-84,36,74,11,shell(165,36),grey)
    hardware(349,391,103)
    panel(0,314,355,91,()=>{
      for(let j=0;j<3;j++){
        const r=123-j*21
        ring(0,-11,r,0,T,'#1e2027',10+f*9)
        ring(0,-11,r,-PI/2,T*(.38+.13*j+.28*slide),[k,white,'#808892'][j],10+f*9)
      }
      type(second,0,-14,40,white,136)
      type(text,0,25,17,k,120)
      type(third,0,141,17,white,130)
    })
    break
  }
  case 2:{
    c.rotate(-.105+slide*.11)
    hardware(422,521,22)
    panel(0,378,451,5,()=>{
      box(-189,-226,378,452,0,k)
      type(second,0,-169,16,black,308)
      type(text,0,-94,38,black,320,550)
      type(third,0,-49,19,black,308)
      for(let j=0;j<15;j++)box(-145,-8+j*13,j%6===5?150:290,3,1,'#10101875')
    },()=>{
      const curl=32+slide*(82+f*165)
      path([[189-curl,226],[189,226-curl],[189,226]],black,1,true)
      path([[189-curl,226],[189,226-curl],[189-.86*curl,226-.86*curl]],gradient(155-curl,182,189,226,[grey,white,grey]),1,true)
    })
    break
  }
  case 3:{
    hardware(854,323,59)
    panel(0,816,287,44,()=>{
      for(const side of [-1,1]){
        ring(side*271,0,103,PI*.77,PI*1.46,'#333642',11)
        ring(side*271,0,103,PI*.77,PI*(.84+side*.43*slide),k,11)
        type(side<0?third:second,side*271,8,36,white,147)
      }
      for(let lane=-1;lane<=1;lane++){
        const road=[]
        for(let j=0;j<=45;j++){
          const a=j/45
          road.push([(slide-.5)*96+(37+f*26)*S(phase*1.4-a*4)*(1-a)+lane*71*a,-53+178*a*a])
        }
        path(road,lane?'#595d69':k,lane?3:8)
      }
      type(text,0,-100,24,white,247)
      path([[0,61],[-13,92],[0,85],[13,92]],white,1,true)
    })
    break
  }
  case 4:{
    box(-429,-171,858,342,85,gradient(-380,-125,357,159,[white,k,k,grey]),white)
    hardware(560,318,19)
    for(const d of [-1,1]){
      const X=d*351
      disc(X,d*76,47,black);disc(X,d*76,32,grey);disc(X,d*76,26,black)
      for(let j=0;j<4;j++)disc(X+34*C(j*PI/2),-d*63+34*S(j*PI/2),16,black)
    }
    panel(0,532,289,7,()=>{
      landscape(532,292,5)
      for(let j=0;j<7;j++)box(-300+93*j-93*fract(phase*.59),89,82,39,6,k)
      const jump=(active?rise:abs(S(t*2)))*(59+78*f)
      box(-84,51-jump,38,38,7,white)
      disc(-57,63-jump,4,black)
      type(text,-142,-95,25,black,195);type(third,174,-95,22,black,119)
    })
    break
  }
  case 5:{
    c.rotate(-.08)
    hardware(342,420,37)
    at(0,-81,0,()=>panel(0,303,217,19,()=>{
      box(-152,-109,304,218,0,k)
      type(text,0,-64,21,black,240)
      type(third,0,0,53,black,240)
      type(second,0,64,20,black,240)
    }))
    const drop=65+(1-rise)*(72+f*91)
    box(-139,48,278,21,7,grey)
    box(-123,59,246,drop,1,white)
    c.clip()
    type(second,0,94,17,black,182)
    for(let j=0;j<9;j++)box(-95,124+j*9,188,3,0,'#15161a55')
    for(let j=0;j<74;j++)box(-98+j*2.6,216,1+rnd(j)*1.3,31,0,black)
    break
  }
  case 6:{
    hardware(393,527,[190,190,32,32])
    panel(0,370,502,[183,183,21,21],()=>{
      box(-185,-251,370,502,0,gradient(-193,-220,105,200,[grey,'#252733',black]))
      type(text,0,-65,69,white,287,320);type(second,0,0,25,k,234)
      type(third,0,142,42,white,157)
      ring(0,142,69,0,T,soft,4)
    },()=>at(-244+488*slide,0,.36,()=>box(-87,-390,83+f*169,780,0,'#ffffff14')))
    break
  }
  case 7:{
    hardware(700,458,37)
    const paint=()=>{if(!photo(0,-331,-210,662,420))landscape(662,420,4)}
    panel(0,662,420,24,paint,()=>{
      const X=330*(slide-.5),Y=145*(.5-rise)
      c.save();disc(X,Y,107,black);c.clip()
      c.translate(X,Y);c.scale(1.25+f*1.65,1.25+f*1.65);c.translate(-X,-Y)
      paint();c.restore();ring(X,Y,108,0,T,white,5)
    })
    break
  }
  case 8:{
    c.rotate(-.075)
    box(-162,-255,324,510,31,shell(-162,324))
    box(-158,-251,316,502,29,ivoryColour(),white)
    function ivoryColour(){return gradient(-160,-242,162,252,[white,'#b7bac4',white])}
    at(0,-120,0,()=>panel(0,280,222,14,()=>{
      type(text,0,-59,33,white,241)
      type(second,0,-20,18,k,232)
      levels(-117,39,234,72,39)
    }))
    disc(0,115,108,white);disc(0,115,48,grey);disc(0,115,45,black)
    ring(0,115,84,-PI*.5,T*(.06+.9*slide),k,8)
    disc(84*S(slide*T*(.4+f*.6)),115-84*C(slide*T*(.4+f*.6)),10,black)
    break
  }
  case 9:{
    for(const side of [-1,1])at(side*(128+(56+f*109)*slide),-side*14,side*(.12+.09*slide),()=>{
      hardware(245,469,45)
      panel(side<0?0:1,226,448,36,()=>{
        if(side<0)landscape(226,448,1)
        else{
          box(-113,-224,226,448,0,k)
          for(let j=0;j<19;j++)ring(0,-27,19+j*8,.11*j+phase*.3,PI,black,5)
        }
        type(side<0?text:second,0,118,35,side<0?white:black,197)
        type(third,0,160,16,side<0?white:black,180)
      })
      box(-39,-211,78,15,13,black)
    })
    break
  }
  case 10:{
    at(0,-79,0,()=>{
      hardware(663,350,21)
      panel(0,636,323,8,()=>{
        landscape(636,323,4)
        type(text,0,64,48,white,430,520);type(second,0,113,20,k,296)
      })
    })
    c.transform(1,0,-.18,.74,11,184)
    hardware(688,158,22)
    for(let j=0;j<15;j++){
      const X=-297+42*j
      const amount=(.52+.48*S(phase*3+j*4))*(.45+f*.55)
      const height=floor(9*amount)
      for(let r=0;r<9;r++)box(X-13,-4-7*r,26,4,1,r<=height?k:'#292b34')
      disc(X,37,15,grey);disc(X,35,12,black)
      at(X,35,amount*PI+slide,()=>path([[0,-13],[0,-4]],white,3))
    }
    break
  }
  case 11:{
    hardware(870,246,26)
    panel(0,835,212,11,()=>{
      type(text,-204,-33,48,k,366,630)
      type(third,238,-22,75,white,248,610)
      box(-415,43,830,62,0,k)
      const shift=335*fract(t*(.15+f*.2)+slide*.5)
      for(let j=-2;j<4;j++)type(second,j*335-shift,72,27,black,268)
      for(let j=-100;j<102;j+=4)path([[-418,j],[418,j]],'#00000038',1)
    })
    break
  }
  case 12:{
    c.rotate(-.06)
    hardware(673,432,34)
    const lineAt=u=>[-206+u*385,43+59*S(4*PI*u)]
    panel(0,642,402,19,()=>{
      box(-321,-201,642,402,0,white)
      type(text,-191,-157,24,black,208)
      type(second,196,-157,17,black,175)
      for(let j=0;j<6;j++)disc(-271,-57+j*36,12,j===1?k:grey)
      for(let j=0;j<slide*100;j++)path([lineAt(j*.01),lineAt((j+1)*.01)],k,(12+f*37)*(.74+.25*C(j*.19)))
    })
    const [X,Y]=lineAt(slide)
    at(X,Y,.78,()=>{
      path([[0,0],[-12,-26],[12,-26]],grey,1,true)
      box(-12,-244,24,219,9,shell(-12,24))
    })
    break
  }
  case 13:{
    at(-134,0,-.08,()=>{
      hardware(264,486,47)
      panel(0,244,466,40,()=>{
        map(244,466)
        box(-103,121,206,85,20,black)
        type(text,0,148,23,white,184)
        type(second,0,179,17,k,174)
      })
    })
    at(180,12,.09,()=>{
      box(-65,-210,130,420,39,k)
      hardware(226,257,70)
      panel(1,204,231,59,()=>{
        map(204,231)
        box(-82,47,164,50,20,black)
        type(third,0,72,21,white,142)
      })
    })
    const transfer=slide*(.5+f*.5)
    glow(-80+320*transfer,-57-120*S(PI*transfer),60,k)
    disc(-80+320*transfer,-57-120*S(PI*transfer),11,white)
    break
  }
  case 14:{
    box(-133,-211,260,100,23,shell(-133,260))
    box(-331,-164,662,369,35,gradient(-290,-143,314,178,['#43434d',black]),grey)
    at(-62,10,0,()=>{
      hardware(474,326,10)
      panel(0,447,301,4,()=>landscape(447,301,8),()=>{
        const r=23+f*35
        const X=215*(slide-.5),Y=102*(.5-rise)
        box(X-r,Y-r,r*2,r*2,3,null,'#bcfc99')
        disc(X,Y,3,'#bcfc99')
        type(second,-156,123,17,white,104)
        type(third,142,123,17,white,119)
      })
    })
    disc(248,35,61,grey);disc(248,35,54,black);disc(248,35,29,grey)
    for(let j=0;j<3;j++)disc(207+37*j,-93,14,grey)
    break
  }
  case 15:{
    hardware(237,512,62)
    panel(0,211,477,52,()=>{
      for(const side of [1,-1])at(0,-side*114,side===1?0:PI,()=>{
        type(side===1?text:second,0,-38,33,white,179)
        levels(-81,33,165,((side===1?slide:1-slide)*77+18)*(.4+.6*f),25)
      })
      box(-98,-23,196,46,17,k)
      type(third,0,0,17,black,166)
    })
    break
  }
  case 16:{
    const drop=223+(60+f*63)*(1-rise)
    const edge=-241+drop
    at(0,-241+drop*.5,0,()=>{
      hardware(686,drop,5)
      panel(0,673,drop-15,1,()=>{
        landscape(673,drop-15,12)
        type(text,0,drop*.2,54,white,558)
        type(second,0,drop*.2+47,20,k,413)
      })
    })
    path([[-40,190],[-333,edge],[333,edge],[40,190]],gradient(0,edge,0,208,[k+'0b',k+'6f']),1,true)
    box(-140,175,280,79,18,shell(-140,280))
    disc(0,211,34,black);glow(0,211,60,k);disc(0,211,14,white)
    break
  }
  case 17:{
    hardware(589,356,52)
    panel(0,538,306,26,()=>{
      box(-269,-153,538,306,0,gradient(0,-153,0,153,[black,'#293744']))
      type(text,-128,-90,21,k,220)
      type(second,-131,17,108,white,210,340)
      const angle=phase*(.76+1.4*f)+slide*PI
      at(115,-17,angle,()=>{
        for(let j=0;j<8;j++){
          c.rotate(PI/4)
          path([[0,-97],[0,-84]],grey,3)
        }
        path([[0,-76],[21,23],[0,9],[-21,23]],k,1,true)
      })
      type(third,115,112,19,white,213)
      for(let j=0;j<4;j++)ring(-253+j*71,128,38,PI+.14,PI*.9,k,4)
    })
    break
  }
  case 18:{
    at(0,-28,0,()=>{
      hardware(680,410,22)
      panel(0,654,378,12,()=>{
        const split=-140+(147+f*132)*slide
        type(second,-247,-152,19,k,124)
        type(third,221,-152,19,k,136)
        for(let j=0;j<18;j++){
          const len=(split+238)*(.36+.57*rnd(j+1))
          box(-295+12*(j%4),-112+j*15,len,6,3,j%5?'#ffffff50':k)
        }
        const width=302-split
        at(split+width/2,18,0,()=>panel(1,width,276,7,()=>{
          landscape(width,276,2)
          type(text,0,82,30,white,width*.83)
        }))
        path([[split-11,-120],[split-11,155]],k,3)
      })
    })
    box(-386,182,772,32,[3,3,36,36],shell(-386,772),white)
    box(-73,182,146,13,7,grey)
    break
  }
  case 19:{
    const step=38+rise*(57+f*107)
    c.transform(.89,-.17,.33,.76,0,0)
    at(-step,34,0,()=>{
      hardware(242,464,39)
      box(-88,-186,176,195,10,grey)
      box(-88,27,176,149,12,'#25272d',k)
      for(let j=0;j<3;j++)disc(-61+64*j,-157,23,black)
      type(third,0,98,22,k,145)
    })
    at(0,0,0,()=>{
      hardware(226,452,40)
      panel(0,210,434,35,()=>{
        landscape(210,434,6)
        type(text,0,131,32,white,184)
        type(second,0,171,16,k,189)
      })
    })
    at(step,-34,0,()=>{
      box(-114,-224,228,448,40,gradient(-103,-226,127,224,['#ffffff88','#ffffff16',k+'65']),white)
      box(-34,-209,68,17,12,black)
    })
    break
  }
}
