// Re-sample the actual trace by arc length. Before the first move, drive it with a pen plotter.
const trace=[]
const phase=.86*t+.6+n*.38
const curve=a=>[332*S(a),120*S(a*2+.45)-28*C(a*3)]
if (active && historyPoints.length>1) {
  trace.push([mx,my],...historyPoints)
} else if(active) {
  for(let i=0;i<=42;i++) trace.push([mx-i*7,my+55*S(i*.096)])
} else {
  for(let i=0;i<=66;i++) trace.push(curve(phase-i*.048))
}
const [X,Y]=trace[0]
const breathing=.5+.5*S(3*t)
const running=[0]
for(let i=1;i<trace.length;i++) {
  running.push(running[i-1]+hypot(trace[i][0]-trace[i-1][0],trace[i][1]-trace[i-1][1]))
}
const lengthOfTrace=running[running.length-1]
function sample(distance) {
  const d=min(distance,lengthOfTrace)
  let i=1
  while(i<trace.length-1 && running[i]<d) i++
  const [x1,y1]=trace[i-1], [x2,y2]=trace[i]
  const ratio=(d-running[i-1])/max(.01,running[i]-running[i-1])
  return [x1+ratio*(x2-x1),y1+ratio*(y2-y1),Math.atan2(y2-y1,x2-x1)]
}
function point(u,offset=0) {
  const [x1,y1,angle]=sample(u*lengthOfTrace)
  return [x1-offset*S(angle),y1+offset*C(angle)]
}
function ring(x1,y1,r,colour,width=1,a=0,b=T) {
  c.beginPath()
  c.arc(x1,y1,r,a,b)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
function focusDot(r=6) {
  disc(X,Y,r+3,dark)
  disc(X,Y,r,k)
  disc(X-1,Y-1,r*.42,pale)
}
function aim(x1,y1) {
  const d=hypot(x1-X,y1-Y)
  const a=Math.atan2(y1-Y,x1-X)
  return {d,a}
}
c.lineCap='round'
c.lineJoin='round'
switch(n) {
  case 0: {
    const pitch=12+21*f
    for(let i=-13;i<=13;i++) {
      const outer=abs(i)/14
      const L=i%4===0?23:10
      c.globalAlpha=1-outer**2
      for(let sign of [-1,1]) {
        path([[X+i*pitch,Y+22*sign],[X+i*pitch,Y+(22+L)*sign]],mid,1.5)
        path([[X+22*sign,Y+i*pitch],[X+(22+L)*sign,Y+i*pitch]],mid,1.5)
      }
    }
    c.globalAlpha=1
    path([[-492,Y],[492,Y]],k,1.5)
    path([[X,-294],[X,294]],k,1.5)
    const lx=clamp(X+122,-377,377), ly=clamp(Y-74,-260,260)
    box(lx-96,ly-21,192,42,7,dark,k)
    type(Math.round(X+500)+' × '+Math.round(Y+305),lx,ly,22,pale,161,540)
    ring(X,Y,14+breathing*4,k,2);focusDot(4)
    break
  }
  case 1: {
    const R=77+63*f
    c.translate(X,Y)
    disc(0,0,R+25,k)
    ring(0,0,R-24,dark,1.4)
    const chars=Array.from((text+'  •  ').repeat(3)).slice(0,56)
    c.save()
    c.rotate(t*.31)
    for(const glyph of chars) {
      type(glyph,0,-R,min(23,1.25*T*R/chars.length),dark,T*R/chars.length*.91,670)
      c.rotate(T/chars.length)
    }
    c.restore()
    const d=R*.32+5*breathing
    path([[-d,d],[d,-d],[d,d*.47]],dark,9)
    path([[d,-d],[-d*.47,-d]],dark,9)
    break
  }
  case 2: {
    const R=110+118*f
    const arc=1.83*t
    for(let i=1;i<=4;i++) ring(X,Y,R*i/4,mid,1)
    for(let i=0;i<54;i++) {
      const a=i*T/54
      const inner=R+(i%3===0?17:8)
      path([[X+R*C(a),Y+R*S(a)],[X+inner*C(a),Y+inner*S(a)]],k,1.3)
    }
    for(let i=0;i<33;i++) {
      const angle=arc-i*.024
      path([[X,Y],[X+R*C(angle),Y+R*S(angle)]],i?k+'12':pale,i?5:2)
    }
    for(let i=0;i<118;i++) {
      const px=(rnd(i+2)-.5)*930,py=(rnd(i+184)-.5)*550
      const {d,a}=aim(px,py)
      const lag=fract((arc-a)/T)
      if(d<R) {
        ring(px,py,4+9*lag,mid,1.6)
        disc(px,py,6*(1-lag),pale)
      } else disc(px,py,2.4,soft)
    }
    focusDot()
    break
  }
  case 3: {
    const body=min(lengthOfTrace,185+147*f)
    const fish=(u,v)=>{
      const [px,py,a]=sample(body*u)
      const offset=v+u*u*16*S(5*u-t*5)
      return [px-offset*S(a),py+offset*C(a)]
    }
    const width=u=>48*sqrt(max(0,S(PI*u)))*(1-u*.94)
    for(let sign of [-1,1]) {
      path([fish(.27,0),fish(.48,sign*(61+8*S(t*4))),fish(.55,sign*31)],soft,1,true)
      path([fish(.8,0),fish(1,sign*41),fish(.96,0)],mid,1,true)
    }
    for(let i=39;i>=0;i--) {
      const u=i/46
      const [px,py]=fish(u,0)
      disc(px,py,width(u)+2,i%13<7?k:pale)
    }
    for(const side of [-1,1]) {
      const [px,py]=fish(.087,side*15)
      disc(px,py,6,dark); disc(px-1,py-1,2,pale)
    }
    break
  }
  case 4: {
    path(trace,k,2.4)
    for(let i=23;i>=1;i--) {
      const u=i/24
      const [px,py,a]=sample(u*lengthOfTrace)
      const len=(25+f*42)*S(PI*u)**.44
      c.save()
      c.translate(px,py); c.rotate(a+(i%2?1:-1)*(.91+.2*S(t+i)))
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(.43*len,-len*.55,len,0)
      c.quadraticCurveTo(.52*len,len*.5,0,0)
      c.fillStyle=gradient(0,-len*.37,len,len*.21,[pale,k,mid])
      c.fill()
      path([[0,0],[len*.84,0]],dark,.9)
      c.restore()
    }
    focusDot(8)
    break
  }
  case 5: {
    const vertices=[]
    for(let i=0;i<=38;i++) {
      const width=(1-i/39)*(41+f*56)*(1+.17*C(t*3+i*.8))
      vertices.push(point(i/38,(i%2?1:-1)*width))
      if(i<2) continue
      const face=vertices.slice(-3)
      const [[a,b],, [d,e]]=face
      path(face,gradient(a,b,d+1,e,[i%2?pale:k,soft,dark]),1,true)
      path(face,mid,1.4)
    }
    focusDot()
    break
  }
  case 6: {
    const reach=101+170*f
    for(let i=-29;i<=29;i++) {
      const line=[]
      const px=i*15
      for(let j=-33;j<=33;j++) {
        const py=j*8
        const {d,a}=aim(px,py)
        const shift=exp(-d*d/(reach*reach))*d*(.69+.09*C(t*2.6-d*.047))
        line.push([px+C(a)*shift,py+S(a)*shift])
      }
      path(line,i%4===0?pale:k,i%2===0?2.3:1.2)
    }
    ring(X,Y,reach*.57,k,2)
    focusDot()
    break
  }
  case 7: {
    for(let side of [-1,1]) for(let i=-12;i<=12;i++) {
      const py=i*18
      const end=424*side
      const slack=(1-f)*157+23*S(t*.91+i*.22)
      c.beginPath();c.moveTo(end,py)
      c.bezierCurveTo(end*.6+X*.4,py+slack,X+60*side,Y+i*1.5,X,Y)
      c.strokeStyle=i%5===0?pale:mid;c.lineWidth=1.5;c.stroke()
      disc(end,py,3,k)
    }
    ring(X,Y,23+breathing*4,k,2)
    focusDot(12)
    break
  }
  case 8: {
    for(let i=-10;i<=10;i++) for(let j=-5;j<=5;j++) {
      const px=41*i,py=41*j
      const {d,a}=aim(px,py)
      const impact=exp(-d*d/(140+f*117)**2)
      c.save();c.translate(px,py)
      c.rotate(impact*(PI*.44+.22*S(d*.024-t*2)))
      c.scale(1,1-.7*impact)
      c.globalAlpha=.29+.71*impact
      path([[-17,-17],[17,-17],[-17,17]],k,1,true)
      path([[-17,17],[17,-17],[17,17]],C(a+t*.7)*impact>.25?pale:soft,1,true)
      c.restore()
    }
    focusDot(8)
    break
  }
  case 9: {
    const R=121
    function print() {
      for(let j=-9;j<=9;j++) {
        path([[-460,j*29],[460,j*29]],soft,.9)
        path([[j*48,-240],[j*48,240]],soft,.9)
      }
      type(text,0,0,204,k,851,790)
    }
    print()
    c.save()
    c.beginPath();c.arc(X,Y,R,0,T);c.clip()
    disc(X,Y,R,dark)
    const zoom=1.42+1.6*f
    c.translate(X,Y);c.scale(zoom,zoom);c.translate(-X,-Y)
    print()
    c.restore()
    ring(X,Y,R,k,5); ring(X,Y,R-8,pale,1)
    path([[X+84,Y+85],[X+135,Y+136]],k,18)
    ring(X,Y,R-14,pale,4,3.86,4.33+.16*breathing)
    break
  }
  case 10: {
    const width=11+f*32
    c.save()
    c.setLineDash([10,9])
    c.lineDashOffset=t*28
    for(let side of [-1,1]) {
      const seam=[]
      for(let i=0;i<160;i++) seam.push(point(i/159,side*width))
      path(seam,k,3)
    }
    c.restore()
    path(trace,k+'44',width)
    c.translate(X,Y); c.rotate(sample(8)[2]+.37)
    path([[-33,0],[96,0]],chrome,6)
    path([[-33,0],[-52,0]],pale,2)
    box(67,-3,26,6,3,dark)
    break
  }
  case 11: {
    for(let i=-11;i<=11;i++) for(let j=-6;j<=6;j++) {
      const px=i*37,py=j*37
      const {d,a}=aim(px,py)
      const influence=exp(-d*d/(135+289*f)**2)
      const bearing=PI+a+1.3*S(.9*t+j*.18)*(1-influence)
      c.save()
      c.translate(px,py);c.rotate(bearing)
      c.globalAlpha=.29+.7*influence
      path([[-13,0],[1,-6],[16,0],[1,6]],k,1,true)
      path([[1,-6],[16,0],[1,6]],pale,1,true)
      disc(0,0,2,dark)
      c.restore()
    }
    ring(X,Y,27,k,2)
    focusDot(10)
    break
  }
  case 12: {
    const signature=JSON.stringify([text,o.font,o.weight,o.tracking])
    if (memo!==signature) {
      buf.width=451;buf.height=148
      g.font=font(120,880);g.textAlign='center';g.textBaseline='middle'
      g.fillText(text,225,75,431)
      const bitmap=g.getImageData(0,0,451,148).data
      particles=[]
      for(let j=0;j<148;j+=5) for(let i=0;i<451;i+=5) {
        if(bitmap[(j*451+i)*4+3]>114)particles.push([i*2-450,j*2-150])
      }
      memo=signature
    }
    for(const [px,py] of particles) {
      const {d}=aim(px,py)
      const impact=exp(-d*d/25000)
      const r=1.9+f*1.13+impact*(2.5+S(t*2.5-d*.041))
      disc(px,py,r,impact>.41?pale:k)
    }
    ring(X,Y,76+9*S(t*1.5),mid,2)
    focusDot(4)
    break
  }
  case 13: {
    const angle=-.79
    const L=27+49*f
    const left=[],right=[]
    for(let i=0;i<=157;i++) {
      const u=i/157, [px,py]=sample(u*lengthOfTrace)
      const span=L*(1-u)*(.58+.39*C(16*u+1.7*t))
      left.push([px+span*C(angle),py+span*S(angle)])
      right.push([px-span*C(angle),py-span*S(angle)])
    }
    path([...left,...right.reverse()],gradient(X-291,Y-60,X,Y,[soft,mid,k,pale]),1,true)
    path(left,pale,1.4)
    c.translate(X,Y);c.rotate(angle)
    box(-L,-9,2*L,18,4,k,pale)
    box(-L+4,-5,2*L-8,10,2,dark)
    break
  }
  case 14: {
    c.save()
    c.globalCompositeOperation='lighter'
    for(let j=-16;j<16;j++) {
      const py=j*10
      const d=hypot(X,Y-py)
      const spread=(1-exp(-d*d/47900))*(16+f*31)
      const offset=spread*(.78+.21*S(t*3+j*.28))
      c.save()
      c.beginPath(); c.rect(-500,py,1000,10);c.clip()
      type(text,-offset,0,201,'#709bf58e',792,840)
      type(text,offset,0,201,k+'9b',792,840)
      type(text,0,0,201,'#ffffff6c',792,840)
      c.restore()
    }
    c.restore()
    ring(X,Y,57,k,2)
    path([[X-76,Y],[X+76,Y]],pale,1)
    path([[X,Y-76],[X,Y+76]],pale,1)
    break
  }
  case 15: {
    const glyphs=Array.from(text).slice(0,33)
    const gap=min(30+31*f,lengthOfTrace/max(1,glyphs.length))
    path(trace,soft,1)
    const backwards=trace[trace.length-1][0]<X
    for(let j=0;j<glyphs.length;j++) {
      const i=backwards?glyphs.length-1-j:j
      const d=(i+.75)*gap
      const [px,py]=sample(d)
      const [ax,ay]=sample(max(0,d-gap*.41))
      const [bx,by]=sample(d+gap*.41)
      c.save()
      c.translate(px,py)
      c.rotate(Math.atan2(by-ay,bx-ax)+(backwards?PI:0))
      type(glyphs[j],0,6*S(t*3+j*.48),max(12,gap*1.14),j%3?pale:k,max(3,gap*.95),710)
      c.restore()
    }
    focusDot(8)
    break
  }
  case 16: {
    for(let i=1;i<=23;i++) {
      const contour=[]
      const distance=i/23
      const R=distance*268
      for(let j=0;j<=116;j++) {
        const a=T*j/116
        const r=R*(1+f*(.18*C(a*4+distance*5+t)+.14*S(a*7+t*.62)))
        contour.push([X*(1-distance)+1.38*r*C(a),Y*(1-distance)+r*S(a)*.8])
      }
      path(contour,i%5===0?pale:mid,i%5===0?2.5:1.3)
    }
    ring(X,Y,19+4*breathing,k,2)
    focusDot()
    break
  }
  case 17: {
    for(let j=-4;j<=4;j++) for(let i=-6;i<=6;i++) {
      const px=61*i+j*13,py=50*j
      const {d}=aim(px,py)
      const pressure=exp(-d*d/16700)*(.92+.08*C(t*4))
      const plunge=pressure*(13+f*19)
      box(px-25,py-17,52,51,7,soft)
      box(px-25,py-20+plunge,52,max(1,53-plunge),7,mid)
      box(px-25,py-20+plunge,52,38,7,pressure>.5?k:dark,mid)
      path([[px-13,py-13+plunge],[px+15,py-13+plunge]],pressure>.5?pale:soft,2)
    }
    ring(X,Y,33+6*breathing,pale,2.6)
    focusDot(6)
    break
  }
  case 18: {
    for(let i=0;i<25;i++) {
      const u=(i+.4)/25
      const px=X*(1-u),py=Y*(1-u)
      c.save();c.translate(px,py)
      c.rotate((f*1.06+.2)*S(4*u+t*.6)*(1-u))
      box(-385*u,-203*u,770*u,406*u,4+u*17,null,i%6===0?pale:mid)
      if(i%6===0) disc(385*u,0,4,k)
      c.restore()
    }
    focusDot(9)
    break
  }
  case 19: {
    const angle=.93*S(t*.81)+.8*X/500
    const L=85+134*f
    const dx=L*C(angle),dy=L*S(angle)
    c.beginPath(); c.moveTo(-393,148)
    c.bezierCurveTo(-298,-156,X-dx,Y-dy,X,Y)
    c.bezierCurveTo(X+dx,Y+dy,301,186,393,-156)
    c.lineWidth=4.5;c.strokeStyle=k;c.stroke()
    path([[X-dx,Y-dy],[X+dx,Y+dy]],pale,1.5)
    path([[-393,148],[-298,-156]],mid,1.5)
    path([[301,186],[393,-156]],mid,1.5)
    for(let [px,py] of [[X-dx,Y-dy],[X+dx,Y+dy],[-298,-156],[301,186]]) {
      disc(px,py,7,pale);disc(px,py,4,dark)
    }
    for(let [px,py] of [[-393,148],[393,-156],[X,Y]])box(px-10,py-10,20,20,2,k,pale)
    break
  }
}
