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
    "id": 587,
    "tint": "#cd805e",
    "material": 0,
    "motion": 0,
    "detail": 56,
    "text": "Studio pieces|Fired Earth|Objects made by hand|STONEWARE   /   COLLECTION",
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
















  /* collection 580 */
  if (id>=580 && id<600) {
    (function renderSection(n){
// Brand posters share a type scale, with a separate illustration for each identity.
const [actionLabel='Discover', brand=text, line='', edition='', specimen='Ag']=words
const paper='#f6f2e7', black='#171917'
const lightPage=[1,2,3,7,8,10,12,13,14,17,18].includes(n)
const bg=lightPage?paper:'#0c1116', fg=lightPage?black:paper
const phase=t*.52+mx*.0016+flip*.8, sway=S(phase), depth=.45+f*.8
const left=(str,X,Y,size,width,weight=550,color=fg)=>{
  c.font=font(size,weight)
  c.textAlign='left';c.textBaseline='middle';c.fillStyle=color
  c.fillText(str,X,Y,width)
}
const oval=(X,Y,A,B,angle,color)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(X,Y,A,B,angle,0,T);c.fill()
}
const rule=(x1,y1,x2,y2,color=fg,width=1)=>path([[x1,y1],[x2,y2]],color,width)
const fill=(points,color)=>path(points,color,1,true)
const crop=(X,Y,A,B,fn)=>{
  c.save();c.beginPath();c.rect(X,Y,A,B);c.clip();fn();c.restore()
}
const link=(X,Y,width=220)=>{
  const on=hasFocus||active&&abs(mx-X)<width/2&&abs(my-Y)<29
  box(X-width/2,Y-29,width,58,30,on?bg:fg,fg)
  type(actionLabel,X-15,Y,19,on?fg:bg,width-65,600)
  const ax=X+width/2-29+(on?4:0)
  path([[ax-9,Y+6],[ax+4,Y-7],[ax-8,Y-7],[ax+4,Y-7],[ax+4,Y+5]],on?fg:bg,2)
  hotspot(0,X,Y,width,58)
}
const side=(titleSize=104,width=395)=>{
  left(edition,-436,-228,16,410,650)
  left(brand,-440,-50,titleSize,width,700)
  left(line,-434,46,29,width,450)
  link(-323,209)
}
const mast=()=>{
  left(brand,-438,-206,84,576,700)
  left(edition,168,-214,16,264,620)
  rule(-434,-135,434,-135,fg+'55')
  left(line,-434,214,32,580,470)
  link(327,213)
}
box(-w/2,-h/2,w,h,0,bg)
c.lineJoin='round'
switch(n){
  case 0:{
    const sunY=-110+25*sway+my*.08
    disc(77+mx*.07,sunY,127,gradient(0,sunY-130,0,sunY+130,[paper,k]))
    for(let j=0;j<26;j++){
      const pts=[[-w/2,350]]
      for(let i=-w/2;i<=w/2+14;i+=14){
        const offset=S(.012*i-1.5*phase+j*.32)*24+C(.008*i+j*.15+phase)*28
        pts.push([i,1+j*12+depth*offset])
      }
      fill([...pts,[w/2,350]],bg)
      path(pts.slice(1),j%5===0?k:mid,j%5===0?3:1)
    }
    box(-w/2,120,w/2+375,205,0,gradient(0,120,0,205,[bg+'00',bg]))
    left(edition,-440,-227,17,360)
    left(brand,-447,-127,95,390,490)
    left(line,-440,220,29,500,470)
    link(324,220)
    break
  }
  case 1:{
    for(let i=3;i>=0;i--){
      c.save();c.translate(225+i*14,-13+i*8);c.rotate((i-1.5)*.073+sway*.06)
      box(-142,-202,284,404,3,i%2?k:black,black)
      if(!i){
        crop(-141,-201,282,402,()=>{
          for(let j=0;j<12;j++){
            const dx=(16+31*f)*S(phase+j*.32)
            box(-155+dx,-175+j*27,272,18,0,k)
            box(65-dx,-175+j*27,42,18,0,paper)
          }
          type(brand,0,169,46,paper,236,850)
        })
      }
      c.restore()
    }
    side()
    break
  }
  case 2:{
    const fruit=(X,Y,r,turn,color)=>{
      disc(X+5,Y+6,r+2,'#5434091c');disc(X,Y,r,color);disc(X,Y,r*.91,paper)
      for(let j=0;j<10;j++){
        const a=j*T/10+turn
        c.beginPath();c.moveTo(X+9*C(a),Y+9*S(a))
        c.arc(X,Y,r*.84,a-.28,a+.28);c.closePath();c.fillStyle=color;c.fill()
        oval(X+.56*r*C(a),Y+.56*r*S(a),6,2.5,a,paper)
      }
    }
    fruit(282,89,147,-phase*.45,'#ffa18b')
    fruit(164-42*depth*sway,-73,164,phase*.56,k)
    oval(339,-162-my*.06,92,32,-.7+sway*.14,'#366831')
    side(136)
    break
  }
  case 3:{
    crop(-448,-119,896,275,()=>{
      box(-448,-119,896,275,0,k+'65')
      for(let i=0;i<4;i++){
        const a=-251+(74+98*f)*C(phase+i*1.3),b=94-i*66
        fill([[a,b],[a+445,b],[a+521,b-28],[a+78,b-28]],paper)
        box(a,b,445,33,0,k)
        fill([[a+445,b],[a+521,b-28],[a+521,b+6],[a+445,b+33]],'#875339')
        box(a+50,b+33,352,33,0,black)
        for(let j=0;j<12;j++)rule(a+62+j*29,b+33,a+62+j*29,b+66,'#ffffff5a',3)
      }
    })
    mast()
    break
  }
  case 4:{
    for(let i=0;i<91;i++){
      const X=(i-45)*9.5,peak=exp(-(((X-285*sway)/165)**2))
      const amp=10+(30+95*f)*(.09+peak)*abs(C(t*1.8+i*.26)*S(i*.61+t))
      box(X-3,14-amp,6,2*amp,3,gradient(0,-amp,0,amp,[k,paper,k+'45']))
    }
    left(edition,-435,-237,16,480)
    left(brand,-440,-164,84,735,680)
    disc(412,-207,9+3*S(3*t),k)
    left(line,-435,216,31,530)
    link(326,213)
    break
  }
  case 5:{
    const X=239,Y=1
    for(let i=0;i<120;i++){
      const a=i*T/120,L=i%10===0?35+28*f:i%2?6:15
      rule(X+195*C(a),Y+195*S(a),X+(195-L)*C(a),Y+(195-L)*S(a),i%10?k:paper,i%10?1.4:4)
    }
    const hand=(q,l,col,r)=>rule(X,Y,X+l*C(q),Y+l*S(q),col,r)
    hand(-2.65+sway*.07,102,paper,9)
    hand(active?Math.atan2(my-Y,mx-X):t*.25-.85,152,k,4)
    hand(t*T/60+1,178,'#ff7655',2);disc(X,Y,11,k);disc(X,Y,4,bg)
    side()
    break
  }
  case 6:{
    crop(-w/2,-140,w,320,()=>{
      for(let row=-12;row<=12;row++){
        const pts=[]
        for(let X=-w/2;X<w/2+10;X+=12){
          const force=exp(-(((X-118-mx*.23)/195)**2))
          pts.push([X,20+row*12+Math.sign(row)*force*(45+85*f)+S(X*.009-phase*2)*12])
        }
        path(pts,row%3?k:paper,row%3?1.5:5)
      }
      const X=115+mx*.23,Y=15+my*.08
      disc(X,Y,135,bg);disc(X,Y,129,k);disc(X,Y,117,bg)
      for(let i=0;i<21;i++)rule(X,Y,X+118*C(i*T/21-t),Y+118*S(i*T/21-t),k,1.5)
      disc(X,Y,18,paper)
    })
    mast()
    break
  }
  case 7:{
    oval(210,214,189,18,0,'#43251428')
    const clay=gradient(34,0,377,0,['#714130',k,'#fad9b9',k,'#633c2d'])
    for(let i=-165;i<=190;i+=2){
      const q=(i+165)/355,r=68+(63+59*f)*S(q*PI)**2+16*C(q*T*1.4+phase*.6)
      oval(222,i,r,21,0,clay)
      if(i%8===0)oval(222,i+2,r,19,0,'#5a292715')
    }
    const mouth=68+16*C(phase*.6)
    oval(222,-166,mouth,21,0,'#f9dcc9');oval(222,-166,mouth-9,15,0,'#562d24')
    side(84)
    break
  }
  case 8:{
    const colors=['#166558',k,'#355593']
    crop(-434,-126,868,280,()=>{
      for(let i=0;i<3;i++){
        const pts=[]
        for(let j=0;j<=120;j++)pts.push([-446+j*7.5,13+(i-1)*47+(48+42*f)*S(j*.066+i*1.65)])
        path(pts,colors[i],14)
        for(let j=10;j<120;j+=20)disc(...pts[j],4,paper)
        const q=fract(phase*.16+i*.31)*120,j=floor(q)
        const ax=pts[j][0]+7.5*(q-j),ay=pts[j][1]+(pts[j+1][1]-pts[j][1])*(q-j)
        disc(ax,ay,14,black);disc(ax,ay,8,paper)
      }
    })
    mast()
    break
  }
  case 9:{
    const X=229,level=62-160*f+my*.13+24*sway
    box(X-49,-207,98,72,16,'#323c35')
    for(let i=-40;i<=40;i+=8)rule(X+i,-197,X+i,-166,'#b6deaa68',2)
    box(X-136,-150,272,362,62,'#24332d',k)
    c.save();c.clip()
    const water=[]
    for(let i=-145;i<=145;i+=5)water.push([X+i,level+10*S(i*.034+2*phase)])
    fill([...water,[X+145,218],[X-145,218]],gradient(0,level,0,214,[paper,k,'#64996d']))
    box(X-112,-130,16,290,9,'#ffffff36')
    type(brand,X,104,56,black,198,630)
    c.restore()
    side()
    break
  }
  case 10:{
    const X=220+mx*.09+30*sway,Y=-94+my*.14
    const strand=[]
    for(let i=0;i<70;i++){
      const q=i/69
      strand.push([X+q*(32+76*f)*S(q*T-phase)-175*q,Y+80+265*q])
    }
    path(strand,black,2)
    strand.forEach(([a,b],i)=>{if(i%11===6)fill([[a-18,b-6],[a+19,b+9],[a+13,b-12],[a-17,b+8]],k)})
    fill([[X,Y-133],[X+137,Y-34],[X,Y+111],[X-137,Y-34]],k)
    fill([[X,Y-133],[X,Y-34],[X-137,Y-34]],'#da4434')
    fill([[X,Y+111],[X,Y-34],[X+137,Y-34]],'#304e77')
    rule(X,Y-133,X,Y+111,black,2)
    side(87,417)
    break
  }
  case 11:{
    for(let i=0;i<14;i++){
      const height=230+rnd(i)*343,origin=18+39*i
      const kelp=[]
      for(let j=0;j<=36;j++){
        const q=j/36,a=origin+q*(S(q*6+i+phase)*(27+42*f)+mx*.12),b=320-q*height
        kelp.push([a,b])
        if(j>2&&j%3===0)oval(a+(j%2?15:-15),b-22,8,32,(j%2?.6:-.6)+.3*S(q*4+phase),i%3?k+'ab':'#1b5d50')
      }
      path(kelp,i%3?k:'#1b5d50',2)
    }
    side(87,386)
    break
  }
  case 12:{
    disc(226,14,197,'#4b231e18');disc(212,0,197,'#fffdf4')
    box(323,-32,113,64,27,'#dfdbc8');box(320,-16,93,32,15,paper)
    disc(212,0,163,'#eee8dc');disc(212,0,146,'#472011')
    for(let j=0;j<7;j++){
      const crema=[]
      for(let i=0;i<100;i++){
        const a=i*.066+j*T/7+phase*.64,r=2+i*1.29
        crema.push([212+r*C(a),r*S(a)])
      }
      path(crema,j%2?k:'#ffcf88',3+f*9)
    }
    side(101)
    break
  }
  case 13:{
    const spread=164+28*f
    rule(-74,-30,74,-30,black,13)
    for(const dir of [-1,1]){
      const X=dir*spread,Y=9
      disc(X,Y,137,black);disc(X,Y,125,gradient(X-95,-90,X+130,92,[paper,k,'#427da5']))
      c.save();c.clip()
      for(let i=-8;i<=8;i++){
        const xx=X+19*i+mx*.09+18*sway
        path([[xx-47,Y-130],[xx+52,Y+138]],i%4?'#fffaf538':'#fffaf592',i%4?3:8)
      }
      c.restore()
      rule(X+dir*124,-25,X+dir*210,-65,black,12)
    }
    mast()
    break
  }
  case 14:{
    disc(198+mx*.08,-33,163,k)
    for(let row=0;row<4;row++){
      const pts=[]
      for(let i=-10;i<=10;i++){
        const X=i*70+row*13+sway*row*16
        const Y=16+row*55-(65+f*96)*rnd(i+17*row)-C(X*.01)*35
        pts.push([X,Y])
      }
      fill([...pts,[700,350],[-700,350]],['#cfcbc3','#919391','#555b61','#202830'][row])
    }
    left(brand,-439,-212,91,590,770)
    left(edition,190,-228,16,249)
    left(line,-430,212,35,499,500,paper)
    link(317,210)
    break
  }
  case 15:{
    crop(5,-271,484,542,()=>{
      c.translate(269+mx*.05,7)
      c.transform(1,.22,-.25,.7+.21*f,0,0)
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
        const X=i*93-42,Y=j*93-42,shine=exp(-(((i+j-4*sway)/1.7)**2))
        box(X,Y,86,86,4,'#2b313d')
        box(X,Y,86,86,4,k+Math.round(220*shine+20).toString(16))
        for(let h1=1;h1<5;h1++)rule(X+h1*17,Y,X+h1*17,Y+86,'#ffffff3d',1.5)
      }
    })
    side(140)
    break
  }
  case 16:{
    const gap=6+46*f+18*sway
    for(const Y of [-108,126])rule(-w/2,Y,w/2,Y,k,1.3)
    const glyphs=Array.from(specimen)
    for(const d of [-1,1]){
      const X=d*(107+gap)
      type(glyphs[d===-1?0:1]||'g',X,-8,282,paper,213,650)
      for(const q of [-1,1])rule(X+q*106,-143,X+q*106,156,mid,1)
    }
    left(brand,-439,-221,68,484)
    left(edition,178,-218,16,263)
    left(line,-433,221,34,500)
    link(322,217)
    break
  }
  case 17:{
    const pitch=21+f*20
    crop(27,-242,419,485,()=>{
      const col=gradient(18,0,438,0,[k,'#ffe7b4',k])
      for(let j=-16;j<=16;j++){
        const Y=pitch*j+6*sway
        box(27,Y,419,pitch*.74,0,black)
      }
      for(let i=0;i<22;i++){
        const X=31+i*pitch+mx*.018+6*S(i+phase)
        box(X,-242,pitch*.72,485,0,col)
        for(let j=-16;j<=16;j++)if((i+j)%2===0)box(X,pitch*j+6*sway,pitch*.74,pitch*.74,0,black)
      }
    })
    side(94)
    break
  }
  case 18:{
    const X=230+mx*.05,Y=0
    for(let row=0;row<4;row++){
      const radius=105-24*row+22*f+10*S(phase+.7*row)
      for(let i=0;i<12;i++){
        const a=i*T/12+row*.3+phase*.1
        oval(X+radius*C(a),Y+radius*S(a),radius*.71,radius*.29,a+.2*S(phase+row),[k,'#f5afb2','#ed695e','#941d45'][row])
      }
    }
    disc(X,Y,30,'#ffcc54')
    for(let i=0;i<24;i++)disc(X+24*C(i*T/24),Y+24*S(i*T/24),2.4,black)
    side(90)
    break
  }
  case 19:{
    c.save()
    fill([[68,-177],[390,-177],[348,220],[111,220]],gradient(68,0,390,0,['#ae5427',k,'#ffc653','#994721']))
    c.clip()
    for(let i=0;i<100;i++){
      const r=2+4*rnd(i*3),q=fract(rnd(i)+t*(.07+.2*f)*r*.19)
      disc(70+rnd(i*4)*316+13*S(phase+i+q*7)+mx*.02,220-365*q,r,'#fff9c797')
    }
    box(109,-184,15,406,8,'#fff9eb40')
    c.restore()
    for(let i=0;i<12;i++)disc(86+26*i,-168+8*S(phase+i),26+15*rnd(i),paper)
    type(brand,228,24,72,black,244,880)
    side(88)
    break
  }
}
    })(id-580)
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