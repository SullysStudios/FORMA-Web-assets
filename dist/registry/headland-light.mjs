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
    "id": 401,
    "tint": "#ffbd71",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "",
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







  /* collection 400 */
  if (id>=400 && id<420) {
    (function renderSection(n){
// A distant painted sky, a moving middle ground and a dark foreground.
const pan = mx * .12 + 13*S(t*.21)
const rise = my*.08 + 6*C(t*.32)
const deep = '#0a1021'
const sea = '#142543'
const white = '#fff6df'
const L = Math.max(w/2+140,740)
const B = Math.max(h/2+60,390)
const poly = (pts,col)=>path(pts,col,1,true)
const rect = (x0,y0,width,height,col)=>{
 c.fillStyle=col
 c.fillRect(x0,y0,width,height)
}
function shine(X,Y,radius,col){
 const light = c.createRadialGradient(X,Y,0,X,Y,radius)
 light.addColorStop(0,col)
 light.addColorStop(1,col.slice(0,7)+'00')
 disc(X,Y,radius,light)
}
function sky(top,bottom,lightX,lightY,r){
 rect(-L,-B,L*2,B*2,gradient(0,-320,0,150,[top,bottom]))
 shine(lightX,lightY,330,k+'77')
 if(r)disc(lightX,lightY,r,white)
}
function stars(count){
 for(let i=0;i<count;i++){
  const X=(rnd(i+30)-.5)*1380+pan*.3
  const Y=rnd(i+130)*430-350+rise*.45
  disc(X,Y,.3+rnd(i*23)*1.35,'#ffffff'+(S(i+t*1.3)>.35?'de':'65'))
 }
}
function ridge(j,Y,height,col){
 const points=[]
 for(let i=0;i<=90;i++){
  const X=L*(i/45-1)
  const a=(X-pan*j*.42)/120+j*16
  points.push([X,Y+rise*j*.25-height*(.27+.38*C(a)+.27*S(2.3*a)+.08*C(7*a)+rnd(i+23*j)*.07)])
 }
 poly([...points,[L,B],[-L,B]],col)
}
function water(level,reflection,colour){
 rect(-L,level,L*2,B-level,gradient(0,level,0,310,[colour,deep]))
 for(let i=0;i<145;i++){
  const q=rnd(i+200)
  const X=i%3?(rnd(i+45)-.5)*1350:reflection+(rnd(i*3)-.5)*(60+q*270)
  const Y=level+4+q*(335-level)
  rect(X+11*S(t*1.15+i),Y,4+q*(6+39*rnd(i+9)),1+q,i%3?'#eaffe629':k+'88')
 }
}
function birds(X,Y,num){
 for(let i=0;i<num;i++){
  const bx=X+i*35+29*S(.6*t+i*.25)
  const by=Y+20*C(i*.84+t*.32)
  const wing=6*C(t*3.5+i)
  path([[bx-9,by-wing],[bx,by],[bx+9,by-wing]],deep,2)
 }
}
function city(offset,base,width,height,col){
 for(let i=-28;i<=28;i++){
  const X=i*width+offset
  const Y=base-height*(.16+rnd(i+42)*.87)
  rect(X,Y,width-2,base-Y,col)
  for(let row=Y+10;row<base;row+=15)
   for(let j=5;j<width-4;j+=10)
    if(rnd(j+row+87*i)>.71)rect(X+j,row,4,6,rnd(i+j)>.52?k+'92':'#dce8ff65')
 }
}
function station(X,Y,s,col){
 c.save()
 c.translate(X,Y)
 c.scale(s,s)
 rect(-48,-59,96,59,col)
 poly([[-62,-56],[0,-95],[62,-56]],col)
 rect(23,-88,12,30,col)
 rect(-28,-41,19,24,white)
 rect(10,-41,19,24,white)
 c.restore()
}
c.lineJoin='round'
switch(n){
 case 0:{
  sky('#080a28','#705c94',-153+pan,-80,0)
  stars(140)
  c.save()
  c.translate(-168+pan*.6,-75+rise)
  c.rotate(.028*t)
  for(let i=0;i<96;i++){
   const a=rnd(i+52)*T
   c.beginPath()
   c.arc(0,0,17+3.2*i,a,a+.12+f*rnd(i)*.8)
   c.strokeStyle=i%3?'#e7eaff45':k+'86'
   c.lineWidth=i%9?1:2.5
   c.stroke()
  }
  c.restore()
  ridge(1,150,140,'#393659')
  ridge(2,216,120,'#1d2043')
  c.save()
  c.translate(186+pan,130+rise)
  disc(0,0,95,deep)
  c.save()
  c.rotate(-.63+S(.35*t)*.18+my*.0006)
  rect(-14,-155,29,105,deep)
  rect(-17,-153,35,6,k)
  rect(-5,-93,9,88,k+'66')
  c.restore()
  rect(-108,-5,216,111,deep)
  rect(-109,0,218,3,k+'88')
  for(let i=-3;i<=3;i++)rect(i*24-6,20,13,7,i===2?white:k+'73')
  c.restore()
  ridge(3,257,72,deep)
  break
 }
 case 1:{
  const X=222+pan,Y=-69+rise
  sky('#0e1936','#cf7590',X,Y,0)
  stars(80)
  ridge(1,112,48,'#4d405f')
  water(105,X,'#385479')
  const beam=.2*S(t*.75)+my*.0007
  poly([[X,Y],[-L,Y+1000*beam-55-f*140],[-L,Y+1000*beam+55+f*140]],gradient(X,Y,-L,Y,[white+'af',k+'44',k+'00']))
  for(let i=0;i<3;i++)poly([[X-14-i*3,Y+i*50],[X+14+i*3,Y+i*50],[X+17+i*3,Y+50+i*50],[X-17-i*3,Y+50+i*50]],i===1?'#e15c46':white)
  rect(X-18,Y-14,36,24,deep)
  poly([[X-24,Y-14],[X,Y-31],[X+24,Y-14]],deep)
  rect(X-11,Y-9,22,13,white)
  shine(X,Y,64,k+'da')
  station(X+66,Y+150,.69,deep)
  poly([[X-148,305],[X-88,217],[X-70,107],[X-35,Y+135],[X+300,Y+126],[L,19],[L,B],[X-180,B]],deep)
  for(let i=0;i<4;i++)disc(-355+76*i,99,2,white)
  break
 }
 case 2:{
  sky('#ea9297','#ffe1a9',192+pan*.4,-131+rise,69)
  ridge(1,66,129,'#c8757c')
  ridge(2,113,81,'#824264')
  water(124,192,'#b66579')
  const X=-256+pan
  for(let i=0;i<3;i++){
   const Y=69-i*73,D=100-i*18
   rect(X-D*.47,Y-26,D*.94,75,'#46213b')
   for(let b=-2;b<=2;b++)rect(X+b*15-4,Y+3,8,23,white+'a6')
   poly([[X-D,Y-20],[X-D*.65,Y-18],[X,Y-68],[X+D*.65,Y-18],[X+D,Y-20],[X+D*.7,Y],[X-D*.7,Y]],deep)
  }
  rect(X-3,-190,6,67,deep)
  for(let i=-15;i<=15;i++){
   const X=i*24,Y=148-(55+65*f)*(1-(i/15)**2)+rise
   rect(X-2,Y-33,5,46,'#a42035')
   if(i<15){
    const next=148-(55+65*f)*(1-((i+1)/15)**2)+rise
    path([[X,Y],[X+24,next]],deep,18)
    path([[X,Y-30],[X+24,next-30]],'#db3c3b',7)
   }
  }
  for(const sign of [-1,1])disc(sign*480,520,381,deep)
  for(let i=0;i<55;i++)disc(rnd(i+3)*1160-580+45*S(i+t),fract(t*.068+rnd(92+i))*710-355,1+rnd(i)*4,'#fff1e4d9')
  break
 }
 case 3:{
  sky('#653857','#ffbb7a',90+pan*.4,-76+rise,69)
  ridge(1,142,95,'#f19666')
  for(let i=0;i<7;i++){
   const X=[-328,312,213,-175,434,-440,614][i]+pan*(.23+i*.22)
   const Y=80-(.4+f)*[181,192,107,67,246,289,310][i]+rise
   const D=25+10*i
   const pts=[[X-2*D,227],[X-D,Y+77],[X-D*.8,Y+7],[X+D*.47,Y],[X+D,Y+30],[X+D*1.3,Y+109],[X+D*2,224]]
   poly(pts,gradient(X-D,Y,X+D,Y,[i<3?'#a44e52':'#4a213b',k,'#e07b54']))
   poly([pts[0],pts[1],pts[2],[X+.08*D,Y+13],[X-D*.07,110],[X+15,219]],i<3?'#aa4944':'#702c39')
   for(let j=0;j<9;j++)rect(X-D*.7,Y+27+j*18,D*1.35,2,'#7121334a')
  }
  ridge(2,204,43,'#a44738')
  ridge(3,275,91,'#38182e')
  for(let i=0;i<65;i++)rect(fract(rnd(i)+t*.07)*1200-600,93+rnd(i+26)*116,8+rnd(i)*60,1.6,'#ffdeb969')
  birds(-70,-120,4)
  break
 }
 case 4:{
  sky('#295d83','#a6edd8',164,-49,46)
  water(56,165,'#31738a')
  for(let i=0;i<5;i++){
   const X=[-369,-108,323,52,-222][i]+pan*(.21+i*.22)
   const Y=59+i*i*5
   const D=.43+i*.19
   c.save()
   c.translate(X,Y)
   c.scale(D,D)
   poly([[-9,0],[-4,-192],[4,-192],[9,0]],white)
   rect(-10,-23,20,24,k)
   for(let j=0;j<11;j++)rect(-4+7*S(j+t),j*6+3,13,2,white+'66')
   c.translate(0,-192)
   c.rotate(t*(.36+.17*rnd(i+1))+i)
   for(let j=0;j<3;j++){
    c.rotate(T/3)
    poly([[-4,0],[-12,-35],[0,-90-f*70],[3,-43],[4,0]],white)
   }
   disc(0,0,9,sea)
   c.restore()
  }
  birds(180,-172,4)
  break
 }
 case 5:{
  sky('#07091d','#3a2553',100+pan,-55,0)
  stars(215)
  c.save()
  c.translate(pan, rise)
  c.rotate(-.21+my*.0006)
  function rings(start){
   for(let i=0;i<49;i++){
    const R=194+3*i
    c.beginPath()
    c.ellipse(0,0,R,R*(.12+.27*f),0,start,start+PI)
    c.strokeStyle=i>29&&i<34?'#ffffff10':i%5?k+'79':white+'cd'
    c.lineWidth=i%5?2:3
    c.stroke()
   }
  }
  rings(PI)
  disc(0,0,153,k)
  c.save()
  c.clip()
  for(let j=0;j<30;j++){
   const Y=-180+j*12
   const pts=[]
   for(let i=-15;i<=15;i++)pts.push([i*11,Y+18*C(i*.1)+3*C(i*.53+j+t*.54)])
   path(pts,j%3?'#984e9450':white+'65',3+rnd(j)*13)
  }
  rect(-170,-165,340,330,gradient(-140,-84,126,92,['#ffffff59','#31155320','#140e32de','#0d0a21']))
  c.restore()
  rings(0)
  c.restore()
  for(let i=0;i<24;i++)disc(430*C(i+t*.05),215*S(i+t*.05)+rise,2+rnd(i)*7,i%2?k:sea)
  break
 }
 case 6:{
  sky('#6880c2','#c3d3f1',-202,-165,47)
  ridge(1,17,140,'#8593c3')
  ridge(2,141,185,'#4e6287')
  ridge(3,240,146,sea)
  for(let j=0;j<2;j++){
   const wire=X=>-153+(1-(X/650)**2)*(36+120*f)+j*54+rise
   const pts=[]
   for(let i=-16;i<=16;i++)pts.push([i*50,wire(i*50)])
   path(pts,deep,3)
   const X=(fract(.33+t*.057)-.5)*1420*(j===1?1:-1)+pan
   const Y=wire(X)
   c.save()
   c.translate(X,Y)
   c.rotate(.038*S(2*t+j))
   rect(-3,0,6,39,deep)
   box(-48,31,96,72,17,k,deep)
   box(-44,39,88,39,10,sea)
   rect(-3,37,6,48,k)
   rect(-42,86,84,5,'#ffffff8f')
   c.restore()
  }
  break
 }
 case 7:{
  sky('#42838c','#ffe2a1',-110+pan*.5,-121,54)
  ridge(1,25,135,'#568475')
  ridge(2,73,97,'#396657')
  for(let j=0;j<11;j++){
   const pts=[]
   const Y=35+j*26
   for(let i=-40;i<=40;i++){
    const a=(i*20-pan*j*.12)/145
    pts.push([i*20,Y+rise+27*C(a+j*.43)+f*35*S(1.84*a+j*.23)])
   }
   poly([...pts,[800,B],[-800,B]],'#163f3a')
   path(pts,gradient(-470,0,400,0,['#4b9079',k,'#b0d797','#275849']),14+j*.8)
   path(pts,gradient(-400+170*S(t*.62),0,140,0,['#103e59',white,'#286a68']),7)
  }
  station(250+pan,45+rise,.54,deep)
  birds(-300,-160,5)
  break
 }
 case 8:{
  sky('#1d8b94','#072032',158,-279,0)
  for(let j=0;j<9;j++){
   const X=140+j*37+pan
   poly([[X,-340],[X+22,-340],[X-228+70*C(.6*t+j),266],[X-402,266]],gradient(0,-300,0,230,[k+'2a',k+'00']))
  }
  for(let j=0;j<38;j++){
   const X=fract(rnd(j)+t*.034)*1200-600
   const Y=195*rnd(j+90)-128+19*S(j+t)+rise
   const D=7+14*rnd(j+43)
   poly([[X-D,Y],[X,Y-D*.36],[X+D,Y],[X,Y+D*.36]],deep)
   poly([[X-D*.7,Y],[X-D*1.6,Y-D*.5],[X-D*1.6,Y+D*.5]],deep)
  }
  for(let i=0;i<43;i++){
   const X=rnd(i+7)*1240-620+pan
   const height=(120+abs(X)*.7)*(.3+rnd(i))
   const pts=[]
   for(let j=0;j<=22;j++)pts.push([X+j*(.6+f*1.8)*S(j*.28+i+.87*t),332-height*j/22])
   path(pts,i%3?'#082736':'#0f5254',3+9*rnd(i+10))
   if(!(i%3))for(let u=0;u<12;u++)disc(X+12*S(u+t),310-650*fract(u*.19+i+t*.045),1.5,k+'87')
  }
  break
 }
 case 9:{
  sky('#130c29','#833e77',-105,-63,72)
  stars(66)
  city(pan*.2,49,43,205,'#34284e')
  city(pan*.45,111,61,181,'#171534')
  const lane=(q,d)=>[pan-183+q*(276+mx*.22)+160*S(q*5)*f+d*(.22+q*2.6),41+320*q*q]
  const road=d=>Array.from({length:48},(_,i)=>lane(i/47,d))
  poly([...road(-96),...road(96).reverse()],deep)
  for(const d of [-93,0,93])path(road(d),k+'99',3)
  for(let i=0;i<76;i++){
   const q=fract(i*.618+t*(i%2?.25:-.19))
   const d=(i%2?1:-1)*(15+73*rnd(i+5))
   path([lane(q,d),lane(q+.034,d)],i%2?white:k,1+q*4)
  }
  break
 }
 case 10:{
  sky('#110e23','#85323a',pan,-40+rise,0)
  stars(66)
  ridge(1,158,165,'#402138')
  c.save()
  c.translate(pan,rise)
  poly([[-580,266],[-280,150],[-113,38],[-64,-44],[62,-44],[214,102],[L,273],[L,B],[-L,B]],gradient(0,-80,0,232,['#ba4b38','#301832',deep]))
  shine(0,-56,155,k+'ab')
  rect(-62,-48,123,7,white)
  for(let i=0;i<15;i++){
   const pts=[]
   for(let j=0;j<=16;j++)pts.push([(i-7)*6*(1+j*.37)+9*S(j*2+i),-39+j*15])
   path(pts,i%4?k+'62':k,1+3*rnd(i))
  }
  for(let i=0;i<126;i++){
   const q=fract(rnd(i)+t*.45)
   const X=(rnd(i+53)-.5)*335*q
   const Y=-47-(110+290*f)*q*(1-q)*(1+1.5*rnd(i+43))+66*q*q
   disc(X,Y,1+2*rnd(i),i%3?k:white)
  }
  c.restore()
  ridge(3,264,72,deep)
  break
 }
 case 11:{
  sky('#5d5586','#ffc98c',229+pan*.3,-75,89)
  for(let i=0;i<4;i++)ridge(i+1,134+i*53,140,['#bd7470','#91516a','#4e3452',deep][i])
  for(let i=0;i<5;i++){
   c.save()
   c.translate([373,-365,108,248,-148][i]+pan*(.36+.21*i),[75,-115,-202,-40,-64][i]+rise+14*S(t*.55+i))
   const D=(.27+i*.2)*(.68+.62*f)
   c.scale(D,D)
   for(let j=-4;j<4;j++){
    const side=(v)=>[-94*C((v+4)*PI/8), -15]
    const X=side(j)[0],Y=side(j+1)[0]
    c.beginPath()
    c.moveTo(0,-110)
    c.bezierCurveTo(X,-110,X,-55,X,-15)
    c.quadraticCurveTo(X,26,X*.23,95)
    c.lineTo(Y*.23,95)
    c.quadraticCurveTo(Y,26,Y,-15)
    c.bezierCurveTo(Y,-55,Y,-110,0,-110)
    c.fillStyle=j%2?gradient(-79,0,90,0,['#982b43',k,white]):gradient(-79,0,90,0,['#591f44','#dc5147','#f88d54'])
    c.fill()
   }
   path([[-19,91],[-11,120],[11,120],[19,91]],deep,3)
   rect(-14,115,28,19,deep)
   c.restore()
  }
  break
 }
 case 12:{
  sky('#2e3864','#efa383',-285,-91,67)
  ridge(1,84,122,'#b06a74')
  ridge(2,126,127,'#74435a')
  const span=90+97*f
  for(let i=-8;i<=8;i++){
   const X=span*i+pan
   rect(X-12,66,24,B,deep)
   c.beginPath()
   c.moveTo(X,62)
   c.lineTo(X+span,62)
   c.lineTo(X+span,179)
   c.bezierCurveTo(X+span,44,X,44,X,179)
   c.fillStyle=deep
   c.fill()
  }
  rect(-L,51,L*2,19,deep)
  for(let i=-10;i<14;i++){
   const X=149*i+pan+fract(t*.73)*149
   box(X,5,145,42,6,k)
   for(let j=0;j<7;j++)rect(X+8+j*19,13,14,18,j%3?white:sea)
   rect(X+3,39,139,4,sea)
  }
  ridge(3,299,92,sea)
  birds(83,-124,6)
  break
 }
 case 13:{
  sky('#84b9b1','#fff0bb',189+pan,-117,63)
  ridge(1,64,136,'#8b9f68')
  ridge(2,99,88,'#5d7e54')
  c.save()
  c.translate(pan+42,rise+37)
  station(0,0,.93,'#924531')
  rect(-L,0,2*L,B,'#c6a15c')
  for(let j=-10;j<=10;j++){
   const d=j*(82+85*f)
   poly([[d*.12,0],[d*.12+9,0],[d*1.7+125,370],[d*1.7,370]],'#7a572f')
   for(let i=0;i<=11;i++){
    const q=i/11
    const X=d*(.12+1.6*q*q)
    const Y=q*q*360
    const r=7+q*q*56
    rect(X,Y-r*1.11,r*.2,r*1.2,deep)
    disc(X,Y-r*1.32,r*.95,'#29523c')
    disc(X+r*.25+2*S(t+j+i),Y-r*1.65,r*.81,'#658a3b')
    disc(X+r*.39+3*S(t+j+i),Y-r*1.93,r*.42,k+'a8')
   }
  }
  c.restore()
  break
 }
 case 14:{
  sky('#061a29','#103636',10,-40,0)
  ridge(1,193,82,'#0c2227')
  for(let i=0;i<8;i++){
   const X=[390,-410,147,-278,56,263,-125,-451][i]+pan*.16*i
   const Y=[-81,40,75,-74,151,-96,-137,110][i]+rise+6*S(.72*t+i)
   const D=(33+i*13)*(.63+.66*f)
   shine(X,Y,D*1.6,k+'39')
   poly([[X-7,Y],[X+7,Y],[X+24,305],[X-20,305]],gradient(X-20,0,X+22,0,[deep,'#458578',deep]))
   c.beginPath()
   c.ellipse(X,Y,D,D*.67,0,PI,T)
   c.fillStyle=gradient(X,Y-D*.71,X,Y,[k,'#143039'])
   c.fill()
   for(let j=-11;j<=11;j++)path([[X+j*D/11,Y],[X+j*.65,Y+D*.19]],k+'9f',2)
   disc(X-D*.32,Y-D*.36,D*.057,white)
  }
  for(let i=0;i<104;i++)disc(rnd(i)*1220-610+22*S(i+t*.66),320-fract(t*.057+rnd(i+33))*680,1+2*rnd(i+72),k+'ab')
  break
 }
 case 15:{
  sky('#4294ad','#edffd7',-132+pan*.4,-76,47)
  water(42,-143,'#7db5c4')
  const X=120+pan
  const monolith=[[X-96,42],[X-56,-120],[X+71,-195],[X+112,42]]
  for(let i=0;i<2;i++){
   c.save()
   if(i){
    c.translate(12,42)
    c.scale(1,-.24-.64*f)
    c.translate(0,-42)
    c.globalAlpha=.46
   }
   poly(monolith,sea)
   poly([monolith[1],monolith[2],[X+11,42],monolith[0]],gradient(X-88,0,X+62,0,['#255169',k]))
   c.restore()
  }
  for(let i=0;i<7;i++){
   const Y=95+i*i*6
   for(let j=-9;j<=9;j++){
    const X=(j+i%2*.5)*(52+i*28)+pan
    const pts=[]
    for(let u=0;u<7;u++)pts.push([X+(30+i*16)*S(u*T/6),Y+(8+i*i)*C(u*T/6)])
    path(pts,'#f7fbff93',1+i*.34)
   }
  }
  break
 }
 case 16:{
  sky('#3d84ae','#9fe9ed',130,-118,59)
  ridge(1,73,50,'#396c8c')
  water(83,130,'#176690')
  for(let i=0;i<6;i++){
   const X=[201,-354,-167,348,42,-235][i]+pan*.23*i+31*S(.23*t+i)
   const Y=82+i*23+4*C(1.55*t+i)
   const scale=.3+i*.18
   c.save()
   c.translate(X,Y)
   c.scale(scale,scale)
   c.rotate(.035*S(t+i))
   path([[0,-188],[0,0]],deep,3)
   poly([[0,-180],[-24-f*53,-38],[-6,-32]],k)
   c.beginPath()
   c.moveTo(5,-165)
   c.quadraticCurveTo(29+65*f,-109,80,-27)
   c.lineTo(5,-38)
   c.fillStyle=white
   c.fill()
   poly([[-90,-17],[85,-17],[65,0],[-73,0]],deep)
   path([[-66,5],[65,4],[212,13]],'#fffbdf8e',2)
   c.restore()
  }
  break
 }
 case 17:{
  sky('#4c7899','#dff6ff',223,-175,60)
  for(let i=0;i<6;i++){
   const X=[-452,386,0,-255,116,457][i]+pan*.3*i
   const Y=[-120,-140,-195,-81,-53,-89][i]+rise
   const D=185+i*30
   const face=[X+27,266]
   poly([[X-D,267],[X,Y],face],i<3?'#87b3c8':'#365673')
   poly([[X+D,267],[X,Y],face],i<3?'#5480ab':'#182f53')
   for(let j=-4;j<=4;j++){
    const length=(.1+f*.52)*(.52+rnd(i*30+j+19))
    const tip=[X+j*D*.24*length,Y+(266-Y)*length]
    poly([[X,Y],tip,[tip[0]-D*.33*length,tip[1]-length*41]],j<=0?white:k+'92')
   }
  }
  ridge(2,260,104,sea)
  for(let i=0;i<225;i++)disc(rnd(i)*1400-700+S(.84*t+i)*45,fract(rnd(i+21)+t*.16)*660-330,.5+2*rnd(i+6),white+'aa')
  break
 }
 case 18:{
  sky('#132348','#32384f',-225,90,0)
  city(pan*.6,104,48,154,'#13152b')
  water(101,-228,sea)
  for(let i=0;i<55;i++){
   const X=rnd(i)*1120-560+pan
   const Y=rnd(i+81)*210-50+rise
   const lamp=i%4?k:'#ff9768'
   shine(X,Y,12+53*rnd(i),lamp+'9a')
   disc(X,Y,2+13*rnd(22+i),lamp+'88')
  }
  for(let i=0;i<150;i++){
   const X=rnd(i*5)*1210-605
   const Y=fract(rnd(i+36)+t*.037*(.21+rnd(i)*2))*680-340
   const D=1+(3+9*f)*rnd(i+57)
   disc(X,Y,D,'#08102692')
   disc(X+D*.21,Y+D*.34,D*.43,k+'ba')
   disc(X-D*.23,Y-D*.45,D*.17,white)
  }
  for(const sign of [-1,1])rect(sign*427-15+pan*1.2,-B,30,2*B,deep)
  break
 }
 case 19:{
  sky('#493e67','#ff9c68',-34,-75,93)
  city(pan*.45,116,53,149,'#68445a')
  water(116,0,'#534259')
  for(let j=0;j<3;j++){
   const X=j*307-405+pan
   const Y=-182+45*(j%2)+rise
   path([[X-42,120],[X,Y],[X+53,120]],deep,16)
   path([[X-82,Y],[X+237,Y]],deep,17)
   path([[X-75,Y],[X,Y-52],[X+180,Y]],deep,4)
   const rope=62+(32+99*f)*(.5+.5*C(t+j))
   rect(X+119,Y,3,rope,deep)
   rect(X+84,Y+rope,74,31,k)
  }
  rect(-L,97,2*L,27,deep)
  for(let i=0;i<17;i++){
   const X=66*i-537+pan
   for(let j=0;j<1+floor(3*rnd(i+1));j++){
    rect(X,67-j*31,63,29,j%2?sea:'#923c43')
    for(let u=0;u<9;u++)rect(X+6+6*u,72-j*31,2,19,k+'76')
   }
  }
  const X=-122+pan+140*S(t*.19)
  poly([[X-175,174],[X+151,174],[X+117,211],[X-137,211]],deep)
  rect(X-120,126,80,50,deep)
  rect(X-111,134,61,9,k)
  break
 }
}
    })(id-400)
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