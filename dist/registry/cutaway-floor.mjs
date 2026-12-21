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
    "id": 309,
    "tint": "#84d6ce",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "Studio|Kitchen|Terrace|Hall",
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


  /* collection 300 */
  if (id>=300 && id<320) {
    (function renderSection(n){
const xPos=active?mx/500:.74*S(t*.66+.2)
const yPos=active?my/300:.72*C(t*.83)
const X=xPos*384,Y=yPos*202
const arc=(a,b,r,colour,width=2,start=0,end=T)=>{
  c.beginPath()
  c.arc(a,b,r,start,end)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
const halo=(a,b,r,colour=k)=>{
  const fill=c.createRadialGradient(a,b,0,a,b,r)
  fill.addColorStop(0,colour+'95')
  fill.addColorStop(1,colour+'00')
  disc(a,b,r,fill)
}
const points=(len,fn)=>Array.from({length:len},(_,i)=>fn(i))
const polygon=(pts,fill)=>path(pts,fill,1,true)
const pick=hasFocus?focusIndex:hoverIndex>=0?hoverIndex:chosen
c.lineCap='round'
c.lineJoin='round'
switch(n){
 case 0:{
  const spacing=46
  for(let j=-8;j<=8;j++) for(let i=-5;i<=5;i++)disc(j*spacing,i*spacing,1.5,'#ffffff31')
  const curve=u=>[
    295*S(u)+87*C(u*(2+3*f)+xPos*3+t*.13),
    155*S(3*u+yPos*2)+73*C(5*u+xPos+t*.24)
  ]
  for(let j=0;j<9;j++){
    const segment=points(101,i=>curve((j*100+i)*T/300+t*.21))
    path(segment,j===8?k:mid,1.3+j*.13)
  }
  const [a,b]=curve(3*T+t*.21)
  halo(a,b,47)
  disc(a,b,7,pale)
  break
 }
 case 1:{
  const sectors=12,span=T/sectors
  for(let i=0;i<sectors;i++){
    c.save()
    c.rotate(span*i+t*.047)
    if(i%2)c.scale(1,-1)
    else c.rotate(-span)
    // Adjacent wedges share one mirrored edge.
    for(let j=0;j<6;j++){
      const a=span*(.5+.37*S(j+xPos+t*.24))
      const r=244-36*j
      const centre=[(r-23+16*yPos)*C(a),(r-23+16*yPos)*S(a)]
      const left=[r,0],right=[r*C(span),r*S(span)]
      const tip=[(r+9+32*f)*C(span*.5),(r+9+32*f)*S(span*.5)]
      polygon([left,centre,tip],j%2?mid:pale)
      polygon([right,centre,tip],j%2?k:soft)
    }
    c.restore()
  }
  break
 }
 case 2:{
  const peak=(a,b)=>exp(-.012*((a-10*xPos)**2+(b-7*yPos)**2))
  const project=(a,b)=>[(a-b)*13,(a+b)*6+66-(90+74*f)*peak(a,b)-16*S(.32*a+t)*C(.29*b)]
  for(let j=-14;j<=14;j++){
    const ridge=points(36,i=>project(i-17,j))
    polygon([...ridge,...points(36,i=>project(18-i,j+1))],gradient(0,-115,0,163,[mid,dark]))
    path(ridge,k,1.6)
    for(let i=-17;i<=18;i+=2)path([project(i,j),project(i,j+1)],soft,1)
  }
  const [a,b]=project(10*xPos,7*yPos)
  disc(a,b,7,pale)
  path([[a,b-7],[a,b-49]],pale,2)
  disc(a,b-49,4,k)
  break
 }
 case 3:{
  box(-410,-215,820,430,23,'#10121f','#ffffff25')
  const radius=87+184*f
  for(let j=-12;j<=12;j++)for(let i=-24;i<=24;i++){
    const a=i*16,b=j*16
    const d=hypot(a-X,b-Y)/radius
    const energy=clamp((1-d*.7+.06*S(18*d-t*4))**3)
    const colour=energy>.52?'#fff9d7':energy>.19?k:energy>.034?'#b45e91':'#353655'
    box(a-6,b-6,12,12,3,colour)
  }
  halo(X,Y,radius*.64)
  arc(X,Y,27,pale,2)
  for(let i=0;i<4;i++){
    const a=i*T/4
    path([[X+18*C(a),Y+18*S(a)],[X+34*C(a),Y+34*S(a)]],pale,2)
  }
  break
 }
 case 4:{
  const angle=(pick>=0?pick*2-1:xPos)*(.1+f*.26)
  polygon([[-98,210],[0,-94],[98,210]],gradient(-90,0,90,0,[soft,mid,soft]))
  box(-126,207,252,14,6,k)
  for(const side of [-1,1]){
    const a=side*269*C(angle),b=-88+side*269*S(angle)
    path([[0,-88],[a,b]],k,10)
    path([[a-108,b+141],[a,b],[a+108,b+141]],pale,2)
    disc(a,b,9,pale)
    box(a-116,b+139,232,14,6,k)
    type(words[side===1?1:0]||text,a,b+187,26,pale,220)
    hotspot(side===1?1:0,a,b+115,230,193)
  }
  disc(0,-88,23,pale)
  disc(0,-88,13,dark)
  break
 }
 case 5:
  for(let i=2;i>=0;i--){
    const a=254*(i-1),b=(i-1)*-49
    const focus=exp(-((xPos*1.36+1-i)**2)*(.7+3*f))
    c.save()
    c.globalAlpha=.26+.74*focus
    for(let j=0;j<26;j++){
      const angle=T*j/26+t*.058
      disc(a+114*C(angle),b+114*S(angle),7+17*(1-focus),j%2?k:pale)
      path([[a+55*C(angle),b+55*S(angle)],[a+97*C(angle),b+97*S(angle)]],k,3)
    }
    disc(a,b,54,soft)
    arc(a,b,41,pale,1)
    c.restore()
    type(words[i]||'',a,204,24,focus>.5?pale:k,236)
  }
  break
 case 6:{
  const source=X*.72
  for(const side of [-1,1]){
    const a=side*316
    box(a-83,-152,166,304,23,'#282930','#ffffff33')
    for(const [b,r] of [[-82,40],[43,67]]){
      disc(a,b,r,'#111119')
      const gain=clamp(1-abs(a-source)/580)
      arc(a,b,r*.8,k,1+6*gain)
      disc(a,b,r*(.37+.14*gain*S(9*t)),mid)
    }
    type(words[side>0?1:0]||'',a,194,26,pale,172)
  }
  for(let j=0;j<5;j++){
    const d=fract(j/5+t*.63)
    c.save()
    c.globalAlpha=1-d
    arc(source,Y*.43,22+d*(96+f*147),k,3)
    c.restore()
  }
  disc(source,Y*.43,13,pale)
  break
 }
 case 7:{
  const print=()=>{
    box(-391,-212,782,424,4,k)
    for(let j=0;j<119;j++){
      const B=j*3-174
      const pts=points(96,i=>{
        const a=i*7.6-361
        return [a,B+21*C(a*.018+j*.04+t*.3)*C(a*.005)]
      })
      path(pts,dark,1)
    }
    box(-275,-54,550,108,0,k)
    type(text,0,0,70,dark,490)
  }
  print()
  const a=X*.85,b=Y*.79
  c.save()
  c.beginPath()
  c.arc(a,b,106,0,T)
  c.clip()
  c.translate(a,b)
  c.scale(1.35+f*1.65,1.35+f*1.65)
  c.translate(-a,-b)
  print()
  c.restore()
  arc(a,b,110,dark,8)
  arc(a,b,114,pale,3)
  arc(a,b,97,'#ffffffa0',4,3.8,4.8)
  break
 }
 case 8:
  box(-395,-211,790,422,8,gradient(0,-211,0,211,['#20222a',k,'#887157']))
  disc(0,-78,80,pale)
  for(let i=0;i<25;i++){
    const A=i*31-372
    const angle=.23+1.23*exp(-(((A-X)/(99+135*f))**2))
    const width=29*C(angle),drop=31*S(angle)
    polygon([[A-13,-207],[A-13+width,-207+drop],[A-13+width,207],[A-13,207-drop]],gradient(A-13,0,A-13+width,0,['#1b1c24','#666471']))
    path([[A-13,-207],[A-13,207-drop]],'#eeeeff99',1.5)
  }
  break
 case 9:{
  const rooms=[[-137,-86],[137,-86],[-137,86],[137,86]]
  const index=pick>=0?pick:(xPos>=0?1:0)+(yPos>=0?2:0)
  rooms.forEach(([a,b],i)=>{
    const rise=i===index?28+34*f:0
    const B=b-rise
    const corners=[[a-132,B],[a,B-71],[a+132,B],[a,B+71]]
    const shade=i===index?k:mid
    polygon([[a-132,B],[a,B+71],[a+132,B],[a+132,b+26],[a,b+97],[a-132,b+26]],gradient(a,B,a,b+97,[shade,dark]))
    polygon(corners,i===index?k:'#383740')
    path([...corners,corners[0]],pale,2)
    type(words[i]||'',a,B,21,i===index?dark:pale,171)
    hotspot(i,a,B,210,113)
  })
  break
 }
 case 10:{
  c.save()
  c.beginPath()
  c.roundRect(-403,-215,806,430,22)
  c.clip()
  box(-403,-215,806,430,22,gradient(0,-215,0,215,['#26243d',k,'#fff2d7']))
  disc(211,-82,70,pale)
  for(let j=0;j<7;j++)box(-403,j*34-34,116+j*63,205,3,j%2?'#2f3242':'#3b4052')
  for(let j=0;j<9;j++){
    const wave=points(101,i=>[i*8.1-405,-xPos*148+17*j+(6+17*f)*S(i*.16-t*2+j*.59)])
    polygon([...wave,[405,230],[-405,230]],j===0?'#2e5166':'#152d428a')
    path(wave,j?k:pale,2)
  }
  c.restore()
  for(const i of [0,1])type(words[i]||'',i?300:-300,250,25,xPos*(2*i-1)>0?k:pale,260)
  break
 }
 case 11:{
  const letters=Array.from(text).slice(0,28)
  const step=812/max(1,letters.length)
  const size=min(123,step*1.34)
  for(let i=0;i<letters.length;i++){
    const a=(i-(letters.length-1)/2)*step
    const glow=exp(-(((a-X)/(85+151*f))**2))
    c.save()
    c.shadowBlur=29*glow
    c.shadowColor=k
    type(letters[i],a,0,size,glow>.38?k:'#9f96aa',step,550)
    c.restore()
    if(glow>.61)type(letters[i],a,0,size*.94,pale,step*.96,320)
  }
  path([[-409,105],[409,105]],mid)
  disc(X,105,7,k)
  break
 }
 case 12:{
  const entry=Y*.43
  halo(-84,entry,114)
  path([[-428,Y*.92],[-84,entry],[91,-.1*entry]],pale,6)
  const spectrum=['#ff908c','#ffb763','#fff981','#a3ffb4','#94d5ff','#aaa5ff','#dc93f4']
  spectrum.forEach((colour,i)=>{
    const b=(i-3)*(21+37*f)-entry*.51
    path([[91,-.1*entry],[429,b]],colour,6)
  })
  const prism=[[-171,169],[0,-196],[171,169]]
  polygon(prism,gradient(-100,-130,120,140,[soft,'#ffffff20',mid]))
  path([...prism,prism[0]],k,3)
  path([[-148,154],[0,-164],[148,154],[-148,154]],'#ffffff75',2)
  break
 }
 case 13:{
  const image=()=>{
    box(-294,-187,588,305,0,gradient(0,-187,0,125,[k,'#f5ede4']))
    disc(127,-71,66,pale)
    for(let j=0;j<5;j++){
      const pts=points(99,i=>[i*6-294,-55+j*27+39*C(i*.059+j)+14*S(i*.15+j*4)])
      polygon([...pts,[294,118],[-294,118]],'#17242b78')
    }
  }
  box(-316,-208,632,419,3,'#e9e0d5')
  type(text,0,165,25,dark,482)
  image()
  c.save()
  const wave=points(99,i=>[i*6-294,clamp(Y*.91-34+(5+18*f)*C(i*.18+t*2),-187,118)])
  c.beginPath()
  c.moveTo(-294,118)
  for(const [a,b] of wave)c.lineTo(a,b)
  c.lineTo(294,118)
  c.clip()
  box(-294,-187,588,305,0,'#47222b')
  c.restore()
  path(wave,k,3)
  break
 }
 case 14:{
  disc(-75,0,227,'#121217')
  for(let j=0;j<48;j++)arc(-75,0,87+j*2.84,j%7===0?mid:'#ffffff2b',.6+f)
  for(const a of [t*1.3,t*1.3+PI])arc(-75,0,162,'#ffffff14',138,a,a+.51)
  disc(-75,0,78,k)
  disc(-75,0,9,dark)
  type(words[manual&&flip>.5?1:0]||text,-75,31,21,dark,108)
  c.save()
  c.translate(250,-184)
  c.rotate(.36*(.5-xPos))
  path([[0,0],[-95,157],[-149,179]],pale,12)
  box(-178,166,61,26,6,k)
  c.restore()
  disc(250,-184,34,'#92939a')
  disc(250,-184,17,pale)
  hotspot(0,-75,0,454,454)
  break
 }
 case 15:{
  const r=71+66*f
  const angle=active?PI*xPos:t*1.35
  const a=-190+r*C(angle),b=r*S(angle)
  const slider=a+sqrt(354**2-b**2)
  disc(-190,0,150,'#292934')
  for(let i=0;i<9;i++){
    const q=i*T/9+angle
    disc(-190+113*C(q),113*S(q),28,dark)
  }
  arc(-190,0,150,k,4)
  for(const side of [-1,1])box(-44,side*58-5,459,10,5,mid)
  box(slider-42,-48,98,96,8,gradient(slider-42,0,slider+56,0,[pale,k,mid]))
  path([[-190,0],[a,b]],k,26)
  path([[a,b],[slider,0]],pale,17)
  for(const pt of [[-190,0],[a,b],[slider,0]]){
    disc(...pt,20,k)
    disc(...pt,9,dark)
  }
  break
 }
 case 16:{
  const a=X*.41,b=Y*.48
  for(let j=-13;j<=13;j++){
    const stream=points(119,i=>{
      const d=i*7.3-431-a
      const lift=exp(-(((d+20)/146)**2))*exp(-abs(j)*.17)
      const wake=clamp(d/200)*S(t*3-d*.052+j*.27)
      return [a+d,b*.42+j*14+(j<1?-59:41)*lift+wake*(3+13*f)]
    })
    path(stream,soft,1.5)
    const [u,v]=stream[floor(fract(t*.33+j*.43)*119)]
    disc(u,v,2.6,k)
  }
  c.beginPath()
  c.moveTo(a-95,b*.42)
  c.bezierCurveTo(a-95,b*.42-57,a+55,b*.42-31,a+123,b*.42+15)
  c.bezierCurveTo(a+13,b*.42,a-94,b*.42+39,a-95,b*.42)
  c.fillStyle=gradient(0,b*.42-32,0,b*.42+16,[pale,k,'#435264'])
  c.fill()
  break
 }
 case 17:{
  const strands=17+floor(f*28)
  for(let j=0;j<strands;j++){
    const a=741*(j/(strands-1)-.5)
    const d=(a-X)*exp(-(((a-X)/116)**2))
    c.beginPath()
    c.moveTo(a,-218)
    c.bezierCurveTo(a+d,Y*.7-90,a+d,Y*.7+90,a,218)
    c.strokeStyle=j%3?k:pale
    c.lineWidth=7
    c.stroke()
  }
  for(let j=-9;j<=9;j++){
    const b=j*21
    const d=exp(-(((b-Y)/97)**2))
    const row=points(68,i=>[i*11-368,b+d*31*C((i*11-368-X)*.012)])
    path(row,j%2?'#282837bd':mid,8)
  }
  disc(X*.83,Y*.88,19,pale)
  break
 }
 case 18:{
  const angle=active?Math.atan2(Y,X):t*.74
  for(let i=1;i<=5;i++)arc(0,0,i*46,mid,1.25)
  for(let j=0;j<48;j++){
    const a=j*T/48
    path([[225*C(a),225*S(a)],[239*C(a),239*S(a)]],mid,2)
  }
  for(let j=0;j<48;j++){
    const a=angle-j*(.012+.017*f)
    c.save()
    c.globalAlpha=1-j/48
    path([[0,0],[224*C(a),224*S(a)]],soft,5)
    c.restore()
  }
  for(let j=0;j<21;j++){
    const radius=41+166*rnd(j+7)
    const a=rnd(j+14)*T
    const proximity=clamp((C(angle-a)-.54)*2.2)
    disc(radius*C(a),radius*S(a),3+6*proximity,proximity>.34?pale:mid)
  }
  break
 }
 case 19:{
  const gap=19+(.5-.5*yPos)*(49+53*f)
  for(let j=3;j>=0;j--){
    const b=(j-1.5)*gap,a=-96+j*7
    const panel=[[a-226,b],[a,b-86],[a+226,b],[a,b+86]]
    polygon(panel.map(([u,v])=>[u,v+10]),'#2b2934')
    polygon(panel,gradient(a-220,b,a+220,b,[soft,j===0?pale:k,mid]))
    path([...panel,panel[0]],pale,1.8)
    path([[a+154,b-18],[194,b-18],[228,b-39]],mid,2)
    disc(a+154,b-18,5,pale)
    type(words[j]||'',322,b-39,min(25,gap*.8),pale,166)
  }
  break
 }
}
    })(id-300)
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