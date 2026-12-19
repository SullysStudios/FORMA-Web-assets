// Lissome settings — edit the JSON below or copy it into Lissome.
const lissomeSettings = {
  "spec": "forma/1",
  "kind": "template",
  "template": {
    "density": 65,
    "radius": 55,
    "finish": 0,
    "grain": 50,
    "angle": 0,
    "sheen": 50,
    "rig": 0,
    "travel": 50,
    "id": 131,
    "tint": "#78d6b6",
    "material": 0,
    "motion": 0,
    "detail": 60,
    "text": "",
    "scale": 100,
    "speed": 1,
    "interactive": true,
    "physics": 0,
    "blend": 34,
    "damping": 48,
    "reverse": false,
    "font": "Inter",
    "quality": 1,
    "frameCap": 0,
    "urls": [],
    "images": [],
    "track": [],
    "paused": false
  }
};
// End Lissome settings
// Call mount(canvas) in a sized container. Call the returned .destroy() on unmount.
// Poster: a tint gradient shows until the first frame (poster:"css background" to change, poster:false to skip).
// Pause button: mount(canvas,{controls:"#slot"}) places it, controls:false hides it (then call canvas.forma.set({paused}) yourself).
// Style it with --forma-pause-bg, -ink, -border, -radius, -font, -focus, -right, -bottom and -z.
export const preset=lissomeSettings.template;
export function mount(canvas,overrides={}){return mountTemplate(canvas,{...preset,...overrides})}
function usesMesh(id){return id===51||id<5||(id>=29&&id<=44)||(id>=130&&id<=135)}
function samplePath(track,t){
 let n=track.length-1,d=Math.max(.001,track[n][0]),s=((t%d)+d)%d,i=1
 while(i<n&&track[i][0]<s)i++
 let a=track[i-1],b=track[i],p=(s-a[0])/Math.max(.001,b[0]-a[0])
 return [a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*p]
}
function Forma(canvas,config,signal={}) {
 const {sin:S,cos:C,PI,abs,sqrt,pow,max,min}=Math,T=2*PI,clamp=(x,a=0,b=1)=>max(a,min(b,x)),unit=([x,y,z])=>{let d=Math.hypot(x,y,z)||1;return [x/d,y/d,z/d]},
 cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],sub=(a,b)=>a.map((x,i)=>x-b[i]),rot=([x,y,z],a,b,d)=>{
 let j=y*C(a)-z*S(a),k=y*S(a)+z*C(a),i=x*C(b)+k*S(b);return [i*C(d)-j*S(d),i*S(d)+j*C(d),k*C(b)-x*S(b)]}
 const o={...config},V=[],I=[],L=[]
 let bitmap,offset=o.time?o.time/o.speed:0,pts,idx,lines,P,gl,ctx,program,buffer,ibo,tex,frame,enabled=true,drag=false,x0,y0,rx=o.rx||0,ry=o.ry||0,vx=0,vy=0,tx=0,ty=0,px=0,py=0,dirty=true,t=o.time||0,last=0,move=0,observer,inter,cache,depth
 const N=signal.atlasSize||256,col=()=>[1,3,5].map(i=>parseInt(o.tint.slice(i,i+2),16)/255)
 function surface(n,m,fn,group=0){
  if(!gl){
   let q=o.quality<.7?.45:.67
   n=n===480?(q<.5?240:320):max(30,Math.round(n*q))
   m=max(12,Math.round(m*q))
  }
  let start=V.length/8,e=.0001
  for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
   let a=i/n,b=j/m,p=fn(a,b),u=sub(fn(a+e,b),fn(a-e,b)),v=sub(fn(a,b+e),fn(a,b-e)),norm=unit(cross(u,v)),k=start+i*(m+1)+j
   V.push(...p.slice(0,3),...norm,p[3]??1,group)
   if(i&&j){let h=k-m-1;I.push(k,h,h-1,k,h-1,k-1);if(j%max(1,Math.round(m/14))===0)L.push(k,h);if(i%max(1,Math.round(n/48))===0)L.push(k,k-1)}
  }
 }
 let destination
 function tide(a,b,f){
  const h=.22+.074*S(6*a+2*b)*f,r=.69+h*C(b)
  return rot([r*C(a),r*S(a),h*S(b)+.25*f*S(a*3)],.65,-.21,.15)
 }
 function make(){
  V.length=I.length=L.length=0
  let f=o.detail/100
  if(o.model){
   const {positions:p,normals:n,indices:faces}=o.model
   for(let j=0;j<p.length;j+=3)V.push(p[j],p[j+1],p[j+2],n[j],n[j+1],n[j+2],1,0)
   for(let j=0;j<faces.length;j+=3){
    const a=faces[j],b=faces[j+1],c=faces[j+2]
    I.push(a,b,c);L.push(a,b,b,c,c,a)
   }
  }else if(o.shape){
   // Shape source: a plain solid in place of the template's own geometry. The template keeps its material,
   // finish, camera rig, lighting and motion; only the surface changes. Same IDs, same saved settings.
   const r=.62,plane=fn=>surface(2,2,(u,v)=>fn(2*u-1,2*v-1)),pole=v=>.002+.996*v
   switch(o.shape){
    case 'sphere':surface(48,24,(u,v)=>[r*S(pole(v)*PI)*C(u*T),r*C(pole(v)*PI),r*S(pole(v)*PI)*S(u*T)]);break
    case 'cube':{const h=.5;for(const [a,b,c] of [[0,1,2],[2,0,1],[1,2,0]])for(const k of [-h,h]){plane((x,y)=>{const q=[0,0,0];q[a]=k;q[b]=x*h;q[c]=y*h*(k<0?-1:1);return [q[0],q[1],q[2]]})}}break
    case 'torus':surface(64,28,(u,v)=>{const a=u*T,b=v*T,q=.5+.2*C(b);return [q*C(a),q*S(a),.2*S(b)]});break
    case 'cylinder':
     surface(48,2,(u,v)=>[.46*C((1-u)*T),(v-.5)*1.1,.46*S((1-u)*T)])
     for(const y of [-.55,.55])surface(48,2,(u,v)=>[pole(v)*.46*C(u*T),y,pole(v)*.46*S(u*T)*(y<0?-1:1)])
     break
    case 'cone':
     surface(48,12,(u,v)=>[.56*(1-pole(v))*C((1-u)*T),(v-.5)*1.1,.56*(1-pole(v))*S((1-u)*T)])
     surface(48,2,(u,v)=>[pole(v)*.56*C(u*T),-.55,-pole(v)*.56*S(u*T)])
     break
   }
  }else if(o.id>=29&&o.id<=38){
   // Each surface returns a position and optional light attenuation.
   const mesh=(fn,n=196,m=64)=>surface(n,m,(u,v)=>fn(T*u,T*v,u,v))
   switch(o.id){
    case 29:mesh((a,b)=>{
     const h=(.21+.21*f)*C(b),w=.038*S(b),r=.63+h*C(a/2)-w*S(a/2)
     return rot([r*C(a),r*S(a),h*S(a/2)+w*C(a/2)],.72,-.38,.35)
    });break
    case 30:mesh((a,b,u)=>{
     const r=.052+.48*u*u,q=a*(1.6+f),d=.57*r*(1+.05*C(36*q))
     return [(r+d*C(b))*C(q),(r+d*C(b))*S(q),d*S(b)+.65*u-.33,.65+.35*u]
    },344,45);break
    case 31:mesh((a,b,u,v)=>{
     let p=b/2,r=.68+.31*f*S(7*a)*S(p)**3+.066*C(8*p)
     return [r*C(a)*S(p),r*S(a)*S(p),.73*r*C(p)]
    });break
    case 32:for(let j of [0,1])mesh((a,b,u)=>{
     const p=a*(1.1+1.6*f)+PI*j,r=.35+.085*C(b)
     return [r*C(p),1.75*u-.875+.085*S(b),r*S(p)]
    },160,32);break
    case 33:mesh((a,b,u,v)=>{
     const r=.44+.13*C(5*v)+(.04+.14*f)*C(11*b)
     return rot([r*C(a),1.54*v-.77,r*S(a)],.31,0,-.47)
    },86,218);break
    case 34:for(let j=0;j<6;j++)mesh((a,b)=>{
     let r=.36+.054*C(b)
     return rot([.23+.35*f+r*C(a),.47*S(a),.054*S(b)+.21*S(a*2)],0,.46,j*T/6)
    },104,22);break
    case 35:mesh((a,b,u,v)=>{
     const r=.13+.88*v
     return rot([r*C(a),r*S(a),(.04+.16*f)*S(5*b-3*a)*v+.12*C(3*a)],.46,.11,-.31)
    },156,100);break
    case 36:for(let j=0;j<5;j++)surface(112,24,(u,v)=>{
     const r=.86+.046*C(T*v)
     return rot([r*C(T*u),r*S(T*u),.046*S(T*v)],.25+j*f,0,j*PI/5)
    },j+1);break
    case 37:mesh((a,b,u,v)=>{
     const r=S(b/2)*(.48+.18*C(2*b)+.11*f*S(12*a+4*b))
     return [r*C(a),.94*C(b/2),r*S(a)]
    });break
    case 38:mesh((a,b,u,v)=>rot([1.75*(u-.5),1.32*(v-.5),.33*C(a*.81+b*.38)+f*.17*S(4*a+b*2)+.05*S(9*b+a)],-.6,.32,-.22),110,92);break
   }
  }else if(o.id>=39&&o.id<=44){
   let seed=4327,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   let x=.1,y=.3,z=2
   const count=Math.round((gl?7600:3600)*(o.id===42?1.45:1)*(o.density??65)/65)
   for(let i=0;i<count;i++){
    let a=rand()*T,r=rand(),q=rand(),X,Y,Z
    switch(o.id){
     case 39:{
      a=(i%4)*PI/2+(3+7*f)*r+.32*S(a)
      X=r*C(a);Y=r*S(a);Z=(q-.5)*(.23-.15*r);break
     }
     case 40:{
      let h=2*r-1,d=sqrt(1-h*h)
      X=.82*d*C(a);Y=.82*h;Z=.82*d*S(a);break
     }
     case 41:X=r*C(a);Y=.36-(.43+.73*f)*Math.exp(-10*r*r);Z=r*S(a);break
     case 42:X=1.95*(q-.5);Y=1.58*(r-.5);Z=.75*C(a);break
     case 43:{
      for(let n=0;n<(i?2:500);n++)[x,y,z]=[x+.06*(y-x),y+.006*(x*(28-z)-y),z+.006*(x*y-8*z/3)]
      X=x*(.035+.024*f);Y=(z-25)*.04;Z=y*.023;break
     }
     case 44:X=(i%100)/49.5-1;Y=0;Z=(Math.floor(i/100)/max(1,Math.ceil(count/100)-1)-.5)*1.45;break
    }
    V.push(X,Y,Z,a,q,r,.35+.8*rand(),0)
   }
  }else if(o.id===51){
   surface(300,84,(u,v)=>tide(u*T,v*T,f))
  }else if(o.id===0){
   function centre(a){return [S(a)+2*S(2*a),C(a)-2*C(2*a),-(.9+.35*f)*S(3*a)]}
   surface(300,84,(u,v)=>{
    let a=u*T,b=v*T,p=centre(a),d=unit(sub(centre(a+.001),centre(a-.001))),i=unit(cross(d,[0,0,1])),j=cross(i,d)
    let r=(.681+.13*f+.086*S(a*3+.7)+.05*C(a*2))*(1+f*(.14*S(3*b+5*a)+.065*C(4*b-3*a)+.06*S(b+8*a)))
    let l=p.map((q,k)=>q+r*(i[k]*C(b)+j[k]*S(b)))
    return [...rot(l.map(x=>x*.278),.16,-.14,-.27),.64+.36*clamp((Math.hypot(...l)-.5)/1.9)]
   })
  }else if(o.id===1){
   for(let i=-3;i<=3;i++)surface(112,26,(u,v)=>{
    let a=T*u,b=T*v,r=.636+.078*C(b),x=r*C(a),z=r*S(a)
    return [x,.078*S(b)+i*(.136+.105*f),z,.83+.17*C(b),0]
   },i)
  }else if(o.id===2){
   let cols=gl?184:125,rows=gl?83:56
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)V.push((i/(cols-1)-.5)*3.48,0,(j/(rows-1)-.5)*1.68,0,0,1,1,0)
  }else if(o.id===3){
   surface(480,48,(u,v)=>{
    let a=u*T,b=v*T,k=a*1.5+.18*S(5*a),h=.37*C(b),w=.048*S(b),r=.628+h*C(k)-w*S(k)+(.022+.067*f)*S(40*a),z=h*S(k)+w*C(k)+.19*S(3*a)
    return [...rot([r*C(a),r*S(a),z],-.55,.22,.35),.68+.32*(S(40*a)*.5+.5)]
   })
  }else if(o.id>=130&&o.id<=135){
   // Studio objects. lathe() spins a profile [radius, height, light] around the vertical axis;
   // poly() walks a piecewise-linear profile by arc length; se() is a signed power for superellipsoids.
   const tilt=[.32,-.55,.1],se=(c,e)=>Math.sign(c)*pow(abs(c),e)
   const lathe=(n,m,prof,g=0,tf=p=>p)=>surface(n,m,(u,v)=>{const [r,y,l=1]=prof(v,u),a=u*T;return [...rot(tf([r*C(a),y,r*S(a)]),...tilt),l]},g)
   const poly=(pts,v)=>{let len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
    let d=v*len.at(-1),i=1;while(i<pts.length-1&&len[i]<d)i++;const q=(d-len[i-1])/max(1e-6,len[i]-len[i-1]);return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*q,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*q]}
   const hoop=(radius,y,tube,brightness)=>surface(112,12,(u,v)=>{
    const a=u*T,b=v*T,r=radius+tube*C(b)
    return [...rot([r*C(a),y+tube*S(b),r*S(a)],...tilt),brightness]
   })
   if(o.id===130){
    const h=.1+.12*f,b=-.62,steps=[[0,b],[.98,b],[.98,b+h],[.76,b+h],[.76,b+2*h],[.56,b+2*h],[.56,b+3*h],[0,b+3*h]],top=b+3*h,sr=.27
    lathe(192,96,v=>{const [r,y]=poly(steps,v);return [r,y,.72+.28*clamp((y-b)/(3*h))]})
    for(let j=0;j<3;j++)hoop([.98,.76,.56][j],b+(j+1)*h-.014,.009,1.22)
    surface(96,48,(u,v)=>{const a=u*T,c=v*PI;return [...rot([sr*S(c)*C(a),top+sr-sr*C(c),sr*S(c)*S(a)],...tilt),1]},1)
   }else if(o.id===131){
    hoop(.128,.69,.016,1.18);hoop(.38,-.73,.009,.62)
    lathe(160,120,v=>{
     const y=-.82+v*1.78,sh=1+2.2*f
     let r=y<-.76?.38*sqrt(max(0,(y+.82)/.06)):y<.18?.38:y<.46?.12+.26*pow(1-clamp((y-.18)/.28),1/sh):y<.72?.12:y<.92?.145:.145*sqrt(max(0,(.96-y)/.04))
     return [r,y,y>.72?.55:.78+.22*S(clamp((y+.8)/1.5)*PI)]
    })
   }else if(o.id===132){
    const side=[.52,-.64,-.18]
    for(let j=0;j<6;j++)surface(36,10,(u,v)=>{
     const x=-.36+.104*j+.045*S(PI*u),z=.215*(2*u-1),y=-.33+(.22+.5*(.62-x)/1.45)*pow(1-pow(abs(z/.27),1/.6),.275)
     return [...rot([x+.016*C(T*v),y+.02+.016*S(T*v),z],...side),1.3]
    })
    surface(160,64,(u,v)=>{const a=(u-.5)*T,c=(v-.5)*PI,x=.98*se(C(c),.5)*se(C(a),.32),z=.36*se(C(c),.5)*se(S(a),.32)
     let y=-.4+.08*se(S(c),.5)+.05*max(0,-x-.2);if(S(c)<-.3)y-=(.015+.045*f)*(.5+.5*S(34*x));return [...rot([x,y,z],...side),.9]},0)
    surface(160,64,(u,v)=>{const a=(u-.5)*T,c=v*PI/2,x=.8*se(C(c),.45)*se(C(a),.42)-.04,z=.27*se(C(c),.6)*se(S(a),.45)
     const H=.22+.5*clamp((.62-x)/1.45),y=-.33+H*se(S(c),.55);return [...rot([x,y,z],...side),.82+.18*clamp((x+.8)/1.6)]},1)
    surface(64,16,(u,v)=>{const a=u*T,r=.11+.012*S(v*T);return [...rot([-.62+r*C(a)*.9,.33+.03*S(v*T),r*S(a)*1.35],...side),.5]},2)
   }else if(o.id===133){
    const e=.1+.32*f,ph=[.35,-.6,.08]
    surface(120,40,(u,v)=>{const a=(u-.5)*T,c=(v-.5)*PI;return [...rot([.44*se(C(c),e)*se(C(a),e),.9*se(C(c),e)*se(S(a),e),.058*se(S(c),e)],...ph),1]},0)
    surface(80,36,(u,v)=>{
     const a=T*u,r=v
     return [...rot([.391*r*se(C(a),e),.817*r*se(S(a),e),.061],...ph),.21+.34*pow(v,12)]
    },1)
    surface(40,12,(u,v)=>[...rot([.09*se(C(u*T),.34)*v,.71+.021*se(S(u*T),.34)*v,.063],...ph),.07],1)
    surface(40,20,(u,v)=>{const a=(u-.5)*T,c=(v-.5)*PI;return [...rot([.12+.09*se(C(c),.4)*se(C(a),.4),.62+.09*se(C(c),.4)*se(S(a),.4),-.07+.02*se(S(c),.4)],...ph),.6]},2)
   }else if(o.id===134){
    const tri=x=>abs(x-Math.floor(x)-.5)*4-1
    surface(360,28,(u,v)=>{const a=u*T,w=(v-.5)*.42,th=a*1.5,n=[C(a),0,S(a)],dir=[n[0]*C(th),S(th),n[2]*C(th)],dir2=[-n[0]*S(th),C(th),-n[2]*S(th)]
     const pleat=tri(u*16)*(.84+.16*C(3*a))*(.02+.13*f)*(1-.6*abs(2*v-1)),c=[.7*C(a),.16*S(2*a),.7*S(a)]
     return [...rot(c.map((q,i)=>q+dir[i]*w+dir2[i]*pleat),.5,-.3,.2),.75+.25*(tri(u*16)*(.84+.16*C(3*a))*.5+.5)]})
   }else{
    const k=6+Math.round(f*6),prof=[[0,-.95],[.42,-.18],[.36,.42],[0,.95]]
    const crystal=(sc,off,tw,g)=>surface(k*12,36,(u,v)=>{const a=u*T,[r,y]=poly(prof,v),seg=T/k,rr=r*C(PI/k)/C(((a%seg)+seg)%seg-seg/2)
     return [...rot(rot([rr*C(a)*sc,y*sc,rr*S(a)*sc],...tw).map((q,i)=>q+off[i]),...tilt),.72+.2*(y>.4?1:0)+.19*(1+C(Math.floor(u*k)*T*3/k))]},g)
    crystal(1,[0,.05,0],[0,0,.08],0);crystal(.48,[.55,-.4,.1],[.2,.4,-.5],1);crystal(.38,[-.5,-.48,-.05],[-.1,-.6,.45],2)
   }
  }else{
   for(let i=0;i<6;i++)surface(128,24,(u,v)=>{
    let a=u*T,b=v*T,r=.95-i*.135+.053*C(b)
    return [r*C(a),r*S(a),.075*S(b),1]
   },i+1)
   surface(48,24,(u,v)=>[.205*S(v*PI)*S(u*T),.205*S(v*PI)*C(u*T),.205*C(v*PI)])
  }
  destination=null
  if(!o.model&&!o.shape&&(signal.morph||o.morph)&&o.id===0){
   const saved=V.splice(0),a=I.length,b=L.length
   surface(300,84,(u,v)=>tide(u*T,v*T,f))
   destination=new Float32Array(V);V.length=0;I.length=a;L.length=b
   for(let val of saved)V.push(val)
  }
  pts=new Float32Array(V);idx=new Uint16Array(I);lines=new Uint16Array(L);P=new Float32Array(pts.length/8*6)
  if(gl){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,o.material===2?lines:idx,gl.STATIC_DRAW)}
 }
 // Reflection atlas. Softboxes, horizon, edge lights and thin-film colour.
 function light(){
  let base=col(),data=new Uint8ClampedArray(N*N*4),satin=o.material===1
  const angle=(o.angle||0)*PI/180,ca=C(angle),sa=S(angle),freq=(o.grain??50)/65+.23
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   let x=2*i/(N-1)-1,y=2*j/(N-1)-1,r=min(.99999,x*x+y*y),z=sqrt(1-r),u=2*x*z,v=2*y*z,w=2*z*z-1
   let q=v+.27*u+.23*S(3*u+1.6*w)+.14*w,band=(x,a,b)=>Math.exp(-pow(abs((x-a)/b),2))
   let a=clamp(.47+.48*y-.24*x),edge=pow(1-z,2.2),k,h,b,shift
   if(satin){
    k=.18+1.07*pow(a,1.38)+.17*edge;h=.49*pow(max(0,.855*z+.36*y-.38*x),16)+.24*edge;b=.08*band(u,.55,.2);shift=.15
   }else{
    k=.048+.14*a+.7*band(q,.57,.35)+.33*band(q,-.57,.19)+.13*band(q,.015,.05)+.64*edge
    h=.92*band(q,.64,.165)*(.65+.35*C(4*u))+.78*band(q,-.53,.05)*(.55+.45*S(5*u))+.88*band(u+.25*v,-.86,.085)*(.5+.5*w)+.77*band(u-.13*v,.81,.035)+.38*band(q,.19,.031)+.55*band(z,.12,.075)+.37*band(q,-.87,.12)
    b=.48*band(q,-.36,.14)+.46*band(u,.65,.18)+.26*band(q,.34,.11)
    shift=S(4*q+3*u+1.8*w)*.43+.32*x
   }
   // Normal-space finishes. The picker and both render paths sample the same atlas.
   let finish=o.finish||0, spectral=0
   if(finish){
    let U=x*ca-y*sa,V=y*ca+x*sa,X=U*freq,Y=V*freq,
     R=sqrt(X*X+Y*Y),A=Math.atan2(V,U),D=clamp(.48+.47*V-.35*U),
     F=1-z,H=pow(max(0,z*.86+V*.44-U*.25),28),
     noise=S(59*X+S(21*Y))*C(71*Y+S(42*X)),
     flow=S(5*X+3*S(3*Y)+C(5*X-4*Y)),line=t=>pow(.5+.5*C(t),9),
     grid=line(34*X)+line(34*Y)
    k=.12+.88*D;h=.5*H;b=shift=0
    switch(finish){
     case 1:k+=.1*S(Y*181)+.27*C(U*6);h+=.26*D;break
     case 2:k=.52+.32*C(A*3)+.13*S(R*160);h+=.3*line(4*A);break
     case 3:k=.18+.7*D+.23*noise;h=pow(max(0,S(X*26)*C(Y*31)+.3*D),6);break
     case 4:k=.18+.6*line(12*V+U);h=.86*line(12*V+U+1.3)+.31*F;break
     case 5:k=.34+.6*D;spectral=.26+.6*F;shift=7*U+V;break
     case 6:h=.45*D+.23*H;k*=1-.92*line(9*X+6*Y+3*flow);break
     case 7:k*=.72+.34*C(45*R+3*flow);h+=.34*line(24*R+flow);break
     case 8:k=.06+.2*F;h=H+.46*line(10*V+2*flow)*D;break
     case 9:k*=.78+.13*S(63*Y+4*S(5*X))+.14*noise;h=.16*D;break
     case 10:k=.18+.14*Math.floor(6*D+S(8*A));h=.52*line(8*A+3*R)+.2*F;break
     case 11:k=.09+.55*F;h+=.44*F;spectral=.48;shift=17*z+4*U;break
     case 12:k=.16+.34*D;spectral=.65;shift=2*Math.floor((U+V)*5);break
     case 13:h=.45*D+.28*H;spectral=.31;shift=4*flow+noise;break
     case 14:{
      const rays=line(5*A)
      k=.1+.28*D;spectral=.85*rays;shift=36*R
      if(o.id===35){spectral=0;shift=0;k=.23+.54*D+.42*rays;h=.44*line(9*R+2*flow)*rays+.14*D;b=0}
      break
     }
     case 15:h=.27*D+.7*line(11*X+6*flow);k=.25+.52*z;break
     case 16:k=.12+.48*D+.9*pow(F,.6);h=.18*F;break
     case 17:k*=.78+.22*S(103*(X+Y));h=.15*D+.14*noise;break
     case 18:k*=.68+.32*S(55*X);h*=line(55*X);break
     case 19:k+=.13*S(90*X)*C(90*Y);h=.49*line(6*V+flow);break
     case 20:k*=min(1,grid+.14);h*=grid;break
     case 21:k=S(75*X)+S(75*Y)>2-4*D?1:.035;h=0;break
     case 22:k=S(80*Y+5*flow)>1-2*D?1:.07;h=0;break
     case 23:k=Math.floor(4*D)/3;h=H>.65?.7:0;break
     case 24:k=(line(57*(X+Y))+(D<.52?line(57*(X-Y)):0)>D?.1:1);h=0;break
     case 25:k=Math.round(3*D+noise)/3;h=.12*D;break
     case 26:k*=.6+.4*S(118*Y);h=.42*line(8*V);break
     case 27:k=.1+.68*line(28*X+Math.round(Y*10)*1.4);h=.54*grid*line(9*Y);break
     case 28:k=.12+.17*Math.floor(6*D+S(Math.floor(X*15))*C(Math.floor(Y*15)));h=0;break
     case 29:k=.09+line(14*Y+3*S(7*X));h=.36*line(14*Y+3*S(7*X));break
     case 30:k=.06+1.5*D*line(40*X)*line(40*Y);h=0;break
     case 31:k*=.72+.3*S(56*R+2*flow);h=.1*D;break
     case 32:k+=.28*S(28*R);h+=.47*line(28*R+2);break
     case 33:k*=.71+.29*S(26*Y+4*C(4*X));h=.18*D;break
     case 34:k*=.6+.46*C(7*flow+S(12*Y));h=.15*noise;break
     case 35:k=.13+.8*line(9*X+5*flow+noise);h=.9*pow(max(0,k),5);break
     case 36:k=.1+1.65*F;h=.6*F*F;break
     case 37:k=.05+1.4*line(6*z)*D;h=.64*F*D;break
     case 38:k=.09+.91*grid;h=.5*grid*grid;break
     case 39:k=.15+.55*D;h=.8*band(U,-.38,.16)*band(V,.22,.55)+.35*band(U,.6,.09);break
     case 40:k=.13+.42*D;spectral=.76;shift=6*flow+8*R;break
    }
    // A broad key light keeps highlight adjustment useful on flat print finishes.
    const gloss=(o.sheen??50)/50
    h=h*gloss+.22*H*(gloss-1)
    k*=1+.18*(freq-1)*C(8*R)
   }
   let id=(j*N+i)*4
   for(let c=0;c<3;c++){
    let color=base[c],other=base[(c+(shift>0?1:2))%3],irid=abs(shift)*(other-color)
    let out=k*(color+.18*irid)+h*(.81+.19*color)+b*(color+.93*irid)
    if(o.material===2)out=.22+color*(.5+.45*a)
    if(!finish&&o.material===0&&base[2]>base[0]&&base[2]>base[1])out+=.26*(base[2]-base[1])*2*(c===0?S(7*q+3*u):c===1?C(5*q-3*u)*.8:1)*clamp(k+b)
    if(spectral)out+=spectral*(.5+.5*C(shift+c*T/3))
    // Broad bounce and a narrow strip light along grazing surfaces.
    if(o.material!==2){
     const rim=edge*(.23+.21*clamp(.5+.45*y-.28*x))
     out=out*.94+rim*(.52+.48*color)+(.055+.045*color)*(1-a)
     if(o.model||o.shape)out+=.17*color*band(u-.22*v,.45,.32)
    }
    data[id+c]=255*out
   }
   data[id+3]=255
  }
  cache=data
  if(gl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(cache.buffer))
 }
 if(signal.atlasSize){light();return cache}
 function init(){
  gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false})
  if(gl){
   program=gl.createProgram()
   function shader(type,src){let h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(program,h);gl.deleteShader(h)}
   shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 shade;varying vec3 h;uniform vec2 size;uniform float point;void main(){gl_Position=vec4(2.*p.x/size.x-1.,1.-2.*p.y/size.y,-p.z*.31,1.);gl_PointSize=point*shade.z;h=shade;}')
   shader(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D atlas;uniform bool dots;uniform vec3 tint;varying vec3 h;void main(){if(dots){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4((tint+.55*max(0.,h.z-1.))*h.z,1.-smoothstep(.22,.5,r));}else{gl_FragColor=vec4(texture2D(atlas,h.xy).rgb*h.z,1.);}}')
   gl.linkProgram(program);gl.useProgram(program)
   buffer=gl.createBuffer();ibo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   for(let [name,n] of [['p',0],['shade',12]]){let a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,n)}
   tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   for(let v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE)
  }else ctx=canvas.getContext('2d')
  make();light()
 }
 function draw(){
  let W=canvas.width,H=canvas.height,dots=!o.model&&!o.shape&&(o.id===2||(o.id>=39&&o.id<=44)),f=o.detail/100,s=min(W,H)*.403*o.scale/100*(W/H<1.28?.86:1)*(o.id===1?.93:1),time=t*(o.reverse?-1:1),amp=o.motion===1?1:0
  let a=rx+py+.15*S(time*.72),b=ry+px+.27*S(time*.55)+amp*time*.51,d=.09*C(time*.54)+.13*time*(o.physics===0||o.physics===3?o.blend/68:0),lift=.032*S(time*1.14)
  if(o.motion===2){a=rx+py;b=ry+px;d=0;lift=0;s*=1+.1*S(time*2.2)}

  const travel=(o.travel??50)/100
  if(o.rig===1)s*=1+.45*travel*S(.75*time)
  if(o.rig===2)b+=time*travel
  if(o.rig===3){lift+=.23*travel*S(time);a+=.6*travel*C(time)}
  if(o.rig===4){b+=travel*S(time);a+=.55*travel*S(2*time)}
  if(o.rig===5)d+=travel*time
  let mix=o.blend/100,phase=time*1.85
  if(o.physics===1){lift+=mix*.09*S(phase);d+=.14*mix*C(phase)}
  if(o.physics===2)b+=.44*mix*S(phase)
  if(o.physics===3){a+=mix*.46*C(time);d+=mix*.44*S(time)}
  if(o.physics===4){b+=time*.57*mix;a+=.5*mix*S(time*.83)}
  if(o.physics===5){a+=py*mix*4;b+=px*mix*4;lift-=py*mix*.44}
  if(o.physics===6){s*=1+.13*mix*S(phase*1.8);a+=.31*mix*S(phase)}
  if(o.physics===7){d+=mix*time;s*=1+.21*mix*S(time*1.6)}
  if(o.id===1){a+=.44;d+=.34}
  if(o.id===2){a+=.43;d+=.12;b*=.53}
  if(o.id===39){a+=.82;d-=.38}
  if(o.id===41||o.id===44){a+=.43;d+=.19}
  if(o.motion===3){
   // Normalised scroll drives the lens independently of playback speed.
   const p=clamp(t/(10*o.speed)),q=(o.reverse?-1:1)*p*p*(3-2*p),arc=S(PI*q)
   const reach=.25+.75*travel
   a=rx+py+reach*(.24*C(T*q)-.16*arc)
   b=ry+px+reach*(T*q+.36*S(T*q))
   d=.12*reach*S(T*q);lift=.075*reach*arc
   s*=1+reach*(.19*abs(arc)-.08)
   if(o.rig===1)s*=1+.14*travel*abs(arc)
   if(o.rig===2)b+=T*q*travel
   if(o.rig===3)a+=.48*arc*travel
   if(o.rig===4){b+=travel*S(T*q);a+=.4*travel*S(2*T*q)}
   if(o.rig===5)d+=T*q*travel
  }
  let mat=[]
  for(let g=-3;g<=6;g++){
   let p=[[1,0,0],[0,1,0],[0,0,1]].flatMap(v=>{
    if(o.id===36&&g)v=rot(v,time*.16*g,0,0)
    if(o.id===4&&g)v=rot(v,g*(.28+f*.66)+time*(.13+g*.042)*(o.physics===4?mix:0),g*.45+time*.25*(o.physics===4?mix:0),g*.1)
    return rot(v,a,b,d)
   });mat[g+3]=p
  }
  for(let i=0,j=0;i<pts.length;i+=8,j+=6){
   let x=pts[i],y=pts[i+1],z=pts[i+2],u=pts[i+3],v=pts[i+4],w=pts[i+5],l=pts[i+6],g=pts[i+7],m=mat[g+3]
   if(destination&&o.morph){
    const q=o.morph,r=1-q
    x=r*x+q*destination[i];y=r*y+q*destination[i+1];z=r*z+q*destination[i+2]
    u=r*u+q*destination[i+3];v=r*v+q*destination[i+4];w=r*w+q*destination[i+5]
    const inv=1/(sqrt(u*u+v*v+w*w)||1);u*=inv;v*=inv;w*=inv;l=r*l+q
   }
   if(o.physics===1){let h=o.id===1?g:y*4;x+=.24*mix*S(h*.66+time*1.3);z+=.18*mix*C(h*.9+time);y*=1+.17*mix*S(phase)}
   if(o.physics===2&&!dots){let wave=3*x+time*2+z;y+=.19*mix*S(wave);u-=v*.57*mix*C(wave)}
   if(o.physics===3){let theta=.65*y*mix*S(phase),cs=C(theta),sn=S(theta),q=x;x=x*cs-z*sn;z=q*sn+z*cs;q=u;u=u*cs-w*sn;w=q*sn+w*cs}
   if(o.physics===6){x*=1-.2*mix*S(phase*1.8);y*=1+.2*mix*S(phase*1.8)}
   if(o.id>=39&&o.id<=44&&!o.shape&&!o.model){
    const rate=time*(.36+mix),osc=rate+u
    if(o.id===39){const h=rate*(1.2-w),X=x;x=X*C(h)-y*S(h);y=X*S(h)+y*C(h)}
    if(o.id===40){const r=1+.17*f*S(8*y+rate*2+3*x);x*=r;y*=r;z*=r}
    if(o.id===41){y+=.055*S(rate*3+12*w);const h=rate/(.31+w),X=x;x=X*C(h)-z*S(h);z=X*S(h)+z*C(h)}
    if(o.id===42){x+=.21*f*C(osc);y+=.38*f*S(osc*.86+5*v);z+=.24*S(osc);l*=.86+.43*S(osc*2+7*w)}
    if(o.id===43){const h=.96+.09*S(rate*1.8+8*w);x*=h;y*=h}
    if(o.id===44)y=(.14+.43*f)*S(x*4+rate*2+z*2)*C(z*3-rate)+.07*C(x*13+rate)
    l*= (.79+.21*C(rate*2+v*T))*(o.material===1?.72:o.material===2?.51:1)
   }else if(dots){
    let time=t*(o.reverse?-1:1)*(o.physics===2?mix/.68:.25);y+=(.24+.36*f)*(.58*S(3*x+2*z+time)+.35*S(5*z-3*x+time*1.2)+.29*C(4*x+z*3-time*.5))
    l=clamp(.88+.86*y+.24*C(5*z+3*x+time)+.16*S(x*3+time),.3,1.55)*(o.material===1?.84:o.material===2?.66:1)
   }
   let Z=m[2]*x+m[5]*y+m[8]*z,k=1/(1-Z*.105),X=(m[0]*x+m[3]*y+m[6]*z)*k,Y=(m[1]*x+m[4]*y+m[7]*z)*k
   P[j]=W/2+s*X;P[j+1]=H/2-s*(Y+lift);P[j+2]=Z
   let nx=m[0]*u+m[3]*v+m[6]*w,ny=m[1]*u+m[4]*v+m[7]*w,nz=m[2]*u+m[5]*v+m[8]*w
   P[j+3]=.5+.499*(nx-.045*nz*X);P[j+4]=.5+.499*(ny-.045*nz*Y);P[j+5]=dots?l:l*clamp(.94+.23*Z+.065*Y,.56,1.14)
  }
  let ps=max(1.38,s*(gl?.012:.017))*(o.id>=39&&o.id<=44?.45+(o.radius??55)/75:1)
  if(!gl){raster(W,H,dots,ps);return}
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  let U=n=>gl.getUniformLocation(program,n)
  gl.uniform2f(U('size'),W,H);gl.uniform1f(U('point'),ps);gl.uniform1i(U('dots'),+dots);gl.uniform3fv(U('tint'),col())
  gl.bufferData(gl.ARRAY_BUFFER,P,gl.DYNAMIC_DRAW)
  if(dots){gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,P.length/6)}
  else{gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.drawElements(o.material===2?gl.LINES:gl.TRIANGLES,o.material===2?lines.length:idx.length,gl.UNSIGNED_SHORT,0)}
 }
 // Software rendering for devices without WebGL
 function raster(W,H,dots,ps){
  if(dots||o.material===2){
   ctx.clearRect(0,0,W,H);ctx.fillStyle=ctx.strokeStyle=o.tint
   if(dots){ctx.globalCompositeOperation='lighter';for(let i=0;i<P.length;i+=6){let r=P[i+5]*ps*.46;ctx.globalAlpha=min(1,P[i+5]*.79);ctx.beginPath();ctx.arc(P[i],P[i+1],r,0,T);ctx.fill()}ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
   else{ctx.beginPath();for(let i=0;i<lines.length;i+=2){let a=lines[i]*6,b=lines[i+1]*6;ctx.moveTo(P[a],P[a+1]);ctx.lineTo(P[b],P[b+1])}ctx.stroke()}
   return
  }
  if(!bitmap||bitmap.width!==W||bitmap.height!==H){depth=new Float32Array(W*H);bitmap=ctx.createImageData(W,H)}
  depth.fill(-5)
  let img=bitmap,D=img.data;D.fill(0)
  for(let i=0;i<idx.length;i+=3){
   let a=idx[i]*6,b=idx[i+1]*6,c=idx[i+2]*6,ax=P[a],ay=P[a+1],bx=P[b],by=P[b+1],cx=P[c],cy=P[c+1],det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
   if(abs(det)<1e-7)continue
   let x1=max(0,Math.ceil(min(ax,bx,cx))),x2=min(W-1,max(ax,bx,cx)),y1=max(0,Math.ceil(min(ay,by,cy))),y2=min(H-1,max(ay,by,cy))
   for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
    let u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,w=1-u-v
    if(u<-.00001||v<-.00001||w<-.00001)continue
    let id=x+W*y,Z=u*P[a+2]+v*P[b+2]+w*P[c+2]
    if(Z<=depth[id])continue
    depth[id]=Z
    let j=4*((clamp(u*P[a+3]+v*P[b+3]+w*P[c+3])*(N-1)|0)+N*(clamp(u*P[a+4]+v*P[b+4]+w*P[c+4])*(N-1)|0)),l=u*P[a+5]+v*P[b+5]+w*P[c+5]
    D[id*4]=cache[j]*l;D[id*4+1]=cache[j+1]*l;D[id*4+2]=cache[j+2]*l;D[id*4+3]=255
   }
  }
  ctx.putImageData(img,0,0)
 }
 init()
 if(typeof window==='undefined'){draw();return}
 // Adaptive resolution (Dec 2026): live previews only (never clock, force or frame-capped renders). When the median frame
 // gap over 30 drawn frames is slow, render at 80% of the previous resolution (floor 50%); step back up after a calm spell.
 // If a step down brings no gain (a display capped at 30 fps, for example), restore it and stop adapting.
 let adapt=1,gaps=[],prevDraw=0,calm=0,cool=0,locked=false,before=0,step=.8
 function adaptFrame(now,target){if(signal.clock||signal.force||o.frameCap||locked)return;const gap=now-prevDraw;prevDraw=now;if(gap>250||gap<=0)return;gaps.push(gap);if(gaps.length<30)return
  gaps.sort((a,b)=>a-b);const med=gaps[15];gaps.length=0;if(cool>0)cool--
  if(before){const was=before;before=0;if(step<.9&&med>was*.93){adapt=min(1,adapt/.8);locked=true;resize();return}}
  if(med>target*1.15&&adapt>.5){before=med;const prior=adapt;adapt=max(.5,adapt*.8);step=adapt/prior;calm=0;cool=20;resize()}
  else if(med<target*1.04&&adapt<1&&!cool){if(++calm>=5){adapt=min(1,adapt*1.15);calm=0;resize()}}else calm=0}
 function resize(){let r=signal.clock?{width:canvas.clientWidth,height:canvas.clientHeight}:canvas.getBoundingClientRect(),dpr=(gl?min(2,devicePixelRatio):min(1.25,890/max(r.width,r.height)))*o.quality*(signal.clock?1:adapt);canvas.width=max(1,Math.round(r.width*dpr));canvas.height=max(1,Math.round(r.height*dpr));dirty=true}
 function tick(now){
  if(!signal.clock)frame=requestAnimationFrame(tick)
  if(!enabled||document.hidden)return
  if(!signal.force&&((!gl&&now-last<32)||(o.frameCap&&now-last<1000/o.frameCap-1.3)))return
  let dt=min(.13,(now-last)/1000);last=now
  if(!signal.clock&&!o.paused){if(o.motion===3){let r=signal.preview?null:canvas.parentElement.parentElement.getBoundingClientRect();t=(signal.preview?offset:clamp(-r.top/max(1,r.height-innerHeight))*10)*o.speed}else t+=o.speed*dt;dirty=true}
  if(o.track?.length>1&&!drag){let pos=signal.sample(o.track,o.reverse?-t:t);rx=pos[0];ry=pos[1];vx=vy=0}
  if(!drag&&(abs(vx)+abs(vy)>.0001)){ry+=vx*dt;rx+=vy*dt;vx*=Math.exp(-(1+o.damping*.09)*dt);vy*=Math.exp(-(1+o.damping*.09)*dt);dirty=true}
  if(abs(tx-px)+abs(ty-py)>.0001){px+=(tx-px)*(1-Math.exp(-7*dt));py+=(ty-py)*(1-Math.exp(-7*dt));dirty=true}
  if(dirty){draw();signal.frame?.(rx,ry);adaptFrame(now,gl?16.7:33.4);dirty=false}
 }
 const events=new AbortController(),on=(type,fn)=>canvas.addEventListener(type,fn,{signal:events.signal})
 on('pointerdown',e=>{if(!o.interactive)return;drag=true;canvas.setPointerCapture(e.pointerId);x0=e.clientX;y0=e.clientY;move=e.timeStamp;vx=vy=0})
 on('pointermove',e=>{
  if(!o.interactive)return
  if(drag){
   let dx=(e.clientX-x0)*.009,dy=(e.clientY-y0)*.009,dt=max(.008,(e.timeStamp-move)/1000)
   ry+=dx;rx+=dy;vx=clamp(dx/dt,-4,4);vy=clamp(dy/dt,-4,4);x0=e.clientX;y0=e.clientY;move=e.timeStamp;dirty=true
  }else if(!o.paused&&!o.track?.length&&e.pointerType==='mouse'){let r=canvas.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*.45;ty=((e.clientY-r.top)/r.height-.5)*.4}
 })
 on('pointerleave',()=>{tx=ty=0})
 on('lostpointercapture',e=>{drag=false;if(o.paused||e.timeStamp-move>90)vx=vy=0})
 on('keydown',e=>{if(!o.interactive||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();rx+=.15*((e.key==='ArrowDown')-(e.key==='ArrowUp'));ry+=.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));dirty=true})
 on('webglcontextlost',e=>{e.preventDefault();enabled=false})
 on('webglcontextrestored',()=>{init();enabled=dirty=true})
 function set(p){
  let reset=p.id!=null||p.restart,geo="model" in p||"shape" in p||p.density!=null||p.id!=null||p.detail!=null||p.material!=null
  Object.assign(o,p)
  if(reset){offset=0;t=p.time||0;rx=p.rx||0;ry=p.ry||0;px=py=tx=ty=vx=vy=0}
  if(!o.interactive){tx=ty=vx=vy=0;drag=false}
  if(o.paused){vx=vy=0;tx=px;ty=py}
  if(p.quality)resize();if(geo||p.quality&&!gl)make()
  if(p.tint||'shape' in p||'model' in p||['material','finish','grain','angle','sheen'].some(key=>p[key]!=null))light()
  canvas.style.touchAction=o.interactive&&o.motion!==3?'none':'pan-y';canvas.style.cursor=o.interactive?'grab':'default'
  canvas.tabIndex=o.interactive?0:-1;canvas.style.opacity=o.opacity==null?'':String(o.opacity);dirty=true
 }
 set({});resize();draw()
 observer=new ResizeObserver(resize);if(!signal.clock)observer.observe(canvas)
 inter=new IntersectionObserver(([e])=>{enabled=e.isIntersecting;dirty=true});if(!signal.clock)inter.observe(canvas)
 if(!signal.clock)frame=requestAnimationFrame(tick)
 return {poster(){draw();return new Promise(resolve=>canvas.toBlob(resolve,"image/png"))},set,resize,seek(value,now){t=value*o.speed;dirty=true;tick(now)},scrub(delta){offset=clamp(offset+delta*.008,0,10);dirty=true},state:()=>({...o,rx,ry,time:t,...(o.motion===3?{scroll:clamp(t/(10*o.speed))}:{})}),destroy(){events.abort();cancelAnimationFrame(frame);observer.disconnect();inter.disconnect();if(gl){gl.deleteTexture(tex);gl.deleteBuffer(buffer);gl.deleteBuffer(ibo);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}}}
}
function mountTemplate(canvas,options){
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 // The OS setting or the site switch <html data-motion="reduce"> (the same one Essentials honour) holds the template still.
 const reduced=()=>preference.matches||document.documentElement.dataset.motion==='reduce'
 const o={...options,paused:!!options.paused||reduced()}
 canvas.style.display='block';canvas.style.width='100%';canvas.style.height='100%'
 const host=canvas.parentElement
 const position=host.style.position
 const adjust=getComputedStyle(host).position==='static'
 if(adjust)host.style.position='relative'
 const hostBg=host.style.background,canvasFade=canvas.style.transition,canvasOpacity=canvas.style.opacity
 // poster: undefined paints a gradient from the template tint behind the canvas until the first frame, then fades the canvas in.
 // Pass a CSS background string to use your own, or false to skip it.
 const fade=options.poster!==false&&!reduced()
 if(options.poster!==false){
  if(typeof options.poster==='string')host.style.background=options.poster
  else if(!host.style.background&&getComputedStyle(host).backgroundImage==='none'&&/^#[0-9a-f]{6}$/i.test(o.tint||''))host.style.background='radial-gradient(ellipse at center,'+o.tint+'32,transparent 74%),#131317'
 }
 // posterTint (or data-poster-tint) names the still's colour; a different tint skips the still. posterImage and optional posterSet "a.webp 600w, b.webp 1440w" (or data-poster and data-poster-set on the canvas): a real still of the template shown under the canvas until it fades in.
 // If the file is missing it removes itself and the gradient stays.
 const posterSrc=options.posterImage||canvas.dataset.poster,posterSet=options.posterSet||canvas.dataset.posterSet
 // posterTint is the colour the still was rendered in. If the page asks for a different tint, skip the still and keep the tinted gradient.
 const posterTint=options.posterTint||canvas.dataset.posterTint,retinted=!!(posterTint&&o.tint&&String(o.tint).toLowerCase()!==String(posterTint).toLowerCase())
 let still=null
 if(posterSrc&&options.poster!==false&&!retinted){
  still=document.createElement('img')
  still.alt='';still.setAttribute('aria-hidden','true');still.decoding='async';still.src=posterSrc
  if(posterSet){still.srcset=posterSet;still.sizes='100vw'}
  still.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:0'
  still.onerror=()=>still.remove()
  host.insertBefore(still,canvas)
  // Sit one layer below the canvas whatever stacking the page gave it (a negative z-index is common in heroes).
  const cs=getComputedStyle(canvas),z=parseInt(cs.zIndex,10)
  if(cs.position==='static'){canvas.style.position='relative';canvas.style.zIndex='1';still.style.zIndex='0'}
  else if(!isNaN(z))still.style.zIndex=String(z-1)
 }
 const effect=(usesMesh(o.id)?Forma:Studio)(canvas,o,{sample:samplePath})
 let showTimer
 if(fade){
  canvas.style.transition='opacity .5s ease'
  canvas.style.opacity='0'
  // Remove the still after the fade so it cannot show through a translucent effect.
  const show=()=>{
   if(!showTimer)return
   clearTimeout(showTimer);showTimer=null
   canvas.style.opacity=effect.state().opacity??1
   if(still)setTimeout(()=>still.remove(),600)
  }
  showTimer=setTimeout(show,600)
  requestAnimationFrame(()=>requestAnimationFrame(show))
 }else if(still)requestAnimationFrame(()=>requestAnimationFrame(()=>still.remove()))
 // controls: undefined keeps the built-in pause button in the corner. Pass a selector or element to place it yourself,
 // or false to supply your own and call canvas.forma.set({paused}). Style it with --forma-pause-* custom properties.
 const slot=options.controls===false?null:typeof options.controls==='string'?document.querySelector(options.controls):options.controls instanceof Element?options.controls:host
 const control=document.createElement('button')
 control.type='button'
 control.dataset.formaPlayback=''
 control.className='forma-playback'
 control.style.cssText=(slot===host?'position:absolute;z-index:var(--forma-pause-z,12);bottom:var(--forma-pause-bottom,12px);right:var(--forma-pause-right,12px);':'')+'min-height:44px;padding:9px 15px;background:var(--forma-pause-bg,#191623);color:var(--forma-pause-ink,#fff);border:1px solid var(--forma-pause-border,#bdb3d1);border-radius:var(--forma-pause-radius,22px);font:var(--forma-pause-font,600 14px/1.3 system-ui);cursor:pointer'
 control.onfocus=()=>{control.style.outline='3px solid var(--forma-pause-focus,#ffdf86)'}
 control.onblur=()=>{control.style.outline=''}
 const label=()=>{control.textContent=o.paused?'Play animation':'Pause animation'}
 const set=effect.set,destroy=effect.destroy
 effect.set=change=>{
  set(change)
  if(change.paused!==undefined){o.paused=!!change.paused;label()}
 }
 const reduce=()=>{if(reduced())effect.set({paused:true})}
 preference.addEventListener('change',reduce)
 const watch=new MutationObserver(reduce)
 watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']})
 control.onclick=()=>effect.set({paused:!o.paused})
 label();if(slot)slot.appendChild(control)
 effect.destroy=()=>{
  clearTimeout(showTimer);showTimer=null
  preference.removeEventListener('change',reduce)
  watch.disconnect()
  control.remove()
  if(adjust)host.style.position=position
  if(still)still.remove()
  host.style.background=hostBg;canvas.style.transition=canvasFade;canvas.style.opacity=canvasOpacity
  delete canvas.forma
  destroy()
 }
 canvas.forma=effect
 return effect
}