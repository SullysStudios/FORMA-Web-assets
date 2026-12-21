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
    "id": 604,
    "tint": "#f5b58c",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "Canopy|Dunes|Harbour|Stay a little longer|Forest view · Sleeps two|Sand terrace · Sleeps four|Bay window · Sleeps three",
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

















  /* collection 600 */
  if (id>=600 && id<620) {
    (function renderSection(n){
// One heading, three choices and their corresponding details are fully editable.
const items=Array.from({length:3},(_,i)=>words[i]||String(i+1))
const heading=words[3]||text
const selected=chosen>=0?chosen%3:hasFocus?focusIndex%3:floor(fract(t/13.5)*3)
const info=i=>words[4+i]||items[i]
const note=info(selected)
const day=[0,3,4,6,10,11,14,16,19].includes(n)
const surface=day?'#f3eee6':'#10151b',fg=day?'#171a1e':'#f9f7f2',rule=fg+'38'
const timeA=t*.78+mx*.0013, sway=S(timeA), amount=.45+f
const dots=(total,drawPoint)=>{for(let i=0;i<total;i++)drawPoint(i)}
const line=(X,Y,A,B,ink1=rule,lw=1)=>path([[X,Y],[A,B]],ink1,lw)
const shape=(pts,fill)=>path(pts,fill,1,true)
const oval=(X,Y,A,B,angle,color)=>{
 c.fillStyle=color;c.beginPath();c.ellipse(X,Y,A,B,angle,0,T);c.fill()
}
const label=(str,X,Y,size,width,weight=550,col=fg)=>{
 c.fillStyle=col;c.font=font(size,weight);c.textAlign='left';c.textBaseline='middle'
 c.fillText(str,X,Y,width)
}
const masked=(X,Y,A,B,r,fn)=>{
 c.save();box(X,Y,A,B,r,null);c.clip();fn();c.restore()
}
const option=(i,X,Y,A,B)=>{
 const on=i===selected
 box(X-A/2,Y-B/2,A,B,B/2,on?fg:surface,fg+'66')
 type(items[i],X,Y,21,on?surface:fg,A-29,570)
 if(on)disc(X-A/2+14,Y,4,k)
 hotspot(i,X,Y,A,B)
}
const headline=()=>{
 label(heading,-436,-225,59,847,580)
 line(-435,-163,435,-163)
}
const baseline=()=>{
 dots(3,i=>option(i,-308+i*176,215,159,57))
}
const stacked=()=>{
 label(heading,-436,-211,54,421,630)
 dots(3,i=>{
  const Y=-88+i*97,on=i===selected
  line(-435,Y-48,-45,Y-48)
  label(items[i],-433,Y,32,297,on?690:450)
  if(on)disc(-70,Y,11+1.5*sway,k)
  else line(-84,Y,-61,Y,fg,2)
  hotspot(i,-241,Y,379,78)
 })
 line(-435,155,-45,155)
 label(note,-435,215,23,415,470)
}
const footer=()=>{
 label(note,-435,215,27,398,500)
 dots(3,i=>option(i,52+i*155,215,142,55))
}
box(-w/2,-h/2,w,h,0,surface)
c.lineJoin='round'
switch(n){
 case 0:{
  stacked()
  const X=241,Y=2
  disc(X+7,Y+13,211,'#36170a24');disc(X,Y,211,'#fffdf8')
  disc(X,Y,173,'#ede6de');disc(X,Y,168,'#fffdf9')
  const food=['#973a45','#376043','#e5893b'][selected]
  dots(11,i=>{
   const a=i*T/11+timeA*.18,r=60+19*amount+18*S(i+timeA)
   const xx=X+C(a)*r,yy=Y+S(a)*r
   oval(xx+3,yy+4,42,26,a,'#30241932')
   oval(xx,yy,42,26,a,food);oval(xx,yy,36,21,a,k+'8c')
   oval(xx,yy,18,5,a+.93,'#395734')
  })
  dots(42,i=>disc(X+120*S(i)*rnd(i),Y+108*C(i)*rnd(i+6),1+2*rnd(i),i%2?'#fcdd7f':'#392b19'))
  break
 }
 case 1:{
  headline()
  const rooms=[[-430,-126,265,264],[-150,-126,350,264],[215,-126,215,264]]
  rooms.forEach(([X,Y,A,B],i)=>{
   const on=i===selected
   box(X,Y,A,B,3,on?soft:'#1d242d',on?k:rule)
   const arm=on?21+7*f:8
   line(X,Y,X+arm,Y,on?k:rule,5);line(X,Y,X,Y+arm,on?k:rule,5)
   masked(X,Y,A,B,0,()=>{
    if(on)disc(X+A/2+mx*.06,Y+130,(58+68*f)*(1+.09*sway),k+'22')
    dots(i===0?6:i===1?32:9,j=>{
     const cols=[3,8,3][i],xx=X+A*(.15+.7*(j%cols)/(cols-1)),yy=Y+56+floor(j/cols)*[88,34,48][i]
     if(i===2)disc(xx,yy,15+(j%2)*7,on?mid:rule)
     else box(xx-(i?7:20),yy-7,i?14:40,14,3,on?mid:rule)
    })
   })
   type(items[i],X+A/2,Y+B-43,25,fg,A-35)
   hotspot(i,X+A/2,Y+B/2,A-7,B-8)
  })
  type(note,0,212,37,k,804,510)
  break
 }
 case 2:{
  headline()
  for(let j=-6;j<=6;j++){
   line(-430,j*22,430,j*22,fg+'16')
   line(j*68,-133,j*68,133,fg+'16')
  }
  dots(140,i=>{
   const X=-418+rnd(i)*823,Y=-138+rnd(i+1)*275
   if(C(X*.014)+S(Y*.03)>-.6)disc(X,Y,1.7,fg+'4a')
  })
  const reach=[255,528,805][selected],arc=95+120*f,step=fract(timeA*.23)
  const route=q=>[-402+q*reach,72-arc*4*q*(1-q)]
  path(Array.from({length:81},(_,i)=>route(i/80)),k,3)
  for(const q of [0,1]){disc(...route(q),14,soft);disc(...route(q),6,k)}
  disc(...route(step),10,pale);disc(...route(step),22,soft)
  footer()
  break
 }
 case 3:{
  headline()
  dots(3,i=>{
   const X=-432+i*291,Y=14-i*(34+29*f)+(i===selected?5*sway:0)
   box(X,Y,277,183-Y,8,i===selected?k:'#e6dfd3')
   label('0'+(i+1),X+17,Y+37,29,196,450)
   label(items[i],X+17,141,33,247,690)
   hotspot(i,X+138,(183+Y)/2,264,168-Y)
  })
  label(note,-430,231,24,780,510)
  break
 }
 case 4:{
  stacked()
  const X=16,Y=-225,A=421,B=460
  masked(X,Y,A,B,200,()=>{
   box(X,Y,A,B,0,gradient(0,-220,0,155,[['#b8d4cb','#f5dec2','#91c2d4'][selected],k,pale]))
   disc(231+92*sway,-70,58,'#fffbdc')
   for(let j=0;j<5;j++){
    const horizon=[]
    for(let xx=X;xx<=X+A+6;xx+=4){
     const yy=2+46*j+(23+39*f)*S(xx*.014+j+sway*.22)+my*.016*j
     horizon.push([xx,yy])
     if(selected===0&&xx%20===0)horizon.push([xx+6,yy-48*rnd(xx+j)])
    }
    shape([...horizon,[450,260],[10,260]],['#284a40','#b76c43','#36678c'][selected]+['50','78','99','bb','ff'][j])
   }
   if(selected===2)for(let j=0;j<17;j++)line(12,88+j*9,445,88+j*9,'#ffffff47')
  })
  break
 }
 case 5:{
  stacked()
  const X=223,Y=5
  dots(3,j=>{
   const i=2-j,r=74+i*(45+25*f)
   disc(X,Y,r,i===selected?k+'44':surface)
   c.lineWidth=1.6;c.strokeStyle=i===selected?k:rule;c.stroke()
   dots(16,z1=>disc(X+r*C(z1*T/16),Y+r*S(z1*T/16),2,fg+'70'))
  })
  const radius=74+selected*(45+25*f)
  disc(X,Y,10,k);disc(X+radius*C(timeA),Y+radius*S(timeA),8,pale)
  line(X,Y,X+radius*C(timeA),Y+radius*S(timeA),k,2)
  break
 }
 case 6:{
  headline()
  dots(3,i=>{
   const X=(i-1)*277,on=i===selected
   c.save();c.translate(X,17);c.rotate(on ? .11*amount*sway:0)
   box(-115,-141,230,274,1,on?dark:'#d6d2c9')
   masked(-114,-140,228,207,0,()=>{
    for(let j=0;j<20;j++){
     const col=j%2?k:on?pale:dark
     if(i===0)box(-123,-126+j*10,145+64*C(timeA+j*.37),8,0,col)
     if(i===1)disc(0,-42,(20-j)*6,col)
     if(i===2)box((j%5-2)*43-17,floor(j/5)*44-121,34,34,2,j%3?k:col)
    }
   })
   type(items[i],0,99,28,on?pale:fg,180)
   hotspot(i,0,0,218,264);c.restore()
  })
  type(note,0,223,34,fg,817,490)
  break
 }
 case 7:{
  headline()
  const peak=62+67*f,offset=mx*.015+timeA*2
  dots(48,i=>{
   const X=-426+i*18.1
   const zone=i<16?0:i<32?1:2
   const value=72+peak*(1+.54*C(i*.31)+.24*S(i*.9+offset))*.91
   box(X,138-value,12,value,6,zone===selected?k:'#4a515a')
  })
  footer()
  break
 }
 case 8:{
  stacked()
  for(const i of [(selected+1)%3,(selected+2)%3,selected]){
   c.save();c.translate(230,9)
   c.rotate((i-selected)*(.09+.083*f)+sway*.046)
   box(-147,-200,294,400,6,[k,'#e3c08b','#a4c9fa'][i],'#282335')
   masked(-146,-198,292,309,5,()=>{
    dots(16,j=>{
     if(i===0)oval(0,-121+j*14,74+32*S(j*.44+timeA),33,0,j%2?surface:pale)
     if(i===1)line(-133+j*18,-200,128-j*17,110,surface,6)
     if(i===2)box(-126+j*16,-40-76*abs(S(timeA+j*.46)),8,155*abs(S(timeA+j*.46))+8,4,surface)
    })
   })
   type(items[i],0,151,44,dark,249)
   c.restore()
  }
  break
 }
 case 9:{
  stacked()
  for(let j=-11;j<=11;j++)for(let i=-10;i<=10;i++){
   const q=i/10,r=j/11
   const inside=[q*q+r*r<.7+.46*r,abs(r)<.94&&abs(q)<.84*(1-r*r)&&q*r<.16,abs(q)<.86&&r>abs(q)-.93&&r<.87][selected]
   if(!inside)continue
   const a=.6*S(i*.43+j*.4+timeA)
   disc(222+19*i+a*5,17*j+a*10,(3.8+3*f)*(1+a*.44),i===0?pale:k)
  }
  break
 }
 case 10:{
  headline()
  const way=q=>[-305+610*q,42-(40+90*f)*S(q*PI)]
  path(Array.from({length:91},(_,j)=>way(j/90)),fg+'65',3)
  disc(...way(fract(timeA*.22)),10,k)
  dots(3,i=>{
   const [X,Y]=way(i/2)
   disc(X,Y,49,selected===i?k:surface);c.lineWidth=2;c.strokeStyle=fg;c.stroke()
   type(String(i+1),X,Y,30,fg,60,500)
   type(items[i],X,Y+83,24,fg,256,650)
   hotspot(i,X,Y+14,210,160)
  })
  line(-430,172,430,172)
  type(note,0,223,35,fg,780,500)
  break
 }
 case 11:{
  stacked()
  const X=227,Y=30,spread=(16+40*f)*([.3,.7,1][selected]+.1*sway)
  const timber=gradient(X-165,0,X+166,0,['#764427',k,'#804220'])
  for(const i of [-1,1]){
   const leg=X+i*(93+spread)
   line(leg,Y,leg+i*19,Y+173,timber,18)
   line(leg-i*32,Y,leg-i*22,Y+126,'#75462b',13)
   line(leg-i*30,Y,leg-i*30,Y-171-spread,timber,12)
  }
  box(X-136,Y-24-spread*.38,272,39,14,timber)
  box(X-135,Y-211-spread*.72,270,74,24,timber)
  dots(8,i=>line(X-107,Y-198+i*6-spread*.72,X+107,Y-191+i*6-spread*.72,'#5839235c'))
  break
 }
 case 12:{
  headline()
  const X=-230
  disc(X,8,144,'#30313c')
  dots(20,i=>{
   disc(X,8,138-i*4,(i%2)?'#13161f':'#252830')
  })
  disc(X,8,57,k)
  type(items[selected],X,8,23,dark,96,700)
  disc(X+42*C(timeA),8+42*S(timeA),5,dark)
  for(let i=0;i<57;i++){
   const height=10+abs(S(i*.32+timeA)*C(i*(.7+selected*.19)))*(41+69*f)
   box(-28+8*i,8-height,4,height*2,2,i<28+20*sway?k:rule)
  }
  footer()
  break
 }
 case 13:{
  headline()
  const route=q=>[-337+674*q,-24+(35+65*f)*S(q*T)]
  const tracks=Array.from({length:121},(_,i)=>route(i/120))
  path(tracks,k,9);path(tracks,surface,4)
  dots(53,i=>{
   const [X,Y]=route(i/52)
   line(X,Y-8,X,Y+8,k,1.5)
  })
  dots(3,i=>{
   const [X,Y]=route(i/2)
   disc(X,Y,24,fg);disc(X,Y,16,selected===i?k:surface)
   type(items[i],X,Y+147,28,fg,231)
   hotspot(i,X,Y+146,224,60)
  })
  const q=clamp(selected*.5+.12*sway,.05,.95),[X,Y]=route(q)
  c.save();c.translate(X,Y);c.rotate(Math.atan2((35+65*f)*T*C(q*T),674))
  box(-45,-16,90,32,12,k);dots(4,i=>box(-34+i*18,-7,12,10,3,dark))
  c.restore()
  type(note,0,221,30,k,800,500)
  break
 }
 case 14:{
  stacked()
  const peak=106+43*f,wide=172+35*sway
  for(let i=-12;i<=12;i++){
   const X=226+wide*i/12,Y=peak+24*C(i/5)
   const A=226+(selected===2?59:wide)*i/12,B=-149+13*C(i/5)
   if(selected===2){
    const step=wide/12
    shape([[X,Y],[A,B],[A+59/12,B],[X+step,Y]],i%2?k:'#c76d36')
   }else{
    line(X,Y,A,B,selected===0?rule:k,selected===0?1:5)
    if(selected===0&&i%3===0)disc(A,B,4,fg)
   }
  }
  if(selected===2){oval(226,peak,wide+12,22,0,'#653517');oval(226,peak,wide,16,0,pale)}
  else{line(27,-181,427,-181,fg);line(27,214,427,214,fg)}
  break
 }
 case 15:{
  headline()
  for(let i=0;i<3;i++){
   const X=(i-1)*273,Y=6
   if(i<2)line(X,Y,X+273,Y,mid,3)
   dots(9,j=>{
    const a=j*T/9+timeA*(.18+i*.04)
    const radius=(i===selected?86:67)+f*32+10*C(j+timeA)
    const ax=X+radius*C(a),ay=Y+radius*S(a)
    line(X,Y,ax,ay,rule,1.5);disc(ax,ay,j%3===0?10:5,i===selected?k:fg)
   })
   disc(X,Y,55,i===selected?k:surface)
   type(items[i],X,Y,20,i===selected?dark:fg,94)
   hotspot(i,X,Y,212,216)
  }
  type(note,0,221,34,fg,790,510)
  break
 }
 case 16:{
  stacked()
  box(23,-217,412,434,30,'#51382b');box(37,-203,384,406,24,'#291e19')
  const total=[1,9,3][selected]
  dots(total,i=>{
   const X=229+(total===9?(i%3-1)*(95+20*f):total===3?(i-1)*(92+21*f):0)
   const Y=(total===9?floor(i/3)-1:0)*106+5*S(timeA+i)
   c.save();c.translate(X,Y);c.rotate((total===3?-.08:-.33)+.05*sway)
   const A=[136+17*f,44,40][selected],B=[120,44,165][selected]
   oval(6,7,A,B,0,'#170e09')
   oval(0,0,A,B,0,gradient(-A,-B,A,B,[k,'#d78439','#804322']))
   for(let j=-1;j<=1;j++)oval(0,j*B*.44,A*.65,B*.057,-.31,'#ffdfaa')
   c.restore()
  })
  dots(4,i=>path(Array.from({length:16},(_,j)=>[122+i*65+7*C(j*.5+timeA),-157-j*6]),'#fff9dd70',2))
  break
 }
 case 17:{
  headline()
  dots(3,i=>{
   const on=selected===i,X=-410+283*i,Y=-94-(on?19+25*f+8*sway:0)
   box(X+5,Y+8,254,199,20,'#0006')
   box(X,Y,254,199,20,on?k:'#252b38',on?pale:rule)
   for(let j=0;j<=i;j++){
    disc(X+48+20*j,Y+46,22,on?dark:k)
    disc(X+48+20*j,Y+46,19,on?k:'#252b38')
   }
   label(items[i],X+21,Y+148,32,212,640,on?dark:fg)
   hotspot(i,X+127,Y+99,246,192)
  })
  type(note,0,211,34,fg,792,500)
  break
 }
 case 18:{
  headline()
  const X=-140,Y=-11+S(t*7)*selected*2
  const progress=fract(timeA*.5)
  for(let i=0;i<44;i++){
   const xx=-428+((i-progress+44)%44)*19.5,r=selected===0?0:5+14*f
   line(xx,127,xx+20,127-r*rnd(i),selected===2?fg:k,selected?6:2)
   if(selected===2)disc(xx,141,9,fg)
  }
  disc(X,Y,129,k);disc(X,Y,111,surface)
  dots(24,j=>line(X,Y,X+111*C(j*T/24-timeA),Y+111*S(j*T/24-timeA),fg+'99',2))
  disc(X,Y,16,pale)
  dots(28,i=>{
   const u=fract(t*.9+i/28)
   disc(X+93+u*345,108-u*(1-u)*rnd(i)*390*amount,1+4*rnd(i),selected===2?pale:k)
  })
  footer()
  break
 }
 case 19:{
  stacked()
  for(let i=0;i<3;i++){
   const X=228,Y=(1-i)*(71+42*f)+(i===selected?-16+5*sway:0)
   const floorPoints=[[X-198,Y],[X-9,Y-85],[X+198,Y],[X+9,Y+85]]
   shape(floorPoints.map(([a,b])=>[a,b+12]),'#504034')
   shape(floorPoints,i===selected?k:'#dfd7c9')
   path([...floorPoints,floorPoints[0]],fg,1.5)
   line(X-118,Y-35,X+81,Y+53,fg,1.5)
   line(X+122,Y-29,X+15,Y+20,fg,1.5)
   if(i===selected)disc(X+53,Y-21,11,fg)
  }
  break
 }
}
    })(id-600)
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