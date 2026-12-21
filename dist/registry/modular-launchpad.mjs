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
    "id": 235,
    "tint": "#c7a7ff",
    "material": 0,
    "motion": 0,
    "detail": 58,
    "text": "Home|Library|Gallery|Essentials|Brands|Pricing",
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
    "urls": [
      "https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/index.html",
      "https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/library.html",
      "https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/gallery.html",
      "https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/essentials.html",
      "https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/brands.html",
      "https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/pricing.html"
    ],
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
 // Stats data lives in Studio so exported embeds also accept the same editable content.
 let statsText,statsFields,statsNumber,statsValues,statsLabels
 // Stats are dashboard figures drawn from the scene text: "Title|values|labels" (comma lists), or "Title|number|caption" for single figures.
 // The same text is the canvas label, so screen readers get the numbers. A paused scene at time 0 (posters, reduced motion) is fully built;
 // otherwise figures build in once, then idle with gentle motion. Pointer or touch picks a value on charts.
 function drawStats(index,t,k,f,pointX,pointY,pointActive,pale){
  if(statsText!==o.text){
   statsText=o.text
   statsFields=o.text.split('|').slice(0,3).map(value=>value.trim())
   statsNumber ||= new Intl.NumberFormat('en',{maximumFractionDigits:1})
   statsValues=(statsFields[1]||'').split(',').filter(value=>value.trim()).map(Number).filter(Number.isFinite).slice(0,12)
   statsLabels=(statsFields[2]||'').split(',').map(s=>s.trim())
  }
  const [title,input,captions]=statsFields
  const settled=o.motion!==3&&o.paused&&t===0,tt=settled?99:o.motion===3?clamp(abs(t)/6)*3.6:abs(t),clock=abs(t)
  const build=(d=0,len=1.4)=>ease(clamp((tt-d)/len)),spring=(d=0,len=1.1)=>{const q=clamp((tt-d)/len);return q>=1?1:1-exp(-7*q)*C(11*q)}
  const hex=s=>[1,3,5].map(z=>parseInt(s.slice(z,z+2),16)),mix=(a,b,q)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*q).toString(16).padStart(2,'0')).join('')
  const muted=pale+'a6',grid='#ffffff14',track='#ffffff14',UP='#5be3a1',DOWN='#ff7d7d'
  const readout=(value,suffix='')=>statsNumber.format(value)+suffix
  // Phone legibility: on a small canvas the 830 px card shrinks until captions are under 8 CSS px, so small text is raised toward 11 CSS px (never more than 1.5x). Offscreen renders (posters, evidence) have no client width and are unchanged.
  const cssPerUnit=canvas.clientWidth&&canvas.width?min(canvas.width/1000,canvas.height/610)*canvas.clientWidth/canvas.width:1
  const legible=size=>size<30&&cssPerUnit<.5?min(size*1.5,max(size,11/cssPerUnit)):size
  const lt=(s,x,y,size,ink,limit,wt=700,al='left')=>{size=legible(size);c.font=font(size,wt);c.fillStyle=ink;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y,limit)}
  const halo=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,g)}
  const arc=(x,y,r,s0,e,col,wd,cap='round')=>{c.beginPath();c.arc(x,y,r,s0,e);c.strokeStyle=col;c.lineWidth=wd;c.lineCap=cap;c.stroke()}
  // Tabular figures: every digit takes the same width, so counting numbers never jitter.
  const tab=(s,x,y,size,ink,wt=800,al='left',limit=9999)=>{c.font=font(size,wt);const wd=cs=>{const dw=c.measureText('0').width;return [...cs].map(ch=>/\d/.test(ch)?dw:c.measureText(ch).width)}
   let ws=wd(s),tot=ws.reduce((a,b)=>a+b,0);if(tot>limit){size*=limit/tot;c.font=font(size,wt);ws=wd(s);tot=limit}
   let X=al==='center'?x-tot/2:al==='right'?x-tot:x;c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';[...s].forEach((ch,i)=>{c.fillText(ch,X+ws[i]/2,y);X+=ws[i]});return tot}
  const chip=(s,x,y,col)=>{c.font=font(21,700);const cw=c.measureText(s).width+56,X=x-cw,up=!/^[-−]/.test(s)
   box(X,y-22,cw,44,22,col+'26',col+'55');path(up?[[X+16,y+5],[X+25,y+5],[X+20.5,y-5]]:[[X+16,y-5],[X+25,y-5],[X+20.5,y+5]],col,1,true);c.font=font(21,700);c.fillStyle=col;c.textAlign='left';c.textBaseline='middle';c.fillText(s.replace(/^[+\-−]/,''),X+34,y,cw)}
  const smooth=P=>{c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length-1;i++)c.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);c.lineTo(P[P.length-1][0],P[P.length-1][1])}
  const area=(P,r,x0,x1,yb,col,lw=5)=>{c.save();c.beginPath();c.rect(x0-20,-2000,(x1-x0)*r+20+(r>=1?30:0),4000)
   c.clip();smooth(P);c.lineTo(P[P.length-1][0],yb);c.lineTo(P[0][0],yb);c.closePath();c.fillStyle=gradient(0,min(...P.map(p=>p[1])),0,yb,[col+'66',col+'00']);c.fill()
   smooth(P);c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke();c.restore()}
  const yAt=(P,x)=>{for(let i=1;i<P.length;i++)if(x<=P[i][0]||i===P.length-1){const a=P[i-1],b=P[i],q=clamp((x-a[0])/(b[0]-a[0]||1));return a[1]+(b[1]-a[1])*q}return P[0][1]}
  const palette=[k,'#ffd166','#5ad1e6','#b28cff','#7fd8be','#ff9c59','#9fb4ff','#ff5fa2']
  // Card frame, kicker title.
  box(-415,-217+10,830,444,34,'#00000038');box(-415,-217,830,444,34,gradient(-415,-217,-150,227,['#ffffff1c','#ffffff08']),k+'55');box(-414,-216,828,442,33,k+'0c');path([[-380,-216],[380,-216]],'#ffffff30',1)
  const L=-371,RR=371
  lt((title||'').toUpperCase(),L,-172,21,muted,RR*2-260,700)
  const sample=[[24,31,27,48,45,64,82],[12,19,16,33,38,32,53,55,74],[100,78,48,36,23],[52,31,17],[22,48,36,86,65,99,75],[52,14,-8,25,-5],[79,54,88,65],[20,48,65,76,82,98]][[1,3,6,7,8,9,10,11].indexOf(index)]
  const data=statsValues.length>1?statsValues:sample||[],labels=statsLabels
  const n=data.length,peak=max(1,...data.map(abs)),pct=(a,b=100)=>clamp(a/b)
  const caption=(i,fallback)=>labels[i]||fallback
  // Selected value: pointer or touch while interacting; otherwise the peak, then a slow auto-tour once built.
  const horizontalList=index===6||index===7||index===10,coordinate=horizontalList?(pointY+120)/300:(pointX+RR)/(RR*2)
  const peakIndex=data.indexOf(max(...data)),tour=!settled&&tt>3.2?floor((tt-3.2)/1.2+1)%Math.max(1,n):peakIndex
  const selected=pointActive?clamp(floor(coordinate*n),0,n-1):n?tour:0
  const tone=i=>i===selected?k:k+'88'
  c.save()
  if(index===0){
   // KPI: count-up figure, optional delta chip, sparkline with a pulsing head.
   const target=input&&statsValues.length?statsValues[0]:Math.round(100+9900*f),N=34,x0=L,x1=RR,yb=186,hh=100
   const sq=Array.from({length:N},(_,i)=>i/(N-1)*(.5+.8*f)+.12*S(i*1.3+3)+.07*S(i*3.1+6)),lo=min(...sq),hi=max(...sq),P=sq.map((v,i)=>[x0+(x1-x0)*i/(N-1),yb-8-(hh-8)*(v-lo)/(hi-lo||1)])
   if(captions)chip(captions,RR,-172,/^[-−]/.test(captions)?DOWN:UP)
   tab(readout(target*build(.1,1.7)),L,-52,138,pale,800,'left',RR*2)
   for(let g=0;g<3;g++)path([[x0,yb-g*hh/2],[x1,yb-g*hh/2]],grid,1)
   const r=build(.5,1.7);area(P,r,x0,x1,yb,k,5)
   const hx=x0+(x1-x0)*r,hy=yAt(P,hx);halo(hx,hy,34,k+'88');disc(hx,hy,9,pale)
   if(r>.98){const q=fract(clock*.7);c.globalAlpha=1-q;c.beginPath();c.arc(hx,hy,9+q*26,0,T);c.strokeStyle=k;c.lineWidth=3;c.stroke();c.globalAlpha=1}
   if(!settled&&tt>2.7&&tt<4){c.save();c.beginPath();c.roundRect(-415,-217,830,444,34);c.clip();const sx=-615+(tt-2.7)/1.3*1030;c.fillStyle=gradient(sx-90,-217,sx+90,-100,['#ffffff00','#ffffff26','#ffffff00']);c.fillRect(-415,-217,830,444);c.restore()}
  }
  if(index===1){
   // Isometric columns, springing up in turn; the selected column glows.
   const N2=Math.max(1,n),bw=min(78,600/N2),gap=bw*.45,tw=N2*bw+(N2-1)*gap,dx=18+26*f,dy=dx*.7,yb=146,H=225
   c.save();c.translate(0,yb+dy+18);c.scale(1,.1);halo(0,0,tw*.62,'#000000aa');c.restore()
   path([[-tw/2-30,yb],[tw/2+30,yb]],'#ffffff22',1)
   data.forEach((v,i)=>{const x=-tw/2+i*(bw+gap)-dx/2,sp=spring(.15+i*.14,1.1),hh=Math.max(4,H*max(0,v)/peak*sp*(1+(tt>2.6&&!settled?.03*S(clock*1.3+i*1.7):0))),col=i===selected?k:mix(k,'#7d7a92',.62),y=yb-hh
    if(i===selected)halo(x+bw/2+dx/2,y-dy,bw*1.2,k+'44')
    path([[x+bw,y],[x+bw+dx,y-dy],[x+bw+dx,yb-dy],[x+bw,yb]],mix(col,'#000000',.45),1,true)
    box(x,y,bw,hh,0,gradient(0,y,0,yb,[col,mix(col,'#000000',.38)]))
    path([[x,y],[x+dx,y-dy],[x+bw+dx,y-dy],[x+bw,y]],mix(col,'#ffffff',.5),1,true)
    tab(readout(v*max(0,sp)),x+bw/2+dx/2,y-dy-26,i===selected?30:25,i===selected?pale:pale+'cc',800,'center',bw+30)
    lt(caption(i,String(i+1)),x+bw/2+dx/2,yb+34,21,pale+'99',bw+gap,600,'center')})
  }
  if(index===2){
   // Globe: lit dot-sphere of land, route arcs with travelling pulses. The figure is the route count.
   const total=clamp(input&&statsValues.length?Math.round(statsValues[0]):Math.round(3+5*f),1,12),GX=190,GY=8,R=172,ry=(pointActive?pointX*.004:0)+clock*.28+.5,rx=.38
   const cities=[[51.5,-.1],[40.7,-74],[35.7,139.7],[-33.9,151.2],[25.2,55.3],[-23.5,-46.6],[1.35,103.8],[37.8,-122.4],[-26.2,28],[19.4,-99.1],[55.7,37.6],[28.6,77.2]]
   const rot=(lat,lon,r=1)=>{const a=lat*PI/180,b=lon*PI/180+ry;let X=r*C(a)*S(b),Y=-r*S(a),Z=r*C(a)*C(b);const Y2=Y*C(rx)-Z*S(rx),Z2=Y*S(rx)+Z*C(rx);return [GX+X*R,GY+Y2*R,Z2]}
   tab(readout(total*build(.2,1.2)),L,-50,132,pale,800,'left',330)
   lt(captions||'Active routes',L,50,28,muted,330,600)
   const sph=c.createRadialGradient(GX-R*.35,GY-R*.4,R*.1,GX,GY,R*1.05);sph.addColorStop(0,mix(k,'#101019',.72));sph.addColorStop(1,'#07060d');halo(GX,GY,R*1.35,k+'30');disc(GX,GY,R,sph)
   const NP=1300,ga=PI*(3-sqrt(5))
   for(let i=0;i<NP;i++){const lat=Math.asin(1-2*(i+.5)/NP)*180/PI,lon=(i*ga*180/PI)%360-180,p=rot(lat,lon);if(p[2]<=0)continue
    const la=lat*PI/180,lo=lon*PI/180,land=.55*S(lo*2.1+1)*C(la*3+.5)+.35*S(lo*3.7+la*2.2)+.3*C(lo*1.3-la*4.1)+.2*S(lo*6+la*5)>-.02
    c.fillStyle=land?mix(k,'#ffffff',.35)+Math.round(70+185*p[2]).toString(16).padStart(2,'0'):'#ffffff'+Math.round(10+22*p[2]).toString(16).padStart(2,'0');const s=land?3.2:1.7;c.fillRect(p[0]-s/2,p[1]-s/2,s,s)}
   const g=build(.3,1.6),N3=Math.max(2,total+1)
   for(let i=0;i<total;i++){const a=cities[i%12],b=cities[(i+1+i%3)%12],pts=[];if(a===b)continue
    const arcAt=u=>rot(a[0]+(b[0]-a[0])*u,a[1]+(((b[1]-a[1]+540)%360)-180)*u,1+(.16+.2*f)*S(PI*u))
    for(let s=0;s<=36;s++)pts.push(arcAt(s/36*g))
    c.lineWidth=2.4;c.lineCap='round';for(let s=1;s<pts.length;s++)if(pts[s][2]>-.1&&pts[s-1][2]>-.1){c.strokeStyle=k+Math.round(60+150*clamp(pts[s][2]+.4)).toString(16).padStart(2,'0');c.beginPath();c.moveTo(pts[s-1][0],pts[s-1][1]);c.lineTo(pts[s][0],pts[s][1]);c.stroke()}
    const q=arcAt(fract(clock*.4+i*.27));if(q[2]>0&&g>.95){halo(q[0],q[1],18,pale+'aa');disc(q[0],q[1],4,pale)}}
   for(let i=0;i<min(total+1,12);i++){const p=rot(cities[i][0],cities[i][1]);if(p[2]<=.05)continue;const pop=spring(.4+i*.12,.7);halo(p[0],p[1],22*pop,k+'88');disc(p[0],p[1],5.5*pop,pale)}
  }
  if(index===3){
   // Growth line: smooth area chart that draws itself, axis labels and a tooltip that follows the pointer or tours the data.
   const N2=Math.max(2,n),x0=L+30,x1=RR,yt=-110,yb=140,lo=min(...data,0),hi=max(...data)*1.12,sc=v=>yb-(yb-yt)*(v-lo)/(hi-lo||1)
   const P=data.map((v,i)=>[x0+(x1-x0)*i/(N2-1),sc(v)]),r=build(.2,1.8)
   for(let g=0;g<=3;g++){const y=yb-(yb-yt)*g/3;path([[x0,y],[x1,y]],grid,1);lt(statsNumber.format(Math.round(lo+(hi-lo)*g/3)),x0-12,y,17,pale+'66',60,600,'right')}
   data.forEach((v,i)=>{if(N2<=9||i%2===0)lt(caption(i,String(i+1)),P[i][0],yb+34,18,pale+'80',90,600,'center')})
   area(P,r,x0,x1,yb,k,5+4*f)
   const lerp=(a,b,q)=>a+(b-a)*q,scan=pointActive?clamp((pointX-x0)/(x1-x0)):selected/(N2-1),cur=r<1?r:lerp(1,clamp(scan,0,1),ease(clamp((tt-2.6)/.8)))
   const cx=x0+(x1-x0)*cur,cy=yAt(P,cx),fi=cur*(N2-1),i0=Math.min(N2-2,floor(fi)),val=data[i0]+(data[i0+1]-data[i0])*(fi-i0),near=Math.round(fi)
   path([[cx,cy],[cx,yb]],k+'66',2);halo(cx,cy,40,k+'77');disc(cx,cy,11,pale);disc(cx,cy,5,k)
   const txt=readout(val),tw=Math.max(110,txt.length*17+40),tx=Math.max(x0+tw/2,Math.min(x1-tw/2,cx))
   box(tx-tw/2,cy-92,tw,56,16,'#0b0a12ee','#ffffff38');lt(caption(near,String(near+1)),tx,cy-77,15,pale+'99',tw,600,'center');tab(txt,tx,cy-54,26,pale,800,'center',tw-20)
  }
  if(index===4){
   // Goal ring: thick ring with a glowing knob and a travelling highlight, ticks that light as it fills.
   const percent=clamp(input&&statsValues.length?statsValues[0]:Math.round(f*100),0,100),fraction=percent/100*spring(.2,1.5)
   const GX=190,R=128,th=14+26*f,a0=-PI/2
   tab(readout(percent*build(.2,1.5),'%'),L,-46,118,pale,800,'left',350);if(captions)lt(captions,L,48,27,muted,350,600)
   for(let i=0;i<72;i++){const a=a0+i/72*T,lit=i/72<fraction,r0=R+th/2+14,r1=r0+(i%6===0?22:12);path([[GX+r0*C(a),r0*S(a)],[GX+r1*C(a),r1*S(a)]],lit?k:'#ffffff1c',lit?4:3)}
   arc(GX,0,R,0,T,track,th)
   if(fraction>.002){halo(GX,0,R*1.3,k+'18');arc(GX,0,R,a0,a0+fraction*T,k,th);c.globalAlpha=.45;arc(GX,0,R+th*.22,a0,a0+fraction*T,pale,th*.22);c.globalAlpha=1
    const ca=a0+fraction*T*fract(clock*.32);if(!settled||clock>0){c.globalAlpha=.9;arc(GX,0,R,ca-.16,ca,pale,th*.5);c.globalAlpha=1}
    const ea=a0+fraction*T;halo(GX+R*C(ea),R*S(ea),th*2.4,k+'aa');disc(GX+R*C(ea),R*S(ea),th*.62,pale);disc(GX+R*C(ea),R*S(ea),th*.26,k)}
  }
  if(index===5){
   // Dot ledger: a 10 by 10 grid fills like a ledger being stamped; one dot is one percent.
   const percent=clamp(input&&statsValues.length?statsValues[0]:Math.round(f*100),0,100),fill=percent*build(.2,2)
   tab(readout(percent*build(.2,2),'%'),L,-46,118,pale,800,'left',350);if(captions)lt(captions,L,48,27,muted,350,600)
   lt(Math.round(fill)+' of 100',L,98,22,pale+'80',300,600)
   for(let i=0;i<100;i++){const X=40+(i%10)*37+18,Y=-140+floor(i/10)*34.5+14,on=i<fill,lead=abs(i-fill)<2.5&&fill<100
    if(on){if(lead)halo(X,Y,28,k+'88');disc(X,Y,(lead?14:11.5+3*f)*(1+(lead&&!settled?.12*S(clock*7-i):0)),mix(k,'#ffffff',.06+.35*(i/100)*(1-f)+(lead?.4:0)))}else disc(X,Y,8.5+2*f,'#ffffff16')}
  }
  if(index===6){
   // Funnel: tapering stages with the drop-off between each.
   const N2=Math.max(1,n),top=-122,rowH=292/N2,mx2=max(...data,1),cx=40,maxW=520
   data.forEach((v,i)=>{const nxt=data[i+1]??v*.78,g=build(.15+i*.14,.9),w0=maxW*max(0,v)/mx2*g,w1=maxW*max(0,nxt)/mx2*g,y0=top+i*rowH,y1=y0+rowH-(5+14*f),col=i===selected?k:mix(k,'#7d7a92',.6)
    c.save();if(i===selected)halo(cx,(y0+y1)/2,maxW*.5,k+'22')
    c.beginPath();c.moveTo(cx-w0/2,y0);c.lineTo(cx+w0/2,y0);c.lineTo(cx+w1/2,y1);c.lineTo(cx-w1/2,y1);c.closePath();c.fillStyle=gradient(cx-w0/2,0,cx+w0/2,0,[mix(col,'#000000',.28),col,mix(col,'#000000',.28)]);c.fill()
    c.restore()
    lt(caption(i,String(i+1)),L,(y0+y1)/2,23,i===selected?pale:pale+'bb',200,700)
    tab(readout(v*g),RR,(y0+y1)/2-(i?10:0),i===selected?34:29,pale,800,'right',150)
    if(i&&data[i-1])lt('−'+Math.round((1-v/data[i-1])*100)+'%',RR,(y0+y1)/2+18,17,DOWN,100,700,'right')})
  }
  if(index===7){
   // Share breakdown: donut segments sweep in; the selected one lifts out and the centre reads it back.
   const sum=data.reduce((a,v)=>a+max(0,v),0)||1,R=138,wd=34+16*f,cx=-190,cy=14,g=build(.15,1.6)
   let acc=-PI/2
   data.forEach((v,i)=>{const s=max(0,v)/sum*T,a=acc,b=acc+s*g,mid=(a+acc+s)/2,lift=i===selected?14:0,col=palette[i%palette.length]
    c.save();c.translate(lift*C(mid),lift*S(mid));if(b>a+.06)arc(cx,cy,R-wd/2+(i===selected?4:0),a+.02,b-.02,i===selected?col:col+'90',wd+(i===selected?8:0),'butt');c.restore();acc+=s})
   tab(readout(max(0,data[selected]||0)/sum*100*g,'%'),cx,cy-10,50,pale,800,'center',130);lt(caption(selected,String(selected+1)),cx,cy+30,21,muted,130,600,'center')
   const row=min(62,270/Math.max(1,n))
   data.forEach((v,i)=>{const ly=-110+(i+.5)*row+(270-row*n)/2,col=palette[i%palette.length],q=spring(.4+i*.12,.8);c.save();c.globalAlpha=(i===selected?1:.62)*clamp(q)
    box(70,ly-14,28,28,9,col);lt(caption(i,String(i+1)),114,ly,25,pale,230,700);tab(readout(max(0,v)/sum*100,'%'),RR,ly,28,pale,800,'right',130);c.restore()})
  }
  if(index===8){
   // Heatmap: stacked cells light up by value, with a glowing top cell on the selected day.
   const levels=5,slot=(RR*2)/Math.max(1,n),cw=Math.min(slot*.8,86)
   for(let i=0;i<n;i++){const X=L+(i+.5)*slot,ratio=clamp(data[i]/peak)*build(.1+i*.06,1.1)
    for(let row=0;row<levels;row++){const th2=(levels-row)/levels,lit=ratio>=th2-.001,part=ratio>th2-1/levels&&!lit
     const shade=lit?mix(k,'#ffffff',.12*(1-th2)+(i===selected?.2:0))+(i===selected?'':'cc'):part?k+Math.round(30+110*f).toString(16).padStart(2,'0'):'#ffffff12'
     if(lit&&row===levels-Math.ceil(ratio*levels)&&i===selected)halo(X,-100+row*48+18,cw,k+'55')
     box(X-cw/2,-112+row*48,cw,38,9,shade)}
    lt(caption(i,String(i+1)),X,178,21,i===selected?pale:muted,slot*.95,600,'center')
    tab(readout(data[i]),X,-134,i===selected?27:22,i===selected?pale:pale+'88',800,'center',slot)}
  }
  if(index===9){
   // Waterfall: running total with green gains, red losses, and a closing bar.
   const steps=[...data],totals=[0];for(const v of steps)totals.push(totals.at(-1)+v)
   const all=[...steps.map((v,i)=>({v,a:totals[i],b:totals[i+1],label:caption(i,String(i+1)),kind:i===0?'start':v<0?'down':'up'})),{v:totals.at(-1),a:0,b:totals.at(-1),label:'Total',kind:'total'}]
   const N2=all.length,slot=(RR*2)/N2,lo=min(0,...totals),hi=max(...totals),rg=(hi-lo)||1,yv=v=>150-(v-lo)/rg*250*1,cw=Math.min(slot*(.42+.4*f),92)
   path([[L,yv(0)],[RR,yv(0)]],'#ffffff26',1)
   all.forEach((s,i)=>{const X=L+(i+.5)*slot,g=build(.1+i*.14,.9),ya=yv(s.a),yb2=yv(s.a+(s.b-s.a)*g),col=s.kind==='down'?DOWN:s.kind==='up'?UP:k,sel=i===selected||(i===N2-1&&selected>=n)
    if(i)path([[X-slot+cw/2,yv(all[i-1].b)],[X-cw/2,yv(s.kind==='total'?s.b:s.a)]],'#ffffff30',2)
    if(sel)halo(X,(ya+yb2)/2,cw,col+'33')
    box(X-cw/2,min(ya,yb2),cw,Math.max(4,abs(ya-yb2)),8,gradient(0,min(ya,yb2),0,max(ya,yb2)+1,[col,mix(col,'#000000',.4)]),sel?pale+'88':'')
    tab((s.kind==='down'?'−':s.kind==='up'&&i?'+':'')+readout(abs(s.v)*g),X,min(ya,yb2)-24,sel?27:22,sel?pale:pale+'cc',800,'center',slot)
    lt(s.label,X,178,20,sel?pale:muted,slot*.95,600,'center')})
  }
  if(index===10){
   // Goal tracker: thick progress rows with a bright end cap and the percentage.
   const N2=Math.max(1,n),row=min(80,290/N2),y0=-120+(290-row*N2)/2
   data.forEach((v,i)=>{const Y=y0+i*row+row/2,g=build(.15+i*.14,1.2),bw=470,fillW=Math.max(0,bw*clamp(v/100)*g),col=i===selected?k:mix(k,'#7d7a92',.5),done=v>=100
    const th2=14+16*f;lt(caption(i,String(i+1)),L,Y-24,22,i===selected?pale:pale+'bb',360,700);box(L,Y+8-th2/2,bw,th2,th2/2,track)
    if(fillW>1){if(i===selected)halo(L+fillW,Y+8,40,k+'55');box(L,Y+8-th2/2,max(th2,fillW),th2,th2/2,gradient(L,0,L+max(th2,fillW),0,[mix(col,'#000000',.3),col]));disc(L+max(th2/2,fillW-th2/2),Y+8,th2*.22,pale+'cc')}
    tab(readout(v*g,'%'),RR,Y+4,i===selected?42:34,pale,800,'right',200);if(done)lt('✓',L+bw+34,Y+4,26,UP,40,800)})
  }
  if(index===11){
   // Milestone ladder: a stepped climb; each step lands, the selected one glows and reads back.
   const N2=Math.max(2,n),x0=L+20,x1=RR-20,yt=-100,yb=140,step=(x1-x0)/(N2-1),yv=v=>yb-(yb-yt)*clamp(v/peak)*1
   const nodes=data.map((v,i)=>[x0+i*step,yb-(yb-yv(v))*spring(.15+i*.14,1)])
   const r=build(.15,1.6);c.save();c.beginPath();c.rect(x0-40,-400,(x1-x0)*r+60,800);c.clip()
   c.beginPath();c.moveTo(x0,yb);nodes.forEach(([X,Y],i)=>{if(i){c.lineTo(X,nodes[i-1][1]);c.lineTo(X,Y)}else c.lineTo(X,Y)});c.lineTo(x1,yb);c.closePath();c.fillStyle=gradient(0,yt,0,yb,[k+'55',k+'00']);c.fill()
   c.beginPath();nodes.forEach(([X,Y],i)=>{if(i){c.lineTo(X,nodes[i-1][1]);c.lineTo(X,Y)}else c.moveTo(X,Y)});c.strokeStyle=k;c.lineWidth=4+4*f;c.lineJoin='round';c.stroke();c.restore()
   path([[x0,yb],[x1,yb]],'#ffffff22',1)
   nodes.forEach(([X,Y],i)=>{const on=build(.15+i*.2,.5);path([[X,Y],[X,yb]],grid,2);if(i===selected)halo(X,Y,44,k+'88');disc(X,Y,(i===selected?9+9*f:5+6*f)*on,i===selected?pale:k);if(i===selected)disc(X,Y,5,k)
    lt(caption(i,String(i+1)),X,yb+36,20,i===selected?pale:muted,step*.95,600,'center')})
   const [sx,sy]=nodes[selected]||[0,0],txt=readout(data[selected]??0),tw=Math.max(96,txt.length*17+36),tx=Math.max(L+tw/2,Math.min(RR-tw/2,sx))
   box(tx-tw/2,sy-70,tw,44,14,'#0b0a12ee','#ffffff38');tab(txt,tx,sy-48,26,pale,800,'center',tw-16)
  }
  c.restore()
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





















// END SECTIONS
  /* legacy drawings */
  if(id<260||isShowcaseNavigation(id)){
  function scene(i,X,Y,A,B){
   c.save();c.translate(X,Y);c.beginPath();c.rect(-A/2,-B/2,A,B);c.clip()
   if(!photo(i,-A/2,-B/2,A,B)){
    let alt=i%2
    c.fillStyle=gradient(0,-B/2,0,B/2,alt?[dark,'#30335e',k]:[k,'#ffe9c6','#f69068']);c.fillRect(-A/2,-B/2,A,B)
    const sx=(alt?-1:1)*A*.33,sy=-B*.24,sr=B*.105
    if(alt)for(let j=0;j<26;j++)disc((rnd(j+i*7)-.5)*A,(rnd(j*3+i)-.75)*B*.7,.6+1.3*rnd(j+31),'#ffffff'+(j%3?'66':'aa'))
    {const bloom=c.createRadialGradient(sx,sy,sr*.6,sx,sy,sr*3.2);bloom.addColorStop(0,alt?'#fff3dd55':'#fff2c466');bloom.addColorStop(1,'#fff0');c.fillStyle=bloom;c.fillRect(-A/2,-B/2,A,B)}
    disc(sx,sy,sr,alt?'#fff9ee':'#fff9dd')
    for(let j=0;j<5;j++){
     let pts=[[-A/2,B/2]]
     for(let a=-A/2;a<=A/2+5;a+=4)pts.push([a,B*(.035+j*.077+.092*S(a*.008+j*3+i)+.04*C(a*.021+j+i)+.025*S(a*.04+j))])
     pts.push([A/2,B/2]);path(pts,alt?['#35345a','#26264e','#202143','#17172d','#111120'][j]:['#d78970','#975d62','#674355','#402e43','#271e34'][j],1,true)
    }
   }
   c.restore()
  }
  // Product photography has a bounded stage so every scene fits phone and desktop crops.
  function productStage(colors,accent=k){
   box(-460,-250,920,500,30,gradient(-430,-240,435,245,colors),'#ffffff24')
   c.save();box(-460,-250,920,500,30);c.clip()
   const light=c.createRadialGradient(165,-92,12,165,-92,435)
   light.addColorStop(0,accent+'36');light.addColorStop(1,accent+'00')
   c.fillStyle=light;c.fillRect(-460,-250,920,500)
  }
  function productShadow(X,Y,rx,ry){
   c.save();c.translate(X,Y);c.scale(rx,ry)
   const shadow=c.createRadialGradient(0,0,0,0,0,1)
   shadow.addColorStop(0,'#08060b9e');shadow.addColorStop(1,'#08060b00');disc(0,0,1,shadow);c.restore()
  }
  function productCaption(title,subtitle,X,Y,color=pale,width=276){
   type(title,X,Y,56,color,width,750)
   if(subtitle)type(subtitle,X,Y+53,20,color,width,500)
  }
  function coverImage(i,a,b,r){
   box(-a/2,-b/2,a,b,r);c.clip()
   return photo(i,-a/2,-b/2,a,b)
  }
  function galleryProduct(){
   const drift=active?x:S(t*.67)*.42
   const imageCard=(i,W,H)=>{
    c.save()
    if(!coverImage(i,W,H,12)){
     const palettes=[['#e5dacb','#a88068','#5a3a33'],['#334b50','#183335','#0e2224'],['#f0bd97','#ca614f','#653752']]
     const colors=palettes[i%3]
     c.fillStyle=gradient(-W/2,-H/2,W/2,H/2,colors);c.fillRect(-W/2,-H/2,W,H)
     if(id===56){
      // Open candle jar with a warm glass rim, wax pool and flame reflected in the glass.
      c.save();c.translate(W*.054,0);productShadow(14,H*.34,W*.45,H*.12)
      box(-106,-29,212,160,22,gradient(-107,0,109,0,['#4c2a20','#ae714a','#d19d69','#603c2a','#291a17']),'#f8d5b4')
      c.beginPath();c.ellipse(0,-28,106,30,0,0,T);c.fillStyle=gradient(0,-60,0,2,['#6d4530','#fff2cb','#a36843']);c.fill()
      c.beginPath();c.ellipse(0,-28,94,21,0,0,T);c.fillStyle='#dfba83';c.fill()
      path([[0,-26],[-2,-48]],'#432622',3)
      const flicker=S(t*5)*3
      const light=c.createRadialGradient(0,-64,3,0,-64,65)
      light.addColorStop(0,'#fff7af9c');light.addColorStop(1,'#ffee9d00');disc(0,-64,65,light)
      c.beginPath();c.moveTo(-9,-49);c.bezierCurveTo(-24,-65,4+flicker,-80,1+flicker,-100);c.bezierCurveTo(4+flicker,-85,24,-58,9,-48);c.fillStyle=gradient(0,-99,0,-47,['#ffe9a2','#fffbea','#ffb04d']);c.fill()
      box(-65,29,130,54,2,'#f1e3cd');type(text,0,56,21,'#493126',116,750);c.restore()
     }else{
      c.save();c.translate(0,H*.08);c.rotate((i%3-1)*.13);productShadow(16,H*.30,W*.49,H*.13)
      box(-W*.32,H*.18,W*.64,H*.21,4,gradient(-W*.32,0,W*.32,0,[colors[1],colors[2]]))
      box(-W*.17,-H*.28,W*.34,H*.53,W*.068,gradient(-W*.17,0,W*.17,0,[colors[2],colors[0],colors[1],colors[2]]),'#ffffff55')
      box(-W*.105,-H*.36,W*.21,H*.12,3,gradient(-W*.105,0,W*.105,0,['#282324','#8d7a62','#251d1c']))
      box(-W*.135,-H*.055,W*.27,H*.14,2,'#fff5df')
      type((words[i]||text).toUpperCase(),0,H*.018,H*.032,'#291f20',W*.24,800)
      c.restore()
     }
    }
    c.restore()
    box(-W/2,-H/2,W,H,12,null,'#ffffff55')
   }
   if(id===55){
    productStage(['#211b22','#413039','#171621'])
    const order=[-2,2,-1,1,0]
    for(const i of order){
     const tilt=i*(.09+.052*f)+drift*.08
     c.save();c.translate(i*(112+35*f)+drift*(12+abs(i)*12),-24+21*abs(i));c.rotate(tilt)
     productShadow(6,135,130,55);imageCard(i===0?0:i<0?-i:2+i,222,310);c.restore()
    }
    type(text,0,199,34,pale,630,650)
   }
   if(id===56){
    productStage(['#292c28','#41453b','#151d1b'])
    c.save();c.translate(104,-8);c.transform(1,drift*.10,-drift*.095,1,0,0)
    productShadow(8,177,280,50);imageCard(0,526,374);c.restore()
    const lift=(28+f*60)*(active?y:S(t*.84)*.28)
    box(-402,36+lift,316,127,13,'#f5ecdd','#ffffff')
    type(text,-244,81+lift,37,'#252526',276)
    if(words[1])type(words[1],-244,121+lift,17,'#554842',274,500)
   }
   if(id===57){
    productStage(['#351d34','#3e2636','#1a1722'])
    const colors=[k,'#f6c17d','#b5cbe8','#a7d8bd','#f4e7d2']
    const angle=t*(.32+f*.45)+x*.95
    const items=colors.map((color,i)=>({color,i,a:i*T/colors.length+angle})).sort((a,b)=>C(a.a)-C(b.a))
    for(const {color,i,a} of items){
     const d=C(a),s=.76+d*.22
     c.save();c.translate(310*S(a),-16+53*d);c.scale(s,s);c.rotate(.14*S(a))
     productShadow(10,148,135,47);box(-108,-143,216,286,16,gradient(-108,-143,108,143,['#f9eadc',color,'#463447']),'#ffffff55')
     c.save()
     if(!coverImage(i,200,270,12)){
      c.fillStyle=gradient(-80,0,95,0,['#00000072',color,'#fff6e893','#18101983'])
      c.fillRect(-55,-82,110,176)
      box(-57,-82,114,176,20,null,'#ffffff9a')
      for(let j=0;j<4;j++)path([[-27,-72+j*5],[27,-72+j*5]],'#ffffff61')
      box(-37,-107,74,30,5,'#25222d')
      box(-43,-16,86,44,2,'#fff3e5')
      type(words[i+1]||text,0,6,16,'#25212a',78,800)
     }
     c.restore();c.restore()
    }
    type(text,0,201,32,pale,650,650)
   }
   c.restore()
  }
  function newProduct(){
   const yaw=(active?x:S(t*.68)*.32)*(.12+.83*f)
   const pitch=(active?y:C(t*.74)*.24)*(.12+.22*f)
   if(id===224){
    productStage(['#232931','#141b23','#0b1018'])
    productCaption(text,words[1],-226,-15)
    productShadow(162,177,243,50)
    c.save();c.translate(164,-8);c.rotate(-.29+yaw*.28);c.transform(1-abs(yaw)*.23,pitch,yaw*.24,1,0,0)
    box(-66,-207,132,420,23,gradient(-66,0,66,0,['#111820','#3d4d56','#202a2f','#15171c']),'#707f84')
    for(let i=-200;i<210;i+=14)path([[-56,i],[56,i]],'#9cabb337',1.4)
    box(98,-24,32,48,12,gradient(0,-24,0,24,['#8e9a9e','#22282d','#aaaca7']))
    disc(5,9,115,gradient(-103,-110,103,107,['#738691','#1e2b35','#090c12','#657280']))
    disc(0,0,113,gradient(-108,-110,108,105,['#f7fbf8','#76858c','#faf9e6','#303640','#889597']))
    disc(0,0,103,'#151c23');disc(0,0,98,gradient(-75,-94,74,94,['#536670','#1a262b','#242e36','#11131a']))
    for(let i=0;i<60;i++){
     const a=i*T/60,major=i%5===0
     path([[C(a)*(major?83:91),S(a)*(major?83:91)],[C(a)*96,S(a)*96]],major?pale:'#f0f5f780',major?3:1)
    }
    type('12',0,-64,19,pale);type('6',0,64,19,pale)
    type('AUTOMATIC',0,38,9,pale,70,650)
    const hand=(a,r,ink,width)=>path([[-C(a)*12,-S(a)*12],[C(a)*r,S(a)*r]],ink,width)
    hand(-2.61,51,pale,6);hand(-.57,75,pale,4);hand(t*.65+1.2,87,k,2);disc(0,0,5,k)
    c.save();c.beginPath();c.arc(0,0,97,0,T);c.clip()
    c.fillStyle=gradient(-115+yaw*135,-30,68+yaw*135,77,['#ffffff00','#ffffff29','#ffffff00']);c.fillRect(-110,-104,220,208);c.restore();c.restore()
   }else if(id===225){
    productStage(['#2e2832','#201c28','#12171f'])
    productCaption(text,words[1],-223,117)
    productShadow(113,174,303,53)
    c.save();c.translate(125,-18);c.rotate(-.25+yaw*.33);c.transform(1-abs(yaw)*.2,pitch,yaw*.30,1,0,0)
    c.beginPath();c.moveTo(-174,29);c.bezierCurveTo(-235,-246,216,-269,173,32);c.strokeStyle=gradient(-190,-90,179,39,['#303039',k,'#f8eae2',k,'#3e3041']);c.lineWidth=37;c.stroke()
    c.beginPath();c.moveTo(-153,17);c.bezierCurveTo(-185,-189,174,-204,155,16);c.strokeStyle='#24202d';c.lineWidth=12;c.stroke()
    for(const side of [-1,1]){
     c.save();c.translate(side*157,70);c.rotate(side*(.23+yaw*.15))
     box(-32,-81,64,126,20,gradient(-32,0,32,0,['#30293a','#c5aebb','#625264','#30293a']))
     box(-64,-52,128,165,48,gradient(-60,-55,64,110,['#f4dedc',k,'#62506a','#312636']),'#e7cecf99')
     box(-55,-38,110,142,45,gradient(-54,-37,44,80,['#473b4b','#120f17','#241c2c']),'#ecddd94b')
     c.save();box(-48,-28,96,123,39);c.clip()
     for(let row=0;row<17;row++)for(let col=0;col<13;col++)disc(-47+col*8+row%2*4,-27+row*8,1.15,'#a996ae60')
     c.restore();c.restore()
    }
    c.restore()
   }else if(id===226){
    productStage(['#f4e4cb','#bc956f','#634538'],'#ffffff')
    productCaption(text,words[1],-229,-8,'#261818')
    c.beginPath();c.ellipse(151,168,229,43,0,0,T);c.fillStyle=gradient(0,135,0,205,['#ebd4b6','#8a624e']);c.fill()
    productShadow(170,158,178,34)
    c.save();c.translate(151,-17);c.rotate(-.09+yaw*.21);c.transform(1-abs(yaw)*.26,pitch,yaw*.30,1,0,0)
    box(-98,-113,205,281,26,gradient(-98,-100,109,164,['#ffffe9',k,'#553123','#f7db9b','#573021']),'#fff0c9')
    box(-82,-98,172,245,19,gradient(-82,0,90,0,['#794220',k,'#ffd28d','#a55332','#663020']),'#fff2c699')
    box(-91,-91,8,220,5,'#fffbeac7');box(83,-91,8,220,5,'#fffde66b')
    box(-90,133,179,19,4,gradient(-89,0,89,0,['#fff5d1','#eaa46a','#472719','#fff5cf']))
    box(-35,-143,70,37,6,'#a8743f')
    box(-54,-196,108,70,6,gradient(-54,0,54,0,['#311f21','#a1795c','#563c32','#251a1d','#775141']),'#d5ad89')
    for(let i=-46;i<48;i+=5)path([[i,-191],[i,-131]],'#f0c19648')
    if(!photo(0,-65,-24,130,103)){
     box(-65,-24,130,103,3,'#f5e8cd','#fff8e7')
     type(text,0,13,26,'#452716',115,800)
     path([[-45,33],[45,33]],'#957554')
     type(words[2]||'EAU DE PARFUM',0,52,10,'#452716',106,650)
    }
    c.restore()
   }else{
    productStage(['#232824','#343b29','#141918'])
    const options=words.slice(1)
    if(!options.length)options.push('Moss','Clay','Sand')
    const colors=[k,'#c08b72','#ecdbac','#8795ad','#79837c','#bcb1cd']
    const shown=chosen<0?0:min(chosen,options.length-1)
    const shade=colors[shown],color=options[shown]
    productCaption(text,color,-221,-36)
    options.forEach((label,i)=>{
     const X=-221+(i-(options.length-1)/2)*50
     if(i===shown)disc(X,65,20,pale)
     disc(X,65,16,colors[i]);hotspot(i,X,65,44,44)
    })
    productShadow(180,183,236,44)
    c.save();c.translate(163,-5);c.rotate(-.25+yaw*.38);c.transform(1,pitch,.09+yaw*.3,1,0,0)
    const base=gradient(-150,-125,150,130,['#ffffffd6',shade,'#252223'])
    box(-146,-90,292,250,19,base,'#ffffff69')
    box(-146,-123,292,250,19,base,'#ffffff88')
    c.save();box(-145,-143,290,246,19);c.clip()
    if(!photo(shown,-145,-143,290,246)){
     c.fillStyle=gradient(-146,-144,146,103,[shade,shade,'#3b3a33']);c.fillRect(-145,-143,290,246)
     for(let i=0;i<44;i++){
      const Y=-145+i*6
      path([[-146,Y],[-71,Y+3*S(i*.9)],[26,Y-3*C(i*.75)],[146,Y+2*S(i)]],i%4?'#15141253':'#ffffea66',i%3?1.4:2.5)
     }
     for(let i=0;i<53;i++)path([[-145+i*5.6,-143],[-145+i*5.6,103]],'#ffffef24')
    }
    c.restore();box(-145,-143,290,246,19,null,'#ffffff99');c.restore()
   }
   c.restore()
  }
  if(id>=224&&id<=227)newProduct()
  else if(id>=55&&id<=57)galleryProduct()
  else if(isStats(id)){
   drawStats(id<=105?id-100:id-222,t,k,f,mx/z,my/z,active,pale)
  }else if(id===64||isShowcaseNavigation(id)){
   // Index Rail (64) and Navigation showcase (680–682).
   const glow=(x,y,r,col)=>{const gr=c.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,gr)}
   const arc=(x,y,r,a0,a1,col,lw)=>{c.beginPath();c.arc(x,y,r,a0,a1);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.stroke()}
   const blend=(a,b,q)=>'#'+[1,3,5].map(n=>Math.round(parseInt(a.slice(n,n+2),16)*(1-q)+parseInt(b.slice(n,n+2),16)*q).toString(16).padStart(2,'0')).join('')
   const colourways=[k,'#7fc8a9','#e9a46e','#7d9cf0','#d9c58a']
   const cycle=(i,n)=>((i%n)+n)%n
    if(id===64){
     // Index Rail: a chapter index. A ruler of ticks magnifies around the current chapter (fisheye labels), a thumb springs
     // between chapters, and the page beside it scrolls to the chapter. Hover the rail, use the arrow keys or click a label.
     const list=words.length?words:['Intro'],n=list.length,span=max(1,n-1),ry1=min(206,(n-1)*74),ry0=-ry1,rx=-392,step=t*.36
     const rail=(i)=>ry0+i*(ry1-ry0)/span
     const inRail=n>1&&active&&mx<-150
     const pos=n===1?0:hasFocus?focusIndex:chosen>=0&&!inRail?chosen:inRail?clamp((my-ry0)/(ry1-ry0)*(n-1),0,n-1):cycle(floor(step),n)+ease(clamp((fract(step)-.55)/.45))
     // ruler: three minor ticks between each chapter, lengths swell near the thumb
     path([[rx,ry0-14],[rx,ry1+14]],'#ffffff22',1.4)
     for(let j=0;j<(n-1)*4+1;j++){const ip=j/4,major=j%4===0,d=abs(pos-ip),len=(major?14:6)+26*exp(-d*d*1.4);path([[rx,ry0+ip*(ry1-ry0)/span],[rx+len,ry0+ip*(ry1-ry0)/span]],d<.5?k:major?'#ffffff88':'#ffffff3a',major?2.2:1.2)}
     // thumb: a glowing pill on the rail
     const ty=ry0+pos*(ry1-ry0)/span;glow(rx,ty,70,k+'66');box(rx-5,ty-20,10,40,5,k)
     // labels: fisheye size and brightness; the current chapter shows its number
     list.forEach((word,i)=>{
      const d=abs(pos-i),wgt=exp(-d*d*2.2),sz=17+23*wgt,y0=rail(i),lx=rx+44+26*wgt
      c.save();c.globalAlpha=.42+.58*wgt
      c.font=font(sz,wgt>.5?800:600);c.textAlign='left';c.textBaseline='middle';c.fillStyle=wgt>.5?pale:'#d9d5e6';c.fillText(word,lx,y0,190)
      c.font=font(12,700);c.fillStyle=k;c.fillText('0'+(i+1),lx,y0-sz*.62-4,30);c.restore()
      hotspot(i,lx+80,y0,200,max(48,sz+14))
     })
     // the page: chapters stacked vertically inside a clipped frame, scrolled by pos
     const PX=135,PW=560,PH=420;c.save();c.beginPath();c.roundRect(PX-PW/2,-PH/2,PW,PH,28);c.clip();box(PX-PW/2,-PH/2,PW,PH,0,'#14131b')
     for(let i=max(0,floor(pos)-1);i<=min(n-1,floor(pos)+2);i++){
      const oy=(i-pos)*PH,wg=1-clamp(abs(i-pos))
      c.save();c.translate(PX,oy);scene(i,0,0,PW,PH);const sh=c.createLinearGradient(0,-PH/2,0,PH/2);sh.addColorStop(0,'#0a0a1000');sh.addColorStop(.55,'#0a0a1055');sh.addColorStop(1,'#0a0a10dd');c.fillStyle=sh;c.fillRect(-PW/2,-PH/2,PW,PH)
      c.font=font(118,900);c.textAlign='left';c.textBaseline='middle';c.lineWidth=2;c.strokeStyle='#ffffff55';c.strokeText('0'+(i+1),-PW/2+34,-PH/2+96,200)
      c.globalAlpha=.4+.6*wg;c.font=font(64,850);c.fillStyle=pale;c.fillText(list[i]||'',-PW/2+34,PH/2-96,PW-70)
      c.font=font(16,500);c.fillStyle='#ffffffb3';c.fillText('Section '+(i+1)+' of '+n,-PW/2+34,PH/2-50,300)
      box(PW/2-150,PH/2-74,116,44,22,k);c.font=font(16,800);c.fillStyle=dark;c.textAlign='center';c.fillText('Open →',PW/2-92,PH/2-51,100)
      c.restore()
     }
     c.restore();c.lineWidth=1.4;c.strokeStyle='#ffffff2a';c.beginPath();c.roundRect(PX-PW/2,-PH/2,PW,PH,28);c.stroke()
     // scroll progress along the right edge of the page
     box(PX+PW/2+16,-PH/2,4,PH,2,'#ffffff1a');box(PX+PW/2+16,-PH/2+pos/span*(PH-70),4,70,2,k)
    }
    if(isShowcaseNavigation(id)){
     // Three interactive navigation examples.
     const lt3=(s,x0,y0,size,ink,limit,wt=700,align='left')=>{c.font=font(size,wt);c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x0,y0,limit)}
     const back=q=>1+2.70158*(q-1)**3+1.70158*(q-1)**2
     if(id===680){
      // Mega Menu: one surface that glides and resizes between menus while its content cross-fades. Hover, arrow keys or click.
      c.save();c.translate(0,40)
      const nav=words.length>=2?words.slice(0,4):['Products','Solutions','Resources','Company'],n=nav.length,bw=760,x0=-bw/2+170,sl=(bw-170-170)/n
      const step=t*.3,pos=hasFocus?focusIndex:chosen>=0?chosen:active&&my<-60&&my>-250?clamp((mx-x0)/sl-.5,0,n-1):active&&my>=-60?min(n-1,max(0,Math.round(((mx-x0)/sl-.5)))):cycle(floor(step),n)+ease(clamp((fract(step)-.6)/.4))
      const size=[[560,300],[640,300],[560,268],[420,246]],i0=floor(pos),i1=min(n-1,i0+1),fr=ease(pos-i0)
      const rw=size[i0%4][0]+(size[i1%4][0]-size[i0%4][0])*fr,rh=size[i0%4][1]+(size[i1%4][1]-size[i0%4][1])*fr
      const cx=x0+(pos+.5)*sl,px=clamp(cx,-bw/2+rw/2,bw/2-rw/2)
      // nav bar
      box(-bw/2,-254,bw,64,32,'#17161f','#ffffff1f');disc(-bw/2+34,-222,12,k);lt3('Lissome',-bw/2+56,-222,19,pale,110,800)
      nav.forEach((w3,i)=>{const on=abs(pos-i)<.5,cx2=x0+(i+.5)*sl;if(on){box(cx2-sl/2+6,-246,sl-12,48,24,'#ffffff14')}lt3(w3,cx2,-222,17,on?pale:'#ffffffa0',sl-20,on?700:600,'center');hotspot(i,cx2,-222,sl,48)})
      box(bw/2-150,-244,130,44,22,k);lt3('Get started',bw/2-85,-222,15,dark,110,800,'center')
      // the shared surface
      c.save();c.shadowColor='#000000aa';c.shadowBlur=40;c.shadowOffsetY=18;box(px-rw/2,-176,rw,rh,26,'#1c1b25');c.restore();box(px-rw/2,-176,rw,rh,26,null,'#ffffff24')
      // pointer notch toward the active item
      c.beginPath();c.moveTo(cx-10,-176);c.lineTo(cx,-186);c.lineTo(cx+10,-176);c.fillStyle='#1c1b25';c.fill()
      c.save();c.beginPath();c.roundRect(px-rw/2,-176,rw,rh,26);c.clip()
      const content=(i,al,dx)=>{
       if(al<=.01)return
       const rows=[[['Motion library','204 ready templates'],['Page kits','Eight full pages'],['Brand kits','Logo to palette'],['Export','HTML, React, Webflow']],[['Hero sections','Backgrounds that move'],['Product pages','Shop interactions'],['Portfolios','Case study kits'],['Launch pages','Waitlist and countdown'],['Agencies','Client handoff'],['Startups','Pricing and proof']],[['Docs','Guides and API'],['Changelog','What shipped'],['Community','Share your work'],['Support','Reply in a day']],[['About','The studio'],['Careers','Open roles'],['Press','Logos and facts']]][i%4]
       c.save();c.globalAlpha=al;c.translate(dx,0)
       lt3((['EXPLORE','USE CASES','LEARN','STUDIO'])[i%4],px-rw/2+30,-176+34,12,'#ffffff77',160,800)
       const cols=i%4===1?2:1,per=ceil2(rows.length/cols),colW=(rw-60-(i%4===0||i%4===2?170:0))/cols
       rows.forEach((r,j)=>{const cc=floor(j/per),rr=j%per,rx0=px-rw/2+30+cc*colW,ry=-176+66+rr*50;box(rx0,ry,40,40,12,blend(colourways[(j+i)%5],'#14131a',.4));box(rx0+10,ry+10,20,20,6,colourways[(j+i)%5]);lt3(r[0],rx0+54,ry+13,16,pale,colW-70,700);lt3(r[1],rx0+54,ry+31,13,'#ffffff88',colW-70,500)})
       if(i%4===0||i%4===2){const fx=px+rw/2-30-150;c.save();c.beginPath();c.roundRect(fx,-176+30,150,rh-60,18);c.clip();scene(i,fx+75,-176+rh/2,150,rh-60);const sh=c.createLinearGradient(0,-176+rh*.4,0,-176+rh-30);sh.addColorStop(0,'#0a0a1000');sh.addColorStop(1,'#0a0a10cc');c.fillStyle=sh;c.fillRect(fx,-176+30,150,rh-60);c.restore();lt3(i%4===0?'New: Lissome 1.0':'Latest release',fx+14,-176+rh-52,14,pale,126,800);lt3('Read more →',fx+14,-176+rh-34,12,k,126,700)}
       c.restore()
      }
      function ceil2(v){return Math.ceil(v)}
      const ci=Math.round(pos);content(ci,1-clamp(abs(pos-ci)*3.2-.2),(ci-pos)*26)
      if(abs(pos-ci)>.1)content(pos>ci?min(n-1,ci+1):max(0,ci-1),clamp(abs(pos-ci)*3.2-1.2),((pos>ci?min(n-1,ci+1):max(0,ci-1))-pos)*26)
      c.restore();c.restore()
     }
     if(id===681){
      // Tab Bar: the active tab grows into a labelled capsule with a springy slide; icons pop as they take focus; the bag badge counts.
      const tabs=words.length>=3?words.slice(0,5):['Home','Search','Saved','Bag','You'],n=tabs.length,bw=n*112+24,slot=112,x0=-bw/2+12+slot/2,step=t*.5
      const prev=cycle(floor(step)-1,n),cur0=cycle(floor(step),n),ph=clamp((fract(step)-.15)/.5),pi=prev+(cur0-prev)*back(ph)
      const pos=hasFocus?focusIndex:chosen>=0?chosen:active&&abs(my-190)<120?clamp((mx-x0)/slot,0,n-1):pi
      const cur=min(n-1,max(0,Math.round(pos)))
      // the screen above the bar: a title and cards slide with the tab
      c.save();c.beginPath();c.roundRect(-bw/2,-262,bw,404,30);c.clip();box(-bw/2,-262,bw,404,30,'#14131b')
      for(let i=max(0,floor(pos)-1);i<=min(n-1,floor(pos)+2);i++){
       const ox=(i-pos)*bw,al=1-clamp(abs(i-pos))
       c.save();c.translate(ox,0);scene(i,0,-162,bw,200);const sh=c.createLinearGradient(0,-262,0,-62);sh.addColorStop(0,'#0a0a1000');sh.addColorStop(.6,'#14131b66');sh.addColorStop(1,'#14131bf5');c.fillStyle=sh;c.fillRect(-bw/2,-262,bw,200)
       lt3(tabs[i],-bw/2+28,-102,38,pale,bw-60,850)
       for(let j=0;j<2;j++){box(-bw/2+28+j*((bw-72)/2+16),-34,(bw-72)/2,80,18,'#ffffff12');box(-bw/2+42+j*((bw-72)/2+16),-20,40,40,12,colourways[(i+j)%5]);box(-bw/2+94+j*((bw-72)/2+16),-18,90,10,5,'#ffffff44');box(-bw/2+94+j*((bw-72)/2+16),0,60,9,4.5,'#ffffff22')}
       box(-bw/2+28,62,bw-56,56,18,'#ffffff12');box(-bw/2+42,78,bw-120,10,5,'#ffffff3a');box(-bw/2+42,96,(bw-120)*.6,9,4.5,'#ffffff22')
       c.restore()
      }
      c.restore();c.lineWidth=1.4;c.strokeStyle='#ffffff26';c.beginPath();c.roundRect(-bw/2,-262,bw,404,30);c.stroke()
      // the bar
      const by=192;c.save();c.shadowColor='#000000aa';c.shadowBlur=36;c.shadowOffsetY=14;box(-bw/2,by-46,bw,92,46,'#1d1c27');c.restore();box(-bw/2,by-46,bw,92,46,null,'#ffffff24')
      const capW=126,capX=x0+pos*slot,lean=(pos-cur)*10
      box(capX-capW/2,by-32,capW,64,32,k);glow(capX,by,70,k+'33')
      const icons=[(a,b,s2,ink)=>{c.beginPath();c.moveTo(a-12,b+1);c.lineTo(a,b-11);c.lineTo(a+12,b+1);c.moveTo(a-9,b-2);c.lineTo(a-9,b+11);c.lineTo(a+9,b+11);c.lineTo(a+9,b-2);c.strokeStyle=ink;c.lineWidth=2.6;c.lineCap='round';c.lineJoin='round';c.stroke()},
       (a,b,s2,ink)=>{c.beginPath();c.arc(a-2,b-2,9,0,T);c.moveTo(a+5,b+5);c.lineTo(a+12,b+12);c.strokeStyle=ink;c.lineWidth=2.6;c.lineCap='round';c.stroke()},
       (a,b,s2,ink)=>{c.beginPath();c.moveTo(a,b+11);c.bezierCurveTo(a-18,b-2,a-12,b-14,a,b-6);c.bezierCurveTo(a+12,b-14,a+18,b-2,a,b+11);c.strokeStyle=ink;c.lineWidth=2.6;c.lineJoin='round';c.stroke()},
       (a,b,s2,ink)=>{c.beginPath();c.roundRect(a-11,b-6,22,18,5);c.moveTo(a-6,b-6);c.bezierCurveTo(a-6,b-16,a+6,b-16,a+6,b-6);c.strokeStyle=ink;c.lineWidth=2.6;c.lineCap='round';c.stroke()},
       (a,b,s2,ink)=>{c.beginPath();c.arc(a,b-5,6,0,T);c.moveTo(a-11,b+12);c.bezierCurveTo(a-11,b+1,a+11,b+1,a+11,b+12);c.strokeStyle=ink;c.lineWidth=2.6;c.lineCap='round';c.stroke()}]
      tabs.forEach((w3,i)=>{
       const act=clamp(1-abs(pos-i)),cx=x0+i*slot-act*34,pop=act>0?S(PI*clamp(act*1.2))*(i===cur?1:0):0
       c.save();c.translate(cx,by-pop*7+0);c.rotate(lean*(act>.5?.012:0));c.scale(1+.16*pop,1+.16*pop)
       icons[i%5](0,0,1,act>.55?dark:'#ffffffb8');c.restore()
       if(act>.1){c.globalAlpha=clamp((act-.4)/.6);lt3(w3,x0+i*slot-12,by+1,16,dark,62,800);c.globalAlpha=1}
       if(i===3%n&&n>3){const bp=S(PI*clamp(fract(t*.5)*3))*(.3);c.save();c.translate(x0+i*slot+12,by-20);c.scale(1+bp,1+bp);disc(0,0,10,'#ff5a7a');lt3(String(1+cycle(floor(t*.5),3)),0,1,12,'#fff',16,800,'center');c.restore()}
       hotspot(i,x0+i*slot,by,slot,80)
      })
     }
     if(id===682){
      // Command Palette: a typed query filters commands by fuzzy match, matched letters light up, selection glides, Enter flashes the row.
      const cmds=words.length>=2?words.slice(0,6):['Open project','New scene','Export HTML','Brand kit','Switch theme','Shortcuts'],N=cmds.length,hint=['⌘O','⌘N','⌘E','⌘B','⌘T','?'],CY=4.8
      const q=floor(t/CY),ph=fract(t/CY)*CY,target=cmds[((q%N)+N)%N],qs=target.toLowerCase().slice(0,3)
      const typed=active||hasFocus||chosen>=0?'':qs.slice(0,max(0,min(qs.length,floor((ph-.5)/.28)+1))*(ph>.5?1:0))
      const match=(s,qq)=>{let j=0;const idx=[];const sl=s.toLowerCase();for(let i=0;i<sl.length&&j<qq.length;i++)if(sl[i]===qq[j]){idx.push(i);j++}return j===qq.length?idx:null}
      const res=cmds.map((cm,i)=>({cm,i,m:match(cm,typed)})).filter(r=>r.m)
      const sel=chosen>=0&&!active&&!hasFocus?min(chosen,res.length-1):active&&!hasFocus?clamp(floor((my+84)/46),0,max(0,res.length-1)):hasFocus?max(0,res.findIndex(r=>r.i===focusIndex)):min(res.length-1,max(0,ph>1.7?1:0))*0+(ph>1.9&&res.length>1?1:0)
      const sinceSelection=time-switchAt
      const enter=chosen>=0&&switchAt>=0&&sinceSelection>=0&&sinceSelection<.4&&!reduced()?S(PI*sinceSelection/.4):chosen<0&&!active&&!hasFocus&&ph>2.7&&ph<3.1?S(PI*(ph-2.7)/.4):0
      const pw=640,rowH=46,top=-218,ph2=108+max(1,res.length)*rowH+50,cyc=top+ph2/2
      // a faint app behind the palette
      box(-470,-270,940,540,26,'#101016','#ffffff12');for(let j=0;j<4;j++)box(-440,-244+j*30,150-j*14,12,6,'#ffffff12');for(let j=0;j<3;j++)box(-260+j*236,-240,210,110,16,'#ffffff0b')
      c.save();c.globalAlpha=.55;c.fillStyle='#06060a';c.beginPath();c.roundRect(-470,-270,940,540,26);c.fill();c.restore()
      c.save();c.shadowColor='#000000cc';c.shadowBlur=50;c.shadowOffsetY=24;box(-pw/2,top,pw,ph2,22,'#1b1a24');c.restore();box(-pw/2,top,pw,ph2,22,null,'#ffffff2c')
      // input row
      c.beginPath();c.arc(-pw/2+36,top+35,8,0,T);c.moveTo(-pw/2+42,top+41);c.lineTo(-pw/2+48,top+47);c.strokeStyle='#ffffff99';c.lineWidth=2.2;c.lineCap='round';c.stroke()
      if(typed)lt3(typed,-pw/2+64,top+36,21,pale,300,600);else lt3('Type a command…',-pw/2+64,top+36,21,'#ffffff55',300,500)
      if(fract(t*1.6)<.55&&!active){c.font=font(21,600);const tw=c.measureText(typed).width;box(-pw/2+66+tw,top+22,2,28,1,k)}
      box(pw/2-68,top+21,46,28,8,'#ffffff12');lt3('esc',pw/2-45,top+36,13,'#ffffff88',40,700,'center')
      path([[-pw/2,top+70],[pw/2,top+70]],'#ffffff1a',1)
      lt3(typed?'Best match':'Suggested',-pw/2+24,top+90,12,'#ffffff66',200,800)
      // result rows with a gliding selection
      const sy=top+108+sel*rowH
      box(-pw/2+10,sy-4,pw-20,rowH-4,14,enter?blend(k,'#ffffff',.4*enter):k+'30')
      res.forEach((r,j)=>{
       const ry=top+108+j*rowH,on=j===sel
       box(-pw/2+22,ry+4,30,30,9,on?k:'#ffffff12');lt3(r.cm.slice(0,1).toUpperCase(),-pw/2+37,ry+20,15,on?dark:'#ffffffcc',24,800,'center')
       let xx=-pw/2+68;c.font=font(18,on?800:600);[...r.cm].forEach((ch,ci)=>{const hit=r.m.includes(ci);c.fillStyle=enter>.3?(hit?blend(k,'#000000',.45):dark):hit?k:on?pale:'#e4e1ee';c.textAlign='left';c.textBaseline='middle';c.fillText(ch,xx,ry+21);xx+=c.measureText(ch).width})
       box(pw/2-82,ry+5,56,28,8,'#ffffff12');lt3(hint[r.i%6],pw/2-54,ry+20,13,'#ffffff99',48,700,'center')
       hotspot(r.i,0,ry+20,pw-20,rowH-4)
      })
      if(!res.length)lt3('No commands match',0,top+130,16,'#ffffff77',300,600,'center')
      path([[-pw/2,top+ph2-40],[pw/2,top+ph2-40]],'#ffffff1a',1)
      lt3('↑↓  navigate',-pw/2+24,top+ph2-20,12,'#ffffff77',120,600);lt3('↵  select',-pw/2+150,top+ph2-20,12,'#ffffff77',100,600);lt3(res.length+' result'+(res.length===1?'':'s'),pw/2-24,top+ph2-20,12,'#ffffff77',100,600,'right')
     }
    }

  }else if(isIndexNavigation(id)){
   const count=words.length
   if(count){
    const compact=W/H<1.22||canvas.clientWidth<580
    const compactHeight=id===235?min(195*Math.ceil(count/2),490):min((id===64?100:124)*count,500)
    const navScale=compact?min(w/560,h/(compactHeight+48))*min(z,1)/z:1
    c.scale(navScale,navScale)
    const width=compact?520:840, left=-width/2, right=width/2
    const auto=floor(abs(t)*.42)%count
    const selected=clamp(hasFocus?focusIndex:hoverIndex>=0?hoverIndex:chosen>=0?chosen:auto,0,count-1)
    if(signal.clock||o.paused||navPos===null)navPos=selected
    const pos=navPos
    const radius=12+f*24,muted='#aeb5c8',rim='#ffffff28'
    const rule=(x1,y1,x2,y2,color=rim)=>path([[x1,y1],[x2,y2]],color,1)
    const align=(label,x,y,size,ink,limit)=>{c.font=font(size);const length=min(limit,c.measureText(label).width);type(label,x+length/2,y,size,ink,limit)}
    const number=i=>String(i+1).padStart(2,'0')
    const arrow=(x,y,color)=>{path([[x-7,y+7],[x+7,y-7],[x-2,y-7]],color,2);path([[x+7,y-7],[x+7,y+2]],color,2)}
    const rows=(rail,render)=>{const step=min(id===64?100:124,500/count);words.forEach((label,i)=>render(label,i,(i-(count-1)/2)*step,step,rail))}
    const art=(index,x,y,aw,ah)=>{
     c.save();box(x,y,aw,ah,radius);c.clip()
     if(!photo(index,x,y,aw,ah)){
      c.fillStyle=gradient(x,y,x+aw,y+ah,['#0e1421',k+'80','#101421']);c.fillRect(x,y,aw,ah)
      const length=min(aw,ah),rx=x+aw*(.42+.16*S(index*1.9)),ry=y+ah*(.46+.1*C(index))
      c.save();c.translate(rx,ry)
      if(id===235){
       // Each launcher tile uses a different silhouette so destinations are recognizable at a glance.
       c.rotate(index*.53-.37)
       for(let j=0;j<12;j++){
        const d=length*(.1+j*.044),line=j%4===0?k+'df':k+'75'
        if(index%3===0)box(-d*1.2,-d*.48,d*2.4,d*.96,2+j*1.7,null,line)
        else if(index%3===1){
         path([[0,-d],[d*1.15,d*.48],[0,d*.24],[-d*1.15,d*.48],[0,-d]],line,1)
        }else{
         c.beginPath();c.arc(d*.27,0,d,PI*.04,PI*1.73);c.strokeStyle=line;c.lineWidth=1;c.stroke()
        }
       }
      }else if(id===236){
       for(let j=0;j<14;j++){
        const baseline=(j-7)*ah*.12,points=[]
        for(let xx=-aw;xx<=aw;xx+=14){
         const wave=S(xx*.017+index*1.8+j*.11),envelope=exp(-((xx/(aw*(.13+f*.25)))**2))
         points.push([xx,baseline+wave*envelope*ah*.4])
        }
        path(points,j%4===0?k+'d0':k+'73',1)
       }
      }else{
       c.rotate(index*.7-.52)
       for(let j=0;j<18;j++){
        const d=length*(.17+j*.031),offset=d*(.18+f*.28)
        c.beginPath();c.ellipse(offset,0,d*1.13,d*.72,0,0,T);c.strokeStyle=j%5===0?k+'e8':k+'64';c.lineWidth=j%5===0?2:1;c.stroke()
       }
      }
      c.restore()
      c.beginPath()
      for(let gx=12;gx<aw;gx+=24)for(let gy=12;gy<ah;gy+=24)c.rect(x+gx,y+gy,1.5,1.5)
      c.fillStyle='#ffffff30';c.fill()
     }
     c.restore()
    }
    if(id===64){
     // An editorial index pairs a wide reading column with a moving selection rail.
     const panel=compact?null:right-298,stop=panel===null?right:panel-26
     if(panel!==null){
      art(selected,panel,-211,298,422)
      box(panel+18,142,262,51,12,'#0b101edd',rim)
      align(words[selected],panel+34,168,22,pale,185);arrow(right-44,168,k)
     }
     rows(left,(label,i,y,step)=>{
      const on=i===selected,row=stop-left
      rule(left,y-step/2,stop,y-step/2)
      if(i===count-1)rule(left,y+step/2,stop,y+step/2)
      type(number(i),left+40,y,17,on?k:muted,38,600)
      align(label,left+77,y,compact?40:46,on?pale:muted,row-137)
      arrow(stop-25,y,on?k:muted)
      hotspot(i,left+row/2,y,row,step-8)
     })
     const step=min(100,500/count)
     box(left,(pos-(count-1)/2)*step-step*.34,4,step*.68,2,k)
    }else if(id===234&&!compact&&count<=5){
     // Waypoints occupy a shared route, with the active station lifted above it.
     const step=width/count,anchor=i=>left+(i+.5)*step,lineY=102
     rule(anchor(0),lineY,anchor(count-1),lineY)
     rule(anchor(0),lineY,anchor(pos),lineY,k)
     words.forEach((label,i)=>{
      const x=anchor(i),lift=1-ease(clamp(abs(i-pos))),top=-112-lift*(22+f*40),cw=step-13
      art(i,x-cw/2,top,cw,124)
      rule(x,top+124,x,lineY,i===selected?k:rim)
      disc(x,lineY,9,i===selected?k:'#68748d');disc(x,lineY,3,dark)
      type(label,x,145,24,i===selected?pale:muted,cw)
      hotspot(i,x,(top+174)/2,cw,174-top)
     })
    }else if(id===234){
     rows(left,(label,i,y,step)=>{
      if(i===0)rule(left+29,y,left+29,y+step*(count-1))
      const progress=1-clamp(abs(i-pos)),cw=width-78
      box(left+64,y-step*.42,cw,step*.84,radius,i===selected?k+'29':'#151c2b',rim)
      disc(left+29,y,7+4*progress,i===selected?k:'#68748d')
      align(label,left+86,y,31,i===selected?pale:muted,width-154)
      arrow(right-43,y,i===selected?k:muted)
      hotspot(i,left+width/2,y,width-12,step-8)
     })
    }else if(id===235){
     // A modular launcher expands the focused tile into the surrounding gutters.
     const cols=compact?2:min(count,3),lines=Math.ceil(count/cols),stepX=width/cols,stepY=min(195,490/lines)
     words.forEach((label,i)=>{
      const x=left+(i%cols+.5)*stepX,y=(floor(i/cols)-(lines-1)/2)*stepY,lift=1-ease(clamp(abs(i-pos)))
      const aw=stepX-18+9*lift,ah=stepY-20+9*lift
      box(x-aw/2,y-ah/2+7,aw,ah,radius,'#030610aa')
      art(i,x-aw/2,y-ah/2,aw,ah)
      box(x-aw/2,y-ah/2,aw,ah,radius,null,i===selected?k:rim)
      box(x-aw/2+8,y+ah/2-49,aw-16,41,10,'#0b101eef')
      align(label,x-aw/2+19,y+ah/2-29,24,pale,aw-69)
      arrow(x+aw/2-25,y+ah/2-29,i===selected?k:muted)
      hotspot(i,x,y,aw,ah)
     })
    }else{
     // Shingled film strips reveal a full crop as the selection moves.
     rows(left,(label,i,y,step)=>{
      const lift=1-ease(clamp(abs(i-pos))),inset=14+lift*(12+f*26),aw=width-2*inset,ah=step-8
      art(i,left+inset,y-ah/2,aw,ah)
      box(left+inset,y-ah/2,aw,ah,radius,gradient(left,y,right,y,['#0b101ef7','#0b101e70','#0b101e20']),i===selected?k:rim)
      type(number(i),left+inset+40,y,17,i===selected?k:muted,38,600)
      align(label,left+inset+76,y,compact?34:42,pale,aw-136)
      arrow(right-inset-30,y,i===selected?k:pale)
      hotspot(i,0,y,aw,ah)
     })
    }
   }
  }else if(id>=52&&!(id>=181&&id<=192)){
   const loop=.5+.5*S(t*1.4),u=o.motion===3?(o.reverse?1-p:p):loop,X=active?mx:230*S(t),Y=active?my:105*C(t*1.7)
   function glow(x,y,r,col){
    let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,grad)
   }
   function hills(level,j,color,rough=1){
    let pts=[[-w/2,h/2]]
    for(let i=-w/2;i<=w/2+7;i+=6)pts.push([i,level+rough*(48*S(i*.009+t*.35+j)+23*C(i*.02-t*.32+j)+9*S(i*.051+j))])
    pts.push([w/2+8,h/2]);path(pts,color,1,true)
   }
   function sheet(i,a,b){
    box(-a/2,-b/2,a,b,21,'#171721','#ffffff50')
    c.save();box(-a/2+6,-b/2+6,a-12,b-12,16);c.clip();scene(i,0,0,a-12,b-12);c.restore()
   }
   if(id<=54){
    if(id===54){
     for(let i=0;i<13;i++){let q=fract(t*.45+i/13);c.globalAlpha=1-q;arc(active?X:X*.3,active?Y:Y*.3,5+q*(230+280*f),0,T,i%3?k:pale,1+6*(1-q))}
    }else for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){
     let x=i*66,y=j*66,r=hypot(X-x,Y-y),a=exp(-r/(60+165*f))
     c.save();c.translate(x+(X-x)*a*.43,y+(Y-y)*a*.43)
     if(id===52){disc(0,0,8+a*27,chrome);disc(0,0,5+a*16,dark)}
     else{c.rotate(a*PI);box(-24,-24,48,48,8,k+Math.round(40+210*a).toString(16),k)}
     c.restore()
    }
   }else if(id<=60){
    if(id===58){
     // Chapter navigator: cards slide and scale with depth, rail shows progress and markers.
     const n=max(1,words.length),pos=u*(n-1),order=[...Array(n).keys()].sort((a,b)=>abs(b-pos)-abs(a-pos))
     for(const i of order){
      const d=i-pos,s=1-min(.36,abs(d)*.24)
      c.save();c.translate(d*(290+f*120),-40);c.scale(s,s);c.globalAlpha=clamp(1.25-abs(d)*.5)
      box(-190,-125,380,230,22,'#15141c',abs(d)<.5?k:'#ffffff22')
      c.save();box(-184,-119,368,218,18);c.clip();scene(i,0,-10,368,218);c.restore()
      box(-172,-107,52,28,14,'#0f0e16cc');type(String(i+1).padStart(2,'0'),-146,-93,15,pale,44,800)
      type(words[i],0,40,38,pale,330,800);c.restore()
     }
     path([[-380,170],[380,170]],'#ffffff26',4);path([[-380,170],[-380+760*u,170]],k,4)
     words.forEach((word,i)=>{const x=n>1?-380+760*i/(n-1):0,done=i<=pos+.02;disc(x,170,done?7:5,done?k:'#ffffff55');type(word.toUpperCase(),x,200,15,done?pale:'#ffffff80',170,700)})
     glow(-380+760*u,170,40,k+'66');disc(-380+760*u,170,10,pale)
    }
    if(id===59){for(let j=0;j<7;j++){let r=fract(j/7+u*.98);arc(0,0,15+r*r*(320+180*f),0,T,k,1+15*r)}type(text,0,0,33+109*u,pale,690)}
    if(id===60)for(let j=0;j<5;j++){c.save();c.translate(0,130-j*(35+f*60*u));c.transform(1,.32,-1,.32,0,0);box(-168,-168,336,336,24,j===4?k:gradient(-160,0,170,0,[dark,k,dark]),pale);if(j===4)type(text,0,0,52,dark,270);c.restore()}
   }else if(id<=63){
    const layer=gpu?.paint(t,f,0,0,[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)),[X*.003,Y*.003])
    if(layer)c.drawImage(layer,-w/2,-h/2,w,h)
    else{
    let W=id===62?150:240,H=id===62?90:144
    if(buf.width!==W){buf.width=W;buf.height=H}
    const bitmap=g.createImageData(W,H),rgb=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16))
    for(let j=0,index=0;j<H;j++)for(let i=0;i<W;i++,index+=4){
     let a=(i/W-.5)*9,b=(j/H-.5)*6,r=hypot(a-X*.003,b-Y*.003),q
     if(id===61)q=S(3*b+S(a+t)+2*S(a*.8-t*.7)+.24*S(14*b+t))
     if(id===62){
      const Px=(i/W-.5)*3.8-X*.00075,Py=(j/H-.5)*2.52-Y*.00075,r0=hypot(Px,Py),shade=clamp((r0-.16)/.14);let cr=0,cg=0,cb=0
      for(let n=0;n<3;n++){
       const rot=t*.23*(1+n*.45)+n*2.1,tilt=.3+.16*n,cs=C(rot),sn=S(rot),qx=cs*Px+sn*Py,qy=(-sn*Px+cs*Py)/tilt
       const ang=Math.atan2(qy,qx),rad=.66+.24*n+.045*S(ang*5+t*2+n)+.025*S(ang*13-t*3.1),d=abs(hypot(qx,qy)-rad)*tilt*2.2
       const fil=.6+.4*S(ang*23+t*5.5+n*3)*S(ang*7-t*1.7+n),gl2=(.0028+.003*f)/(d*d+.0012)*fil+.35*exp(-d*9),sm=clamp((qy/rad+.12)/.24),fr=.38*shade+(1-.38*shade)*sm*sm*(3-2*sm),hot=1+1.6*(.5+.5*S(ang*3-t*3.2+n*2))**6,wm=clamp(gl2*.018-.35,0,.8),e=gl2*.11*fr*hot,soft=.45*exp(-d*12)*fr
       const hu=n===1?[0,1,2].map(m=>rgb[m]*.35+rgb[(m+1)%3]*.65):n===2?[0,1,2].map(m=>rgb[m]*.55+rgb[(m+2)%3]*.45):rgb
       cr+=(hu[0]/255*(1-wm)+wm)*e+hu[0]/255*soft;cg+=(hu[1]/255*(1-wm)+wm)*e+hu[1]/255*soft;cb+=(hu[2]/255*(1-wm)+wm)*e+hu[2]/255*soft
      }
      const core=exp(-r0*r0*(22-f*8))*(.82+.18*S(t*3.1)),halo=.12*exp(-r0*1.6)
      cr+=(rgb[0]/255*.6+.4)*core*1.2+rgb[0]/255*halo;cg+=(rgb[1]/255*.6+.4)*core*1.2+rgb[1]/255*halo;cb+=(rgb[2]/255*.6+.4)*core*1.2+rgb[2]/255*halo
      bitmap.data[index]=9+246*(1-exp(-cr*1.35));bitmap.data[index+1]=8+247*(1-exp(-cg*1.35));bitmap.data[index+2]=15+240*(1-exp(-cb*1.35));bitmap.data[index+3]=255;continue
     }
     if(id===63)q=1-2*abs(S(a+S(2*b+t))+C(b+S(2*a-t)))
     const l=.5+.5*q
     for(let m=0;m<3;m++)bitmap.data[index+m]=13+rgb[m]*max(0,l)*(.63+f*.4)+112*max(0,l)**9
     bitmap.data[index+3]=255
    }
    g.putImageData(bitmap,0,0);c.drawImage(buf,-w/2,-h/2,w,h)
    }
   }else if(id<=66){
    if(id===65){
     // Segmented tabs: sliding indicator, content panel crossfades between tabs.
     const n=max(1,words.length),tw=min(190,720/n),W=tw*n+12,x0=-W/2+6,auto=abs(t)*.32,idx=floor(auto)%n
     const pos=chosen>=0?min(chosen,n-1):hasFocus?focusIndex:active?clamp((mx-x0)/tw-.5,0,n-1):idx+((idx+1)%n-idx)*ease(clamp((fract(auto)-.8)/.2))
     box(-W/2,-186,W,72,36,'#17161f','#ffffff1f');glow(x0+(pos+.5)*tw,-150,tw*.9,k+'38');box(x0+pos*tw,-180,tw,60,30,k)
     words.forEach((word,i)=>{const cx=x0+(i+.5)*tw;type(word,cx,-150,21,abs(i-pos)<.5?dark:pale,tw-24,700);hotspot(i,cx,-150,tw,60)})
     const ci=Math.round(pos);c.save();c.globalAlpha=1-min(1,abs(pos-ci)*2)
     box(-360,-90,720,280,24,'#15141c','#ffffff1a')
     c.font=font(40);const tw2=min(300,c.measureText(words[ci]||'').width);type(words[ci]||'',-320+tw2/2,-30,40,pale,300,800)
     for(let r=0;r<3;r++)box(-320,20+r*34,300*(.95-.2*r),11,6,'#ffffff1f')
     box(-320,130,130,40,20,k);type('Open',-255,150,17,dark,110,700)
     c.save();box(30,-70,310,240,18);c.clip();scene(ci,185,50,310,240);c.restore();c.restore()
    }
    if(id===66){
     // Compass Dial: instrument-style menu. Needle swings to each item with a damped wobble, or follows the pointer.
     const n=max(1,words.length),RB=206+f*30,RF=RB-26,RL=RF-62,mixc=(a,b,q)=>'#'+[1,3,5].map(z=>Math.round(parseInt(a.slice(z,z+2),16)*(1-q)+parseInt(b.slice(z,z+2),16)*q).toString(16).padStart(2,'0')).join('')
     const ang=i=>-PI/2+i*T/n,wobble=(s,fq=9,dm=3.1)=>s<=0?0:1-exp(-dm*s)*C(fq*s)
     let needle,cur
     if(chosen>=0||hasFocus||active&&hypot(mx,my)>40){
      cur=chosen>=0?min(chosen,n-1):hasFocus?focusIndex:((Math.round((Math.atan2(my,mx)+PI/2)/(T/n))%n)+n)%n
      needle=chosen<0&&!hasFocus?Math.atan2(my,mx):ang(cur)
     }else{
      const rate=.32,step=floor(t*rate),el=fract(t*rate)/rate,prev=ang((step-1+n*99)%n),next=ang(step%n)
      let d=next-prev;while(d>PI)d-=T;while(d<-PI)d+=T
      needle=prev+d*wobble(el);cur=step%n
     }
     {const sh=c.createRadialGradient(0,22,RB*.6,0,22,RB*1.18);sh.addColorStop(0,'#000000aa');sh.addColorStop(1,'#0000');disc(0,22,RB*1.18,sh)}
     disc(0,0,RB,gradient(-RB,-RB,RB,RB,['#f4f2f8','#6d6a78','#1d1c24','#a7a4b2','#2a2933']))
     disc(0,0,RB-6,gradient(RB,RB,-RB,-RB,['#e6e3ee','#55525f','#16151c','#8d8a98']))
     const face=c.createRadialGradient(-RF*.3,-RF*.35,10,0,0,RF);face.addColorStop(0,mixc(k,'#14131c',.78));face.addColorStop(1,'#08080d');disc(0,0,RF,face)
     c.lineCap='round'
     for(let j=0;j<72;j++){const a=j*T/72,big=j%6===0,card=j%18===0,r1=RF-4,r2=r1-(card?22:big?14:7);c.strokeStyle=card?pale:big?'#ffffffaa':'#ffffff44';c.lineWidth=card?3.5:big?2.2:1.2;c.beginPath();c.moveTo(C(a)*r1,S(a)*r1);c.lineTo(C(a)*r2,S(a)*r2);c.stroke()}
     c.font=font(11,600);c.fillStyle='#ffffff66';c.textAlign='center';c.textBaseline='middle'
     for(let j=0;j<12;j++){const a=-PI/2+j*T/12,rr=RF-38;c.fillText(String(j*30).padStart(3,'0'),C(a)*rr,S(a)*rr)}
     arc(0,0,RL+30,0,T,'#ffffff12',1.2)
     words.forEach((word,i)=>{
      const a=ang(i),lx=C(a)*RL,ly=S(a)*RL,on=i===cur
      c.save();c.font=font(on?22:18,on?800:600);const tw=min(150,c.measureText(word).width+28);c.restore()
      if(on){glow(lx,ly,90,k+'55');box(lx-tw/2,ly-20,tw,40,20,k)}
      type(word,lx,ly+1,on?22:18,on?dark:'#d9d5e6',140,on?800:600);hotspot(i,lx,ly,max(tw,110),46)
     })
     c.save();c.rotate(needle)
     c.shadowColor='#000000aa';c.shadowBlur=14;c.shadowOffsetY=6
     path([[0,-11],[RL-44,0],[0,11]],gradient(0,-11,0,11,[mixc(k,'#ffffff',.35),k,mixc(k,'#000000',.4)]),1,true)
     path([[0,-11],[-RL*.6,0],[0,11]],gradient(0,-11,0,11,['#ffffff','#b8b4c6','#6d6a78']),1,true)
     c.shadowColor='transparent';path([[0,0],[RL-44,0]],'#ffffff55',1.2)
     c.restore()
     disc(0,0,15,gradient(-15,-15,15,15,['#ffffff','#8d8a98','#2a2933']));disc(0,0,6,gradient(-6,-6,6,6,[mixc(k,'#ffffff',.5),k]))
     const deg=Math.round(((needle+PI/2)*180/PI%360+360)%360),dirs=['N','NE','E','SE','S','SW','W','NW']
     type(String(deg).padStart(3,'0')+'° '+dirs[Math.round(deg/45)%8],0,RF*.42,15,'#ffffff88',200,600)
     c.save();c.beginPath();c.arc(0,0,RF,0,T);c.clip()
     const dome=c.createLinearGradient(-RF,-RF,RF*.2,RF*.3);dome.addColorStop(0,'#ffffff2e');dome.addColorStop(.45,'#ffffff08');dome.addColorStop(.46,'#ffffff00');c.fillStyle=dome;c.fillRect(-RF,-RF,2*RF,2*RF)
     c.restore();arc(0,0,RF,PI*1.05,PI*1.55,'#ffffffaa',2.5)
    }
   }else if(id<=75){
    if(id===67||id===70||id===71){
     const mixc=(a,b,q)=>'#'+[1,3,5].map(z=>Math.round(parseInt(a.slice(z,z+2),16)*(1-q)+parseInt(b.slice(z,z+2),16)*q).toString(16).padStart(2,'0')).join('')
     const rgbOf=hex=>[1,3,5].map(z=>parseInt(hex.slice(z,z+2),16))
     const hue=(hex,deg,sat=1,lit=0)=>{let [r,gg,b]=rgbOf(hex).map(v=>v/255);const mx2=max(r,gg,b),mn=min(r,gg,b);let hh=0,ss=0,ll=(mx2+mn)/2;const d=mx2-mn
      if(d){ss=ll>.5?d/(2-mx2-mn):d/(mx2+mn);hh=mx2===r?(gg-b)/d+(gg<b?6:0):mx2===gg?(b-r)/d+2:(r-gg)/d+4;hh/=6}
      hh=fract(hh+deg/360);ss=clamp(ss*sat);ll=clamp(ll+lit)
      const q2=ll<.5?ll*(1+ss):ll+ss-ll*ss,p2=2*ll-q2,f2=t3=>{t3=fract(t3);return t3<1/6?p2+(q2-p2)*6*t3:t3<.5?q2:t3<2/3?p2+(q2-p2)*(2/3-t3)*6:p2}
      return '#'+[f2(hh+1/3),f2(hh),f2(hh-1/3)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
     const ridge=(level,seed,amp,ink,drift=0)=>{c.beginPath();c.moveTo(-w/2-10,h/2+10);for(let i=-w/2-10;i<=w/2+10;i+=8){const q=i*.004+seed+drift;c.lineTo(i,level-amp*(.55*abs(S(q*2.1))+.3*S(q*4.7+seed)+.15*S(q*11.3)))}c.lineTo(w/2+10,h/2+10);c.closePath();c.fillStyle=ink;c.fill()}
     if(id===70){
      // Mesh Gradient: five drifting colour points, domain-warped blend, iridescent sheen and film grain.
      const MW=96,MH=58
      if(!meshBuf){meshBuf=create();meshBuf.width=MW;meshBuf.height=MH;meshData=meshBuf.getContext('2d').createImageData(MW,MH)}
      const pal=[k,hue(k,42,1.1,.06),hue(k,-58,1,.02),hue(k,165,.85,-.08),mixc(k,'#ffffff',.62)].map(rgbOf)
      const pts=pal.map((_,i)=>[.5+.4*S(t*.19*(1+i*.21)+i*2.1),.5+.4*C(t*.16*(1+i*.13)+i*1.3)]),d2=meshData.data,warp=.05+.09*f
      for(let j=0,ix=0;j<MH;j++)for(let i=0;i<MW;i++,ix+=4){
       const u=i/MW,v=j/MH,u2=u+warp*S(v*6.2+t*.55)+warp*.6*S((u+v)*9.1-t*.4),v2=v+warp*C(u*5.3-t*.47)
       let tw=0,r=0,gg=0,b=0
       for(let n=0;n<5;n++){const dx=u2-pts[n][0],dy=(v2-pts[n][1])*.62,wq=(dx*dx+dy*dy)*9+.03,wt=1/(wq*sqrt(wq));tw+=wt;r+=pal[n][0]*wt;gg+=pal[n][1]*wt;b+=pal[n][2]*wt}
       const sheen=.16*(.5+.5*S((u2*3+v2*2)*5.5+t*.8))**10
       d2[ix]=r/tw+sheen*255;d2[ix+1]=gg/tw+sheen*240;d2[ix+2]=b/tw+sheen*255;d2[ix+3]=255
      }
      meshBuf.getContext('2d').putImageData(meshData,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(meshBuf,-w/2,-h/2,w,h)
      if(!grainTex){grainTex=create();grainTex.width=grainTex.height=160;const gx=grainTex.getContext('2d'),gd=gx.createImageData(160,160);for(let i=0;i<gd.data.length;i+=4){const v=rnd(i*.37)*255;gd.data[i]=gd.data[i+1]=gd.data[i+2]=v;gd.data[i+3]=255}gx.putImageData(gd,0,0)}
      c.save();c.globalAlpha=.035;const pat=c.createPattern(grainTex,'repeat');if(pat&&pat.setTransform&&typeof DOMMatrix!=='undefined')pat.setTransform(new DOMMatrix().translate(floor(rnd(floor(t*24))*160),floor(rnd(floor(t*24)+7)*160)));if(pat)c.fillStyle=pat;c.fillRect(-w/2,-h/2,w,h);c.restore()
     }
     if(id===71){
      // Rolling Fog: fog banks roll through a valley at dawn. The fog texture is drawn once and scrolled.
      if(!fogTex){fogTex=create();fogTex.width=640;fogTex.height=220;const fx=fogTex.getContext('2d')
       for(let i=0;i<170;i++){const px=rnd(i*3.1)*640,py=70+rnd(i*5.7)*110,r=30+rnd(i*1.9)*90
        for(const ox of [-640,0,640]){const gr=fx.createRadialGradient(px+ox,py,0,px+ox,py,r);gr.addColorStop(0,'rgba(255,255,255,'+(.12+.14*rnd(i))+')');gr.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=gr;fx.fillRect(px+ox-r,py-r,r*2,r*2)}}}
      const H0=-10,sunX=-w*.18+X*.05
      box(-w/2,-h/2,w,h,0,gradient(0,-h/2,0,h*.2,['#06050d',mixc(k,'#0b0a16',.6),mixc(k,'#ffc78f',.35)]))
      glow(sunX,H0-20,h*.9,mixc(k,'#ffd9a8',.5)+'88');disc(sunX,H0-20,34,'#fff4dd')
      c.save();c.globalCompositeOperation='lighter'
      for(let i=0;i<9;i++){const a=PI*.18+i*.09+.03*S(t*.2+i),len=h*1.3;c.globalAlpha=.05+.04*S(t*.5+i*2);c.fillStyle=mixc(k,'#ffe3b8',.6);c.beginPath();c.moveTo(sunX,H0-20);c.lineTo(sunX+C(a)*len,H0-20+S(a)*len);c.lineTo(sunX+C(a+.035)*len,H0-20+S(a+.035)*len);c.closePath();c.fill()}
      c.restore()
      const layer=(speed,scale,y,a,tone)=>{const tw=640*scale,off=((t*speed*60)%tw+tw)%tw;c.save();c.globalAlpha=a;if(tone){c.filter='none'}for(let xx=-w/2-off;xx<w/2;xx+=tw)c.drawImage(fogTex,xx,y,tw,220*scale);c.restore()}
      ridge(H0+30,1.3,90+40*f,mixc(k,'#3a3150',.55),t*.004)
      layer(.18,1.1,H0-40,.55,0)
      ridge(H0+95,4.1,80+30*f,mixc(k,'#1d1828',.7),t*.009)
      layer(.32,1.5,H0+10,.6+.2*f,0)
      c.fillStyle='#08070d';c.beginPath();c.moveTo(-w/2-10,h/2+10)
      for(let i=-w/2-10;i<=w/2+10;i+=14){const ht=38+40*rnd(floor((i+w)/14)*1.7);c.lineTo(i,H0+190-ht*(.5+.5*abs(S(i*.01))));c.lineTo(i+7,H0+190)}c.lineTo(w/2+10,h/2+10);c.closePath();c.fill()
      layer(.55,2.1,H0+110,.5+.25*f,0)
      c.fillStyle=gradient(0,h*.25,0,h/2,['#08070d00','#08070d']);c.fillRect(-w/2,h*.25,w,h*.25)
     }
     if(id===67){
      // Solar Horizon: an eclipse sunrise over the sea. Corona, diamond ring, underlit clouds, shimmering reflection.
      const H0=50,sx=X*.06,sy=H0-95-60*f+12*S(t*.25),R0=70+12*f
      box(-w/2,-h/2,w,h,0,gradient(0,-h/2,0,H0,['#04030a',mixc(k,'#08070f',.65),mixc(k,'#ff9f6b',.45),mixc(k,'#ffd7a3',.25)]))
      for(let i=0;i<60;i++)disc((rnd(i)-.5)*w,-h/2+rnd(i+9)*(h*.32),.5+rnd(i+3)*1.2,'#ffffff'+(i%3?'55':'99'))
      glow(sx,sy,R0*5.5,mixc(k,'#ffcf9a',.4)+'66');glow(sx,sy,R0*2.6,'#fff1d6aa')
      c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
      for(let i=0;i<110;i++){const a=i/110*T+t*.03,len=R0*(1.25+.9*rnd(i*7.3)+.35*S(t*.8+i)),a2=a+.04*S(t+i);c.strokeStyle=mixc(k,'#fff0d0',.7)+(i%4?'22':'44');c.lineWidth=1.5+2*rnd(i);c.beginPath();c.moveTo(sx+C(a)*R0*.98,sy+S(a)*R0*.98);c.quadraticCurveTo(sx+C(a2)*len*.8,sy+S(a2)*len*.8,sx+C(a)*len,sy+S(a)*len);c.stroke()}
      c.restore()
      disc(sx,sy,R0,'#fff8ea');disc(sx+5,sy+3,R0*.985,'#07060c')
      arc(sx,sy,R0,0,T,'#ffe9c8cc',3)
      const bead=-PI*.78,pulse=.6+.4*S(t*1.6);glow(sx+C(bead)*R0,sy+S(bead)*R0,40*pulse+16,'#ffffffee');disc(sx+C(bead)*R0,sy+S(bead)*R0,5,'#fff')
      for(let j=0;j<3;j++){const cy=H0-14-j*34,dr=t*(6+j*3)%w;c.save();c.globalAlpha=.78-.18*j
       for(let i=-2;i<9;i++){if(rnd(i*7+j*3)<.38)continue;const cx=((i*170+dr+j*90)%(w+340))-w/2-170,cw=90+70*rnd(i*3+j),ch=5+6*rnd(i+j*5);c.beginPath();c.ellipse(cx,cy,cw,ch,0,0,T);c.fillStyle=gradient(0,cy-ch,0,cy+ch,['#0a0912',mixc(k,'#1a1424',.5),mixc(k,'#ff9b6e',.35+.15*(3-j)/3)]);c.fill()}
       c.restore()}
      c.fillStyle=gradient(0,H0,0,h/2,[mixc(k,'#1b1426',.55),'#06050b']);c.fillRect(-w/2,H0,w,h/2-H0)
      c.lineCap='round'
      for(let i=0;i<46;i++){const q=i/46,yy=H0+3+q*q*(h/2-H0),spread=40+q*220,n2=4+floor(q*7)
       for(let s2=0;s2<n2;s2++){const off=(rnd(i*13+s2)-.5)*spread*2,shim=.5+.5*S(t*3+i*1.7+s2*2.3),len=(8+q*60)*(.4+shim*.8)
        c.strokeStyle=mixc(k,'#fff1d6',.7);c.globalAlpha=(.15+.75*(1-q))*shim*(1-abs(off)/(spread*2.2));c.lineWidth=1+q*2.5;c.beginPath();c.moveTo(sx+off-len/2,yy);c.lineTo(sx+off+len/2,yy);c.stroke()}
       c.globalAlpha=.05+.08*q;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(-w/2,yy);c.lineTo(w/2,yy);c.stroke()}
      c.globalAlpha=1
      c.save();c.globalCompositeOperation='lighter';const fx2=-sx*1.4,fy2=-sy*.4+120
      ;[[.35,16,'22'],[.6,9,'26'],[.85,28,'10'],[1.15,6,'33']].forEach(([q,r,a])=>disc(sx+(fx2-sx)*q,sy+(fy2-sy)*q,r,mixc(k,'#ffffff',.5)+a));c.restore()
     }
    }else{
    box(-w/2,-h/2,w,h,0,gradient(0,-h/2,0,h/2,[dark,k+'55',dark]))
    if(id===68){for(let j=0;j<4;j++){let y=-50+j*81;c.globalAlpha=.26+.21*j;for(let i=-18;i<=18;i++){let x=36*i+28*S(t*.35+j),l=48+114*rnd(i*142+j);path([[x-29,y],[x,y-l],[x+29,y]],dark,1,true)}box(-w/2,y-1,w,h,0,dark);glow(X*.6,y,215+f*134,soft)}}
    if(id===69){
     // Neon Avenue: one-point perspective street in the rain. Facades with lit windows, blade signs spelling
     // the words, wet-road reflections, car light trails and distance fog. The camera dollies forward.
     const signs=words.length?words:['OPEN'],tones=[k,'#ff4fa3','#4ff0ff','#ffd34f','#8b7bff']
     const mixc=(a,b,q)=>'#'+[1,3,5].map(z=>Math.round(parseInt(a.slice(z,z+2),16)*(1-q)+parseInt(b.slice(z,z+2),16)*q).toString(16).padStart(2,'0')).join('')
     const vy=-40+my*.04,vx=mx*.05,F=430,camH=1.7,SX=9.5,L=11,sp=(2.2+3*f),off=(t*sp)%L,base=floor(t*sp/L),haze=mixc(k,'#17121f',.55)
     const P=(xw,yw,z)=>[vx+xw*F/z,vy+(camH-yw)*F/z]
     c.fillStyle=gradient(0,-h/2,0,vy+30,['#05040a',mixc(k,'#0a0812',.7),haze]);c.fillRect(-w/2,-h/2,w,h)
     glow(vx,vy,h*.75,k+'40')
     for(let i=0;i<46;i++){const bx=(i/46-.5)*w*.5,bh=20+60*rnd(i*3.3);box(vx+bx,vy-bh,w*.5/46+1,bh,0,mixc(k,'#120f1c',.75));if(rnd(i)>.4)for(let r=0;r<4;r++)if(rnd(i*7+r)>.5)box(vx+bx+2,vy-bh+6+r*9,2,2,0,'#ffd99a66')}
     c.fillStyle=gradient(0,vy,0,h/2,['#141119','#07060a']);c.fillRect(-w/2,vy,w,h/2-vy)
     const segs=[];for(let i=13;i>=0;i--)for(const s of [-1,1])segs.push([i,s])
     const fogA=z=>clamp((z-6)/95)
     // road reflections and lane marks first
     c.save();c.globalCompositeOperation='lighter'
     {const sheen=c.createRadialGradient(vx,vy+40,10,vx,vy+40,h*.9);sheen.addColorStop(0,k+'30');sheen.addColorStop(1,k+'00');c.fillStyle=sheen;c.fillRect(-w/2,vy,w,h/2-vy)}
     for(let i=0;i<26;i++){const z=1.5+i*4-(t*sp)%4;if(z<5)continue;const [x0,y0]=P(-.08,0,z),[x1,y1]=P(.08,0,z+1.6);c.fillStyle='#ffffff'+(z>60?'10':'30');c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);const [x2]=P(.08,0,z);c.lineTo(x2,y0);c.fill()}
     c.restore()
     for(const [i,s] of segs){
      const zA=1.2+i*L-off,zB=zA+L*.84,id2=base+i,seed=id2*13.7+(s>0?5.1:0);if(zB<1.2)continue
      const za=max(1.2,zA),Hb=10+28*rnd(seed),fog=fogA(za),wall=mixc(mixc('#1a1624','#0b0a10',rnd(seed+1)),haze,fog)
      const q=[P(s*SX,0,za),P(s*SX,0,zB),P(s*SX,Hb,zB),P(s*SX,Hb,za)];path(q,wall,1,true)
      const lit=tones[floor(rnd(seed+2)*5)]
      const near=clamp((za-2.5)/5)
      if(rnd(seed+3)>.35&&near>0){c.save();const sq=[P(s*SX,0,za),P(s*SX,0,zB),P(s*SX,3,zB),P(s*SX,3,za)];c.globalAlpha=.55*(1-fog)*near;path(sq,mixc(lit,'#000000',.45),1,true);c.globalAlpha=(1-fog)*.9*near;path([P(s*SX,3,za),P(s*SX,3,zB)],lit,2);c.restore()}
      if(za<52&&near>0){// windows batched into a few fills per facade (by colour and brightness) instead of one fill each
       const bins={};for(let r=0;r<floor(Hb/3)-1;r++)for(let cl=0;cl<4;cl++){if(rnd(seed+r*7.1+cl*3.3)<.55)continue
        const u0=za+(zB-za)*(.08+cl*.23),u1=u0+(zB-za)*.13,v0=4+r*3,v1=v0+1.6,lv=Math.round(rnd(seed+r+cl)*2),key=(rnd(seed+r*3+cl)>.75?'a':'b')+lv;(bins[key]||(bins[key]=[])).push([P(s*SX,v0,u0),P(s*SX,v0,u1),P(s*SX,v1,u1),P(s*SX,v1,u0)])}
       for(const key in bins){c.globalAlpha=(1-fog)*near*(.35+.25*+key[1]);c.beginPath();for(const q of bins[key]){c.moveTo(...q[0]);c.lineTo(...q[1]);c.lineTo(...q[2]);c.lineTo(...q[3]);c.closePath()}c.fillStyle=key[0]==='a'?lit+'cc':'#ffd99a99';c.fill()}c.globalAlpha=1}
      const zs=za+1.4;if(zs<zB&&rnd(seed+5)>.2){
       const word=signs[floor(rnd(seed+6)*signs.length)].toUpperCase().slice(0,7),col=tones[floor(rnd(seed+7)*5)],xs=s*(SX-1.3),top=Hb-1.5>10?10:Hb-1.5,bot=top-(word.length*1.05+.6)
       const [cx,ty]=P(xs,top,zs),[,by]=P(xs,bot,zs),sw=.95*F/zs,on=rnd(seed+8)>.15||S(t*9+id2)>0
       c.globalAlpha=1-fog*.85
       if(on&&zs<28){glow(cx,(ty+by)/2,(by-ty)*.9,col+'40')}
       box(cx-sw/2,ty,sw,by-ty,sw*.18,'#0b0a12');c.lineWidth=max(1,sw*.08);c.strokeStyle=on?col:col+'40';c.beginPath();c.roundRect(cx-sw/2,ty,sw,by-ty,sw*.18);c.stroke()
       const step=(by-ty)/(word.length+.6),ink2=on?mixc(col,'#ffffff',.55):col+'55'
       // Letters at one fixed font size, scaled into place: a new fractional size per sign per frame defeated the glyph cache.
       if(step>3.5){c.font=font(40,800);c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink2;const sc2=step*.78/40;[...word].forEach((ch,j)=>{c.save();c.translate(cx,ty+step*(j+.8));c.scale(sc2,sc2);c.fillText(ch,0,0);c.restore()})}
       else{c.fillStyle=ink2;c.fillRect(cx-sw*.12,ty+step*.4,sw*.24,by-ty-step*.8)}
       if(on){const [,gy]=P(xs,0,zs),len=(by-ty)*.9;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-fog)*.5;const rg=c.createLinearGradient(0,gy,0,gy+len);rg.addColorStop(0,col+'66');rg.addColorStop(1,col+'00');c.fillStyle=rg;c.fillRect(cx-sw*.7+2*S(t*4+id2),gy,sw*1.4,len);c.restore()}
       c.globalAlpha=1
      }
     }
     c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
     for(const [lane,col,dir] of [[-2.6,'#fff2d8',1],[2.6,'#ff3b4f',-1]])for(let n2=0;n2<7;n2++){const z=fract(n2/7+dir*t*.11)*90+6;const a=(1-fogA(z))*clamp((z-6)/6);c.globalAlpha=a*.8
      for(const dx of [-.45,.45]){const [x0,y0]=P(lane+dx,.6,z),[x1,y1]=P(lane+dx,.6,z+4.5);c.strokeStyle=col;c.lineWidth=max(1,3.2*F/z/40);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}}
     c.restore()
     c.strokeStyle='#c9d4ff';c.lineCap='round'
     for(let b2=0;b2<3;b2++){c.beginPath();for(let i=b2;i<120;i+=3){const sx=(rnd(i*1.7)-.5)*w*1.1,sp2=.7+rnd(i*2.3),yy=((rnd(i*3.1)*h+t*h*1.6*sp2)%(h+80))-h/2-40,len=10+22*sp2;c.moveTo(sx,yy);c.lineTo(sx-len*.12,yy+len)}c.globalAlpha=.2+.08*b2;c.lineWidth=1+.3*b2;c.stroke()}
     c.globalAlpha=1
     c.fillStyle=gradient(0,-h/2,0,-h/2+90,['#05040aee','#05040a00']);c.fillRect(-w/2,-h/2,w,90)
    }
    if(id===70||id===73||id===75)for(let j=0;j<5;j++){
     const q=t*.38+j*1.7
     if(id===73)glow(w*.4*S(q),h*.34*S(q*2),h*(.28+.43*f),j%2?'#3dfaec88':k+'af')
     if(id===75){c.save();c.rotate(q*.37);c.scale(1,.42);glow(340*S(q),130*C(q),123+f*216,k);c.restore()}
    }
    if(id===72)for(let j=0;j<12;j++)hills(-65+j*36,j*.67,gradient(0,-210+j*36,0,42+j*36,[k,dark]),.5+f)
    if(id===74)for(let j=0;j<60;j++){let pts=[];for(let i=-w/2;i<w/2+7;i+=6)pts.push([i,5*j-150+(66+f*89)*S(i*.005+j*.05+t*.55)+36*C(i*.01+t)]);path(pts,k,1.4)}
    }
   }else if((id>=76&&id<=81)||(id>=215&&id<=223)){
    // Micro-interactions: springs, squash and stretch, celebration. Timelines run on scene time, so covers, video and scrubbing are exact.
    c.scale(1.3,1.3)
    const t=demoTime()
    const elapsed=interactionTime-switchAt
    const settled=reduced()?1.7:elapsed
    const spr=(s,fq=11,dm=5.5)=>s<=0?0:1-exp(-dm*s)*C(fq*s),kick=(s,fq=16,dm=5)=>s<=0?0:exp(-dm*s)*S(fq*s),lerp=(a,b,q)=>a+(b-a)*q
    const mixc=(a,b,q)=>'#'+[1,3,5].map(n=>Math.round(parseInt(a.slice(n,n+2),16)*(1-q)+parseInt(b.slice(n,n+2),16)*q).toString(16).padStart(2,'0')).join('')
    const alpha=(hex,a)=>hex.slice(0,7)+Math.round(clamp(a)*255).toString(16).padStart(2,'0'),hi=mixc(k,'#ffffff',.38),lo=mixc(k,'#0d0b18',.5)
    // Soft round glow that fades to nothing well inside the frame, so it never shows a hard edge.
    const halo=(x,y,r,col)=>{r=min(r,225);const a=col.length>7?parseInt(col.slice(7,9),16)/255:1,b=col.slice(0,7),g=c.createRadialGradient(x,y,0,x,y,r);for(const [s,m] of [[0,1],[.2,.66],[.45,.32],[.7,.1],[1,0]])g.addColorStop(s,b+Math.round(a*m*255).toString(16).padStart(2,'0'));disc(x,y,r,g)}
    const confetti=(x0,y0,s,n,seed)=>{
     if(s<0||s>1.5)return
     const cols=[k,pale,'#ffd166','#7fd8be','#ff7aa8',hi]
     for(let i=0;i<n;i++){
      const a=-PI/2+(rnd(i+seed)-.5)*PI*1.5,v=170+260*rnd(i*3+seed),px=x0+C(a)*v*s,py=y0+S(a)*v*s+330*s*s
      c.save();c.translate(px,py);c.rotate(s*9*(rnd(i+seed*2)-.5));c.globalAlpha=clamp(1.5-s*1.15);c.fillStyle=cols[i%cols.length]
      if(i%3)c.fillRect(-5,-2.5,10,5);else{c.beginPath();c.arc(0,0,3.6,0,T);c.fill()}
      c.restore()
     }
    }
    const shell=(W,H,R,ink='#1b1a25')=>{c.save();for(const [g,al] of [[22,.12],[12,.18],[4,.28]]){c.globalAlpha=al;box(-W/2-g/2,-H/2+14-g/2,W+g,H+g,R+g/2,'#000')}c.restore();box(-W/2,-H/2,W,H,R,ink)}
    const rim=(W,H,R,ink='#ffffff1f')=>{c.lineWidth=2;c.strokeStyle=ink;c.beginPath();c.roundRect(-W/2+1,-H/2+1,W-2,H-2,R-1);c.stroke()}
    const knob=r=>{c.save();disc(0,12,r+8,'#00000022');disc(0,10,r+3,'#00000040');const g2=c.createRadialGradient(-r*.35,-r*.42,r*.08,0,0,r);g2.addColorStop(0,'#ffffff');g2.addColorStop(1,'#d6d1e6');disc(0,0,r,g2);c.restore()}
    // Two states and a time since the last change. Autoplays on a loop; once pressed it follows the visitor.
    const tg=P=>{if(manual)return [!!light,settled];const ph=fract(t/P)*P,h=P/2;return ph>=h?[true,ph-h]:[false,ph]}
    const roll=(a,b,q,x,y,sz,ink,lim,wt=800)=>{const e=ease(clamp(q));c.save();c.beginPath();c.rect(x-lim/2,y-sz*.72,lim,sz*1.44);c.clip();c.globalAlpha=1-e;type(a,x,y-e*sz*.95,sz,ink,lim,wt);c.globalAlpha=e;type(b,x,y+(1-e)*sz*.95,sz,ink,lim,wt);c.restore()}
    const heart=(cx,cy,s)=>{c.beginPath();for(let i=0;i<=56;i++){const a=i/56*T,hx=16*S(a)**3,hy=-(13*C(a)-5*C(2*a)-2*C(3*a)-C(4*a));i?c.lineTo(cx+hx*s,cy+hy*s+s):c.moveTo(cx+hx*s,cy+hy*s+s)}c.closePath()}
    const star=(cx,cy,R,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r:R;i?c.lineTo(cx+C(a)*rr,cy+S(a)*rr):c.moveTo(cx+C(a)*rr,cy+S(a)*rr)}c.closePath()}
    const puck=(r,sx=1,sy=1)=>{c.save();for(const [g,al] of [[16,.1],[9,.16],[3,.26]]){c.globalAlpha=al;c.beginPath();c.ellipse(0,9,(r+g*.5)*sx,(r+g*.5)*sy,0,0,T);c.fillStyle='#000';c.fill()}c.globalAlpha=1;c.beginPath();c.ellipse(0,0,r*sx,r*sy,0,0,T);c.fillStyle=gradient(0,-r,0,r,['#ffffff','#f3f2f8','#dcdae7']);c.fill();c.restore()}
    const ctrX=pressX/1.3,ctrY=pressY/1.3
    if(id===76){
     // Press Bloom: the button dips, colour floods out from the exact touch point and the label inverts inside the bloom.
     const P=3.4,cyc=floor(t/P),el=manual?(reduced()?0.55:elapsed):fract(t/P)*P,BW=316,BH=100,R=50
     let ox=manual?ctrX:(rnd(cyc*3+1)-.5)*BW*.78,oy=manual?ctrY:(rnd(cyc*3+2)-.5)*BH*.5
     ox=clamp(ox,-BW/2+14,BW/2-14);oy=clamp(oy,-BH/2+14,BH/2-14)
     const press=down&&manual?1:el<.07?ease(el/.07):1-spr(el-.07,17,8),sc=1-.085*press,bl=clamp((el-.035)/.32),br=(1-(1-bl)**3)*hypot(BW/2+abs(ox)+22,BH/2+abs(oy)+14),fade=1-ease(clamp((el-.85)/.38)),live=el>=0&&el<1.25
     c.save();c.scale(sc,sc)
     halo(0,0,215,alpha(k,.07+.03*S(t*2)+(live?.2*clamp(el*5)*fade:0)))
     shell(BW,BH,R)
     c.save();c.beginPath();c.roundRect(-BW/2,-BH/2,BW,BH,R);c.clip()
     if(live&&br>1){
      const g=c.createRadialGradient(ox,oy,0,ox,oy,br);g.addColorStop(0,alpha(hi,fade));g.addColorStop(.55,alpha(k,fade));g.addColorStop(.96,alpha(k,fade));g.addColorStop(1,alpha(k,0));disc(ox,oy,br,g)
      arc(ox,oy,br*.97,0,T,alpha('#ffffff',.6*(1-bl)*fade),3);arc(ox,oy,br*.66,0,T,alpha('#ffffff',.3*(1-bl)*fade),2)
     }
     c.fillStyle=gradient(0,-BH/2,0,BH/2,['#ffffff14','#ffffff00','#00000040']);c.fillRect(-BW/2,-BH/2,BW,BH)
     const sh=-BW/2+fract(t*.38)*(BW+260)-130;c.save();c.beginPath();c.rect(sh,-BH/2,90,BH);c.clip();c.globalAlpha=live?0:1;type(text,0,2,34,'#ffffffcc',300,700);c.restore()
     c.globalAlpha=.78;type(text,0,2,34,pale,300,700);c.globalAlpha=1
     if(live&&br>1){c.save();c.beginPath();c.arc(ox,oy,br*.97,0,T);c.clip();c.globalAlpha=fade;type(text,0,2,34,dark,300,800);c.restore()}
     c.restore();rim(BW,BH,R,live&&el<1.4?alpha('#ffffff',.38):'#ffffff1f')
     for(let j=0;j<2;j++){const q=clamp((el-.05-j*.13)/.75);if(q>0&&q<1){c.globalAlpha=(1-q)*.55;c.lineWidth=2.5;c.strokeStyle=k;const g3=ease(q)*(34+j*14);c.beginPath();c.roundRect(-BW/2-g3,-BH/2-g3,BW+2*g3,BH+2*g3,R+g3);c.stroke();c.globalAlpha=1}}
     c.restore()
     if(live&&el<1)for(let i=0;i<10;i++){const a=-PI/2+(i/10-.5)*PI*1.5+(rnd(i+cyc)-.5)*.4,q=clamp((el-.04)/.9),d=40+90*ease(q)*(.6+.8*rnd(i+3));disc(ox*.9+C(a)*d,oy*.9+S(a)*d,3.2*(1-q)+.4,alpha(i%2?hi:pale,1-q))}
     hotspot(0,0,0,BW,BH)
    }else if(id===77){
     // Success Check: press, morph to a circle, spin, then fill, draw the tick and burst. Collapses back to the button.
     const P=4.8,el=manual?settled:fract(t/P)*P,BW0=300,BH=96,R=BH/2
     const press=el<.07?ease(el/.07):1-spr(el-.07,18,7),back=ease(clamp((el-2.8)/.42)),m=el<3.22?clamp(spr(el-.08,14,8),0,1.1)*(1-back):0
     const Wd=max(BH*.9,lerp(BW0,BH,min(m,1)+max(0,m-1)*.8)),de=el-.54,done=de>=0&&back<1
     c.save();c.scale(1-.06*press,1-.06*press)
     halo(0,0,215,alpha(k,.06+(done?.24*clamp(1-de/1.6)*(1-back):0)))
     shell(Wd,BH,R)
     c.save();c.beginPath();c.roundRect(-Wd/2,-BH/2,Wd,BH,R);c.clip()
     c.fillStyle=gradient(0,-BH/2,0,BH/2,['#ffffff14','#ffffff00','#00000040']);c.fillRect(-Wd/2,-BH/2,Wd,BH)
     if(done){const fs=spr(de,13,6.4)*(1-back);disc(0,0,R*1.06*clamp(fs,0,1.15),gradient(-R,-R,R,R,[hi,k,lo]))}
     c.restore();rim(Wd,BH,R)
     if(m<.55){c.globalAlpha=clamp(1-m*2.4);type(text,0,2,34,pale,260,700);c.globalAlpha=1}
     if(el>.21&&el<.62&&m>.5){const a0=el*16,len=.9+1.7*ease(clamp((el-.21)/.32)),r2=R-12;arc(0,0,r2,0,T,'#ffffff1c',5);arc(0,0,r2,a0,a0+len,hi,5)}
     if(done){
      c.save();c.globalAlpha=clamp(de*7)*(1-back);c.lineWidth=8;c.lineCap='round';c.lineJoin='round';c.strokeStyle=dark;c.setLineDash([80,80]);c.lineDashOffset=80*(1-ease(clamp((de-.05)/.4)))
      c.translate(0,1);c.scale(1+.18*kick(de-.2,15,6),1+.18*kick(de-.2,15,6));c.beginPath();c.moveTo(-19,2);c.lineTo(-6,16);c.lineTo(21,-15);c.stroke();c.setLineDash([]);c.restore()
      for(let j=0;j<2;j++){const q=clamp((de-.04-j*.1)/.62);if(q>0&&q<1)arc(0,0,R+4+ease(q)*(60+j*24),0,T,alpha(j?hi:k,(1-q)*.8),4*(1-q)+.5)}
      const q2=clamp(de/.7);if(q2<1)for(let i=0;i<14;i++){const a=i*T/14+.2,d1=R+10+ease(q2)*52,d2=d1+14*(1-q2);path([[C(a)*d1,S(a)*d1],[C(a)*d2,S(a)*d2]],alpha(i%2?pale:hi,1-q2),3)}
     }
     c.restore()
     hotspot(0,0,0,Wd,BH)
    }else if(id===78){
     // Spring Toggle: a clean white puck on a pill. The puck squashes against the ends and always stays inside the track.
     const [isOn,el]=tg(3.4)
     const a=spr(el,10,5.2),ap=spr(el-.03,10,5.2),raw=isOn?lerp(-1,1,a):lerp(1,-1,a),vel=(a-ap)/.03*(isOn?2:-2),pos=clamp(raw,-1,1),ov=clamp(abs(raw)-1,0,.2)
     const TW=236,TH=116,R=58,KR=45,trav=TW/2-13-KR,kx=pos*trav,fill=isOn?a:1-a,st=clamp(abs(vel)*.04,0,.2)*(1-ov*4)
     if(fill>.02)halo(0,4,190,alpha(k,.2*clamp(fill)))
     shell(TW,TH,R,gradient(0,-TH/2,0,TH/2,['#272934','#151721']))
     c.save();c.beginPath();c.roundRect(-TW/2,-TH/2,TW,TH,R);c.clip()
     const fr=clamp(fill,0,1);if(fr>.001)disc(kx,0,fr*TW*1.2,gradient(-TW/2,-TH/2,TW/2,TH/2,[hi,k,lo]))
     c.fillStyle=gradient(0,-TH/2,0,TH/2,['#00000066','#00000000','#ffffff18']);c.fillRect(-TW/2,-TH/2,TW,TH)
     if(el<.7){const q=el/.7;c.globalAlpha=(1-q)*.5;arc(kx,0,KR+ease(q)*70,0,T,'#ffffff',3);c.globalAlpha=1}
     const sx=1+st-ov*1.6,sy=1-st*.5+ov*1.3
     const limit=TW/2-5-KR*max(sx,sy)
     c.save();c.translate(clamp(kx,-limit,limit),0);puck(KR,sx,sy);c.restore()
     c.restore();rim(TW,TH,R)
     type(text,0,TH/2+56,30,pale,420)
     c.globalAlpha=clamp(el*4);type(isOn?'On':'Off',0,TH/2+96+(1-ease(clamp(el*4)))*16,22,isOn?hi:'#9b98ad',200,600);c.globalAlpha=1
     hotspot(0,0,0,TW,TH)
    }else if(id===79){
     const R0=64+f*24,RR=R0*1.5
     const moonAt=(j,a)=>{const rx=R0*(1.95+j*.42),ry=rx*(.3+.07*j),roll=-.38+j*.4,mx2=C(a)*rx,my2=S(a)*ry,cr=C(roll),sr=S(roll);return [mx2*cr-my2*sr,mx2*sr+my2*cr,S(a)]}
     const moons=[0,1,2].map(j=>{const sp=1.3-j*.28,a=t*sp+j*2.1,[mx2,my2,z]=moonAt(j,a);return {j,sp,a,x:mx2,y:my2,z,r:(8+j*3.5)*(.72+.38*(z+1)/2)}})
     const moon=m=>{
      for(let s=14;s>=1;s--){const [px,py,pz]=moonAt(m.j,m.a-s*.055);disc(px,py,m.r*(1-s/16)*.55,alpha(m.j===1?k:hi,.28*(1-s/14)*(pz<0?.5:1)))}
      const mg=c.createRadialGradient(m.x-m.r*.4,m.y-m.r*.45,1,m.x,m.y,m.r);mg.addColorStop(0,'#ffffff');mg.addColorStop(1,m.j===1?k:mixc(hi,'#7b6cff',.35));disc(m.x,m.y,m.r,mg)
     }
     halo(0,0,R0*3.4,alpha(k,.22))
     moons.filter(m=>m.z<0).forEach(moon)
     c.save();c.rotate(-.16)
     const ring=[];for(let i=0;i<=140;i++){const th=i/140*T,droop=(14+10*f)*max(0,S(th))**10*(.65+.35*S(t*1.4)),r=RR+5*S(6*th+t*3)+3*S(11*th-t*2);ring.push([C(th)*r,S(th)*r*.36+droop])}
     const back=ring.filter(p=>p[1]<0),front=ring.filter((p,i)=>S(i/140*T)>=0)
     path(back,alpha(k,.55),4)
     c.restore()
     c.save();c.beginPath();c.arc(0,0,R0,0,T);c.clip()
     c.fillStyle=gradient(-R0*.6,-R0,R0*.4,R0,[mixc(k,'#05040c',.82),'#090814',lo]);c.fillRect(-R0,-R0,2*R0,2*R0)
     for(let i=0;i<30;i++){const sx=-R0+fract(rnd(i)+t*.045*(.4+rnd(i+3)))*2*R0,sy=(rnd(i+11)*2-1)*R0;disc(sx,sy,.6+1.5*rnd(i+7),alpha(pale,.35+.5*rnd(i+2)))}
     for(let b=0;b<4;b++){const pts=[];for(let xx=-R0;xx<=R0;xx+=6)pts.push([xx,(b-1.5)*R0*.42+9*S(xx*.035+t*(1.6+b*.3)+b)]);path(pts,alpha(b%2?k:hi,.32),5+b)}
     const sp2=c.createRadialGradient(-R0*.38,-R0*.42,2,-R0*.38,-R0*.42,R0*.7);sp2.addColorStop(0,'#ffffff66');sp2.addColorStop(1,'#ffffff00');disc(-R0*.38,-R0*.42,R0*.7,sp2)
     c.restore()
     arc(0,0,R0,PI*1.08,PI*1.62,'#ffffffb0',3);arc(0,0,R0,0,T,alpha(k,.6),1.5)
     c.save();c.rotate(-.16);path(front,gradient(-RR,0,RR,0,[k,pale,k]),5)
     for(let j=0;j<3;j++){const ph=fract(t*.48+j/3),by=RR*.36+18+ph*ph*130;c.globalAlpha=clamp(1-ph*1.05);c.beginPath();c.ellipse((j-1)*13,by,4.5,6+ph*7,0,0,T);c.fillStyle=j===1?hi:k;c.fill();c.globalAlpha=1}
     c.restore()
     moons.filter(m=>m.z>=0).forEach(moon)
     const s0=t*2.6,len=.8+2.9*(.5+.5*S(t*1.7));arc(0,0,R0+13,s0,s0+len,pale,4)
     c.textAlign='left';c.font=font(26,600);c.fillStyle=pale;const lab=(text||'Loading'),lw=c.measureText(lab).width;c.fillText(lab+'.'.repeat(floor(fract(t*.55)*4)),-lw/2,R0+122)
    }else if(id===80){
     const P=6.4
     let el=manual?(light?(reduced()?5:min(settled,5.6)):(settled<.8?5.6+settled:0)):fract(t/P)*P
     const u=clamp(el/3.3),prog=el<3.3?clamp(.6*ease(clamp(u*1.6))+.4*ease(clamp((u-.52)/.48))):1
     const ce=el-3.3,done=ce>=0,fade=el>5.6?1-clamp((el-5.6)/.6):1,wob=done?kick(ce,15,4.2):0
     const TW=470,TH=100,R=50
     c.save();c.globalAlpha=fade;c.scale(1+.07*wob,1-.1*wob)
     halo(0,0,320,alpha(k,done?.08+.3*clamp(1-ce/2.4):.06+.08*prog))
     shell(TW,TH,R)
     c.save();c.beginPath();c.roundRect(-TW/2,-TH/2,TW,TH,R);c.clip()
     const ex=-TW/2+TH*min(1,.25+prog*6)+(TW-TH)*prog,amp=done?0:7*(1-prog*.6)
     c.beginPath();c.moveTo(-TW/2-2,-TH/2-2);for(let yy=-TH/2-2;yy<=TH/2+2;yy+=5)c.lineTo(ex+amp*S(yy*.09+t*9),yy);c.lineTo(-TW/2-2,TH/2+2);c.closePath()
     c.fillStyle=gradient(-TW/2,0,TW/2,0,[lo,k,hi]);c.fill()
     for(let i=0;i<7;i++){const bx=-TW/2+fract(rnd(i)+t*(.12+.08*rnd(i+2)))*(ex+TW/2),by=(rnd(i+4)-.5)*TH*.7;disc(bx,by,2+3*rnd(i+8),'#ffffff40')}
     c.fillStyle=gradient(0,-TH/2,0,0,['#ffffff2e','#ffffff00']);c.fillRect(-TW/2,-TH/2,TW,TH/2)
     if(done&&ce<1.2){const sx=-TW/2-140+ce/1.2*(TW+280),sg=c.createLinearGradient(sx-90,0,sx+90,0);sg.addColorStop(0,'#fff0');sg.addColorStop(.5,'#ffffff99');sg.addColorStop(1,'#fff0');c.fillStyle=sg;c.fillRect(-TW/2,-TH/2,TW,TH)}
     c.restore();rim(TW,TH,R,done?'#ffffff60':'#ffffff1f')
     if(!done){
      const label=Math.round(prog*100)+'%'
      type(label,0,2,34,pale,300,800)
      c.save();c.beginPath();c.rect(-TW/2,-TH/2,ex+TW/2,TH);c.clip();type(label,0,2,34,dark,300,800);c.restore()
     }else{
      const tp=spr(ce,12,6)
      c.save();c.translate(0,(1-tp)*30);c.globalAlpha*=clamp(ce*5)
      c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.strokeStyle=dark;c.setLineDash([80,80]);c.lineDashOffset=80*(1-clamp(ce*2.6))
      c.beginPath();c.moveTo(-92,2);c.lineTo(-75,19);c.lineTo(-48,-15);c.stroke();c.setLineDash([])
      type('Done',14,2,36,dark,300,800);c.restore()
     }
     if(done&&ce<1){c.globalAlpha=fade*(1-ce);c.lineWidth=3;c.strokeStyle=k;const g3=ce*42;c.beginPath();c.roundRect(-TW/2-g3,-TH/2-g3,TW+2*g3,TH+2*g3,R+g3);c.stroke()}
     c.restore()
     if(done)confetti(0,-TH/2,ce,26,11)
     c.globalAlpha=fade;type(done?'Uploaded':text,0,-TH/2-44,24,'#c9c5d8',460,600);c.globalAlpha=1
     hotspot(0,0,0,TW,TH)
    }else if(id===81){
     // Slide Confirm: a quick, decisive drag that hits the end, bounces off it and locks in.
     const P=4.8,el=fract(t/P)*P
     const TW=slideWidth,TH=slideHeight,R=TH/2,HR=44,travel=slideTravel
     const confirmed=manual?!!light:el>=.62&&el<3.2
     const ce=manual?settled:el-.62
     const land=manual&&confirmed?clamp(ce/.2):1
     const recoil=ce-.2,bounce=confirmed?kick(recoil,22,8):0
     const arrival=confirmed&&recoil>0?.086*exp(-recoil*8)*abs(S(recoil*22)):0
     let d
     if(manual) d=microPointer!=null?slide:confirmed?slideFrom+(1-slideFrom)*(1-(1-land)**3)-arrival:slideFrom*max(0,1-spr(ce,15,8))
     else if(el<.42)d=0
     else if(el<.62)d=1-(1-(el-.42)/.2)**3
     else if(confirmed)d=1-.086*exp(-ce*8)*abs(S(ce*22))
     else d=max(0,1-spr(el-3.2,13,8))
     if(!manual)slide=clamp(d)
     const hx=-TW/2+R+clamp(d)*travel,sqz=confirmed&&recoil>=0?exp(-recoil*11)*.16:0
     c.save();c.scale(1+.05*bounce,1-.07*bounce)
     halo(0,0,225,alpha(k,confirmed?.08+.22*clamp(1-ce/1.6):.05+.1*d))
     shell(TW,TH,R)
     c.save();c.beginPath();c.roundRect(-TW/2,-TH/2,TW,TH,R);c.clip()
     const fw=confirmed?TW:hx+TW/2+HR
     box(-TW/2,-TH/2,fw,TH,R,gradient(-TW/2,0,TW/2,0,[lo,k,hi]))
     c.fillStyle=gradient(0,-TH/2,0,0,['#ffffff26','#ffffff00']);c.fillRect(-TW/2,-TH/2,TW,TH/2)
     if(!confirmed){
      c.globalAlpha=clamp(1-d*1.8);type(text,R*.55,2,28,'#ffffff5a',330,600)
      const sx=-TW/2+fract(t*.42)*(TW+300)-150;c.save();c.beginPath();c.rect(sx,-TH/2,110,TH);c.clip();type(text,R*.55,2,28,pale,330,600);c.restore();c.globalAlpha=1
     }else{const tp=spr(ce-.04,14,6.5);c.globalAlpha=clamp((ce-.16)*8);type('Confirmed',-HR*.5,2+(1-tp)*24,30,dark,320,800);c.globalAlpha=1}
     c.restore();rim(TW,TH,R,confirmed?'#ffffff60':'#ffffff1f')
     c.save();c.translate(hx,0);c.scale(1-sqz,1+sqz*.7);knob(HR)
     c.lineCap='round';c.lineJoin='round';c.strokeStyle=k;c.lineWidth=5
     if(confirmed){c.setLineDash([70,70]);c.lineDashOffset=70*(1-clamp((ce-.12)*6));c.beginPath();c.moveTo(-15,1);c.lineTo(-4,13);c.lineTo(17,-12);c.stroke();c.setLineDash([])}
     else for(let i=0;i<2;i++){const ox=-7+i*12+3*S(t*6);c.globalAlpha=.55+.45*i;c.beginPath();c.moveTo(ox-5,-10);c.lineTo(ox+5,0);c.lineTo(ox-5,10);c.stroke();c.globalAlpha=1}
     c.restore()
     c.restore()
     if(confirmed&&!reduced())confetti(hx,-TH/2,manual?recoil:ce,22,7)
     hotspot(0,0,0,TW,TH)
    }else if(id===215){
     // Heart Burst: the heart pops with a ring and a spray of sparks while the count rolls up.
     const [on,el]=tg(4.6),BW=262,BH=104,R=52,hx=-74
     const pop=on?.55+.45*spr(el,14,5.2):1-.14*exp(-el*9)*S(el*20+1.2)
     c.save();c.scale(1-.05*(on&&el<.1?ease(el/.1):0),1-.05*(on&&el<.1?ease(el/.1):0))
     if(on)halo(hx,0,200,alpha(k,.24*clamp(1-el/1.6)))
     shell(BW,BH,R)
     c.save();c.translate(hx,0);c.scale(pop,pop);heart(0,-3,1.6)
     if(on){c.fillStyle=gradient(-26,-26,26,26,[hi,k,lo]);c.fill();c.lineWidth=0}else{c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#ffffffb8';c.stroke()}
     if(on){c.save();heart(0,-3,1.6);c.clip();c.fillStyle=gradient(0,-30,0,0,['#ffffff55','#ffffff00']);c.fillRect(-30,-30,60,30);c.restore()}
     c.restore()
     if(on){
      const q=clamp(el/.7);if(q<1)arc(hx,0,26+ease(q)*52,0,T,alpha(k,(1-q)*.9),5*(1-q)+.5)
      const q2=clamp((el-.04)/.8);if(q2<1)for(let i=0;i<11;i++){const a=i*T/11+.3,dd=34+ease(q2)*(40+26*rnd(i)),sz=(i%2?5.5:3.5)*(1-q2)+.4;disc(hx+C(a)*dd,S(a)*dd,sz,alpha(i%3?k:i%2?pale:hi,1-q2))}
     }
     const base='2,481',up='2,482'
     roll(base,up,on?clamp(el*3.4):1-clamp(el*3.4),42,-6,40,pale,150,800)
     type('likes',42,26,15,'#9b98ad',100,600)
     c.restore()
     hotspot(0,0,0,BW,BH)
    }else if(id===216){
     // Magnetic Button: the button leans toward the pointer, its label travels further, and a light follows the cursor.
     const lx=X/1.3,ly=Y/1.3,BW=330,BH=104,R=52,dd=hypot(lx,ly*1.6),pull=clamp(1-dd/330)**1.5*.34,prox=clamp(1-dd/260)
     const bx=reduced()?0:lx*pull,by=reduced()?0:ly*pull*1.1,press=down?1:0,sq=1-.05*press+.025*prox
     const pe=manual?settled:99,pp=pe<.6?kick(pe,18,6):0
     for(let j=3;j>=1;j--){const e2=BW/2+22*j+prox*18*j;c.globalAlpha=.16-j*.03+.05*prox;c.lineWidth=2;c.strokeStyle=k;c.beginPath();c.roundRect(bx*(.5+.1*j)-e2,by*(.5+.1*j)-(BH/2+22*j+prox*8*j),e2*2,BH+44*j+prox*16*j,R+22*j);c.stroke()}
     c.globalAlpha=1
     halo(bx,by,210,alpha(k,.06+.2*prox))
     c.save();c.translate(bx,by);c.rotate(clamp(lx*.0003*pull*400,-.05,.05));c.scale(sq*(1+.03*pp),sq*(1-.04*pp))
     shell(BW,BH,R,'#1b1a25')
     c.save();c.beginPath();c.roundRect(-BW/2,-BH/2,BW,BH,R);c.clip()
     box(-BW/2,-BH/2,BW,BH,R,gradient(-BW/2,-BH/2,BW/2,BH/2,[hi,k,lo]))
     const spx=clamp(lx-bx,-BW/2,BW/2),spy=clamp(ly-by,-BH/2,BH/2);halo(spx,spy,150,alpha('#ffffff',.38*prox+.06))
     c.fillStyle=gradient(0,-BH/2,0,BH/2,['#ffffff30','#ffffff00','#00000030']);c.fillRect(-BW/2,-BH/2,BW,BH)
     c.restore();rim(BW,BH,R,'#ffffff55')
     const tx2=(lx-bx)*.06,ty2=(ly-by)*.08;type(text==='Lissome'?'Get started':text,tx2-16,2+ty2,34,dark,250,800)
     c.lineWidth=4.5;c.lineCap='round';c.lineJoin='round';c.strokeStyle=dark;const ax=BW/2-46+tx2*1.6+4*prox;path([[ax-8,-9+ty2],[ax,0+ty2],[ax-8,9+ty2]],dark,4.5);path([[ax-20,ty2],[ax,ty2]],dark,4.5)
     c.restore()
     if(active||!manual){c.globalAlpha=.9;c.lineWidth=2;c.strokeStyle=pale;c.beginPath();c.arc(lx,ly,lerp(16,9,down?1:0),0,T);c.stroke();disc(lx,ly,3.2,pale);c.globalAlpha=1}
     hotspot(0,bx,by,BW,BH)
    }else if(id===217){
     // Bell Ring: the bell swings on a damped pendulum, the clapper lags behind and the badge pops.
     const [on,el]=tg(5),RR=76,piv=-36
     const ang=reduced()?0:on?.6*exp(-3.1*el)*S(15*el):.16*exp(-6*el)*S(12*el),clap=clamp(-ang*34-.5*ang*34*C(20*el),-12,12)
     const bs=on?clamp(spr(el-.1,16,6.5),0,1.3):max(0,1-ease(clamp(el*6)))
     shell(RR*2,RR*2,RR)
     if(on)halo(0,0,200,alpha(k,.18*clamp(1-el/1.8)))
     for(let j=0;j<2;j++){const q=clamp((el-.04-j*.17)/.6);if(on&&q>0&&q<1)for(const sd of [-1,1]){c.beginPath();c.arc(0,-6,60+ease(q)*44+j*10,sd>0?-.62:PI-.62,sd>0?.62:PI+.62);c.strokeStyle=alpha(j?hi:k,(1-q)*.85);c.lineWidth=4*(1-q)+.8;c.lineCap='round';c.stroke()}}
     c.save();c.translate(0,piv);c.rotate(ang);c.translate(0,-piv)
     c.beginPath();c.moveTo(-36,26);c.bezierCurveTo(-25,18,-25,-4,-23,-15);c.bezierCurveTo(-20,-36,20,-36,23,-15);c.bezierCurveTo(25,-4,25,18,36,26);c.closePath()
     c.fillStyle=gradient(-30,-30,30,30,['#ffffff','#e7e5f1','#bfbbd2']);c.fill();c.lineJoin='round';c.lineWidth=2;c.strokeStyle='#ffffff55';c.stroke()
     disc(0,-38,5.5,'#e7e5f1');disc(clap,31,8.5,'#d9d6e8')
     c.restore()
     if(bs>.01){c.save();c.translate(31,-37);c.scale(bs,bs);disc(0,0,19,dark);disc(0,0,15.5,gradient(0,-15,0,15,['#ff7a96','#f0345f']));type('1',0,1,20,'#fff',24,800);c.restore()}
     type(on?'1 new message':'All caught up',0,RR+44,26,pale,380,700);type('Notifications',0,RR+76,16,'#9b98ad',260,600)
     hotspot(0,0,0,RR*2,RR*2)
    }else if(id===218){
     // Hold to Confirm: press and hold. A liquid fill rises, the button shakes harder as it nears, and it pops on completion.
     const D=holdDuration(),RR=78
     let p=0,de=-1
     if(manual&&pressAt>=0){
      if(relAt<0){p=clamp((interactionTime-pressAt)/D);if(p>=1)de=interactionTime-pressAt-D}
      else if(relP>=1){p=1;de=interactionTime-pressAt-D}
      else p=relP*exp(-7*(interactionTime-relAt))*(1+.2*S(30*(interactionTime-relAt)))
      if(reduced()){p=de>=0?1:0;if(de>=0)de=max(.8,de)}
      if(de>2.8){p=0;de=-1}
     }else if(!manual){const P=5.4,el=fract(t/P)*P;p=ease(clamp((el-.5)/D));if(el>=.5+D){p=1;de=el-.5-D;if(de>2.8){p=0;de=-1}}}
     const sc=1-.1*ease(p)*(de<0?1:0)+(de>=0?.08*kick(de,16,5.5):0),jit=de<0?p*p*3.4:0
     c.save();c.translate(jit*S(t*83),jit*C(t*71));c.scale(sc,sc)
     halo(0,0,215,alpha(k,.06+.22*p*p+(de>=0?.2*clamp(1-de/1.6):0)))
     shell(RR*2,RR*2,RR)
     c.save();c.beginPath();c.arc(0,0,RR,0,T);c.clip()
     const lvl=RR-2*RR*ease(p),amp=(1-p)*5*(p>.01?1:0)
     if(p>.001){c.beginPath();c.moveTo(-RR-2,RR+2);for(let xx=-RR-2;xx<=RR+2;xx+=5)c.lineTo(xx,lvl+amp*S(xx*.07+t*7));c.lineTo(RR+2,RR+2);c.closePath();c.fillStyle=gradient(0,-RR,0,RR,[hi,k,lo]);c.fill()}
     c.fillStyle=gradient(0,-RR,0,0,['#ffffff22','#ffffff00']);c.fillRect(-RR,-RR,RR*2,RR)
     c.restore();rim(RR*2,RR*2,RR)
     arc(0,0,RR+13,0,T,'#ffffff18',6);if(p>.003)arc(0,0,RR+13,-PI/2,-PI/2+p*T,k,6)
     if(p>.003&&p<1){const a2=-PI/2+p*T;disc(C(a2)*(RR+13),S(a2)*(RR+13),5,hi)}
     const ic=(col)=>{c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=5;if(de>=0){c.setLineDash([70,70]);c.lineDashOffset=70*(1-clamp(de*4));c.beginPath();c.moveTo(-20,2);c.lineTo(-6,16);c.lineTo(22,-14);c.stroke();c.setLineDash([]);return}
      const lid=-ease(p)*.5;c.beginPath();c.moveTo(-20,-18);c.lineTo(20,-18);c.stroke()
      c.save();c.translate(-20,-18);c.rotate(lid);c.translate(20,18);c.beginPath();c.moveTo(-8,-20);c.lineTo(8,-20);c.lineTo(10,-18);c.stroke();c.restore()
      c.beginPath();c.moveTo(-16,-9);c.lineTo(-13,22);c.lineTo(13,22);c.lineTo(16,-9);c.stroke();c.beginPath();c.moveTo(-5,-1);c.lineTo(-5,13);c.moveTo(5,-1);c.lineTo(5,13);c.stroke()}
     ic(pale)
     if(p>.001){c.save();c.beginPath();c.rect(-RR,lvl,RR*2,RR*2);c.clip();c.beginPath();c.arc(0,0,RR,0,T);c.clip();ic(dark);c.restore()}
     if(de>=0&&de<.8){const q=de/.8;arc(0,0,RR+14+ease(q)*50,0,T,alpha(k,1-q),5*(1-q)+.5);arc(0,0,RR+14+ease(clamp(q-.12)*1.14)*80,0,T,alpha(hi,(1-q)*.6),3)}
     c.restore()
     if(de>=0)confetti(0,-RR*.4,de,18,3)
     type(de>=0?'Deleted':p>.02?'Keep holding…':text==='Lissome'?'Hold to delete':text,0,RR+52,26,pale,380,700)
     hotspot(0,0,0,RR*2,RR*2)
    }else if(id===219){
     // Segmented Control: the thumb stretches toward its target, the leading edge arriving first, and the figures below roll and regrow.
     const segs=words.length>1?words.slice(0,4):['Day','Week','Month'],N=segs.length,SW=134,PW=SW*N+12,PH=84,PY=-136,vals=['128','842','3,610','12.4k']
     const auto=floor(fract(t/(1.8*N))*N),cur=manual?max(0,min(N-1,chosen)):auto,prv=manual?min(N-1,max(0,floor(light))):(auto+N-1)%N,el=manual?settled:fract(t/1.8)*1.8
     const L=i=>-PW/2+6+i*SW,dir=cur>=prv?1:-1,lead=spr(el,12,5.4),lag=spr(el-.045,10,7.2)
     const left=lerp(L(prv),L(cur),dir>0?lag:lead),right=lerp(L(prv)+SW,L(cur)+SW,dir>0?lead:lag)
     c.save();c.translate(0,PY);shell(PW,PH,PH/2,'#1b1a25')
     c.save();c.beginPath();c.roundRect(-PW/2,-PH/2,PW,PH,PH/2);c.clip()
     box(left,-PH/2+6,max(1,right-left),PH-12,(PH-12)/2,gradient(0,-PH/2,0,PH/2,['#ffffff','#e6e4f0']))
     segs.forEach((s,i)=>type(s,L(i)+SW/2,2,26,'#9b98ad',SW-20,700))
     c.save();c.beginPath();c.rect(left,-PH/2,right-left,PH);c.clip();segs.forEach((s,i)=>type(s,L(i)+SW/2,2,26,dark,SW-20,800));c.restore()
     c.restore();rim(PW,PH,PH/2);c.restore()
     segs.forEach((s,i)=>hotspot(i,L(i)+SW/2,PY,SW,PH))
     const q=el/.5
     roll(vals[prv],vals[cur],q,0,-34,64,pale,360,800);type('visitors',0,26,20,'#9b98ad',200,600)
     const bars=7
     for(let i=0;i<bars;i++){const hv=n=>.28+.72*rnd(n*13+i*3+1),a1=hv(prv),a2=hv(cur),sp=spr(el-i*.035,12,6),hh=lerp(a1,a2,clamp(sp,0,1.25))*92,bx2=(i-(bars-1)/2)*36
      box(bx2-11,176-hh,22,hh,8,gradient(0,176-hh,0,176,[hi,k]))}
     path([[-132,180],[132,180]],'#ffffff1f',2)
    }else if(id===220){
     // Add to Cart: the item drops into the cart, the button folds into a stepper and the count ticks up.
     const [on,el]=tg(6.4),BH=96,R=48,mm=on?clamp(spr(el-.1,11,6.4),0,1.06):clamp(1-spr(el,11,6.4),0,1.06),Wd=lerp(310,252,min(mm,1)),sw=ease(clamp(mm)),bump=on?kick(el-.45,18,6):0
     const cart=(cx,cy,col,s=1)=>{c.save();c.translate(cx,cy);c.scale(s,s);c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.moveTo(-17,-14);c.lineTo(-11,-14);c.lineTo(-6,9);c.lineTo(13,9);c.lineTo(17,-6);c.lineTo(-9,-6);c.stroke();disc(-3,16,3.5,col);disc(11,16,3.5,col);c.restore()}
     c.save();c.scale(1-.04*(on&&el<.1?ease(el/.1):0),1-.04*(on&&el<.1?ease(el/.1):0))
     halo(0,0,215,alpha(k,.06+(on?.16*clamp(1-el/1.4):0)))
     shell(Wd,BH,R,'#1b1a25')
     c.save();c.beginPath();c.roundRect(-Wd/2,-BH/2,Wd,BH,R);c.clip()
     c.globalAlpha=1-sw;box(-Wd/2,-BH/2,Wd,BH,R,gradient(-Wd/2,0,Wd/2,0,[mixc(k,'#ffffff',.08),hi]));c.fillStyle=gradient(0,-BH/2,0,0,['#ffffff30','#ffffff00']);c.fillRect(-Wd/2,-BH/2,Wd,BH/2);c.globalAlpha=1
     c.restore();rim(Wd,BH,R)
     c.globalAlpha=clamp(1-sw*2.2);cart(-84,0,dark,1.02);type(text,24,2,28,dark,170,800);c.globalAlpha=1
     if(sw>.3){c.globalAlpha=clamp((sw-.3)/.7)
      for(const s of [-1,1]){const bx3=s*80;disc(bx3,0,30+(s>0?3*bump:0),gradient(0,-30,0,30,[hi,k]));c.strokeStyle=dark;c.lineWidth=5;c.lineCap='round';path([[bx3-9,0],[bx3+9,0]],dark,5);if(s>0)path([[bx3,-9],[bx3,9]],dark,5)}
      type(String(manual?cartQuantity:Math.min(2,1+Math.floor(el/.8))),22,2,42,pale,60,800);cart(-24,0,k,.78);c.globalAlpha=1}
     if(on&&el<.62){const q=clamp(el/.6),ex=lerp(26,-76,ease(q)),ey=-150+q*q*140-Math.sin(q*PI)*60,sc2=1-.7*q;c.save();c.translate(ex,ey);c.rotate(q*4);c.scale(sc2,sc2);box(-17,-17,34,34,9,gradient(-17,-17,17,17,[hi,k]));c.restore()}
     c.restore()
     if(on){hotspot(0,-80,0,66,BH);hotspot(1,80,0,66,BH)}
     else hotspot(0,0,0,Wd,BH)
    }else if(id===221){
     // Copy Check: press the copy key, the icon folds into a tick, the link is selected and a toast pops up.
     const [on,el]=tg(4.4),copied=on&&(!manual||copyResult===true),FW=430,FH=88,R=26,kx3=FW/2-54,press=on&&el<.1?ease(el/.1):on?1-spr(el-.1,13,6):0
     halo(0,0,215,alpha(k,.05+(on?.16*clamp(1-el/1.6):0)))
     shell(FW,FH,R)
     c.save();c.beginPath();c.roundRect(-FW/2,-FH/2,FW,FH,R);c.clip()
     if(copied){const sw2=ease(clamp(el/.28));box(-FW/2+22,-17,(FW-130)*sw2,34,9,alpha(k,.28))}
     c.restore();rim(FW,FH,R)
     c.font=font(26,600);const link=words[1]||'lissome.so';type(link,-FW/2+24+c.measureText(link).width*.5,2,26,on?pale:'#c9c5d8',FW-140,600);
     c.save();c.translate(kx3,0);c.scale(1-.1*press,1-.1*press)
     const fillq=copied?ease(clamp(el/.2)):1-ease(clamp(el/.25))
     box(-30,-30,60,60,19,mixc('#2e2d3b',k,clamp(fillq)))
     if(fillq<.6){c.globalAlpha=1-fillq*1.6;c.lineWidth=3.6;c.lineJoin='round';c.strokeStyle=pale;c.beginPath();c.roundRect(-4,-14,18,22,5);c.stroke();c.beginPath();c.roundRect(-14,-8,18,22,5);c.stroke();c.globalAlpha=1}
     if(fillq>.2){const dq=copied?ease(clamp((el-.08)/.34)):1-ease(clamp(el/.2));c.lineWidth=5.5;c.lineCap='round';c.lineJoin='round';c.strokeStyle=dark;c.setLineDash([46,46]);c.lineDashOffset=46*(1-dq);c.beginPath();c.moveTo(-12,1);c.lineTo(-3,11);c.lineTo(13,-10);c.stroke();c.setLineDash([])}
     c.restore()
     if(copied&&el<.8){const q=el/.8;c.globalAlpha=(1-q)*.8;arc(kx3,0,30+ease(q)*34,0,T,k,3);c.globalAlpha=1}
     const tp=copied?spr(el-.12,13,6.2)*(1-ease(clamp((el-1.9)/.35))):0
     if(tp>.01){c.save();c.translate(0,-FH/2-40+(1-clamp(tp,0,1.1))*26);c.scale(clamp(tp,0,1.1),clamp(tp,0,1.1));box(-74,-22,148,44,22,'#f5f3fb');type('Copied',8,1,22,dark,100,800);c.lineWidth=4;c.strokeStyle=k;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-50,1);c.lineTo(-42,9);c.lineTo(-30,-6);c.stroke();c.restore()}
     type(copied?'Link copied to clipboard':copyResult===false?'Clipboard unavailable':'Share link',0,FH/2+46,22,copied?hi:'#9b98ad',380,600)
     hotspot(0,0,0,FW,FH)
    }else if(id===222){
     // Dynamic Island: a pill that springs open into a live player. Height lags width so it reads as one liquid shape.
     const [on,el]=tg(6.4),u1=on?clamp(spr(el,10,6.2),0,1.12):1-clamp(spr(el,10,6.2),0,1.2),u2=on?clamp(spr(el-.035,9,6.6),0,1.1):1-clamp(spr(el-.02,9,6.6),0,1.15)
     const W2=lerp(176,388,u1),H2=lerp(52,158,u2),cy=-150+H2/2,Rr=min(H2/2,lerp(26,38,u2)),ex=clamp(u2,0,1)
     c.save()
     if(ex>.1)halo(0,cy,215,alpha(k,.14*ex))
     for(const [g,al] of [[26,.14],[14,.2],[5,.3]]){c.globalAlpha=al;box(-W2/2-g/2,cy-H2/2+16-g/2,W2+g,H2+g,Rr+g/2,'#000')}c.globalAlpha=1
     box(-W2/2,cy-H2/2,W2,H2,Rr,'#060609');c.lineWidth=1.6;c.strokeStyle='#ffffff26';c.beginPath();c.roundRect(-W2/2+.8,cy-H2/2+.8,W2-1.6,H2-1.6,Rr);c.stroke()
     c.save();c.beginPath();c.roundRect(-W2/2,cy-H2/2,W2,H2,Rr);c.clip()
     const ca=clamp(1-ex*2.6)
     if(ca>.01){c.globalAlpha=ca;disc(-W2/2+30,cy,13,gradient(-13,cy-13,13,cy+13,[hi,k,lo]));for(let i=0;i<4;i++){const bh=6+16*(.5+.5*S(t*7+i*1.7));box(W2/2-52+i*9,cy-bh/2,5,bh,2.5,k)}c.globalAlpha=1}
     if(ex>.45){const ca2=clamp((ex-.45)/.55),ox2=-W2/2+26,oy2=cy-H2/2+24;c.globalAlpha=ca2
      box(ox2,oy2,86,86,20,gradient(ox2,oy2,ox2+86,oy2+86,[hi,k,lo]));arc(ox2+43,oy2+43,22,0,T,'#ffffff55',3);arc(ox2+43,oy2+43,9,0,T,'#ffffffaa',3)
      c.textAlign='left';c.font=font(25,800);c.fillStyle=pale;c.fillText('Midnight Drive',ox2+106,oy2+22,170);c.font=font(18,600);c.fillStyle='#9b98ad';c.fillText('Aurora Lane',ox2+106,oy2+50,170)
      for(let i=0;i<5;i++){const bh=8+22*(.5+.5*S(t*6+i*1.3)),bx4=ox2+106+i*13;box(bx4,oy2+70-bh/2+4,7,bh,3.5,k)}
      const py2=oy2+112;box(ox2,py2,W2-52,6,3,'#ffffff22');box(ox2,py2,(W2-52)*(.22+.5*fract(t*.05)),6,3,k)
      c.globalAlpha=1}
     c.restore();c.restore()
     type(on?'Now playing':text==='Lissome'?'Tap the island':text,0,150,22,on?hi:'#9b98ad',260,600)
     hotspot(0,0,cy,W2,H2)
    }else if(id===223){
     // Star Rating: stars fill in a quick wave with a spring pop, a spark on the last one and a word that rolls to match.
     const seq=[4,5,3,5],aIdx=floor(fract(t/8.8)*4),cur=manual?chosen+1:seq[aIdx],prv=manual?floor(light):seq[(aIdx+3)%4],el=manual?settled:fract(t/2.2)*2.2
     const words2=['Tap a star','Poor','Fair','Good','Great','Loved it'],SP=92
     for(let i=0;i<5;i++){
      const x1=(i-2)*SP,gain=i>=prv&&i<cur,loss=i>=cur&&i<prv,dl=gain?(i-prv)*.07:loss?(prv-1-i)*.035:0
      let fl=i<cur?1:0,sc3=1
      if(gain){const s=el-dl;fl=ease(clamp(s/.12));sc3=s<0?1:.55+.45*spr(s,15,5.2)+.28*max(0,S(clamp(s/.3)*PI))}
      if(loss){const s=el-dl;fl=1-ease(clamp(s/.16));sc3=1-.12*S(clamp(s/.2)*PI)}
      if(!gain&&!loss&&i<cur)sc3=1
      const last=gain&&i===cur-1
      if(fl>.02)halo(x1,0,90,alpha('#ffd166',.2*fl))
      c.save();c.translate(x1,0);c.scale(sc3,sc3);star(0,2,40,18)
      c.fillStyle='#262532';c.fill();c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#262532';c.stroke()
      if(fl>.02){c.globalAlpha=clamp(fl);star(0,2,40,18);c.fillStyle=gradient(0,-40,0,40,['#ffe9a3','#ffd166','#f5a73b']);c.fill();c.lineWidth=7;c.strokeStyle='#ffd166';c.stroke();c.globalAlpha=1;c.save();star(0,2,40,18);c.clip();c.fillStyle=gradient(0,-40,0,0,['#ffffff66','#ffffff00']);c.fillRect(-44,-44,88,44);c.restore()}
      c.restore()
      if(last){const q=clamp((el-dl-.05)/.7);if(q>0&&q<1)for(let j=0;j<8;j++){const a=j*T/8+.4,d1=44+ease(q)*40;path([[x1+C(a)*d1,S(a)*d1],[x1+C(a)*(d1+12*(1-q)),S(a)*(d1+12*(1-q))]],alpha(j%2?'#ffd166':hi,1-q),3.5)}}
      hotspot(i,x1,0,SP-8,96)
     }
     roll(words2[prv],words2[cur],el*3,0,100,40,pale,320,800)
     type(cur?cur+'.0 out of 5':'No rating yet',0,146,20,'#9b98ad',260,600)
    }
   }else if(id<=87){
    const trail=historyPoints.length&&active?historyPoints:Array.from({length:42},(_,i)=>[300*S(t-i*.045),150*C(t*1.6-i*.081)])
    if(id===84){type(text,0,0,156,'#ffffff1f',790);c.save();disc(X,Y,83+f*147,k);c.clip();type(text,0,0,156,dark,790);c.restore()}
    if(id===83)for(let i=0;i<13;i++){let a=i*2.4,r=74+131*S(i+t*.77);glow(X*f+r*C(a),Y*f+r*S(a),85,k)}
    if(id===87)for(let j=0;j<22;j++){let a=j*T/22+t;disc(X+(60+f*120)*C(a),Y+(60+f*120)*S(a),9+5*C(3*a+t),k)}
    if(id===85)for(let i=1;i<trail.length;i++){let a=trail[i-1],b=trail[i];path([a,b],k,(1-i/trail.length)*70*(.8+f*.5*S(i*.5+t)))}
    if(id===82||id===86)trail.forEach(([x,y],i)=>{let s=(1-i/trail.length)*(22+f*24);c.globalAlpha=1-i/trail.length;if(id===82)disc(x,y,s,i?k:pale);else box(Math.round(x/34)*34-s/2,Math.round(y/34)*34-s/2,s+6,s+6,4,k)})
   }else if(id<=93){
    function device(dx,dy,a,b,angle,zoom){
     c.save();c.translate(dx,dy);c.rotate(angle);c.scale(zoom,zoom)
     const yaw=.66*S(t*.7)+X*.001,tilt=.2*C(t*.8)+Y*.0007
     c.transform(C(yaw),S(yaw)*S(tilt),0,C(tilt),0,0)
     for(const i of [14,11,8,5,2,0])box(-a/2+i*Math.tan(yaw),-b/2-i*Math.tan(tilt)/C(yaw),a,b,min(a,b)*.095,i?chrome:'#101014')
     c.save();box(10-a/2,10-b/2,a-20,b-20,min(a,b)*.065);c.clip()
     if(!photo(0,10-a/2,10-b/2,a-20,b-20)){scene(1,0,0,a-20,b-20);type(text,0,b*.24,min(55,a*.17),pale,a*.84)}
     c.restore();if(a<b)box(-31,-b/2+15,62,13,8,dark)
     if(id===89||id===92){if(id===92)box(-40,b/2,80,66,5,chrome);box(-a*.57,b/2+(id===92?59:0),a*1.14,18,8,chrome)}
     c.restore()
    }
    if(id===88)device(0,0,249,489,f*.4*S(t),1)
    if(id===89)device(0,0,636,387,0,.83+.16*u*f)
    if(id===90)for(const i of [-1,1])device(i*(116+83*f),i*29*S(t),228,449,i*.12,1)
    if(id===91)device(0,40*S(t),547,406,f*.29,1)
    if(id===92)device(0,-29+27*f*S(t),685,391,0,1)
    if(id===93)for(let i=2;i>=0;i--)device((i-1)*(133+75*f),i*17-18,i?218:250,457,(i-1)*.18+.09*S(t),1-i*.07)
   }else if(id<=99){
    // Logo reveals: a designed default mark (gradient tile, monogram, wordmark) cached in buf,
    // with a dark silhouette in aux for extrusion depth, the coin back face and the shine mask.
    const progress=ease(clamp(.58+.64*S(t*1.32-.35))),back=q=>1+2.7*(q-1)**3+1.7*(q-1)**2
    const hasImg=!!img[0]?.naturalWidth,word=!hasImg&&text.length>2,BW=word?800:400,BH=400,key=[text,o.font,k,word,hasImg?img[0].src.length:0].join('|')
    const mixHex=(a,b,q)=>'#'+[1,3,5].map(n=>Math.round(parseInt(a.slice(n,n+2),16)*(1-q)+parseInt(b.slice(n,n+2),16)*q).toString(16).padStart(2,'0')).join('')
    if(logoKey!==key){
     logoKey=key;buf.width=BW;buf.height=BH;g.clearRect(0,0,BW,BH)
     if(hasImg){const a=img[0],q=min(BW*.9/a.width,BH*.9/a.height);g.drawImage(a,(BW-a.width*q)/2,(BH-a.height*q)/2,a.width*q,a.height*q)}
     else{
      const S0=word?170:290,x0=word?30:(BW-S0)/2,y0=(BH-S0)/2
      const face=g.createLinearGradient(x0,y0,x0+S0,y0+S0);face.addColorStop(0,mixHex(k,'#ffffff',.18));face.addColorStop(.55,k);face.addColorStop(1,mixHex(k,'#120f1f',.55))
      g.beginPath();g.roundRect(x0,y0,S0,S0,S0*.27);g.fillStyle=face;g.fill()
      const gloss=g.createLinearGradient(0,y0,0,y0+S0*.55);gloss.addColorStop(0,'#ffffff59');gloss.addColorStop(1,'#ffffff00');g.fillStyle=gloss;g.fill()
      g.lineWidth=2.5;g.strokeStyle='#ffffff4d';g.stroke()
      g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.font=font(S0*(text.length>1&&!word?.42:.56),800)
      g.fillText(word?text[0].toUpperCase():text.toUpperCase(),x0+S0/2,y0+S0/2+S0*.035,S0*.78)
      if(word){g.textAlign='left';g.font=font(140,800);g.fillStyle='#fcfaff';g.fillText(text,x0+S0+42,BH/2+6,BW-x0-S0-62)}
     }
     aux.width=BW;aux.height=BH;const a2=aux.getContext('2d');a2.clearRect(0,0,BW,BH);a2.drawImage(buf,0,0);a2.globalCompositeOperation='source-in';a2.fillStyle=mixHex(k,'#0b0a12',.72);a2.fillRect(0,0,BW,BH);a2.globalCompositeOperation='source-over'
    }
    const L=-BW/2,Tp=-BH/2
    if(id===94){
     const n=(word?10:5)+floor(f*(word?14:7)),rows=max(3,Math.round(n*BH/BW)),sw=BW/n,sh=BH/rows
     for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const v=rnd(i*99+j+7),local=clamp(progress*1.5-v*.5),p=1-back(local)
      if(local<=0)continue
      c.save();c.globalAlpha=clamp(local*2.2)
      c.translate(L+(i+.5)*sw+p*((i-n/2)*sw*1.4+(rnd(i+j*13)-.5)*320),Tp+(j+.5)*sh+p*((j-rows/2)*sh*1.4+(rnd(j+i*17)-.5)*260));c.rotate((v-.5)*2.6*p)
      c.drawImage(buf,i*sw,j*sh,sw,sh,-sw/2,-sh/2,sw+.6,sh+.6);c.restore()
     }
    }else if(id===95){
     c.rotate(.06*S(t*.8));const depth=floor((10+f*34)*(.25+.75*progress)),ang=.75+.35*S(t*.6)
     for(let j=depth;j>=1;j--){c.globalAlpha=.55+.45*(1-j/depth);c.drawImage(aux,L+j*1.4*C(ang),Tp+j*1.4*S(ang))}
     c.globalAlpha=1;c.drawImage(buf,L,Tp)
    }else if(id===96){
     // Dissolve into drifting dust along a wind front. Particles are sampled once per logo;
     // each frame is one clipped image draw plus small rectangles, with no per-tile image copies.
     if(dustKey!==logoKey){
      dustKey=logoKey
      if(!tex)tex=create();tex.width=BW;tex.height=BH;tex.getContext('2d').drawImage(buf,0,0)
      const data=g.getImageData(0,0,BW,BH).data,step=word?10:8,pts=[]
      for(let yy=step/2;yy<BH;yy+=step)for(let xx=step/2;xx<BW;xx+=step){const i=(floor(yy)*BW+floor(xx))*4;if(data[i+3]>150)pts.push([xx,yy,data[i]>>3<<3,data[i+1]>>3<<3,data[i+2]>>3<<3])}
      const keep=min(pts.length,word?820:520),stride=pts.length/max(1,keep),norm=BW*.86+BH*.36
      dust=[];for(let i=0;i<keep;i++){const q=pts[floor(i*stride)],jx=q[0]+(rnd(i*3.7)-.5)*step,jy=q[1]+(rnd(i*5.3)-.5)*step;dust.push({x:jx,y:jy,ink:'rgb('+q[2]+','+q[3]+','+q[4]+')',v:(jx*.86+jy*.36)/norm,r:rnd(i*7.31+3),s:step*(.35+.55*rnd(i*1.9))})}
      dust.sort((a,b)=>a.ink<b.ink?-1:1)
     }
     const front=-.18+1.36*progress,band=.42+.2*f,norm=BW*.86+BH*.36,edge=(front-.015)*norm
     if(edge>-norm*.1){
      c.save();c.beginPath();const y1=-60,y2=BH+60
      c.moveTo(L-60,Tp+y1);c.lineTo(L+(edge-.36*y1)/.86,Tp+y1);c.lineTo(L+(edge-.36*y2)/.86,Tp+y2);c.lineTo(L-60,Tp+y2);c.closePath();c.clip()
      c.drawImage(tex,L,Tp);c.restore()
      const e2=edge+.05*norm;c.save();c.globalAlpha=.42;c.beginPath();const y1b=-60,y2b=BH+60
      c.moveTo(L+(edge-.36*y1b)/.86,Tp+y1b);c.lineTo(L+(e2-.36*y1b)/.86,Tp+y1b);c.lineTo(L+(e2-.36*y2b)/.86,Tp+y2b);c.lineTo(L+(edge-.36*y2b)/.86,Tp+y2b);c.closePath();c.clip();c.drawImage(tex,L,Tp);c.restore()
     }
     let ink=''
     for(const p of dust){
      const d=p.v-front;if(d<-.02||d>band)continue
      const drift=max(0,d)/band,a=1-drift
      const px=L+p.x+drift*(250+330*f)*(.55+p.r)+16*S(t*2.1+p.r*9)*drift,py=Tp+p.y-drift*(110+200*f)*(p.r-.35)+12*C(t*1.7+p.r*5)*drift
      if(p.ink!==ink){ink=p.ink;c.fillStyle=ink}
      c.globalAlpha=a*a;const sz=p.s*(1-drift*.55)+.6;c.fillRect(px-sz/2,py-sz/2,sz,sz)
     }
     c.globalAlpha=1;c.globalCompositeOperation='lighter';c.fillStyle=mid
     for(const p of dust){const d=p.v-front;if(d<-.015||d>.05)continue;c.globalAlpha=.7*(1-abs(d-.017)/.035);c.fillRect(L+p.x-2,Tp+p.y-2,4,4)}
     c.globalAlpha=1;c.globalCompositeOperation='source-over'
    }else if(id===97){
     const edge=L-30+(BW+60)*progress
     c.save();c.beginPath();c.rect(L-20,Tp-20,edge-L+20,BH+40);c.clip();c.drawImage(buf,L,Tp);c.restore()
     glow(edge,0,30+f*110,mid)
     const sweep=fract(t*.32)*1.8-.4
     if(progress>.98&&sweep>0&&sweep<1){
      const a2=aux.getContext('2d');a2.save();a2.globalCompositeOperation='source-over';a2.clearRect(0,0,BW,BH);a2.drawImage(buf,0,0);a2.globalCompositeOperation='source-atop'
      const sx=sweep*BW*1.4-BW*.2,band=a2.createLinearGradient(sx-90,0,sx+90,BH*.3);band.addColorStop(0,'#fff0');band.addColorStop(.5,'#ffffffb0');band.addColorStop(1,'#fff0');a2.fillStyle=band;a2.fillRect(0,0,BW,BH);a2.restore()
      c.drawImage(aux,L,Tp);logoKey=''
     }
    }else if(id===98){
     const n=3+floor(f*5)
     // Echoes ripple from the tile only, so a wordmark doesn't leave ghost letters.
     const [ex,ey,ew,eh]=word&&!hasImg?[30,115,170,170]:[0,0,BW,BH],cx=L+ex+ew/2
     for(let j=0;j<n;j++){const q=fract(t*.35+j/n),s=1+q*(.45+.6*f);c.save();c.globalAlpha=(1-q)*.5;c.translate(cx,0);c.scale(s,s);c.drawImage(buf,ex,ey,ew,eh,-ew/2,Tp+ey,ew,eh);c.restore()}
     c.globalAlpha=1;c.drawImage(buf,L,Tp)
    }else{
     const cyc=t*(.3+.35*f),e=ease(ease(clamp((fract(cyc)-.5)/.5))),ang=(floor(cyc)+e)*PI,sx=C(ang)
     const shadow=c.createRadialGradient(0,BH/2+26,4,0,BH/2+26,BW*.38);shadow.addColorStop(0,'#00000066');shadow.addColorStop(1,'#0000');c.save();c.scale(max(.15,abs(sx)),.18);c.fillStyle=shadow;c.fillRect(-BW,BH/2*5.5-BW*.4,BW*2,BW*.8);c.restore()
     c.save();c.translate(0,-10*abs(S(ang)));c.scale(max(.02,abs(sx)),1)
     for(let l=5;l>=1;l--)if(abs(sx)<.97)c.drawImage(aux,L+(sx<0?-l:l)*(1-abs(sx))*2.4,Tp)
     c.drawImage(buf,L,Tp);c.globalAlpha=.35*(1-abs(sx));c.drawImage(aux,L,Tp);c.globalAlpha=1
     c.restore()
    }
   }else if(id<=111){
    // Section dividers: two real sections with mock content, joined by an edge with depth, light and motion.
    const mixc=(a,b,q)=>'#'+[1,3,5].map(z=>Math.round(parseInt(a.slice(z,z+2),16)*(1-q)+parseInt(b.slice(z,z+2),16)*q).toString(16).padStart(2,'0')).join('')
    const hi=mixc(k,'#ffffff',.45),lo=mixc(k,'#0b0a12',.45),deep=mixc(k,'#05040a',.72),A=30+f*70,E=0
    const glow=(gx,gy,r,col)=>{const gr=c.createRadialGradient(gx,gy,0,gx,gy,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');disc(gx,gy,r,gr)}
    const shape=(fn,step=4)=>{const pts=[];for(let xx=-w/2-6;xx<=w/2+6;xx+=step)pts.push([xx,fn(xx)]);return pts}
    const fillBelow=(pts,ink)=>{c.beginPath();c.moveTo(-w/2-6,h/2+6);pts.forEach(([a,b])=>c.lineTo(a,b));c.lineTo(w/2+6,h/2+6);c.closePath();c.fillStyle=ink;c.fill()}
    const fillAbove=(pts,ink)=>{c.beginPath();c.moveTo(-w/2-6,-h/2-6);pts.forEach(([a,b])=>c.lineTo(a,b));c.lineTo(w/2+6,-h/2-6);c.closePath();c.fillStyle=ink;c.fill()}
    const drop=(pts,dy,a)=>{c.save();c.translate(0,dy);c.lineJoin='round';for(const [lw,al] of [[34,.12],[20,.18],[9,.25]]){c.lineWidth=lw;c.strokeStyle='rgba(0,0,0,'+(a*al/.25)+')';c.beginPath();pts.forEach(([x2,y2],q)=>q?c.lineTo(x2,y2):c.moveTo(x2,y2));c.stroke()}c.restore()}
    const content=(y0,ink,dim)=>{box(-w*.38,y0,90,22,11,ink+(dim?'33':'55'));box(-w*.38,y0+38,w*.34,26,8,ink+(dim?'44':'88'));box(-w*.38,y0+76,w*.46,10,5,ink+'2a');box(-w*.38,y0+96,w*.4,10,5,ink+'2a');box(w*.12,y0+10,w*.26,90,16,ink+'14')}
    c.fillStyle=gradient(0,-h/2,0,0,['#0b0a13',mixc(k,'#0b0a13',.86)]);c.fillRect(-w/2,-h/2,w,h)
    content(-h/2+46,'#ffffff',0)
    const bottom=gradient(0,-A,0,h/2,[hi,k,lo])
    if(id===106){
     const wave=(L,y0)=>shape(xx=>y0+A*(.55*S(xx*.009+t*(.9-L*.15)+L*1.7)+.3*S(xx*.017-t*(1.2-L*.2)+L)+.15*S(xx*.041+t*1.6+L*2)))
     ;[[0,-A*1.3,mixc(k,'#0b0a13',.62)],[1,-A*.7,mixc(k,'#0b0a13',.4)],[2,-A*.15,mixc(k,'#0b0a13',.2)]].forEach(([L,y0,ink])=>{const p=wave(L,y0);drop(p,-10,0.63);fillBelow(p,gradient(0,y0-A,0,y0+A*2,[mixc(ink,'#ffffff',.18),ink]));path(p,'#ffffff30',1.5)})
     const front=wave(3,A*.45);drop(front,-12,0.69);fillBelow(front,bottom)
     c.lineCap='round';for(let i=0;i<front.length-1;i+=2){const [a,b]=front[i],[a2,b2]=front[i+1],crest=b<A*.2;if(!crest)continue;c.globalAlpha=.55+.45*S(t*3+i*.3);path([[a,b+1],[a2,b2+1]],'#ffffff',2.6)}c.globalAlpha=1
     for(let i=0;i<40;i++){const bx=(rnd(i)-.5)*w,by=A*.6+fract(rnd(i+3)+t*.18*(.4+rnd(i)))*-A*1.1+A*.9;disc(bx+6*S(t*2+i),by,1+2*rnd(i*7),'#ffffff40')}
    }
    if(id===107){
     const vn=xx=>{const i=floor(xx),q=ease(fract(xx));return rnd(i)*(1-q)+rnd(i+1)*q}
     const tear=(y0,seed,jag)=>shape(xx=>{const a=xx/w;return y0+A*(vn(a*14+seed)*1.1+vn(a*46+seed*2)*.38*jag+vn(a*160+seed)*.16*jag-.8)},3)
     const back=tear(-A*.35+3*S(t*.7),4.2,1);drop(back,-6,0.69);fillBelow(back,gradient(0,-A,0,h/2,[mixc(k,'#e9e3d6',.35),mixc(k,'#8e8577',.5)]))
     path(back.map(([a,b])=>[a,b-1.5]),'#fffaf0cc',3.2)
     const front=tear(A*.5,9.1,1.2);drop(front,-10,0.75);fillBelow(front,bottom)
     c.save();c.beginPath();c.moveTo(-w/2-6,h/2+6);front.forEach(([a,b])=>c.lineTo(a,b));c.lineTo(w/2+6,h/2+6);c.closePath();c.clip()
     c.strokeStyle='#ffffff10';c.lineWidth=1;for(let i=0;i<70;i++){const fx=(rnd(i*2.1)-.5)*w,fy=rnd(i*3.3)*h/2;c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(fx+20,fy+6*rnd(i),fx+40+40*rnd(i+1),fy+3);c.stroke()}
     c.restore()
     path(front.map(([a,b])=>[a,b-2.2]),'#fffdf6',4.5);path(front.map(([a,b])=>[a,b-4.8+2*vn(a*.3)]),'#ffffff66',1.4)
     const cx=w*.22,cyIdx=Math.round((cx+w/2+6)/3),cy=front[cyIdx]?front[cyIdx][1]:A*.5,lift=10+8*S(t*1.2)
     c.save();c.translate(cx,cy);c.beginPath();c.moveTo(-46,0);c.quadraticCurveTo(-10,-lift*.5,0,-lift-38);c.quadraticCurveTo(10,-lift*.5,46,0);c.closePath()
     c.shadowColor='#000000a0';c.shadowBlur=16;c.shadowOffsetY=8;c.fillStyle=gradient(0,-lift-38,0,0,['#ffffff',mixc(k,'#d9d2c4',.4),mixc(k,'#8e8577',.35)]);c.fill();c.restore()
    }
    if(id===108){
     const sw=A*.55,surf=shape(xx=>-A*.6+sw*(.5*S(xx*.006+t*.5)+.3*S(xx*.013-t*.7)))
     const drips=[];for(let d=0;d<7;d++){const cx=(rnd(d*3.7)-.5)*w*.92,ph=fract(t*.12*(.7+rnd(d))+rnd(d*1.3));drips.push({cx,ph,len:A*(.35+1.05*ease(min(1,ph*1.6))),wd:16+14*rnd(d*5)})}
     const liquid=xx=>{let y=-A*.6+sw*(.5*S(xx*.006+t*.5)+.3*S(xx*.013-t*.7));for(const d of drips){const q=(xx-d.cx)/d.wd;y+=d.len*exp(-q*q*q*q*.9)}return y}
     fillBelow(shape(xx=>A*.9+6*S(xx*.01+t)),bottom)
     for(const d of drips){if(d.ph>.62){const fall=(d.ph-.62)/.38,dy=-A*.6+d.len+12+fall*fall*(h/2+40);c.save();c.beginPath();c.ellipse(d.cx,dy,9,13,0,0,T);c.fillStyle=deep;c.fill();c.beginPath();c.ellipse(d.cx-3,dy-4,2.5,4,0,0,T);c.fillStyle='#ffffff99';c.fill();c.restore()}
      const land=A*.9,sq=fract(d.ph*1)>.9?1:0;if(d.ph>.86){const r2=(d.ph-.86)/.14;c.globalAlpha=1-r2;c.beginPath();c.ellipse(d.cx,land+4,8+r2*46,3+r2*9,0,0,T);c.strokeStyle='#ffffffaa';c.lineWidth=2;c.stroke();c.globalAlpha=1}}
     const pts=shape(liquid,3);drop(pts,12,0.75);fillAbove(pts,gradient(0,-h/2,0,A*2,['#0b0a13',mixc(k,'#0b0a13',.75),deep]))
     c.save();c.beginPath();c.moveTo(-w/2-6,-h/2-6);pts.forEach(([a,b])=>c.lineTo(a,b));c.lineTo(w/2+6,-h/2-6);c.closePath();c.clip();content(-h/2+46,'#ffffff',0);c.restore()
     path(pts.map(([a,b])=>[a,b-5]),'#ffffff55',3);path(pts.map(([a,b])=>[a,b-9]),mixc(k,'#ffffff',.6)+'33',8)
    }
    if(id===109){
     const breathe=.75+.25*S(t*.9),n=7,pw=w/n
     const peaks=(y0,amp,off)=>shape(xx=>{const q=fract((xx+w/2)/pw+off);return y0-amp*(1-abs(q-.5)*2)},2)
     const facet=(y0,amp,off,c1,c2)=>{for(let i=-1;i<=n;i++){const x0=-w/2+(i-off)*pw,xm=x0+pw/2,x1=x0+pw,top=y0-amp
       path([[x0,y0],[xm,top],[xm,h/2],[x0,h/2]],gradient(x0,top,xm,y0+60,[c1,mixc(c1,'#000000',.15)]),1,true)
       path([[xm,top],[x1,y0],[x1,h/2],[xm,h/2]],gradient(xm,top,x1,y0+60,[c2,mixc(c2,'#000000',.35)]),1,true)
       path([[xm,top],[xm,y0+A*.8]],'#ffffff55',1.4)}}
     {const pk=peaks(-A*.2,A*1.2*breathe,.5);drop(pk,-8,0.69);fillBelow(pk,mixc(k,'#0b0a13',.5))}
     facet(-A*.2,A*1.2*breathe,.5,mixc(k,'#ffffff',.08),mixc(k,'#0b0a13',.55))
     {const pk=peaks(A*.6,A*1.5*breathe,0);drop(pk,-12,0.75);fillBelow(pk,k)}
     facet(A*.6,A*1.5*breathe,0,hi,lo)
     c.fillStyle=gradient(0,A*.6,0,h/2,[k+'00',lo]);c.fillRect(-w/2,A*.6,w,h/2)
    }
    if(id===110){
     const wave=xx=>{let env=.15;for(let d=0;d<3;d++){const cx=(fract(t*.11+d/3)-.5)*w*1.3;env+=exp(-(((xx-cx)/(w*.08))**2))}return A*.3-env*A*(.55+.45*S(xx*.09+t*7)*S(xx*.023-t*2))}
     const pts=shape(wave,3)
     glow(0,A*.2,w*.55,k+'2a');fillBelow(pts,gradient(0,-A,0,h/2,[mixc(k,'#0b0a13',.35),deep]))
     c.save();c.beginPath();c.moveTo(-w/2-6,h/2+6);pts.forEach(([a,b])=>c.lineTo(a,b));c.lineTo(w/2+6,h/2+6);c.closePath();c.clip()
     for(let i=0;i<64;i++){const bx=-w/2+(i+.5)*w/64,lvl=(.3+.7*abs(S(i*.7+t*3)*S(i*.23-t*1.3)))*(h/2-A),y0=wave(bx)+14;c.fillStyle=gradient(0,y0,0,y0+lvl,[k+'aa',k+'00']);c.fillRect(bx-w/64*.32,y0,w/64*.64,lvl)}
     c.restore()
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.16;path(pts,k,22);c.globalAlpha=.3;path(pts,k,11);c.globalAlpha=1;path(pts,hi,4);path(pts,'#ffffff',1.6)
     for(let d=0;d<3;d++){const cx=(fract(t*.11+d/3)-.5)*w*1.3,i=Math.round((cx+w/2+6)/3);if(pts[i]){glow(pts[i][0],pts[i][1],60,'#ffffffaa')}}
     path(pts.map(([a,b])=>[a,b-14]),k+'40',2);path(pts.map(([a,b])=>[a,b-28]),k+'1c',2);c.restore()
    }
    if(id===111){
     const R=38+f*30,roll=(t*18)%(R*2)
     const row=(y0,rr,ink,shadeTop,shadeBot,dx)=>{
      // Soft shadow as two offset copies of the row (a blurred shadow on full-width rows was the main cost on phones).
      const shape=(oy,grow)=>{c.beginPath();c.moveTo(-w/2-6,h/2+6);for(let xx=-w/2-rr*2+dx;xx<=w/2+rr*2;xx+=rr*2){c.lineTo(xx,y0+oy);c.arc(xx+rr,y0+oy,rr+grow,PI,0)}c.lineTo(w/2+6,h/2+6);c.closePath()}
      c.save();shape(-10,6);c.fillStyle='#00000026';c.fill();shape(-5,2);c.fillStyle='#00000040';c.fill();shape(0,0);c.fillStyle=ink;c.fill();c.restore()
      for(let xx=-w/2-rr*2+dx;xx<=w/2+rr*2;xx+=rr*2){const g2=c.createRadialGradient(xx+rr*.7,y0-rr*.55,rr*.1,xx+rr,y0,rr*1.15);g2.addColorStop(0,shadeTop);g2.addColorStop(.55,ink);g2.addColorStop(1,shadeBot);c.beginPath();c.arc(xx+rr,y0,rr,PI,0);c.closePath();c.fillStyle=g2;c.fill()
       c.beginPath();c.ellipse(xx+rr*.68,y0-rr*.58,rr*.22,rr*.1,-.5,0,T);c.fillStyle='#ffffff80';c.fill()}
     }
     row(-A*.4,R*.8,mixc(k,'#0b0a13',.5),mixc(k,'#ffffff',.2),mixc(k,'#000000',.55),-roll*.6)
     row(A*.55,R,k,hi,lo,roll)
     c.fillStyle=gradient(0,A*.55,0,h/2,[k+'00',lo]);c.fillRect(-w/2,A*.55,w,h/2)
     for(let i=0;i<26;i++){const sx2=(rnd(i*4.1)-.5)*w,sy=A*.9+rnd(i*2.7)*(h/2-A),a=rnd(i)*PI;c.save();c.translate(sx2+8*S(t+i),sy);c.rotate(a+t*.3);box(-7,-2.2,14,4.4,2.2,['#ffffff','#ffd166','#7fd8be','#ff7aa8'][i%4]+'cc');c.restore()}
    }
    c.save();c.beginPath();c.rect(-w/2,h/2-150,w,150);c.clip();content(h/2-132,'#0b0a13',1);c.restore()
   }else if(id<=117){
    const i=id-112
    box(-440,-216,880,432,26,'#191921','#ffffff38')
    type(['KITCHEN   /   MENU','PERFORMANCE','STUDY ONLINE','WORKSPACE','SELECTED WORK','FIELD NOTES'][i],-230,-132,17,k,330)
    type(text,-230,-14,59,pale,368)
    const label=['Book a table','Join a class','View courses','Get started','View projects','Explore'][i]
    box(-327,85,194,53,27,k);type(label,-230,111,21,dark,168);hotspot(0,-230,111,194,53)
    c.translate(202,0)
    if(i===0){disc(0,0,156,pale);disc(0,0,133,dark);for(let j=0;j<14;j++){let a=j*T/14+t*.36;disc(81*S(a),81*C(a),32,j%2?k:'#85be88')}}
    if(i===1)for(let j=-2;j<=2;j++){let b=60+75*(1+S(t*3+j));box(j*56-22,-b/2,44,b,22,j?k:pale)}
    if(i===2)for(let j=3;j>=0;j--){c.save();c.rotate(-.16+j*.12);box(-111,-107+j*30+19*S(t+j),222,175,18,j?k:pale,dark);type('Aa',0,-12+19*S(t),74,dark,190);c.restore()}
    if(i===3){box(-157,-117,314,234,15,dark);for(let j=0;j<8;j++){let b=65+42*S(t+j)+9*j;box(-135+j*35,80-b,23,b,5,k)}}
    if(i===4)for(let j=0;j<18;j++){c.rotate(t*.02+.19);box(-118,-118,236,236,22,null,k)}
    if(i===5){c.rotate(.09*S(t));sheet(0,297,356)}
   }else{
    // Page sections: pricing, testimonials, logos, features, countdown and 404.
    const lines=(s,size,limit)=>{c.font=font(size);let out=[],cur='';for(const word of s.split(' ')){const next=cur?cur+' '+word:word;if(cur&&c.measureText(next).width>limit){out.push(cur);cur=word}else cur=next}if(cur)out.push(cur);return out.slice(0,3)}
    const star=(x,y,r,ink)=>{const pts=[];for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?r*.45:r;pts.push([x+q*C(a),y+q*S(a)])}path(pts,ink,1,true)}
    const items=words.length?words:[text]
    if(id>=142&&id<=153){
     // Art styles (142–147) and Physics (148–153).
     const lt=(s,x,y,size,ink,limit,wt=800,face)=>{c.font=face||font(size,wt);c.fillStyle=ink;c.textAlign='left';c.textBaseline='middle';c.fillText(s,x,y,limit)}
     const PX=active?mx:240*S(t*.5),PY=active?my:110*C(t*.7)
     if(id===142){
      c.fillStyle='#f2efe8';c.fillRect(-w/2,-h/2,w,h);const g=50+40*(1-f)
      for(let x=-w/2;x<w/2;x+=g)path([[x,-h/2],[x,h/2]],'#00000012',1);for(let y=-h/2;y<h/2;y+=g)path([[-w/2,y],[w/2,y]],'#00000012',1)
      const p=ease(clamp(fract(abs(t)*.16+.35)*1.5));disc(210+30*S(t*.6)+PX*.05,-50,140+50*f,k)
      box(-430,150,560*p,14,0,'#111');lt('Grid system · Basel',-430,185,16,'#111',400,600)
      items.slice(0,3).forEach((wd,i)=>lt(wd,-430-220*(1-ease(clamp(p*1.6-i*.25))),-150+i*98,96,i===1?k:'#111',620))
     }
     if(id===143){
      c.fillStyle=k;c.fillRect(-w/2,-h/2,w,h);const step=floor(abs(t)*(1+2.5*f)),mono='700 58px "Courier New",monospace'
      items.slice(0,4).forEach((wd,i)=>{const x=-420+i*205+(rnd(step*7+i)-.5)*26,y=-150+(i%2)*150+(rnd(step*3+i*5)-.5)*18
       box(x+12,y+12,300,118,0,'#000');box(x,y,300,118,0,'#fff');c.lineWidth=5;c.strokeStyle='#000';c.strokeRect(x,y,300,118);lt(wd,x+20,y+62,58,'#000',260,700,mono)})
      box(-w/2,h/2-70,w,70,0,'#000');c.save();c.beginPath();c.rect(-w/2,h/2-70,w,70);c.clip()
      const msg='BUILD IT PLAIN — SHIP IT LOUD — ',mw=(c.font='700 30px "Courier New",monospace',c.measureText(msg).width),off=((t*90)%mw+mw)%mw
      for(let x=-w/2-off;x<w/2;x+=mw)lt(msg,x,h/2-34,30,k,mw,700,'700 30px "Courier New",monospace');c.restore()
     }
     if(id===144){
      c.fillStyle=gradient(0,-h/2,0,h/2,['#1a0f2e','#0c0716']);c.fillRect(-w/2,-h/2,w,h)
      const chromeG=(y0,y1)=>gradient(0,y0,0,y1,['#ffffff','#b9c0d0','#4b5060','#eef1f8','#9aa1b3'])
      const spark=(x,y,s,a)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.22:s,an=i*PI/4;i?c.lineTo(r*C(an),r*S(an)):c.moveTo(r,0)}c.closePath();c.fillStyle=chromeG(-s,s);c.fill();c.restore()}
      for(let i=0;i<9;i++){const tw=.55+.45*S(t*(1.5+rnd(i))+i*2),s=(18+40*rnd(i+4))*(.6+.6*f)*tw;spark((rnd(i)-.5)*840+PX*.04*(i%3),(rnd(i+9)-.5)*480+PY*.04,s,t*.4*(i%2?1:-1))}
      c.beginPath();c.ellipse(0,0,380,96,-.08,0,T);c.strokeStyle=k;c.lineWidth=3;c.stroke()
      box(-300,-72,600,144,72,chromeG(-72,72),'#ffffffcc');box(-290,-62,580,124,62,'#170e28')
      c.font=font(78,900);c.fillStyle=chromeG(-40,40);c.textAlign='center';c.textBaseline='middle';c.fillText(items[0],0,4,540)
      spark(250,-80,34+10*S(t*3),t)
     }
     if(id===145){
      c.fillStyle='#f1ece0';c.fillRect(-w/2,-h/2,w,h);const ink2=k.toLowerCase()==='#ff5c8a'?'#2f6bff':'#ff5c8a',d=(3+12*f)*S(t*.9),e=(3+12*f)*C(t*.7)
      c.save();c.globalCompositeOperation='multiply'
      for(const [ink,ox,oy] of [[k,0,0],[ink2,d,e]]){c.globalAlpha=.85
       disc(-180+ox,-20+oy,150,ink);c.beginPath();c.moveTo(60+ox,140+oy);c.lineTo(240+ox,-170+oy);c.lineTo(400+ox,140+oy);c.closePath();c.fillStyle=ink;c.fill()
       const pts=[];for(let i=0;i<=60;i++)pts.push([-420+i*14+ox,190+16*S(i*.5+t)+oy]);path(pts,ink,10)}
      c.restore();c.globalAlpha=1
      for(let i=0;i<500;i++)disc((rnd(i)-.5)*w,(rnd(i+500)-.5)*h,.8+rnd(i+1000),'#00000018')
      lt(items[0],-420+d*.4,-200,52,'#141414',420,900)
     }
     if(id===146){
      c.fillStyle='#0d0d14';c.fillRect(-w/2,-h/2,w,h)
      ;[[k,-180,-40],['#5ad1e6',160,60],['#ff84af',40,-140]].forEach(([col,x,y],i)=>glow(x+120*S(t*.4+i*2),y+70*C(t*.5+i),220+90*f,col+'cc'))
      const panel=(x,y,pw,ph,draw)=>{c.save();c.translate(x+PX*.03,y+PY*.03);box(-pw/2,-ph/2,pw,ph,24,'#ffffff1a','#ffffff55');c.save();box(-pw/2,-ph/2,pw,ph,24);c.clip();c.fillStyle=gradient(0,-ph/2,0,0,['#ffffff26','#ffffff00']);c.fillRect(-pw/2,-ph/2,pw,ph/2);c.restore();draw(pw,ph);c.restore()}
      panel(-150,-20,420,300,(pw,ph)=>{lt(items[0],-pw/2+30,-ph/2+44,30,pale,340);for(let r=0;r<3;r++)box(-pw/2+30,-30+r*34,(pw-80)*(.9-.2*r),10,5,'#ffffff40');box(-pw/2+30,ph/2-70,140,44,22,'#ffffffe6');type('Continue',-pw/2+100,ph/2-48,16,'#111',120,700)})
      panel(230,80,230,190,(pw,ph)=>{type(Math.round(72+20*S(t*.6))+'%',0,-12,52,pale,200,800);type('Focus today',0,38,15,'#ffffffb3',200,600)})
     }
     if(id===147){
      c.fillStyle='#0e1424';c.fillRect(-w/2,-h/2,w,h);c.save();c.rotate(t*.03);const sp=200-90*f,R=sp*.5
      for(let gx=-6;gx<=6;gx++)for(let gy=-4;gy<=4;gy++){const x=gx*sp,y=gy*sp;if(abs(x)>w*.7||abs(y)>h*.8)continue
       const prog=clamp((fract(abs(t)*.12+.6)*1.6)*2.2-hypot(x,y)/700),pts=[];for(let i=0;i<=16;i++){const r=i%2?R*.62:R,an=i*PI/8+PI/8;pts.push([x+r*C(an),y+r*S(an)])}
       c.setLineDash([prog*R*12,R*12]);path(pts,k,2);path([[x-R,y],[x-sp+R,y]],k+'88',1.5);path([[x,y-R],[x,y-sp+R]],k+'88',1.5);c.setLineDash([])
       if(prog>.95)disc(x,y,R*.18,k+'55')}
      c.restore()
     }
     if(id===148){
      const cols=26,rows=16,cw=760/cols,ch=440/rows,P=(i,j)=>{const a=j/rows,x0=-380+i*cw,y0=-215+j*ch,dz=(14+46*f)*a*S(i*.5-t*2.4+j*.25)+10*a*S(i*.23+t*1.3)
       let x=x0+dz*.45,y=y0+a*a*8;const d=hypot(x-mx,y-my)||1;if(active){const push=exp(-d/130)*70*a;x+=(x-mx)/d*push;y+=(y-my)/d*push*.5}return [x,y,dz]}
      path([[-400,-222],[400,-222]],'#ffffff55',6)
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=P(i,j),b=P(i+1,j),cc=P(i+1,j+1),dd=P(i,j+1),sh=clamp(.5+(b[2]-a[2])/30)
       c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(cc[0],cc[1]);c.lineTo(dd[0],dd[1]);c.closePath();c.fillStyle=k;c.fill();c.fillStyle='rgba(10,8,20,'+(.55*(1-sh)).toFixed(3)+')';c.fill();if(sh>.7){c.fillStyle='rgba(255,255,255,'+((sh-.7)*.5).toFixed(3)+')';c.fill()}}
      for(let i=0;i<=cols;i+=5){const p=P(i,0);disc(p[0],p[1],7,pale)}
     }
     if(id===149){
      const F=(x,y)=>{let vx=S(y*.009+t*.6)+.6*S(y*.021-t*.4+x*.008),vy=C(x*.01-t*.5)+.5*C(x*.019+y*.012+t*.3)
       if(active){const dx=x-mx,dy=y-my,d2=dx*dx+dy*dy+900,s=9000/d2;vx+=-dy*s/30;vy+=dx*s/30}return [vx,vy]}
      const tones=[k,pale,'#a88bff'],n=120+floor(f*120)
      for(let i=0;i<n;i++){let x=(rnd(i)-.5)*w,y=(rnd(i+777)-.5)*h;const pts=[[x,y]];for(let s=0;s<22;s++){const [vx,vy]=F(x,y),m=hypot(vx,vy)||1;x+=vx/m*(7+5*f);y+=vy/m*(7+5*f);pts.push([x,y])}
       c.globalAlpha=.25+.55*rnd(i+3);path(pts,tones[i%3],1+2*rnd(i+5))}
      c.globalAlpha=1
     }
     if(id===150){
      const N=160,L=s=>[260*S(s*.5),100*S(s*.9)+40*C(s*1.7)],pos=(i,s)=>{const q=rnd(i),q2=rnd(i+400),[lx,ly]=L(s-q*.9);let x=lx+(110+150*f)*S(s*.9+q*20)*(.4+q2),y=ly+(60+90*f)*C(s*.8+q*13)*(.4+rnd(i+800))
       if(active){const d=hypot(x-mx,y-my)||1,push=exp(-d/110)*90;x+=(x-mx)/d*push;y+=(y-my)/d*push}return [x,y]}
      for(let i=0;i<N;i++){const [x,y]=pos(i,t),[x0,y0]=pos(i,t-.03),a=Math.atan2(y-y0,x-x0),s=6+4*rnd(i+2)
       c.save();c.translate(x,y);c.rotate(a);path([[s*1.6,0],[-s,-s*.7],[-s*.4,0],[-s,s*.7]],i%7?k:pale,1,true);c.restore()}
     }
     if(id===151){
      const top=-200,len=300,r=44,sw=S(t*(2.2+f)),amp=.62
      box(-300,top-16,600,14,7,'#8a8f9c');box(-320,top-16,14,380,7,'#6b6f7a');box(306,top-16,14,380,7,'#6b6f7a');box(-340,150+r+18,680,16,8,'#3a3c45')
      for(let i=0;i<5;i++){const px=(i-2)*2*r,an=i===0?min(0,sw)*amp:i===4?max(0,sw)*amp:0,bx=px+len*S(an),by=top+len*C(an)
       const sh=c.createRadialGradient(bx,150+r+14,2,bx,150+r+14,r*1.3);sh.addColorStop(0,'#00000066');sh.addColorStop(1,'#0000');c.fillStyle=sh;c.fillRect(bx-r*1.4,150+r+4,r*2.8,22)
       path([[px-26,top],[bx,by-r]],'#ffffff66',1.2);path([[px+26,top],[bx,by-r]],'#ffffff66',1.2)
       const g2=c.createRadialGradient(bx-r*.35,by-r*.4,2,bx,by,r);g2.addColorStop(0,'#ffffff');g2.addColorStop(.35,k);g2.addColorStop(1,'#1a1b22');disc(bx,by,r,g2)}
     }
     if(id===152){
      const N=[-170+30*S(t*.5),0],Sp=active?[mx,my]:[170+30*C(t*.4),20*S(t*.6)],q=1+f
      const B=(x,y)=>{let bx=0,by=0;for(const [p,s] of [[N,1],[Sp,-1]]){const dx=x-p[0],dy=y-p[1],d=Math.pow(dx*dx+dy*dy+80,1.5);bx+=s*dx/d;by+=s*dy/d}return [bx,by]}
      for(let x=-w/2+14;x<w/2;x+=26)for(let y=-h/2+14;y<h/2;y+=26){const [bx,by]=B(x,y),m=hypot(bx,by),a=Math.atan2(by,bx),l=9,al=clamp(Math.log10(m*1e6*q)/3)
       path([[x-l*C(a),y-l*S(a)],[x+l*C(a),y+l*S(a)]],'rgba(255,255,255,'+(.08+.5*al).toFixed(3)+')',1.4)}
      for(let i=0;i<16;i++){let x=N[0]+14*C(i*T/16),y=N[1]+14*S(i*T/16);const pts=[[x,y]];for(let s=0;s<180;s++){const [bx,by]=B(x,y),m=hypot(bx,by)||1;x+=bx/m*6;y+=by/m*6;pts.push([x,y]);if(hypot(x-Sp[0],y-Sp[1])<16||abs(x)>w/2||abs(y)>h/2)break}path(pts,k+'cc',2)}
      disc(N[0],N[1],26,k);type('N',N[0],N[1]+1,22,dark,30,800);disc(Sp[0],Sp[1],26,pale);type('S',Sp[0],Sp[1]+1,22,dark,30,800)
     }
     if(id===153){
      const fl=170;path([[-w/2,fl],[w/2,fl]],'#ffffff26',2)
      ;[[k,-230,0,1],['#7fd8be',20,1.3,.85],['#ffd166',260,2.6,.7]].forEach(([col,x,ph,sc])=>{
       const R=80*sc,b=abs(S(t*(1.8+f*.8)+ph)),y=fl-R-b*(140+120*f)*sc,sq=exp(-((b/.18)**2)),sx=1+.38*sq,sy=1-.32*sq
       const sh=c.createRadialGradient(x,fl+6,2,x,fl+6,R*1.4);sh.addColorStop(0,'rgba(0,0,0,'+(.45*(1-b*.6)).toFixed(3)+')');sh.addColorStop(1,'#0000');c.fillStyle=sh;c.fillRect(x-R*1.6,fl-6,R*3.2,24)
       c.save();c.translate(x,y+R*(1-sy));c.scale(sx,sy);c.beginPath();for(let i=0;i<=48;i++){const an=i/48*T,rr=R*(1+.025*S(3*an+t*6)*(1-sq));i?c.lineTo(rr*C(an),rr*S(an)):c.moveTo(rr,0)}
       const g2=c.createRadialGradient(-R*.35,-R*.4,4,0,0,R*1.1);g2.addColorStop(0,'#ffffffcc');g2.addColorStop(.3,col);g2.addColorStop(1,col+'99');c.fillStyle=g2;c.fill()
       c.beginPath();c.ellipse(-R*.3,-R*.45,R*.28,R*.14,-.5,0,T);c.fillStyle='#ffffff99';c.fill();c.restore()})
     }
    }
    if(id>=154&&id<=162){
     // Physics 2 (154–162). Every scene is a closed-form function of time and pointer, so covers, video and scrubbing are exact.
     const sph=(x,y,r,col,hi='#ffffff')=>{const g2=c.createRadialGradient(x-r*.35,y-r*.42,r*.04,x,y,r);g2.addColorStop(0,hi);g2.addColorStop(.32,col);g2.addColorStop(1,'#12121a');disc(x,y,r,g2)}
     const shade=(x,y,rx,ry,a)=>{if(a<=0)return;c.save();c.translate(x,y);c.scale(1,ry/rx);const g2=c.createRadialGradient(0,0,0,0,0,rx);g2.addColorStop(0,'rgba(0,0,0,'+min(1,a).toFixed(3)+')');g2.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g2;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore()}
     const burst=(x,y,age,seed,col,n=10,len=60)=>{if(age<0||age>1)return;const e=1-age;c.save();c.lineCap='round'
      for(let i=0;i<n;i++){const a=i/n*T+rnd(seed+i)*.7,r0=len*(.15+age*.95)*(.6+.6*rnd(seed+i*3)),r1=r0+len*.4*e;path([[x+r0*C(a),y+r0*S(a)],[x+r1*C(a),y+r1*S(a)]],i%3?col:pale,1+3*e)}
      c.globalAlpha=e*e*.7;disc(x,y,len*.22*(1+age),pale);c.restore()}
     const ring=(x,y,r,col,a,wd=2,sy=1)=>{if(a<=0)return;c.save();c.globalAlpha=min(1,a);c.beginPath();c.ellipse(x,y,r,r*sy,0,0,T);c.strokeStyle=col;c.lineWidth=wd;c.stroke();c.restore()}
     const mix='#'+[1,3,5].map(i=>Math.round(parseInt(k.slice(i,i+2),16)*.55+255*.45).toString(16).padStart(2,'0')).join(''),hue=(()=>{const r=parseInt(k.slice(1,3),16)/255,g=parseInt(k.slice(3,5),16)/255,b=parseInt(k.slice(5,7),16)/255,M=max(r,g,b),m2=min(r,g,b),d=M-m2;if(!d)return 0;const hh=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;return (hh*60+360)%360})()
     if(id===154){
      // Pendulum wave: pendulum n makes N0+n swings per cycle, so the row drifts through snakes, braids and chaos and lines up again.
      const N=15,N0=24,Tc=36,A=.28+.24*f,top=-232,tt=t+11,yaw=active?clamp(mx/500,-1,1)*.75:.38*S(t*.13),cy=C(yaw),sy=S(yaw)
      const P=(x,y,z)=>{const X=x*cy+z*sy,D=-x*sy+z*cy;return [X,y*.94+D*.34,D]}
      const a0=P(-390,top,0),a1=P(390,top,0),bobs=[]
      for(let n=0;n<N;n++){const xn=-350+n*50,L=318*(N0/(N0+n))**2,ph=T*(N0+n)*tt/Tc,th=A*C(ph),[X,Y,D]=P(xn,top+L*C(th),L*S(th)),[px,py]=P(xn,top,0),[gx,gy]=P(xn,250,L*S(th))
       bobs.push({n,X,Y,D,px,py,gx,gy,sp:abs(S(ph))})}
      bobs.forEach(b=>shade(b.gx,b.gy,30*(1+b.D/1500),9,.4))
      path([a0,a1].map(p=>[p[0],p[1]+7]),'#00000055',14);path([a0,a1],gradient(a0[0],0,a1[0],0,['#4d5161','#d9dce6','#6b6f7a','#d9dce6','#4d5161']),11)
      c.save();c.globalAlpha=.55;path(bobs.map(b=>[b.X,b.Y]),k,2.2);c.restore()
      bobs.slice().sort((a,b)=>a.D-b.D).forEach(b=>{const r=15*(1+b.D/1300)
       path([[b.px,b.py],[b.X,b.Y]],'#ffffff70',1.3)
       if(b.sp>.7)glow(b.X,b.Y,r*3.2,k+'66')
       sph(b.X,b.Y,r,b.n%2?k:mix)})
      type('Cycle '+(fract(tt/Tc)*Tc).toFixed(1)+' / '+Tc+' s',0,272,14,'#ffffffa0',300,600)
     }
     if(id===155){
      // Domino run: a toppling wave along an S curve, a burst at the end, then the run stands back up in reverse.
      const cyc=8,tc=fract(t/cyc)*cyc,th=9,wd=30,ht=60,speed=.6+.9*f
      const curve=s=>[-390+780*s,150*S(s*T*.85+.5)],proj=(x,d,y)=>[x+d*.22,175-d*.42-y],depth=(d,y)=>d-y*.42
      const lens=[0];for(let i=1;i<=240;i++){const a=curve((i-1)/240),b=curve(i/240);lens.push(lens[i-1]+hypot(b[0]-a[0],b[1]-a[1]))}
      const total=lens[240],N=floor(total/36),gap=total/N,lean=Math.asin(clamp((gap-th)/ht)),di=.13/speed,fd=.3
      const at=len=>{let i=1;while(i<240&&lens[i]<len)i++;const s=(i-1+(len-lens[i-1])/(lens[i]-lens[i-1]||1))/240,a=curve(s),b=curve(min(1,s+.004)),l=hypot(b[0]-a[0],b[1]-a[1])||1;return [a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l]}
      const pts=[];for(let i=0;i<=60;i++){const [x,d]=curve(i/60);pts.push(proj(x,d,0))};path(pts,'#ffffff1c',26);path(pts,'#ffffff12',2)
      const list=[]
      for(let n=0;n<N;n++){
       const [x,d,tx,td]=at(gap*(n+.5)),nx=-td,nd=tx,tau=.6+n*di,u=clamp((tc-tau)/fd),last=n===N-1,full=last?PI/2-.02:lean
       let phi=full*u*u;phi*=1-ease(clamp((tc-6.1-(N-1-n)*.025)/.35))
       const rot=(a,b,y)=>{const a2=th/2+(a-th/2)*C(phi)+y*S(phi),y2=-(a-th/2)*S(phi)+y*C(phi);return [x+a2*tx+b*nx,d+a2*td+b*nd,y2]}
       const V=[];for(const a of [-th/2,th/2])for(const b of [-wd/2,wd/2])for(const y of [0,ht])V.push(rot(a,b,y))
       const F=[[0,1,3,2,.55],[4,6,7,5,1],[0,2,6,4,.3],[1,5,7,3,.45],[0,4,5,1,.2],[2,3,7,6,.85]]
       F.forEach(([a,b,cc,dd,lum])=>{const q=[V[a],V[b],V[cc],V[dd]];list.push({z:q.reduce((s,p)=>s+depth(p[1],p[2]),0)/4,q:q.map(p=>proj(p[0],p[1],p[2])),lum,n})})
       shade(...proj(x+tx*phi*20,d+td*phi*20,0),26,8,.35)
       if(u>=1&&tc<6.1){const [ex,ey]=proj(...V[7]);burst(ex,ey,(tc-tau-fd)/.35,n*9,k,6,last?90:26);if(last){burst(ex,ey,(tc-tau-fd-.12)/.7,77,pale,16,150);ring(ex,ey,30+320*clamp((tc-tau-fd)/.9),k,.8*(1-clamp((tc-tau-fd)/.9)),3,.42)}}
      }
      list.sort((a,b)=>b.z-a.z).forEach(({q,lum,n})=>{path(q,n%2?k:mix,1,true);c.save();c.globalAlpha=1-lum;path(q,'#0b0a14',1,true);c.restore();path([...q,q[0]],'#ffffff30',1)})
      if(tc>6.1&&tc<6.9)type('◀◀ rewind',w/2-110,-h/2+40,15,'#ffffffb0',200,700)
     }
     if(id===156){
      // Plucked strings: the exact Fourier solution for a string released from a triangle, slowed down so each mode is visible.
      const NS=6,x0=-400,L=800,cyc=5.4,tc=fract(t/cyc)*cyc,notes=['E2','A2','D3','G3','B3','E4']
      box(x0-22,-190,14,380,7,'#3a3c47');box(x0+L+8,-190,14,380,7,'#3a3c47')
      for(let j=0;j<NS;j++){
       const y0=-150+j*60,tau=.15+j*.42,raw=tc-tau,age=raw<0?raw+cyc:raw,p=.2+.06*j,A=(30+44*f)*(1-j*.07),w1=T*(1.9-j*.16),pull=raw<0&&raw>-.32?ease((raw+.32)/.32):0
       let energy=exp(-.55*age),pts=[],co=[]
       for(let n=1;n<=10;n++)co.push(2*A*S(n*PI*p)/(n*n*PI*PI*p*(1-p))*C(w1*n*age)*exp(-(.5+.22*n)*age))
       const live=energy>.004
       for(let i=0;i<=96;i++){const u=i/96;let v=0
        if(live)for(let n=1;n<=10;n++)v+=co[n-1]*S(n*PI*u)
        v+=-A*pull*(u<p?u/p:(1-u)/(1-p))
        if(active){const g2=exp(-(((my-y0)/34)**2)),pu=clamp((mx-x0)/L,.02,.98);v+=(my-y0)*g2*(u<pu?u/pu:(1-u)/(1-pu))}
        pts.push([x0+u*L,y0+v])}
       c.save();c.globalAlpha=.12+.5*max(energy,pull);path(pts,k,7+j);c.restore()
       path(pts,gradient(x0,0,x0+L,0,['#9aa0b0',pale,k,pale,'#9aa0b0']),1.2+(NS-j)*.45)
       disc(x0-15,y0,6,'#c9ccd8');disc(x0+L+15,y0,6,'#c9ccd8')
       type(notes[j],x0-52,y0,13,'#ffffffa0',40,700)
       if(pull>0){const px=x0+p*L,py=y0-A*pull;box(px-9,py-26,18,22,7,pale);path([[px,py-4],[px-7,py-18],[px+7,py-18]],k,1,true)}
       if(age<1.3){const px=x0+p*L;ring(px,y0,30+300*age,k,.55*(1-age/1.3),2);ring(px,y0,10+160*age,pale,.4*(1-age/1.3),1.4);burst(px,y0,age/.4,j*13,k,8,40)}
      }
     }
     if(id===157){
      // Bounce box: perfectly elastic balls in a glass room. Floor and wall hits are found in closed form, so every spark lands on time.
      const Lx=410,F=210,top=-250,N=6,g0=.7+.6*f,cols=[k,'#ffd166','#7fd8be','#ff84af','#91bdff',pale]
      box(-Lx,top,2*Lx,F-top,18,'#ffffff08','#ffffff26')
      for(let i=-4;i<=4;i++)path([[i*Lx/4,F],[i*Lx/4*.82,F-46]],'#ffffff14',1);path([[-Lx,F],[Lx,F]],'#ffffff55',2);path([[-Lx*.82,F-46],[Lx*.82,F-46]],'#ffffff18',1)
      const pos=(i,tt)=>{const r=22+16*rnd(i),P=(.95+.55*rnd(i+3))/g0,Hb=170+190*rnd(i+5),u=fract(tt/P+rnd(i+7)),vx=(150+190*rnd(i+9))*(i%2?1:-1)*g0,span=2*(Lx-r),m=(((rnd(i+11)*span+vx*tt)%(2*span))+2*span)%(2*span)
       let x=-Lx+r+(m<span?m:2*span-m),y=F-r-4*Hb*u*(1-u);if(active){const d=hypot(x-mx,y-my)||1,push=exp(-d/120)*80;x=clamp(x+(x-mx)/d*push,-Lx+r,Lx-r);y=min(F-r,y+(y-my)/d*push)}
       return {x,y,r,u,P,wall:min(m,abs(m-span),2*span-m)/abs(vx),side:m<span/2||m>1.5*span?-1:1}}
      for(let i=0;i<N;i++){const b=pos(i,t),q=exp(-((min(b.u,1-b.u)*b.P/.05)**2)),col=cols[i]
       shade(b.x,F+3,b.r*1.5*(1-.3*(F-b.y)/400),7,.5*(1-(F-b.y)/450))
       if(q>.05)glow(b.x,F,b.r*3.2,col.slice(0,7)+'88')
       c.save();c.lineCap='round';for(let s=1;s<=9;s++){const a=pos(i,t-(s-1)*.022),z=pos(i,t-s*.022);c.globalAlpha=.32*(1-s/9);path([[a.x,a.y],[z.x,z.y]],col,b.r*1.5*(1-s/10))}c.restore()
       c.save();c.translate(b.x,F);c.scale(1+.36*q,1-.3*q);sph(0,b.y-F,b.r,col);c.restore()
       burst(b.x,F,b.u*b.P/.32,i*17+floor(t/b.P),col,9,46);burst(b.side*Lx,b.y,b.wall/.28,i*29,col,7,34)
      }
     }
     if(id===158){
      // Spinning Top: a fast spinning rotor that precesses and nods (nutation); the axis tip traces looping cusps.
      const be=active?clamp(mx/500,-1,1)*1.3:.35+.15*S(t*.2),al=active?.2+.45*(clamp(my/300,-1,1)+1)/2:.42,cb=C(be),sb=S(be),ca=C(al),sa=S(al)
      const proj=(x,y,z)=>{const x1=x*cb-z*sb,z1=x*sb+z*cb,y2=y*ca+z1*sa,z2=z1*ca-y*sa,s=900/(900+z2);return [x1*s,175-y2*s,z2,s]}
      const a=.09+.15*f,wn=5.4,axis=tt=>{const th=.34+a*(.5-.5*C(wn*tt)),ph=.95*tt-a*1.7*S(wn*tt);return [S(th)*C(ph),C(th),S(th)*S(ph),th,ph]}
      const ring2=(r,y=0)=>Array.from({length:65},(_,i)=>proj(r*C(i/64*T),y,r*S(i/64*T)))
      const plate=ring2(270);path(plate.map(p=>[p[0],p[1]+10]),'#00000066',1,true);path(plate,gradient(-270,0,270,0,['#2a2b36','#5d6070','#2a2b36']),1,true);[90,180,265].forEach(r=>path(ring2(r),'#ffffff22',1.2))
      const [ax,ay,az,th,ph]=axis(t),u=[C(ph)*C(th),-S(th),S(ph)*C(th)],v=[-S(ph),0,C(ph)],R=108,hc=165,cen=[ax*hc,ay*hc,az*hc],psi=16*t
      const rim=off=>Array.from({length:49},(_,i)=>{const s=i/48*T;return [cen[0]+R*(C(s)*u[0]+S(s)*v[0])+ax*off,cen[1]+R*(C(s)*u[1]+S(s)*v[1])+ay*off,cen[2]+R*(C(s)*u[2]+S(s)*v[2])+az*off]})
      path(rim(0).map(([x,y,z])=>proj(x+y*.45,0,z+y*.25)),'#00000070',1,true)
      const trail=[];for(let i=0;i<=80;i++){const q=axis(t-i*.03);trail.push(proj(q[0]*300,q[1]*300,q[2]*300))}
      c.save();c.lineCap='round';for(let i=1;i<trail.length;i++){c.globalAlpha=1-i/trail.length;path([trail[i-1],trail[i]],k,3.2*(1-i/trail.length)+.6)}c.restore()
      const o0=proj(0,0,0),pc=proj(...cen),tip=proj(ax*300,ay*300,az*300)
      path([o0,pc],'#d9dce6',6);disc(o0[0],o0[1],5,pale)
      const r1=rim(-9),r2=rim(9),far=proj(...r1[0])[2]>proj(...r2[0])[2]?[r1,r2]:[r2,r1]
      path(far[0].map(p=>proj(...p)),'#2b2c38',1,true)
      const face=far[1].map(p=>proj(...p));path(face,gradient(pc[0]-R,pc[1]-R,pc[0]+R,pc[1]+R,[pale,k,'#3a2f55',k]),1,true)
      for(let i=0;i<48;i++){const on=floor(((i/48*T+psi)%T+T)%T/(T/12))%2;path([face[i],face[i+1]],on?pale:k,7)}
      for(let i=0;i<6;i++){const s=psi+i*PI/3,p=[cen[0]+R*.86*(C(s)*u[0]+S(s)*v[0]),cen[1]+R*.86*(C(s)*u[1]+S(s)*v[1]),cen[2]+R*.86*(C(s)*u[2]+S(s)*v[2])];c.save();c.globalAlpha=.55;path([pc,proj(...p)],dark,4);c.restore()}
      disc(pc[0],pc[1],16*pc[3],'#d9dce6');path([pc,tip],'#d9dce6',6);sph(tip[0],tip[1],12,k)
      glow(tip[0],tip[1],46,k+'55')
     }
     if(id===159){
      // Kepler orbits: Kepler's equation solved each frame. Equal times sweep equal areas, so the fast swing at closest approach is real.
      const py=.46+(active?clamp(my/300,-1,1)*.22:.06*S(t*.3)),spin=active?clamp(mx/500,-1,1)*.7:.1*t
      for(let i=0;i<70;i++)disc((rnd(i)-.5)*w,(rnd(i+90)-.5)*h,.6+1.2*rnd(i+5),'rgba(255,255,255,'+(.15+.45*abs(S(t*(.4+rnd(i+7))+i))).toFixed(3)+')')
      const orbits=[[120,.12,.4,11,'#91bdff'],[190,.3,2.1,14,'#7fd8be'],[290,.52+.2*f,-.6,17,k],[400,.86,1.2,7,pale]]
      const kep=([a,e,om],tt)=>{const P=3.4*(a/150)**1.5,M=T*tt/P;let E=M;for(let j=0;j<7;j++)E-=(E-e*S(E)-M)/(1-e*C(E));const b=a*sqrt(1-e*e),x=a*(C(E)-e),y=b*S(E),q=om+spin;return [x*C(q)-y*S(q),(x*S(q)+y*C(q))*py,hypot(x,y),P]}
      orbits.forEach(o2=>{const pts=[];for(let i=0;i<=90;i++){const E=i/90*T,[a,e,om]=o2,b=a*sqrt(1-e*e),x=a*(C(E)-e),y=b*S(E),q=om+spin;pts.push([x*C(q)-y*S(q),(x*S(q)+y*C(q))*py])}c.save();c.setLineDash([4,7]);path(pts,'#ffffff30',1.2);c.restore()})
      const big=orbits[2],P2=kep(big,0)[3],dt=P2*.07,wedge=(t0,col,a2)=>{const pts=[[0,0]];for(let i=0;i<=16;i++){const p=kep(big,t0+i*dt/16);pts.push([p[0],p[1]])}c.save();c.globalAlpha=a2;path(pts,col,1,true);c.restore()}
      wedge(t-dt,k,.38);wedge(floor(t/P2)*P2+P2*.5-dt/2,k,.18)
      const bodies=orbits.map((o2,i)=>({o2,i,p:kep(o2,t+i*1.7)})).sort((a,b)=>a.p[1]-b.p[1])
      const sun=()=>{glow(0,0,150,'#ffb44766');glow(0,0,70,'#ffd27acc');sph(0,0,30,'#ffcf6b','#fffbe8')}
      let drawn=false
      bodies.forEach(({o2,i,p})=>{if(!drawn&&p[1]>0){sun();drawn=true}const [x,y,r]=p,sz=o2[3]*(1+y*.0012)
       if(i===3){const d=hypot(x,y)||1,tl=60+9000/r;c.save();c.lineCap='round';for(let s=0;s<6;s++){c.globalAlpha=.35*(1-s/6);path([[x,y],[x+x/d*tl*(1-s*.12),y+y/d*tl*(1-s*.12)+s*3]],s%2?'#9fd8ff':pale,6-s)}c.restore()}
       sph(x,y,sz,o2[4])})
      if(!drawn)sun()
      type('equal time · equal area',0,h/2-34,14,'#ffffff90',400,600)
     }
     if(id===160){
      // Ripple tank: circular waves from two sources (plus your pointer) add up into a live interference pattern.
      const rows=28,cols=64,kw=.05+.035*f,om=4.2+2.4*f,srcs=[[-160,40,1],[160,40,1]]
      if(active){const v=clamp((my+170)/360,0,1),s=.62+.5*v;srcs.push([mx/s,-220+480*v,1.4])}
      const hgt=(x,z)=>{let v=0;for(const [sx,sz,a] of srcs){const r=hypot(x-sx,z-sz);v+=a*S(kw*r-om*t)*exp(-r*.0028)*min(1,r/22)}return v}
      for(let j=0;j<rows;j++){const v=j/(rows-1),z=-220+480*v,s=.62+.5*v,yy=-170+v*360,pts=[],crest=[]
       for(let i=0;i<=cols;i++){const x=-450+900*i/cols,hh=hgt(x,z);pts.push([x*s,yy-hh*18*s]);if(hh>1.1&&i%2===0)crest.push([x*s,yy-hh*18*s,hh])}
       c.save();c.globalAlpha=.22+.6*v;path(pts,j%3?k:pale,1+v*1.2);c.restore()
       if(crest.length){c.beginPath();crest.forEach(([x,y,hh])=>{const r=1.2+1.6*v*(hh-1);c.moveTo(x+r,y);c.arc(x,y,r,0,T)});c.fillStyle='rgba(255,255,255,'+(.25+.5*v).toFixed(3)+')';c.fill()}}
      srcs.forEach(([x,z],i)=>{const v=(z+220)/480,s=.62+.5*v,yy=-170+v*360,b=7*S(om*t);ring(x*s,yy,(18+40*fract(om*t/T))*s,i>1?pale:k,.7*(1-fract(om*t/T)),2,.45);sph(x*s,yy-14-b,8*s,i>1?pale:k)})
     }
     if(id===161){
      // Falling slinky: release the top and the bottom hangs still until the collapse reaches it. Shown at quarter speed.
      const N=36,cyc=7.2,tc=fract(t/cyc)*cyc,Ytop=-235,Ls=250+150*f,c0=4,rel=1.7,tauc=1.15,g=1500
      const yh=m=>Ytop+Ls*(1-(1-m)**2)+m*(N-1)*c0,V=(yh(1)-Ytop)/tauc,front=y=>{let lo=0,hi=1;for(let q=0;q<22;q++){const mid=(lo+hi)/2;yh(mid)<y?lo=mid:hi=mid}return lo}
      let ys=[],hand=0
      if(tc<rel){const b=3.5*S(tc*4.2)*exp(-tc*.4);ys=Array.from({length:N},(_,i)=>yh(i/(N-1))+b*i/(N-1));hand=0}
      else if(tc<rel+tauc){const s=tc-rel,yb=Ytop+V*s,mf=front(yb);ys=Array.from({length:N},(_,i)=>{const m=i/(N-1);return m<mf?yb-(mf-m)*(N-1)*c0:yh(m)});hand=1}
      else if(tc<4.6){const s=tc-rel-tauc,yb=yh(1)+V*s+.5*g*s*s;ys=Array.from({length:N},(_,i)=>yb-(1-i/(N-1))*(N-1)*c0);hand=1}
      else{const s=tc-4.6,drop=clamp(s/.38),yt=-460+(Ytop+460)*drop*drop,sg=s<.38?0:1-exp(-3*(s-.38))*C(9*(s-.38));ys=Array.from({length:N},(_,i)=>{const m=i/(N-1);return yt+max(m*(N-1)*c0,s<.38?0:(yh(m)-Ytop)*sg+m*(N-1)*c0*(1-sg))});hand=s<.38?1:1-ease(clamp((s-.38)/.2))}
      const hx=active?clamp(mx,-200,200)*.4:0
      c.save();c.translate(hx,0)
      for(let pass=0;pass<2;pass++)ys.forEach((y,i)=>{if(y<-h/2-30||y>h/2+30)return;const col='hsl('+((hue+i*9)%360)+',85%,'+(pass?62:38)+'%)'
       c.beginPath();c.ellipse(0,y,64,11,0,pass?0:PI,pass?PI:T);c.strokeStyle=col;c.lineWidth=4.2;c.stroke()})
      if(tc>=rel&&tc<rel+tauc){const s=tc-rel,yb=ys[N-1];c.font=font(15,700);c.fillStyle='#ffffffd0';c.textAlign='left';c.textBaseline='middle';c.fillText('bottom coil: not moving yet',112,yb);path([[76,yb],[104,yb]],'#ffffffa0',1.5);burst(0,Ytop-14,s/.4,5,k,10,50)}
      const op=hand*.5;c.save();c.translate(0,Ytop-16);[-1,1].forEach(sd=>{c.save();c.rotate(sd*op);box(sd>0?4:-16,-40,12,44,6,'#c9ccd8');c.restore()});box(-30,-62,60,26,10,'#3a3c47','#ffffff30');c.restore()
      c.restore()
      type('¼ speed · '+(tc<rel?'hanging':tc<rel+tauc?'collapsing':tc<4.6?'falling':'catch'),-w/2+130,-h/2+36,14,'#ffffffa0',240,700)
     }
     if(id===162){
      // Wrecking ball: a pendulum swing, a collision impulse, then every block flies, lands, bounces once and slides to rest. Then it rewinds.
      const cyc=8.2,tc=fract(t/cyc)*cyc,s=tc<.7?0:tc<5.5?tc-.7:tc<6.9?4.8*(1-ease((tc-5.5)/1.4)):0,piv=[-60,-330],Lc=440,rb=46,F=232,om=2.3,th0=-.85
      const bw=62,bh=44,hitX=60-bw/2-rb,thHit=Math.asin((hitX-piv[0])/Lc),sHit=Math.acos(thHit/th0)/om,vHit=-th0*om*S(om*sHit),boost=.7+.6*f
      const theta=s<sHit?th0*C(om*s):thHit*C(om*(s-sHit))+.32*vHit/om*S(om*(s-sHit))
      const bx=piv[0]+Lc*S(theta),by=piv[1]+Lc*C(theta),hy=piv[1]+Lc*C(thHit)
      path([[-w/2,F],[w/2,F]],'#ffffff40',2)
      if(tc>5.5&&tc<6.9)type('◀◀ rewind',w/2-110,-h/2+40,15,'#ffffffb0',200,700)
      for(let j=0;j<18;j++){const cj=j%3,rj=floor(j/3),x0=60+cj*(bw+2),y0=F-bh/2-rj*(bh+1),tau=s-sHit-cj*.03
       let x=x0,y=y0,ang=0
       if(tau>0){const hit=exp(-(((y0-hy)/95)**2)),vx=(60+320*hit)*(1-cj*.22)*boost*(.55+.9*rnd(j)),vy=-(220+520*rnd(j+5))*(.35+.65*hit)*boost,spin=(rnd(j+9)-.5)*10*boost,g=1500,yf=F-bh/2
        const tl=(-vy+sqrt(vy*vy+2*g*(yf-y0)))/g
        if(tau<tl){x=x0+vx*tau;y=y0+vy*tau+.5*g*tau*tau;ang=spin*tau}
        else{const t2=tau-tl,xl=x0+vx*tl,vb=.3*(vy+g*tl),fl=2*vb/g,vs=vx*.45,ts=vs/900,tt2=min(t2,ts),al=spin*tl,tg=Math.round(al/(PI/2))*PI/2
         x=xl+vs*tt2-450*tt2*tt2;y=yf-(t2<fl?vb*t2-.5*g*t2*t2:0);ang=tg+(al-tg)*exp(-9*t2)
         const pa=t2/.6;if(pa<1){c.save();c.globalAlpha=.35*(1-pa);disc(xl,F-6,14+40*pa,'#cfd2dc');c.restore()}}}
       shade(x,F+2,bw*.7,6,.35*(1-clamp((F-y)/300)))
       c.save();c.translate(x,y);c.rotate(ang);box(-bw/2,-bh/2,bw,bh,5,(cj+rj)%2?k:mix);box(-bw/2,-bh/2,bw,9,4,'#ffffff40');c.strokeStyle='#00000040';c.lineWidth=1.2;c.strokeRect(-bw/2+.5,-bh/2+.5,bw-1,bh-1);c.restore()
      }
      c.save();c.setLineDash([12,5]);path([piv,[bx,by]],'#8a8f9c',5);c.restore()
      shade(bx,F+2,rb*1.3,8,.45*(1-clamp((F-by)/400)))
      sph(bx,by,rb,'#4b4f5e');ring(bx,by,rb-3,k,.5,2)
      if(s>sHit&&tc<5.5){const age=(s-sHit)/.55;burst(hitX+rb,hy,age,3,k,16,120);burst(hitX+rb,hy,(s-sHit-.08)/.7,8,'#ffd166',12,180);ring(hitX+rb,hy,20+260*clamp(age),pale,.6*(1-clamp(age)),3)}
     }
    }
    if(id>=163&&id<=171){
     // Art styles 2 (163–171). Each style owns its full frame, palette and type; motion carries the style's own energy.
     const items=words.length?words:[text],PX=active?mx:260*S(t*.45),PY=active?my:120*C(t*.6)
     const lt=(s,x,y,size,ink,limit,wt=800,face,align='left')=>{c.font=face||font(size,wt);c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,limit)}
     const hue=(()=>{const r=parseInt(k.slice(1,3),16)/255,g=parseInt(k.slice(3,5),16)/255,b=parseInt(k.slice(5,7),16)/255,M=max(r,g,b),m2=min(r,g,b),d=M-m2;if(!d)return 0;const hh=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;return (hh*60+360)%360})()
     const bg=ink=>{c.fillStyle=ink;c.fillRect(-w/2,-h/2,w,h)}
     const back=x=>1+2.70158*(x-1)**3+1.70158*(x-1)**2,elastic=x=>x<=0?0:x>=1?1:1-exp(-6.5*x)*C(13*x)
     const spark=(x,y,age,seed,col,n=8,len=40)=>{if(age<0||age>1)return;const e=1-age;c.save();c.lineCap='round';for(let i=0;i<n;i++){const a=i/n*T+rnd(seed+i),r0=len*(.2+.9*age),r1=r0+len*.4*e;path([[x+r0*C(a),y+r0*S(a)],[x+r1*C(a),y+r1*S(a)]],col,1+3*e)}c.restore()}
     if(id===163){
      // Bauhaus: primary shapes on a beat. Every landing is a jolt; the type kicks with it.
      bg('#efe9dc');const beat=t*(1.1+1.2*f),n=floor(beat),ph=beat-n,R='#d8322a',B='#1f4fa8',Y='#f2b705',K='#151515'
      c.save();c.globalAlpha=.08;for(let x=-480;x<=480;x+=80)path([[x,-h/2],[x,h/2]],K,1);c.restore()
      items.slice(0,3).forEach((wd,i)=>{const kick=n%3===i?18*exp(-ph*7)*S(ph*22):0;lt(wd.toUpperCase(),-450+kick,-140+i*112,96,i===1?R:K,520,900)})
      c.save();c.translate(250+PX*.03,40+PY*.03)
      box(-210,150,420,16,0,K);box(-6,-230,12,380,0,K)
      const hop=abs(S(PI*ph)),sq=exp(-((min(ph,1-ph)/.07)**2))
      c.save();c.translate(-120,150);c.scale(1+.3*sq,1-.28*sq);box(-55,-110-hop*150,110,110,0,Y);c.restore()
      spark(-120,150,ph/.35,n,K,8,46)
      c.save();c.translate(110,40);c.rotate((n+back(clamp(ph*1.6)))*T/3);path([[0,-92],[80,46],[-80,46]],B,1,true);c.restore()
      c.save();c.translate(60,-150);c.rotate((n+back(clamp(ph*1.4)))*PI/2);c.beginPath();c.moveTo(0,0);c.arc(0,0,92,0,PI/2);c.closePath();c.fillStyle=K;c.fill();c.restore()
      const rx=-150+300*(n%2?1-ease(ph):ease(ph));disc(rx,-70,58,R);path([[rx,-70],[rx+50*C(beat*T*.5),-70+50*S(beat*T*.5)]],'#efe9dc',5)
      c.restore()
      lt('Form follows rhythm · '+(n%4+1)+'/4',-450,240,15,K,400,700)
     }
     if(id===164){
      // Art Deco: a gold sunburst fan opens with an overshoot; a glint runs across the stepped arch and the lettering.
      bg('#0b1716');const gold=(y0,y1)=>gradient(0,y0,0,y1,['#fbe9b0','#c9a14a','#7a5a1e','#f2d58a','#a47c2c']),cyc=fract(t/7),open=back(clamp(cyc*3)),ang=active?Math.atan2(my-150,mx)+PI/2:.12*S(t*.4)
      const rays=floor(22+18*f)
      for(let i=0;i<rays;i++){const a0=PI+PI*i/rays,a1=PI+PI*(i+.5)/rays,sh=.5+.5*S(t*2.2-i*.45),sp=open*(1+.04*ang*S(i))
       c.save();c.translate(0,150);c.rotate((a0-1.5*PI)*(sp-1));c.beginPath();c.moveTo(0,0);c.arc(0,0,560,a0,a1);c.closePath();c.fillStyle=i%2?'#122624':'rgba(201,161,74,'+(.16+.3*sh).toFixed(3)+')';c.fill();c.restore()}
      for(let s=0;s<3;s++){const r=330-s*34;c.beginPath();c.moveTo(-r,170);c.lineTo(-r,-60);c.arc(0,-60,r,PI,0);c.lineTo(r,170);c.strokeStyle=gold(-400,170);c.lineWidth=s?2:5;c.stroke()}
      for(const sx of [-1,1])for(let j=0;j<4;j++)path([[sx*(360+j*18),170],[sx*(360+j*18),-40-j*30],[sx*(400+j*18),-60-j*30]],gold(-200,170),2)
      c.save();c.letterSpacing=(10+(o.tracking||0))+'px';c.font='700 74px Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=gold(-40,40);c.fillText(items[0].toUpperCase(),0,0,560)
      const gx=(active?mx:-420+fract(t*.22)*1100);c.fillStyle=gradient(gx-70,0,gx+70,0,['#ffffff00','#ffffffd0','#ffffff00']);c.fillText(items[0].toUpperCase(),0,0,560);c.restore()
      path([[-200,62],[200,62]],gold(60,64),1.5);for(const x of [-220,0,220]){c.save();c.translate(x,62);c.rotate(PI/4);box(-6,-6,12,12,0,'#e8c87a');c.restore()}
      lt('BALLROOM · DINNER · DANCING',0,100,16,'#e8c87a',560,700,undefined,'center')
     }
     if(id===165){
      // Memphis: squiggles, zigzags and confetti spring in elastically, wobble, and the headline letters bounce.
      bg('#fff6ea');const cyc=6,tc=fract(t/cyc)*cyc,pal=['#ff5fa2','#ffd23f','#3ec1d3','#6c5ce7','#151515',k]
      for(let x=-480;x<500;x+=40)for(let y=-280;y<300;y+=40)disc(x+((y/40)%2?20:0),y,2,'#15151518')
      const shapes=[[-360,-190,0],[330,-200,1],[-390,180,2],[360,170,3],[0,-230,4],[-180,220,5],[200,230,6],[-430,10,7],[440,0,8],[160,-160,9]]
      shapes.forEach(([x,y,kind],i)=>{const u=elastic(clamp((tc-.1-i*.11)/.9)),out=1-ease(clamp((tc-cyc+.6-i*.03)/.4)),s=u*out;if(s<=.01)return
       let dx=0,dy=0;if(active){const d=hypot(x-mx,y-my)||1,p=exp(-d/150)*60;dx=(x-mx)/d*p;dy=(y-my)/d*p}
       c.save();c.translate(x+dx,y+dy);c.rotate(.18*S(t*2.1+i)+kind*.4);c.scale(s,s);const col=pal[i%pal.length]
       if(kind%5===0){const pts=[];for(let q=0;q<=40;q++)pts.push([-90+q*4.5,18*S(q*.5+t*3)]);c.lineCap='round';path(pts,col,12)}
       else if(kind%5===1){const pts=[];for(let q=0;q<=8;q++)pts.push([-80+q*20,q%2?-20:20]);c.lineJoin='round';path(pts,col,10)}
       else if(kind%5===2){disc(0,0,52,col);box(-52,-6,104,12,0,'#151515')}
       else if(kind%5===3){path([[0,-60],[56,40],[-56,40]],col,1,true);path([[8,-48],[64,52],[-48,52],[8,-48]],'#151515',3)}
       else{for(let q=0;q<6;q++)box(-60+q*22,-8+12*S(q+t*4),14,30,7,pal[(q+i)%pal.length])}
       c.restore()})
      const word=items[0];c.font=font(120,900);let total=c.measureText(word).width,x=-total/2
      ;[...word].forEach((ch,i)=>{const cw=c.measureText(ch).width,y=-abs(S(t*4-i*.55))*22*(.5+f),sq=1+.08*exp(-(((fract((t*4-i*.55)/PI)*PI)/.15)**2))
       c.save();c.translate(x+cw/2,y+10);c.scale(sq,2-sq);lt(ch,6,8,120,'#ff5fa2',cw+20,900,undefined,'center');lt(ch,0,0,120,'#151515',cw+20,900,undefined,'center');c.restore();x+=cw})
     }
     if(id===166){
      // Vaporwave: striped sun, wireframe ridges and a neon grid that rushes toward you. Steer with the pointer.
      const hz=70,vx=active?clamp(mx,-300,300)*.5:60*S(t*.3),spd=.5+1.2*f
      c.fillStyle=gradient(0,-h/2,0,hz,['#14052b','#4a0e5c','#ff3e9a']);c.fillRect(-w/2,-h/2,w,hz+h/2)
      c.beginPath();for(let i=0;i<60;i++){const x=(rnd(i)-.5)*w,y=-h/2+rnd(i+3)*(hz+h/2)*.6,r=(.8+rnd(i+6))*(.6+.4*abs(S(t+i)));c.moveTo(x+r,y);c.arc(x,y,r,0,T)}c.fillStyle='#ffffffb0';c.fill()
      const sx0=vx*.3,sy0=hz-40;disc(sx0,sy0,175,gradient(0,hz-215,0,hz+135,['#ffe66d','#ff8a5c','#ff3e9a']))
      c.beginPath();for(let j=0;j<9;j++){const y=hz-120+j*20+fract(t*.4)*20,hh=2+j*1.3,dy=max(abs(y-sy0),abs(y+hh-sy0));if(dy<175){const hw=sqrt(175*175-dy*dy);c.rect(sx0-hw,y,2*hw,hh)}}c.fillStyle='#4a0e5c';c.fill()
      for(const [sx,hh,ph] of [[-1,150,0],[1,120,2]]){const pts=[[sx*500,hz]];for(let i=0;i<=12;i++){const x=sx*(500-i*26),y=hz-hh*abs(S(i*.9+ph))*(1-i/14)-(i===6?60:0);pts.push([x,y])}pts.push([sx*180,hz]);path(pts,'#14052b',1,true);path(pts,'#3ef2ff',1.5)}
      c.fillStyle=gradient(0,hz,0,h/2,['#14052b','#05010d']);c.fillRect(-w/2,hz,w,h/2-hz)
      for(let i=0;i<16;i++){const z=fract(i/16-t*spd*.25),y=hz+(h/2-hz)*z*z;c.save();c.globalAlpha=z;path([[-w/2,y],[w/2,y]],k,1+2*z);c.restore()}
      c.beginPath();for(let i=-14;i<=14;i++){c.moveTo(vx+i*12,hz);c.lineTo(vx+i*120,h/2)}c.strokeStyle=k+'aa';c.lineWidth=1.2;c.stroke()
      c.save();c.font='italic '+font(96,900);c.textAlign='center';c.textBaseline='middle';const ty=-160,wd=items[0]
      c.globalCompositeOperation='lighter';c.fillStyle='#ff2e88';c.fillText(wd,-5,ty,760);c.fillStyle='#29f0ff';c.fillText(wd,5,ty+2,760);c.globalCompositeOperation='source-over'
      c.fillStyle=gradient(0,ty-40,0,ty+40,['#ffffff','#c9b7fa','#6a4c93','#ffe3f1']);c.fillText(wd,0,ty,760);c.restore()
      c.beginPath();for(let y=ty-60;y<ty+60;y+=4)c.rect(-420,y,840,1.4);c.fillStyle='#14052b38';c.fill()
     }
     if(id===167){
      // Pop halftone: Ben-Day dots shade toward a moving light; the burst pops with an overshoot and the frame jolts on impact.
      const cyc=2.6,ph=fract(t/cyc),hit=exp(-ph*9),sh=14*hit*S(ph*90),lx=PX,ly=PY,ds=16-6*f
      c.save();c.translate(sh*(rnd(floor(t/cyc))-.5)*2,sh*.6);bg(k)
      const cache=canvas._dots||(canvas._dots={}),tile=(lv)=>{const key=ds.toFixed(1)+':'+lv;if(!cache[key]){const tc=create(),tg=tc.getContext('2d'),q=Math.round(ds*2);tc.width=tc.height=q;const r=ds*.55*(1-(lv+.4)/5);tg.fillStyle='#e0234e';for(const [ax,ay] of [[0,0],[q,0],[0,q],[q,q],[q/2,q/2]]){tg.beginPath();tg.arc(ax,ay,r*q/(2*ds),0,T);tg.fill()}cache[key]=c.createPattern(tc,'repeat')}return cache[key]}
      for(let lv=0;lv<5;lv++){c.beginPath();c.arc(lx,ly,(lv+1)*480/5,0,T);if(lv){c.moveTo(lx+lv*480/5,ly);c.arc(lx,ly,lv*480/5,0,T,true)}c.fillStyle=tile(lv);c.fill('evenodd')}
      c.save();c.globalAlpha=.85;for(let i=0;i<28;i++){const a=i/28*T+.1,r0=250+20*S(i*3),r1=r0+260;path([[r0*C(a),r0*S(a)*.8],[r1*C(a),r1*S(a)*.8]],'#151515',3+3*rnd(i))}c.restore()
      const sc=ph<.25?back(ph/.25):1+.03*S(t*6),pts=[];for(let i=0;i<=22;i++){const a=i/22*T,r=(i%2?150:250+30*rnd(i+floor(t/cyc)))*sc;pts.push([r*C(a),r*S(a)*.82])}
      path(pts.map(([x,y])=>[x+12,y+12]),'#151515',1,true);path(pts,'#ffe14d',1,true);path(pts,'#151515',7)
      c.save();c.rotate(-.12+.05*hit);c.scale(sc,sc);c.font=font(128,900);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#151515';c.strokeText(items[0],0,6,420);c.fillStyle='#e0234e';c.fillText(items[0],0,6,420);c.fillStyle='#ffffff55';c.fillText(items[0],-3,0,420);c.restore()
      for(let i=0;i<5;i++){const a=i*1.3+.6,r=330+40*S(t*3+i),s=(10+8*hit)*(1+.3*S(t*8+i));c.save();c.translate(r*C(a),r*S(a)*.75);c.rotate(t*2+i);path(Array.from({length:10},(_,q)=>[(q%2?s*.4:s)*C(q*PI/5),(q%2?s*.4:s)*S(q*PI/5)]),'#ffffff',1,true);c.restore()}
      c.restore()
     }
     if(id===168){
      // Paper cut: layered card hills with real cast shadows, parallax depth, a paper sun and folded birds.
      const L=floor(4+3*f),dxp=active?mx:120*S(t*.25),dyp=active?my:30*S(t*.33)
      c.fillStyle=gradient(0,-h/2,0,h/2,['#fbe6d4','#f6c9b0']);c.fillRect(-w/2,-h/2,w,h)
      c.save();c.translate(260-dxp*.04,-140-dyp*.03);c.rotate(t*.15);for(let r=0;r<12;r++){c.rotate(T/12);path([[86,-8],[120+10*S(t*2+r),0],[86,8]],'#ffb347',1,true)}disc(6,10,78,'#00000020');disc(0,0,78,'#ffb347');disc(0,0,58,'#ffcf73');c.restore()
      for(let b=0;b<3;b++){const x=((fract(t*.05+b*.33)*1.4-.7)*w),y=-170+b*40+10*S(t*1.5+b),fl=S(t*7+b*2)*14;path([[x-26,y+fl],[x,y],[x+26,y+fl]],'#6b3a4a',3)}
      for(let i=0;i<L;i++){const d=(i+1)/L,base=-60+d*300,col='hsl('+((hue+340+i*14)%360)+','+(62-i*3)+'%,'+(80-i*10)+'%)',px=dxp*d*.12,py=dyp*d*.06
       const amp=40+d*50,ridge=x=>base+py+amp*S(x*.006*(1+i*.3)+i*1.7+S(t*.4+i)*.3)+26*C(x*.013+i),pts=[[-w/2-40,h/2]];for(let x=-w/2-40;x<=w/2+40;x+=24)pts.push([x+px,ridge(x)]);pts.push([w/2+40,h/2])
       path(pts,col,1,true);c.save();c.translate(0,-7);c.globalAlpha=.16;path(pts.slice(1,-1),'#2a1020',14);c.restore();c.save();c.globalAlpha=.35;path(pts.slice(1,-1),'#ffffff',1.2);c.restore()
       if(i===L-2)for(let q=0;q<4;q++){const x=-380+q*240,y=ridge(x)+8,sw=.06*S(t*1.4+q);c.save();c.translate(x+px,y);c.rotate(sw);path([[-24,0],[0,-90],[24,0]],'hsl('+((hue+150)%360)+',40%,32%)',1,true);path([[-16,-34],[0,-104],[16,-34]],'hsl('+((hue+150)%360)+',40%,40%)',1,true);c.restore()}}
      for(let q=0;q<3;q++){const x=((fract(t*.02+q*.37)*1.3-.65)*w),y=-215+q*45;box(x-56,y-6,120,32,16,'#00000014');box(x-60,y-16,120,32,16,'#fffaf4');box(x-30,y-34,60,30,15,'#fffaf4')}
     }
     if(id===169){
      // Neon sign: glass tubes over brick, with power hum, a sputtering letter and a chasing arrow.
      bg('#1a1214');c.beginPath();for(let r=0;r<16;r++){const y=-h/2+r*40;c.moveTo(-w/2,y);c.lineTo(w/2,y);for(let x=-w/2+(r%2?40:0);x<w/2;x+=80){c.moveTo(x,y);c.lineTo(x,y+40)}}c.strokeStyle='#ffffff0f';c.lineWidth=2;c.stroke()
      const bad=min(2,items[0].length-1),pw=(fract(t*.23)<.05&&rnd(floor(t*25))<.6)?.25:1,near=active?exp(-hypot(mx,my+20)/300)*.3:0
      glow(0,-20,420,k+(pw>.5?'55':'18'))
      c.font=font(108,700);const word=items[0],tw=c.measureText(word).width;let x=-tw/2
      c.lineJoin='round';c.textAlign='left';c.textBaseline='middle'
      ;[...word].forEach((ch,i)=>{const fl=i===bad?(rnd(floor(t*(6+20*f)))<.35?.15:1):1,on=pw*fl,cw=c.measureText(ch).width
       for(const [lw,a,col] of [[22,.08,k],[12,.16,k],[5,.7,k],[1.6,1,'#ffffff']]){c.globalAlpha=min(1,(a+near*.3)*on+.04);c.lineWidth=lw;c.strokeStyle=col;c.strokeText(ch,x,-20)}
       if(i===bad&&on<.5)spark(x+cw/2,-60,fract(t*6),floor(t*6),'#ffe6a8',6,28)
       x+=cw})
      c.globalAlpha=1
      const arrow=[[-200,90],[160,90],[160,60],[230,115],[160,170],[160,140],[-200,140],[-200,90]],seg=floor(t*8)%7
      for(const [lw,a] of [[14,.12],[5,.6],[1.4,1]]){c.save();c.globalAlpha=a*pw;path(arrow,lw<2?'#fff':'#5ad1e6',lw);c.restore()}
      for(let i=0;i<7;i++){const bx=-170+i*48;disc(bx,115,7,i===seg||i===(seg+3)%7?'#fff6d0':'#5a4a2a');if(i===seg)glow(bx,115,26,'#ffd36688')}
      c.save();c.globalAlpha=.12;c.scale(1,-.45);c.translate(0,-560);type(word,0,0,108,k,900,700);c.restore()
     }
     if(id===170){
      // Op art: black stripes bulge around a moving sphere while tinted rings rotate against them for live moiré.
      bg('#f4f2ee');const cx=PX*.8,cy=PY*.8,R=210+80*f,n=34,gap=h/n
      const disp=(x,y)=>{const dx=x-cx,dy=y-cy,d=hypot(dx,dy);if(d>=R)return y;const q=1-d/R,s=q*q*(3-2*q);return y+dy*s*.9+S(t*2+d*.03)*s*8}
      // Two line gratings overlaid: bulging stripes plus rotating tinted rings make the moiré. No clip or blend mode, so it stays light on phones.
      // Concentric rings only change by their centre, so they are drawn once per size and colour and placed each frame.
      const rings=()=>{const sc=hypot(c.getTransform().a,c.getTransform().b),key=k+':'+sc.toFixed(3);let im=canvas._rings
       if(!im||im._key!==key){im=create();const q=Math.ceil(1240*sc);im.width=im.height=q;const g2=im.getContext('2d');g2.scale(q/1240,q/1240);g2.beginPath();for(let r=16;r<620;r+=16){g2.moveTo(620+r,620);g2.arc(620,620,r,0,T)}g2.strokeStyle=k;g2.lineWidth=3;g2.stroke();im._key=key;canvas._rings=im}
       const a=t*.35;c.drawImage(im,cx+22*S(t)*C(a)-620,cy+22*S(t)*S(a)-620,1240,1240)}
      const bands=()=>{c.beginPath();for(let j=0;j<n;j+=2){const y0=-h/2+j*gap,y1=y0+gap,top=[],bot=[];for(let x=-w/2;x<=w/2+16;x+=16){const near=abs(x-cx)<R+16;top.push([x,near?disp(x,y0):y0]);bot.push([x,near?disp(x,y1):y1])}
       top.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));bot.reverse().forEach(([x,y])=>c.lineTo(x,y));c.closePath()}}
      bands();c.fillStyle='#111';c.fill();rings()
      glow(cx,cy,R*.8,k+'50')
     }
     if(id===171){
      // Blueprint: a turbine is drafted line by line with a glowing pen, dimensioned, spun up, then erased for the next sheet.
      bg('#0b3d6e');const cyc=9,tc=fract(t/cyc)*cyc,ink='#dcecff'
      c.beginPath();for(let x=-w/2;x<w/2;x+=20){c.moveTo(x,-h/2);c.lineTo(x,h/2)}for(let y=-h/2;y<h/2;y+=20){c.moveTo(-w/2,y);c.lineTo(w/2,y)}c.strokeStyle='#ffffff0d';c.lineWidth=1;c.stroke()
      c.beginPath();for(let x=-w/2;x<w/2;x+=100){c.moveTo(x,-h/2);c.lineTo(x,h/2)}for(let y=-h/2;y<h/2;y+=100){c.moveTo(-w/2,y);c.lineTo(w/2,y)}c.strokeStyle='#ffffff1c';c.stroke()
      const er=tc>7.8?1-clamp((tc-7.8)/1):1,cx=-140,cy=0,B=floor(5+4*f),spin=tc<4.4?0:(tc-4.4)**2*1.6,pen=[]
      const draw=(t0,dur,len,fn)=>{const p=clamp((tc-t0)/dur)*er;if(p<=0)return;c.save();c.setLineDash([len*p,len+1]);c.strokeStyle=ink;c.lineWidth=2;fn();c.restore();if(p<1&&er===1)pen.push(fn.end?fn.end(p):null)}
      const circ=(r,t0)=>{const f2=()=>{c.beginPath();c.arc(cx,cy,r,-PI/2,1.5*PI);c.stroke()};f2.end=p=>[cx+r*C(-PI/2+p*T),cy+r*S(-PI/2+p*T)];draw(t0,.6,T*r,f2)}
      circ(200,.2);circ(186,.6);circ(44,1);circ(18,1.2)
      for(let b=0;b<B;b++){const a=b*T/B+spin,f2=()=>{c.save();c.translate(cx,cy);c.rotate(a);c.beginPath();c.moveTo(44,-10);c.quadraticCurveTo(110,-60,180,-30);c.lineTo(182,8);c.quadraticCurveTo(110,-14,44,12);c.stroke();c.restore()};f2.end=p=>{const q=a+p*.5;return [cx+(44+140*p)*C(q),cy+(44+140*p)*S(q)]};draw(1.4+b*.28,.4,420,f2)}
      const dim=(t0,x0,y0,x1,y1,label)=>{const p=clamp((tc-t0)/.4)*er;if(p<=0)return;c.save();c.globalAlpha=p;path([[x0,y0],[x1,y1]],'#9cc7ff',1);for(const [x,y,s] of [[x0,y0,1],[x1,y1,-1]]){const a=Math.atan2(y1-y0,x1-x0);path([[x+s*10*C(a)-5*S(a),y+s*10*S(a)+5*C(a)],[x,y],[x+s*10*C(a)+5*S(a),y+s*10*S(a)-5*C(a)]],'#9cc7ff',1)}lt(label,(x0+x1)/2,(y0+y1)/2-12,13,'#9cc7ff',200,600,undefined,'center');c.restore()}
      dim(3.3,cx-200,250,cx+200,250,'Ø 400');dim(3.6,cx+240,-200,cx+240,200,'R 200');dim(3.9,cx,cy-44,cx,cy+44,'Ø 88')
      if(spin>0){c.save();c.globalAlpha=clamp(spin/6)*.5*er;for(let q=0;q<3;q++){c.beginPath();c.arc(cx,cy,130+q*22,spin*2+q,spin*2+q+1.2);c.strokeStyle='#9cc7ff';c.lineWidth=2;c.stroke()}c.restore()}
      pen.forEach(p=>{if(!p)return;glow(p[0],p[1],22,'#ffffffcc');spark(p[0],p[1],fract(t*5),floor(t*5),'#bfe0ff',6,18)})
      c.save();c.globalAlpha=er;box(200,140,280,120,0,null,ink);path([[200,180],[480,180]],ink,1);path([[340,180],[340,260]],ink,1)
      lt(items[0].toUpperCase(),214,160,20,ink,250,800);lt('SCALE 1:4',214,206,13,'#9cc7ff',120,600);lt('SHEET 2 OF 6',214,236,13,'#9cc7ff',120,600);lt('REV C',354,206,13,'#9cc7ff',120,600);lt(B+' BLADES',354,236,13,'#9cc7ff',120,600);c.restore()
      if(active){path([[mx,-h/2],[mx,h/2]],'#ffffff30',1);path([[-w/2,my],[w/2,my]],'#ffffff30',1);lt('X '+Math.round(mx)+'  Y '+Math.round(-my),mx+10,my-14,12,'#ffffffb0',160,600)}
     }
    }
    if(id>=172&&id<=180){
     // Typography 2 (172–180). Text follows the template font, weight and tracking; every scene is closed-form in time.
     const items=words.length?words:[text],sc0=hypot(c.getTransform().a,c.getTransform().b)
     const lay=(s,sz,wt=800)=>{c.font=font(sz,wt);const ws=[...s].map(q=>c.measureText(q).width),tot=ws.reduce((a,b)=>a+b,0);let x=-tot/2;return [...s].map((ch,i)=>{const r={ch,i,x:x+ws[i]/2,w:ws[i]};x+=ws[i];return r})}
     const fit=(s,sz,maxW,wt=800)=>{c.font=font(sz,wt);const m=c.measureText(s).width;return m>maxW?sz*maxW/m:sz}
     const glyph=(s,x,y,sz,ink,wt=800,stroke)=>{c.font=font(sz,wt);c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.lineJoin='round';c.strokeText(s,x,y)}else{c.fillStyle=ink;c.fillText(s,x,y)}}
     const cacheText=(tag,s,sz,wt,fill)=>{const store=canvas._tc||(canvas._tc={}),key=[tag,s,o.font,sz.toFixed(1),wt,sc0.toFixed(3),o.tracking||0,o.weight||0,k].join('|')
      if(!store[key]){if(Object.keys(store).length>24)for(const q in store)delete store[q];c.font=font(sz,wt);const tw=c.measureText(s).width+60,th=sz*1.5,cv=create();cv.width=Math.ceil(tw*sc0);cv.height=Math.ceil(th*sc0)
       const g2=cv.getContext('2d');g2.scale(sc0,sc0);g2.font=c.font;if('letterSpacing' in g2)g2.letterSpacing=(o.tracking||0)+'px';g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle=typeof fill==='function'?fill(g2,tw,th):fill;g2.fillText(s,tw/2,th/2);store[key]={im:cv,w:tw,h:th}}
      return store[key]}
     const spark=(x,y,age,seed,col,n=8,len=30)=>{if(age<0||age>1)return;const e=1-age;c.save();c.lineCap='round';for(let i=0;i<n;i++){const a=i/n*T+rnd(seed+i),r0=len*(.2+.9*age),r1=r0+len*.4*e;path([[x+r0*C(a),y+r0*S(a)],[x+r1*C(a),y+r1*S(a)]],col,1+2.5*e)}c.restore()}
     if(id===172){
      // Rubber stretch: letters are plucked in a wave and spring back with overshoot; pull one with the pointer.
      const s=items[0],sz=fit(s,190,820,900),L=lay(s,sz,900),base=sz*.42,cyc=2.8,u=fract(t/cyc)*cyc,A=.55+.95*f
      L.forEach(({ch,i,x,w:lw})=>{const a=u-.1-i*.07,spring=a<0?0:exp(-2.3*a)*S(11*a)
       let sy=1+A*spring;if(active){const d=abs(mx-x),pull=exp(-((d/(lw*.9))**2))*clamp((base-sz*.5-my)/260,-.45,1.2);sy+=pull}
       sy=max(.35,sy);const sx=1/sqrt(sy)
       c.save();c.translate(x,base);c.scale(sx,sy);glyph(ch,7,-sz*.36+7,sz,k,900);glyph(ch,0,-sz*.36,sz,pale,900);c.restore()
       if(a>0&&a<.25)spark(x,base-sz*.72*sy,a/.25,i*7+floor(t/cyc),k,6,22)})
      path([[-460,base+6],[460,base+6]],'#ffffff2a',2)
     }
     if(id===173){
      // Weight wave: each letter swings from light to black weight and grows as the wave passes; three echo rows trail it.
      const s=items[0],sz=fit(s,150,700,700),ph=active?mx/140:t*2.6
      for(const [row,dy,al] of [[-1,-sz*1.05,.28],[1,sz*1.05,.28],[0,0,1]]){const L=lay(s,sz,500)
       L.forEach(({ch,i,x})=>{const q=.5+.5*S(ph-i*.7-row*.9),wt=Math.round((300+600*q)/100)*100,g=1+.14*q
        c.save();c.translate(x*(1+.05*q),dy);c.scale(g,g);c.globalAlpha=al;glyph(ch,0,0,sz,row?k:(q>.8?k:pale),wt);c.restore()})}
      c.globalAlpha=1
     }
     if(id===174){
      // Typewriter: each strike lands with a kick and an ink spot, one typo is caught and backspaced, the bell rings at line end.
      const lines=items.slice(0,3),mono=(sz,wt=700)=>{const fam=o.font==='Inter'?'"Courier New",ui-monospace,monospace':'"'+o.font+'",monospace';return (o.weight?Math.round((wt+o.weight-600)/100)*100:wt)+' '+sz+'px '+fam}
      const step=.085/(.6+.8*f),ev=[];let tt=.4
      lines.forEach((ln,j)=>{const typo=j===0?floor(ln.length*.6):-1;for(let i=0;i<ln.length;i++){if(i===typo){ev.push([tt,j,'add',ln[i]==='x'?'z':'x',1]);tt+=step;tt+=.35;ev.push([tt,j,'del']);tt+=step+.1}ev.push([tt,j,'add',ln[i]]);tt+=step*(ln[i]===' '?1.6:1)}ev.push([tt,j,'bell']);tt+=.45})
      const cyc=tt+1.8,u=fract(t/cyc)*cyc,fade=clamp((cyc-u)/.5),buf=lines.map(()=>[]),bells=[];let last=null
      for(const e of ev){if(e[0]>u)break;if(e[2]==='add')buf[e[1]].push([e[3],e[0],e[4]]);else if(e[2]==='del')buf[e[1]].pop();else bells.push(e);last=e}
      const sz=min(...lines.map(ln=>{c.font=mono(70);return 70*min(1,820/max(1,c.measureText(ln).width))})),x0=-420,y0=-(lines.length-1)*sz*.65
      c.save();c.globalAlpha=fade;c.font=mono(sz);c.textAlign='left';c.textBaseline='middle'
      const ends=[];buf.forEach((chars,j)=>{let x=x0;chars.forEach(([ch,at,bad])=>{const age=u-at,kick=exp(-age*22),cw=c.measureText(ch).width
        c.save();c.translate(x+cw/2,y0+j*sz*1.3-6*kick);c.scale(1+.25*kick,1+.25*kick);c.font=mono(sz);c.textAlign='center';c.fillStyle=bad?k:pale;c.fillText(ch,0,0);c.restore()
        if(age<.18)disc(x+cw/2,y0+j*sz*1.3+sz*.3,3*(1-age/.18)+1,k);x+=cw});ends[j]=x
       if(last&&last[1]===j||(!last&&j===0)){if(fract(u*1.6)<.6)box(x+2,y0+j*sz*1.3-sz*.42,4,sz*.84,1,k)}})
      bells.forEach(([at,j])=>{const age=u-at;if(age<.6){c.save();c.globalAlpha=fade*(1-age/.6);const bx=(ends[j]||x0)+50;c.beginPath();c.arc(bx,y0+j*sz*1.3,14+40*age,0,T);c.strokeStyle=k;c.lineWidth=2;c.stroke();c.restore();if(age<.3)type('ding',bx,y0+j*sz*1.3-38,15,k,80,700)}})
      c.restore()
     }
     if(id===175){
      // Letter drop: letters fall under gravity, bounce with real restitution and squash, then burst out and fall again.
      const s=items[0],sz=fit(s,170,840,900),L=lay(s,sz,900),floorY=150,g=2600,e=.42+.2*f,cyc=5,u=fract(t/cyc)*cyc
      path([[-470,floorY+4],[470,floorY+4]],'#ffffff30',2)
      const fall=(tau,H)=>{const t0=sqrt(2*H/g);if(tau<t0)return [H-.5*g*tau*tau,-1];tau-=t0;let v=g*t0*e;for(let n=0;n<7;n++){const d=2*v/g;if(tau<d)return [v*tau-.5*g*tau*tau,tau];tau-=d;v*=e}return [0,9]}
      L.forEach(({ch,i,x})=>{const H=420+90*rnd(i),tau=u-.25-i*.11;let y=floorY-sz*.38,rot=0,sx=1,sy=1,al=1
       if(tau<0){al=0}else if(u<4.1){const [hgt,since]=fall(tau,H);y-=hgt;rot=(rnd(i+3)-.5)*.5*exp(-tau*2.2)*S(tau*9)
        if(since>=0&&since<.12){const q=1-since/.12;sx=1+.32*q;sy=1-.28*q}
        if(active){const d=hypot(mx-x,my-y);y-=50*exp(-d/90)}
        if(since>=0&&since<.4&&tau<sqrt(2*H/g)+.4){c.save();c.globalAlpha=.4*(1-since/.4);disc(x-26-40*since,floorY,6+20*since,'#cfd2dc');disc(x+26+40*since,floorY,6+20*since,'#cfd2dc');c.restore()}}
       else{const b=u-4.1,vx=(rnd(i+5)-.5)*900,vy=-700-500*rnd(i+7);x+=vx*b;y+=vy*b+.5*g*b*b;rot=(rnd(i+9)-.5)*12*b;al=clamp(1-b/.8)}
       if(al<=0)return
       c.save();c.globalAlpha=al;c.translate(x,y+sz*.38);c.rotate(rot);c.scale(sx,sy);glyph(ch,6,-sz*.38+8,sz,'#00000055',900);glyph(ch,0,-sz*.38,sz,i%2?k:pale,900);c.restore()})
     }
     if(id===176){
      // Marquee rows: outlined rows slide against a solid centre row; the pointer scrubs the whole poster.
      const unit=items.join('  ✦  ')+'  ✦  ',rows=7,sz=92,scrub=active?mx*1.4:0,v=110+220*f
      c.save();c.font=font(sz,900);const uw=c.measureText(unit).width
      for(let r=0;r<rows;r++){const y=(r-(rows-1)/2)*sz*1.08,dir=r%2?1:-1,off=((dir*(t*v+scrub)+r*173)%uw+uw)%uw,mid=r===(rows-1)/2
       // Each row style is drawn once into a strip (fill, white outline, tint outline) and slid, so long outlined text is not re-stroked every frame.
       const look=mid?'fill':r%3?'white':'tint',strip=cacheText('marquee-'+look,unit,sz,900,look==='fill'?k:(g2,tw,th)=>{g2.lineWidth=1.6;g2.lineJoin='round';g2.strokeStyle=look==='white'?'#ffffff70':k+'aa';g2.strokeText(unit,tw/2,th/2);return '#0000'})
       for(let x=-w*.75-off;x<w*.75;x+=uw)c.drawImage(strip.im,x-30,y-strip.h/2,strip.w,strip.h)}
      c.restore()
     }
     if(id===177){
      // Shatter type: a hit cracks the word, tiles fly with spin and gravity, then rewind and lock back with an overshoot.
      const s=items[0],sz=fit(s,170,820,900),img=cacheText('shatter',s,sz,900,(g2,tw,th)=>{const gr=g2.createLinearGradient(0,0,0,th);gr.addColorStop(0,pale);gr.addColorStop(.55,k);gr.addColorStop(1,pale);return gr})
      const cyc=4.6,u=fract(t/cyc)*cyc,hx=active?mx:160*S(floor(t/cyc)*2.1),hy=active?clamp(my,-80,80):0,cols=16,rws=5,tw=img.w/cols,th=img.h/rws
      const back=x=>1+2.70158*(x-1)**3+1.70158*(x-1)**2,tauMax=1.5,tau=u<1?0:u<2.5?u-1:u<3.4?tauMax*(1-back(clamp((u-2.5)/.9))):0,shake=u>.95&&u<1.25?(1.25-u)*30*S(u*120):0
      c.save();c.translate(shake,0)
      for(let a=0;a<rws;a++)for(let b=0;b<cols;b++){const cx0=-img.w/2+(b+.5)*tw,cy0=-img.h/2+(a+.5)*th,dx=cx0-hx,dy=cy0-hy,d=hypot(dx,dy)||1,sp=(700*exp(-d/380)+160)*(.6+.8*rnd(a*31+b)),vx=dx/d*sp,vy=dy/d*sp-260*rnd(b+a*7),spin=(rnd(a+b*13)-.5)*9
       const x=cx0+vx*tau,y=cy0+vy*tau+.5*1500*tau*tau,ang=spin*tau
       c.save();c.translate(x,y);c.rotate(ang);c.drawImage(img.im,b*tw*sc0,a*th*sc0,tw*sc0,th*sc0,-tw/2-.3,-th/2-.3,tw+.6,th+.6);c.restore()}
      c.restore()
      if(u>.5&&u<1){const p=(u-.5)/.5;c.save();c.strokeStyle='#ffffffd0';c.lineWidth=2;c.lineCap='round';for(let i=0;i<7;i++){const a=i/7*T+.3,pts=[[hx,hy]];let r=0;while(r<220*p){r+=30;pts.push([hx+r*C(a+.35*(rnd(i*9+r)-.5)),hy+r*S(a+.35*(rnd(i*9+r)-.5))*.6])}path(pts,'#ffffffd0',2)}c.restore()}
      if(u>1&&u<1.5){spark(hx,hy,(u-1)/.5,floor(t/cyc),k,14,90);glow(hx,hy,140*(1.5-u)*2,'#ffffff88')}
      if(u>3.3&&u<3.9){const gx=-img.w/2+img.w*(u-3.3)/.6;c.save();c.globalAlpha=.6;c.fillStyle=gradient(gx-40,0,gx+40,0,['#ffffff00','#ffffff','#ffffff00']);c.fillRect(gx-40,-sz*.5,80,sz);c.restore()}
     }
     if(id===178){
      // Odometer: digits sit on rolling drums; lower places roll continuously, higher ones only as they carry. Lands with a bounce.
      const s=items[0].replace(/[^0-9.,]/g,'')||'48,210',digits=s.replace(/[^0-9]/g,''),V=+digits||0,cyc=6.5,u=fract(t/cyc)*cyc,roll=u<.4?0:u<3?(1-(1-clamp((u-.4)/2.6))**3):u<5.6?1:1-ease(clamp((u-5.6)/.7))
      const val=V*roll,land=u>3&&u<3.6?S((u-3)/.6*PI)*exp(-(u-3)*5):0,n=digits.length,cw=96,gap=12,chars=[...s],tot=chars.reduce((a,ch)=>a+(/[0-9]/.test(ch)?cw+gap:40),0)
      let x=-tot/2,place=n-1
      chars.forEach(ch=>{if(!/[0-9]/.test(ch)){glyph(ch,x+20,40,110,pale,800);x+=40;return}
       const p=10**place,q=val/p,base=floor(q)%10,low=val%p,frac=place===0?fract(q):clamp((low-(p-1))/1)
       const cx=x+cw/2;box(x,-110,cw,220,18,gradient(0,-110,0,110,['#0c0c14','#24243a','#0c0c14']),'#ffffff22')
       c.save();box(x,-110,cw,220,18);c.clip()
       for(let d=-1;d<=2;d++){const a=(d-frac)*.95,y=150*S(a)-land*16,sy=C(a);if(sy<=.05)continue;c.save();c.translate(cx,y);c.scale(1,sy);c.globalAlpha=clamp(sy**3);glyph(String((base+d+10)%10),0,0,128,abs(d-frac)<.5&&roll===1?k:pale,800);c.restore()}
       c.restore();c.globalAlpha=1;box(x,-110,cw,48,18,gradient(0,-110,0,-62,['#0c0c14','#0c0c1400']));box(x,62,cw,48,18,gradient(0,62,0,110,['#0c0c1400','#0c0c14']))
       x+=cw+gap;place--})
      if(u>3&&u<3.5)spark(tot/2+10,-90,(u-3)/.5,7,k,10,40)
      if(items[1])type(items[1],0,160,26,'#ffffffb0',800,600)
     }
     if(id===179){
      // Marker notes: a highlighter sweeps behind a phrase, an underline and a ring are drawn by hand, and a note points at it.
      const lines=items.slice(0,2),cyc=7.5,u=fract(t/cyc)*cyc,fade=clamp((cyc-u)/.6),sz=min(...lines.map(l=>fit(l,96,860,800))),y0=-sz*.7
      const draw=(t0,dur)=>clamp((u-t0)/dur)*fade
      c.save();c.globalAlpha=fade
      const lw=lines.map(l=>{c.font=font(sz,800);return c.measureText(l).width}),left=-max(...lw)/2
      const wordsOf=l=>{c.font=font(sz,800);const parts=l.split(' ');let x=left;return parts.map(p2=>{const ww=c.measureText(p2).width,r={p:p2,x,ww};x+=ww+c.measureText(' ').width;return r})}
      const w0=wordsOf(lines[0]),hl=w0[w0.length-1],h1=draw(.5,.7)
      if(h1>0){c.save();c.globalAlpha=.8*fade;const x1=hl.x-12,x2=x1+(hl.ww+24)*h1,pts=[[x1,y0-sz*.34]];for(let x=x1;x<=x2;x+=18)pts.push([x,y0-sz*.34+6*(rnd(x)-.5)]);for(let x=x2;x>=x1;x-=18)pts.push([x,y0+sz*.36+6*(rnd(x+3)-.5)]);path(pts,k,1,true);c.restore()}
      lines.forEach((l,j)=>{c.font=font(sz,800);c.fillStyle=pale;c.textAlign='left';c.textBaseline='middle';c.fillText(l,left,y0+j*sz*1.25)})
      if(lines[1]){const w1=wordsOf(lines[1]),y1=y0+sz*1.25,ul=draw(1.5,.6),tgt=w1[0]
       if(ul>0){const pts=[];const x1=left,x2=left+(lw[1])*ul;for(let x=x1;x<=x2;x+=10)pts.push([x,y1+sz*.52+5*S(x*.07)]);c.lineCap='round';path(pts,k,5)}
       const rg=draw(2.4,.8);if(rg>0){const cx=tgt.x+tgt.ww/2,cy=y1,rx=tgt.ww/2+26,ry=sz*.62,pts=[];for(let a=0;a<=rg*T*1.08;a+=.08)pts.push([cx+rx*(1+.04*S(a*5))*C(a-2.2),cy+ry*(1+.05*C(a*4))*S(a-2.2)]);c.lineCap='round';path(pts,'#ffd166',4)}
       const nt=draw(3.4,.5);if(nt>0){const nx=tgt.x+tgt.ww/2+40,ny=y1+sz*1.25;c.save();c.globalAlpha=nt*fade;path([[nx+150,ny],[nx+60,ny-6],[nx+18,ny-sz*.55]],'#ffd166',3);path([[nx+18,ny-sz*.55],[nx+22,ny-sz*.55+20],[nx+36,ny-sz*.55+8]],'#ffd166',3);c.font='italic '+font(30,600);c.fillStyle='#ffd166';c.textAlign='left';c.fillText('this part',nx+160,ny+2);c.restore()}}
      c.restore()
     }
     if(id===180){
      // Glitch type: RGB-split copies and displaced slices in bursts, with a jolt on each burst and calm in between.
      const s=items[0],sz=fit(s,190,840,900),base=cacheText('glitch-w',s,sz,900,pale),cy=cacheText('glitch-c',s,sz,900,'#29f0ff'),mg=cacheText('glitch-m',s,sz,900,'#ff2e88')
      const tick=floor(t*14),burst=rnd(floor(t*2.2))>.45&&fract(t*2.2)<.35,amt=(burst?1:.12)*(.5+f),jx=burst?(rnd(tick)-.5)*30*amt:0,jy=burst?(rnd(tick+1)-.5)*10*amt:0
      const put=(im,dx,dy,al=1)=>{c.globalAlpha=al;c.drawImage(im.im,-im.w/2+dx,-im.h/2+dy,im.w,im.h)}
      c.save();c.translate(jx,jy);c.globalCompositeOperation='lighter';put(cy,-10*amt-2,0,.85);put(mg,10*amt+2,0,.85);c.globalCompositeOperation='source-over'
      const sl=burst?9:0,hh=base.h
      if(!sl)put(base,0,0)
      else{let sy=0;for(let i=0;i<sl;i++){const bh=hh*(.06+.18*rnd(tick*3+i)),dx=(rnd(tick*5+i)-.5)*90*amt*(rnd(i+tick)>.4?1:0);c.globalAlpha=1;c.drawImage(base.im,0,sy*sc0,base.im.width,Math.min(bh*sc0,base.im.height-sy*sc0),-base.w/2+dx,-hh/2+sy,base.w,Math.min(bh,hh-sy));sy+=bh;if(sy>=hh)break}if(sy<hh)c.drawImage(base.im,0,sy*sc0,base.im.width,base.im.height-sy*sc0,-base.w/2,-hh/2+sy,base.w,hh-sy)}
      c.globalAlpha=1
      if(burst)for(let i=0;i<6;i++){const bx=(rnd(tick*7+i)-.5)*base.w,by=(rnd(tick*9+i)-.5)*hh,bw=30+120*rnd(i*3+tick),bh2=4+14*rnd(i+tick*2);box(bx,by,bw,bh2,0,i%2?k:'#ffffffcc')}
      c.restore()
      type(burst?'SIGNAL  ▮▮▯▯':'SIGNAL  ▮▮▮▮',0,hh/2+20,16,'#ffffff90',300,700)
     }
    }
    if(id>=193&&id<=204){
     // Interactions 2 (193–204). Pointer-driven; without a pointer each scene follows a demo path so previews and covers show the behaviour.
     const items=words.length?words:[text],PX=active?mx:300*S(t*.7),PY=active?my:140*S(t*1.13+.6),vx=(tx-x)*500,vy=(ty-y)*300
     const lt=(s,x0,y0,size,ink,limit,wt=700,align='left')=>{c.font=font(size,wt);c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x0,y0,limit)}
     if(id===193){
      // Tilt card: a payment-style card tilts toward the pointer in perspective, with parallax layers, holographic foil and a moving glare.
      const CW=440,CH=280,rx=-PY/300*.38*(.6+.8*f),ry=PX/500*.5*(.6+.8*f),D=1100
      const pr=(x0,y0,z0)=>{let X=x0*C(ry)+z0*S(ry),Z=-x0*S(ry)+z0*C(ry),Y=y0*C(rx)-Z*S(rx);Z=y0*S(rx)+Z*C(rx);const s=D/(D+Z);return [X*s,Y*s]}
      const face=z0=>{const p0=pr(-CW/2,-CH/2,z0),p1=pr(CW/2,-CH/2,z0),p2=pr(-CW/2,CH/2,z0);c.transform((p1[0]-p0[0])/CW,(p1[1]-p0[1])/CW,(p2[0]-p0[0])/CH,(p2[1]-p0[1])/CH,p0[0],p0[1])}
      c.save();c.translate(-PX*.06,40-PY*.04);c.scale(1,.25);glow(0,CH*1.6,CW*.62,'#000000aa');c.restore()
      c.save();face(0);c.beginPath();c.roundRect(0,0,CW,CH,22);c.save();c.clip()
      c.fillStyle=gradient(0,0,CW,CH,['#191628',k,'#241d3a']);c.fillRect(0,0,CW,CH)
      const sh=(ry*2+rx)*220;c.globalCompositeOperation='lighter';c.globalAlpha=.22;c.fillStyle=gradient(sh-100,0,sh+CW+100,CH,['#ff5fa2','#ffd166','#7fd8be','#5ad1e6','#b28cff','#ff5fa2']);c.fillRect(0,0,CW,CH);c.globalAlpha=1
      const gx=CW/2+PX*.7,gy=CH/2+PY*.7,gr=c.createRadialGradient(gx,gy,0,gx,gy,260);gr.addColorStop(0,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,CW,CH);c.globalCompositeOperation='source-over'
      c.restore();c.strokeStyle='#ffffff40';c.lineWidth=1.5;c.stroke();c.restore()
      c.save();face(26);box(34,92,62,46,9,gradient(34,92,96,138,['#f6e3a6','#c9a14a','#f2d58a']));for(let q=0;q<3;q++)path([[34,104+q*11],[96,104+q*11]],'#00000030',1);lt(items[1]||'•••• 4417',34,190,30,pale,360,600);c.restore()
      c.save();face(46);lt(items[0]||'Aurora Card',34,48,26,pale,300,800);disc(CW-62,CH-48,20,'#ff5fa2cc');disc(CW-38,CH-48,20,'#ffd166cc');c.restore()
     }
     if(id===194){
      // Googly eyes: blobby creatures track the pointer; pupils overshoot when it moves fast, they blink, and brows lift when you get close.
      const crew=[[-300,40,110,k,2],[0,-10,140,'#7fd8be',1],[290,50,100,'#ffd166',2]]
      crew.forEach(([cx,cy,R,col,n],ci)=>{const bob=8*S(t*2.2+ci*1.7),near=exp(-hypot(PX-cx,PY-cy)/260),sq=1+.05*S(t*4.4+ci)
       c.save();c.translate(cx,cy+bob);c.scale(sq,2-sq);c.beginPath();for(let q=0;q<=64;q++){const a=q/64*T,r=R*(1+.05*S(3*a+t*2+ci)+.03*S(5*a-t*3));q?c.lineTo(r*C(a),r*S(a)*.92):c.moveTo(r,0)}c.closePath();c.fillStyle=gradient(0,-R,0,R,[col,col,'#2a2340']);c.fill();c.restore()
       for(let e=0;e<n;e++){const ex=cx+(n>1?(e-.5)*R*.72:0),ey=cy+bob-R*.18,er=R*(n>1?.3:.42),pr=er*.48,dx=PX-ex,dy=PY-ey,d=hypot(dx,dy)||1,reach=min(er-pr-3,d*.18)
        let px2=ex+dx/d*reach-clamp(vx*.04*(.5+f),-er*.4,er*.4),py2=ey+dy/d*reach-clamp(vy*.04*(.5+f),-er*.4,er*.4);const back2=hypot(px2-ex,py2-ey);if(back2>er-pr-2){px2=ex+(px2-ex)/back2*(er-pr-2);py2=ey+(py2-ey)/back2*(er-pr-2)}
        disc(ex,ey,er+4,'#1a1428');disc(ex,ey,er,'#fbf8ff');disc(px2,py2,pr,'#151020');disc(px2-pr*.35,py2-pr*.35,pr*.28,'#ffffff')
        const bl=fract(t/3.3+ci*.31+e*.02),lid=bl<.06?S(bl/.06*PI):0;if(lid>0){c.save();c.beginPath();c.arc(ex,ey,er+1,0,T);c.clip();box(ex-er-2,ey-er-2,er*2+4,(er*2+4)*lid,0,col);c.restore()}
        path([[ex-er*.8,ey-er*(1.35+.35*near)],[ex+er*.6,ey-er*(1.45+.4*near)]],'#1a1428',5)}
       c.save();c.beginPath();c.ellipse(cx,cy+bob+R*.42,R*(.18+.12*near),R*(.06+.14*near),0,0,T);c.fillStyle='#1a1428';c.fill();c.restore()})
     }
     if(id===195){
      // Dot text: the word is sampled into dots that scatter away from the pointer, swirl, and spring home with a soft breathing wave.
      const word=items[0]||'HELLO',key=word+'|'+o.font+'|'+(o.weight||0)+'|'+(o.tracking||0)
      if(!canvas._dots2||canvas._dots2.key!==key){const cv=create();cv.width=900;cv.height=300;const g2=cv.getContext('2d',{willReadFrequently:true});let sz=230;g2.font=font(sz,900);const mw=g2.measureText(word).width;if(mw>860){sz*=860/mw;g2.font=font(sz,900)}g2.textAlign='center';g2.textBaseline='middle';g2.fillStyle='#fff';g2.fillText(word,450,150)
       const data=g2.getImageData(0,0,900,300).data,pts=[],st=9;for(let yy=0;yy<300;yy+=st)for(let xx=0;xx<900;xx+=st)if(data[(yy*900+xx)*4+3]>128)pts.push([xx-450,yy-150]);canvas._dots2={key,pts}}
      const pts=canvas._dots2.pts,R=110+120*f,calm=[],hot=[]
      pts.forEach(([hx,hy],i)=>{const dx=hx-PX,dy=hy-PY,d2=dx*dx+dy*dy,d=sqrt(d2)||1,push=R*R/(d2+R*R)*95,sw=push*.4,b=2.5*S(t*2+hx*.02+hy*.01)
       const X=hx+dx/d*push-dy/d*sw,Y=hy+dy/d*push+dx/d*sw+b;(push>12?hot:calm).push([X,Y,push])})
      c.beginPath();calm.forEach(([X,Y])=>{c.moveTo(X+3.4,Y);c.arc(X,Y,3.4,0,T)});c.fillStyle=pale;c.fill()
      c.beginPath();hot.forEach(([X,Y,pu])=>{const r=3.4+pu*.025;c.moveTo(X+r,Y);c.arc(X,Y,r,0,T)});c.fillStyle=k;c.fill()
     }
     if(id===196){
      // Glow cards: a feature grid whose borders and surfaces light up from a spotlight that follows the pointer.
      const names=items.length>=6?items:['Analytics','Automations','Security','Payments','Insights','Support'],cw2=270,ch2=160,gap=22
      for(let r=0;r<2;r++)for(let q=0;q<3;q++){const x0=-(3*cw2+2*gap)/2+q*(cw2+gap),y0=-(2*ch2+gap)/2+r*(ch2+gap),i=r*3+q
       c.beginPath();c.roundRect(x0,y0,cw2,ch2,18);c.fillStyle='#14131d';c.fill()
       const g1=c.createRadialGradient(PX,PY,0,PX,PY,220+160*f);g1.addColorStop(0,k+'40');g1.addColorStop(1,k+'00');c.fillStyle=g1;c.fill()
       const g2=c.createRadialGradient(PX,PY,0,PX,PY,260+160*f);g2.addColorStop(0,k);g2.addColorStop(.45,k+'77');g2.addColorStop(1,'#ffffff14');c.strokeStyle=g2;c.lineWidth=2.2;c.stroke()
       const near=exp(-hypot(PX-x0-cw2/2,PY-y0-ch2/2)/220);box(x0+22,y0+22,40,40,12,'#ffffff10',near>.4?k:'#ffffff26');disc(x0+42,y0+42,7+3*near,near>.4?k:'#ffffff70')
       lt(names[i],x0+22,y0+92,21,pale,cw2-44,700);box(x0+22,y0+116,cw2*.62,7,4,'#ffffff1c');box(x0+22,y0+132,cw2*.42,7,4,'#ffffff14')}
     }
     if(id===197){
      // Hover columns: a gallery of panels where the one under the pointer opens wide and the rest compress, with titles turning upright.
      const names=items.length>=5?items.slice(0,5):['Studio','Travel','Food','Music','Sport'],N=names.length,TW=900,TH=380,gap=8,hues=[hue0(k),hue0(k)+40,hue0(k)+90,hue0(k)+170,hue0(k)+240]
      function hue0(hex){const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255,M2=max(r,g,b),m2=min(r,g,b),d=M2-m2;if(!d)return 0;const hh=M2===r?((g-b)/d)%6:M2===g?(b-r)/d+2:(r-g)/d+4;return (hh*60+360)%360}
      const base=(TW-gap*(N-1))/N,wts=names.map((_,i)=>1+(2.2+2*f)*exp(-(((PX-(-TW/2+(i+.5)*(base+gap)))/150)**2))),sum=wts.reduce((a2,b2)=>a2+b2,0)
      let x0=-TW/2
      names.forEach((nm,i)=>{const cw2=wts[i]/sum*(TW-gap*(N-1)),open=clamp((cw2-base)/(base*1.4)),hcol=hues[i]%360
       c.save();c.beginPath();c.roundRect(x0,-TH/2,cw2,TH,16);c.clip();c.fillStyle=gradient(0,-TH/2,0,TH/2,['hsl('+hcol+',70%,68%)','hsl('+(hcol+30)%360+',55%,38%)','hsl('+(hcol+50)%360+',45%,16%)']);c.fillRect(x0,-TH/2,cw2,TH)
       for(let L=0;L<2;L++){const pts=[[x0,TH/2]];for(let xx=x0;xx<=x0+cw2+12;xx+=12)pts.push([xx,40+L*60+30*S(xx*.012+i+L*2)]);pts.push([x0+cw2,TH/2]);path(pts,'hsla('+(hcol+50)%360+',40%,'+(14-L*5)+'%,.85)',1,true)}
       disc(x0+cw2*.7,-TH/2+80,22+10*open,'rgba(255,248,230,.85)')
       c.save();c.globalAlpha=clamp(1-open*2.6);c.translate(x0+cw2/2,TH/2-30);c.rotate(-PI/2);lt(nm,0,0,26,pale,TH-60,800);c.restore()
       c.globalAlpha=clamp(open*2.2-.7);lt(nm,x0+28,TH/2-78,44,pale,cw2-56,800);lt('Explore →',x0+28,TH/2-38,17,'#ffffffcc',cw2-56,600);c.globalAlpha=1;c.restore();x0+=cw2+gap})
     }
     if(id===198){
      // Needle field: a grid of compass needles swings to point at the pointer; nearby needles grow and glow.
      // Spacing grows on tall canvases so the needle count stays near 320 whatever the shape.
      const st=max(floor(58-22*f),sqrt(w*h/320)),cn=[],cs=[]
      for(let gx=-w/2+st/2;gx<w/2;gx+=st)for(let gy=-h/2+st/2;gy<h/2;gy+=st){const dx=PX-gx,dy=PY-gy,d=hypot(dx,dy)||1,a=Math.atan2(dy,dx)+.12*S(t*3+gx*.03)*exp(-d/200),L=st*(.32+.25*exp(-d/260)),wd=L*.22,ca=C(a),sa=S(a)
       const tip=[gx+ca*L,gy+sa*L],tail=[gx-ca*L,gy-sa*L],l=[gx-sa*wd,gy+ca*wd],r=[gx+sa*wd,gy-ca*wd];(d<260?cn:cs).push([tip,l,r,tail])}
      c.beginPath();cs.forEach(([tp,l,r,tl])=>{c.moveTo(...tl);c.lineTo(...l);c.lineTo(...r);c.closePath()});c.fillStyle='#ffffff30';c.fill()
      c.beginPath();cs.forEach(([tp,l,r])=>{c.moveTo(...tp);c.lineTo(...l);c.lineTo(...r);c.closePath()});c.fillStyle='#ffffff70';c.fill()
      c.beginPath();cn.forEach(([tp,l,r,tl])=>{c.moveTo(...tl);c.lineTo(...l);c.lineTo(...r);c.closePath()});c.fillStyle=pale;c.fill()
      c.beginPath();cn.forEach(([tp,l,r])=>{c.moveTo(...tp);c.lineTo(...l);c.lineTo(...r);c.closePath()});c.fillStyle=k;c.fill()
      glow(PX,PY,60,k+'66');disc(PX,PY,6,pale)
     }
     if(id===199){
      // Elastic divider: the rule under a heading stretches toward the pointer like a band and snaps back with a ring-out when it is let go.
      const Y0=40,L=420,near=exp(-(((PY-Y0)/130)**2)),pull=clamp(PY-Y0,-150,150)*near*(active?1:.85),ring=active?0:28*S(t*6.5)*exp(-fract(t*.5)*4)*(.5+f)
      lt(items[0]||'Stretch the line',0,-80,62,pale,860,800,'center')
      const pts=[];for(let i=0;i<=80;i++){const xx=-L+i*2*L/80,u=i/80,shape=exp(-(((xx-clamp(PX,-L,L))/(120+120*f))**2))*(1-abs(2*u-1)**6);pts.push([xx,Y0+(pull+ring*S(u*PI))*shape])}
      c.save();c.lineCap='round';c.globalAlpha=.25;path(pts,k,14);c.globalAlpha=1;path(pts,gradient(-L,0,L,0,[pale,k,pale]),4);c.restore()
      disc(-L,Y0,8,pale);disc(L,Y0,8,pale);const bead=pts[Math.round(clamp((PX+L)/(2*L))*80)];disc(bead[0],bead[1],10,k);disc(bead[0],bead[1],4,pale)
      lt('Pull it, then let go',0,Y0+110,18,'#ffffff90',600,600,'center')
     }
     if(id===200){
      // Floating UI: dashboard cards at different depths drift against each other with the pointer; shadows slide the other way.
      const card=(z,x0,y0,cw2,ch2,draw)=>{const ox=PX*z*.0016*(.6+.8*f),oy=PY*z*.0016*(.6+.8*f);c.save();c.translate(x0+ox,y0+oy);c.save();c.globalAlpha=.35;box(-cw2/2-ox*.4+10,-ch2/2-oy*.4+18,cw2,ch2,18,'#000');c.restore();box(-cw2/2,-ch2/2,cw2,ch2,18,'#181726','#ffffff22');draw(cw2,ch2);c.restore()}
      card(10,-40,0,560,330,(cw2,ch2)=>{lt('Revenue',-cw2/2+28,-ch2/2+36,20,'#ffffffb0',200,600);lt('£'+Math.round(184+6*S(t)).toLocaleString('en-GB')+'k',-cw2/2+28,-ch2/2+74,40,pale,300,800)
       const pts=[],q=clamp(fract(t*.16)*1.6);for(let i=0;i<=40*q;i++){const xx=-cw2/2+28+i*(cw2-56)/40;pts.push([xx,80-60*S(i*.25)*.5-i*2.6+10*S(i*.7)])}path(pts,k,3);if(pts.length){const l=pts[pts.length-1];disc(l[0],l[1],6,pale)}for(let g=0;g<4;g++)path([[-cw2/2+28,120-g*45],[cw2/2-28,120-g*45]],'#ffffff10',1)})
      card(60,260,-120,220,120,(cw2,ch2)=>{lt('Conversion',-cw2/2+20,-24,16,'#ffffffb0',180,600);lt('+24%',-cw2/2+20,14,34,k,180,800)})
      card(110,-310,130,250,90,(cw2,ch2)=>{disc(-cw2/2+36,0,18,'#ff84af');lt('New order · £42',-cw2/2+66,-10,16,pale,170,700);lt('just now',-cw2/2+66,14,13,'#ffffff80',170,500)})
      card(150,280,140,180,110,(cw2,ch2)=>{for(let i=0;i<4;i++)disc(-50+i*26,-10,16,['#7fd8be','#ffd166','#91bdff',k][i]);lt('12 online',-cw2/2+20,32,15,'#ffffffb0',150,600)})
     }
     if(id===201){
      // Dial control: a knob turns to face the pointer, ticks light up to the value, and the readout counts with it.
      const ang=Math.atan2(PY,PX)+PI/2,a2=((ang+PI)%T+T)%T-PI,lim=PI*.75,th=clamp(a2,-lim,lim),val=Math.round((th+lim)/(2*lim)*100),N=floor(24+24*f)
      for(let i=0;i<=N;i++){const an=-lim+i/N*2*lim-PI/2,on=i/N<=val/100,r0=180,r1=on?212:200;path([[r0*C(an),r0*S(an)],[r1*C(an),r1*S(an)]],on?k:'#ffffff30',on?4:2)}
      c.beginPath();c.arc(0,0,150,-lim-PI/2,th-PI/2);c.strokeStyle=k+'55';c.lineWidth=10;c.lineCap='round';c.stroke()
      disc(4,10,132,'#00000060');disc(0,0,130,gradient(-90,-130,90,130,['#3a3950','#1b1a26']));for(let i=0;i<40;i++){const an=i/40*T+th;path([[118*C(an),118*S(an)],[128*C(an),128*S(an)]],'#ffffff18',2)}
      const ia=th-PI/2;disc(92*C(ia),92*S(ia),9,k);glow(92*C(ia),92*S(ia),30,k+'88')
      type(String(val),0,-6,64,pale,200,800);type(items[0]||'Volume',0,44,17,'#ffffff90',200,600)
     }
     if(id===202){
      // Dock magnify: app icons swell as the pointer passes, neighbours make room, and one icon bounces like it is launching.
      const N=9,base=64,dockY=170,near=exp(-(((PY-dockY)/200)**2)),cols=['#ff5fa2','#ffd166','#7fd8be','#5ad1e6','#b28cff','#ff9c59','#91bdff',k,'#e8c27a'],launch=floor(t/2.2)%N,lp=fract(t/2.2)
      const sc=Array.from({length:N},(_,i)=>1+(.9+.9*f)*near*exp(-(((PX-(i-(N-1)/2)*(base+14))/120)**2))),ws=sc.map(s=>s*base+14),tot=ws.reduce((a2,b2)=>a2+b2,0)
      box(-tot/2-16,dockY-8,tot+32,base+22,24,'#ffffff14','#ffffff26')
      let xx=-tot/2,big=0;sc.forEach((s,i)=>{if(s>sc[big])big=i})
      sc.forEach((s,i)=>{const sz=s*base,cx=xx+ws[i]/2,hop=i===launch&&!active?abs(S(lp*PI*3))*40*exp(-lp*2):0,y0=dockY+base-sz-hop
       box(cx-sz/2,y0,sz,sz,sz*.24,gradient(0,y0,0,y0+sz,[cols[i],'#2a2340']));c.save();c.globalAlpha=.85;if(i%3===0)disc(cx,y0+sz/2,sz*.22,'#ffffffcc');else if(i%3===1)box(cx-sz*.2,y0+sz*.3,sz*.4,sz*.4,sz*.08,'#ffffffcc');else path([[cx,y0+sz*.25],[cx+sz*.22,y0+sz*.7],[cx-sz*.22,y0+sz*.7]],'#ffffffcc',1,true);c.restore()
       if(i===launch&&!active)disc(cx,dockY+base+12,3,pale);xx+=ws[i]})
      if(near>.3&&sc[big]>1.4){let bx=-tot/2;for(let i=0;i<big;i++)bx+=ws[i];bx+=ws[big]/2;const lab=(items[big]||['Mail','Notes','Maps','Music','Photos','Shop','Chat','Studio','Files'][big]);box(bx-60,dockY+base-sc[big]*base-50,120,32,10,'#000000b0');type(lab,bx,dockY+base-sc[big]*base-34,15,pale,110,600)}
     }
     if(id===203){
      // Liquid trail: a tapering liquid tube follows the pointer's real path, with a glossy highlight and drips off the tail.
      const trail=historyPoints.length&&active?historyPoints:Array.from({length:42},(_,i)=>[300*S(t*.9-i*.05),150*S(t*1.4-i*.075)]),N=trail.length,th=26+30*f
      c.save();c.lineCap='round';c.lineJoin='round'
      for(let i=N-1;i>0;i--){const q=1-i/N;path([trail[i-1],trail[i]],k,th*q*2)}
      for(let i=N-1;i>0;i--){const q=1-i/N;path([[trail[i-1][0]-th*q*.25,trail[i-1][1]-th*q*.3],[trail[i][0]-th*q*.25,trail[i][1]-th*q*.3]],'#ffffff40',th*q*.45)}
      c.restore();disc(trail[0][0],trail[0][1],th*1.05,k);disc(trail[0][0]-th*.3,trail[0][1]-th*.35,th*.28,'#ffffffaa')
      for(let d=0;d<4;d++){const i=floor(N*(.4+.15*d)),p0=trail[min(N-1,i)],ph=fract(t*.8+d*.27);if(p0)disc(p0[0],p0[1]+ph*120,6*(1-ph)*(1-i/N)+2,k)}
     }
     if(id===204){
      // Magnetic list: menu rows lean toward the pointer, the closest row lights up, spreads its letters and slides in an arrow.
      const names=items.length>=3?items.slice(0,6):['Work','Studio','Journal','Shop','Contact'],N=names.length,rh=96,top=-(N-1)*rh/2
      names.forEach((nm,i)=>{const y0=top+i*rh,wgt=exp(-(((PY-y0)/(46+20*f))**2)),xs=-380+PX*.08*wgt+26*wgt
       path([[-400,y0+rh/2],[400,y0+rh/2]],'#ffffff14',1)
       c.save();c.globalAlpha=.35+.65*max(wgt,.0);c.font=font(64,800);let xx=xs;[...nm].forEach((ch,j)=>{const cw2=c.measureText(ch).width,pull=wgt*exp(-abs(xx-PX)/200)*12;lt(ch,xx,y0-pull*.4,64,wgt>.5?k:pale,200,800);xx+=cw2+wgt*6});c.restore()
       c.save();c.globalAlpha=wgt;lt('→',xs-96+30*wgt,y0,50,k,80,700);lt('0'+(i+1),340,y0,18,'#ffffff90',60,600);c.restore()})
     }
    }
    if(id>=205&&id<=214){
     // Surreal hero backgrounds use analytic motion and bounded offscreen buffers.
     const hx=hh=>[1,3,5].map(z=>parseInt(hh.slice(z,z+2),16))
     const mx2=(a,b,q)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*q).toString(16).padStart(2,'0')).join('')}
     const rot=(hh,deg,s2=1,l2=0)=>{let [r,g,b]=hx(hh).map(v=>v/255);const M=max(r,g,b),n=min(r,g,b),d=M-n;let H=0,L=(M+n)/2,Sa=d?d/(1-abs(2*L-1)):0
      if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4
      H=(H*60+deg+360)%360;Sa=clamp(Sa*s2);L=clamp(L+l2);const A=Sa*min(L,1-L),q=n2=>{const kk=(n2+H/30)%12;return L-A*max(-1,min(kk-3,9-kk,1))}
      return '#'+[q(0),q(8),q(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
     const gl2=(x,y,r,col,a)=>{const g2=c.createRadialGradient(x,y,0,x,y,r);g2.addColorStop(0,col+a);g2.addColorStop(1,col+'00');c.fillStyle=g2;c.fillRect(x-r,y-r,r*2,r*2)}
     const PX=active?mx:0,PY=active?my:0,bufferSide=v=>clamp(floor(v),1,176)
     if(id===205){
      const size=min(w,h),light=t*.32+PX*.003
      c.fillStyle=gradient(0,-h/2,w/2,h/2,['#271527',rot(k,0,.78,.15),k]);c.fillRect(-w/2,-h/2,w,h)
      c.save();c.scale(size/610,size/610);c.rotate(-.08+.05*S(t*.35)+PY*.0003)
      disc(-170,-105,157,mx2(k,'#fff7d9',.54))
      const side=225,depth=74,steps=8+floor(f*10)
      for(let tier=3;tier>=0;tier--){
       const turn=tier*PI/2
       c.save();c.rotate(turn)
       for(let j=0;j<steps;j++){
        const x0=-side+j*side*2/steps,x1=x0+side*2/steps,y0=-side+(j/steps)*98
        const top=mx2(k,'#fff7e7',clamp(.4+.29*C(light-turn)+.06*S(j+t)))
        path([[x0,y0],[x1,y0],[x1+depth,y0-44],[x0+depth,y0-44]],top,1,true)
        path([[x0,y0],[x1,y0],[x1,y0+55],[x0,y0+55]],mx2(k,'#351b32',.45+.2*S(light-turn)),1,true)
        path([[x1,y0],[x1+depth,y0-44],[x1+depth,y0+11],[x1,y0+55]],mx2(k,'#351b32',.7),1,true)
        path([[x0,y0+.5],[x1,y0+.5]],'#fff1d877',1)
       }
       c.restore()
      }
      c.restore()
     }
     if(id===206){
      const horizon=PY*.13+22*S(t*.42),door=min(h*.67,w*.48),count=7
      c.fillStyle=gradient(0,-h/2,0,h/2,['#0c2931',mx2('#29565e',k,.55),'#0b282a']);c.fillRect(-w/2,-h/2,w,h)
      c.fillStyle=gradient(0,horizon,0,h/2,[mx2('#144043',k,.5),'#061e23']);c.fillRect(-w/2,horizon,w,h)
      for(let n=1;n<=13;n++){const y0=horizon+(h/2-horizon)*(n/13)**2;path([[-w/2,y0],[w/2,y0]],'#dafff020',1)}
      for(let n=-8;n<=8;n++)path([[PX*.13,horizon],[n*w/8,h/2]],'#c0f7db26',1)
      for(let j=count-1;j>=0;j--){
       const d=1-j*.119,x0=(j-3)*door*.26+door*.22*S(t*.48+j)+PX*.16*(1-d),y0=horizon+(h*.29)*d,hh=door*d,ww=hh*.49
       const opening=.32+.61*(.5+.5*S(t*.55+j*.8+f))
       const sky=rot(k,32+j*39,.85,.10)
       c.save();c.translate(x0,y0)
       c.fillStyle='#09171e99';c.beginPath();c.ellipse(ww*.25,6,ww*.93,hh*.07,0,0,T);c.fill()
       c.save();c.beginPath();c.rect(-ww/2,-hh,ww,hh);c.clip()
       c.fillStyle=gradient(0,-hh,0,0,[rot(sky,-30,.8,-.18),sky,'#fff0cc']);c.fillRect(-ww/2,-hh,ww,hh)
       disc(ww*.14,-hh*.68,hh*.12,'#fff5d9')
       for(let q=0;q<3;q++){
        const ridge=[[-ww/2,0]]
        for(let a=0;a<=24;a++)ridge.push([ww*(a/24-.5),-hh*(.25-q*.06+.11*S(a*.19+j+q)+.06*S(a*.64+q))])
        ridge.push([ww/2,0]);path(ridge,mx2(sky,'#102d3a',.37+q*.18),1,true)
       }
       c.restore()
       const hinge=-ww/2,edge=hinge-ww*opening*.78
       path([[hinge,0],[hinge,-hh],[edge,-hh*(.90+.11*opening)],[edge,-hh*.05]],mx2('#113b44',k,.25+opening*.25),1,true)
       path([[hinge,-hh],[ww/2,-hh],[ww/2,0]],'#e2f8d9',max(2,d*5))
       disc(edge+(hinge-edge)*.24,-hh*.48,max(1,4*d),'#ffdf9c')
       c.restore()
      }
     }
     if(id===207){
      // Hollow City: a city built on the inside of a ring, every tower pointing at one small sun. The ring turns slowly, windows blink in dashed columns, and rails of light cross the void.
      const R=min(h*.56,w*.47),N=floor(54+26*f),rot0=t*.045,sx=PX*.06,sy=PY*.06,warm=mx2(k,'#fff1d6',.72)
      const sky=c.createRadialGradient(sx,sy,0,0,0,hypot(w,h)*.6);sky.addColorStop(0,mx2('#1a1230',k,.5));sky.addColorStop(.35,mx2('#0c0918',k,.2));sky.addColorStop(1,'#04030a');c.fillStyle=sky;c.fillRect(-w/2,-h/2,w,h)
      // crepuscular rays through the gaps
      c.save();c.globalCompositeOperation='lighter';c.translate(sx,sy)
      for(let i=0;i<N;i++){const a=(i+.5)/N*T+rot0,wd=T/N*.16;c.fillStyle=warm+'0e';c.beginPath();c.moveTo(0,0);c.lineTo(C(a-wd)*R*1.05,S(a-wd)*R*1.05);c.lineTo(C(a+wd)*R*1.05,S(a+wd)*R*1.05);c.fill()}
      c.restore()
      // ground ring
      c.save();c.lineWidth=70;c.strokeStyle='#07060e';c.beginPath();c.arc(0,0,R+35,0,T);c.stroke()
      c.lineWidth=1.2;for(let q=0;q<5;q++){c.strokeStyle=warm+(q%2?'30':'18');c.beginPath();c.arc(0,0,R+8+q*12,0,T);c.stroke()}
      c.restore()
      // towers, drawn far side first so near ones overlap
      for(let i=0;i<N;i++){
       const a=(i+.5)/N*T+rot0,hh2=70+150*(.3+.7*rnd(i*3.1))*(.55+.45*S(a*3+i)*S(a*3+i)),wa=T/N*(.3+.18*rnd(i*7)),top=R-hh2,notch=.5+.5*rnd(i*11)
       const lit=hx(warm),face=.5+.5*C(a-Math.atan2(sy,sx||1))
       const g=c.createLinearGradient(C(a)*R,S(a)*R,C(a)*top,S(a)*top);g.addColorStop(0,'#0b0a16');g.addColorStop(1,mx2('#14102a',k,.28*(.4+.6*rnd(i))))
       c.fillStyle=g;c.beginPath()
       c.moveTo(C(a-wa)*R,S(a-wa)*R);c.lineTo(C(a-wa*.8)*top,S(a-wa*.8)*top)
       if(notch>.62){const m=top+hh2*.12;c.lineTo(C(a-wa*.4)*m,S(a-wa*.4)*m);c.lineTo(C(a-wa*.4)*top+C(a)*0,S(a-wa*.4)*(top-10));c.lineTo(C(a+wa*.4)*(top-10),S(a+wa*.4)*(top-10));c.lineTo(C(a+wa*.4)*m,S(a+wa*.4)*m)}
       c.lineTo(C(a+wa*.8)*top,S(a+wa*.8)*top);c.lineTo(C(a+wa)*R,S(a+wa)*R);c.closePath();c.fill()
       // sun-facing rim
       c.strokeStyle=warm+'55';c.lineWidth=1.2;c.beginPath();c.moveTo(C(a-wa*.8)*top,S(a-wa*.8)*top);c.lineTo(C(a-wa)*R,S(a-wa)*R);c.stroke()
       // windows: dashed radial columns
       const cols=2+(rnd(i*13)*3|0),on=rnd(i*17)>.12
       if(on){c.setLineDash([2.2,6.5]);c.lineWidth=2.4
        for(let q=0;q<cols;q++){const aa=a+wa*(-.55+1.1*(q+.5)/cols),flick=.5+.5*S(t*(.3+rnd(i*5+q))+i*3+q),warmer=(i+q)%5===0
         c.strokeStyle=(warmer?'#ffd9a0':warm)+(flick>.35?'cc':'44');c.lineDashOffset=-rnd(i*3+q)*9;c.beginPath();c.moveTo(C(aa)*(R-8),S(aa)*(R-8));c.lineTo(C(aa)*(top+10),S(aa)*(top+10));c.stroke()}
        c.setLineDash([])}
       // aerials
       if(notch>.82){c.strokeStyle=warm+'88';c.lineWidth=1.2;c.beginPath();c.moveTo(C(a)*top,S(a)*top);c.lineTo(C(a)*(top-26),S(a)*(top-26));c.stroke()}
      }
      // rails of light crossing the void with a car running on each
      c.save();c.lineWidth=1.2
      for(let i=0;i<5;i++){const a1=rnd(i*3)*T+rot0,a2=a1+1.2+rnd(i*5)*1.6,r1=R-90-rnd(i)*70,r2=R-90-rnd(i*9)*70,x1=C(a1)*r1,y1=S(a1)*r1,x2=C(a2)*r2,y2=S(a2)*r2,cxp=(x1+x2)*.28,cyp=(y1+y2)*.28
       c.strokeStyle=warm+'30';c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(cxp,cyp,x2,y2);c.stroke()
       const u=fract(t*.07*(1+rnd(i))+rnd(i*7)),px=(1-u)*(1-u)*x1+2*(1-u)*u*cxp+u*u*x2,py=(1-u)*(1-u)*y1+2*(1-u)*u*cyp+u*u*y2;gl2(px,py,14,warm,'88');disc(px,py,2.2,'#fff')}
      c.restore()
      // the sun
      c.save();c.translate(sx,sy);gl2(0,0,R*.62,warm,'33');gl2(0,0,R*.22,warm,'88');disc(0,0,13+3*S(t*.7),'#fff7e8');c.restore()
      c.fillStyle=gradient(0,-h/2,0,h/2,['#04030a55','#0000','#04030a55']);c.fillRect(-w/2,-h/2,w,h)
     }
     if(id===210){
      const vx=PX*.17+34*S(t*.32),vy=PY*.12-18,range=hypot(w,h),step=1.39+f*.28
      c.fillStyle=gradient(0,-h/2,0,h/2,['#130d1d','#4e3036','#120b19']);c.fillRect(-w/2,-h/2,w,h)
      gl2(vx,vy,min(w,h)*.48,k,'88')
      const colors=[k,'#aa5350','#416775','#6f577e','#bb8b60','#e6c8a0']
      const travel=t*.34,offset=fract(travel),cycle=floor(travel)
      for(let j=0;j<12;j++){
       const depth=range*.013*step**(j+offset),next=depth*step,seed=j-cycle,fade=clamp((range-next)/(range*.23))
       if(!fade)continue
       c.save();c.translate(vx,vy);c.rotate(.22*Math.log(depth/40)+.13*S(t*.44)+PX*.00032)
       c.globalAlpha=fade
       for(let side=0;side<4;side++){
        c.save();c.rotate(side*PI/2)
        path([[-depth,-depth],[depth,-depth],[next,-next],[-next,-next]],mx2('#1b1121',k,.16+side*.036),1,true)
        const volumes=16
        for(let n=0;n<volumes;n++){
         const a=n/volumes*2-1,b=a+1.78/volumes,book=rnd(seed*49+n*19+side*249)
         const inset=depth+(next-depth)*(.12+.37*book),col=colors[floor(book*colors.length)]
         path([[a*inset,-inset],[b*inset,-inset],[b*next,-next],[a*next,-next]],mx2('#332131',col,.69),1,true)
         if(next>75)path([[a*inset,-inset],[b*inset,-inset]],mx2(col,'#fff0c4',.43),1.1)
        }
        path([[-next,-next],[next,-next]],mx2(k,'#321923',.52),max(1,next*.021))
        c.restore()
       }
       c.restore()
      }
      disc(vx,vy,6,'#fff1c5')
     }
     if(id===208){
      // Moiré Tunnel: two ring grids and two counter-rotating spoke fans, each simple on its own. Where they overlap, hyperbolic fringes seem to open a tunnel that breathes.
      const R=hypot(w,h)*.62,n=floor(30+16*f),sp=R/n,sh=60+110*f,ax=sh*S(t*.31)+PX*.25,ay=sh*.55*C(t*.23)+PY*.2,bx=-sh*S(t*.27+1)-PX*.25,by=-sh*.55*S(t*.19)-PY*.2
      c.fillStyle=mx2('#07060e',k,.07);c.fillRect(-w/2,-h/2,w,h)
      c.save();c.globalCompositeOperation='lighter';c.lineCap='butt'
      const rings=(cx,cy,col,ph)=>{c.strokeStyle=col;c.beginPath();for(let i=1;i<=n+4;i++){const r=(i+fract(ph))*sp;c.moveTo(cx+r,cy);c.arc(cx,cy,r,0,T)};c.lineWidth=sp*.46;c.stroke()}
      rings(ax,ay,mx2('#000000','#f4ecff',.6),t*.12);rings(bx,by,mx2('#000000',k,.9),-t*.1+.5)
      const m=36,ang=t*.04
      const fan=(dir,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<m;i++){const a=i/m*T+dir*ang,a2=a+T/m*.36;c.moveTo(0,0);c.lineTo(C(a)*R,S(a)*R);c.lineTo(C(a2)*R,S(a2)*R)};c.fill()}
      fan(1,mx2('#000000',rot(k,-60,1,.05),.16))
      c.restore()
      c.save();gl2(0,0,min(w,h)*.5,mx2(k,'#ffffff',.2),'44');c.restore()
      const vg=c.createRadialGradient(0,0,min(w,h)*.3,0,0,hypot(w,h)*.55);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#06050cdd');c.fillStyle=vg;c.fillRect(-w/2,-h/2,w,h)
     }
     if(id===209){
      // Rorschach Bloom: a mirrored ink blot that never repeats. A warped field is folded on the vertical axis, thresholded into ink, and a second band of tint bleeds from its edge.
      const BW=bufferSide(86*sqrt(w/h)),BH=bufferSide(86*sqrt(h/w));let b=canvas._ink
      if(!b||b.width!==BW||b.height!==BH){b=canvas._ink=create();b.width=BW;b.height=BH;canvas._inkD=b.getContext('2d').createImageData(BW,BH)}
      const qk=floor(t*30)+'|'+BW+'|'+BH+'|'+k+'|'+f+'|'+PX+'|'+PY,d=canvas._inkD.data,P2=hx(mx2('#f1ece2',k,.1)),I=hx('#0d0b14'),A=hx(mx2(rot(k,-12,1,-.05),'#000000',.12)),sc=3.6+f*1.2,tt=t*.16+PX*.0016+PY*.0012
      if(canvas._inkK!==qk){canvas._inkK=qk
      for(let j=0,q=0;j<BH;j++)for(let i=0;i<BW;i++,q+=4){
       const x0=(i/BW-.5)*sc*(w/h>1?w/h:1)*.9,y0=(j/BH-.5)*sc*(w/h>1?1:h/w),ux=abs(x0)
       const wx=ux+.32*S(y0*2.3+tt*1.7)+.2*S(y0*5.1-tt*2.3+ux*1.7),wy=y0+.3*C(ux*2.7+tt*1.3)+.15*S(ux*6.1+y0*2.2+tt*1.9)
       const n1=S(wx*3.1+S(wy*2.4+tt)*1.6)*C(wy*3.3-wx*.9+tt*.7)+.5*S(wx*7.3+wy*5.1-tt*1.2)+.34*S(wy*13+wx*4)+.2*S(wx*27-wy*19+tt),r2=hypot(x0,y0*1.15)
       const field=n1+1.35-r2*.78-ux*.12
       const ink=clamp((field-.35)*11),bleed=clamp((field-.05)*6)*(1-ink)
       let r=P2[0],g=P2[1],bb=P2[2]
       r+=(A[0]-r)*bleed*.9;g+=(A[1]-g)*bleed*.9;bb+=(A[2]-bb)*bleed*.9
       r+=(I[0]-r)*ink;g+=(I[1]-g)*ink;bb+=(I[2]-bb)*ink
       d[q]=r;d[q+1]=g;d[q+2]=bb;d[q+3]=255}
      b.getContext('2d').putImageData(canvas._inkD,0,0)}
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(b,-w/2,-h/2,w,h)
      // paper tooth and a faint fold line
      c.globalAlpha=.07;c.fillStyle='#000';for(let i=0;i<60;i++){const y0=-h/2+rnd(i)*h;c.fillRect(-w/2,y0,w,1)};c.globalAlpha=.08;c.fillRect(-.6,-h/2,1.2,h);c.globalAlpha=1
     }
     if(id===211){
      // Shard Sky: the sky has been cut into glass shards and every shard is a different hour. Cells are clipped Voronoi polygons that drift apart and back, each lit by its own sun, moon or aurora.
      const n=9+floor(5*f),pts=[],R0=hypot(w,h)
      for(let i=0;i<n;i++){const a=rnd(i*3.7)*T+t*.03*(i%2?1:-1),rr=.15+.42*rnd(i*5.1+2)
       pts.push([ (w*rr*1.05)*C(a)+30*S(t*.2+i)+(active?PX*.04*(i%3-1):0),(h*rr*1.0)*S(a*1.3)+24*C(t*.17+i*2)+(active?PY*.04*(i%3-1):0)])}
      c.fillStyle='#05040a';c.fillRect(-w/2,-h/2,w,h)
      const hours=[['#1a1240','#6b3a8f',k],['#12315f','#4aa3df','#bfe9ff'],['#ff7a45','#ffb27a','#ffe9c4'],['#04060f','#0f1e3f','#2b5a8a'],['#2a0d3a','#c43a7a','#ffb36b'],['#0a2a2a','#1fa58a','#baffd8']]
      c.lineJoin='round'
      for(let i=0;i<n;i++){
       let poly=[[-R0,-R0],[R0,-R0],[R0,R0],[-R0,R0]]
       for(let j=0;j<n;j++){if(j===i)continue
        const mxp=(pts[i][0]+pts[j][0])/2,myp=(pts[i][1]+pts[j][1])/2,nx=pts[j][0]-pts[i][0],ny=pts[j][1]-pts[i][1],out=[]
        for(let q=0;q<poly.length;q++){const A=poly[q],B=poly[(q+1)%poly.length],da=(A[0]-mxp)*nx+(A[1]-myp)*ny,db=(B[0]-mxp)*nx+(B[1]-myp)*ny
         if(da<=0)out.push(A)
         if((da<=0)!==(db<=0)){const s2=da/(da-db);out.push([A[0]+(B[0]-A[0])*s2,A[1]+(B[1]-A[1])*s2])}}
        poly=out;if(poly.length<3)break}
       if(poly.length<3)continue
       // shrink slightly toward the site so seams open and close
       const gap=3+5*(.5+.5*S(t*.4+i*1.9)),hr=hours[i%hours.length]
       const mid=poly.reduce((a2,v)=>[a2[0]+v[0]/poly.length,a2[1]+v[1]/poly.length],[0,0])
       const pp=poly.map(v=>{const dx=v[0]-mid[0],dy=v[1]-mid[1],l=hypot(dx,dy)||1,s2=max(0,1-gap/l);return [mid[0]+dx*s2,mid[1]+dy*s2]})
       c.save();c.beginPath();pp.forEach(([a2,b2],q)=>q?c.lineTo(a2,b2):c.moveTo(a2,b2));c.closePath();c.clip()
       const par=(.3+.2*(i%3))*.1,ox=PX*par*.2,oy=PY*par*.1,ang2=.35*S(t*.08+i)
       c.save();c.translate(mid[0]+ox,mid[1]+oy);c.rotate(ang2)
       c.fillStyle=gradient(0,-R0*.4,0,R0*.4,[mx2(hr[0],k,.12),hr[1],i%4===2?mx2(hr[2],k,.2):hr[1]]);c.fillRect(-R0,-R0,R0*2,R0*2)
       const kind=i%hours.length
       if(kind===3||kind===0){for(let q=0;q<26;q++)disc((rnd(i*31+q)-.5)*520,(rnd(i*17+q*3)-.5)*420,.7+rnd(q+i)*1.3,'#ffffff'+(q%3?'66':'cc'))}
       if(kind===5){c.globalCompositeOperation='lighter';for(let q=0;q<5;q++){const y0=-90+q*34+20*S(t*.5+q+i),g=c.createLinearGradient(0,y0-60,0,y0+60);g.addColorStop(0,'#0000');g.addColorStop(.5,mx2('#000000',q%2?'#6affd0':'#6ab4ff',.34));g.addColorStop(1,'#0000');c.fillStyle=g;c.beginPath();for(let x2=-300;x2<=300;x2+=30)c.lineTo(x2,y0+40*S(x2*.01+t*.4+q)+10*S(x2*.04-t*.7));for(let x2=300;x2>=-300;x2-=30)c.lineTo(x2,y0+90+40*S(x2*.01+t*.4+q)+10*S(x2*.04-t*.7));c.fill()};c.globalCompositeOperation='source-over'}
       const bx=(rnd(i*9)-.5)*180,by=(rnd(i*13)-.7)*130+16*S(t*.3+i)
       if(kind!==5){gl2(bx,by,150,kind===3?'#cfe4ff':'#fff1d0','66');disc(bx,by,kind===3?24:34+8*(i%3),kind===3?'#e9f2ff':'#fff6e0')}
       if(kind===1||kind===2||kind===4){c.fillStyle='#ffffff';c.globalAlpha=.22;for(let q=0;q<4;q++){const cx=(rnd(i*5+q)-.5)*420+40*S(t*.1+q),cy=70+q*28;c.beginPath();c.ellipse(cx,cy,90+30*rnd(q),12+6*rnd(q+4),0,0,T);c.fill()};c.globalAlpha=1}
       c.restore()
       c.restore()
       c.beginPath();pp.forEach(([a2,b2],q)=>q?c.lineTo(a2,b2):c.moveTo(a2,b2));c.closePath();c.strokeStyle='#ffffff2e';c.lineWidth=1.4;c.stroke()
      }
      c.fillStyle=gradient(0,-h/2,0,h/2,['#05040a55','#0000','#05040a88']);c.fillRect(-w/2,-h/2,w,h)
     }
     if(id===212){
      // Three Suns: three coloured lights circle a field of pillars. Each pillar casts three shadows, and wherever shadows overlap the floor shows the colour of the light that is still reaching it.
      const lw=Math.ceil(W*.5),lh=Math.ceil(H*.5);let L=canvas._suns
      if(!L||L.width!==lw||L.height!==lh){L=canvas._suns=create();L.width=lw;L.height=lh}
      const lx=L.getContext('2d'),np=7+floor(3*f),K3=hx(k),H3=Math.atan2(1.7320508*(K3[1]-K3[2]),2*K3[0]-K3[1]-K3[2])*180/PI,lights=[0,120,240].map(o3=>'hsl('+(H3+o3)+',100%,50%)'),RR=min(w,h)*.5
      const pil=[];for(let i=0;i<np;i++){const a=i/np*T+t*.05*(i%2?1:-1)+rnd(i)*.8,rr=(.18+.5*rnd(i*3+2))*min(w*.5,h*.9),px=C(a)*rr*(w/h>1.2?1.5:1),py=S(a)*rr*.8;pil.push([px,py,15+12*rnd(i*5),.7+.9*rnd(i*7)])}
      if(active)pil.push([clamp(PX,-w/2,w/2),clamp(PY,-h/2,h/2),20,1.1])
      c.fillStyle='#07060b';c.fillRect(-w/2,-h/2,w,h)
      // sundial floor: concentric rings and ticks
      c.strokeStyle='#ffffff';c.lineWidth=1.2;c.globalAlpha=.1
      for(let i=1;i<7;i++){c.beginPath();c.arc(0,0,RR*i*.2,0,T);c.stroke()}
      for(let i=0;i<48;i++){const a=i/48*T,r1=RR*.96,r2=RR*(i%4?1.02:1.08);c.beginPath();c.moveTo(C(a)*r1,S(a)*r1);c.lineTo(C(a)*r2,S(a)*r2);c.stroke()}
      c.globalAlpha=.05;c.fillStyle='#fff';c.fillRect(-w/2,-1,w,2);c.fillRect(-1,-h/2,2,h);c.globalAlpha=1
      c.save();c.globalCompositeOperation='lighter'
      const suns=[]
      for(let li=0;li<3;li++){
       const a=t*(.1+.035*li)*(li===1?-1:1)+li*2.094+PX*.0008,ca=C(a),sa=S(a),len=1.1+.5*S(t*.2+li*2)
       lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,lw,lh);lx.fillStyle=lights[li];lx.fillRect(0,0,lw,lh)
       lx.setTransform(.5*unit,0,0,.5*unit,lw/2,lh/2);lx.globalCompositeOperation='destination-out';lx.strokeStyle='#000';lx.lineCap='round';lx.lineJoin='round'
       lx.fillStyle='#000';for(const [px,py,rad,ht] of pil){const L2=ht*len*190,ns=40;lx.beginPath();for(let q=0;q<=ns;q++){const u2=q/ns,r2=rad*(1-.5*u2);lx.moveTo(px+ca*L2*u2+r2,py+sa*L2*u2);lx.arc(px+ca*L2*u2,py+sa*L2*u2,r2,0,T)};lx.fill()}
       c.globalAlpha=.4;c.drawImage(L,-w/2,-h/2,w,h);suns.push([-ca*RR*1.05,-sa*RR*1.05,lights[li]])}
      c.restore()
      // pillar tops and the suns that cast the shadows
      for(const [px,py,rad,ht] of pil){c.fillStyle='#00000060';c.beginPath();c.arc(px,py,rad+3,0,T);c.fill();const g=c.createRadialGradient(px-rad*.3,py-rad*.3,1,px,py,rad);g.addColorStop(0,'#fffaf0');g.addColorStop(1,mx2('#c9bcc9',k,.3));c.fillStyle=g;c.beginPath();c.arc(px,py,rad,0,T);c.fill()}
      for(const [sx2,sy2,col] of suns){const cx2=clamp(sx2,-w/2+24,w/2-24),cy2=clamp(sy2,-h/2+24,h/2-24);{const gg=c.createRadialGradient(cx2,cy2,0,cx2,cy2,110),hc=col.replace('hsl(','hsla(');gg.addColorStop(0,hc.replace(')',',.75)'));gg.addColorStop(1,hc.replace(')',',0)'));c.fillStyle=gg;c.fillRect(cx2-110,cy2-110,220,220)};disc(cx2,cy2,10,'#ffffff')}
      const vg=c.createRadialGradient(0,0,min(w,h)*.25,0,0,hypot(w,h)*.55);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#07060bf0');c.fillStyle=vg;c.fillRect(-w/2,-h/2,w,h)
     }
     if(id===213){
      // Time Smear: every vertical slice of one sunset is drawn at a different moment, so the sun, moon and a comet are pulled into braided ribbons of time.
      const N=96,sw=w/N,lag=4.6+3*f+PX*.005,H0=h*.115+PY*.13,tauAt=u=>t-u*lag
      c.fillStyle='#06050c';c.fillRect(-w/2,-h/2,w,h)
      const baseTop=rot(k,-25,.7,-.3),baseMid=mx2('#1a1030',rot(k,-20,.9,-.15),.55),warmMid=mx2(k,'#ff7a3d',.5),baseLow=mx2(k,'#ffb27a',.5)
      for(let i=0;i<N;i++){
       const u=i/N,tau=tauAt(u),ph=.5+.5*S(tau*.42),warm=.5+.5*S(tau*.42-1.2),xc=-w/2+i*sw
       const top=mx2('#070614',baseTop,ph*.7),mid=mx2(baseMid,warmMid,warm),low=mx2(baseLow,'#fff0d6',.55*warm+.1)
       c.fillStyle=gradient(0,-h/2,0,H0,[top,mid,low]);c.fillRect(xc,-h/2,sw+2,H0+h/2)
      }
      const ribbon=(Rx,Ry,per,phs,col,amp,xs)=>{
       const up=[],dn=[]
       for(let i=0;i<=N;i++){const u=i/N,x0=-w/2+i*sw,dx=(x0-xs*w)/Rx;if(abs(dx)>=1)continue
        const sy=H0-amp*(.5+.5*S(tauAt(u)*per+phs))-30,hh2=Ry*sqrt(1-dx*dx);up.push([x0,sy-hh2]);dn.unshift([x0,sy+hh2])}
       if(up.length>1)path(up.concat(dn),col,1,true)}
      ribbon(190+30*f,52+8*f,1.25,0,'#fff4dc',270,.08);ribbon(120,24,1.7,2.4,'#cfe4ff',240,-.18);ribbon(240,10,2.3,4.1,mx2(k,'#ffffff',.6),210,.3)
      // sea: the same slices mirrored, with ripples that are broken lines
      const seaT=mx2(baseMid,warmMid,.5+.5*S(t*.42-1.2))
      c.fillStyle=gradient(0,H0,0,h/2,[mx2(seaT,'#06050c',.5),'#06050c']);c.fillRect(-w/2,H0,w,h/2-H0)
      c.strokeStyle=mx2(k,'#ffe7c9',.6);c.lineWidth=1.4
      for(let j=0;j<7;j++){const q=(j+1)/7,yy=H0+q*q*(h/2-H0)*.9;c.globalAlpha=.1+.28*(1-q);c.beginPath()
       for(let i=0;i<=N;i+=2){const x0=-w/2+i*sw,wob=S(i*.31+tauAt(i/N)*2.1+j*1.9)*(1+q*3);i?c.lineTo(x0,yy+wob):c.moveTo(x0,yy+wob)};c.stroke()}
      c.globalAlpha=1
      const mt=[],mh=u=>26+68*(.5+.5*S(u*9.1+1.3))*(.5+.5*S(u*3.7))+12*S(u*31)
      mt.push([-w/2-4,H0+2]);for(let i=0;i<=N;i++){const u=i/N;mt.push([-w/2+i*sw,H0-mh(u)])};mt.push([w/2+4,H0+2])
      const gm=c.createLinearGradient(-w/2,0,w/2,0);for(let j=0;j<=4;j++)gm.addColorStop(j/4,mx2('#05040a',mx2(mx2('#1a1030',k,.4),'#ff7a3d',.4),.05+.1*(.5+.5*S(tauAt(j/4)*.42-1.2))))
      path(mt,gm,1,true)
      c.fillStyle=gradient(0,-h/2,0,h/2,['#0000','#0000','#05040a99']);c.fillRect(-w/2,-h/2,w,h)
     }
     if(id===214){
      // Dew Lens: raindrops on a window. Each drop is a real lens and shows the blurred night street behind it sharp, upside down and magnified, while the drops creep down and stall.
      const SW=320,SH=clamp(floor(320*h/w),60,360);let sc=canvas._dew
      if(!sc||sc.width!==SW||sc.height!==SH){sc=canvas._dew=create();sc.width=SW;sc.height=SH}
      const sx=sc.getContext('2d');sx.setTransform(1,0,0,1,0,0);sx.fillStyle='#07060d';sx.fillRect(0,0,SW,SH)
      const hy=SH*.62,lamps=[k,rot(k,160,1,.08),'#ffd9a0','#ff4f5e','#8fe4ff','#fff2d6']
      const g0=sx.createLinearGradient(0,0,0,SH);g0.addColorStop(0,'#0a0a1c');g0.addColorStop(.62,mx2('#14102a',k,.32));g0.addColorStop(1,'#07060d');sx.fillStyle=g0;sx.fillRect(0,0,SW,SH)
      sx.fillStyle='#0b0a14';for(let i=0;i<14;i++){const bw=24+rnd(i)*34,bh=SH*(.12+.38*rnd(i*3+1)),bx=i*(SW/13)-10+rnd(i*7)*14;sx.fillRect(bx,hy-bh,bw,bh)}
      sx.globalCompositeOperation='lighter'
      for(let i=0;i<46;i++){const sp=.012+.03*rnd(i*5),x0=((rnd(i)*SW+t*sp*SW*(i%2?1:-1)*.5)%SW+SW)%SW,y0=hy-SH*.12*rnd(i*3)+ (i%3?0:-SH*.2*rnd(i+9))-6+10*S(t*.4+i),r=3+rnd(i*9)*9,col=lamps[i%lamps.length]
       const g=sx.createRadialGradient(x0,y0,0,x0,y0,r*2.2);g.addColorStop(0,col+'ee');g.addColorStop(.35,col+'66');g.addColorStop(1,col+'00');sx.fillStyle=g;sx.fillRect(x0-r*2.2,y0-r*2.2,r*4.4,r*4.4)}
      sx.globalCompositeOperation='source-over'
      // road sheen: light streaks pulled down the wet street
      sx.globalAlpha=.4;for(let i=0;i<20;i++){const x0=rnd(i*3)*SW,col=lamps[i%lamps.length];const g=sx.createLinearGradient(0,hy,0,SH);g.addColorStop(0,col+'88');g.addColorStop(1,col+'00');sx.fillStyle=g;sx.fillRect(x0,hy,2+rnd(i)*4,SH-hy)};sx.globalAlpha=1
      // the pane: the scene itself, out of focus
      c.fillStyle='#05040a';c.fillRect(-w/2,-h/2,w,h)
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.save();c.globalAlpha=.9;c.drawImage(sc,-w/2-30,-h/2-30,w+60,h+60);c.restore()
      c.fillStyle='#0a0a1488';c.fillRect(-w/2,-h/2,w,h)
      const nd=floor(8+8*f),mag=2.3+1*f
      for(let i=0;i<nd;i++){
       const cyc=14+8*rnd(i*3),ph=fract(t/cyc+rnd(i*11)),rr=34+46*rnd(i*5+2),xs=(rnd(i*7)-.5)*(w-rr*2)+(active?PX*.02*(i%3-1):0)
       // creep down in bursts: ease between random stops
       const stops=5,seg=ph*stops,sI=floor(seg),sF=seg-sI,pos=(sI+(sF<.35?ease(sF/.35):1))/stops
       const cy=-h/2-rr+pos*(h+rr*2),cx=xs+10*S(cy*.02+i)
       // trail: thin streak where the drop has been
       {const tl=70+110*rnd(i*13),g=c.createLinearGradient(0,cy-rr-tl,0,cy-rr);g.addColorStop(0,'#cfe4ff00');g.addColorStop(1,'#cfe4ff44');c.fillStyle=g;c.fillRect(cx-rr*.06,cy-rr-tl,rr*.12,tl)}
       const rx=rr*.86,ry=rr
       c.save();c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,T);c.clip()
       c.fillStyle='#05040a';c.fillRect(cx-rx,cy-ry,rx*2,ry*2)
       // refracted view: inverted and magnified
       const vx=cx/w+.5,vy=.6+(cy/h)*.3
       c.translate(cx,cy);c.scale(-mag*w/SW,-mag*h/SH);c.drawImage(sc,-vx*SW,-vy*SH,SW,SH)
       c.restore()
       // dark rim and caustics
       c.save();c.translate(cx,cy);c.strokeStyle='#ffffff30';c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,rx,ry,0,0,T);c.stroke()
       const gb=c.createRadialGradient(0,-ry*.1,ry*.55,0,0,ry*1.02);gb.addColorStop(0,'#0000');gb.addColorStop(1,'#000000aa');c.fillStyle=gb;c.beginPath();c.ellipse(0,0,rx,ry,0,0,T);c.fill()
       c.globalCompositeOperation='lighter';const cg=c.createRadialGradient(0,ry*.62,0,0,ry*.62,ry*.5);cg.addColorStop(0,mx2('#000000','#ffffff',.5)+'');cg.addColorStop(1,'#0000');c.globalAlpha=.4;c.fillStyle=cg;c.beginPath();c.ellipse(0,ry*.6,rx*.55,ry*.2,0,0,T);c.fill();c.globalAlpha=1
       c.globalCompositeOperation='source-over';c.fillStyle='#ffffffcc';c.beginPath();c.ellipse(-rx*.38,-ry*.5,rx*.16,ry*.1,-.6,0,T);c.fill();c.fillStyle='#ffffff66';c.beginPath();c.arc(rx*.3,ry*.55,rx*.05,0,T);c.fill()
       c.restore()}
      const vg=c.createRadialGradient(0,0,min(w,h)*.35,0,0,hypot(w,h)*.58);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#04030aaa');c.fillStyle=vg;c.fillRect(-w/2,-h/2,w,h)
     }
    }
    if(id>=136&&id<=141){
     // Brand kits: nav, eyebrow, headline, supporting copy, two buttons and an animated visual.
     const j=id-136,brand=items[0],cta=words[1]||'Get started'
     const lt=(s,x,y,size,ink,limit,wt=700)=>{c.font=font(size,wt);const tw=min(limit,c.measureText(s).width);type(s,x+tw/2,y,size,ink,limit,wt)}
     box(-440,-216,880,432,26,'#17161f','#ffffff2e')
     disc(-404,-178,9,k);lt(brand,-386,-178,15,pale,220,700);for(let n=0;n<3;n++)box(250+n*56,-182,40,8,4,'#ffffff26')
     lt(['FAMILY HEALTH','HOMES BY THE WATER','LEGAL & FINANCIAL ADVICE','LIVE MUSIC','COMMUNITY FOOD','NEW SEASON'][j],-400,-110,14,k,330,800)
     lines(brand,52,360).forEach((l,r,all)=>lt(l,-400,-58+r*56-(all.length-1)*20,52,pale,370,800))
     lt(['Same-week appointments with GPs you know.','Waterfront homes, fully surveyed and ready.','Clear fees, plain English, answers this week.','Small rooms, loud nights, every Saturday.','Every £10 feeds a family for a week.','Fewer pieces, better made, sent tomorrow.'][j],-400,52,17,'#ffffffa6',370,500)
     const bw=min(250,70+cta.length*11);box(-400,96,bw,52,26,k);type(cta,-400+bw/2,122,18,dark,bw-28,700);hotspot(1,-400+bw/2,122,bw,52)
     box(-400+bw+12,96,120,52,26,null,'#ffffff40');type('Learn more',-400+bw+72,122,16,pale,100,600)
     c.save();c.translate(225,10)
     if(j===0){
      box(-170,-150,340,190,20,'#100f17','#ffffff1f');const pts=[]
      for(let i=0;i<=120;i++){const a=i/120,ph=fract(a*2.2-t*.45),spike=ph<.08?S(ph/.08*PI)*(1+f):ph<.12?-.4*S((ph-.08)/.04*PI):0;pts.push([-150+a*300,-55-spike*55+2*S(a*40+t)])}
      path(pts,k,3);type(Math.round(66+6*S(t*.9))+' bpm',95,-125,15,pale,90,700)
      const slots=['09:30','11:00','14:15'],pick=floor(abs(t)*.6)%3
      slots.forEach((s,i)=>{box(-170+i*118,60,104,46,23,i===pick?k:'#1f1e29',i===pick?null:'#ffffff1f');type(s,-118+i*118,83,16,i===pick?dark:pale,90,700)})
     }
     if(j===1){
      const houses=[[-120,30,110],[10,-10,140],[130,40,96]]
      houses.forEach(([hx,hy,s],i)=>{box(hx-s/2,hy-s*.45,s,s*.9,8,'#1d1b27','#ffffff24');path([[hx-s*.62,hy-s*.42],[hx,hy-s*.95],[hx+s*.62,hy-s*.42]],'#2a2736',1,true)
       for(let r=0;r<2;r++)for(let q=0;q<2;q++){const lit=fract(t*.25+rnd(i*9+r*3+q))>.4;box(hx-s*.3+q*s*.36,hy-s*.25+r*s*.32,s*.22,s*.2,3,lit?'#ffd99a':'#0f0e16')}})
      c.save();c.translate(30,-150+8*S(t*1.4));box(-58,-22,116,44,22,k);type('£'+(420+Math.round(30*f))+'k',0,0,18,dark,100,800);c.restore()
      path([[-200,110],[200,110]],'#ffffff26',2)
     }
     if(j===2){
      c.save();c.rotate(-.06);box(-140,-160,280,300,14,'#f3efe6');for(let r=0;r<7;r++)box(-110,-125+r*26,220*(r%3===2?.6:.92),8,4,'#00000022')
      const p=clamp(fract(abs(t)*.22+.45)*1.6),pts=[];for(let i=0;i<=floor(60*p);i++){const a=i/60;pts.push([-100+a*160,90+10*S(a*19)*exp(-a*1.5)-6*C(a*7)])}
      if(pts.length>1)path(pts,'#1c2340',3);c.restore()
      const st=ease(clamp((fract(abs(t)*.22+.45)-.66)*5));if(st>0){c.save();c.translate(110,90);c.scale(st*(1.25-.25*st),st*(1.25-.25*st));c.rotate(-.25);disc(0,0,44,k+'dd');arc(0,0,36,0,T,'#ffffff88',2);type('SIGNED',0,0,13,dark,70,800);c.restore()}
     }
     if(j===3){
      c.save();c.translate(-10,-50);c.rotate(t*(.8+f));disc(0,0,125,'#0c0b10');for(let r=50;r<120;r+=7)arc(0,0,r,0,T,'#ffffff14',1);disc(0,0,44,k);disc(0,0,6,'#0c0b10');path([[0,-30],[0,-38]],dark,3);c.restore()
      for(let i=0;i<24;i++){const v=.25+.75*abs(S(t*3+i*.7)*C(t*1.7+i*.31));box(-150+i*13,140-v*60,8,v*60,4,i%5?k+'99':k)}
      box(70,-170,120,34,17,'#ffffff14','#ffffff2e');type('SAT 14 MAR',130,-153,13,pale,104,800)
     }
     if(j===4){
      const q=.72*ease(clamp(fract(abs(t)*.16+.5)*1.4))
      arc(0,-30,120,0,T,'#ffffff1a',18);arc(0,-30,120,-PI/2,-PI/2+q*T,k,18)
      type('£'+Math.round(q/.72*18420).toLocaleString('en-GB'),0,-42,34,pale,200,800);type('raised of £25,000',0,-6,14,'#ffffffa6',200,600)
      for(let i=0;i<9;i++){const r=fract(t*.18+rnd(i)),x=-160+rnd(i+3)*320,y=150-r*260;c.save();c.globalAlpha=(1-r)*.9;c.translate(x+14*S(t+i),y);c.rotate(S(t+i)*.6);c.beginPath();c.ellipse(0,0,6+5*f,11+7*f,0,0,T);c.fillStyle=i%2?k:'#cfe9a8';c.fill();c.restore()}
     }
     if(j===5){
      const sw=[k,'#2b2a36','#e9e2d6','#6c8cff'],pick=floor(abs(t)*.5)%4,col=sw[pick]
      for(const [dx,rot,s] of [[-120,-.18,.8],[120,.18,.8],[0,0,1]]){c.save();c.translate(dx,-10);c.rotate(rot);c.scale(s,s);box(-100,-150,200,260,18,'#1d1c27','#ffffff24')
       const g2=c.createLinearGradient(0,-120,0,60);g2.addColorStop(0,dx?'#3a3848':col);g2.addColorStop(1,dx?'#262433':'#1d1c27');c.fillStyle=g2
       c.beginPath();c.moveTo(-40,-110);c.lineTo(-70,-80);c.lineTo(-55,-55);c.lineTo(-45,-62);c.lineTo(-45,60);c.lineTo(45,60);c.lineTo(45,-62);c.lineTo(55,-55);c.lineTo(70,-80);c.lineTo(40,-110);c.quadraticCurveTo(0,-90,-40,-110);c.fill()
       if(!dx){type('£68',-55,88,18,pale,60,800);sw.forEach((s2,i)=>{disc(20+i*22,88,8,s2);if(i===pick)arc(20+i*22,88,12,0,T,pale,2)})}
       c.restore()}
     }
     c.restore()
    }
    if(id===118){
     const plans=items.slice(0,4),n=plans.length,cw=n>3?200:236,gap=n>3?22:30,step=cw+gap,left=-(n-1)*step/2
     const focus=hasFocus?focusIndex:active?clamp((mx-left)/step,0,n-1):chosen>=0?min(chosen,n-1):(n-1)*(.5-.5*C(t*.55))
     type('Plans for every stage',0,-250,36,pale,840,800)
     glow(left+focus*step,-20,260+120*f,k+'40')
     plans.forEach((plan,j)=>{
      const [name,price='']=plan.split('·').map(v=>v.trim()),s=exp(-((j-focus)**2)*2.6),lift=(8+27*f)*s,on=s>.5
      c.save();c.translate(left+j*step,43-lift);c.scale(1+.05*s,1+.05*s)
      box(-cw/2,-195,cw,390,24,on?gradient(0,-195,0,195,[k+'4d','#1b1a24','#16161d']):'#17171f',s>.35?k:'#ffffff24')
      if(j===1&&n>2){box(-58,-212,116,30,15,k);type('POPULAR',0,-197,13,dark,100,800)}
      type(name.toUpperCase(),0,-140,17,on?k:'#ffffffa6',cw-40,800)
      if(price){type(price,0,-80,price.length>5?46:62,pale,cw-36,800);type('per month',0,-34,15,'#ffffff80',cw-40,500)}
      const features=[['1 workspace','Core tools','Email support'],['5 workspaces','Shared libraries','Priority support'],['Unlimited spaces','Team permissions','Account support']]
      features[min(j,2)].forEach((feature,r)=>{const y=8+r*36;disc(-cw/2+34,y,4,on?k:'#ffffff70');type(feature,8,y,15,pale,cw-83,600)})
      box(-cw/2+24,128,cw-48,46,23,on?k:'#2a2a36');type('Choose',0,151,17,on?dark:pale,cw-60,700)
      hotspot(j,0,0,cw,390);c.restore()
     })
    }
    if(id===119){
     const n=items.length,cur=hasFocus?focusIndex:chosen>=0?chosen:floor(abs(t)*(.12+.15*f))%n
     const names=['Avery Chen','Rae Wilson','Noor Ali']
     box(-421,-206,842,412,6,'#f7edda');box(-402,-187,804,374,3,null,'#a89376')
     type('IN THEIR WORDS',0,-155,16,'#624322',700,800)
     type('“',-320,-77+S(t*1.4)*12*f,108,k,100,900)
     lines('“'+items[cur%n]+'”',40,570).forEach((line,i)=>type(line,0,-60+i*47,40,'#292018',620,750))
     type(names[cur%3],0,96,20,'#624322',650,650)
     items.forEach((_,j)=>{
      const x=(j-(n-1)/2)*60
      box(x-23,128,46,38,4,j===cur?'#37291f':'#e4d6bd')
      type(String(j+1),x,147,15,j===cur?'#ffffff':'#37291f',40)
      hotspot(j,x,147,46,38)
     })
    }
    if(id===120){
     const n=items.length,cols=min(n,4),rows=Math.ceil(n/cols),focus=hasFocus?focusIndex:chosen
     box(-428,-210,856,420,28,'#eef5ef')
     type('In good company',0,-148,44,'#142b29',740,800)
     type('Partner network',0,-101,18,'#365754',700,600)
     items.forEach((name,j)=>{
      const x=(j%cols-(cols-1)/2)*194,y=-25+floor(j/cols)*105
      const near=focus===j||(active&&abs(x-mx)<92&&abs(y-my)<44)
      const lift=near?0:5*f*S(t*(.6+f)+j*.9)
      box(x-91,y-38+lift,182,76,12,near?'#142b29':'#dfece4')
      disc(x-65,y+lift,9,k)
      type(name,x+13,y+lift,25,near?'#ffffff':'#142b29',132,800)
      hotspot(j,x,y+lift,182,76)
     })
     c.save()
     c.beginPath();c.rect(-390,135,780,49);c.clip()
     path([[-390,135],[390,135]],'#78978d',1)
     const slot=170,span=slot*n,shift=hasFocus||active?0:t*(14+34*f)
     for(let j=0;j<Math.ceil(780/slot)+2;j++){
      const offset=((shift%span)+span)%span,index=(floor(offset/slot)+j)%n
      type(items[index],-385+j*slot-offset%slot,158,14,'#365754',142,650)
     }
     c.restore()
    }
    if(id===121){
     const gap=16,cw=(860-3*gap)/4,ch=177,PX=active?mx:330*S(t*.7),PY=active?my:150*C(t*1.1)
     const details=['Deploy in seconds','Access by role','Serve 28 regions','Encrypt by default','Track what changes']
     type('Built for the work',0,-239,42,pale,840,800)
     ;[[0,0,2,1],[2,0,1,1],[3,0,1,2],[0,1,1,1],[1,1,2,1]].forEach(([a,b,sw,sh],j)=>{
      if(j>=items.length)return
      const x0=-430+a*(cw+gap),y0=-180+b*(ch+gap),tw=sw*cw+(sw-1)*gap,th=sh*ch+(sh-1)*gap
      const selected=(hasFocus?focusIndex:chosen)===j
      box(x0,y0,tw,th,22,selected?'#263047':'#141b2a',selected?k:'#ffffff26')
      c.save();box(x0,y0,tw,th,22);c.clip();glow(PX,PY,140+160*f,k+'55')
      if(j===0)for(let r=0;r<8;r++){const v=30+54*(.5+.5*S(t+r*.7));box(x0+tw-158+r*16,y0+104-v,9,v,3,r===7?k:k+'55')}
      if(j===2)for(let r=1;r<5;r++)arc(x0+tw/2,y0+th/2-25,r*17+5*S(t+r),0,T,k+'66',2)
      if(j===4){const pts=[];for(let i=0;i<=40;i++)pts.push([x0+tw-190+i*4,y0+55+18*S(i*.3+t)]);path(pts,k,3)}
      c.restore()
      type(['↗','◇','◎','◈','✦'][j],x0+38,y0+38,29,k,46,800)
      type(items[j],x0+tw/2,y0+th-55,26,pale,tw-28)
      type(details[j],x0+tw/2,y0+th-26,15,'#c4d2e8',tw-20,500)
      hotspot(j,x0+tw/2,y0+th/2,tw,th)
     })
    }
    if(id===122){
     const when=Date.parse(o.text.split('|')[2]||''),real=Number.isFinite(when)&&!signal.clock
     const rem=max(0,real?(when-Date.now())/1000:(4+floor(f*40))*86400+20550-abs(t)%86400)
     const s=floor(rem),parts=[floor(s/86400),floor(s/3600)%24,floor(s/60)%60,s%60]
     box(-434,-207,868,414,208,'#311525',k+'88')
     for(let d=0;d<60;d++){const on=d<=parts[3];disc((d-29.5)*9.5,76,on?2.4:1.5,on?k:'#ffffff2e')}
     type(real&&rem<=0?'Live now':items[0],0,-132,48,pale,720,800)
     parts.forEach((v,j)=>{
      const x=(j-1.5)*159
      type(String(v).padStart(2,'0'),x,-16,69,pale,128,800)
      type(['DAYS','HOURS','MINUTES','SECONDS'][j],x,38,14,k,138,800)
      if(j<3)type(':',x+79,-20,34,k,25,500)
     })
     if(words[1]){
      const bw=min(320,70+words[1].length*13)
      box(-bw/2,102,bw,57,28,k,hasFocus?pale:null)
      type(words[1],0,132,20,dark,bw-30);hotspot(1,0,132,bw,57)
     }
    }
    if(id===123){
     box(-436,-224,872,448,24,'#131e30','#b1c6d966')
     for(let j=0;j<75;j++)disc((rnd(j)-.5)*845-mx*.021,(rnd(j+50)-.5)*425-my*.021,1+1.2*rnd(j+7),'#ffffff72')
     const R=225+62*f,a=t*.47,planet=c.createRadialGradient(144,-59,6,205,4,132)
     planet.addColorStop(0,k);planet.addColorStop(.55,'#617c70');planet.addColorStop(1,'#162334')
     disc(205,3,124,planet)
     c.save();c.translate(205,3);c.rotate(-.36);c.beginPath();c.ellipse(0,0,R*.68,57,0,0,T);c.strokeStyle='#d4eac78c';c.stroke()
     disc(R*.68*C(a),57*S(a),7,pale);c.restore()
     type('404',-220,-71,97,k,360,850)
     type(items[0],-220,14,36,pale,370,700)
     if(words[1]){
      const bw=min(320,70+words[1].length*13)
      box(-220-bw/2,69,bw,56,28,k,hasFocus?pale:null);type(words[1],-220,97,20,dark,bw-30);hotspot(1,-220,97,bw,56)
     }
    }
    if(id>=237&&id<=239){
     const status=id===239,article=id===238,choices=items.slice(1,5),n=choices.length
     const focus=hasFocus?focusIndex:chosen>0?chosen-1:0
     const bg=status?'#101f23':article?'#f5ede1':'#e9e7f4',fg=status?'#effaf6':article?'#302219':'#272242'
     const muted=status?'#a1beb8':article?'#705849':'#615875',border=status?'#47675e':article?'#beaa98':'#aba4bf'
     box(-431,-231,862,462,article?1:24,bg,border)
     type(status?'SERVICE HEALTH':article?'THE WEEKLY EDITION':'THURSDAY • 10 SEPTEMBER',0,-180,16,muted,810,750)
     type(text,0,-123,article?58:48,fg,810,850)
     path([[-388,-79],[388,-79]],border,1)
     choices.forEach((label,j)=>{
      const on=focus===j
      if(article){
       const cw=764/max(1,n),x=(j-(n-1)/2)*cw,top=-48+(on?8*f*S(t*1.6):0)
       path([[x-cw/2+9,top],[x-cw/2+9,179]],border,1)
       type(String(j+1).padStart(2,'0'),x,top+24,17,muted,cw-25)
       box(x-cw/2+20,top+49,cw-36,66,2,on?k:'#ddccbb')
       c.save();c.beginPath();c.rect(x-cw/2+20,top+49,cw-36,66);c.clip()
       const yy=top+74
       for(let ring=1;ring<=4;ring++)arc(x+(j%2?28:-28),yy+32,ring*17+7*f*S(t+j),0,T,'#67433455',1.5)
       c.restore()
       type(label,x,top+142,23,fg,cw-37,800)
       type('Read article ↗',x,top+188,15,muted,cw-35,650)
       hotspot(j+1,x,64,cw-18,230)
       return
      }
      const y=-52+j*(56+f*9)
      box(-388,y-27,776,54,8,on?(status?'#254239':'#d9d4ee'):bg,border)
      type(status?'●':['09:30','11:00','14:00','16:30'][j],-332,y,18,status?k:muted,100)
      type(label,-55,y,25,fg,420,on?800:600)
      if(status){
       for(let bar=0;bar<12;bar++){
        const pulse=.6+.4*S(t*1.5-bar*.3)
        box(207+bar*9,y-8,5,16,2,bar===11&&on?k:bar<9?'#528371':'#3d6059')
        if(on&&bar===11){c.save();c.globalAlpha=pulse;disc(335,y,5,k);c.restore()}
       }
      }else{
       disc(332,y,17+Number(on)*f*5,k)
       type('↗',332,y,19,'#2a2132',28)
      }
      hotspot(j+1,0,y,776,54)
     })
     if(status)type('All systems operational',0,185,17,muted,730,650)
     else if(n===0)type(article?'Latest articles':'Session programme',0,38,24,muted,730)
    }
    if(id===124){
     const qs=items.slice(0,5),n=qs.length,speed=.16+.22*f,cyc=abs(t)*speed,held=chosen>=0||hasFocus
     const open=chosen>=0?min(chosen,n-1):hasFocus?focusIndex:floor(cyc)%n,prev=(open-1+n)%n,ph=held?1:ease(clamp(fract(cyc)*3.5))
     let y=-(n*58+(n-1)*10+112)/2+10
     qs.forEach((item,j)=>{
      const [q,a='']=item.split('·').map(v=>v.trim()),ex=j===open?112*ph:j===prev&&!held&&n>1?112*(1-ph):0,hh=58+ex,on=j===open
      box(-370,y,740,hh,18,on?'#1d1c27':'#16161e',on?k+'88':'#ffffff1c')
      c.font=font(22);const qw=min(580,c.measureText(q).width);type(q,-340+qw/2,y+29,22,pale,580)
      path([[323,y+29],[341,y+29]],k,3);if(!on||ph<1){c.save();c.translate(332,y+29);c.scale(1,on?1-ph:1);path([[0,-9],[0,9]],k,3);c.restore()}
      if(ex>40){c.save();c.globalAlpha=clamp((ex-40)/60);lines(a,20,640).forEach((l,r)=>{c.font=font(20,500);const lw=min(640,c.measureText(l).width);type(l,-340+lw/2,y+80+r*30,20,'#ffffffb3',640,500)});c.restore()}
      hotspot(j,0,y+hh/2,740,hh);y+=hh+10
     })
    }
    if(id===125){
     const email='you@studio.com',cyc=fract(abs(t)*(.1+.14*f)+.25),typed=floor(clamp(cyc/.45)*email.length),done=cyc>.64,cta=words[1]||'Subscribe'
     glow(0,-10,340,k+'30')
     type(items[0],0,-150,46,pale,820,800);type('One short email a month. No spam.',0,-98,19,'#ffffff99',700,500)
     if(!done){
      box(-300,-40,600,72,36,'#17161f',k+'77')
      c.font=font(22,500);const s=typed?email.slice(0,typed):'Email address',ew=c.measureText(s).width
      type(s,-262+ew/2,-4,22,typed?pale:'#ffffff55',380,500);if(typed&&typed<email.length||fract(abs(t)*2)<.5&&typed)box(-262+ew+4,-18,2.5,28,1,k)
      const bw=min(200,64+cta.length*12),press=cyc>.52?.93:1
      c.save();c.translate(294-bw/2,-4);c.scale(press,press);box(-bw/2,-29,bw,58,29,k);type(cta,0,0,20,dark,bw-24);hotspot(1,0,0,bw,58);c.restore()
     }else{
      const q=ease(clamp((cyc-.64)/.1))
      box(-300,-40,600,72,36,k+'2a',k);disc(-250,-4,22*q,k);c.save();c.translate(-250,-4);c.scale(q,q);path([[-9,0],[-3,7],[10,-7]],dark,4);c.restore()
      c.globalAlpha=q;type('You’re on the list',10,-4,24,pale,420);c.globalAlpha=1
     }
     type('Unsubscribe any time',0,80,15,'#ffffff66',400,500)
    }
    if(id===126){
     const rows=items.slice(0,6),n=rows.length,rh=58,top=-(n*rh)/2+38,P=o.motion===3?u*1.2:clamp(fract(abs(t)*(.09+.12*f)+.5)*1.6)
     box(95,top-78,110,n*rh+96,22,k+'1f',k+'66')
     type('Ours',150,top-42,20,k,100,800);type('Typical',300,top-42,20,'#ffffff80',120,700)
     rows.forEach((r,j)=>{
      const y=top+j*rh+rh/2,a=ease(clamp(P*(n+1)-j))
      if(j<n-1)path([[-400,y+rh/2],[380,y+rh/2]],'#ffffff14',1)
      c.font=font(21,600);const lw=min(450,c.measureText(r).width);c.globalAlpha=.35+.65*a;type(r,-390+lw/2,y,21,pale,450,600);c.globalAlpha=1
      disc(150,y,16*a,k);c.save();c.translate(150,y);c.scale(a,a);path([[-7,0],[-2,6],[8,-6]],dark,3.5);c.restore()
      c.save();c.translate(300,y);c.scale(a,a)
      if(j%3===1){arc(0,0,15,0,T,'#ffffff55',2);path([[-6,0],[-2,5],[6,-5]],'#ffffff88',2.5)}else{path([[-7,-7],[7,7]],'#ffffff55',3);path([[7,-7],[-7,7]],'#ffffff55',3)}
      c.restore()
     })
    }
    if(id===127){
     const people=items.slice(0,6),n=people.length,cols=n<=4?n:3,rowsN=Math.ceil(n/cols),cw=200,chh=n>4?238:270,gx=26,gy=22
     const ph=(n-1)*(.5-.5*C(t*.5))
     people.forEach((item,j)=>{
      const [name,role='']=item.split('·').map(v=>v.trim()),col=j%cols,row=floor(j/cols),inRow=row===rowsN-1?n-row*cols:cols
      const x=(col-(inRow-1)/2)*(cw+gx),y=(row-(rowsN-1)/2)*(chh+gy),hover=active&&abs(mx-x)<cw/2&&abs(my-y)<chh/2
      const s=active?(hover?1:0):exp(-((j-ph)**2)*3),lift=(8+26*f)*s
      c.save();c.translate(x,y-lift)
      box(-cw/2,-chh/2,cw,chh,22,'#17161f',s>.5?k:'#ffffff20')
      const ay=-chh/2+76,r=n>4?44:52
      c.save();c.beginPath();c.arc(0,ay,r,0,T);c.clip()
      if(!photo(j,-r,ay-r,2*r,2*r)){disc(0,ay,r,gradient(-r,ay-r,r,ay+r,[k,'#3b3150']));type(name.split(' ').map(v=>v[0]).join('').slice(0,2).toUpperCase(),0,ay+2,r*.7,dark,2*r,800)}
      c.restore();arc(0,ay,r+4,0,T,s>.5?k:'#ffffff1c',2)
      type(name,0,ay+r+36,22,pale,cw-24);type(role,0,ay+r+64,16,k,cw-24,600)
      for(let d=-1;d<=1;d++)disc(d*22,chh/2-26,5,s>.5?k+'aa':'#ffffff30')
      hotspot(j,0,0,cw,chh);c.restore()
     })
    }
    if(id===128){
     const steps=items.slice(0,6),n=steps.length,span=n>1?760:0,x0=-span/2,last=max(1,n-1),P=o.motion===3?u:clamp(fract(abs(t)*(.08+.12*f)+.55)*1.25)
     type('ROADMAP',0,-170,16,k,400,800)
     path([[x0,0],[x0+span,0]],'#ffffff22',6);if(span)path([[x0,0],[x0+span*P,0]],k,6);glow(x0+span*P,0,70,k+'55')
     steps.forEach((item,j)=>{
      const [name,when='']=item.split('·').map(v=>v.trim()),x=x0+j*span/last,pop=ease(clamp((P-j/last)*8)),up=j%2===0
      disc(x,0,17,'#16161e');arc(x,0,17,0,T,pop>0?k:'#ffffff44',3);if(pop>0)disc(x,0,9*pop,k)
      c.globalAlpha=.4+.6*pop
      type(when,x,up?-92:92,16,k,200,800);type(name,x,up?-62:62,22,pale,210)
      path([[x,up?-22:22],[x,up?-44:44]],'#ffffff30',2);c.globalAlpha=1
     })
    }
    if(id===129){
     const score=clamp(parseFloat(items[0])||0,0,5),P=o.motion===3?u:ease(clamp(fract(abs(t)*(.1+.12*f)+.55)*1.8)),label=words[1]||''
     const wts=[5,4,3,2,1].map(r=>exp(-((r-score)**2)/.8)),sum=wts.reduce((a,b)=>a+b,0)||1,pct=wts.map(v=>Math.round(100*v/sum)),top=pct.indexOf(max(...pct))
     pct[top]+=100-pct.reduce((a,b)=>a+b,0)
     glow(-210,-20,260,k+'26')
     type((score*P).toFixed(1),-210,-50,150,m===1?k:pale,340,800)
     for(let s=0;s<5;s++)star(-310+s*50,60,20,'#ffffff22')
     c.save();c.beginPath();c.rect(-335,30,250*score/5*P,60);c.clip();for(let s=0;s<5;s++)star(-310+s*50,60,20,k);c.restore()
     if(label)type(label,-210,118,18,'#ffffffa6',380,600)
     wts.forEach((v,r)=>{const y=-100+r*50,q=v/sum
      type(String(5-r),95,y,17,pale,30,700);star(120,y,9,k)
      box(145,y-7,240,14,7,'#ffffff1a');box(145,y-7,max(14,240*q*P),14,7,k)
      type(Math.round(pct[r]*P)+'%',425,y,15,'#ffffffa6',60,600)})
    }
   }
  }else if(id===5||id===6){
   let key=text+'|'+o.font+'|'+id
   if(memo!==key){
    memo=key;buf.width=940;buf.height=344;g.font=font(260,850);g.font=font(min(260,260*874/max(1,g.measureText(text).width)),850);g.textBaseline='middle';g.textAlign='center'
    g.fillStyle='#fff';g.fillText(text,470,185,876)
    if(id===6){let d=g.getImageData(0,0,940,344).data;particles=[]
     for(let i=0;i<940;i+=5)for(let j=0;j<344;j+=5)if(d[(j*940+i)*4+3]>100)particles.push([i-470,j-172,rnd(i*712+j)])}
    else {g.globalCompositeOperation='source-in';let l=g.createLinearGradient(0,62,0,289);[pale,k,'#353354',k,pale,k].forEach((v,i)=>l.addColorStop(i/5,v));g.fillStyle=m===0?l:k;g.fillRect(0,0,940,344);g.globalCompositeOperation='source-over';if(m===2){g.globalCompositeOperation='destination-out';g.lineWidth=1;for(let j=0;j<344;j+=6)g.fillRect(0,j,940,3);g.globalCompositeOperation='source-over'}}
   }
   if(id===5){
    for(let i=0;i<940;i+=2){let v=20*f*S(i*.015+t*2)+15*f*S(i*.026-t*2.4)+(active?my*.43*exp(-(((i-470-mx)/115)**2)):0);c.drawImage(buf,i,0,2,344,i-470,-172+v,2.1,344)}
   }else{
    let a=clamp(.5+.6*S(t*1.6),0,1)**6
    for(let [X,Y,q] of particles){
     let dx=X-mx,dy=Y-my,r=hypot(dx,dy)||1,D=active?max(0,145-r)*.95:0
     c.fillStyle=q<.18&&m===0?pale:k;c.globalAlpha=.35+.65*q
     let b=m===2?1.8:2.2+2.6*q
     c.fillRect(X+dx*D/r+240*f*a*S(q*80)+5*S(Y*.034+t),Y+dy*D/r+280*f*a*C(q*65),b,b)
    }c.globalAlpha=1
   }
  }else if(id===7){
   let chars=Array.from(text),s=min(222,1320/max(chars.length,1));c.font=font(s,800);let widths=chars.map(a=>c.measureText(a).width),total=widths.reduce((a,b)=>a+b,0),left=-total/2
   c.scale(min(1,874/total),1)
   chars.forEach((ch,i)=>{let X=left+widths[i]/2,step=S(2.3*t-i*(.2+f*.8)),dy=60*step+(active?my*.46*exp(-(((X-mx)/190)**2)):0);c.save();c.translate(X,dy);c.rotate(.12*step);for(let j=8;j>=1;j--)type(ch,j*.6,j*2,s,k+'30',900,800);type(ch,0,0,s,i%2?ink:pale,900,800);c.restore();left+=widths[i]})
  }else if(id===45){
   const letters=Array.from((text+'   ·   ').repeat(max(1,Math.ceil(24/(text.length+7))))).slice(0,90)
   const size=min(96,2800/letters.length),tilt=.16+.43*f+my*.00042
   const glyphs=letters.map((ch,i)=>{const a=i*T/letters.length-t*.61+mx*.001;return {ch,a,d:C(a)}}).sort((a,b)=>a.d-b.d)
   for(const {ch,a,d} of glyphs){
    c.save();c.translate(354*S(a),168*d*tilt*2);c.scale((.16+.84*abs(d))*(d<0?-1:1),.83+.21*d)
    c.globalAlpha=d>0?.62+.38*d:.06+.1*(1+d);type(ch,0,0,size,d>0?ink:k,1900/letters.length,800);c.restore()
   }
  }else if(id===46){
   const n=3+floor(11*f),X=mx*.19+72*S(t),Y=my*.2+102*C(t*.83)
   const key=[text,o.font,k].join('|')
   if(memo!==key){
    memo=key;buf.width=1680;buf.height=640;g.scale(2,2)
    g.font=font(225,800);g.textBaseline='middle';g.textAlign='center'
    g.lineWidth=2.6;g.strokeStyle=k;g.strokeText(text,420,160,804)
   }
   for(let j=n;j>=0;j--){
    const u=j/n;c.save();c.translate(X*(u-.5),Y*(u-.5))
    c.scale(1-.18*u,1-.23*u);c.globalAlpha=j?.14+.53*(1-u):1
    if(j)c.drawImage(buf,-420,-160,840,320)
    else type(text,0,0,225,ink,804,800)
    c.restore()
   }
  }else if(id===47){
   const chars=Array.from(text).slice(0,52),step=min(146,876/chars.length),height=step*1.34
   chars.forEach((ch,i)=>{
    const X=(i-(chars.length-1)/2)*step
    const q=fract(.42*t+.41-i*f*.15+mx*.00065),turn=ease(clamp((q-.51)/.44))
    c.save();c.translate(X,0)
    box(-step*.47,-height/2,.94*step,height,step*.075,'#212128','#45454f')
    c.scale(1,abs(C(turn*PI))+.001)
    type(ch,0,0,step*1.04,ink,.81*step,800)
    c.fillStyle='#101014';c.fillRect(-step*.47,-2,.94*step,4);c.restore()
   })
  }else if((id>=8&&id<=10)||(id>=48&&id<=50)){
   let a=manual?flip:o.motion===3?(o.reverse?1-p:p):ease(clamp(.5+.68*S(t*1.1-.36))),A=814,B=395
   // Upgrade (Dec 2026): both scenes are drawn once into cached layer snapshots and copied each frame,
   // instead of redrawing two full scenes per frame. Same look, far less work on phones.
   const M=c.getTransform(),sd=hypot(M.a,M.b),X0=M.a*(-A/2)+M.c*(-B/2)+M.e,Y0=M.b*(-A/2)+M.d*(-B/2)+M.f,Wd=sd*A,Hd=hypot(M.c,M.d)*B
   const key=[id,W,H,M.a,M.b,M.c,M.d,M.e,M.f,k,words.join('|'),img.map(q=>q?.naturalWidth?[q.currentSrc||q.src,q.naturalWidth,q.naturalHeight].join('|'):'').join(','),o.font,o.weight||0,o.tracking||0,m].join(':')
   let snaps=canvas._snaps
   if(!snaps||snaps.key!==key){
    snaps=[0,1].map(i=>{c.save();box(-A/2,-B/2,A,B,id===183?0:22);c.clip();scene(i,0,0,A,B);type(words[i]||['Day','Night'][i],0,0,91,pale,A*.8);c.restore()
     const s2=create();s2.width=max(1,Math.ceil(Wd));s2.height=max(1,Math.ceil(Hd));s2.getContext('2d').drawImage(canvas,X0,Y0,Wd,Hd,0,0,Wd,Hd)
     c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.restore();return s2})
    snaps.key=key;canvas._snaps=snaps
   }
   function layer(i,z=1){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(snaps[i],X0+Wd*(1-z)/2,Y0+Hd*(1-z)/2,Wd*z,Hd*z);c.restore()}
   box(-A/2,-B/2,A,B,22,null,'#ffffff33');c.clip();layer(0)
   // Upgrade (Dec 2026): the outgoing scene dims and the incoming one settles in, for depth on every wipe.
   if(a>0){c.fillStyle='rgba(0,0,0,'+(.38*a).toFixed(3)+')';c.fillRect(-A/2,-B/2,A,B)}
   c.save();c.beginPath()
   if(id===8){let X=mx*.42,Y=my*.32;c.arc(X,Y,(570+f*177)*a,0,T)}
   if(id===9){for(let j=0;j<9;j++){let q=clamp(a*(1+f)-f*j/8);c.rect(-A/2+j*A/9,-B/2,A/9*q+.01,B)}}
   if(id===10){let size=10+floor(f*38);for(let j=0;j<A/size;j++)for(let r=0;r<B/size;r++)if(rnd(1+j*817+r)<a)c.rect(-A/2+j*size,-B/2+r*size,size+.6,size+.6)}
   if(id===48){
    c.moveTo(-A/2,-B/2)
    for(let j=0;j<=144;j++){let x=A*(a-.5)+a*(1-a)*f*(114*S(j*.21)+88*(rnd(j)-.5)+31*C(j*.63));c.lineTo(x,B*(j/144-.5))}
    c.lineTo(-A/2,B/2);c.closePath()
   }
   if(id===49){
    let n=2+floor(f*8)
    for(let j=0;j<n;j++){let start=T*j/n-PI/2;c.moveTo(0,0);c.arc(0,0,500,start,start+a*T/n);c.closePath()}
   }
   if(id===50){
    for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){
     const x=i*76,y=j*76,r=78*ease(clamp(a*(1+f)-f*hypot(i,j)/7))
     c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath()
    }
   }
   c.clip();layer(1,1+.07*(1-a));c.restore()
   if(a>.002&&a<.998){
    if(id===10){let size=10+floor(f*38);c.beginPath();for(let j=0;j<A/size;j++)for(let r=0;r<B/size;r++){const q=rnd(1+j*817+r);if(q<a&&q>a-.045)c.rect(-A/2+j*size-1,-B/2+r*size-1,size+2.6,size+2.6)}c.fillStyle=k+'d0';c.fill()}
    if(id===48){const pts=[];for(let j=0;j<=144;j++){let x=A*(a-.5)+a*(1-a)*f*(114*S(j*.21)+88*(rnd(j)-.5)+31*C(j*.63));pts.push([x,B*(j/144-.5)])}c.save();c.translate(-7,0);path(pts,'rgba(0,0,0,.35)',14);c.restore();path(pts,'#f4efe6',5);path(pts.map(([x,y],j)=>[x+2.5*(rnd(j+9)-.5),y]),'#d9d2c3',1.5)}
    if(id===49){let n=2+floor(f*8);for(let j=0;j<n;j++){const an=T*j/n-PI/2+a*T/n;path([[0,0],[520*C(an),520*S(an)]],k,3);path([[0,0],[520*C(an),520*S(an)]],'#ffffff66',1)}disc(0,0,16,pale);disc(0,0,7,k)}
    if(id===50){c.beginPath();for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){const x=i*76,y=j*76,r=78*ease(clamp(a*(1+f)-f*hypot(i,j)/7));if(r>1&&r<77){c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath()}}c.strokeStyle=k;c.lineWidth=2.5;c.stroke()}
    if(id===9){for(let j=0;j<9;j++){let q=clamp(a*(1+f)-f*j/8);if(q>0&&q<1){const ex=-A/2+(j+q)*A/9;c.fillStyle=gradient(ex-14,0,ex,0,['#fff0','#ffffff55']);c.fillRect(ex-14,-B/2,14,B)}}}
   }
   if(id===8&&a>.01){c.beginPath();c.arc(mx*.42,my*.32,(570+f*177)*a,0,T);c.strokeStyle=pale;c.globalAlpha=.18;c.lineWidth=(2+5*f)+22*f;c.stroke();c.globalAlpha=1;c.strokeStyle=k;c.lineWidth=2+5*f;c.stroke()}
   if(id===9){for(let j=0;j<9;j++){let q=clamp(a*(1+f)-f*j/8);c.fillStyle=gradient(-A/2+j*A/9,0,-A/2+(j+q)*A/9,0,['#0000','#0009']);c.fillRect(-A/2+j*A/9,-B/2,A/9*q*(1-q),B)}}
  }else if(id>=181&&id<=192){
   // Transitions 2 (181–192). Both scenes are drawn once into layer-sized snapshots, then recomposed each frame,
   // so 3D turns, blinds and tile falls cost image copies rather than redrawing the scenes.
   let a=manual?flip:o.motion===3?(o.reverse?1-p:p):ease(clamp(.5+.68*S(t*1.1-.36))),A=id===183?w/z:814,B=id===183?h/z:395
   if(id===183&&!manual&&o.motion!==3)a=springClock(t)
   const M=c.getTransform(),sd=hypot(M.a,M.b),X0=M.a*(-A/2)+M.c*(-B/2)+M.e,Y0=M.b*(-A/2)+M.d*(-B/2)+M.f,Wd=sd*A,Hd=hypot(M.c,M.d)*B,cx=X0+Wd/2,cy=Y0+Hd/2
   const key=[id,W,H,M.a,M.b,M.c,M.d,M.e,M.f,k,words.join('|'),img.map(q=>q?.naturalWidth?[q.currentSrc||q.src,q.naturalWidth,q.naturalHeight].join('|'):'').join(','),o.font,o.weight||0,o.tracking||0,m].join(':')
   let snaps=canvas._snaps
   if(!snaps||snaps.key!==key){
    snaps=[0,1].map(i=>{c.save();box(-A/2,-B/2,A,B,id===183?0:22);c.clip();scene(i,0,0,A,B);type(words[i]||['Day','Night'][i],0,0,91,pale,A*.8);c.restore()
     const s2=create();s2.width=max(1,Math.ceil(Wd));s2.height=max(1,Math.ceil(Hd));s2.getContext('2d').drawImage(canvas,X0,Y0,Wd,Hd,0,0,Wd,Hd)
     c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.restore();return s2})
    snaps.key=key;canvas._snaps=snaps
   }
   const px=M.a*mx+M.c*my+M.e,py=M.b*mx+M.d*my+M.f,ox=active?px:cx+Wd*.18,oy=active?py:cy
   const part=(i,sx,sy,sw,sh,dx,dy,dw,dh)=>{if(sw>0&&sh>0&&dw>0&&dh>0)c.drawImage(snaps[i],sx,sy,sw,sh,dx,dy,dw,dh)}
   const whole=(i,s=1,dx=0,dy=0,al=1)=>{if(al<=0)return;c.globalAlpha=al;part(i,0,0,Wd,Hd,cx-Wd*s/2+dx,cy-Hd*s/2+dy,Wd*s,Hd*s);c.globalAlpha=1}
   const shade=(x,y,ww,hh,al)=>{if(al>0){c.fillStyle='rgba(0,0,0,'+min(.9,al).toFixed(3)+')';c.fillRect(x,y,ww,hh)}}
   const frame=()=>{c.beginPath();c.roundRect(X0,Y0,Wd,Hd,22*sd)}
   const bounce=x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375}
   c.save();c.setTransform(1,0,0,1,0,0)
   if(id===181){
    // Cube turn: two faces of a cube in perspective, with the cube pulling back mid-turn.
    const th=a*PI/2,D=2.6*Wd,zb=Wd*(.25+.25*f)*S(PI*a),N=28,proj=(x,z)=>{const s=D/(D+z+Wd/2+zb);return [cx+x*s,s]}
    const face=(i,fn,dark)=>{for(let q=0;q<N;q++){const u0=q/N,u1=(q+1)/N,[x0,s0]=fn(u0),[x1,s1]=fn(u1);if(x1<=x0)continue;const s=(s0+s1)/2;part(i,u0*Wd,0,Wd/N+.5,Hd,x0,cy-Hd*s/2,x1-x0+.6,Hd*s);shade(x0,cy-Hd*s/2,x1-x0+.6,Hd*s,dark)}}
    face(0,u=>{const x=-Wd/2+u*Wd,z=-Wd/2;return proj(x*C(th)+z*S(th),-x*S(th)+z*C(th))},.6*(1-C(th)))
    face(1,u=>{const x=Wd/2,z=-Wd/2+u*Wd;return proj(x*C(th)+z*S(th),-x*S(th)+z*C(th))},.6*(1-S(th)))
   }
   if(id===182){
    // Page turn: the first scene lifts from the spine like a page, bends, shows its paper back and lands, casting a shadow.
    const ph=a*PI*.66,D=2.4*Wd,N=30,bend=(.08+.12*f)*Wd*S(ph),pa=1-ease(clamp((a-.62)/.38))
    whole(1)
    const pts=[];for(let q=0;q<=N;q++){const u=q/N,r=u*Wd,x=-Wd/2+r*C(ph),z=-r*S(ph)-bend*S(PI*u),s=D/(D+z);pts.push([cx+x*s,s])}
    const reach=pts[N][0];if(ph>.02){const g2=c.createLinearGradient(X0,0,max(X0+1,reach),0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,'+(.45*S(ph)*pa).toFixed(3)+')');c.fillStyle=g2;c.save();frame();c.clip();c.fillRect(X0,Y0,max(1,reach-X0),Hd);c.restore()}
    c.save();frame();c.clip();c.globalAlpha=pa
    for(let q=0;q<N;q++){const [x0,s0]=pts[q],[x1,s1]=pts[q+1],s=(s0+s1)/2,lo=min(x0,x1),wd=abs(x1-x0)+.6,top=cy-Hd*s/2
     if(ph<PI/2)part(0,q/N*Wd,0,Wd/N+1,Hd,lo,top,wd+.6,Hd*s)
     else{c.fillStyle='#ece8f2';c.fillRect(lo,top,wd,Hd*s)}
    }
    // One gradient over the whole page (not per strip) so the shading has no seams.
    c.beginPath();pts.forEach(([x,s],q)=>q?c.lineTo(x,cy-Hd*s/2):c.moveTo(x,cy-Hd*s/2));for(let q=N;q>=0;q--)c.lineTo(pts[q][0],cy+Hd*pts[q][1]/2);c.closePath()
    const g3=c.createLinearGradient(pts[0][0],0,pts[N][0]+.01,0),sh=.5*S(ph)*(1-abs(C(ph)));g3.addColorStop(0,'rgba(0,0,0,'+(sh*.6).toFixed(3)+')');g3.addColorStop(1,'rgba(0,0,0,'+(sh+.15*S(ph)).toFixed(3)+')');c.fillStyle=g3;c.fill()
    c.restore()
   }
   if(id===183){
    // Both full-size snapshots ride the same spring, one viewport apart.
    const q=clamp(a),overshoot=.12+f*.34
    const spring=q*q*(3-2*q)+(1+overshoot)*q*q*S(q*PI)**2
    const dx=(1-spring)*Wd*(o.reverse?-1:1)
    const old=dx-Wd*(o.reverse?-1:1)
    if(spring>1){
     // Extend the arriving scene's exposed edge while it rebounds.
     const gap=abs(dx),edge=o.reverse?0:Wd-1
     part(1,edge,0,1,Hd,o.reverse?X0:X0+Wd-gap,Y0,gap+1,Hd)
    }
    whole(0,1,old)
    whole(1,1,dx)
   }
   if(id===184){
    // Zoom blur: the old scene rushes toward you with radial streaks while the new one settles in from behind.
    const sa=1+2.2*a*a,sb=.72+.28*ease(a)
    c.save();frame();c.clip()
    whole(1,sb,0,0,1);if(a<.999){for(let q=4;q>=0;q--)whole(0,sa*(1+q*.05*a),0,0,(1-a)*(q?.18:1))}
    c.restore()
   }
   if(id===185){
    // Venetian blinds: slats rotate in a wave, showing the old scene on one face and the new one on the other.
    const N=floor(8+10*f),hs=Hd/N
    c.save();frame();c.clip();c.fillStyle='#0b0b12';c.fillRect(X0,Y0,Wd,Hd)
    for(let j=0;j<N;j++){const ph=clamp(a*1.7-j/N*.7)*PI,ch=abs(C(ph)),mid=Y0+(j+.5)*hs,i=ph<PI/2?0:1
     part(i,0,j*hs,Wd,hs,X0,mid-hs*ch/2,Wd,max(.5,hs*ch));shade(X0,mid-hs*ch/2,Wd,hs*ch,.55*(1-ch));c.fillStyle='rgba(255,255,255,'+(.25*(1-ch)).toFixed(3)+')';c.fillRect(X0,mid-hs*ch/2,Wd,1.2)}
    c.restore()
   }
   if(id===186){
    // Liquid morph: a wobbling blob with satellite drops grows from the pointer and floods the new scene in.
    const R=a*hypot(Wd,Hd)*.75,blob=()=>{c.beginPath();for(let q=0;q<=96;q++){const an=q/96*T,r=R*(1+.07*S(5*an+t*3)+.05*S(9*an-t*4.2)+.03*S(13*an+t*6));q?c.lineTo(ox+r*C(an),oy+r*S(an)):c.moveTo(ox+r*C(an),oy+r*S(an))}
     for(let d=0;d<6;d++){const an=d*1.1+t*.4,rr=R*(1.08+.1*S(t*2+d)),sz=R*.09*(1+.5*S(t*3+d*2));c.moveTo(ox+rr*C(an)+sz,oy+rr*S(an));c.arc(ox+rr*C(an),oy+rr*S(an),max(0,sz),0,T)}}
    c.save();frame();c.clip();whole(0);shade(X0,Y0,Wd,Hd,.3*a)
    if(R>1){c.save();blob();c.clip();whole(1,1+.08*(1-a));c.restore();blob();c.strokeStyle=k;c.lineWidth=3*sd;c.stroke();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.2*sd;c.stroke()}
    c.restore()
   }
   if(id===187){
    // Tile fall: the old scene breaks into tiles that drop with gravity and spin, rippling out from the pointer.
    const cols=12,rows=6,tw=Wd/cols,th2=Hd/rows
    c.save();frame();c.clip();whole(1,1+.06*(1-a));shade(X0,Y0,Wd,Hd,.4*(1-a))
    for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){const tx2=X0+(q+.5)*tw,ty2=Y0+(r+.5)*th2,d=hypot(tx2-ox,ty2-oy)/hypot(Wd,Hd),u=clamp((a*1.6-d*.6-rnd(q*7+r)*.15)/.55);if(u>=1)continue
     const y=ty2+u*u*Hd*1.3,x=tx2+(rnd(q+r*13)-.5)*u*Wd*.15,rot=(rnd(q*3+r)-.5)*3*u,s=1-.25*u
     c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);part(0,q*tw,r*th2,tw,th2,-tw/2,-th2/2,tw+.5,th2+.5);if(u>0)shade(-tw/2,-th2/2,tw,th2,.35*u);c.restore()}
    c.restore()
   }
   if(id===188){
    // Ink spread: drops of the new scene land and bleed outward with soft, uneven edges until they join up.
    const seeds=Array.from({length:9},(_,q)=>[X0+Wd*(.1+.8*rnd(q+3)),Y0+Hd*(.1+.8*rnd(q+11)),rnd(q+19)*.5])
    const path2=()=>{c.beginPath();seeds.forEach(([sx,sy,dl],q)=>{const R=max(0,a*1.45-dl)*Wd*.5;if(R<1)return;for(let j=0;j<=48;j++){const an=j/48*T,r=R*(1+.12*S(6*an+q)+.06*S(13*an+t*2+q));j?c.lineTo(sx+r*C(an),sy+r*S(an)):c.moveTo(sx+r*C(an),sy+r*S(an))}c.closePath()})}
    // Edges first, then the new scene on top: only the outer rim of the merged drops stays visible.
    c.save();frame();c.clip();whole(0);const edge=clamp((1-a)*2.2);if(edge>0){path2();c.globalAlpha=edge;c.strokeStyle='rgba(10,8,20,.4)';c.lineWidth=12*sd;c.stroke();c.strokeStyle=k;c.lineWidth=5*sd;c.stroke();c.globalAlpha=1}c.save();path2();c.clip();whole(1);c.restore();c.restore()
   }
   if(id===189){
    // Split doors: a light seam flashes, then the old scene splits on a diagonal and the halves slide apart with depth.
    const an=-.42,nx=-S(an),ny=C(an),dx=C(an),dy=S(an),gap=ease(clamp(a*1.15))*hypot(Wd,Hd)*.55,L=hypot(Wd,Hd)
    c.save();frame();c.clip();whole(1,1.1-.1*a);shade(X0,Y0,Wd,Hd,.35*(1-a))
    for(const sd2 of [-1,1]){c.save();c.translate(nx*gap*sd2,ny*gap*sd2);c.beginPath();c.moveTo(cx-dx*L,cy-dy*L);c.lineTo(cx+dx*L,cy+dy*L);c.lineTo(cx+dx*L+nx*L*sd2,cy+dy*L+ny*L*sd2);c.lineTo(cx-dx*L+nx*L*sd2,cy-dy*L+ny*L*sd2);c.closePath();c.save();c.clip();whole(0);shade(X0-Wd,Y0-Hd,Wd*3,Hd*3,.2*a);c.restore()
     c.beginPath();c.moveTo(cx-dx*L,cy-dy*L);c.lineTo(cx+dx*L,cy+dy*L);c.strokeStyle='rgba(255,255,255,'+(.6*clamp(1-a*3)+.15).toFixed(3)+')';c.lineWidth=2*sd;c.stroke();c.restore()}
    if(a>0&&a<.3){c.globalAlpha=1-a/.3;c.beginPath();c.moveTo(cx-dx*L,cy-dy*L);c.lineTo(cx+dx*L,cy+dy*L);c.strokeStyle=k;c.lineWidth=10*sd;c.stroke();c.globalAlpha=1}
    c.restore()
   }
   if(id===190){
    // Glitch cut: the swap happens in torn horizontal slices that jump, with colour bars and a frame jolt mid-way.
    const g=S(PI*a)**2*(.6+.8*f),tick=floor(t*18),N=18,hs=Hd/N,jx=(rnd(tick)-.5)*30*sd*g
    c.save();frame();c.clip()
    for(let j=0;j<N;j++){const r=rnd(j*7+tick*3),i=r<a?1:0,dx=(rnd(j+tick*5)>.55?(rnd(j*3+tick)-.5)*Wd*.25*g:0)+jx;part(i,0,j*hs,Wd,hs+.5,X0+dx,Y0+j*hs,Wd,hs+.5)}
    if(g>.05)for(let q=0;q<7;q++){const by=Y0+rnd(q*5+tick)*Hd,bh=(3+14*rnd(q+tick*2))*sd;c.fillStyle=q%3===0?k:q%3===1?'rgba(41,240,255,.8)':'rgba(255,46,136,.8)';c.globalAlpha=g;c.fillRect(X0+rnd(q*9+tick)*Wd*.6,by,Wd*(.1+.4*rnd(q+tick)),bh);c.globalAlpha=1}
    c.restore()
   }
   if(id===191){
    // Strip cascade: the old scene's strips drop away while the new strips fall in from above and bounce to rest.
    const N=floor(10+8*f),sw=Wd/N
    c.save();frame();c.clip();c.fillStyle='#0b0b12';c.fillRect(X0,Y0,Wd,Hd)
    for(let j=0;j<N;j++){const q=clamp(a*1.8-j/N*.8),out=q*q,inn=bounce(q)
     if(out<1){part(0,j*sw,0,sw+.5,Hd,X0+j*sw,Y0+out*Hd*1.1,sw+.5,Hd);shade(X0+j*sw,Y0+out*Hd*1.1,sw+.5,Hd,.4*q)}
     if(q>0)part(1,j*sw,0,sw+.5,Hd,X0+j*sw,Y0-(1-inn)*Hd,sw+.5,Hd)}
    c.restore()
   }
   if(id===192){
    // Light leak: the old scene burns out through warm film light, then the new one develops from the glow.
    const burn=S(PI*a),lx=cx+Wd*(.35-.7*a),ly=cy-Hd*.1
    c.save();frame();c.clip();whole(0,1+.04*a,0,0,1);whole(1,1.04-.04*a,0,0,ease(clamp((a-.25)/.6)))
    c.globalCompositeOperation='lighter'
    for(const [col,ox2,oy2,rr] of [[k,0,0,.75],['#ff8a3d',-.25,.15,.55],['#ffd36e',.2,-.2,.45]]){const R=Wd*rr*(.4+.8*burn),x=lx+Wd*ox2,y=ly+Hd*oy2,g2=c.createRadialGradient(x,y,0,x,y,R);g2.addColorStop(0,col);g2.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.85*burn;c.fillStyle=g2;c.fillRect(x-R,y-R,2*R,2*R)}
    c.globalCompositeOperation='source-over';c.globalAlpha=.55*burn**3;c.fillStyle='#fff8ec';c.fillRect(X0,Y0,Wd,Hd);c.globalAlpha=1
    c.restore()
   }
   c.restore()
   box(-A/2,-B/2,A,B,22,null,'#ffffff33')
  }else if(id===11){
   let X=mx*.54*f,Y=my*.61*f
   for(let i=5;i>0;i--){let r=i*19+6*S(t*2-i*.35);box(X/(1+i*.28)-180-r,Y/(1+i*.28)-62-r,360+r*2,124+r*2,70+r,null,k+(46-i*7).toString(16).padStart(2,'0'))}
   c.scale(1.3,1.3);c.translate(X,Y);c.rotate(x*.08);box(-180,-62,360,124,67,m===2?dark:ink,k);type(text,0,0,37,m===2?k:dark,302);hotspot(0,0,0,360,124)
  }else if(id===12){
   let X=active?mx:200*S(t),Y=active?my:86*C(t*2)
   for(let a=0;a<2;a++)for(let j=-18;j<=18;j++){
    let pts=[];for(let i=-36;i<=36;i++){
     let u=(a?j*13:i*12),v=(a?i*6:j*12);if(a)u*=1.85
     let r=hypot(X-u,Y-v),k1=(down?1:-1)*(.62+f*.76)*exp(-((r/135)**2))
     pts.push([u+(X-u)*k1,v+(Y-v)*k1+8*S(t*2+u*.014)])
    }path(pts,j%3?mid:k,m===2?.85:1.6)
   }disc(X,Y,12,pale)
  }else if(id===13){
   let X=active?mx:200*S(t*1.25),Y=active?my:45*C(t),r=64+f*151
   box(-405,-190,810,380,26,'#1b1a25',soft);c.clip();type(text,0,0,141,'#494858',744)
   c.save();c.beginPath();c.arc(X,Y,r,0,T);c.clip();if(!photo(0,-405,-190,810,380))scene(1,0,0,810,380)
   type(text,-X*.12,-Y*.12,167,pale,880);c.restore();c.beginPath();c.arc(X,Y,r,0,T);c.strokeStyle=pale;c.lineWidth=2;c.stroke()
  }else if(id===14){
   // Exploded Lens: technical exploded view. Seven parts along a tilted optical axis, staggered springs,
   // coated glass, 9-blade iris, knurled focus ring, leader-line labels and a light ray through the glass.
   productStage(['#212a31','#19202c','#0d131c'])
   const A=-.30+.12*y,ca=C(A),sa=S(A),SQ=.34
   const mixc=(a,b,q)=>'#'+[1,3,5].map(n=>Math.round(parseInt(a.slice(n,n+2),16)*(1-q)+parseInt(b.slice(n,n+2),16)*q).toString(16).padStart(2,'0')).join('')
   const base=active?clamp(.5+x*.65):.62+.31*S(t*1.05+.65),spread=38+f*30
   const parts=[
    {kind:'mount',R:100,th:26,at:-150,label:'Bayonet mount',sub:'Brass \u00b7 3-lug'},
    {kind:'glass',R:64,th:10,at:-114,coat:'#5affc8',label:'Rear element',sub:'Aspherical'},
    {kind:'glass',R:84,th:14,at:-82,coat:k,label:'Focus group',sub:'Floating \u00b7 2 elements'},
    {kind:'iris',R:96,th:8,at:-50,label:'Aperture',sub:'9 rounded blades'},
    {kind:'glass',R:100,th:18,at:-14,coat:'#b38cff',label:'Middle group',sub:'Low dispersion'},
    {kind:'ring',R:126,th:74,at:64,label:'Focus ring',sub:'Damped helicoid'},
    {kind:'glass',R:118,th:22,at:112,coat:mixc(k,'#ffffff',.25),label:text||'Front element',sub:'Nano-coated'}
   ]
   const n=parts.length
   parts.forEach((p,i)=>{const e=clamp(base*1.25-abs(i-3)*.045),s=e<=0?0:1-exp(-5.5*e)*C(7*e);p.x=p.at+(i-3)*spread*s;p.vis=s})
   const toScreen=(px,py)=>[px*ca-py*sa,px*sa+py*ca]
   // ground shadow
   {const L0=parts[0].x-30,R1=parts[n-1].x+20,sh=c.createRadialGradient(0,0,10,0,0,1);c.save();c.translate((L0+R1)/2*ca,190+(L0+R1)/2*sa*.3);c.scale((R1-L0)*.62,34);sh.addColorStop(0,'#00000088');sh.addColorStop(1,'#0000');disc(0,0,1,sh);c.restore()}
   c.save();c.rotate(A)
   // light ray, drawn under the glass
   {const L0=parts[0].x-140,R1=parts[n-1].x+220;c.save();c.lineCap='round'
    const beam=gradient(R1,0,L0,0,['#ffffff00',mixc(k,'#ffffff',.5)+'cc',k+'99','#ffffff00']);c.strokeStyle=beam;c.lineWidth=3
    c.setLineDash([26,14]);c.lineDashOffset=-t*60;c.beginPath();c.moveTo(R1,-34);parts.slice().reverse().forEach((p,j)=>{if(p.kind==='glass')c.lineTo(p.x,-34+j*5)});c.lineTo(L0,0);c.stroke()
    c.beginPath();c.moveTo(R1,34);parts.slice().reverse().forEach((p,j)=>{if(p.kind==='glass')c.lineTo(p.x,34-j*5)});c.lineTo(L0,0);c.stroke();c.setLineDash([]);c.restore()}
   const metal=R=>gradient(0,-R,0,R,['#16171c',pale,'#4a4e58','#0f0f15','#5c6170','#1d1e25',mixc(k,'#000000',.4)])
   const cyl=(x0,R,th,fill)=>{c.beginPath();c.ellipse(x0-th,0,R*SQ,R,0,PI/2,PI*1.5);c.lineTo(x0,-R);c.ellipse(x0,0,R*SQ,R,0,-PI/2,PI/2);c.lineTo(x0-th,R);c.fillStyle=fill;c.fill()}
   parts.forEach((p,i)=>{
    const {x:X0,R,th}=p,depth=.55+.45*(i/(n-1))
    c.save();c.globalAlpha=depth*(m===1?.9:1)
    if(p.kind==='ring'){
     cyl(X0,R,th,metal(R))
     c.save();c.beginPath();c.rect(X0-th,-R,th,2*R);c.clip();c.lineWidth=1.6
     for(let j=0;j<48;j++){const ph=-PI/2+(j+.5)/48*PI,yy=R*S(ph);c.strokeStyle=j%2?'#00000066':'#ffffff22';c.beginPath();c.moveTo(X0-th+6,yy);c.lineTo(X0-8,yy);c.stroke()}
     c.restore()
     c.beginPath();c.ellipse(X0,0,R*SQ,R,0,0,T);c.ellipse(X0,0,(R-16)*SQ,R-16,0,0,T,true);c.fillStyle=gradient(0,-R,0,R,['#2a2c34','#8a8f9c','#17181e']);c.fill('evenodd')
     c.strokeStyle=k;c.lineWidth=2;c.beginPath();c.ellipse(X0-th*.5,0,R*SQ,R,0,-PI/2,PI/2);c.stroke()
    }else if(p.kind==='mount'){
     cyl(X0,R,th,metal(R))
     c.beginPath();c.ellipse(X0,0,R*SQ,R,0,0,T);c.ellipse(X0,0,(R-22)*SQ,R-22,0,0,T,true);c.fillStyle=gradient(0,-R,0,R,['#c8a96a','#fff1c9','#7a5d2a','#e2c27d']);c.fill('evenodd')
     for(let j=0;j<3;j++){const a2=j*T/3+.4;c.save();c.translate(X0+C(a2)*(R+6)*SQ,S(a2)*(R+6));c.rotate(a2);box(-6,-14,12,28,4,'#b59656');c.restore()}
     for(let j=0;j<8;j++){const a2=PI*.62+j*.1;disc(X0+C(a2)*(R-11)*SQ+2,S(a2)*(R-11),2.6,'#ffd77a')}
     disc(X0,0,(R-22)*.3,'#05050a')
    }else if(p.kind==='iris'){
     cyl(X0,R,th,'#15151b')
     c.save();c.translate(X0,0);c.scale(SQ,1)
     disc(0,0,R,gradient(0,-R,0,R,['#5a5d6b','#24252e','#3b3d48']))
     const open=.35+.5*(.5+.5*S(t*1.4+.6)),r0=R*(.18+.55*open),rot=t*.25+open*1.6
     const poly=Array.from({length:9},(_,j)=>{const a2=rot+j*T/9;return [C(a2)*r0,S(a2)*r0]})
     c.beginPath();c.arc(0,0,R-6,0,T);poly.slice().reverse().forEach(([a,b],j)=>j?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=gradient(-R,-R,R,R,['#3d3f4b','#1b1c23','#4a4c58']);c.fill('evenodd')
     c.strokeStyle='#ffffff55';c.lineWidth=2
     poly.forEach(([a,b],j)=>{const a2=rot+j*T/9+1.25;c.beginPath();c.moveTo(a,b);c.lineTo(a+C(a2)*(R-6-r0)*1.1,b+S(a2)*(R-6-r0)*1.1);c.stroke()})
     c.beginPath();poly.forEach(([a,b],j)=>j?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fillStyle=gradient(0,-r0,0,r0,['#0b0b14',mixc(k,'#05050a',.7)]);c.fill()
     c.restore()
    }else{
     cyl(X0,R,th,gradient(0,-R,0,R,[mixc(p.coat,'#ffffff',.5)+'66',p.coat+'33','#ffffff22']))
     c.save();c.translate(X0,0);c.scale(SQ,1)
     const gl2=c.createRadialGradient(-R*.25,-R*.35,R*.05,0,0,R);gl2.addColorStop(0,'#ffffffcc');gl2.addColorStop(.28,mixc(p.coat,'#ffffff',.35)+'aa');gl2.addColorStop(.7,mixc(p.coat,'#07070f',.55)+'cc');gl2.addColorStop(1,'#07070fee')
     disc(0,0,R,gl2)
     c.lineWidth=R*.07;c.strokeStyle=gradient(-R,-R,R,R,[p.coat+'00',p.coat+'cc','#ff79c6aa',p.coat+'00']);c.beginPath();c.arc(0,0,R*.74,PI*.95+.3*S(t*.7+i),PI*1.75+.3*S(t*.7+i));c.stroke()
     c.save();c.rotate(-.6);c.beginPath();c.ellipse(-R*.25,-R*.5,R*.36,R*.1,0,0,T);c.fillStyle='#ffffffb0';c.fill();c.restore()
     c.lineWidth=2.5;c.strokeStyle='#ffffffaa';c.beginPath();c.arc(0,0,R-1.5,0,T);c.stroke()
     if(i===n-1){c.strokeStyle='#ffffff33';c.lineWidth=1;for(let j=0;j<5;j++){c.beginPath();c.arc(0,0,R+3+j*2.4,0,T);c.stroke()}}
     c.restore()
    }
    c.restore()
   })
   c.restore()
   // labels with leader lines
   c.lineWidth=1.4
   parts.forEach((p,i)=>{
    const vis=clamp((p.vis-.55)/.3);if(vis<=0)return
    const up=i%2===0,[ax,ay]=toScreen(p.x-p.th*.5,up?-p.R:p.R),ly=up?-216+(i%4)*8:200-(i%4)*8,lx=ax+(up?-14:14)
    c.globalAlpha=vis;c.strokeStyle='#ffffff66';c.beginPath();c.moveTo(ax,ay);c.lineTo(lx,ly+(up?16:-10));c.stroke();disc(ax,ay,3.2,k)
    c.textAlign='center';c.font=font(15,700);c.fillStyle=pale;c.fillText(p.label,lx,ly-(up?14:-6))
    c.font=font(12,500);c.fillStyle='#b5b1c4';c.fillText(p.sub,lx,ly+(up?2:22))
    c.globalAlpha=1
   })
   c.restore()
  }else if(id===15){
   productStage(['#282333','#322a3c','#161822'])
   productCaption(text,words[1],-229,-14)
   const a=x*(.16+.61*f)+.13*S(t),b=y*(.10+.36*f)+.044*C(t)
   productShadow(130,182,204,42)
   c.save();c.translate(133,-5);c.transform(C(a),b,-a*.44,C(b),0,0)
   for(let i=12;i>0;i-=2)box(-153+i*a*5,-191+i,306,382,20,'#241b36',k+'70')
   box(-153,-191,306,382,20,gradient(-155,-187,145,180,[k,'#514970','#1c152e']),pale);c.clip()
   if(!photo(0,-153,-191,306,382)){
    c.save();c.translate(0,0);c.rotate(-.68)
    for(let j=0;j<67;j++){
     c.beginPath();c.ellipse(11*S(j*.057+t*.35),2*C(j*.05),46+j,92+j*.62,j*.039,0,T)
     c.lineWidth=j%7===0?2.2:1;c.strokeStyle=j%7===0?pale:k+'85';c.stroke()
    }
    c.restore()
   }
   c.fillStyle=gradient(-260+a*530,0,130+a*530,220,['#fff0','#fff5','#fff0']);c.fillRect(-153,-191,306,382)
   c.restore();c.restore()
  }else if(id===16){
   productStage(['#272b32','#222733','#141925'])
   const left=-419,top=-210,width=838,height=420
   const split=active?clamp(x*.58+.5,.04,.96):clamp(f+.10*S(t*.8),.04,.96),d=left+split*width
   const picture=(i)=>{
    if(photo(i,left,top,width,height))return
    // The same composition lets the demo compare two grades of one product photo.
    const colors=i?['#e5bd8e','#aa6252','#67383c']:['#aebbc0','#687889','#303b49']
    c.fillStyle=gradient(left,top,419,210,colors);c.fillRect(left,top,width,height)
    disc(208,-77,158,i?'#ffe9af54':'#ffffff2e')
    c.fillStyle=i?'#f7cea753':'#d2deed2e';c.fillRect(left,112,width,100)
    productShadow(40,125,248,37)
    c.save();c.rotate(-.17)
    box(-151,-60,297,153,41,gradient(-150,-50,160,110,[colors[0],colors[2],colors[0]]),'#ffffff68')
    box(-121,-102,112,55,12,gradient(-120,0,-9,0,[colors[2],colors[0],colors[2]]))
    disc(29,13,81,gradient(-47,-60,110,87,['#ddd9d1','#403742','#131921','#bcb7ae']))
    disc(29,13,65,'#28252f');disc(29,13,52,gradient(-20,-38,76,59,[colors[1],'#161d2a','#543955']))
    disc(15,-1,15,'#fff4');disc(43,30,7,k+'bb')
    disc(-100,-21,8,k);c.restore()
   }
   c.save();box(left,top,width,height,16);c.clip();picture(1)
   c.save();c.beginPath();c.rect(left,top,d-left,height);c.clip();picture(0);c.restore();c.restore()
   for(let j=0;j<2;j++){
    const X=j?306:-306
    box(X-82,top+21,164,35,17,'#161921d9','#ffffff50')
    type(words[j]||'',X,top+39,17,pale,148,700)
   }
   path([[d,top],[d,top+height]],pale,2);disc(d,0,24,'#fff9f1')
   path([[d-6,-6],[d-12,0],[d-6,6]],dark,2);path([[d+6,-6],[d+12,0],[d+6,6]],dark,2)
   c.restore()
  }else if(id===17){
   let a=o.motion===3?(o.reverse?1-p:p):.5-.5*C(t*.7)
   for(let i=22;i>=0;i--){let r=fract(i/23+a*1.95),w=120+r*r*(990+f*303);c.globalAlpha=.18+.8*r;c.save();c.rotate(.32*S(r*5+a*4));box(-w/2+mx*.07,-w*.29,w,w*.58,31,null,k);c.restore()}
   c.globalAlpha=1;let b=a*(words.length-1);type(words[Math.round(b)]||text,0,0,89+47*(b-Math.round(b)),pale,738)
  }else if(id===18){
   let a=o.motion===3?(o.reverse?1-p:p):.5-.5*C(t*.83)
   // The scene is drawn once into a cached snapshot and copied into each of the 32 tiles (it was redrawn 32 times per frame).
   const M=c.getTransform(),sd=hypot(M.a,M.b),key=[W,H,M.a,M.b,M.c,M.d,M.e,M.f,k,text,img.map(q=>q?.naturalWidth?[q.currentSrc||q.src,q.naturalWidth,q.naturalHeight].join('|'):'').join(','),o.font,o.weight||0,o.tracking||0].join(':')
   let snap=canvas._tile
   if(!snap||snap.key!==key){c.save();c.beginPath();c.rect(-374,-187.5,748,375);c.clip();scene(1,0,0,748,375);type(text,0,0,102,pale,660);c.restore()
    const X0=M.a*-374+M.c*-187.5+M.e,Y0=M.b*-374+M.d*-187.5+M.f,Wd=748*sd,Hd=375*hypot(M.c,M.d)
    snap=create();snap.width=max(1,Math.ceil(Wd));snap.height=max(1,Math.ceil(Hd));snap.getContext('2d').drawImage(canvas,X0,Y0,Wd,Hd,0,0,Wd,Hd)
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.restore();snap.key=key;canvas._tile=snap}
   for(let j=0;j<8;j++)for(let i=0;i<4;i++){
    let q=rnd(i+j*24+1),v=1-ease(clamp((a-q*.29)*1.5)),X=(j-3.5)*93,Y=(i-1.5)*93
    c.save();c.translate(X*(1+v*.24)+v*f*360*S(q*52),Y+v*f*350*C(q*52));c.rotate(v*(q-.5)*4);c.scale(1-.58*v,1-.58*v);box(-45,-45,90,90,6,k);c.clip();c.translate(-X,-Y);c.drawImage(snap,-374,-187.5,748,375);c.restore()
   }
  }else if(id===19){
   let a=(o.motion===3?(o.reverse?1-p:p):.5-.5*C(t*.77))*(words.length-1)
   for(let j=words.length-1;j>=0;j--){
    let r=j-a,top=max(-1,min(2,r))
    if(r<=-1)continue
    c.save();c.translate(r<0?-875*ease(-r):top*71*f,top*47*f);c.rotate(r<0?.32*r:.077*top);c.scale(1-top*.053,1-top*.053)
    box(-314,-166,628,332,21,ink,pale);c.clip();scene(j,0,0,628,332);type(words[j],0,0,62,pale,545);c.restore()
   }
  }else if(id>=20&&id<=22){
   // Procedural fragment field with a bounded resolution on low-power devices.
   let sw=buf.width,sh=buf.height,arr=g.createImageData(sw,sh),d=arr.data,rgb=[1,3,5].map(n=>parseInt(k.slice(n,n+2),16))
   if(id===22&&img[0]?.naturalWidth&&!texture){
    let im=img[0],z=max(sw/im.width,sh/im.height)
    g.drawImage(im,(sw-im.width*z)/2,(sh-im.height*z)/2,im.width*z,im.height*z)
    texture=g.getImageData(0,0,sw,sh).data
   }
   let layer=!texture&&gpu?.paint(t,f,x,y,rgb)
   if(layer)c.drawImage(layer,-w*.55,-h*.55,1.1*w,1.1*h)
   else{
   if(texture)water(sw,sh,t)
   for(let j=0,q=0;j<sh;j++)for(let i=0;i<sw;i++,q+=4){
    let u=(i/sw-.5)*2,v=(j/sh-.5)*1.45,dx=u-x*.64,dy=v-y*.55,r=sqrt(dx*dx+dy*dy),a,b,l
    if(id===20){let w=v+.26*S(u*3+t*.7)+.1*S(7*u-t+v*4)+.18*f*C(9*r-t*.8)
     a=exp(-abs(w)*5)*(1+.29*S(42*u+v*13+t));b=.76*exp(-abs(w-.18*S(t+u*6))*6);l=.06+.15*exp(-r*3)}
    if(id===21){let w=S(u*4+2*C(v*3+t)+t*.35)+C(v*5+1.6*S(u*4-t*.8))+.38*S(r*9-t)
     a=.48+.48*S(w*(3+f*5)+t);b=.35+.36*C(w*(4+f*4)+t);l=.42*pow4(C(w*(6+f*4)+t))}
    if(id===22){let w=r*(16+f*34)-t*3+S(4*v+t)+S(3*u-t)*.36+.55*S(Math.atan2(v,u)*6+t*.7)
     a=.47+.31*S(w);b=.49*pow4(C(w-.24));l=.45*pow4(C(w*.5+.45))}
    for(let n=0;n<3;n++)d[q+n]=m===2?(a>.57&&a<.65?rgb[n]:rgb[n]*.09):rgb[n]*a+rgb[(n+1)%3]*b*(m===1?.25:.66)+l*170
    if(texture){
     let n=j*sw+i,dx=(fluidA[n]-fluidA[n-1])||0,dy=(fluidA[n]-fluidA[n-sw])||0
     let X=clamp(Math.round(i+(dx*11+S(25*r-t*3)*4)*f),0,sw-1),Y=clamp(Math.round(j+(dy*11+C(r*23-t*3)*4)*f),0,sh-1)
     for(let ch=0;ch<3;ch++)d[q+ch]=texture[(Y*sw+X)*4+ch]*(.86+a*.17)+d[q+ch]*.11+dx*28
    }
    d[q+3]=255
   }
   g.putImageData(arr,0,0);c.drawImage(buf,-w*.55,-h*.55,1.1*w,1.1*h)}
  }else if(id>=23&&id<=25){
   let labels=words.length?words:['Home']
   if(id===23){
    for(let j=0;j<4;j++){c.beginPath();c.ellipse(0,0,248+f*121-j*35,128+f*55-j*22,.17*S(t+j),0,T);c.strokeStyle=mid;c.lineWidth=1.3;c.stroke()}
    let b=c.createRadialGradient(-19,-35,0,0,0,87);b.addColorStop(0,pale);b.addColorStop(.4,k);b.addColorStop(1,dark);disc(0,0,76,b)
   }else if(id===25){
    // Globe Links: lit, tilted globe; cities at real coordinates; great-circle arcs with travelling comets.
    const glow=(gx,gy,r,col)=>{const gr=c.createRadialGradient(gx,gy,0,gx,gy,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');disc(gx,gy,r,gr)}
    const R=186+f*22,tilt=-.38,rot=t*.16+x*1.6,ct=C(tilt),st=S(tilt),mixc=(a,b,q)=>'#'+[1,3,5].map(z=>Math.round(parseInt(a.slice(z,z+2),16)*(1-q)+parseInt(b.slice(z,z+2),16)*q).toString(16).padStart(2,'0')).join('')
    const places={'new york':[40.7,-74],london:[51.5,-.1],tokyo:[35.7,139.7],sydney:[-33.9,151.2],paris:[48.9,2.35],berlin:[52.5,13.4],dubai:[25.2,55.3],singapore:[1.35,103.8],'hong kong':[22.3,114.2],'los angeles':[34.05,-118.2],'san francisco':[37.8,-122.4],toronto:[43.7,-79.4],mumbai:[19.1,72.9],delhi:[28.6,77.2],'sao paulo':[-23.5,-46.6],'mexico city':[19.4,-99.1],'cape town':[-33.9,18.4],lagos:[6.5,3.4],nairobi:[-1.3,36.8],cairo:[30,31.2],istanbul:[41,29],moscow:[55.8,37.6],seoul:[37.6,127],shanghai:[31.2,121.5],beijing:[39.9,116.4],amsterdam:[52.4,4.9],madrid:[40.4,-3.7],rome:[41.9,12.5],stockholm:[59.3,18.1],dublin:[53.3,-6.3],birmingham:[52.5,-1.9],manchester:[53.5,-2.2],chicago:[41.9,-87.6],miami:[25.8,-80.2],'buenos aires':[-34.6,-58.4],lima:[-12,-77],auckland:[-36.8,174.8],bangkok:[13.8,100.5],jakarta:[-6.2,106.8],riyadh:[24.7,46.7]}
    const vec=(lat,lon)=>{const a=lat*PI/180,b=lon*PI/180;return [C(a)*C(b),S(a),C(a)*S(b)]}
    const proj=([px,py,pz],lift=1)=>{const cr=C(rot),sr=S(rot),x1=px*cr-pz*sr,z1=px*sr+pz*cr,y2=py*ct-z1*st,z2=py*st+z1*ct;return [x1*R*lift,-y2*R*lift,z2]}
    glow(0,0,R*1.55,k+'30')
    const ocean=c.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R);ocean.addColorStop(0,mixc(k,'#1a1830',.62));ocean.addColorStop(.7,'#0c0b16');ocean.addColorStop(1,'#05050a');disc(0,0,R,ocean)
    for(let j=0;j<1500;j++){
     const yy=1-2*(j+.5)/1500,rr=sqrt(1-yy*yy),a=j*2.399963,[sx,sy,sz]=proj([rr*C(a),yy,rr*S(a)])
     if(sz<.02)continue
     const lit=clamp(.3+.7*(-sx/R*.55-sy/R*.6+sz*.6)),sz2=1.4+1.6*sz;c.globalAlpha=.3+.7*sz*lit;c.fillStyle=lit>.55?mixc(k,'#ffffff',.4):k;c.fillRect(sx-sz2/2,sy-sz2/2,sz2,sz2)
    }
    c.globalAlpha=1;c.lineWidth=1
    for(let g2=0;g2<12;g2++){const lon=g2*30,pts=[];for(let la=-90;la<=90;la+=6)pts.push(proj(vec(la,lon)));c.strokeStyle=k+'2a';c.beginPath();let pen=false;for(const [px,py,pz] of pts){if(pz>0){pen?c.lineTo(px,py):c.moveTo(px,py);pen=true}else pen=false}c.stroke()}
    for(let la=-60;la<=60;la+=30){const pts=[];for(let lo=0;lo<=360;lo+=6)pts.push(proj(vec(la,lo)));c.strokeStyle=k+(la?'2a':'55');c.beginPath();let pen=false;for(const [px,py,pz] of pts){if(pz>0){pen?c.lineTo(px,py):c.moveTo(px,py);pen=true}else pen=false}c.stroke()}
    const rim=c.createRadialGradient(0,0,R*.86,0,0,R*1.08);rim.addColorStop(0,'#fff0');rim.addColorStop(.7,k+'55');rim.addColorStop(1,'#fff0');disc(0,0,R*1.08,rim)
    const night=c.createLinearGradient(-R*.6,-R*.6,R*.9,R*.9);night.addColorStop(0,'#00000000');night.addColorStop(.55,'#00000022');night.addColorStop(1,'#000000aa');disc(0,0,R,night)
    const cities=labels.map((word,i)=>{const key=word.toLowerCase().trim(),ll=places[key]||[(rnd(i*13.1+key.length)-.5)*110,(rnd(i*7.7+key.length*3)-.5)*340];return {i,word,v:vec(ll[0],ll[1])}})
    const hub=cities[0]
    cities.forEach((ct2,j)=>{
     if(j===0||!hub)return
     const a=hub.v,b=ct2.v,dot=clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1),om=Math.acos(dot),so=S(om)||1,pts=[]
     for(let s2=0;s2<=40;s2++){const q=s2/40,wa=S((1-q)*om)/so,wb=S(q*om)/so,p3=[a[0]*wa+b[0]*wb,a[1]*wa+b[1]*wb,a[2]*wa+b[2]*wb];pts.push(proj(p3,1+.22*S(PI*q)*min(1,om)))}
     c.lineWidth=2;c.lineCap='round'
     for(let s2=1;s2<pts.length;s2++){const [x0,y0,z0]=pts[s2-1],[x1,y1,z1]=pts[s2];const vis=z0>-.08||hypot(x0,y0)>R;c.strokeStyle=vis?k+'b0':k+'26';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
     const hq=fract(t*.35+j*.27),hi2=Math.round(hq*40),[hx,hy,hz]=pts[hi2];if(hz>-.08||hypot(hx,hy)>R){glow(hx,hy,16,'#ffffffcc');disc(hx,hy,3.2,'#fff')}
    })
    const placed=cities.map(cc=>{const [sx,sy,sz]=proj(cc.v);return {...cc,sx,sy,sz}}).sort((a,b)=>a.sz-b.sz)
    for(const p of placed){
     const vis=clamp((p.sz+.15)/.35);if(vis<=0)continue
     c.globalAlpha=vis
     const ph=fract(t*.8+p.i*.31);c.lineWidth=1.5;c.strokeStyle=k;c.globalAlpha=vis*(1-ph);c.beginPath();c.ellipse(p.sx,p.sy,4+ph*22,(4+ph*22)*max(.25,p.sz),0,0,T);c.stroke();c.globalAlpha=vis
     disc(p.sx,p.sy,5,pale);disc(p.sx,p.sy,2.6,k)
     const out=hypot(p.sx,p.sy)||1,lx=p.sx+p.sx/out*70,ly=p.sy+p.sy/out*42+(p.sy<0?-14:14)
     path([[p.sx,p.sy],[lx,ly]],'#ffffff70',1.3)
     const on=hypot(lx-mx,ly-my)<80&&active||hasFocus&&focusIndex===p.i
     c.font=font(17,700);const tw=c.measureText(p.word).width+30
     c.save();c.globalAlpha=.35;box(lx-tw/2-4,ly-19+3,tw+8,42,21,'#000');c.restore();box(lx-tw/2,ly-19,tw,38,19,on?k:'#13121bdd',on?pale:k+'aa')
     type(p.word,lx,ly+1,17,on?dark:pale,170,700);hotspot(p.i,lx,ly,tw,38)
     c.globalAlpha=1
    }
   }
   if(id!==25){
   let items=labels.map((word,i)=>{let a=T*i/labels.length+t*.12+x*.36
    if(id===24)a=T*(i+offset)/labels.length+.065*S(t)
    let X=id===24?S(a)*(240+f*137):id===23?(248+f*121)*C(a):284*C(a)
    let Y=id===24?18*C(a):id===23?(128+f*55)*S(a):(114+112*f)*S(a)
    return {i,word,X,Y,d:C(a)}
   }).sort((a,b)=>a.d-b.d)
   for(let {i,word,X,Y,d} of items){c.save();c.translate(X,Y)
    if(id===24){let s=.79+d*.22;c.scale(s,s);c.rotate(X/2700)
     box(-142,-173,284,346,19,ink,pale);c.clip();scene(i,0,0,284,346);type(word,0,103,31,pale,246);hotspot(i,0,0,277,338)
    }else{
     if(id===25)path([[0,0],[-X*.47,-Y*.47]],k,1.5)
     let hi=hypot(X-mx,Y-my)<87&&active
     box(-92,-30,184,60,30,hi?k:dark,k);type(word,0,1,24,hi?dark:pale,156,700);hotspot(i,0,0,184,60)
    }c.restore()
   }
   }
  }else if(id===26){
   // Ridge Flight: flying over receding ridges at golden hour. Aerial perspective, low cloud, sun rays, birds.
   const mixc=(a,b,q)=>'#'+[1,3,5].map(z=>Math.round(parseInt(a.slice(z,z+2),16)*(1-q)+parseInt(b.slice(z,z+2),16)*q).toString(16).padStart(2,'0')).join('')
   const glow=(gx,gy,r,col)=>{const gr=c.createRadialGradient(gx,gy,0,gx,gy,r);gr.addColorStop(0,col);gr.addColorStop(1,col.slice(0,7)+'00');disc(gx,gy,r,gr)}
   const H0=-40+my*.08,sunX=mx*.12-60,sunY=H0-36,sky=mixc(k,'#ffb27a',.45),haze=mixc(k,'#ffd2b0',.55)
   c.fillStyle=gradient(0,-h/2,0,H0+40,['#0b0918',mixc(k,'#1a1430',.55),sky,haze]);c.fillRect(-w/2,-h/2,w,h)
   glow(sunX,sunY,h*.95,'#fff0d4aa');disc(sunX,sunY,46,'#fff6e2')
   c.save();c.globalCompositeOperation='lighter'
   for(let i=0;i<12;i++){const a=PI*.05+i*PI*.075+.04*S(t*.3+i),len=h*1.5;c.globalAlpha=.035+.03*S(t*.6+i*1.7);c.fillStyle='#ffe9c4';c.beginPath();c.moveTo(sunX,sunY);c.lineTo(sunX+C(a)*len,sunY+S(a)*len);c.lineTo(sunX+C(a+.05)*len,sunY+S(a+.05)*len);c.closePath();c.fill()}
   c.restore()
   const N=10,sp=.055*(1+f),ph=t*sp*N,layers=[]
   for(let i=0;i<N;i++){const d=fract((i+ph)/N),idn=floor((i+ph)/N)*N+i;layers.push([d,idn])}
   layers.sort((a,b)=>a[0]-b[0])
   for(const [d,idn] of layers){
    const e=d**1.7,y=H0+e*(h*.62),amp=(28+260*e)*(.75+.5*rnd(idn*1.3)),fade=clamp(d*6)*clamp((1-d)*9),ink=mixc(haze,mixc(k,'#0a0812',.8),clamp(e*1.2)),seed=idn*7.13,sc=.004/(.25+e)
    c.globalAlpha=fade;c.beginPath();c.moveTo(-w/2-10,h/2+10)
    for(let xx=-w/2-10;xx<=w/2+10;xx+=7){const q=(xx-mx*e*.5)*sc+seed;c.lineTo(xx,y-amp*(.6*abs(S(q*1.9))**1.4+.28*abs(S(q*4.3+seed))+.12*S(q*11+seed)))}
    c.lineTo(w/2+10,h/2+10);c.closePath();c.fillStyle=ink;c.fill()
    if(e>.08&&e<.75){const mist=c.createLinearGradient(0,y-amp*.35,0,y+30);mist.addColorStop(0,haze+'00');mist.addColorStop(1,haze+'66');c.fillStyle=mist;c.fillRect(-w/2,y-amp*.35,w,amp*.35+30)}
    if(rnd(idn*3.9)>.55&&e>.12&&e<.5){const cy=y-amp*.25,drift=(t*20*(1+e))%w;c.globalAlpha=fade*.5;for(let j=0;j<5;j++){const cx=((rnd(idn+j)*w+drift)%(w+300))-w/2-150;c.beginPath();c.ellipse(cx,cy,120+80*rnd(idn*j+2),12+8*e,0,0,T);c.fillStyle=haze+'cc';c.fill()}}
    c.globalAlpha=1
   }
   c.strokeStyle='#120e18';c.lineWidth=2.2;c.lineCap='round'
   for(let i=0;i<5;i++){const bx=((i*140+t*38)%(w+200))-w/2-100,by=-150+28*S(i*2.1+t*.4)+i*14,flap=S(t*7+i*1.3)*7,s2=.7+.25*rnd(i)
    c.beginPath();c.moveTo(bx-12*s2,by-flap*s2);c.quadraticCurveTo(bx-5*s2,by-3*s2,bx,by);c.quadraticCurveTo(bx+5*s2,by-3*s2,bx+12*s2,by-flap*s2);c.stroke()}
  }else if(id===27){
   c.globalCompositeOperation='lighter'
   for(let i=1;i<1300;i++){
    let a=rnd(i)*T+t*.052,l=fract(rnd(i+733)+t*.19),r=(14+l*l*771)*(.6+.6*rnd(i*43)),X=mx*.46,Y=my*.5
    let h=r*(1+(.06+.21*f)*l);c.globalAlpha=.12+l*.87
    path([[X+r*C(a),Y+r*S(a)],[X+h*C(a),Y+h*S(a)]],i%4?k:pale,.37+2*l*l)
   }
  }else if(id===28){
   let X=mx*.64,Y=my*.59
   // Glow as a wide faint stroke under a thin one (no shadowBlur: it ran a blur filter on 28 full-size frames each frame).
   for(let i=0;i<28;i++){
    let a=fract((i+t*1.5)/28),d=86+pow4(a)*(1060+f*700),col=i%5?k:pale
    c.beginPath();c.roundRect((1-a)*X-d/2,(1-a)*Y-d*.31,d,d*.62,3);c.strokeStyle=col;c.globalAlpha=(.1+.88*a)*.22;c.lineWidth=7;c.stroke();c.globalAlpha=.1+.88*a;c.lineWidth=1.35;c.stroke()
   }
   for(let i=-9;i<=9;i++){path([[X,Y],[i*129,h*.6]],soft);path([[X,Y],[i*129,-h*.6]],soft)}
  }
  if(m===2&&![5,6,7,11,12,20,21,22].includes(id)){
   c.globalCompositeOperation='source-atop';c.fillStyle=dark+'90'
   for(let a=-h;a<h;a+=7)c.fillRect(-w,a,w*2,2)
  }
  } /* end legacy drawings */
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