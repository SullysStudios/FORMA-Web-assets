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
    "id": 502,
    "tint": "#ddd3bd",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "Between tides|Chapter seven|R. Moore",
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












  /* collection 500 */
  if (id>=500 && id<520) {
    (function renderSection(n){
// Screen coordinates are local to the glass. Each panel accepts a user image.
const slide = ease(clamp(active ? .5+mx/900 : .5+.48*S(t*.9)))
const rise = ease(clamp(active ? .5-my/550 : .5+.49*C(t*1.1)))
const phase = t+.23*S(t*.8)
const black = '#0a0b10', grey = '#636773', white = '#fbfaf6'
const shell = (X,A) => gradient(X,0,X+A,0,['#292b35',white,'#656773','#18191e','#454750','#cdced4','#343844'])
function at(X,Y,angle,fn){
  c.save();c.translate(X,Y);c.rotate(angle);fn();c.restore()
}
function ring(X,Y,r,start,length,colour,width){
  c.beginPath();c.arc(X,Y,r,start,start+length)
  c.strokeStyle=colour;c.lineWidth=width;c.stroke()
}
function glow(X,Y,r,colour){
  const light=c.createRadialGradient(X,Y,0,X,Y,r)
  light.addColorStop(0,colour);light.addColorStop(1,colour.slice(0,7)+'00')
  disc(X,Y,r,light)
}
function hardware(A,B,R){
  box(-A/2-6,-B/2+5,A+12,B+7,R+5,'#05060990')
  box(-A/2-5,-B/2-5,A+10,B+10,R+5,shell(-A/2,A))
  box(-A/2,-B/2,A,B,R,black,'#e9e9fc69')
}
function panel(i,A,B,R,art,overlay){
  c.save()
  box(-A/2,-B/2,A,B,R,black)
  c.clip()
  if(!photo(i,-A/2,-B/2,A,B))art()
  const sheen=gradient(-A/2,-B/2,A/2,B/2,['#ffffff18','#ffffff04','#ffffff00','#ffffff08'])
  box(-A/2,-B/2,A,B,0,sheen)
  if(overlay)overlay()
  c.restore()
}
function landscape(A,B,seed){
  box(-A/2,-B/2,A,B,0,gradient(0,-B/2,0,B/2,[k,white,grey]))
  disc(A*.23,-B*.21,B*.12,white)
  for(let j=0;j<5;j++){
    const points=[[-A/2,B/2]]
    for(let r=0;r<=90;r++){
      const a=r/90
      const u=seed+j+a*7+.08*S(phase*.4+j)+mx*.0004*j
      const v=.105*S(1.3*u+j)+.043*C(2.1*u)+.02*S(7*u)+.018*rnd(r+j*54)
      points.push([A*(a-.5),B*(-.07+j*.104+v)])
    }
    points.push([A/2,B/2])
    path(points,['#7e8292','#555867','#343743','#1d202a','#0e1118'][j],1,true)
  }
}
function levels(X,Y,A,B,count){
  for(let j=0;j<count;j++){
    const height=B*(.2+.78*abs(S(phase*2+j*.47)*C(j+phase*.9)))
    box(X+j*A/count,Y-height/2,A/count*.56,height,4,j/count<slide?k:'#ffffff58')
  }
}
function map(A,B){
  box(-A/2,-B/2,A,B,0,'#242931')
  for(let j=-10;j<=10;j++){
    const r=j*41+20*slide
    path([[-A,r-A*.26],[A,r+A*.26]],'#fff2',j%3?2:6)
    path([[r+B*.26,-B],[r-B*.26,B]],'#fff2',j%3?2:6)
  }
  path([[-A*.4,B*.41],[-A*.3,-B*.14],[A*.26,-B*.08],[A*.35,-B*.38]],k,9)
  disc(A*.26,-B*.08,19,soft);disc(A*.26,-B*.08,10,white)
}
const second=words[1]||'',third=words[2]||''
glow(0,-30,458,k+'26')
c.lineCap='round';c.lineJoin='round'
c.rotate(mx*.000044)
switch(n){
  case 0:{
    const bend=(.1+.68*f)*(.08+.92*(1-slide))
    for(const side of [-1,1]){
      c.save();c.transform(C(bend),-side*.2*S(bend),0,.96,0,0)
      c.translate(side*182,24*S(bend))
      hardware(349,460,30)
      panel(side<0?0:1,328,438,24,()=>{
        if(side<0)landscape(328,438,2)
        else{
          box(-164,-219,328,438,0,white)
          type(third,0,-148,18,black,239)
          type(text,0,-46,49,black,276,540)
          type(second,0,10,21,black,264)
          for(let j=0;j<8;j++)box(-122,67+j*10,j===7?119:243,3,2,'#34374268')
        }
      })
      c.restore()
    }
    box(-7,-211,14,433,7,shell(-7,14))
    break
  }
  case 1:{
    c.rotate(-.14+.11*slide)
    box(-96,-277,192,554,47,k)
    for(let i=-4;i<=4;i++)for(const side of [-1,1])box(i*19-3,side*222-27,6,53,4,black+'55')
    box(165,-84,36,74,11,shell(165,36),grey)
    hardware(349,391,103)
    panel(0,314,355,91,()=>{
      for(let j=0;j<3;j++){
        const r=123-j*21
        ring(0,-11,r,0,T,'#1e2027',10+f*9)
        ring(0,-11,r,-PI/2,T*(.38+.13*j+.28*slide),[k,white,'#808892'][j],10+f*9)
      }
      type(second,0,-14,40,white,136)
      type(text,0,25,17,k,120)
      type(third,0,141,17,white,130)
    })
    break
  }
  case 2:{
    c.rotate(-.105+slide*.11)
    hardware(422,521,22)
    panel(0,378,451,5,()=>{
      box(-189,-226,378,452,0,k)
      type(second,0,-169,16,black,308)
      type(text,0,-94,38,black,320,550)
      type(third,0,-49,19,black,308)
      for(let j=0;j<15;j++)box(-145,-8+j*13,j%6===5?150:290,3,1,'#10101875')
    },()=>{
      const curl=32+slide*(82+f*165)
      path([[189-curl,226],[189,226-curl],[189,226]],black,1,true)
      path([[189-curl,226],[189,226-curl],[189-.86*curl,226-.86*curl]],gradient(155-curl,182,189,226,[grey,white,grey]),1,true)
    })
    break
  }
  case 3:{
    hardware(854,323,59)
    panel(0,816,287,44,()=>{
      for(const side of [-1,1]){
        ring(side*271,0,103,PI*.77,PI*1.46,'#333642',11)
        ring(side*271,0,103,PI*.77,PI*(.84+side*.43*slide),k,11)
        type(side<0?third:second,side*271,8,36,white,147)
      }
      for(let lane=-1;lane<=1;lane++){
        const road=[]
        for(let j=0;j<=45;j++){
          const a=j/45
          road.push([(slide-.5)*96+(37+f*26)*S(phase*1.4-a*4)*(1-a)+lane*71*a,-53+178*a*a])
        }
        path(road,lane?'#595d69':k,lane?3:8)
      }
      type(text,0,-100,24,white,247)
      path([[0,61],[-13,92],[0,85],[13,92]],white,1,true)
    })
    break
  }
  case 4:{
    box(-429,-171,858,342,85,gradient(-380,-125,357,159,[white,k,k,grey]),white)
    hardware(560,318,19)
    for(const d of [-1,1]){
      const X=d*351
      disc(X,d*76,47,black);disc(X,d*76,32,grey);disc(X,d*76,26,black)
      for(let j=0;j<4;j++)disc(X+34*C(j*PI/2),-d*63+34*S(j*PI/2),16,black)
    }
    panel(0,532,289,7,()=>{
      landscape(532,292,5)
      for(let j=0;j<7;j++)box(-300+93*j-93*fract(phase*.59),89,82,39,6,k)
      const jump=(active?rise:abs(S(t*2)))*(59+78*f)
      box(-84,51-jump,38,38,7,white)
      disc(-57,63-jump,4,black)
      type(text,-142,-95,25,black,195);type(third,174,-95,22,black,119)
    })
    break
  }
  case 5:{
    c.rotate(-.08)
    hardware(342,420,37)
    at(0,-81,0,()=>panel(0,303,217,19,()=>{
      box(-152,-109,304,218,0,k)
      type(text,0,-64,21,black,240)
      type(third,0,0,53,black,240)
      type(second,0,64,20,black,240)
    }))
    const drop=65+(1-rise)*(72+f*91)
    box(-139,48,278,21,7,grey)
    box(-123,59,246,drop,1,white)
    c.clip()
    type(second,0,94,17,black,182)
    for(let j=0;j<9;j++)box(-95,124+j*9,188,3,0,'#15161a55')
    for(let j=0;j<74;j++)box(-98+j*2.6,216,1+rnd(j)*1.3,31,0,black)
    break
  }
  case 6:{
    hardware(393,527,[190,190,32,32])
    panel(0,370,502,[183,183,21,21],()=>{
      box(-185,-251,370,502,0,gradient(-193,-220,105,200,[grey,'#252733',black]))
      type(text,0,-65,69,white,287,320);type(second,0,0,25,k,234)
      type(third,0,142,42,white,157)
      ring(0,142,69,0,T,soft,4)
    },()=>at(-244+488*slide,0,.36,()=>box(-87,-390,83+f*169,780,0,'#ffffff14')))
    break
  }
  case 7:{
    hardware(700,458,37)
    const paint=()=>{if(!photo(0,-331,-210,662,420))landscape(662,420,4)}
    panel(0,662,420,24,paint,()=>{
      const X=330*(slide-.5),Y=145*(.5-rise)
      c.save();disc(X,Y,107,black);c.clip()
      c.translate(X,Y);c.scale(1.25+f*1.65,1.25+f*1.65);c.translate(-X,-Y)
      paint();c.restore();ring(X,Y,108,0,T,white,5)
    })
    break
  }
  case 8:{
    c.rotate(-.075)
    box(-162,-255,324,510,31,shell(-162,324))
    box(-158,-251,316,502,29,ivoryColour(),white)
    function ivoryColour(){return gradient(-160,-242,162,252,[white,'#b7bac4',white])}
    at(0,-120,0,()=>panel(0,280,222,14,()=>{
      type(text,0,-59,33,white,241)
      type(second,0,-20,18,k,232)
      levels(-117,39,234,72,39)
    }))
    disc(0,115,108,white);disc(0,115,48,grey);disc(0,115,45,black)
    ring(0,115,84,-PI*.5,T*(.06+.9*slide),k,8)
    disc(84*S(slide*T*(.4+f*.6)),115-84*C(slide*T*(.4+f*.6)),10,black)
    break
  }
  case 9:{
    for(const side of [-1,1])at(side*(128+(56+f*109)*slide),-side*14,side*(.12+.09*slide),()=>{
      hardware(245,469,45)
      panel(side<0?0:1,226,448,36,()=>{
        if(side<0)landscape(226,448,1)
        else{
          box(-113,-224,226,448,0,k)
          for(let j=0;j<19;j++)ring(0,-27,19+j*8,.11*j+phase*.3,PI,black,5)
        }
        type(side<0?text:second,0,118,35,side<0?white:black,197)
        type(third,0,160,16,side<0?white:black,180)
      })
      box(-39,-211,78,15,13,black)
    })
    break
  }
  case 10:{
    at(0,-79,0,()=>{
      hardware(663,350,21)
      panel(0,636,323,8,()=>{
        landscape(636,323,4)
        type(text,0,64,48,white,430,520);type(second,0,113,20,k,296)
      })
    })
    c.transform(1,0,-.18,.74,11,184)
    hardware(688,158,22)
    for(let j=0;j<15;j++){
      const X=-297+42*j
      const amount=(.52+.48*S(phase*3+j*4))*(.45+f*.55)
      const height=floor(9*amount)
      for(let r=0;r<9;r++)box(X-13,-4-7*r,26,4,1,r<=height?k:'#292b34')
      disc(X,37,15,grey);disc(X,35,12,black)
      at(X,35,amount*PI+slide,()=>path([[0,-13],[0,-4]],white,3))
    }
    break
  }
  case 11:{
    hardware(870,246,26)
    panel(0,835,212,11,()=>{
      type(text,-204,-33,48,k,366,630)
      type(third,238,-22,75,white,248,610)
      box(-415,43,830,62,0,k)
      const shift=335*fract(t*(.15+f*.2)+slide*.5)
      for(let j=-2;j<4;j++)type(second,j*335-shift,72,27,black,268)
      for(let j=-100;j<102;j+=4)path([[-418,j],[418,j]],'#00000038',1)
    })
    break
  }
  case 12:{
    c.rotate(-.06)
    hardware(673,432,34)
    const lineAt=u=>[-206+u*385,43+59*S(4*PI*u)]
    panel(0,642,402,19,()=>{
      box(-321,-201,642,402,0,white)
      type(text,-191,-157,24,black,208)
      type(second,196,-157,17,black,175)
      for(let j=0;j<6;j++)disc(-271,-57+j*36,12,j===1?k:grey)
      for(let j=0;j<slide*100;j++)path([lineAt(j*.01),lineAt((j+1)*.01)],k,(12+f*37)*(.74+.25*C(j*.19)))
    })
    const [X,Y]=lineAt(slide)
    at(X,Y,.78,()=>{
      path([[0,0],[-12,-26],[12,-26]],grey,1,true)
      box(-12,-244,24,219,9,shell(-12,24))
    })
    break
  }
  case 13:{
    at(-134,0,-.08,()=>{
      hardware(264,486,47)
      panel(0,244,466,40,()=>{
        map(244,466)
        box(-103,121,206,85,20,black)
        type(text,0,148,23,white,184)
        type(second,0,179,17,k,174)
      })
    })
    at(180,12,.09,()=>{
      box(-65,-210,130,420,39,k)
      hardware(226,257,70)
      panel(1,204,231,59,()=>{
        map(204,231)
        box(-82,47,164,50,20,black)
        type(third,0,72,21,white,142)
      })
    })
    const transfer=slide*(.5+f*.5)
    glow(-80+320*transfer,-57-120*S(PI*transfer),60,k)
    disc(-80+320*transfer,-57-120*S(PI*transfer),11,white)
    break
  }
  case 14:{
    box(-133,-211,260,100,23,shell(-133,260))
    box(-331,-164,662,369,35,gradient(-290,-143,314,178,['#43434d',black]),grey)
    at(-62,10,0,()=>{
      hardware(474,326,10)
      panel(0,447,301,4,()=>landscape(447,301,8),()=>{
        const r=23+f*35
        const X=215*(slide-.5),Y=102*(.5-rise)
        box(X-r,Y-r,r*2,r*2,3,null,'#bcfc99')
        disc(X,Y,3,'#bcfc99')
        type(second,-156,123,17,white,104)
        type(third,142,123,17,white,119)
      })
    })
    disc(248,35,61,grey);disc(248,35,54,black);disc(248,35,29,grey)
    for(let j=0;j<3;j++)disc(207+37*j,-93,14,grey)
    break
  }
  case 15:{
    hardware(237,512,62)
    panel(0,211,477,52,()=>{
      for(const side of [1,-1])at(0,-side*114,side===1?0:PI,()=>{
        type(side===1?text:second,0,-38,33,white,179)
        levels(-81,33,165,((side===1?slide:1-slide)*77+18)*(.4+.6*f),25)
      })
      box(-98,-23,196,46,17,k)
      type(third,0,0,17,black,166)
    })
    break
  }
  case 16:{
    const drop=223+(60+f*63)*(1-rise)
    const edge=-241+drop
    at(0,-241+drop*.5,0,()=>{
      hardware(686,drop,5)
      panel(0,673,drop-15,1,()=>{
        landscape(673,drop-15,12)
        type(text,0,drop*.2,54,white,558)
        type(second,0,drop*.2+47,20,k,413)
      })
    })
    path([[-40,190],[-333,edge],[333,edge],[40,190]],gradient(0,edge,0,208,[k+'0b',k+'6f']),1,true)
    box(-140,175,280,79,18,shell(-140,280))
    disc(0,211,34,black);glow(0,211,60,k);disc(0,211,14,white)
    break
  }
  case 17:{
    hardware(589,356,52)
    panel(0,538,306,26,()=>{
      box(-269,-153,538,306,0,gradient(0,-153,0,153,[black,'#293744']))
      type(text,-128,-90,21,k,220)
      type(second,-131,17,108,white,210,340)
      const angle=phase*(.76+1.4*f)+slide*PI
      at(115,-17,angle,()=>{
        for(let j=0;j<8;j++){
          c.rotate(PI/4)
          path([[0,-97],[0,-84]],grey,3)
        }
        path([[0,-76],[21,23],[0,9],[-21,23]],k,1,true)
      })
      type(third,115,112,19,white,213)
      for(let j=0;j<4;j++)ring(-253+j*71,128,38,PI+.14,PI*.9,k,4)
    })
    break
  }
  case 18:{
    at(0,-28,0,()=>{
      hardware(680,410,22)
      panel(0,654,378,12,()=>{
        const split=-140+(147+f*132)*slide
        type(second,-247,-152,19,k,124)
        type(third,221,-152,19,k,136)
        for(let j=0;j<18;j++){
          const len=(split+238)*(.36+.57*rnd(j+1))
          box(-295+12*(j%4),-112+j*15,len,6,3,j%5?'#ffffff50':k)
        }
        const width=302-split
        at(split+width/2,18,0,()=>panel(1,width,276,7,()=>{
          landscape(width,276,2)
          type(text,0,82,30,white,width*.83)
        }))
        path([[split-11,-120],[split-11,155]],k,3)
      })
    })
    box(-386,182,772,32,[3,3,36,36],shell(-386,772),white)
    box(-73,182,146,13,7,grey)
    break
  }
  case 19:{
    const step=38+rise*(57+f*107)
    c.transform(.89,-.17,.33,.76,0,0)
    at(-step,34,0,()=>{
      hardware(242,464,39)
      box(-88,-186,176,195,10,grey)
      box(-88,27,176,149,12,'#25272d',k)
      for(let j=0;j<3;j++)disc(-61+64*j,-157,23,black)
      type(third,0,98,22,k,145)
    })
    at(0,0,0,()=>{
      hardware(226,452,40)
      panel(0,210,434,35,()=>{
        landscape(210,434,6)
        type(text,0,131,32,white,184)
        type(second,0,171,16,k,189)
      })
    })
    at(step,-34,0,()=>{
      box(-114,-224,228,448,40,gradient(-103,-226,127,224,['#ffffff88','#ffffff16',k+'65']),white)
      box(-34,-209,68,17,12,black)
    })
    break
  }
}
    })(id-500)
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