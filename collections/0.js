   // Swept cross sections use a tangent frame so a round rail stays round on bends.
   const sweep=(curve,radius,group=0,steps=100,sides=12)=>{
    surface(steps,sides,(u,v)=>{
     const point=curve(u),tangent=unit(sub(curve(u+.0001),curve(u-.0001)))
     const radial=unit(cross(tangent,[0,0,1])),normal=cross(tangent,radial)
     const r=typeof radius==='function'?radius(u):radius
     return point.map((x,i)=>x+r*(C(v*T)*radial[i]+S(v*T)*normal[i]))
    },group)
   }
   const polar=(r,a,y)=>[r*C(a),y,r*S(a)]
   const spin=(profile,steps=104,sides=48)=>surface(steps,sides,(u,v)=>{
    const [r,y]=profile(v,T*u)
    return rot(polar(r,T*u,y),.42,-.33,.08)
   })
   const bead=(centre,r,group=0)=>surface(36,22,(u,v)=>{
    const q=polar(r*S(PI*v),T*u,r*C(PI*v))
    return q.map((x,i)=>x+centre[i])
   },group)
   const ring=(r,width,tilt,group=0)=>sweep(u=>rot([r*C(T*u),r*S(T*u),0],...tilt),width,group)
   const signed=(x,p)=>Math.sign(x)*pow(abs(x),p)
   const triangle=x=>abs(2*(x-Math.floor(x)) - 1)
   switch(o.id){
    case 240:
     for(let j=0;j<3;j++)sweep(u=>{
      const a=u*T,b=7*a+j*T/3,r=.68+(.11+.09*f)*C(b)
      return [r*C(a),r*S(a),.15*S(b)+.11*S(3*a)]
     },.072,0,208)
     break
    case 241:
     spin((v,a)=>{
      const r=.16+.4*pow(S(PI*v),2)*(.8+.2*C(5*v-1))-.1*f*S(PI*v)**2+.12*C(13*v)+.09*v
      return [r*(1+.043*C(22*a)),1.64*v-.82]
     },160,72)
     spin(v=>[.35+.038*C(v*T),.82+.038*S(v*T)])
     break
    case 242:
     surface(212,42,(u,v)=>{
      const a=2.4*T*u,r=.58*Math.exp(2.7*(u-1)),b=T*v,flare=r*(.45+.4*f)*(1+.032*C(64*a))
      return [(r+flare*C(b))*C(a)-.05,(r+flare*C(b))*S(a)-.14,flare*S(b)-.28*u]
     })
     break
    case 243:
     bead([0,0,0],.21)
     for(let j=0;j<12;j++)surface(32,16,(u,v)=>{
      const a=j*T/12+.69*u+v*(.19+.26*u),r=.14+.76*u
      return [r*C(a),r*S(a),(.08+.36*f)*(v-.5)+.16*S(PI*u)]
     },1)
     break
    case 244:
     surface(112,74,(u,v)=>{
      const a=T*u,b=PI*(v-.5),e=.18+.57*f
      return rot([.71*signed(C(b)*C(a),e),.65*signed(S(b),e),.61*signed(C(b)*S(a),e)],.48,.46,.09)
     })
     break
    case 245:
     bead([0,0,0],.29)
     for(let j=1;j<=3;j++){
      const tilt=[j*.42+f*.8,.1,j*1.6],r=.32+.2*j
      ring(r,.023,tilt,j)
      bead(rot([r,0,0],...tilt),.073,j)
     }
     break
    case 246:
     for(let j=0;j<17;j++)surface(32,12,(u,v)=>{
      const a=j*.39+.19+.185*signed(C(T*v),.25),r=.25+.55*u
      return rot(polar(r,a,(j-8)*(.038+.05*f)+.026*signed(S(T*v),.2)),.63,.2,0)
     })
     break
    case 247:
     spin((v,a)=>[.09+.79*v**3+.035*S(8*a+v*9)*v,.62-v*(.9+.55*f)+.08*v*S(4*a)],132,68)
     break
    case 248:
     spin((v,a)=>[(.24+.4*abs(S(PI*v))**.99)*(1+(.09+.18*f)*(triangle(16*a/T+v)-.5)),1.5*v-.75],192,48)
     break
    case 249:
     for(let j=-1;j<=1;j++)sweep(u=>{
      const a=T*u,tilt=j===0?1.03:-.54
      return [.57*j+.39*signed(C(a),.72),.24*S(a)*C(tilt),.24*S(a)*S(tilt)]
     },.038+f*.056)
     break
    case 250:
     surface(124,106,(u,v)=>{
      const a=u*2-1,b=v*2-1
      return rot([.69*a,.69*b,a*b*(.16+.44*f)+.018*C(54*a)],-.73,.13,.67)
     })
     break
    case 251:
     surface(164,58,(u,v)=>{
      const a=T*u,b=T*v,r=.6+(.13+.16*f)*C(b)+.11*S(6*a)
      return [r*C(a),r*S(a),.26*S(b)+.16*C(6*a)]
     })
     break
    case 252:
     for(const j of [-1,1])sweep(u=>rot(polar(.39,T*7*u,j*(.08+.2*f+.61*u)),.45,.05,.55),.032,0,230)
     surface(56,8,(u,v)=>rot(polar(.09,T*u,1.9*v-.95),.45,.05,.55))
     break
    case 253:
     for(let j=0;j<10;j++){
      const face=(u,r,y)=>rot(polar(r,T*j/10,y).map((x,i)=>x*(1-u)+polar(r,T*(j+1)/10,y)[i]*u),.65,0,.14)
      surface(4,3,(u,v)=>face(u,.29+.34*v,.31-.24*v))
      surface(4,3,(u,v)=>face(u,.63*(1-v),.07-v*(.38+.42*f)))
      surface(4,3,(u,v)=>face(u,.29*v,.31))
     }
     ring(.85,.034,[.4,0,.14],1)
     break
    case 254:
     for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(abs(i+j)>2)continue
      const x=.29*i+.145*j,z=.252*j,height=.15+(.32+.3*f)*C(3*x+2*z)
      surface(36,16,(u,v)=>{
       const s=u*6,a=Math.floor(s)*T/6,d=s-Math.floor(s)
       const r=.155*min(1,6*(1-v))
       return rot([x+r*(C(a)*(1-d)+C(a+T/6)*d),-.49+min(1,v*1.2)*(height+.55),z+r*(S(a)*(1-d)+S(a+T/6)*d)],.68,.32,.12)
      })
     }
     break
    case 255:
     for(let j=1;j<=4;j++){
      const arc=u=>rot([1.46*u-.73,.21-(.29+.39*f)*4*u*(1-u),0],.58,j*.72,0)
      sweep(arc,.023,j)
      for(const end of [0,1])bead(arc(end),.102,j)
     }
     break
    case 256:
     for(const side of [-1,1])spin(v=>[.68*(.5+.5*C(T*v)),side*(.5+.045*S(T*v))])
     sweep(u=>rot(polar(.49,T*11*u,.9*u-.45),.42,-.33,.08),.023+.022*f,0,320)
     spin(v=>[.43,1.04*v-.52])
     break
    case 257:
     for(let j=0;j<14;j++)surface(36,26,(u,v)=>{
      const a=T*j/14+v*.92+.2*u,b=j%2?.73:.94
      return rot(polar((.05+b*u)*(1-.56*(v-.5)**2),a,-.42+u*u*(.36+.35*f+.27*(j%2))+.51*(v-.5)**2*u),.87,.29,0)
     })
     bead([0,-.16,-.22],.16)
     break
    case 258:
     for(const sign of [-1,1])sweep(u=>{
      const a=T*u
      return [.85*S(a),.43*S(2*a)+sign*.065,(.15+.31*f)*C(a)]
     },.051,0,174)
     break
    case 259:
     spin(v=>[.44+(.08+.13*f)*triangle(9*v),1.32*v-.66],100,108)
     for(const end of [-1,1])spin(v=>[.54+.064*C(T*v),end*(.66+.064*S(T*v))])
     break
   }
