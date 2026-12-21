// Particles live in deterministic fields so a timeline seek reconstructs the full frame.
const density = .22 + o.density / 85
const size = .45 + o.radius / 95
const clock = t * (.3 + o.travel / 84)
const steer = mx / 500, lift = my / 300
const tone = [k+'36', k+'65', k+'99', k+'c5', k, pale]
function spark(X, Y, radius, depth) {
  const level = floor(5.99 * clamp(depth))
  disc(X, Y, radius * size, tone[level])
}
function bloom(X, Y, r, opacity) {
  const fog = c.createRadialGradient(X,Y,0,X,Y,r)
  fog.addColorStop(0, k + opacity)
  fog.addColorStop(1, k + '00')
  disc(X,Y,r,fog)
}
function loop(X, Y, a, b, colour, width = 1) {
  c.beginPath()
  c.ellipse(X,Y,a,b,0,0,T)
  c.lineWidth = width
  c.strokeStyle = colour
  c.stroke()
}
c.lineCap = 'round'
c.globalCompositeOperation = 'lighter'
switch (n) {
  case 0: { // Survey lines over three overlapping shoals
    const columns = Math.round(63 * sqrt(density))
    const rows = Math.round(43 * sqrt(density))
    for (let j = 0; j <= rows; j++) {
      const v = j / rows - .5
      for (let i = 0; i <= columns; i++) {
        const u = i / columns - .5
        const d = hypot(u - steer*.36, v - lift*.45)
        const crest = .82*exp(-15*d*d) + .22*C(14*u+clock)*S(11*v+clock) + .16*S(24*d-clock*2)
        const X = 726*u + 205*v
        const Y = v*326 - 91*u + 41 - (66+122*f)*crest
        spark(X,Y,1.15+1.2*(.5+v),.32+crest*.55+v*.35)
      }
    }
    break
  }
  case 1: { // A double helix with wave packets skipping between the backbones
    c.rotate(-.26 + lift*.28)
    bloom(0,0,255,'24')
    const total = Math.round(66*density)
    for (let i=0; i<=total; i++) {
      const u = i/total, X = u*790 - 395
      const angle = u*T*(1.5+2*f) + clock + steer*PI
      const packet = fract(u*3-clock*.56)
      const R = 120 + S(8*u-clock)*15
      const rung = R*C(angle)
      path([[X,-rung],[X,rung]],soft,1.1)
      spark(X,-rung,3.8+1.2*S(angle),.55+.45*S(angle))
      spark(X,rung,3.8-1.2*S(angle),.55-.45*S(angle))
      spark(X,rung*(ease(packet)*2-1),1.4+1.8*S(packet*PI),.94)
    }
    break
  }
  case 2: {
    const X=-90,Y=0,count=floor(305*density)
    bloom(X,Y,235,'36')
    for(let i=0;i<count;i++) {
      const zeta = 2*i/count-1
      const a = i*2.39996 + clock*.08
      const r = sqrt(1-zeta*zeta)
      const dx = C(a)*r, dy=S(a)*r
      const blown = fract(rnd(i+2)+.115*clock)
      const free = dx > .52-.4*f+.3*steer
      const stage = free ? ease(blown) : 0
      const X1=X+dx*187+stage*(330+115*steer)
      const Y1=Y+dy*187+stage*(160*lift-70+85*S(clock+i))
      const root=free ? stage*.93 : 0
      const shade = .5+.45*zeta
      c.globalAlpha=1-stage**4
      path([[X+dx*36+(X1-X-dx*36)*root,Y+dy*36+(Y1-Y-dy*36)*root],[X1,Y1]],k+'3b',.75*size)
      spark(X1,Y1,2.7+zeta*1.4,shade)
      if (zeta>.25) {
        path([[X1-6*dy,Y1+6*dx],[X1+5*dx,Y1+5*dy],[X1+6*dy,Y1-6*dx]],mid,1)
      }
    }
    break
  }
  case 3: {
    const X=mx*.56,Y=my*.57
    bloom(X,Y,310,'21')
    for(let i=0;i<1150*density;i++) {
      const a=rnd(i*2)*T
      const depth=fract(clock*.24+rnd(i*2+1))
      const r=26+depth**3*(790+250*rnd(i+7))
      const tail = r*(.01+f*.19)*depth
      const endX=X+r*C(a),endY=Y+r*S(a)
      c.globalAlpha=S(depth*PI)**.6
      path([[X+(r-tail)*C(a),Y+(r-tail)*S(a)],[endX,endY]],mid,size*(.5+depth*1.7))
      if(i%4===0) spark(endX,endY,1.7*depth,1)
    }
    break
  }
  case 4: {
    function grow(X,Y,angle,length,seed,level) {
      const sway=.09*S(clock+seed) + .18*steer + lift*.09
      const branch = angle+sway
      const ex = X+length*C(branch), ey=Y+length*S(branch)
      const dots = 2+floor(length*density/7)
      for(let i=0;i<dots;i++) {
        const u=i/dots, shimmer=.1*S(seed+i-clock*3)
        spark(X+(ex-X)*u,Y+(ey-Y)*u,1.4+level*.5,.83-.13*level+shimmer)
      }
      if(level>0) {
        for(let side of [-1,1]) {
          const bend = (.21+f*.39)*(.75+.55*rnd(seed+side))
          grow(ex,ey,branch+side*bend,length*(.68+.12*rnd(seed)),seed*2+side,level-1)
        }
      } else {
        spark(ex,ey,2.8+S(seed+clock),.9)
        disc(ex,ey,7*size,k+'2a')
      }
    }
    for(let i=-2;i<=2;i++) {
      const X=112*i
      bloom(X,30,150,'13')
      grow(X,202+28*C(i),-PI/2+i*.24,105-8*abs(i),i+18,5)
    }
    break
  }
  case 5: {
    const rows=floor(38*density)
    for(let j=0;j<rows;j++) {
      const v=j/rows-.5
      for(let i=0;i<99;i++) {
        const u=i/98-.5
        const wave=u*9+v*3+clock+steer
        const pinch=exp(-32*(u-steer*.4)**2)
        const X=795*u+v*115*S(wave)
        const Y=210*v+(80+105*f)*C(wave)*(.78+.22*C(6*v+clock))+89*pinch*lift
        const intensity=.52+.4*C(wave*2+v*2)
        spark(X,Y,.8+1.45*intensity,intensity)
      }
    }
    break
  }
  case 6: {
    const R=222
    loop(0,-16,R,R,mid,2)
    loop(0,-16,R-7,R-7,soft)
    bloom(-67,-112,183,'2a')
    loop(0,229,160,20,mid,2)
    loop(0,243,164,21,soft)
    for(let i=0;i<750*density;i++) {
      const y1=fract(rnd(i+14)+clock*(.055+.13*rnd(i+4)))*2-1
      const span=R*sqrt(1-y1*y1)
      const theta=T*rnd(i+3)+S(y1*4+clock*(.7+f))*(.23+f+lift*.36)+steer
      const X=span*sqrt(rnd(i+31))*C(theta)
      const depth=.5+.5*S(theta)
      spark(X,y1*R-16,1+depth*2.7,depth)
    }
    c.beginPath()
    c.arc(0,-16,R-18,3.56,4.21)
    c.strokeStyle=k+'69'; c.lineWidth=9; c.stroke()
    break
  }
  case 7: {
    c.rotate(-.11+lift*.17)
    for(let i=-2;i<=2;i++) {
      const Y=i*91+30*steer
      const dy=(i%2?1:-1)*(50+120*f)
      for(let j=0;j<104*density;j++) {
        const u=fract(rnd(157*i+j)+clock*(.12+.03*i))
        const X=684*u-342
        const pointY=u*Y+dy*S(PI*u)+32*sqrt(u)*(rnd(j)-.5)
        const packet=fract(2*u-clock*.8)
        spark(X,pointY,1.2+2.4*packet,packet)
      }
      bloom(342,Y,48,'52')
      loop(342,Y,15,15,mid)
      disc(342,Y,5,pale)
    }
    bloom(-342,0,84,'66')
    loop(-342,0,30,30,mid)
    disc(-342,0,9,pale)
    break
  }
  case 8: {
    const yaw=clock*.31+steer*1.7
    const pitch=-.36+.44*lift
    const dim=floor(23*sqrt(density))
    for(let face=0;face<3;face++) {
      for(let side of [-1,1]) {
        for(let j=0;j<=dim;j++) for(let i=0;i<=dim;i++) {
          const coords=[i/dim-.5,j/dim-.5]
          coords.splice(face,0,.5*side)
          const seed=i+dim*j+face*317
          const dispersion=f*(.5+.5*C(clock*1.4+coords[1]*4))**4
          const [a,b,d]=coords.map((v,q)=>v*266+(rnd(seed+q)-.5)*185*dispersion)
          const X=a*C(yaw)+d*S(yaw), Z=d*C(yaw)-a*S(yaw)
          const Y=b*C(pitch)-Z*S(pitch)
          const dep=.5+(b*S(pitch)+Z*C(pitch))/460
          spark(X,Y,1+1.4*dep,dep)
        }
      }
    }
    break
  }
  case 9: {
    const cols=floor(88*density)
    for(let j=0;j<30;j++) {
      const v=j/29, q=.53+.5*v
      for(let i=0;i<cols;i++) {
        const u=i/cols-.5
        const phase=v*7-clock*3
        const peak=.3+.7*exp(-22*(u-steer*.39)**2)
        const amp=abs(C(14*u+phase)*S(29*u-2*phase))
        const Y=-26+v*244-(123+199*f-43*lift)*peak*amp
        spark(u*815*q,Y,q*(1.4+1.6*amp),.12+.47*v+.4*amp)
      }
    }
    break
  }
  case 10: {
    c.rotate(-.22+.45*lift)
    const R=215
    loop(0,0,R+5,R+5,soft)
    bloom(-85,-45,235,'35')
    for(let i=0;i<3800*density;i++) {
      const latitude=Math.asin(2*rnd(i)-1)
      const band=floor(latitude*14)
      const theta=T*rnd(i+17)+clock*(.14+.28*f*S(band*.76))+steer*1.7
      if (C(theta)<0) continue
      const ring=R*C(latitude),X=ring*S(theta)
      const Y=R*S(latitude)+3*C(theta*9+latitude*7)
      const depth=clamp(.46+.42*C(band*.88)-X/440)
      path([[X,Y],[X+size*(1+8*C(theta)),Y+.5]],tone[floor(5.99*depth)],size*(1+1.4*depth))
    }
    break
  }
  case 11: {
    for(let r of [248,290,338]) loop(0,130,r,r*.28,soft,1.5)
    for(let i=0;i<19;i++) {
      const angle=T*i/19+clock*.11+steer
      const core=i%3===0
      const height=(core?301:160)*(.68+.6*f)+35*S(clock*1.5+i)
      for(let j=0;j<58*density;j++) {
        const u=fract(clock*.57+rnd(i*60+j))
        const distance=(core?32:100)+u*(core?112:195)
        const Y=130+distance*S(angle)*(.3+.14*lift)-4*height*u*(1-u)
        const X=distance*C(angle)+u*(rnd(j)-.5)*15
        spark(X,Y,1.1+u*1.4,.49+.28*S(angle)+.22*C(7*u-clock))
      }
    }
    break
  }
  case 12: {
    for(let i=0;i<135*density;i++) {
      const u=i/(135*density)-.5
      const a=15*u+S(clock+u*5)+steer
      const X=875*u+(40+51*f)*S(a)
      const Y=75+lift*63+58*S(u*9+clock)+40*C(a)
      const length=208+76*S(8*u+clock*.6)
      for(let j=0;j<26;j++) {
        const step=fract(j/26+.1*clock+rnd(i))
        spark(X+step*61*steer,Y-length*step,2.5-1.6*step,(1-step)*(.59+.37*C(a)))
      }
    }
    break
  }
  case 13: {
    // Build a sparse point mask only when the word or typography changes.
    const signature=JSON.stringify([text,o.font,o.weight,o.tracking])
    if (memo!==signature) {
      buf.width=410; buf.height=116
      g.font=font(92,850); g.textAlign='center'; g.textBaseline='middle'
      g.fillText(text,205,58,387)
      const rgba=g.getImageData(0,0,410,116).data
      particles=[]
      for(let j=0;j<116;j+=2) for(let i=0;i<410;i+=2) {
        if(rgba[(j*410+i)*4+3]>96) particles.push([2*i-410,2*j-99])
      }
      memo=signature
    }
    type(text,0,17,184,k+'58',774,850)
    const hot=active?mx:330*S(clock*.64)
    bloom(hot,0,144,'2e')
    for(let i=0;i<particles.length;i++) {
      if(rnd(i+821)>density) continue
      const [X,Y]=particles[i], emission=exp(-((X-hot)**2)/25500)
      const u=fract(clock*.47+rnd(i))
      const shift=S(u*PI)*emission*(.32+f)*rnd(i+12)
      spark(X+shift*(65*S(clock+i)+48*lift),Y-183*shift,1.8+u*.65,.55+.42*S(u*PI))
    }
    break
  }
  case 14: {
    for(let j=0;j<8;j++) {
      const a=j*.45+clock*.14+steer
      c.save(); c.rotate(a)
      const R=153+15*j
      const slant=.46+.36*f+.08*lift
      loop(0,0,R,R*slant,k+'27')
      for(let i=0;i<132*density;i++) {
        const u=fract(rnd(i)+clock*(.1+.013*j)+j*.23)
        const angle=T*u
        const signal=fract(u*4-clock*.71)
        spark(R*C(angle),R*slant*S(angle),signal>0.8?3:1.3,signal)
      }
      c.restore()
    }
    break
  }
  case 15: {
    const wind=steer*.56+.15
    for(let i=0;i<372*density;i++) {
      const depth=rnd(i+93)
      const floorY=76+depth*169+lift*36
      const end=(rnd(i+32)-.5)*930
      const u=fract(clock*(.45+.6*depth)+rnd(i))
      const d=depth*.7+.4
      if(u<.8) {
        const Y= floorY-(1-u/.8)*570
        const X= end-(floorY-Y)*wind
        const length=d*(8+42*f)
        path([[X-length*wind,Y-length],[X,Y]],mid,size*d)
        spark(X,Y,d*1.6,depth)
      } else {
        const life=(u-.8)*5
        c.globalAlpha=1-life
        loop(end,floorY,life*d*38,life*d*8,k,size*1.25)
        c.globalAlpha=1
      }
    }
    break
  }
  case 16: {
    c.rotate(-.41+steer*.22)
    const beam=gradient(-260,0,260,0,[k+'00',k+'25',k+'00'])
    c.fillStyle=beam; c.fillRect(-260,-h,520,h*2)
    for(let i=0;i<396*density;i++) {
      const depth=rnd(i*2+4)
      const u=fract(clock*(.025+depth*.028)+rnd(i))
      const X=(rnd(i+47)-.5)*853+83*S(4*u+i+clock*.3)+lift*44
      const Y=382-764*u
      const r=(.75+17*depth**5)*size*(.49+f)
      c.globalAlpha=S(PI*u)*(.3+.7*exp(-X*X/24500))
      if(depth>.71) {
        disc(X,Y,r,k+'24')
        loop(X,Y,r,r,soft)
      } else spark(X,Y,r,.92-depth*.5)
    }
    break
  }
  case 17: {
    const width=110+118*f
    const bend=lift*95+44*S(clock*.69)
    for(let j=-2;j<=2;j++) {
      const curve=[]
      for(let i=0;i<=50;i++) {
        const u=i/50
        curve.push([-378+u*756,bend*S(PI*u)+width*u**1.45*j/2])
      }
      path(curve,j===0?mid:soft,1.2)
    }
    for(let i=0;i<1260*density;i++) {
      const u=fract(rnd(i)+clock*.16)
      const X=-378+u*756
      const scatter=(rnd(i+19)+rnd(i*4+25)-1)*1.28
      const Y=bend*S(PI*u)+width*u**1.45*scatter+S(17*u+i+steer*3)*7
      spark(X,Y,1.6+rnd(i+3),.9-abs(scatter)*.6)
    }
    bloom(-378,0,51,'64')
    break
  }
  case 18: {
    const X=active?mx*.68:-72+68*S(.68*clock)
    const Y=active?my*.64:26*C(.77*clock)
    const pitch=19/sqrt(density)
    for(let j=-14;j<=14;j++) {
      for(let i=-24;i<=24;i++) {
        const u=pitch*(i+.5*(j%2)),v=pitch*.88*j
        if(abs(u)>448||abs(v)>251) continue
        const r=hypot(u-X,v-Y),phase=fract(clock*.53-r/(126+205*f))
        const beat=exp(-12*phase)
        const signal=beat*exp(-r/570)
        spark(u,v-45*signal,1.45+signal*5,.08+.92*signal)
      }
    }
    bloom(X,Y,60,'77')
    loop(X,Y,11,11,pale,1.6)
    break
  }
  case 19: {
    for(let j=0;j<11;j++) {
      const count=floor(208*density)
      for(let i=0;i<count;i++) {
        const u=fract(i/count+clock*.044)
        const a=T*(3*u-j*.1)-steer
        const X=(j-5)*66+(47+50*f)*C(a)
        const Y=(u-.5)*472+(lift*69+33*S(clock))*C((j-5)*.7)
        const depth=.5+.5*S(a)
        spark(X,Y,1.1+2.6*depth,depth)
      }
    }
    break
  }
}
