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
    "id": 389,
    "tint": "#fbc2ae",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "Furniture|Textiles|Objects|Lighting|Garden|Sale",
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






  /* collection 380 */
  if (id>=380 && id<400) {
    (function renderSection(n){
const labels = words.length ? words : [text]
const count = labels.length
const fraction = i => count === 1 ? .5 : i / (count - 1)
const step = 856 / count
const column = i => (i + .5) * step - 428
const row = i => (i + .5) * 462 / count - 231
const cycle = t * .42
const target = hasFocus ? focusIndex : hoverIndex >= 0 ? hoverIndex : chosen
const selected = target >= 0 ? min(count-1,target) : floor(fract(cycle/count)*count)
const emphasis = i => target >= 0 ? Number(i===selected) :
  max(0, 1 - abs(i-selected)) * (.78+.22*S(PI*fract(cycle)))
const accentInk = parseInt(k.slice(1,3),16)*.3 + parseInt(k.slice(3,5),16)*.59 + parseInt(k.slice(5),16)*.11 > 143 ? dark : pale
const seal = (X,Y,r,colour,weight=2,start=0,end=T) => {
  c.beginPath()
  c.arc(X,Y,r,start,end)
  c.strokeStyle=colour
  c.lineWidth=weight
  c.stroke()
}
const hit = (i,X,Y,width,height) => hotspot(i,X,Y,width,height)
const caption = (i,X,Y,width,size=25,colour=pale) => type(labels[i],X,Y,size,colour,width,i===selected?700:510)
const number = i => String(i+1).padStart(2,'0')
const each = fn => labels.forEach((label,i)=>fn(i,column(i),emphasis(i)))
const line = (a,b,colour,width=2) => path([a,b],colour,width)
c.lineCap='round'
c.lineJoin='round'
switch(n){
 case 0: {
  const valley = 32+66*f
  let last=[-432,-valley]
  each((i,X,e)=>{
    const Y = i%2 ? valley : -valley
    const bend = (X+last[0])/2
    path([last,[bend-16,last[1]],[bend+16,Y],[X,Y]],k,8)
    last=[X,Y]
  })
  line(last,[432,last[1]],k,8)
  each((i,X,e)=>{
    const Y=i%2?valley:-valley, direction=i%2?1:-1
    disc(X,Y,17,dark)
    seal(X,Y,14,pale,4)
    disc(X,Y,4+5*e,k)
    if(e)seal(X,Y,25+5*S(4*t),mid,3)
    caption(i,X,Y+direction*54,step-10,27,e?k:pale)
    hit(i,X,Y+direction*17,step-5,113)
  })
  const train=fract(t*.19)*864-432
  const j=clamp(floor((train+428)/step),0,count-1)
  const Y=(j%2?1:-1)*valley
  const edge=step/2-abs(train-column(j))
  const grade=(j>0&&train<column(j)||j<count-1&&train>column(j))?clamp(edge/16):1
  box(train-12,Y*grade-7,24,14,5,pale,dark)
  break
 }
 case 1:
  box(-448,-202,896,404,32,'#18191f','#ffffff38')
  each((i,X,e)=>{
    const width=min(step-22,125)
    const energy=(.32+.67*e)*(.71+.28*S(3*t+i)+.16*C(t*7+2*i))
    for(let j=0;j<17;j++){
      const lit=j<3+energy*(8+6*f)
      box(X-width/2,97-j*15,width,10,2,lit?(j>13?pale:k):'#31333d')
    }
    caption(i,X,154,step-14,25,e?k:pale)
    disc(X,-166,6,e?k:'#50515e')
    hit(i,X,0,step-8,366)
  })
  break
 case 2:
  each((i,X,e)=>{
    const r=min(113,step*.52),Y=(i%2?1:-1)*87
    c.save()
    c.translate(X,Y)
    c.rotate((i%2?-1:1)*(.04+f*.31)+.05*S(t+i))
    const col=e?k:'#c6c1b6'
    disc(0,0,r,'#24232a')
    seal(0,0,r,col,3)
    seal(0,0,r-8,col,1)
    for(let j=0;j<28;j++){
      const a=T*j/28+t*.16
      disc((r-17)*C(a),(r-17)*S(a),1.6,col)
    }
    box(-r-6,-22,2*r+12,44,2,e?k:'#24232a',col)
    caption(i,0,0,2*r-6,24,e?accentInk:col)
    type(number(i),0,r*.58,16,col)
    path([[-9,-r*.55],[-2,-r*.49],[10,-r*.67]],col,3)
    c.restore()
    if(e)seal(X,Y,r+9+3*S(3*t),soft,4)
    hit(i,X,Y,2*r,2*r)
  })
  break
 case 3:
  each((i,X,e)=>{
    const height=98+(1+S(i*13+1))*(40+53*f)+46*e
    const width=step-12
    box(X-width/2,126-height,width,height,5,gradient(X,126-height,X,126,[e?k:'#56576c','#1d1e2d']))
    const panes=floor(width/22)
    for(let j=0;j<panes;j++)for(let level=0;level<floor((height-14)/22);level++){
      box(X+(j-(panes-1)/2)*21-5,103-level*22,10,12,1,C(i+level+j*17+t)>.34?(e?pale:mid):'#14152194')
    }
    caption(i,X,164,width,24,e?k:pale)
    hit(i,X,151-height/2,width,height+51)
  })
  line([-430,127],[430,127],pale)
  break
 case 4:
  each((i,X,e)=>{
    const a=(fraction(i)-.5)*(1.22+f*.88)
    const len=291+36*e+6*S(2*t+i)
    c.save()
    c.translate(0,186)
    c.rotate(a)
    const width=min(100,313*(1.22+.88*f)/max(1,count-1)-6)
    path([[0,0],[-width/2,-len],[width/2,-len]],e?k:gradient(0,0,0,-len,[dark,mid]),1,true)
    line([0,-24],[0,34-len],e?accentInk:pale,1.5)
    disc(0,16-len,5,e?accentInk:pale)
    c.restore()
    const A=(len+34)*S(a),B=186-(len+34)*C(a)
    caption(i,A,B,min(step-4,112),23,e?k:pale)
    hit(i,A,B, min(step,124),78)
  })
  disc(0,186,16,pale)
  disc(0,186,7,dark)
  break
 case 5:
  each((i,X,e)=>{
    const Y=row(i)
    line([-421,Y+185/count],[421,Y+185/count],'#ffffff33',1)
    type(number(i),-372,Y,min(53,295/count),e?k:'#93919c',90,400)
    caption(i,-143+e*17,Y,312,min(43,255/count))
    for(let j=0;j<18;j++)disc(52+j*16,Y+2,1.5+e*(.5+3*f)*(.5+.5*C(t*4-j*.6)),e?k:'#777582')
    type('↗',379+e*9,Y-4*e,32,e?k:pale)
    hit(i,0,Y,842,418/count)
  })
  break
 case 6:
  each((i,X,e)=>{
    const Y=row(i),height=min(87,389/count)
    box(-401,Y-height/2,802,height,7,'#1c1f26','#40434d')
    type(number(i),-339,Y,height*.51,k)
    caption(i,0,Y,495,height*.55)
    const flap=height*(.15+.29*f)*(.82+.18*C(t*4+i))
    box(-256,Y-height/2,512,flap,4,e?soft:'#ffffff09')
    line([-400,Y],[400,Y],'#05070c88',1.5)
    for(let j=0;j<3;j++)disc(299+26*j,Y,6,e&&C(t*4-j)>-.7?k:'#474a53')
    hit(i,0,Y,802,height)
  })
  break
 case 7:
  each((i,X,e)=>{
    const height=114+fraction(i)*(94+145*f)
    box(X-step/2+2,169-height,step-4,height,5,e?k:gradient(0,169-height,0,169,[mid,soft]))
    type(number(i),X,206,18,e?k:pale)
    caption(i,X,210-height,step-15,25,e?accentInk:pale)
    if(e){
      const bounce=abs(S(t*3))
      disc(X,134-height-33*bounce,17,pale)
      box(X-13,155-height,26,4,2,mid)
    }
    hit(i,X,169-height/2,step-4,height)
  })
  break
 case 8:
  each((i,X,e)=>{
    const width=min(207,step-7),r=width*.45
    const Y=-18-e*(38+78*f)
    disc(X,Y,r,'#1a1922')
    for(let j=0;j<7;j++)seal(X,Y,r*(1-j*.09),'#ffffff38',1)
    seal(X,Y,r*.75,k,4,t+i,t+i+1)
    disc(X,Y,r*.31,k)
    disc(X,Y,4,dark)
    box(X-width/2,-35,width,width,5,gradient(X,-35,X,170,[e?k:'#494654','#1a1920']),'#ffffff44')
    type(number(i),X,width*.29-35,width*.32,pale)
    caption(i,X,width*.72-35,width-14,24)
    hit(i,X,0,width,355)
  })
  break
 case 9: {
  const cols=count<5?2:3,rows=Math.ceil(count/cols),height=416/rows
  each((i,X,e)=>{
    const j=floor(i/cols),span=min(cols,count-j*cols)
    const width=820/span,A=width*((i%cols)-(span-1)/2),B=(j-(rows-1)/2)*height
    const rise=e*(3+12*f)+3*S(t+i)
    box(A-width/2+6,B-height/2+9,width-12,height-15,15,'#16151d',mid)
    const top=B-height/2+2-rise
    box(A-width/2+6,top,width-12,height-15,15,e?k:'#33313a','#ffffff31')
    type(number(i),A-width/2+39,top+25,16,e?accentInk:k)
    caption(i,A,B-rise,width-52,32,e?accentInk:pale)
    hit(i,A,B-rise,width-12,height-15)
  })
  break
 }
 case 10: {
  const wave=(X,j)=>20+j*12+(21+27*f)*S(.012*X+t*1.2-j*.22)+12*C(.021*X-t)
  for(let j=0;j<12;j++){
    const points=[]
    for(let X=-443;X<=444;X+=4)points.push([X,wave(X,j)])
    path(points,j===0?k:soft,2)
  }
  each((i,X,e)=>{
    const Y=wave(X,0)
    line([X,Y-69],[X,Y],pale,3)
    path([[X-19,Y],[X-12,Y-33],[X+12,Y-33],[X+19,Y]],e?k:pale,1,true)
    disc(X,Y-70,8,k)
    if(e)seal(X,Y-70,17+6*S(t*3),mid)
    caption(i,X,Y-110,step-8,24,e?k:pale)
    hit(i,X,Y-55,step-6,152)
  })
  break
 }
 case 11:
  each((i,X,e)=>{
    const Y=row(i)
    const angle=t*.5+i*T/count
    const A=182+(81+65*f)*C(angle),B=(107+57*f)*S(angle)
    c.beginPath()
    c.moveTo(-135,Y)
    c.bezierCurveTo(34,Y,12,-Y,A,B)
    c.strokeStyle=e?k:soft
    c.lineWidth=e?6:2
    c.stroke()
    disc(A,B,e?14:6,e?k:pale)
    disc(-135,Y,5,e?k:pale)
    caption(i,-289,Y,245,min(37,200/count),e?k:pale)
    hit(i,-278,Y,298,404/count)
  })
  break
 case 12:
  each((i,X,e)=>{
    const width=min(step-9,157)
    const height=292+35*S(i*3.2+1)+e*(18+74*f)+4*C(t*2+i)
    const left=X-width/2
    box(left,186-height,width,height,9,e?k:gradient(left,0,left+width,0,['#302e3b','#595464','#302e3b']))
    for(const y of [205-height,212-height,161,168])line([left+6,y],[left+width-6,y],e?accentInk:mid)
    c.save()
    c.translate(X,186-height*.5)
    c.rotate(-PI/2)
    caption(i,0,0,height-82,33,e?accentInk:pale)
    c.restore()
    hit(i,X,186-height/2,width,height)
  })
  line([-436,189],[436,189],pale,4)
  break
 case 13:
  box(-397,-198,794,396,15,'#20282a',mid)
  line([0,-198],[0,198],mid)
  seal(0,0,47+42*f,mid)
  for(const sign of [-1,1]){
    box(sign*323-72,-82,144,164,0,null,mid)
    seal(sign*250,0,58,mid)
  }
  each((i,X,e)=>{
    const Y=(i%2?1:-1)*101
    const radius=28+9*e
    if(i){
      c.setLineDash([9,12])
      c.lineDashOffset=-t*33
      line([column(i-1),-Y],[X,Y],soft,3)
      c.setLineDash([])
    }
    disc(X,Y,radius,e?k:dark)
    seal(X,Y,radius,k)
    type(number(i),X,Y,20,e?accentInk:pale)
    caption(i,X,Y*1.61,step-6,23)
    hit(i,X,Y*1.1,step-6,137)
  })
  break
 case 14:
  each((i,X,e)=>{
    const width=min(277,step-15)
    box(X-width/2,-179,width,291,2,'#ede9df')
    c.save()
    c.beginPath()
    c.rect(X-width/2+12,-167,width-24,267)
    c.clip()
    const radius=width*(.29+.19*f+.04*e)
    const A=X+width*.13*S(.8*t+i)
    if(!photo(i,X-width/2+12,-167,width-24,267)){
      for(let j=0;j<10;j++)disc(A,-31+37*C(t+i),radius*(1.5-j*.134),j%2?k:dark)
    }
    c.restore()
    caption(i,X,155,width,26,e?k:pale)
    if(e)line([X-width*.32,188],[X+width*.32,188],k,4)
    hit(i,X,0,width,375)
  })
  break
 case 15: {
  const span=2.28+f*.68
  const angle=i=>-PI/2+span*(fraction(i)-.5)
  seal(0,144,272,soft,3,angle(0),angle(count-1))
  for(let j=0;j<=64;j++){
    const a=-PI/2+span*(j/64-.5)
    line([240*C(a),144+240*S(a)],[257*C(a),144+257*S(a)],mid)
  }
  const pointer=angle(selected)+.026*S(t*4)
  line([0,144],[246*C(pointer),144+246*S(pointer)],k,5)
  disc(0,144,17,k)
  each((i,X,e)=>{
    const a=angle(i)
    disc(272*C(a),144+272*S(a),e?13:7,e?k:pale)
    const A=343*C(a),B=144+343*S(a)
    caption(i,A,B,min(155,step-7),24,e?k:pale)
    hit(i,A,B,min(165,step),90)
  })
  break
 }
 case 16:
  box(-440,-188,880,182,24,'#292a30','#ffffff3a')
  each((i,X,e)=>{
    caption(i,X,-143,step-10,26,e?k:pale)
    seal(X,-69,31,e?k:'#999ba5',4)
    disc(X,-69,24,'#101117')
    disc(X,-69,9,e?k:'#5a5a60')
    hit(i,X,-96,step-6,157)
  })
  for(const [width,colour] of [[21,'#131215'],[14,k]]){
    c.beginPath()
    c.moveTo(-276,220)
    c.bezierCurveTo(-210,25-80*f,column(selected)+90*S(t),305,column(selected),-65)
    c.strokeStyle=colour
    c.lineWidth=width
    c.stroke()
  }
  box(column(selected)-13,-77,26,61,8,'#dbdbe4')
  break
 case 17:
  for(let j=0;j<18;j++){
    const points=[]
    for(let a=0;a<=T+.05;a+=.05){
      const r=(.15+j*.049)*(1+(.08+f*.08)*C(5*a+.3*t)+.09*S(a*3-.4*t))
      points.push([343*r*C(a),176*r*S(a)])
    }
    path(points,'#ffffff24',1.5)
  }
  each((i,X,e)=>{
    const Y=101*S(i*2.1+1)
    if(i)line([column(i-1),101*S((i-1)*2.1+1)],[X,Y],mid,4)
    disc(X,Y,15,dark)
    seal(X,Y,14,e?k:pale,4)
    if(e)disc(X,Y,6,k)
    box(X-step*.44,Y-68,step*.88,38,9,e?k:dark)
    caption(i,X,Y-49,step*.82,22,e?accentInk:pale)
    hit(i,X,Y-23,step-4,115)
  })
  break
 case 18:
  line([-438,-173],[438,-173],mid,5)
  each((i,X,e)=>{
    const width=min(step-15,211),lift=(12+30*f)*C(1.8*t+i)
    const col=e?k:gradient(X,-160,X,147,['#615e72','#282833'])
    path([[X-width/2,-169],[X+width/2,-169],[X+width/2+lift*.34,109],[X+lift,186],[X-width/2+lift*.34,109]],col,1,true)
    for(const y of [-127,-117])line([X-width*.39,y],[X+width*.39,y],e?accentInk:k)
    caption(i,X+lift*.15,-21,width-13,24,e?accentInk:pale)
    type(number(i),X+lift*.29,58,32,e?accentInk:k)
    hit(i,X,0,width,347)
  })
  break
 case 19:
  line([-281,-221],[-281,221],mid,3)
  each((i,X,e)=>{
    const Y=row(i)
    for(let tick=0;tick<4;tick++)line([-281,Y+tick*96/count],[-281+(tick?12:37),Y+tick*96/count],tick?soft:k,2)
    if(e){
      disc(-281,Y,11,k)
      seal(-281,Y,18+14*f+2*S(t*4),mid)
      box(-187,Y-183/count,509,366/count,9,soft)
    }
    caption(i,6,Y,315,min(57,219/count)*(1+e*.22),e?k:pale)
    type(number(i),272,Y,22,e?k:'#b3b0c0',69,420)
    hit(i,21,Y,689,409/count)
  })
  break
}
    })(id-380)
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