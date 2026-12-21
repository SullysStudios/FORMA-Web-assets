// Mechanical studies. Keep all systems seekable from the simulation clock.
const horizontal=mx/500, vertical=my/300
const phase=t+horizontal*.9+vertical*.5
const metal=gradient(-190,-200,100,180,[pale,k,mid,dark,k])
c.lineCap='round'
c.lineJoin='round'
function circle(X,Y,r,colour,width=1,start=0,end=T) {
  c.beginPath()
  c.arc(X,Y,r,start,end)
  c.lineWidth=width
  c.strokeStyle=colour
  c.stroke()
}
function bead(X,Y,r) {
  const enamel=c.createRadialGradient(X-r*.32,Y-r*.43,r*.02,X,Y,r)
  enamel.addColorStop(0,pale)
  enamel.addColorStop(.39,k)
  enamel.addColorStop(.9,dark)
  enamel.addColorStop(1,k)
  disc(X,Y,r,enamel)
}
function pivot(X,Y,r=11) {
  disc(X,Y,r,dark)
  circle(X,Y,r,k,2)
  disc(X,Y,r*.33,pale)
}
function baseLine(X,Y,width) {
  path([[X,Y],[X+width,Y]],mid,1.4)
  for (let i=0;i<=width;i+=16) path([[X+i,Y],[X+i-6,Y+9]],soft,1.2)
}
function spring(A,B,r) {
  const points=[]
  for(let i=0;i<=22;i++) {
    const u=i/22
    points.push([A[0]*(1-u)+B[0]*u+(i===0||i===22?0:i%2?r:-r),A[1]*(1-u)+B[1]*u])
  }
  path(points,k,2.8)
}
switch(n) {
  case 0: {
    const R=103+vertical*27
    const d=R*(.25+f*1.04)
    const wheel=345*S(phase*.56)
    const pen=X=>[X-d*S(X/R),110-R+d*C(X/R)]
    baseLine(-433,110,866)
    const locus=[]
    for(let X=-350;X<=350;X+=3) locus.push(pen(X))
    path(locus,soft,2)
    path(locus.slice(0,1+floor((wheel+350)/3)),k,4)
    circle(wheel,110-R,R,metal,8)
    circle(wheel,110-R,R-8,mid,1)
    const point=pen(wheel)
    path([[wheel,110-R],point],pale,3)
    pivot(wheel,110-R)
    bead(...point,13)
    break
  }
  case 1: {
    // The pitch circles touch. Each advance of one tooth drives one tooth in its neighbour.
    const pitch=8, turn=phase*4
    function gear(X,Y,teeth,rotation) {
      const pitchRadius=teeth*pitch
      const tooth=7+f*6
      c.save()
      c.translate(X,Y)
      c.rotate(rotation)
      const outline=[]
      for(let i=0;i<teeth;i++) for(const j of [-.5,-.34,-.17,.17,.34]) {
        const a=(i+j)*T/teeth, r=pitchRadius+(abs(j)<.3?tooth:-tooth)
        outline.push([r*C(a),r*S(a)])
      }
      path(outline,k+'33',1,true)
      path([...outline,outline[0]],k,2)
      circle(0,0,pitchRadius-22,metal,10)
      for(let i=0;i<6;i++) {
        c.rotate(PI/3)
        path([[20,0],[pitchRadius-26,0]],mid,9)
        disc(pitchRadius-22,0,3,pale)
      }
      circle(0,0,22,k,4)
      pivot(0,0)
      c.restore()
    }
    gear(-254,0,14,-turn/14+PI/14)
    gear(2,0,18,turn/18)
    gear(234,0,11,-turn/11)
    break
  }
  case 2: {
    const rows=9, step=56, bins=Array(rows+1).fill(0)
    for(let j=0;j<rows;j++) for(let i=0;i<=j;i++) {
      disc((i-j/2)*step,j*40-159,4,pale)
    }
    for(let seed=0;seed<80;seed++) {
      const age=fract(t*.171+seed/80)*(rows+3)
      let X=0
      for(let j=0;j<rows;j++) {
        const direction = rnd(67*seed+j)<.5+horizontal*.22?-1:1
        if(floor(age)===j) {
          const u=fract(age)
          disc(X+direction*step*.5*u,-167+(j+u)*40-(7+19*f)*4*u*(1-u),6,k)
        }
        X+=direction*step*.5
      }
      bins[Math.round(X/step+rows/2)]++
    }
    for(let i=0;i<=rows;i++) {
      const height=min(69,bins[i]*3.1)
      box((i-rows/2)*step-22,269-height,44,height,4,mid)
    }
    baseLine(-291,271,582)
    break
  }
  case 3: {
    const L=-332,R=298+61*horizontal+20*C(t*.7)
    const A=-117,B=-109+89*vertical+35*S(t*.89)
    const scale=217+(1-f)*404
    const origin=(L+R)/2-scale*Math.asinh((A-B)/(2*scale*Math.sinh((R-L)/(2*scale))))
    const top=A+scale*Math.cosh((L-origin)/scale)
    const from=Math.sinh((L-origin)/scale),to=Math.sinh((R-origin)/scale)
    const chain=[]
    for(let i=0;i<=42;i++) {
      const u=Math.asinh(from+(to-from)*i/42)
      chain.push([origin+scale*u,top-scale*Math.cosh(u)])
    }
    for(let point of [[L,A],[R,B]]) {
      const [X,Y]=point
      box(X-8,Y,16,208-Y,6,metal)
      baseLine(X-38,208,76)
    }
    path(chain,mid,5)
    for(const point of chain) bead(...point,8)
    pivot(L,A,15); pivot(R,B,15)
    break
  }
  case 4: {
    // Clip each film to its radical cell so neighbouring bubbles share a chord.
    const bubbles=[]
    for(let i=0;i<21;i++) {
      const Y=(fract(i/21-t*.039)-.5)*580
      const X=(rnd(i+55)-.5)*634+53*S(t*.7+i)+horizontal*Y*.42
      const R=(47+rnd(i*13)*51)*(.8+.35*f)
      bubbles.push({X,Y,R})
    }
    for(const a of bubbles) {
      const {X,Y,R}=a
      c.save(); c.translate(X,Y)
      c.globalAlpha=clamp((290-abs(Y))/94)
      for(const b of bubbles) {
        const dx=b.X-X,dy=b.Y-Y,d=hypot(dx,dy)
        if(d<.01||d>=R+b.R) continue
        const along=(d*d+R*R-b.R*b.R)/(2*d), angle=Math.atan2(dy,dx)
        c.rotate(angle)
        c.beginPath(); c.rect(-600,-600,600+along,1200); c.clip()
        path([[along,-R],[along,R]],mid,1)
        c.rotate(-angle)
      }
      const r=c.createRadialGradient(0,0,0,0,0,R)
      r.addColorStop(0,k+'08');r.addColorStop(.85,k+'22');r.addColorStop(1,k+'9a')
      disc(0,0,R,r)
      circle(0,0,R-8,pale,2.4,3.75+vertical*.27,4.29+vertical*.27)
      circle(0,0,R-3,k,2,.55,1.67)
      c.restore()
    }
    break
  }
  case 5: {
    const power=322-150*f+23*horizontal
    const angle=vertical*.28+.078*S(t)
    for(let j=-5;j<=5;j++) {
      const height=j*31
      const slope=angle-height/power
      path([[-415,height-415*angle],[0,height],[384,height+384*slope]],mid,1.6)
      const X=fract(t*.26+.23*j)*799-415
      disc(X,height+X*(X>0?slope:angle),3.9,pale)
    }
    const bulge=42+f*70
    c.beginPath()
    c.moveTo(0,-210);c.quadraticCurveTo(bulge,0,0,210);c.quadraticCurveTo(-bulge,0,0,-210)
    c.fillStyle=gradient(-bulge/2,0,bulge/2,0,[k+'ad',soft,k+'13',mid])
    c.fill();c.strokeStyle=pale;c.lineWidth=2;c.stroke()
    circle(power,angle*power,16,k,2)
    break
  }
  case 6: {
    const angle=phase*1.8,R=82+54*f
    const X=-192+R*C(angle),Y=R*S(angle)
    const slide=X+sqrt(388**2-Y*Y)
    circle(-192,0,151,soft,18)
    circle(-192,0,R,mid,2)
    circle(-192,0,73,k+'25',56)
    for(let sign of [-1,1]) {
      box(-14,sign*85-8,409,16,5,metal)
      box(slide-37,sign*56-12,74,24,6,k)
    }
    box(slide-30,-55,60,110,6,metal)
    path([[-192,0],[X,Y]],k,29)
    path([[X,Y],[slide,0]],pale,14)
    path([[X,Y],[slide,0]],mid,6)
    pivot(-192,0,27); pivot(X,Y,20);pivot(slide,0,16)
    break
  }
  case 7: {
    const offset=horizontal*89
    const theta=.38*S(t*1.6)+f*.4-.2+offset/472
    path([[offset-92,190],[offset,0],[offset+92,190]],soft,1,true)
    baseLine(offset-114,190,228)
    const end=sign=>[offset+(sign*307-offset)*C(theta),-39+(sign*307-offset)*S(theta)]
    path([end(-1),end(1)],metal,18)
    pivot(offset,-39,22)
    for(const sign of [-1,1]) {
      const [X,Y]=end(sign)
      const R=39+23*(sign>0?f:1-f)
      path([[X,Y],[X,Y+84]],pale,2)
      pivot(X,Y,9)
      bead(X,Y+112,R)
    }
    break
  }
  case 8: {
    const camber=29+57*f,incidence=.26*vertical+.06*S(t)
    c.rotate(incidence)
    const section=[]
    for(const side of [-1,1]) for(let i=0;i<=80;i++) {
      const u=side<0 ? i/80:1-i/80
      section.push([460*u-220,(side*camber-18)*sqrt(u)*(1-u)*2.2])
    }
    for(let j=-10;j<=10;j++) {
      if(!j) continue
      const flow=X=>{
        const u=(X+220)/460, depth=abs(j)
        const deflect=exp(-((X+49)**2)/64400)
        const envelope=(Math.sign(j)*camber-18)*deflect
        return [X,20*j+envelope*(1-depth*.074)-incidence*X*.66]
      }
      const line=[]
      for(let X=-425;X<=425;X+=7) line.push(flow(X))
      path(line,soft,1.4)
      for(let i=0;i<6;i++) {
        const X=fract(t*(j<0?.35:.25)+i/6+rnd(j))*836-418
        path([flow(X),flow(X+12)],k,2)
      }
    }
    path(section,metal,1,true)
    path(section,pale,1.4)
    break
  }
  case 9: {
    const origin=-245+horizontal*92
    for(let j=0;j<10;j++) {
      const age=fract(j/10+.126*t)
      const sign=j%2?1:-1
      const X=origin+54+age*677
      const Y=sign*(47+age*87*f)+vertical*(1-age)*88
      c.globalAlpha=S(PI*age)**.56
      for(let q=0;q<5;q++) {
        const spiral=[]
        for(let i=0;i<78;i++) {
          const u=i/78
          const a=sign*(u*8-age*7+.16*q)
          const r=(13+65*u**2)*(.6+age)
          spiral.push([X+r*C(a),Y+r*S(a)*.85])
        }
        path(spiral,q===2?k:mid,1.5)
      }
    }
    c.globalAlpha=1
    bead(origin,88*vertical,53)
    break
  }
  case 10: {
    const gap=54+68*f,wavelength=38+11*horizontal+5*vertical
    c.save()
    c.beginPath();c.rect(-434,-231,831,462);c.clip()
    for(let j=0;j<11;j++) {
      const X=-151-(j+1-fract(t*.92))*wavelength
      path([[X,-230],[X,230]],mid,1.7)
    }
    c.globalCompositeOperation='lighter'
    for(let sign of [-1,1]) for(let j=0;j<18;j++) {
      circle(-151,gap*sign,(j+fract(t*.92))*wavelength,mid,1.6,-PI/2,PI/2)
    }
    c.restore()
    for(let [a,b] of [[-230,-gap-10],[-gap+10,gap-10],[gap+10,230]]) box(-158,a,14,b-a,5,metal)
    for(let Y=-228;Y<=228;Y+=4) {
      const phaseDiff=(hypot(545,Y-gap)-hypot(545,Y+gap))*PI/wavelength
      path([[401,Y],[403+42*C(phaseDiff)**2,Y]],k,3)
    }
    break
  }
  case 11: {
    const road=X=>152+(33+19*vertical)*S(X*.024+t*3.8)+14*C(X*.047+t*7.4+horizontal)
    const contour=[]
    for(let X=-426;X<=426;X+=4) contour.push([X,road(X)])
    path(contour,mid,3)
    const A=road(-213),B=road(213)
    const chassis=((A+B)/2-152)*(.68-.58*f)-103
    const pitch=(B-A)*(.85-.64*f)/426
    for(let sign of [-1,1]) {
      const X=213*sign,Y=road(X)-49
      spring([X,chassis+pitch*X],[X,Y],13)
      disc(X,Y,51,dark);circle(X,Y,44,metal,12)
      for(let j=0;j<6;j++) {
        const a=t*3+j*PI/3
        path([[X,Y],[X+34*C(a),Y+34*S(a)]],mid,3)
      }
      pivot(X,Y,13)
    }
    c.translate(0,chassis);c.rotate(Math.atan(pitch))
    box(-330,-46,660,57,17,metal)
    box(-302,-33,538,30,10,dark)
    box(264,-32,42,25,7,pale)
    break
  }
  case 12: {
    const water=(X,j)=>77+vertical*68-13*j+(29+f*46)*S(X*.009+t*1.3+j*.48)+13*C(X*.021-t*1.2+horizontal)
    for(let j=3;j>=0;j--) {
      if(j===0) {
        const X=60*S(t*.51)+horizontal*119
        c.save()
        c.translate(X,water(X,0))
        c.rotate(Math.atan((water(X+1,0)-water(X-1,0))/2)*.62)
        box(-16,-183,32,151,8,metal)
        for(let stripe=0;stripe<3;stripe++) box(-16,-151+stripe*42,32,21,2,dark)
        bead(0,-181,23)
        box(-69,-39,138,86,36,k)
        box(-62,-21,124,15,6,pale)
        c.restore()
      }
      const wave=[]
      for(let X=-440;X<=440;X+=5) wave.push([X,water(X,j)])
      path([...wave,[440,248],[-440,248]],gradient(0,0,0,248,[k+'64',dark]),1,true)
      path(wave,j===0?pale:mid,2)
    }
    break
  }
  case 13: {
    // Project each cage and split at the equator for rear/front occlusion.
    const yaw=phase*.58, pitch=.25+.88*f+.31*vertical
    const rings=[]
    for(let j=0;j<3;j++) {
      const radius=220-34*j
      const tilt=pitch+j*PI/2
      const bearing=yaw*(j+1)
      for(let half=0;half<2;half++) {
        const arc=[]
        for(let i=0;i<=88;i++) {
          const a=PI*(i/88+half),u=radius*C(a),v=radius*S(a)*C(tilt)
          arc.push([u*C(bearing)-v*S(bearing),u*S(bearing)+v*C(bearing)])
        }
        rings.push({arc,front:(half===0)===(S(tilt)>0)})
      }
    }
    for(const front of [false,true]) {
      if(front) bead(0,0,102)
      for(const ring of rings) if(ring.front===front) {
        path(ring.arc,front?metal:mid,13)
        path(ring.arc,front?pale:k,1.5)
        pivot(...ring.arc[0],9)
      }
    }
    break
  }
  case 14: {
    const speed=.39+1.3*f
    const angle=horizontal*PI*.5+.24*vertical
    for(let radius of [56,109,161,216]) circle(0,0,radius,soft,1.3)
    for(let j=0;j<24;j++) {
      const a=T*j/24+t*speed
      path([[0,0],[216*C(a),216*S(a)]],soft,1)
      disc(216*C(a),216*S(a),j%3===0?4:1.6,k)
    }
    for(let j=0;j<3;j++) {
      const trajectory=[]
      const age=fract(t*.35+j/3)
      for(let i=0;i<=60;i++) {
        const u=age*i/60, a=angle+T*j/3+speed*u*2.85
        trajectory.push([211*u*C(a),211*u*S(a)])
      }
      path(trajectory,k,2.4)
      bead(...trajectory[60],12)
    }
    pivot(0,0,18)
    break
  }
  case 15: {
    const s=fract(t/6), flow=clamp(s/.86)
    c.rotate(PI*(floor(t/6)+ease(clamp((s-.86)/.14)))+.08*vertical)
    for(let sign of [-1,1]) {
      const body=[[-135,208*sign],[-135,148*sign],[-9,8*sign],[9,8*sign],[135,148*sign],[135,208*sign]]
      path(body,k+'12',1,true)
      path(body,k,3)
      box(-161,sign*220-11,322,22,8,metal)
    }
    const top=156*sqrt(1-flow), bottom=158*flow
    path([[-top*.78,-top-16],[top*.78,-top-16],[0,-8]],mid,1,true)
    const half=120-84*flow
    path([[-127,205],[-half,205-bottom],[half,205-bottom],[127,205]],mid,1,true)
    if(flow<1) for(let i=0;i<40+55*f;i++) {
      const u=fract(t*1.6+rnd(i))
      const X=(rnd(i+27)-.5)*(5+12*f)+horizontal*20*u
      disc(X,8+(188-bottom)*u*u,1.66,k)
    }
    break
  }
  case 16: {
    const theta=(.17+.56*f)*(.55+.43*S(phase*1.64))
    const edge=68
    const spacing=edge*(C(theta)+S(theta))
    const square=[[-31,-31],[31,-31],[31,31],[-31,31],[-31,-31]]
    for(let j=-2;j<=2;j++) for(let i=-4;i<=4;i++) {
      const odd=(i+j)%2!==0
      c.save()
      c.translate(i*spacing,j*spacing);c.rotate(odd?theta:-theta)
      path(square,odd?soft:mid,1,true)
      path(square,odd?k:pale,1.5)
      for(let a of [-1,1]) for(let b of [-1,1])disc(34*a,34*b,2.8,pale)
      c.restore()
    }
    break
  }
  case 17: {
    const span=138+62*f
    for(let sign of [-1,1]) box(-418,sign*213-5,836,10,4,sign===1?k:pale)
    for(let j=-1.5;j<=1.5;j++) {
      const centre=j*span
      const sign=(j+.5)%2===0?1:-1
      for(let i=0;i<41;i++) {
        const trail=[]
        const reach=.18+.81*rnd(i+96)
        const angle=sign*(phase*(1.6-reach*.63)+T*rnd(i))
        for(let s=0;s<=18;s++) {
          const a=angle-s*sign*.029
          const Y=193*reach*S(a)
          trail.push([centre+span*.47*reach*C(a)+horizontal*Y*.14,Y])
        }
        path(trail,soft,1.6)
        disc(...trail[0],2.3,trail[0][1]>0?k:pale)
      }
    }
    break
  }
  case 18: {
    const point=(i,j)=>{
      const a=PI*i/42,b=PI*j/42
      const amp=73+f*57
      const y=amp*(S(3*a)*S(2*b)*C(t*3+horizontal)+S(a)*S(4*b)*S(t*2+vertical)*.61)
      return [(i-j)*9,(i+j-42)*4.22-y]
    }
    for(let j=0;j<=42;j++) {
      const row=[],column=[]
      for(let i=0;i<=42;i++) {
        row.push(point(i,j));column.push(point(j,i))
      }
      path(row,mid,1.2)
      path(column,soft,1)
    }
    for(let i=0;i<=42;i+=7) for(let j=0;j<=42;j+=7) disc(...point(i,j),2.4,pale)
    break
  }
  case 19: {
    const tilt=.94-.37*vertical+.08*S(t*.78)
    const speed=453+151*f,gravity=623
    const vx=speed*C(tilt),vy=speed*S(tilt)
    const total=2*vy/gravity
    const restitution=.34+.15*horizontal
    const duration=total*(1+restitution+restitution**2)
    const scale=min(1,790/(vx*duration))
    baseLine(-431,169,862)
    let origin=-385,arrival=0
    const timeOfThrow=fract(t*.34)*duration
    for(let j=0;j<3;j++) {
      const arc=[]
      const flight=total*restitution**j
      const point=u=>[origin+vx*scale*u,153-.5*gravity*u*(flight-u)]
      for(let i=0;i<=42;i++) arc.push(point(i*flight/42))
      path(arc,mid,2)
      if(timeOfThrow>=arrival&&timeOfThrow<arrival+flight) bead(...point(timeOfThrow-arrival),16)
      origin+=vx*scale*flight;arrival+=flight
      disc(origin,168,5,pale)
    }
    path([[-385,153],[-385+65*C(tilt),153-65*S(tilt)]],metal,23)
    pivot(-385,153,22)
    break
  }
}
