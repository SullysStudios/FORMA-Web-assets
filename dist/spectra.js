// Parametric light sculptures. Orthographic projection of woven closed surfaces.
function spectra(canvas, opts) {
 const ctx=canvas.getContext('2d'),{sin:S,cos:C,PI,abs,max,min}=Math,T=PI*2
 let w=0,h=0,o={...opts},tex,prev='',palette
 function resize(){
  const d=min(2,devicePixelRatio||1),r=canvas.clientWidth||750
  w=canvas.width=max(1,min(1600,Math.round(r*d)));h=canvas.height=max(1,min(2200,Math.round(w*(canvas.clientHeight||r)/r)))
 }
 function draw(t, pointer=[0,0], beat=0){
  if(!w)resize()
  let c=ctx,N=Math.round(74+2.55*o.density),steps=190
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h)
  c.translate(w/2,h/2);let scale=min(w,h)/1100;c.scale(scale,scale)
  c.globalCompositeOperation='lighter'
  if(prev!==o.colors.join()||!palette){
   prev=o.colors.join();palette=c.createLinearGradient(-330,-370,285,418);o.colors.forEach((v,i)=>palette.addColorStop(i/(o.colors.length-1),v))
  }
  let u=o.detail/100,X=pointer[0],Y=pointer[1],q=.17*S(t*1.1)+X*.3,angle=-.64+.19*C(t*.63)+Y*.25,cs=C(q),sn=S(q),ca=C(angle),sa=S(angle),style=o.form
  c.strokeStyle=palette;c.lineJoin='round';c.lineCap='round'
  for(let j=0;j<N;j++){
   let v=j/N,b=T*v,A=b+.22*S(t),rr=S(3*b+1.4*t),fraction=.5+.5*C(b)
   c.beginPath()
   for(let i=0;i<=steps;i++){
    let a=i*T/steps,r,x,y,z
    if(style==='Bloom'){
     let m=a*3+t*.73+.47*S(2*a-t*.44)+.65*u*S(b),l=a*2-.41*t
     r=288+(95+u*74)*C(m+b+.17*S(b*2))+(18+u*21)*S(l+b*2)+26*C(a+b)+24*S(5*a+2*b+t)+35*beat
     z=226*S(m+b)+91*C(2*a-b+t*.45)
     x=r*C(a);y=r*S(a)
    }else if(style==='Helicoid'){
     r=205+185*C(b+a*3+t*.86);x=r*C(a)+38*C(b*2);y=r*S(a)+38*S(b*2);z=(105+153*u)*S(b+3*a+t)+98*S(2*a-t)
    }else if(style==='Shell'){
     let m=a*2+b+t*.55
     r=297+(104+60*u)*C(b)+32*S(7*a+t*2)
     x=r*C(a);y=r*S(a)*.82;z=204*S(m)+111*C(2*b+a)
    }else if(style==='Silk'){
     let s=i/steps-.5
     x=s*1200;y=150*S(7*s+t+2*v)+120*S(4*s-3*v+t*.6)+u*142*C(8*s+5*v)+200*(v-.5);z=156*C(t+v*5+s*4)
    }else{
     let m=a*3+.2*t
     r=219+148*C(m+b);x=r*C(2*a);y=r*S(2*a);z=(121+u*138)*S(m+b)+69*C(b+5*a+t*.61)
    }
    let H=x*cs-z*sn,K=x*sn+z*cs,V=y*ca+K*sa,Z=K*ca-y*sa,F=1/(1-.00038*Z)
    let xx=H*F,yy=V*F
    if(i===0)c.moveTo(xx,yy);else c.lineTo(xx,yy)
   }
   if(style!=='Silk')c.closePath()
   let sharp=j%23===0
   c.lineWidth=sharp?2.5:1.42
   c.globalAlpha=min(1,(.27+.35*fraction+.1*rr)*(sharp?1.7:1)*o.glow/60)
   c.stroke()
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
 }
 return {draw,resize,set(p){Object.assign(o,p)},destroy(){}}
}
