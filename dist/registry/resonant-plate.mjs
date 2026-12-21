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
    "id": 678,
    "tint": "#a8bfff",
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




















  /* collection 660 */
  if (id>=660 && id<680) {
    (function renderSection(n){
// Mechanical studies. Keep all systems seekable from the simulation clock.
const horizontal=mx/500, vertical=my/300
const phase=t+horizontal*.9+vertical*.5
const metal=gradient(-190,-200,100,180,[pale,k,mid,dark,k])
c.lineCap='round'
c.lineJoin='round'
function circle(X,Y,r,colour,width=1,start=0,end=T) {
  c.beginPath()
  c.arc(X,Y,r,start,end)
  c.lineWidth=width
  c.strokeStyle=colour
  c.stroke()
}
function bead(X,Y,r) {
  const enamel=c.createRadialGradient(X-r*.32,Y-r*.43,r*.02,X,Y,r)
  enamel.addColorStop(0,pale)
  enamel.addColorStop(.39,k)
  enamel.addColorStop(.9,dark)
  enamel.addColorStop(1,k)
  disc(X,Y,r,enamel)
}
function pivot(X,Y,r=11) {
  disc(X,Y,r,dark)
  circle(X,Y,r,k,2)
  disc(X,Y,r*.33,pale)
}
function baseLine(X,Y,width) {
  path([[X,Y],[X+width,Y]],mid,1.4)
  for (let i=0;i<=width;i+=16) path([[X+i,Y],[X+i-6,Y+9]],soft,1.2)
}
function spring(A,B,r) {
  const points=[]
  for(let i=0;i<=22;i++) {
    const u=i/22
    points.push([A[0]*(1-u)+B[0]*u+(i===0||i===22?0:i%2?r:-r),A[1]*(1-u)+B[1]*u])
  }
  path(points,k,2.8)
}
switch(n) {
  case 0: {
    const R=103+vertical*27
    const d=R*(.25+f*1.04)
    const wheel=345*S(phase*.56)
    const pen=X=>[X-d*S(X/R),110-R+d*C(X/R)]
    baseLine(-433,110,866)
    const locus=[]
    for(let X=-350;X<=350;X+=3) locus.push(pen(X))
    path(locus,soft,2)
    path(locus.slice(0,1+floor((wheel+350)/3)),k,4)
    circle(wheel,110-R,R,metal,8)
    circle(wheel,110-R,R-8,mid,1)
    const point=pen(wheel)
    path([[wheel,110-R],point],pale,3)
    pivot(wheel,110-R)
    bead(...point,13)
    break
  }
  case 1: {
    // The pitch circles touch. Each advance of one tooth drives one tooth in its neighbour.
    const pitch=8, turn=phase*4
    function gear(X,Y,teeth,rotation) {
      const pitchRadius=teeth*pitch
      const tooth=7+f*6
      c.save()
      c.translate(X,Y)
      c.rotate(rotation)
      const outline=[]
      for(let i=0;i<teeth;i++) for(const j of [-.5,-.34,-.17,.17,.34]) {
        const a=(i+j)*T/teeth, r=pitchRadius+(abs(j)<.3?tooth:-tooth)
        outline.push([r*C(a),r*S(a)])
      }
      path(outline,k+'33',1,true)
      path([...outline,outline[0]],k,2)
      circle(0,0,pitchRadius-22,metal,10)
      for(let i=0;i<6;i++) {
        c.rotate(PI/3)
        path([[20,0],[pitchRadius-26,0]],mid,9)
        disc(pitchRadius-22,0,3,pale)
      }
      circle(0,0,22,k,4)
      pivot(0,0)
      c.restore()
    }
    gear(-254,0,14,-turn/14+PI/14)
    gear(2,0,18,turn/18)
    gear(234,0,11,-turn/11)
    break
  }
  case 2: {
    const rows=9, step=56, bins=Array(rows+1).fill(0)
    for(let j=0;j<rows;j++) for(let i=0;i<=j;i++) {
      disc((i-j/2)*step,j*40-159,4,pale)
    }
    for(let seed=0;seed<80;seed++) {
      const age=fract(t*.171+seed/80)*(rows+3)
      let X=0
      for(let j=0;j<rows;j++) {
        const direction = rnd(67*seed+j)<.5+horizontal*.22?-1:1
        if(floor(age)===j) {
          const u=fract(age)
          disc(X+direction*step*.5*u,-167+(j+u)*40-(7+19*f)*4*u*(1-u),6,k)
        }
        X+=direction*step*.5
      }
      bins[Math.round(X/step+rows/2)]++
    }
    for(let i=0;i<=rows;i++) {
      const height=min(69,bins[i]*3.1)
      box((i-rows/2)*step-22,269-height,44,height,4,mid)
    }
    baseLine(-291,271,582)
    break
  }
  case 3: {
    const L=-332,R=298+61*horizontal+20*C(t*.7)
    const A=-117,B=-109+89*vertical+35*S(t*.89)
    const scale=217+(1-f)*404
    const origin=(L+R)/2-scale*Math.asinh((A-B)/(2*scale*Math.sinh((R-L)/(2*scale))))
    const top=A+scale*Math.cosh((L-origin)/scale)
    const from=Math.sinh((L-origin)/scale),to=Math.sinh((R-origin)/scale)
    const chain=[]
    for(let i=0;i<=42;i++) {
      const u=Math.asinh(from+(to-from)*i/42)
      chain.push([origin+scale*u,top-scale*Math.cosh(u)])
    }
    for(let point of [[L,A],[R,B]]) {
      const [X,Y]=point
      box(X-8,Y,16,208-Y,6,metal)
      baseLine(X-38,208,76)
    }
    path(chain,mid,5)
    for(const point of chain) bead(...point,8)
    pivot(L,A,15); pivot(R,B,15)
    break
  }
  case 4: {
    // Clip each film to its radical cell so neighbouring bubbles share a chord.
    const bubbles=[]
    for(let i=0;i<21;i++) {
      const Y=(fract(i/21-t*.039)-.5)*580
      const X=(rnd(i+55)-.5)*634+53*S(t*.7+i)+horizontal*Y*.42
      const R=(47+rnd(i*13)*51)*(.8+.35*f)
      bubbles.push({X,Y,R})
    }
    for(const a of bubbles) {
      const {X,Y,R}=a
      c.save(); c.translate(X,Y)
      c.globalAlpha=clamp((290-abs(Y))/94)
      for(const b of bubbles) {
        const dx=b.X-X,dy=b.Y-Y,d=hypot(dx,dy)
        if(d<.01||d>=R+b.R) continue
        const along=(d*d+R*R-b.R*b.R)/(2*d), angle=Math.atan2(dy,dx)
        c.rotate(angle)
        c.beginPath(); c.rect(-600,-600,600+along,1200); c.clip()
        path([[along,-R],[along,R]],mid,1)
        c.rotate(-angle)
      }
      const r=c.createRadialGradient(0,0,0,0,0,R)
      r.addColorStop(0,k+'08');r.addColorStop(.85,k+'22');r.addColorStop(1,k+'9a')
      disc(0,0,R,r)
      circle(0,0,R-8,pale,2.4,3.75+vertical*.27,4.29+vertical*.27)
      circle(0,0,R-3,k,2,.55,1.67)
      c.restore()
    }
    break
  }
  case 5: {
    const power=322-150*f+23*horizontal
    const angle=vertical*.28+.078*S(t)
    for(let j=-5;j<=5;j++) {
      const height=j*31
      const slope=angle-height/power
      path([[-415,height-415*angle],[0,height],[384,height+384*slope]],mid,1.6)
      const X=fract(t*.26+.23*j)*799-415
      disc(X,height+X*(X>0?slope:angle),3.9,pale)
    }
    const bulge=42+f*70
    c.beginPath()
    c.moveTo(0,-210);c.quadraticCurveTo(bulge,0,0,210);c.quadraticCurveTo(-bulge,0,0,-210)
    c.fillStyle=gradient(-bulge/2,0,bulge/2,0,[k+'ad',soft,k+'13',mid])
    c.fill();c.strokeStyle=pale;c.lineWidth=2;c.stroke()
    circle(power,angle*power,16,k,2)
    break
  }
  case 6: {
    const angle=phase*1.8,R=82+54*f
    const X=-192+R*C(angle),Y=R*S(angle)
    const slide=X+sqrt(388**2-Y*Y)
    circle(-192,0,151,soft,18)
    circle(-192,0,R,mid,2)
    circle(-192,0,73,k+'25',56)
    for(let sign of [-1,1]) {
      box(-14,sign*85-8,409,16,5,metal)
      box(slide-37,sign*56-12,74,24,6,k)
    }
    box(slide-30,-55,60,110,6,metal)
    path([[-192,0],[X,Y]],k,29)
    path([[X,Y],[slide,0]],pale,14)
    path([[X,Y],[slide,0]],mid,6)
    pivot(-192,0,27); pivot(X,Y,20);pivot(slide,0,16)
    break
  }
  case 7: {
    const offset=horizontal*89
    const theta=.38*S(t*1.6)+f*.4-.2+offset/472
    path([[offset-92,190],[offset,0],[offset+92,190]],soft,1,true)
    baseLine(offset-114,190,228)
    const end=sign=>[offset+(sign*307-offset)*C(theta),-39+(sign*307-offset)*S(theta)]
    path([end(-1),end(1)],metal,18)
    pivot(offset,-39,22)
    for(const sign of [-1,1]) {
      const [X,Y]=end(sign)
      const R=39+23*(sign>0?f:1-f)
      path([[X,Y],[X,Y+84]],pale,2)
      pivot(X,Y,9)
      bead(X,Y+112,R)
    }
    break
  }
  case 8: {
    const camber=29+57*f,incidence=.26*vertical+.06*S(t)
    c.rotate(incidence)
    const section=[]
    for(const side of [-1,1]) for(let i=0;i<=80;i++) {
      const u=side<0 ? i/80:1-i/80
      section.push([460*u-220,(side*camber-18)*sqrt(u)*(1-u)*2.2])
    }
    for(let j=-10;j<=10;j++) {
      if(!j) continue
      const flow=X=>{
        const u=(X+220)/460, depth=abs(j)
        const deflect=exp(-((X+49)**2)/64400)
        const envelope=(Math.sign(j)*camber-18)*deflect
        return [X,20*j+envelope*(1-depth*.074)-incidence*X*.66]
      }
      const line=[]
      for(let X=-425;X<=425;X+=7) line.push(flow(X))
      path(line,soft,1.4)
      for(let i=0;i<6;i++) {
        const X=fract(t*(j<0?.35:.25)+i/6+rnd(j))*836-418
        path([flow(X),flow(X+12)],k,2)
      }
    }
    path(section,metal,1,true)
    path(section,pale,1.4)
    break
  }
  case 9: {
    const origin=-245+horizontal*92
    for(let j=0;j<10;j++) {
      const age=fract(j/10+.126*t)
      const sign=j%2?1:-1
      const X=origin+54+age*677
      const Y=sign*(47+age*87*f)+vertical*(1-age)*88
      c.globalAlpha=S(PI*age)**.56
      for(let q=0;q<5;q++) {
        const spiral=[]
        for(let i=0;i<78;i++) {
          const u=i/78
          const a=sign*(u*8-age*7+.16*q)
          const r=(13+65*u**2)*(.6+age)
          spiral.push([X+r*C(a),Y+r*S(a)*.85])
        }
        path(spiral,q===2?k:mid,1.5)
      }
    }
    c.globalAlpha=1
    bead(origin,88*vertical,53)
    break
  }
  case 10: {
    const gap=54+68*f,wavelength=38+11*horizontal+5*vertical
    c.save()
    c.beginPath();c.rect(-434,-231,831,462);c.clip()
    for(let j=0;j<11;j++) {
      const X=-151-(j+1-fract(t*.92))*wavelength
      path([[X,-230],[X,230]],mid,1.7)
    }
    c.globalCompositeOperation='lighter'
    for(let sign of [-1,1]) for(let j=0;j<18;j++) {
      circle(-151,gap*sign,(j+fract(t*.92))*wavelength,mid,1.6,-PI/2,PI/2)
    }
    c.restore()
    for(let [a,b] of [[-230,-gap-10],[-gap+10,gap-10],[gap+10,230]]) box(-158,a,14,b-a,5,metal)
    for(let Y=-228;Y<=228;Y+=4) {
      const phaseDiff=(hypot(545,Y-gap)-hypot(545,Y+gap))*PI/wavelength
      path([[401,Y],[403+42*C(phaseDiff)**2,Y]],k,3)
    }
    break
  }
  case 11: {
    const road=X=>152+(33+19*vertical)*S(X*.024+t*3.8)+14*C(X*.047+t*7.4+horizontal)
    const contour=[]
    for(let X=-426;X<=426;X+=4) contour.push([X,road(X)])
    path(contour,mid,3)
    const A=road(-213),B=road(213)
    const chassis=((A+B)/2-152)*(.68-.58*f)-103
    const pitch=(B-A)*(.85-.64*f)/426
    for(let sign of [-1,1]) {
      const X=213*sign,Y=road(X)-49
      spring([X,chassis+pitch*X],[X,Y],13)
      disc(X,Y,51,dark);circle(X,Y,44,metal,12)
      for(let j=0;j<6;j++) {
        const a=t*3+j*PI/3
        path([[X,Y],[X+34*C(a),Y+34*S(a)]],mid,3)
      }
      pivot(X,Y,13)
    }
    c.translate(0,chassis);c.rotate(Math.atan(pitch))
    box(-330,-46,660,57,17,metal)
    box(-302,-33,538,30,10,dark)
    box(264,-32,42,25,7,pale)
    break
  }
  case 12: {
    const water=(X,j)=>77+vertical*68-13*j+(29+f*46)*S(X*.009+t*1.3+j*.48)+13*C(X*.021-t*1.2+horizontal)
    for(let j=3;j>=0;j--) {
      if(j===0) {
        const X=60*S(t*.51)+horizontal*119
        c.save()
        c.translate(X,water(X,0))
        c.rotate(Math.atan((water(X+1,0)-water(X-1,0))/2)*.62)
        box(-16,-183,32,151,8,metal)
        for(let stripe=0;stripe<3;stripe++) box(-16,-151+stripe*42,32,21,2,dark)
        bead(0,-181,23)
        box(-69,-39,138,86,36,k)
        box(-62,-21,124,15,6,pale)
        c.restore()
      }
      const wave=[]
      for(let X=-440;X<=440;X+=5) wave.push([X,water(X,j)])
      path([...wave,[440,248],[-440,248]],gradient(0,0,0,248,[k+'64',dark]),1,true)
      path(wave,j===0?pale:mid,2)
    }
    break
  }
  case 13: {
    // Project each cage and split at the equator for rear/front occlusion.
    const yaw=phase*.58, pitch=.25+.88*f+.31*vertical
    const rings=[]
    for(let j=0;j<3;j++) {
      const radius=220-34*j
      const tilt=pitch+j*PI/2
      const bearing=yaw*(j+1)
      for(let half=0;half<2;half++) {
        const arc=[]
        for(let i=0;i<=88;i++) {
          const a=PI*(i/88+half),u=radius*C(a),v=radius*S(a)*C(tilt)
          arc.push([u*C(bearing)-v*S(bearing),u*S(bearing)+v*C(bearing)])
        }
        rings.push({arc,front:(half===0)===(S(tilt)>0)})
      }
    }
    for(const front of [false,true]) {
      if(front) bead(0,0,102)
      for(const ring of rings) if(ring.front===front) {
        path(ring.arc,front?metal:mid,13)
        path(ring.arc,front?pale:k,1.5)
        pivot(...ring.arc[0],9)
      }
    }
    break
  }
  case 14: {
    const speed=.39+1.3*f
    const angle=horizontal*PI*.5+.24*vertical
    for(let radius of [56,109,161,216]) circle(0,0,radius,soft,1.3)
    for(let j=0;j<24;j++) {
      const a=T*j/24+t*speed
      path([[0,0],[216*C(a),216*S(a)]],soft,1)
      disc(216*C(a),216*S(a),j%3===0?4:1.6,k)
    }
    for(let j=0;j<3;j++) {
      const trajectory=[]
      const age=fract(t*.35+j/3)
      for(let i=0;i<=60;i++) {
        const u=age*i/60, a=angle+T*j/3+speed*u*2.85
        trajectory.push([211*u*C(a),211*u*S(a)])
      }
      path(trajectory,k,2.4)
      bead(...trajectory[60],12)
    }
    pivot(0,0,18)
    break
  }
  case 15: {
    const s=fract(t/6), flow=clamp(s/.86)
    c.rotate(PI*(floor(t/6)+ease(clamp((s-.86)/.14)))+.08*vertical)
    for(let sign of [-1,1]) {
      const body=[[-135,208*sign],[-135,148*sign],[-9,8*sign],[9,8*sign],[135,148*sign],[135,208*sign]]
      path(body,k+'12',1,true)
      path(body,k,3)
      box(-161,sign*220-11,322,22,8,metal)
    }
    const top=156*sqrt(1-flow), bottom=158*flow
    path([[-top*.78,-top-16],[top*.78,-top-16],[0,-8]],mid,1,true)
    const half=120-84*flow
    path([[-127,205],[-half,205-bottom],[half,205-bottom],[127,205]],mid,1,true)
    if(flow<1) for(let i=0;i<40+55*f;i++) {
      const u=fract(t*1.6+rnd(i))
      const X=(rnd(i+27)-.5)*(5+12*f)+horizontal*20*u
      disc(X,8+(188-bottom)*u*u,1.66,k)
    }
    break
  }
  case 16: {
    const theta=(.17+.56*f)*(.55+.43*S(phase*1.64))
    const edge=68
    const spacing=edge*(C(theta)+S(theta))
    const square=[[-31,-31],[31,-31],[31,31],[-31,31],[-31,-31]]
    for(let j=-2;j<=2;j++) for(let i=-4;i<=4;i++) {
      const odd=(i+j)%2!==0
      c.save()
      c.translate(i*spacing,j*spacing);c.rotate(odd?theta:-theta)
      path(square,odd?soft:mid,1,true)
      path(square,odd?k:pale,1.5)
      for(let a of [-1,1]) for(let b of [-1,1])disc(34*a,34*b,2.8,pale)
      c.restore()
    }
    break
  }
  case 17: {
    const span=138+62*f
    for(let sign of [-1,1]) box(-418,sign*213-5,836,10,4,sign===1?k:pale)
    for(let j=-1.5;j<=1.5;j++) {
      const centre=j*span
      const sign=(j+.5)%2===0?1:-1
      for(let i=0;i<41;i++) {
        const trail=[]
        const reach=.18+.81*rnd(i+96)
        const angle=sign*(phase*(1.6-reach*.63)+T*rnd(i))
        for(let s=0;s<=18;s++) {
          const a=angle-s*sign*.029
          const Y=193*reach*S(a)
          trail.push([centre+span*.47*reach*C(a)+horizontal*Y*.14,Y])
        }
        path(trail,soft,1.6)
        disc(...trail[0],2.3,trail[0][1]>0?k:pale)
      }
    }
    break
  }
  case 18: {
    const point=(i,j)=>{
      const a=PI*i/42,b=PI*j/42
      const amp=73+f*57
      const y=amp*(S(3*a)*S(2*b)*C(t*3+horizontal)+S(a)*S(4*b)*S(t*2+vertical)*.61)
      return [(i-j)*9,(i+j-42)*4.22-y]
    }
    for(let j=0;j<=42;j++) {
      const row=[],column=[]
      for(let i=0;i<=42;i++) {
        row.push(point(i,j));column.push(point(j,i))
      }
      path(row,mid,1.2)
      path(column,soft,1)
    }
    for(let i=0;i<=42;i+=7) for(let j=0;j<=42;j+=7) disc(...point(i,j),2.4,pale)
    break
  }
  case 19: {
    const tilt=.94-.37*vertical+.08*S(t*.78)
    const speed=453+151*f,gravity=623
    const vx=speed*C(tilt),vy=speed*S(tilt)
    const total=2*vy/gravity
    const restitution=.34+.15*horizontal
    const duration=total*(1+restitution+restitution**2)
    const scale=min(1,790/(vx*duration))
    baseLine(-431,169,862)
    let origin=-385,arrival=0
    const timeOfThrow=fract(t*.34)*duration
    for(let j=0;j<3;j++) {
      const arc=[]
      const flight=total*restitution**j
      const point=u=>[origin+vx*scale*u,153-.5*gravity*u*(flight-u)]
      for(let i=0;i<=42;i++) arc.push(point(i*flight/42))
      path(arc,mid,2)
      if(timeOfThrow>=arrival&&timeOfThrow<arrival+flight) bead(...point(timeOfThrow-arrival),16)
      origin+=vx*scale*flight;arrival+=flight
      disc(origin,168,5,pale)
    }
    path([[-385,153],[-385+65*C(tilt),153-65*S(tilt)]],metal,23)
    pivot(-385,153,22)
    break
  }
}
    })(id-660)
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