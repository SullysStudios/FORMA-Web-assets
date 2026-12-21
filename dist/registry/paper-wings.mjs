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
    "id": 335,
    "tint": "#9cd6c4",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "The field guide|Clothbound edition",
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



  /* collection 320 */
  if (id>=320 && id<340) {
    (function renderSection(n){
// Product portraits. The display name sits outside the moving illustration.
const progress = ease(clamp(.5 + (active ? mx/900 : .49*S(t*1.15))))
const lift = ease(clamp(.5 - (active ? my/560 : .48*C(t*.96))))
const phase = t + .18*S(2*t)
const black = '#11141a', steel = '#94969f', ivory = '#f1efe7'
const metal = (left,width,colour=k) => gradient(left,0,left+width,0,
  ['#22232b',colour,'#fffef6',colour,colour,'#43414a',colour])
const shade = (left,width) => gradient(left,0,left+width,0,
  ['#15171b','#393b43','#24252d','#111117','#0c0d11','#292c30'])
function oval(X,Y,A,B,colour,edge,width=1){
  c.beginPath()
  c.ellipse(X,Y,abs(A),abs(B),0,0,T)
  if(colour){c.fillStyle=colour;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function glow(X,Y,r,colour){
  const light=c.createRadialGradient(X,Y,0,X,Y,r)
  light.addColorStop(0,colour)
  light.addColorStop(1,colour.slice(0,7)+'00')
  disc(X,Y,r,light)
}
function place(X,Y,angle,drawPart){
  c.save();c.translate(X,Y);c.rotate(angle);drawPart();c.restore()
}
function etch(X,Y,A,B,count,colour){
  for(let i=0;i<count;i++){
    const u=i/(count-1)
    path([[X+u*A,Y],[X+u*A,Y+B]],colour,1.5)
  }
}
function enamel(X,Y,A,B,r,colour=k){
  box(X,Y+5,A,B,r,'#0a0a10')
  box(X,Y,A,B,r,gradient(X,Y,X+A*.55,Y+B,[ivory,colour,colour,'#242532']),'#ffffff66')
}
function artwork(X,Y,A,B){
  c.save()
  c.beginPath();c.rect(X,Y,A,B);c.clip()
  if(!photo(0,X,Y,A,B)){
    box(X,Y,A,B,0,k)
    for(let j=0;j<19;j++){
      const slope= j*B/20
      c.beginPath();c.moveTo(X,Y+slope+35)
      c.bezierCurveTo(X+A*.5,Y+slope+70*S(.4*j+phase*.32),X+A*.6,Y+slope-100,X+A,Y+slope+10)
      c.strokeStyle=black;c.lineWidth=B*.023;c.stroke()
    }
  }
  c.restore()
}
c.lineCap='round';c.lineJoin='round'
glow(mx*.06,-40,395,k+'2b')
oval(0,173,245,14,'#00000035')
type(text,0,217,37,pale,790,580)
if(words[1])type(words[1],0,257,19,'#c4c4ce',765,460)
c.translate(0,-38)
c.scale(.92,.92)
c.rotate(.024*mx/500)
switch(n){
  case 0:{
    const pull=80+(100+130*f)*progress
    place(pull*.57,0,phase*.8+mx*.004,()=>{
      disc(0,0,215,'#090a0d')
      for(let r=91;r<215;r+=3)oval(0,0,r,r,null,'#ffffff27')
      for(let j=0;j<2;j++){
        c.rotate(PI)
        path([[0,0],[-90,-188],[0,-212],[61,-199]],'#ffffff12',1,true)
      }
      disc(0,0,78,k);disc(0,0,9,black)
      type(text,0,-35,16,black,117)
      path([[-24,35],[24,35]],black,3)
    })
    const left=-220-pull*.62
    box(left-4,-223,450,450,4,ivory)
    artwork(left,-220,442,442)
    box(left,-220,442,442,2,gradient(left,0,left+442,0,['#ffffff38','#ffffff00','#09091200','#09091255']))
    break
  }
  case 1:{
    const angle=.12+(.25+f*.48)*progress
    place(-55,-72,angle,()=>{
      oval(-202,17,75,96,null,k,29)
      box(-186,-117,267,299,[28,32,89,75],metal(-186,267),ivory)
      path([[27,-113],[139,-120],[60,-24]],k,1,true)
      oval(-49,-113,135,21,'#463633',ivory,6)
      for(let j=0;j<6;j++)oval(-53,81+j*8,130-j*2,12,null,'#2a202138',2)
    })
    const endX=-55+139*C(angle)+120*S(angle),endY=-72+139*S(angle)-120*C(angle)
    if(angle>.3){
      c.beginPath();c.moveTo(endX,endY);c.quadraticCurveTo(195,endY+15,205,110)
      c.strokeStyle='#d5e8ea90';c.lineWidth=1+11*clamp((angle-.3)*4);c.stroke()
    }
    oval(299,152,39,43,null,k,15)
    box(115,104,166,116,[8,8,35,35],metal(115,166))
    oval(198,105,80,13,'#61473c',ivory,5)
    oval(205,104,18+14*S(t*6),5,null,'#ffffff70',2)
    break
  }
  case 2:{
    box(-222,-154,75,29,7,metal(-222,75,steel))
    box(-261,-132,522,295,41,shade(-261,522),steel)
    box(-258,-132,516,90,[38,38,4,4],metal(-258,516))
    etch(-232,0,95,135,28,'#ffffff21')
    box(-226,-112,64,46,9,black,ivory)
    box(148,-110,81,41,5,ivory)
    etch(153,-106,72,33,19,'#a9a8aa')
    const push=(12+36*f)*progress
    for(let j=0;j<6;j++){
      const r=137-j*10
      disc(49+push*j/5,30-push*j/8,r,j%2?black:metal(-93,275,steel))
    }
    const X=49+push,Y=30-push*5/8
    disc(X,Y,80,'#081424')
    glow(X-14,Y+23,69,mid)
    for(let a=0;a<8;a++)place(X,Y,a*PI/4+progress,()=>path([[-26,-68],[29,-29],[-10,-27]],'#00000080',1,true))
    disc(X,Y,29,'#080a11');glow(X-29+mx*.05,Y-27,24,'#ffffffc8')
    break
  }
  case 3:{
    const X=90+100*progress,Y=-145+my*.09+9*S(t*1.8)
    const radius=110+f*143
    path([[X-56,Y],[X+56,Y],[X+radius,190],[X-radius,190]],gradient(0,Y,0,190,[k+'95',k+'05']),1,true)
    oval(X,189,radius,18,k+'39')
    path([[-205,178],[-276,-54],[X,Y-53]],steel,21)
    path([[-198,174],[-268,-49],[X,Y-48]],black,12)
    for(const [a,b] of [[-205,170],[-276,-54],[X,Y-53]]){
      disc(a,b,23,metal(a-23,46));disc(a,b,9,black)
    }
    box(-305,168,201,39,[40,40,9,9],shade(-305,201),steel)
    box(X-106,Y-70,212,97,[99,99,8,8],metal(X-106,212))
    oval(X,Y+23,104,11,ivory);glow(X,Y+23,100,k+'66')
    break
  }
  case 4:{
    for(let j=0;j<65;j++){
      const a=j*13,r=2+10*rnd(j)
      const Y=246-492*fract(rnd(j*4)+t*(.045+.14*f)*(1+r/15))
      const X=(j%2?1:-1)*(143+162*rnd(j+9))+13*S(a+Y*.02)+mx*.096
      oval(X,Y,r,r,k+'1c',k+'72',1.3);disc(X-.35*r,Y-.38*r,r*.18,ivory)
    }
    place(0,0,-.15+.1*(progress-.5),()=>{
      box(-108,-216,216,430,34,metal(-108,216,steel))
      box(-124,-193,248,389,37,metal(-124,248))
      for(let j=0;j<8;j++)oval(0,113,95-j*9,55-j*5,null,'#16191f75',3)
      oval(0,-207,104,16,steel,ivory,4);oval(0,-206,34,9,black,ivory,4)
      place(0,-41,-.08,()=>type(text,0,0,60,black,221,820))
      oval(0,207,97,9,null,steel,6)
    })
    break
  }
  case 5:{
    c.transform(1,.115,-.24,.88,0,0)
    box(-358,-176,716,378,44,shade(-358,716),steel)
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){
      const X=-274+col*110,Y=-100+row*111
      const travel=(8+22*f)*exp(-(((X-(active?mx:420*S(t*1.6)))/78)**2+((Y-my)/135)**2))
      box(X-51,Y-45,102,113,19,black)
      box(X-48,Y-61+travel,96,110-travel,14,shade(X-48,96))
      enamel(X-48,Y-66+travel,96,86,14,col===row+2?k:'#babec5')
      type(['QWERTY','ASDFGH','ZXCVBN'][row][col],X,Y-25+travel,31,black,64)
    }
    break
  }
  case 6:{
    const travel=145+progress*(140+145*f)
    c.rotate(-.11)
    const X=-233+travel*.5
    box(X,-161,466,322,12,'#4e484d',steel)
    box(X+8,-153,450,301,8,'#22202b')
    for(let j=0;j<3;j++)place(X+90+142*j,0,0,()=>{
      box(-58,-129,116,261,21,black)
      box(-40,-76,80,176,14,metal(-40,80,j===1?ivory:k))
      box(-31,-113,62,55,8,shade(-31,62),steel)
      type('0'+(j+1),0,19,30,black)
    })
    const left=X-travel
    box(left,-172,472,342,8,k,'#ffffff9e')
    for(let r=1;r<=12;r++)oval(left+236,-15,r*9,r*9,null,'#10141b77',2)
    box(left+71,-44,330,58,1,k)
    type(text,left+236,-15,40,black,292)
    break
  }
  case 7:{
    const axle=85
    for(const X of [-240,240]){
      oval(X,axle,131,131,null,black,28);oval(X,axle,124,124,null,steel,3)
      for(let j=0;j<24;j++){
        const a=j*T/24+phase*1.3+mx*.008
        path([[X,axle],[X+123*C(a),axle+123*S(a)]],'#ccd5de42',2)
        path([[X+108*C(a),axle+108*S(a)],[X+108*C(a+.04+f*.1),axle+108*S(a+.04+f*.1)]],mid,3)
      }
      disc(X,axle,14,k)
    }
    path([[-240,85],[-107,-91],[151,-120],[172,-60],[-26,105],[-240,85]],k,16)
    path([[-26,105],[-128,-156]],k,19)
    path([[240,85],[136,-166],[222,-166],[230,-138],[201,-111]],ivory,12)
    box(-189,-176,127,25,14,black,steel)
    oval(-26,105,35,35,null,steel,9)
    place(-26,105,phase+mx*.002,()=>path([[-56,0],[56,0]],ivory,8))
    break
  }
  case 8:{
    box(-274,-200,414,400,31,shade(-274,414),steel)
    enamel(-278,-209,556,132,27)
    oval(-179,-143,35,35,black,steel,6)
    path([[-179,-143],[-179+15*progress,-166]],ivory,3)
    box(-96,-78,192,52,9,metal(-96,192,steel))
    box(76,-68,318,34,12,shade(76,318),steel)
    for(const X of [-19,19])path([[X,-26],[X+1.8*S(10*t),101]],'#cc8757',4+f*5)
    box(-254,190,527,33,13,metal(-254,527,steel))
    oval(117,130,41,43,null,ivory,14)
    box(-101,69,202,118,[6,6,75,75],metal(-101,202,ivory))
    oval(0,69,100,20,black,ivory,5)
    oval(0,82-lift*13,77+lift*16,7+lift*9,'#9d572d','#e4ab70',3)
    break
  }
  case 9:{
    const open=lift*(68+94*f)
    box(-178,-93-open*.6,356,130,[85,85,22,22],metal(-178,356),ivory)
    box(-169,-70-open*.6,338,98,[73,73,14,14],shade(-169,338))
    oval(0,7,189,41,black,steel,6)
    for(const side of [-1,1])place(side*(82+open*.58),-48-open*.71,side*.45*lift,()=>{
      box(-20,0,40,119,24,metal(-20,40,ivory),ivory)
      oval(0,-2,51,42,metal(-51,102,ivory))
      oval(-side*37,-2,19,27,black,steel,3)
      box(-10,11,20,7,5,black)
    })
    box(-192,7,384,188,[7,7,79,79],metal(-192,384),ivory)
    disc(0,64,6,black);glow(0,64,20,k)
    break
  }
  case 10:{
    path([[-336,-74],[-267,-179],[104,-105],[179,-117]],steel,18)
    path([[336,-74],[267,-179],[-104,-105],[-179,-117]],steel,18)
    path([[-56,-63],[0,-76],[56,-63]],ivory,13)
    for(const sgn of [-1,1])place(183*sgn,30,-sgn*.11,()=>{
      box(-162,-121,324,252,[58,60,132,119],black,steel)
      box(-143,-107,286,219,[42,48,118,105],gradient(0,-107,0,112,[black,k,black]),ivory)
      c.clip()
      path([[-162,21],[-64,-21],[0,8],[61,-44],[161,4],[161,144],[-161,144]],'#12141994',1,true)
      place(-165+330*progress,-41,.52,()=>box(-16,-162,22+55*f,327,1,'#ffffff4a'))
    })
    break
  }
  case 11:{
    box(-51,-231,102,58,12,metal(-51,102,steel))
    etch(-40,-225,80,30,16,'#00000077')
    place(144,-129,.74,()=>box(-30,-65,59,63,9,metal(-30,59,steel)))
    oval(0,10,210,210,metal(-210,420,steel),ivory,4)
    oval(0,10,192,192,shade(-192,384),k,3)
    place(0,10,0,()=>{
      for(let j=0;j<60;j++)place(0,0,j*T/60,()=>path([[0,-179],[0,j%5?-169:-155]],j%5?steel:pale,j%5?2:5))
      for(let j=0;j<12;j++)type(String(j?j*5:60),132*S(j*T/12),-132*C(j*T/12),20,pale,45)
      oval(0,68,48,48,black,steel,2)
      for(let j=0;j<12;j++)place(0,68,j*T/12,()=>disc(0,38,2,ivory))
      place(0,68,t*2.4,()=>path([[0,0],[0,-31]],k,3))
      place(0,0,phase*.4+progress*2+f*PI,()=>path([[0,32],[0,-160]],k,5))
      disc(0,0,11,k)
    })
    break
  }
  case 12:{
    for(let j=2;j>=0;j--){
      const reach=30+(f*.7+.3)*136*lift
      place(j*reach*.35,-25-reach*j*.55,.13*j*(1+lift)-.14,()=>{
        enamel(-205,-109,410,218,22,[k,'#b1b0b9','#e4d4c5'][j])
        box(-168,-45,58,45,10,metal(-168,58,'#c4ae89'))
        oval(135,-49,28,28,null,black,3);oval(157,-49,28,28,null,black,3)
      })
    }
    box(-254,-26,508,250,33,shade(-254,508),steel)
    c.setLineDash([6,6]);box(-242,-13,484,224,24,null,'#ffffff85');c.setLineDash([])
    type(text,0,100,36,k,360)
    break
  }
  case 13:{
    const steps=150
    function pointOnInk(j){
      const u=j/steps
      return [-371+605*u+43*S(u*32),110+47*C(u*32)+17*S(u*11)]
    }
    for(let j=0;j<steps*progress;j++)path([pointOnInk(j),pointOnInk(j+1)],k,(2+f*9)*(1+.48*S(j*.4)))
    const [X,Y]=pointOnInk(steps*progress)
    place(X,Y,.69,()=>{
      box(-37,-383,74,254,[30,30,6,6],shade(-37,74),steel)
      box(-40,-167,80,26,6,metal(-40,80))
      path([[0,0],[-49,-96],[-29,-134],[29,-134],[49,-96]],metal(-49,98),1,true)
      path([[0,-1],[0,-75]],black,3)
      disc(0,-75,8,black)
      path([[-22,-103],[0,-122],[22,-103]],black,3)
    })
    break
  }
  case 14:{
    const beat=abs(S(phase*3))**6
    for(let j=0;j<4;j++){
      const r=200+fract(j*.25+t*.38)*175
      oval(0,53,r,r*.45,null,k+'45',1.2)
    }
    box(-159,-232,334,460,27,metal(-159,334,steel))
    box(-175,-225,328,460,24,shade(-175,328),steel)
    for(const [Y,r] of [[-131,72],[70,132]]){
      const push=beat*(.04+f*.07)+lift*.04
      oval(-12,Y,r,r,black,steel,3)
      oval(-12,Y,r*.92,r*.92,null,k,4)
      oval(-12,Y,r*(.74+push),r*(.74+push),shade(-115,210),'#45454e',8)
      oval(-12,Y,r*(.32+push),r*(.32+push),metal(-58,90,steel))
    }
    break
  }
  case 15:{
    c.transform(1,.015,-.04,.86,0,0)
    for(const sign of [-1,1]){
      const X=sign<0?-366:0
      box(X,-211,366,451,13,k)
      for(let j=4;j>=0;j--)box(X,-214+j*4,366,424,10,ivory,'#bdb9aa')
      if(sign===1)artwork(25,-189,317,375)
      else{
        type(text,-184,-99,38,black,298)
        for(let j=0;j<12;j++)box(-319,-25+j*14,269-107*(j%5===4),4,2,'#57524e60')
      }
    }
    box(-17,-208,34,416,0,gradient(-17,0,17,0,['#00000000','#0000005c','#00000000']))
    const reach=340*(1-2*progress)
    const height=218+(14+52*f)*(1-abs(2*progress-1))
    c.beginPath();c.moveTo(0,-207)
    c.quadraticCurveTo(reach*.6,-height-32,reach,-height)
    c.lineTo(reach,403-height);c.quadraticCurveTo(reach*.55,181,0,206);c.closePath()
    c.fillStyle=gradient(0,0,reach||1,0,['#d2cfc7',ivory,'#ffffff','#d6d3cc']);c.fill()
    if(abs(reach)>45)type(words[1]||text,reach*.5,-6,26,black,abs(reach)*.87)
    break
  }
  case 16:{
    for(let j=0;j<2;j++){
      const d=j?1:-1
      place(d*(38+progress*118),d*34,d*.62+.1*S(t),()=>{
        const band=19+f*27
        for(let r=band;r>=0;r-=2)oval(0,r-band/2,204,114,null,r<2?metal(-204,408):r>band*.6?'#786151':'#b98b52',band*.69)
        oval(0,-band*.5,204,114,null,ivory,2)
        const a=phase+d
        glow(204*C(a),114*S(a)-band*.5,29,'#ffffffcb')
      })
    }
    break
  }
  case 17:{
    box(-114,37,228,181,24,gradient(-114,0,114,0,['#ffffff48','#ffffff08','#ffffff26']),steel)
    for(let j=0;j<170;j++)disc((rnd(j+6)-.5)*201,203-rnd(j)*43,4+rnd(j)*4,'#805d41')
    for(let j=0;j<25;j++)disc((rnd(j)-.5)*76,48+112*fract(t*1.4+j*.617),2+k.length*.09,k)
    const gap=29*(lift+f)
    box(-121,-148-gap,242,200,15,shade(-121,242),steel)
    etch(-107,-127-gap,214,144,32,'#ffffff33')
    box(-124,20-gap,248,26,6,metal(-124,248))
    const crank=phase*2+mx*.01
    path([[0,-149-gap],[0,-172-gap],[231*C(crank),-174-gap+36*S(crank)]],ivory,12)
    oval(231*C(crank),-174-gap+36*S(crank),36,25,metal(231*C(crank)-36,72))
    break
  }
  case 18:{
    const top=-115-lift*(67+54*f)
    for(const X of [-80,80]){
      box(X-9,top,18,156,3,metal(X-9,18,steel))
      box(X-21,183,42,52,17,shade(X-21,42),steel)
    }
    box(-103,top,206,25,15,shade(-103,206),steel)
    box(-168,-111,336,311,45,shade(-168,336),steel)
    box(-169,-111,300,311,43,metal(-169,300))
    for(let j=0;j<7;j++)box(-141+j*38,-78,16,242,10,'#18192647','#ffffff65')
    box(-66,-25,99,38,9,black,steel)
    type(text,-17,-6,17,ivory,87)
    box(137,-20,37,92,10,black,steel)
    break
  }
  case 19:{
    const gap=(19+f*47)*lift
    place(0,-gap,-.047,()=>{
      c.beginPath();c.moveTo(-338,59)
      c.quadraticCurveTo(-354,-51,-326,-105)
      c.bezierCurveTo(-260,-154,-237,15,-131,-74)
      c.lineTo(-91,-153);c.lineTo(128,-26)
      c.bezierCurveTo(200,15,356,-7,347,54)
      c.quadraticCurveTo(204,107,-338,59)
      c.fillStyle=gradient(-334,-97,143,95,[black,k,k,ivory]);c.fill()
      c.save();c.clip()
      for(let j=0;j<38;j++)path([[-311+j*20,105],[-413+j*20,-165]],'#15161c24',2)
      path([[-354,-53],[-210,-15],[-178,70],[-366,56]],black,1,true)
      path([[-153,10],[-53,-42],[36,23],[156,-10]],black,17)
      c.restore()
      for(let j=0;j<6;j++)path([[-95+j*36,-130+j*21],[-135+j*36,-79+j*21]],ivory,8)
    })
    path([[-342,75],[-125,82],[162,71],[351,47],[320,103],[118,135],[-233,135],[-337,112]],gradient(0,74,0,135,[ivory,'#9d9da3']),1,true)
    for(let j=0;j<15;j++)box(-320+j*42,145+gap-.0005*(j*42-259)**2,39,20,7,j%3?black:k,steel)
    break
  }
}
    })(id-320)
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