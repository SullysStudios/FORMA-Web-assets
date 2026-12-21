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
    "id": 433,
    "tint": "#ff915b",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "EMBER",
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








  /* collection 420 */
  if (id>=420 && id<440) {
    (function renderSection(n){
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
    })(id-420)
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