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
    "id": 481,
    "tint": "#ecfe83",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "VIEW PROJECT",
    "scale": 100,
    "speed": 1,
    "interactive": true,
    "physics": 0,
    "blend": 0,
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
function usesMesh(id){return (id>=240&&id<260)|| id===51||id<5||(id>=29&&id<=44)||(id>=130&&id<=135)}
function samplePath(track,t){
 let n=track.length-1,d=Math.max(.001,track[n][0]),s=((t%d)+d)%d,i=1
 while(i<n&&track[i][0]<s)i++
 let a=track[i-1],b=track[i],p=(s-a[0])/Math.max(.001,b[0]-a[0])
 return [a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*p]
}
function Studio(canvas,config,signal={}){
 const {sin:S,cos:C,PI,abs,max,min,sqrt,hypot,floor,exp}=Math,T=2*PI,clamp=(v,l=0,h=1)=>max(l,min(h,v)),fract=x=>x-floor(x),rnd=n=>fract(S(n*124.67+42)*43758.545),ease=x=>x*x*(3-2*x)
 const o={...config},c=canvas.getContext('2d'),create=()=>document.createElement('canvas'),buf=create(),g=buf.getContext('2d',{willReadFrequently:true})
 const events=new AbortController(),on=(el,event,fn,opts={})=>el.addEventListener(event,fn,{...opts,signal:events.signal})
 const historyPoints=[]
 const micro=()=>o.id>=76&&o.id<=81||o.id>=215&&o.id<=223
 const reduceMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null
 const reduced=()=>!!(reduceMotion?.matches&&!signal.clock)
 let interactionTime=0,microPointer=null,holdKey=null,slide=0,slideFrom=0,slideGrab=0,slideWasConfirmed=false,cartQuantity=0,copyResult=null,copyRequest=0
 const holdDuration=()=>1.1
 const demoTime=()=>reduced()?1.1:(o.reverse?-1:1)*(o.motion===3?scroll*6:time)*(.72+o.detail*.0048)
 const slideWidth=470,slideHeight=108,slideTravel=slideWidth-slideHeight
 const announce=label=>canvas.setAttribute('aria-label',label)
 const isStats=id=>(id>=100&&id<=105)||(id>=228&&id<=233)
 const verticalStats=id=>id===228||id===229||id===232
 let logoKey='',aux=create(),tex=null,dust=null,dustKey='',meshBuf=null,meshData=null,grainTex=null,fogTex=null
 let time=o.time||0,x=0,y=0,tx=0,ty=0,active=false,down=false,last=0,af,vis=true,dirty=true,memo='',particles=[],img=[],hits=[],focusIndex=0,hasFocus=false,flip=0,manual=false,scroll=o.scroll??.23,offset=0,dragX,dragOffset,clickX,light=0,chosen=-1,switchAt=0,pressX=0,pressY=0,pressAt=-1,relAt=-1,relP=0,hoverIndex=-1,navPos=null
 const isIndexNavigation=id=>id===64||(id>=234&&id<=236)
 const isShowcaseNavigation=id=>id>=680&&id<=682
 const springClock=t=>{const cycle=fract(t/4);return clamp(cycle<.5?(cycle-.12)/.30:(.96-cycle)/.30)}
 const frames=()=>o.text.split('|').map(x=>x.trim()).filter(Boolean).slice(0,7)
 function load(){texture=null;img=(o.images||[]).map(src=>{if(!src)return null;let im=new Image;im.onload=()=>{dirty=true;signal.invalidate?.()};im.src=src;return im})}
 // Adaptive resolution (Dec 2026): live previews only (never clock, force or frame-capped renders). When the median frame
 // gap over 30 drawn frames is slow, render at 80% of the previous resolution (floor 50%); step back up after a calm spell.
 // If a step down brings no gain (a display capped at 30 fps, for example), restore it and stop adapting.
 // The last step to the 50% floor is small, so it is not judged: a slow device stays at the floor instead of locking above it.
 let adapt=1,gaps=[],prevDraw=0,calm=0,cool=0,locked=false,before=0,step=.8
 function adaptFrame(now,target){if(signal.clock||signal.force||o.frameCap||locked)return;const gap=now-prevDraw;prevDraw=now;if(gap>250||gap<=0)return;gaps.push(gap);if(gaps.length<30)return
  gaps.sort((a,b)=>a-b);const med=gaps[15];gaps.length=0;if(cool>0)cool--
  if(before){const was=before;before=0;if(step<.9&&med>was*.93){adapt=min(1,adapt/.8);locked=true;size();return}}
  if(med>target*1.15&&adapt>.5){before=med;const prior=adapt;adapt=max(.5,adapt*.8);step=adapt/prior;calm=0;cool=20;size()}
  else if(med<target*1.04&&adapt<1&&!cool){if(++calm>=5){adapt=min(1,adapt*1.15);calm=0;size()}}else calm=0}
 function size(){let box=signal.clock?{width:canvas.clientWidth,height:canvas.clientHeight}:canvas.getBoundingClientRect(),ratio=min(devicePixelRatio,2,1800/max(1,box.width))*o.quality*(signal.clock?1:adapt);canvas.width=max(1,Math.round(box.width*ratio));canvas.height=max(1,Math.round(box.height*ratio));dirty=true}
 function set(p){
  if(Number.isFinite(p.scroll))scroll=p.scroll
  Object.assign(o,p);if(p.restart||p.id!=null){historyPoints.length=0;light=0;time=p.time||0;x=y=tx=ty=flip=offset=0;manual=false;scroll=.23;focusIndex=0;active=false;chosen=-1;switchAt=0;hoverIndex=-1;navPos=null;interactionTime=0;pressAt=relAt=-1;relP=slide=slideFrom=cartQuantity=0;microPointer=holdKey=null;copyResult=null;copyRequest++}
  if(!o.interactive){x=y=tx=ty=0;down=active=false;microPointer=holdKey=null;relAt=interactionTime}
  if(p.quality)size()
  if(p.images)load();if(p.detail!=null&&o.id===16)active=false
  canvas.style.touchAction=o.interactive&&o.motion!==3&&!isIndexNavigation(o.id)?'none':'pan-y'
  canvas.tabIndex=o.interactive?0:-1
  canvas.style.cursor=o.interactive?((o.id>=8&&o.id<=11)||o.id>=48?'pointer':'grab'):'default'
  canvas.setAttribute('aria-label',o.text.replaceAll('|',', ')||'Animated scene')
  canvas.style.opacity=o.opacity==null?'':String(o.opacity)
  dirty=true
 }
 function gradient(x,y,X,Y,stops){
  let v=c.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>v.addColorStop(i/(stops.length-1),s));return v
 }
 function disc(X,Y,r,ink){c.beginPath();c.arc(X,Y,abs(r),0,T);c.fillStyle=ink;c.fill()}
 function path(points,ink,width=1,fill=false){
  c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
  if(fill){c.fillStyle=ink;c.closePath();c.fill()}else{c.strokeStyle=ink;c.lineWidth=width;c.stroke()}
 }
 function box(X,Y,w,h,r,ink,edge){
  c.beginPath();c.roundRect(X,Y,w,h,r)
  if(ink){c.fillStyle=ink;c.fill()}if(edge){c.lineWidth=1.35;c.strokeStyle=edge;c.stroke()}
 }
 function font(sz,wt=700){if(o.weight)wt=Math.max(100,Math.min(900,Math.round((wt+o.weight-600)/100)*100));return wt+' '+sz+'px "'+o.font+'",sans-serif'}
 // Animated sizes snap to quarter-octave font sizes and the remainder is a scale, so the glyph cache is reused
 // instead of rasterising a new fractional size every frame. The drawn size is unchanged.
 function type(text,X,Y,sz,ink='#fff',limit=900,wt=700){
  const q=2**(Math.round(Math.log2(max(1,sz))*4)/4),r=sz/q
  c.font=font(q,wt);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
  if(abs(r-1)<.002)c.fillText(text,X,Y,limit);else{c.save();c.translate(X,Y);c.scale(r,r);c.fillText(text,0,0,limit/r);c.restore()}
 }
 function photo(i,X,Y,w,h){
  let p=img[i];if(!p?.naturalWidth)return false
  let k=max(w/p.width,h/p.height),sw=w/k,sh=h/k
  c.drawImage(p,(p.width-sw)/2,(p.height-sh)/2,sw,sh,X,Y,w,h);return true
 }
 function hotspot(i,X,Y,w,h){
  let m=c.getTransform(),u=m.a*X+m.c*Y+m.e,v=m.b*X+m.d*Y+m.f
  hits.push({i,u,v,w:w*hypot(m.a,m.b),h:h*hypot(m.c,m.d),sceneScale:1.3/hypot(m.a,m.b)})
  if(hasFocus&&(o.id>=260?focusIndex===hits.length-1:focusIndex===i))box(X-w/2-4,Y-h/2-4,w+8,h+8,14,null,'white')
 }
 // The fragment shader is optional. The same scene runs on a 2D-only canvas.
 let gpu=null,texture=null,fluidA,fluidB,noise,lastWave=0
 function hardware(fragment){
  if(!fragment&&!((o.id>=20&&o.id<=22)||(o.id>=61&&o.id<=63))||typeof WebGLRenderingContext==='undefined')return
  let layer=create();layer.width=820;layer.height=490
  let gl=layer.getContext('webgl',{alpha:false,antialias:false})
  if(!gl)return
  let program=gl.createProgram()
  function compile(type,source){
   let shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   gl.attachShader(program,shader);gl.deleteShader(shader)
  }
  compile(gl.VERTEX_SHADER,'attribute vec2 vert; varying vec2 uv;void main(){uv=vec2(vert.x,-vert.y);gl_Position=vec4(vert,0.,1.);}')
  compile(gl.FRAGMENT_SHADER,fragment||`precision highp float;
  varying vec2 uv;uniform vec3 tint;uniform float t,f,id,m;uniform vec2 pointer;
  float fourth(float a){return a*a*a*a;}
  void main(){
   if(id>61.5&&id<62.5){
    // Plasma Rings: three precessing rings of filamented plasma around a pulsing core, tone-mapped.
    vec2 P=vec2(uv.x*1.9,uv.y*1.26)-pointer*.25;vec3 col=vec3(0.);float r0=length(P),shade=smoothstep(.16,.3,r0);
    for(int i=0;i<3;i++){
     float fi=float(i),rot=t*.23*(1.+fi*.45)+fi*2.1,tilt=.3+.16*fi;
     vec2 Q=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*P;Q.y/=tilt;
     float ang=atan(Q.y,Q.x),rad=.66+.24*fi+.045*sin(ang*5.+t*2.+fi)+.025*sin(ang*13.-t*3.1),d=abs(length(Q)-rad)*tilt*2.2;
     float fil=.6+.4*sin(ang*23.+t*5.5+fi*3.)*sin(ang*7.-t*1.7+fi);
     float g=(.0028+.003*f)/(d*d+.0012)*fil+.35*exp(-d*9.);
     float front=mix(.38*shade,1.,smoothstep(-.12,.12,Q.y/rad)),hot=1.+1.6*pow(.5+.5*sin(ang*3.-t*3.2+fi*2.),6.);
     vec3 hue=i==1?mix(tint,tint.gbr,.65):i==2?mix(tint,tint.brg,.45):tint;
     col+=(mix(hue,vec3(1.),clamp(g*.018-.35,0.,.8))*g*.11*hot+hue*.45*exp(-d*12.))*front;
    }
    float core=exp(-r0*r0*(22.-f*8.))*(.82+.18*sin(t*3.1));
    col+=mix(tint,vec3(1.),.4)*core*1.2+tint*.12*exp(-r0*1.6);
    col=1.-exp(-col*1.35);
    gl_FragColor=vec4(vec3(.035,.03,.06)+col,1.);return;
   }
   if(id>60.5){
    // Silk Noise, Plasma Rings and Light Caustics: same maths as the CPU fallback, at full resolution.
    float A=uv.x*4.5,B=uv.y*3.,R=length(vec2(A,B)-pointer),q;
    if(id<61.5)q=sin(3.*B+sin(A+t)+2.*sin(A*.8-t*.7)+.24*sin(14.*B+t));
    else if(id<62.5)q=cos((7.+f*8.)*R-3.*t+sin(3.*A+t)+cos(B*4.-t));
    else q=1.-2.*abs(sin(A+sin(2.*B+t))+cos(B+sin(2.*A-t)));
    float L=max(0.,.5+.5*q);
    gl_FragColor=vec4(vec3(13./255.)+tint*L*(.63+f*.4)+vec3(112./255.)*pow(L,9.),1.);return;
   }
   vec2 p=uv*vec2(1.,.725);float r=length(p-pointer);float u=p.x,v=p.y,a,b,l;
   if(id<20.5){
    float w=v+.26*sin(u*3.+t*.7)+.1*sin(7.*u-t+v*4.)+.18*f*cos(9.*r-t*.8);
    a=exp(-abs(w)*5.)*(1.+.29*sin(42.*u+v*13.+t));b=.76*exp(-abs(w-.18*sin(t+u*6.))*6.);l=.06+.15*exp(-r*3.);
   }else if(id<21.5){
    float w=sin(u*4.+2.*cos(v*3.+t)+t*.35)+cos(v*5.+1.6*sin(u*4.-t*.8))+.38*sin(r*9.-t);
    a=.48+.48*sin(w*(3.+f*5.)+t);b=.35+.36*cos(w*(4.+f*4.)+t);l=.42*fourth(cos(w*(6.+f*4.)+t));
   }else{
    float w=r*(16.+f*34.)-t*3.+sin(4.*v+t)+sin(3.*u-t)*.36+.55*sin(atan(v,u)*6.+t*.7);
    a=.47+.31*sin(w);b=.49*fourth(cos(w-.24));l=.45*fourth(cos(w*.5+.45));
   }
   vec3 outColor=tint*a+tint.gbr*b*(m>.5?.25:.66)+l*.6667;
   if(m>1.5)outColor=tint*(a>.57&&a<.65?1.:.09);
   gl_FragColor=vec4(outColor,1.);
  }`)
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program);let vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  let pos=gl.getAttribLocation(program,'vert');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
  const loc=n=>gl.getUniformLocation(program,n)
  gpu={paint(t,f,x,y,rgb,raw){
    if(gl.isContextLost())return null
    gl.uniform3fv(loc('tint'),rgb.map(v=>v/255));gl.uniform1f(loc('t'),t);gl.uniform1f(loc('f'),f);gl.uniform1f(loc('m'),o.material);gl.uniform1f(loc('id'),o.id);gl.uniform2f(loc('pointer'),raw?raw[0]:x*.64,raw?raw[1]:y*.55)
    gl.drawArrays(gl.TRIANGLES,0,3);return layer
   },dispose(){gl.deleteProgram(program);gl.deleteBuffer(vbo);gl.getExtension('WEBGL_lose_context')?.loseContext()}}
 }
 function water(sw,sh,t){
  if(!fluidA){fluidA=new Float32Array(sw*sh);fluidB=fluidA.slice()}
  let cx=floor((.5+.32*x)*sw),cy=floor((.5+.38*y)*sh)
  if(active||t-lastWave>.7){
   lastWave=t
   if(!active){cx=floor(sw*(.5+.23*S(t*5)));cy=floor(sh*(.5+.28*C(t*3)))}
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)fluidA[(cy+b)*sw+cx+a]+=exp(-(a*a+b*b)*.22)*2.2
  }
  for(let j=1;j<sh-1;j++)for(let i=1;i<sw-1;i++){
   let n=j*sw+i;fluidB[n]=((fluidA[n-1]+fluidA[n+1]+fluidA[n-sw]+fluidA[n+sw])*.5-fluidB[n])*.976
  }
  ;[fluidA,fluidB]=[fluidB,fluidA]
 }
 function arc(x,y,r,start,end,color,width){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()
 }
 function draw(){
  if('letterSpacing' in c)c.letterSpacing=(o.tracking||0)+'px'
  const {id,tint:k,material:m}=o,words=frames(),text=words[0]||'Lissome',W=canvas.width,H=canvas.height,unit=min(W/1000,H/610),w=W/unit,h=H/unit,f=o.detail/100
  const z=o.scale/100,p=clamp(scroll),t=(o.reverse?-1:1)*(o.motion===3?p*6:time),mx=x*500,my=y*300,amt=o.blend/100
  const dark='#101019',pale='#fcfaff',soft=k+'44',mid=k+'99',chrome=gradient(-70,-150,70,165,[pale,k,'#6a6078',k,pale,k]),ink=m===0?chrome:m===1?k:pale
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.translate(W/2,H/2);c.scale(unit,unit);hits=[]
  c.save()
  if(![5,6,7,11,12,20,21,22].includes(id)){
    if(m===1)c.globalAlpha=.88
    if(m===2)c.setLineDash([6,5])
  }
  if(o.motion===1&&!(micro()&&reduced()))c.rotate(.16*S(t*.95))
  if(o.motion===2&&!(micro()&&reduced())){let r=1+.095*S(2.6*t);c.scale(r,r)}
  if(amt&&!(micro()&&reduced())){
   let phase=1.85*t
   if(o.physics===0)c.rotate(.22*amt*S(t))
   if(o.physics===1)c.translate(0,72*amt*S(phase))
   if(o.physics===2)c.transform(1,.16*amt*S(phase),.17*amt*C(phase),1,0,0)
   if(o.physics===3)c.rotate(.43*amt*S(t))
   if(o.physics===4)c.translate(amt*88*C(t),amt*56*S(t))
   if(o.physics===5)c.translate(mx*amt*.46,my*amt*.46)
   if(o.physics===6)c.scale(1+amt*.18*S(phase),1-amt*.18*S(phase))
   if(o.physics===7){let q=1+.22*amt*S(t*2);c.scale(q,q);c.rotate(.24*amt*S(t*2))}
  }
  c.scale(z,z)
  // BEGIN SECTIONS (generated by scripts/collections.cjs)











  /* collection 480 */
  if (id>=480 && id<500) {
    (function renderSection(n){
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
    })(id-480)
  }
  /* end collection */









// END SECTIONS

  c.restore();signal.frame?.(x,y)
 }
 function pow4(n){return n*n*n*n}
 function render(now){
  if(!signal.clock)af=requestAnimationFrame(render);if(!vis||document.hidden)return
  if(!signal.force&&(o.frameCap&&now-last<1000/o.frameCap-1.3)||(o.id>=20&&o.id<=22&&now-last<31&&!dirty))return
  let dt=clamp((now-last)/1000,0,.13);last=now
  const wasRevealing=abs(time)<1.65
  if(micro()&&manual&&!signal.clock){
   interactionTime+=dt
   if((!reduced()||o.id===218)&&interactionTime-max(switchAt,pressAt)<7)dirty=true
   if(o.id===218&&pressAt>=0&&relAt<0&&interactionTime-pressAt>=holdDuration()){
    relAt=interactionTime;relP=1;announce('Confirmed')
   }
  }
  if(!o.paused&&!(micro()&&reduced())){
   if(signal.clock){}else if(o.motion===3){
    if(!signal.preview){let host=canvas.parentElement.parentElement,r=host.getBoundingClientRect();scroll=clamp(-r.top/max(1,r.height-innerHeight))**(1/o.speed)}
    time=scroll*6
   }else time+=dt*o.speed
   if(manual)flip+=clamp(light-flip,-dt*o.speed*1.35,dt*o.speed*1.35)
   if(!isStats(o.id)||o.id===102||o.motion||o.blend||wasRevealing||o.track?.length>1)dirty=true
  }
  if(o.track?.length>1&&!down){[x,y]=signal.sample(o.track,o.reverse?-time:time);active=true}
  else if(abs(tx-x)+abs(ty-y)>.0001){let k=1-exp(-dt*(3+o.damping*.28));x+=k*(tx-x);y+=k*(ty-y);dirty=true}
  if(isIndexNavigation(o.id)&&!signal.clock&&!o.paused&&navPos!==null){
   const n=frames().length,target=clamp(hasFocus?focusIndex:hoverIndex>=0?hoverIndex:chosen>=0?chosen:floor(abs(time)*.42)%max(1,n),0,max(0,n-1))
   navPos+=(target-navPos)*(1-exp(-dt*(12+.13*o.damping)))
  }
  if(dirty){draw();adaptFrame(now,16.7);dirty=false}
 }
 function locate(e){
  let r=canvas.getBoundingClientRect(),X=(e.clientX-r.left)/r.width,Y=(e.clientY-r.top)/r.height
  return {X,Y,hit:hits.slice().reverse().find(h=>abs(X*canvas.width-h.u)<h.w/2&&abs(Y*canvas.height-h.v)<h.h/2)}
 }
 function point(e){
  if(!o.interactive)return
  let {X,Y,hit}=locate(e),r=canvas.getBoundingClientRect(),s=min(r.width/1000,r.height/610)*o.scale/100;tx=clamp((X-.5)*r.width/(s*500),-1,1);ty=clamp((Y-.5)*r.height/(s*300),-1,1);active=true
  if((o.id>=82&&o.id<=87)||o.id===203||o.id>=480&&o.id<500){historyPoints.unshift([tx*500,ty*300]);historyPoints.length=min(42,historyPoints.length)}
  if((isIndexNavigation(o.id)||o.id>=260)&&e.pointerType!=='touch')hoverIndex=hit?.i??-1
  if(down&&o.id===24)offset=dragOffset+(X-dragX)*2.3
  canvas.style.cursor=hit||[8,9,10].includes(o.id)?'pointer':down?'grabbing':'grab';dirty=true
 }
 function activate(i){
  if(!o.interactive)return
  if((o.id>=8&&o.id<=10)||(o.id>=48&&o.id<=50)||(o.id>=181&&o.id<=192)){if(!manual)flip=o.id===183?(o.motion===3?(o.reverse?1-scroll:scroll):springClock(o.reverse?-time:time)):clamp(.5+.68*S(time*1.1-.36));manual=true;light=flip>.5?0:1;if(o.paused)flip=light;dirty=true}
  if(o.id>=260){
   if(i!=null)chosen=i
   light=1-light
   manual=true
   if(o.paused||reduced())flip=light
   switchAt=time
   dirty=true
   if(o.id>=540&&o.id<560&&i!=null){
    const [,values='',labels='',suffix='']=o.text.split('|')
    announce((labels.split(',')[i]||'Value')+' '+(values.split(',')[i]||'')+suffix)
    return
   }
  }
  if(i!=null&&micro()){
   const id=o.id,t=demoTime(),per={78:3.4,215:4.6,217:5,221:4.4,222:6.4}[id]
   if(id===218)return
   if(id===81){
    slideFrom=light&&manual?1:0
    light=light&&manual?0:1
    announce(light?'Confirmed':o.text)
   }else if(id===220){
    if(!manual)cartQuantity=0
    cartQuantity=clamp(cartQuantity+(cartQuantity&&i===0?-1:1),0,99)
    light=Number(cartQuantity>0);focusIndex=cartQuantity?1:0
    announce(cartQuantity?cartQuantity+' in cart':o.text)
   }else if(id===219||id===223){
    const options=frames(),n=id===219?(options.length>1?min(4,options.length):3):5
    const auto=id===219?floor(fract(t/(1.8*n))*n):[4,5,3,5][floor(fract(t/8.8)*4)]
    light=manual?(id===219?chosen:chosen+1):auto
    chosen=id===223&&manual&&chosen===i?-1:i
    announce(id===219?(options.length>1?options[i]:['Day','Week','Month'][i]):chosen<0?'No rating':(chosen+1)+' out of 5 stars')
   }else{
    if(!manual)light=per?(fract(t/per)>=.5?1:0):0
    light=1-light
    if(id===78)announce(o.text+', '+(light?'on':'off'))
    if(id===221){
     light=1
     const value=frames()[1]||'lissome.so'
     const request=++copyRequest
     copyResult=null
     const report=ok=>{
      if(request!==copyRequest||events.signal.aborted)return
      copyResult=ok;switchAt=interactionTime;dirty=true
      announce(ok?'Link copied':'Clipboard unavailable')
     }
     if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>report(true),()=>report(false))
     else report(false)
    }
   }
   manual=true;switchAt=interactionTime;dirty=true
  }
  if(i!=null&&([118,119,120,121,124,65,227,237,238,239].includes(o.id)||isIndexNavigation(o.id))){chosen=i;dirty=true}
  if(i==null)return
  let label=o.id===227?(frames().slice(1)[i]||['Moss','Clay','Sand'][i]):frames()[i],url=o.urls?.[i]||''
  if(o.id===24)offset=-i
  if(signal.preview)signal.activate?.(label,url)
  else{
   let event=new CustomEvent('forma:select',{bubbles:true,cancelable:true,detail:{label,url,index:i}})
   if(canvas.dispatchEvent(event)&&url&&/^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|\.\.?\/)/i.test(url)&&!url.includes('\\'))location.assign(url)
  }
 }
 function beginHold(){
  manual=true;pressAt=interactionTime;relAt=-1;relP=0;dirty=true
 }
 function finishHold(cancel=false){
  if(pressAt<0||relAt>=0)return
  relAt=interactionTime;relP=clamp((interactionTime-pressAt)/holdDuration());if(cancel)relP=min(relP,.99)
  announce(relP>=1?'Confirmed':o.text);dirty=true
 }
 function slidePosition(e){
  return (e.clientX-slideGrab)*canvas.width/canvas.getBoundingClientRect().width/dragOffset
 }
 on(canvas,'pointermove',e=>{
  point(e)
  if(o.id===81&&microPointer===e.pointerId){slide=clamp(slideFrom+slidePosition(e));dirty=true}
 })
 on(canvas,'pointerdown',e=>{
  if(!o.interactive||e.button!==0||!e.isPrimary)return
  const {X,Y,hit}=locate(e)
  clickX=e.clientX
  if(micro()){
   if(!hit)return
   focusIndex=hit.i
   pressX=(X*canvas.width-hit.u)*hit.sceneScale
   pressY=(Y*canvas.height-hit.v)*hit.sceneScale
   if(o.id===218){microPointer=e.pointerId;beginHold()}
   if(o.id===81){
    const current=manual?(light?1:0):slide
    slideWasConfirmed=Boolean(manual&&light);slide=slideFrom=current;slideGrab=e.clientX
    dragOffset=hit.w*slideTravel/slideWidth
    manual=true;microPointer=e.pointerId
   }
  }else{dragX=X;dragOffset=offset}
  if((isIndexNavigation(o.id)||o.id>=260)&&hit)focusIndex=hit.i
  down=true;if(!isIndexNavigation(o.id))canvas.setPointerCapture(e.pointerId);point(e)
 })
 function finishPointer(e,cancel){
  down=false;dirty=true
  if(o.id===24)offset=Math.round(offset)
  if(microPointer!==e.pointerId)return
  microPointer=null
  if(o.id===218)finishHold(cancel)
  if(o.id===81){
   if(!cancel)slide=clamp(slideFrom+slidePosition(e))
   light=Number(cancel?slideWasConfirmed:slide>=.78&&(!slideWasConfirmed||abs(e.clientX-slideGrab)>8))
   slideFrom=slide;switchAt=interactionTime
   announce(light?'Confirmed':o.text)
  }
 }
 on(canvas,'pointerup',e=>finishPointer(e,false))
 on(canvas,'pointercancel',e=>finishPointer(e,true))
 on(canvas,'lostpointercapture',e=>finishPointer(e,true))
 on(canvas,'pointerleave',()=>{hoverIndex=-1;if(down||o.id===16||o.id===14)return;active=false;tx=ty=0;dirty=true})
 on(canvas,'click',e=>{if(o.id!==81&&o.id!==218&&abs(e.clientX-clickX)<12)activate(locate(e).hit?.i)})
 on(canvas,'focus',()=>{hasFocus=dirty=true})
 on(canvas,'blur',()=>{if(holdKey){holdKey=null;finishHold(true)}hasFocus=false;dirty=true})
 on(canvas,'keydown',e=>{
  if(!o.interactive)return
  const page=o.id>=260||(o.id>=118&&o.id<=123)||(o.id>=237&&o.id<=239)
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();if(e.repeat)return
   if(o.id===218){if(microPointer==null){holdKey=e.key;beginHold()}}
   else{pressX=pressY=0;activate(page?hits[focusIndex]?.i:hits.find(h=>h.i===focusIndex)?.i??hits[0]?.i)}
   return
  }
  const jump=isIndexNavigation(o.id)&&['Home','End'].includes(e.key)
  if(!jump&&!e.key.startsWith('Arrow'))return;e.preventDefault()
  let s=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1
  if(hits.length){focusIndex=jump?(e.key==='Home'?0:hits.length-1):(focusIndex+s+hits.length)%hits.length;if(o.id===24)offset=-focusIndex;canvas.setAttribute('aria-label',frames()[page?hits[focusIndex].i:o.id===227?focusIndex+1:focusIndex]||o.text)}
  else if(o.motion===3)scroll=clamp(scroll+.08*s)
  else{if(verticalStats(o.id)||(o.id>=260&&['ArrowUp','ArrowDown'].includes(e.key)))ty=clamp(ty+s*.12,-1,1);else tx=clamp(tx+s*.12,-1,1);active=true}dirty=true
 })
 on(canvas,'keyup',e=>{if(e.key===holdKey){e.preventDefault();holdKey=null;finishHold()}})
 if(reduceMotion&&micro())on(reduceMotion,'change',()=>{dirty=true})
 if(o.id>=20&&o.id<=22){buf.width=320;buf.height=198;try{hardware()}catch{gpu=null}}
 if(o.id>=61&&o.id<=63){try{hardware()}catch{gpu=null}}
 let obs=new ResizeObserver(size),io=new IntersectionObserver(([e])=>vis=e.isIntersecting)
 load();set({});size();if(!signal.clock){obs.observe(canvas);io.observe(canvas)};if(!signal.clock)af=requestAnimationFrame(render)
 return {poster(){draw();return new Promise(resolve=>canvas.toBlob(resolve,"image/png"))},resize:size,seek(value,progress,now){time=value*o.speed;scroll=progress;dirty=true;render(now)},set(change){if(change.tint||change.material!=null)memo=logoKey='';set(change)},state:()=>({...o,time,scroll}),scrub(delta){scroll=clamp(scroll+delta*.0011*o.speed);dirty=true},destroy(){gpu?.dispose();cancelAnimationFrame(af);events.abort();obs.disconnect();io.disconnect()}}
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