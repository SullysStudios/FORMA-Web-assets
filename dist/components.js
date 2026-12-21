// All components work in isolation. Inputs are plain data, never markup.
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
  /* collection 260 */
  if (id>=260 && id<280) {
    (function renderSection(n){
// Render text on the same centred baseline for all masks, cutaways and reflections.
const cursorX=active?mx:395*S(.79*t)
const cursorY=active?my:120*S(.93*t)
function headline(size=202,weight=850,width=846){
  c.font=font(size,weight)
  c.textAlign='center'
  c.textBaseline='middle'
  const metrics=c.measureText(text)
  const widthScale=min(1,width/max(1,metrics.width))
  const centre=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2||size*.04
  return (fill,x=0,y=0,line=0)=>{
    c.save()
    c.translate(x,y+centre)
    c.scale(widthScale,1)
    if(line){c.lineWidth=line;c.strokeStyle=fill;c.strokeText(text,0,0)}
    else {c.fillStyle=fill;c.fillText(text,0,0)}
    c.restore()
  }
}
function windowed(x,y,width,height,fn){
  c.save()
  c.beginPath()
  c.rect(x,y,width,height)
  c.clip()
  fn()
  c.restore()
}
function glyphs(size,weight,space,fn){
  const chars=Array.from(text).slice(0,48)
  c.save()
  c.font=font(size,weight)
  c.textAlign='center'
  c.textBaseline='middle'
  const spans=chars.map(ch=>c.measureText(ch).width+space)
  const len=spans.reduce((a,b)=>a+b,0)
  const ratio=min(1,835/max(1,len))
  c.scale(ratio,min(1,ratio*2.1))
  let edge=-len/2
  for(let i=0;i<chars.length;i++){
    const centre=edge+spans[i]/2
    c.save()
    c.translate(centre,0)
    fn(chars[i],i,centre*ratio,spans[i],ratio)
    c.restore()
    edge+=spans[i]
  }
  c.restore()
  return len*ratio
}
c.lineJoin='round'
if(n===0){
  const write=headline(190)
  write(gradient(0,-155,0,6,[pale,k]),0,-89)
  for(let i=0;i<28;i++){
    const level=6+i*6
    const shift=(2+f*i*1.3)*S(i*1.8-t*3+cursorX*.01)
    windowed(-480,level,960,4.8,()=>{
      c.translate(shift,8)
      c.scale(1,-1)
      c.globalAlpha*=.54*(1-i/28)
      write(k,0,-89)
    })
  }
  path([[-456,4],[456,4]],mid)
  for(let i=0;i<8;i++)box(348*S(6*i+t*.5),10+i*17,20+36*rnd(i),1,0,mid)
}else if(n===1){
  const write=headline(212,770)
  c.rotate(-.06)
  write(pale)
  const span=14+26*f, end=cursorX*.96
  for(let i=0;i<2;i++){
    const yLine=(i?1:-1)*13
    path([[-440,yLine],[440,yLine]],'#12111c88',3)
    for(let xLine=-436;xLine<437;xLine+=span)disc(xLine,yLine,3,dark)
  }
  const thread=[]
  let parity=1
  for(let xLine=-436;xLine<end;xLine+=span){
    thread.push([xLine,parity*13])
    parity*=-1
  }
  thread.push([end,0])
  path(thread,dark,9)
  path(thread,k,5)
  c.strokeStyle=k;c.lineWidth=4;c.beginPath()
  c.moveTo(end,0)
  c.bezierCurveTo(end+100,-74,end-85,-188,end+49,-177+cursorY*.15)
  c.stroke()
}else if(n===2){
  const write=headline(255,620)
  const beam=cursorX*.95
  write('#623f2a',0,4,3)
  write(gradient(0,-112,0,112,['#704938',k,'#fff8db',k,'#885639',k]),0,0,2)
  write(gradient(beam-300,-30,beam+300,80,[k,'#885533',k,pale,k,'#91562e',k]))
  c.globalAlpha*=.35+.65*f
  write(gradient(beam-96,-40,beam+96,0,['#ffffff00','#ffffff20','#fffde5','#ffffff00']))
  for(const side of [-1,1]){
    const px=side*373,py=side*102
    const extent=10+27*f*(.5+.5*S(t*2+side))
    path([[px,py-extent],[px+2,py-2],[px+extent,py],[px+2,py+2],[px,py+extent],[px-2,py+2],[px-extent,py],[px-2,py-2]],k,1,true)
  }
}else if(n===3){
  const write=headline(218,880)
  write(pale)
  const centre=cursorX*.83,radius=85+36*f
  for(let i=-16;i<16;i++){
    const cx=centre+i*radius/16
    const rel=(i+.5)/16
    windowed(cx,-169,radius/16+.26,338,()=>{
      box(cx,-170,radius/16+1,340,0,dark)
      const bow=(1-rel*rel)*f
      c.scale(1,1+bow*.52)
      write(k,rel*radius*bow*.66)
    })
  }
  box(centre-radius,-171,2*radius,342,13,gradient(centre-radius,0,centre+radius,0,['#ffffff45','#ffffff05','#ffffff00','#ffffff25']),k)
  box(centre-radius+10,-155,3,310,1,'#ffffff77')
}else if(n===4){
  const curve=a=>S(a*.006+t*.64+cursorX*.002)*(24+78*f)+a*.045
  const trail=[]
  for(let i=-435;i<=435;i+=5)trail.push([i,curve(i)+93])
  path(trail,soft,5)
  c.setLineDash([5,10]);path(trail,k,2);c.setLineDash([])
  disc(cursorX,curve(cursorX)+93,8,k)
  glyphs(166,695,2,(ch,i,px)=>{
    c.translate(0,curve(px))
    c.rotate(Math.atan((curve(px+1)-curve(px-1))/2))
    c.fillStyle=abs(px-cursorX)<72?k:pale
    c.fillText(ch,0,0)
  })
}else if(n===5){
  const write=headline(220,950,759)
  const dx=cursorX*.00095+.34,dy=.58+cursorY*.001
  c.transform(1,-.14,-.12,1,-10,-16)
  const steps=12+floor(f*37)
  for(let i=steps;i>=1;i--){
    write(i===steps?k:i%6?'#6e3430':'#aa5136',i*dx,i*dy,2)
  }
  write(gradient(0,-115,0,100,[pale,k,'#e38962']))
}else if(n===6){
  path([[-431,-204],[431,-204]],mid,2)
  glyphs(139,750,8,(ch,i,px)=>{
    const swing=(.035+.085*f)*S(t*(1.65+i*.047)+i*.78+cursorX*.004)
    disc(0,-204,4,k)
    c.translate(0,-204)
    c.rotate(swing)
    path([[0,4],[0,127]],'#ffffff66',1.4)
    disc(0,130,4,pale)
    c.fillStyle=abs(px-cursorX)<80?k:pale
    c.fillText(ch,0,205)
  })
}else if(n===7){
  box(-450,-204,900,408,6,'#eee9dc')
  for(const a of [-1,1])for(const b of [-1,1]){
    const px=a*411,py=b*165
    path([[px-10,py],[px+10,py]],dark)
    path([[px,py-10],[px,py+10]],dark)
    c.beginPath();c.arc(px,py,7,0,T);c.strokeStyle=dark;c.stroke()
  }
  c.globalCompositeOperation='multiply'
  const write=headline(218,920,753),sep=5+23*f
  write('#249dce',-sep*cursorX/395,sep*S(t))
  write(k,sep*cursorX/395,-sep*S(t))
  write('#39244499',0,0)
}else if(n===8){
  const write=headline(186,990,705)
  c.transform(1,0,-.24,1,30,0)
  const pull=50+f*85+cursorX*.09
  for(let i=0;i<22;i++){
    const offset=pull*(.3+.7*rnd(31+i))*(.8+.2*S(t*4+i))
    windowed(-475,-85+8*i,930,2+4*rnd(i),()=>write(mid,-offset))
  }
  write(k)
  for(let i=0;i<5;i++)windowed(-460,-60+29*i,920,2.5,()=>write(pale,-pull*.19))
  path([[-407,100],[350,100]],k,3)
  path([[350,100],[326,86],[391,100],[326,114]],k,1,true)
}else if(n===9){
  const orbit=[]
  for(let i=0;i<=56;i++){
    const a=i*T/56
    orbit.push([412*C(a),(.48+.55*f)*204*S(a)+75*C(a)+cursorY*.12])
  }
  path(orbit,soft)
  for(let i=0;i<100;i++){
    const px=880*(rnd(i)-.5),py=472*(rnd(i+190)-.5)
    disc(px,py,1+.7*C(t*1.7+i),i%5?mid:pale)
  }
  headline(183,390,682)(pale)
  for(let i=0;i<3;i++){
    const a=t*.65+cursorX*.002+i*2.1
    const px=412*C(a),py=(.48+.55*f)*204*S(a)+75*C(a)+cursorY*.12
    disc(px,py,18,k+'24')
    disc(px,py,5,k)
    path([[px-16,py],[px+16,py]],pale)
    path([[px,py-16],[px,py+16]],pale)
  }
}else if(n===10){
  const write=headline(202,950,796)
  const span=82
  for(let i=-5;i<5;i++){
    const rise=(9+36*f)*(1+.36*S(t+cursorX*.004))*(i%2?1:-1)
    c.save()
    c.transform(1,rise/span,0,1,0,-rise*(i+.5))
    windowed(i*span,-150,span+.33,300,()=>{
      box(i*span,-150,span+1,300,0,rise>0?k:pale)
      write(dark)
      box(i*span,-150,span+1,300,0,gradient(i*span,0,(i+1)*span,0,rise>0?['#18142c57','#00000000']:['#00000000','#18142c57']))
    })
    c.restore()
  }
}else if(n===11){
  const span=glyphs(139,680,7+(1+cursorX/520)*f*24,ch=>{
    c.fillStyle=pale
    c.fillText(ch,0,0)
  })
  for(const side of [-1,1]){
    const edge=side*(span/2+10)
    path([[edge,-119],[edge,143]],k,2)
    disc(edge,143,5,k)
  }
  path([[-445,143],[445,143]],soft)
  for(let i=-32;i<=32;i++){
    const px=13.75*i
    path([[px,143],[px,i%4?151:163]],abs(px)<span/2?k:soft,1.5)
  }
  type(Math.round(span)+' px',0,-143,21,k,180,500)
}else if(n===12){
  const write=headline(222,880,710)
  for(let i=6;i>=1;i--){
    c.globalAlpha=.97-i*.13
    write(k,i*(2+5*f),i*(2+4*f),1.5)
  }
  c.globalAlpha=1
  write(dark)
  write(pale,0,0,2)
  const edge=cursorX*1.25
  c.beginPath();c.moveTo(-520,-170);c.lineTo(edge+69,-170)
  c.lineTo(edge-69,170);c.lineTo(-520,170);c.clip()
  write(k)
}else if(n===13){
  const shift=cursorX*.25*f
  type(text,-101+shift,-96,183,pale,556,875)
  type(words[1]||text,101-shift,86,183,k,556,875)
  for(const s of [-1,1]){
    c.save();c.translate(s*(331-shift),-s*93);c.rotate(.15*S(t)+PI*(s<0))
    path([[-50,0],[50,0]],pale,10)
    path([[6,-44],[50,0],[6,44]],pale,10)
    c.restore()
  }
  path([[-422,-4],[422,-4]],mid)
}else if(n===14){
  glyphs(178,825,5,(ch,i,px,span)=>{
    const proximity=exp(-(((px-cursorX)/146)**2))
    const angle=(.26+f*.97)*proximity+.1*S(t+i)
    c.translate(0,-19*proximity)
    const side=span*.25*S(angle)
    const width=span*C(angle)
    box(-width/2-side,-122,side+4,244,2,mid)
    c.scale(C(angle),1)
    box(-span/2+1,-122,span-2,244,6,i%2?k:pale)
    c.fillStyle=dark
    c.fillText(ch,0,0)
  })
}else if(n===15){
  const write=headline(320,560,530)
  const scan=cursorX*(.2+.48*f)
  for(const base of [-163,-93,83,154]){
    path([[-397,base],[397,base]],soft)
    for(const side of [-1,1])disc(side*396,base,3,k)
  }
  write(pale)
  c.save()
  disc(scan,0,104,dark);c.clip()
  c.translate(-.32*scan,0)
  c.scale(1.32,1.32)
  write(k)
  c.restore()
  c.beginPath();c.arc(scan,0,104,0,T);c.strokeStyle=k;c.lineWidth=2;c.stroke()
  path([[scan,-206],[scan,206]],mid)
}else if(n===16){
  const write=headline(186,930)
  write(k,0,0,3)
  c.globalCompositeOperation='source-atop'
  box(-455,-155,910,310,0,gradient(0,-155,0,155,[k,dark,k]))
  for(let i=-13;i<=13;i++){
    const vein=[]
    for(let j=-460;j<=460;j+=6){
      const phase=j*.018+i*.095+t*.6+cursorX*.002
      vein.push([j,i*12+24*S(phase)+15*S(phase*2.2)+6*C(j*.08+t)])
    }
    path(vein,i%4===0?pale:k,1+f*4*rnd(20+i))
  }
  c.globalCompositeOperation='source-over'
  write(pale,0,0,1.4)
}else if(n===17){
  c.rotate(-.085)
  box(-411,-137,601,274,14,k)
  type(text,-111,0,143,dark,526,910)
  const tilt=.04+.13*cursorX/500
  c.save();c.translate(195,-137);c.rotate(-tilt)
  box(0,0,205,274,12,pale)
  c.translate(107,137);c.rotate(PI/2)
  type(words[1]||text,0,0,78,dark,226,740)
  c.restore()
  for(let i=-6;i<=6;i++){
    const d=5+6*f
    disc(192,i*21,d*(1+.24*C(i*.86-t*4)),dark)
    for(const xLine of [-385,374])disc(xLine,i*20,d*.44,dark)
  }
}else if(n===18){
  const write=headline(224,870)
  const sunX=cursorX*.51,sunY=46*S(t*.89)+cursorY*.14
  write(pale)
  c.save()
  disc(sunX,sunY,124+68*f,gradient(0,-200,0,216,[pale,k,'#bf5d53']))
  c.clip()
  write('#322039')
  for(let i=0;i<13;i++)box(-500,88+10*i,1000,1+i*.43,0,dark)
  c.restore()
}else{
  glyphs(154,820,42,(ch,i,px,span)=>{
    const rise=(36+78*f)*exp(-(((px-cursorX)/104)**2))
    c.translate(0,47-rise);c.rotate(rise*.0012*(i%2?1:-1))
    box(-span/2+5,-88,span-10,200,16,'#563851')
    box(-span/2+5,-98,span-10,200,16,i%2?pale:k)
    box(-span/2+13,-90,span-26,184,10,null,'#12121b66')
    c.fillStyle=dark;c.fillText(ch,0,0)
  })
}
    })(id-260)
  }
  /* end collection */
  /* collection 280 */
  if (id>=280 && id<300) {
    (function renderSection(n){
// All masks cover the same registration frame, including when two photos are supplied.
const span=900,height=506
const travel=manual?flip:active?ease(clamp(.5+mx/834)):ease(clamp(.5+.59*S(t*1.19+.62)))
const hand=active?mx/500:S(t*.78)*.23
const touch=active?my/300:C(t*.63)*.18
const stageX=span/2,stageY=height/2
const mask=(paint)=>{
  c.save()
  c.clip()
  paint()
  c.restore()
}
function rectangle(left,top,width,depth){
  c.beginPath()
  c.rect(left,top,width,depth)
}
function polygon(points){
  c.beginPath()
  points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
  c.closePath()
}
function frame(which){
  const hue=which?dark:k, inverse=which?k:dark
  const cx=(which?-1:1)*(210+hand*18),cy=touch*27
  const title=words[which]||words[0]||''
  if(photo(which,-stageX,-stageY,span,height))return
  const light=which?gradient(-350,-265,430,205,['#101018',k+'55','#211f35']):gradient(-460,-268,430,250,[pale,k,k,k])
  box(-stageX,-stageY,span,height,0,hue)
  box(-stageX,-stageY,span,height,0,light)
  c.save()
  c.translate(cx,cy)
  c.rotate(t*.055*(which?-1:1))
  switch(n%10){
    case 0:
      for(let i=0;i<11;i++){
        c.rotate(.29)
        path([[-80,-162],[80,-162],[80,162],[-80,162],[-80,-162]],inverse,5)
      }
      break
    case 1:
      disc(0,0,136,inverse)
      disc(-43,-23,119,hue)
      for(let i=0;i<4;i++){
        c.rotate(.17);c.beginPath();c.ellipse(0,0,202,56,0,0,T)
        c.lineWidth=1+i;c.strokeStyle=inverse;c.stroke()
      }
      break
    case 2:
      for(let i=0;i<10;i++){
        const r=179-17*i
        disc(.9*i*i,-3*i,r,i%2?hue:inverse)
      }
      break
    case 3:
      for(let i=0;i<8;i++){
        c.rotate(PI/4)
        box(-32,-180,64,167,32,inverse)
      }
      disc(0,0,51,hue)
      break
    case 4:
      for(let i=0;i<15;i++){
        const ridge=[]
        for(let j=-21;j<=21;j++)ridge.push([j*9,147+i*-14-105*exp(-((j-i*.8+6)**2)/70)+18*S(.32*j+i*.2)])
        path(ridge,inverse,5)
      }
      break
    case 5:
      for(let i=0;i<3;i++){
        c.rotate(T/3)
        path([[0,-188],[65,0],[-126,-40]],inverse,1,true)
      }
      break
    case 6:
      for(let i=0;i<64;i++){
        c.rotate(T/64)
        path([[0,-61],[20,-145-27*C(i*T/16)]],inverse,5)
      }
      break
    case 7:
      for(let i=-5;i<=5;i++){
        c.save();c.translate(i*29,17*S(i*.76));c.rotate(.3)
        box(-11,-138,23,276,8,inverse)
        c.restore()
      }
      break
    case 8:
      for(let i=0;i<9;i++){
        c.rotate(.17)
        const side=261-i*21
        box(-side/2,-side/2,side,side,4,i%2?hue:inverse)
      }
      break
    case 9:
      for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
        const r=hypot(a,b)
        if(r<=4.4)disc(a*37,b*37,10+7*S(r*1.3-t),inverse)
      }
      break
  }
  c.restore()
  type(title,-cx,0,98,which?pale:dark,365,760)
}
function drawChange(){
  const edge=-stageX+span*travel
  const rise=stageY-height*travel
  const curve=4*travel*(1-travel)
  const paint=()=>frame(1)
  frame(0)
  if(travel<.001)return
  if(travel>.999){paint();return}
  if(n===0){
    const teeth=[]
    const depth=8+28*f
    for(let i=-15;i<15;i++){
      const xCoord=edge+curve*(i%2?depth:-depth)
      teeth.push([xCoord,i*18],[xCoord,i*18+18])
    }
    polygon([[-510,-270],...teeth,[-510,270]])
    mask(paint)
    path(teeth,pale,4)
    const pull=touch*185
    box(edge-26,pull-38,52,76,18,k,pale)
    box(edge-9,pull-29,18,49,9,dark,pale)
  }else if(n===1){
    const radius=573*travel
    const cx=(330+hand*44)*(1-travel),cy=curve*f*145*(touch-.35)
    c.beginPath();c.arc(cx,cy,radius,0,T);mask(paint)
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(cx,cy,radius+i*(4+f*6),0,T)
      c.lineWidth=i?1.5:4;c.strokeStyle=i?pale:k;c.stroke()
    }
  }else if(n===2){
    function islands(add){
      c.beginPath()
      for(let i=0;i<19;i++){
        const px=stageX*(rnd(i+17)*2-1)+hand*19,py=stageY*(rnd(i+54)*2-1)
        const r=add+travel*(.2+1.3*travel)*(.64+f*.45)*415*clamp(travel*3-rnd(i+16)*.4)
        c.moveTo(px+r,py);c.arc(px,py,r,0,T)
      }
    }
    islands(12*curve);c.fillStyle='#fff7e299';c.fill()
    islands(0);mask(paint)
  }else if(n===3){
    const gap=24+68*f
    const shift=travel*(height+gap)
    box(-stageX,-stageY,span,height,0,dark)
    for(let i=0;i<2;i++){
      c.save();c.translate(0,(height+gap)*i-shift)
      rectangle(-stageX,-stageY,span,height);mask(()=>frame(i))
      c.restore()
    }
    for(let j=-1;j<=1;j+=2){
      box(j*426-23,-stageY,46,height,0,dark)
      for(let i=-9;i<11;i++)box(j*426-9,33*i-shift%33,18,14,3,pale)
    }
  }else if(n===4){
    const ridge=[]
    for(let i=-270;i<=270;i+=5){
      const low=S(i*.013+hand*2+t*.4)+.38*C(i*.044)+.24*S(i*.091)
      ridge.push([edge+low*(19+f*88)*curve,i])
    }
    polygon([[-700,-270],...ridge,[-700,270]])
    mask(paint)
    for(let i=0;i<6;i++)path(ridge.map(([u,v])=>[u+curve*i*12,v]),i?mid:pale,i?2:4)
  }else if(n===5){
    const travelX=travel*stageX+curve*height*.19
    const lean=height*(.23+.57*f)*curve
    for(const side of [-1,1]){
      const cut=side*(stageX-travelX)
      polygon([[side*stageX,-stageY],[cut,-stageY],[cut+side*lean,stageY],[side*stageX,stageY]])
      mask(paint)
      path([[cut,-stageY],[cut+side*lean,stageY]],pale,5)
    }
  }else if(n===6){
    const spiral=[]
    const turns=1.2+f*3.7
    const pitch=520/turns
    for(let i=0;i<=220;i++){
      const phase=i*T/220+hand
      const radius=travel*530+curve*pitch*(.5-i/220)
      spiral.push([radius*C(phase),radius*S(phase)])
    }
    polygon(spiral);mask(paint);path(spiral,pale,2)
    for(let i=1;i<4;i++)path(spiral.map(([x1,y1])=>[x1*(1+i*.032),y1*(1+i*.032)]),mid,1.2)
  }else if(n===7){
    const size=23+f*94
    const pos=edge+size*curve*.22
    c.beginPath()
    for(let j=-65;j<=65;j++){
      const end=pos-size*rnd(j+127)*curve
      c.rect(-stageX,j*4,end+stageX,4.15)
    }
    mask(paint)
    box(pos-14,-stageY,28,height,6,gradient(pos-14,0,pos+14,0,[dark,k,pale,k,dark]))
    for(let i=0;i<38;i++)box(pos+15+rnd(i)*16,i*14-253,4+rnd(i+29)*16,2,1,mid)
  }else if(n===8){
    const rays=[]
    const phase=t*.15+hand*.19
    for(let j=0;j<32;j++){
      const radius=542*travel+(j%2?1:-1)*(23+f*105)*curve
      rays.push([radius*C(j*T/32+phase)+hand*100*curve,radius*S(j*T/32+phase)+touch*62*curve])
    }
    polygon(rays);mask(paint)
    path([...rays,rays[0]],pale,3)
  }else if(n===9){
    const slope=95+f*142
    const peak=hand*203
    const pile=[]
    for(let i=-460;i<=460;i+=4){
      const yEdge=rise+curve*(abs(i-peak)*slope/425-slope*.4+6*S(i*.08))
      pile.push([i,yEdge])
    }
    polygon([[-460,264],...pile,[460,264]])
    mask(paint)
    path(pile,pale,2)
    for(let i=0;i<210;i++){
      const [sx,sy]=pile[floor(rnd(i+54)*pile.length)]
      disc(sx,sy-curve*(3+74*fract(i*.764-t*.74)**3),1+2*rnd(317+i),i%2?pale:mid)
    }
  }else if(n===10){
    const width=27+35*f
    c.beginPath()
    for(let i=-20;i<=20;i++){
      c.rect(i*width,-stageY,width*travel+.35,height)
      c.rect(-stageX,i*width,span,width*travel+.35)
    }
    mask(paint)
    for(let i=-18;i<=18;i++)box(i*width+width*travel,-stageY,1.8,height,0,'#ffffff55')
  }else if(n===11){
    const wave=[]
    for(let j=-470;j<=470;j+=4){
      const phase=j*.011+t*1.5+hand
      wave.push([j,rise+curve*(14+f*81)*(S(phase)+.32*C(2*phase))])
    }
    polygon([[-470,260],...wave,[470,260]])
    mask(paint)
    path(wave,dark+'45',21);path(wave,pale,6)
    for(let j=0;j<wave.length;j+=3){
      const [sx,sy]=wave[j]
      disc(sx,sy-curve*rnd(j)*19,2.5*rnd(j+84)+1,pale)
    }
  }else if(n===12){
    const width=150
    for(let i=0;i<6;i++){
      const left=i*width-stageX
      const q=ease(clamp(travel*2.5-i*.30))
      if(!q)continue
      c.save();c.translate(left,0);c.scale(q,1);c.translate(-left,0)
      rectangle(left,-stageY,width+.3,height);mask(paint)
      c.globalAlpha*=((i%2?.18:.09)+.55*(1-q))*f*curve
      box(left,-stageY,width,height,0,gradient(left,0,left+width,0,[dark,'#ffffff00',dark]))
      c.restore()
    }
  }else if(n===13){
    const opening=travel*span
    const gap=(16+52*f)*curve
    c.beginPath()
    for(let i=0;i<5;i++){
      const right=opening-300*i-stageX
      const width=300-gap
      c.roundRect(right-width,-stageY-15*(1-curve),width+1,height+30*(1-curve),31*curve)
    }
    mask(paint)
    for(let i=0;i<3;i++)box(opening-300*i-stageX,-stageY,gap,height,0,mid)
  }else if(n===14){
    const pitch=22+22*f
    c.beginPath()
    for(let i=-23;i<=23;i++)for(let j=-13;j<=13;j++){
      const sx=i*pitch,sy=j*pitch
      const r=pitch*.74*clamp(2*travel-(sx+sy+760)/1520)
      c.moveTo(sx+r,sy);c.arc(sx,sy,r,0,T)
    }
    mask(paint)
  }else if(n===15){
    const thickness=49+47*f
    for(let i=0;i<Math.ceil(519/thickness);i++){
      const s=i%2?1:-1
      const from=s*hand*.42+i*.42
      const turn=T*travel
      c.beginPath();c.arc(0,0,(i+1)*thickness+.6,from,from+turn*s,s<0)
      c.arc(0,0,i*thickness,from+turn*s,from,s>0)
      c.closePath();mask(paint)
      const a=from+turn*s
      path([[i*thickness*C(a),i*thickness*S(a)],[(i+1)*thickness*C(a),(i+1)*thickness*S(a)]],k,4)
    }
  }else if(n===16){
    const r=11+19*f
    c.beginPath()
    for(let i=0;i<5;i++){
      const top=-stageY+i*height/5
      const q=ease(clamp(travel*1.6-i*.15))
      const left=i%2?stageX-q*span:-stageX
      c.rect(left,top,q*span,height/5+.2)
      for(let j=0;j<4;j++){
        const px=left+100+j*210
        if(px+r>left+q*span)break
        c.moveTo(px+r,top);c.arc(px,top,r,0,T)
      }
    }
    mask(paint)
  }else if(n===17){
    const pitch=57+67*f
    c.beginPath()
    for(let i=-10;i<=10;i++)for(let j=-11;j<=11;j++){
      const sx=i*pitch+(j%2)*pitch/2,sy=j*pitch*.5
      const r=(pitch/2+1)*clamp(1.75*travel-clamp((sx+532)/1064)*.75)
      c.moveTo(sx,sy-r);c.lineTo(sx+r,sy)
      c.lineTo(sx,sy+r);c.lineTo(sx-r,sy);c.closePath()
    }
    mask(paint)
  }else if(n===18){
    const curl=(52+f*123)*curve
    c.save();c.rotate(-.44)
    const shift=1060*travel-530
    rectangle(-580,-550,580+shift,1100)
    c.clip()
    c.rotate(.44);paint();c.restore()
    c.save();c.rotate(-.44)
    box(shift-curl,-550,curl,1100,0,gradient(shift-curl,0,shift,0,[dark+'75',pale,k,'#281b26']))
    c.restore()
  }else{
    paint()
    for(const side of [-1,1]){
      const width=(1-travel)*stageX
      const xMin=side<0?-stageX:stageX-width
      c.save()
      c.translate(side*stageX,0)
      c.scale(1-travel,1)
      c.translate(-side*stageX,0)
      rectangle(side<0?-stageX:0,-stageY,stageX+.3,height)
      mask(()=>frame(0));c.restore()
      c.globalAlpha=curve*(.39+.55*f)
      box(xMin,-stageY,width,height,0,gradient(xMin,0,xMin+width,0,side<0?[dark,'#0000',pale]:[pale,'#0000',dark]))
      c.globalAlpha=1
    }
  }
}
c.save()
box(-stageX,-stageY,span,height,22)
c.clip()
drawChange()
c.restore()
hotspot(0,0,0,span,height)
    })(id-280)
  }
  /* end collection */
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
  /* collection 340 */
  if (id>=340 && id<360) {
    (function renderSection(n){
// A continuous illustration and three editable chapter lines, all seekable.
const q=clamp(o.reverse?1-p:p)
const stage=(a,b)=>ease(clamp((q-a)/(b-a)))
const first=stage(0,.56), last=stage(.49,1)
const coal='#10141e',milk='#f7f3ee',slate='#344154',muted='#bfc9d8'
const L=max(620,w/2),B=max(380,h/2)
const paint=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(a,b,d,e)}
const poly=(pts,col)=>path(pts,col,1,true)
function ring(a,b,r,col,size=2){
 c.beginPath()
 c.arc(a,b,r,0,T)
 c.strokeStyle=col
 c.lineWidth=size
 c.stroke()
}
function line(a,b,d,e,col,size=2){path([[a,b],[d,e]],col,size)}
function swing(a,b,angle,fn){
 c.save()
 c.translate(a,b)
 c.rotate(angle)
 fn()
 c.restore()
}
function hatch(a,b,d,count,col){
 for(let i=0;i<count;i++)paint(a,b+i*8,i===count-1?d*.64:d,2.6,col)
}
function trace(pts,amount,col,width){
 const v=clamp(amount)*(pts.length-1)
 const u=floor(v)
 const partial=pts.slice(0,u+1)
 if(u+1<pts.length)partial.push(pts[u].map((z0,j)=>z0+(v-u)*(pts[u+1][j]-z0)))
 path(partial,col,width)
 return partial[partial.length-1]
}
function oval(a,b,rx,ry,col){
 c.beginPath()
 c.ellipse(a,b,rx,ry,0,0,T)
 c.fillStyle=col
 c.fill()
}
paint(-L,-B,L*2,B*2,gradient(-360,-220,455,310,[coal,'#1b2232','#151721']))
c.lineCap='round'
c.lineJoin='round'
c.save()
c.translate(206+mx*.032,my*.027)
c.beginPath()
c.rect(-264,-267,528,534)
c.clip()
for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++)disc(i*31,j*31,1,'#d8ebff29')
switch(n){
 case 0:{
  const gap=21+first*(25+26*f)
  for(let i=0;i<6;i++){
   const a=(i-2.5)*gap
   const d=114-38*S(i*.7)
   oval(a,0,26,d,gradient(a-25,0,a+26,0,[slate,k+'8a',milk+'af',slate]))
   c.strokeStyle=k
   c.lineWidth=3
   c.stroke()
  }
  c.globalAlpha=.16+.84*last
  for(let i=-2;i<=2;i++)path([[-244,i*36],[0,i*36],[215,0]],k,1.8)
  paint(215,-104,3,208,milk)
  break
 }
 case 1:{
  for(let i=0;i<14;i++){
   const pts=[]
   for(let j=0;j<=60;j++){
    const a=j*T/60,d=35+i*17+18*S(a*5+i*.4)
    pts.push([-107+d*C(a),-88+d*S(a)])
   }
   path(pts,'#98cbb54d',1.6)
  }
  const river=Array.from({length:73},(_,i)=>[-104+i*3+S(i*.16)*(38+45*f),-230+i*6])
  path(river,slate,10)
  for(let i=1;i<4;i++){
   const [a,b]=river[i*17]
   trace([[a-140,b-75],[a-63,b-69],[a-50,b-24],[a,b]],stage(.2*i,.2*i+.21),k,4)
  }
  const tip=trace(river,q,k,9)
  disc(...tip,10,milk)
  break
 }
 case 2:{
  for(const sign of [-1,1]){
   c.save()
   c.scale(sign,1)
   c.translate((1-first)*(46+21*f),0)
   poly([[0,-119],[34,-162],[95,-123],[111,177],[0,177]],k)
   poly([[94,-123],[156,-64],[181,127],[127,143],[106,-32]],first>.94?k:slate)
   poly([[0,-119],[34,-162],[61,-96],[6,-66]],milk)
   line(10,-48,11+f*13,176,coal,2)
   box(37,44,53,52,4,coal+'49',milk)
   c.restore()
  }
  for(let i=0;i<7*last;i++)disc(0,-42+i*32,4,coal)
  break
 }
 case 3:{
  disc(-120,326,215,gradient(-150,130,-150,275,[k,slate,coal]))
  const d=39+48*f
  disc(111,-111,d,milk)
  for(let i=0;i<7;i++)disc(111+d*.61*C(i),-111+d*.55*S(i),5+11*rnd(i),slate+'38')
  const pts=Array.from({length:81},(_,i)=>{
   const v=i/80
   const a=(v-.49)*T*1.25+PI
   return v<.49?[-120+(111-d-36+120)*v/.49,111-222*v/.49]:[111+(d+36)*C(a),-111+(d+36)*S(a)]
  })
  path(pts,soft,2)
  const tip=trace(pts,q,k,3)
  disc(...tip,11,milk)
  ring(...tip,16,k)
  break
 }
 case 4:{
  for(let i=-2;i<=2;i++)line(-221,82*i,221,82*i,mid,1)
  c.font=font(384,400+floor(first*(300+184*f)))
  c.textBaseline='middle'
  c.textAlign='center'
  c.lineWidth=2+f*3
  c.strokeStyle=k
  const glyph=Array.from(text)[0]||'A'
  c.strokeText(glyph,0,9,390)
  c.globalAlpha=first
  c.fillStyle=k
  c.fillText(glyph,0,9,390)
  c.globalAlpha=last
  line(-174,169,174,169,milk,4)
  for(let i=-8;i<=8;i++)paint(i*21,176,1,i%2?6:13,milk)
  break
 }
 case 5:{
  for(let i=0;i<6;i++){
   const b=159-i*(9+first*(29+26*f))
   const pts=[[0,b-69],[183,b],[0,b+69],[-183,b]]
   poly(pts,i===5?k:slate)
   path([...pts,pts[0]],milk,2)
   if(i<5)for(const side of [-1,1])line(side*126,b-6,side*126,b-6-31*first,k,5)
   if(i===5)for(let j=-2;j<=2;j++)disc(j*48,b-12,17*last,'#365958')
  }
  break
 }
 case 6:{
  const r=182*last
  disc(0,0,r,coal)
  for(let i=0;i<22*last;i++)ring(0,0,46+i*6.2,mid,1.5)
  for(let j=-24;j<=24;j++){
   const d=(30+abs(S(j*1.7+q*5))*(45+96*f))*(1-last)
   const a=j*9
   const b=(1-first)*C(j*2.67+q*17)*d*.49
   line(a,b-first*d*.65,a,b+d*.22,k,5)
  }
  disc(0,0,46*last,k)
  disc(0,0,6*last,coal)
  break
 }
 case 7:{
  for(let i=-6;i<=6;i++){
   const pts=[]
   for(let j=0;j<41;j++){
    const mix=clamp(first*1.4-j/100)
    pts.push([-234+j*10,(i*22+11*S(j*.49+i))*(1-mix)+mix*22*S(j*(.34+.58*f)+i*.41+q*14)])
   }
   path(pts,i%2?milk:k,2.4)
  }
  box(80,-175,111,350,14,slate,milk)
  for(let i=0;i<58*last;i++)line(58,142-i*5,213,140-i*5,i%3?k:milk,4)
  break
 }
 case 8:{
  poly([[-120,-170],[120,-170],[31,-40],[-31,-40]],milk)
  poly([[-92,-154],[92,-154],[29,-49],[-29,-49]],'#6b3722')
  oval(0,-144,82,9+(12+19*f)*first,k)
  path([[-54,33],[-110,179],[110,179],[54,33]],milk,5)
  const level=172-last*91
  const wide=104-last*36
  poly([[-wide,level],[wide,level],[103,174],[-103,174]],k)
  for(let i=0;i<4;i++)disc(0,-37+fract(i*.25+q*(4+4*f))*(level+37),5*first,k)
  break
 }
 case 9:{
  paint(-252,126,505,140,k+'44')
  const height=74+first*(118+105*f)
  for(const side of [-1,1]){
   paint(side*122-16,156-height,32,height,slate)
   paint(side*122-18,147-height,36,11,milk)
  }
  const cable=[]
  for(let i=-20;i<=20;i++){
   const a=i*12,b=156-height+(.83*height-48)*(1-(a/122)**2)
   const top=abs(a)>122?156-height+(abs(a)-122)*height*.006:b
   cable.push([a,top])
   if(i%2===0&&last>.16)line(a,top,a,113,k,1.6)
  }
  trace(cable,stage(.36,.85),k,4)
  paint(-250,111,501*last,14,milk)
  break
 }
 case 10:{
  const a=-219+438*q,b=-20-(91+107*f)*S(q*PI)
  const pts=Array.from({length:61},(_,i)=>[-219+438*i/60,-20-(91+107*f)*S(i*PI/60)])
  path(pts,mid,2)
  disc(a,b,33,k)
  poly([[-250,136],[0,44],[250,136],[0,232]],slate)
  poly([[0,158],[86,126],[87-a*.66,147],[-a*.66,185]],coal)
  poly([[-86,126],[-86,31],[0,-3],[86,31],[86,126],[0,161]],milk)
  poly([[0,161],[0,66],[86,31],[86,126]],gradient(-120,0,120,0,[slate,a>0?k:coal]))
  poly([[-86,31],[0,-3],[86,31],[0,66]],k)
  break
 }
 case 11:{
  for(let j=0;j<12;j++){
   const pts=[]
   for(let i=-13;i<=13;i++)pts.push([i*22,33+j*73-q*540+22*S(i*.3+j)+i*f*5])
   poly([...pts,[287,1200],[-287,1200]],[k,'#804431','#ae6b4a','#6b4e51',slate][j%5])
   path(pts,milk+'7c',1.6)
  }
  paint(-13,-280,26,289,coal)
  poly([[-13,7],[13,7],[0,39]],milk)
  for(let j=0;j<23;j++)paint(-9,-j*12,18,3,k)
  break
 }
 case 12:{
  function tree(a,b,r,angle,depth){
   const frac=stage((5-depth)*.122,(5-depth)*.122+.27)
   const u=a+r*frac*S(angle),v=b-r*frac*C(angle)
   line(a,b,u,v,depth>2?milk:k,2+depth*2.6)
   if(depth>0){
    for(const side of [-1,1])tree(u,v,r*.73,angle+side*(.35+f*.38),depth-1)
   }else disc(u,v,11*last,k+'b3')
  }
  line(-142,188,142,188,mid,2)
  tree(0,188,106,0,5)
  break
 }
 case 13:{
  box(-208,-163,416,326,8,k)
  for(const sign of [-1,1]){
   paint(sign<0?-194:0,-151,194,302,milk)
   for(let j=0;j<3;j++)hatch(sign<0?-177:24,j*88-120,144,8,slate+'5c')
  }
  for(let i=0;i<6;i++){
   const v=1-stage(.09*i,.52+.096*i)
   const a=197*C(v*PI),b=(29+44*f)*S(v*PI)
   poly([[0,-149],[a,-149-b],[a,149-b],[0,149]],i===5?k:milk)
   line(a,-149-b,a,149-b,coal+'91',1.5)
  }
  line(0,-151,0,151,coal+'69',4)
  break
 }
 case 14:{
  oval(0,160,197,43,slate)
  for(let i=0;i<=74;i++){
   const v=i/74
   const r=91+53*S(PI*v)-51*first*v+last*(f*60+15)*v**12
   const b=140-v*(96+221*first)
   oval(0,b,r,23,gradient(-147,0,147,0,[coal,k,milk,'#8a4831']))
   if(i%4===0){c.strokeStyle=coal+'44';c.lineWidth=1;c.stroke()}
   if(i===74)oval(0,b,r-11,16,'#603522')
  }
  break
 }
 case 15:{
  const d=75+63*f
  const routes=[
   [[-222,0],[-d,0],[0,0],[d,0],[222,0]],
   [[-d,179],[-d,0],[0,-d],[0,-217]],
   [[222,181],[d,181],[d,0],[0,-d],[-159,-d]],
   [[0,0],[0,d],[82,213]]
  ]
  routes.forEach((pts,i)=>{
   path(pts,slate,5)
   const amount=stage(.19*i,.41+.19*i)
   trace(pts,amount,[k,'#ff997a',milk,'#9fe7da'][i],9)
   pts.forEach(([a,b],j)=>{if(amount>=j/(pts.length-1)){disc(a,b,12,milk);disc(a,b,6,coal)}})
  })
  break
 }
 case 16:{
  swing(0,0,(q-.5)*.16,()=>{
   paint(-209,-201,418,402,coal)
   for(let i=0;i<12;i++)for(const sign of [-1,1])paint(i*32-189,sign*172-9,19,18,slate)
   for(let i=0;i<2;i++){
    c.save()
    c.beginPath()
    c.rect(-179,-136,i===0?358:358*q,272)
    c.clip()
    paint(-179,-136,358,272,i?k:slate)
    disc(74,-58,41,i?milk:coal)
    for(let j=0;j<4;j++)poly([[-240,146],[-134+j*81,-66+j*27+f*52],[220,146]],i?[muted,slate,coal,'#29303d'][j]:milk)
    c.restore()
   }
   line(-179+358*q,-136,-179+358*q,136,milk,2)
  })
  break
 }
 case 17:{
  for(let i=0;i<7;i++){
   const a=(i-3)*(.15+.09*f)*first
   swing(0,158-(i===6?184*last:0),a*(1-last*.72),()=>{
    box(-107,-274,214,264,9,i===6?k:milk,coal)
    paint(-84,-248,66,34,coal)
    hatch(-85,-175,162,8,slate+'97')
    paint(-85,-71,108,22,slate)
   })
  }
  paint(-240,127,480,96,slate)
  box(-66,154,132,31,6,coal,k)
  break
 }
 case 18:{
  for(let i=-12;i<=12;i++)line(-231,i*18,231,i*18,'#ffffff12',1)
  const pts=Array.from({length:261},(_,i)=>{
   const a=i/260
   const amp=.04+Math.exp(-abs(a-.38)*18)+.51*Math.exp(-abs(a-.68)*19)
   return [-230+460*a,(85+119*f)*amp*S(167*a)*(.5+.5*rnd(i+10))]
  })
  const [a,b]=trace(pts,q,k,3)
  line(a,-220,a,b,milk,2)
  disc(a,b,8,k)
  box(a-14,-232,28,52,3,milk)
  break
 }
 case 19:{
  const b=-75+187*q
  disc(0,515,364,gradient(0,122,0,319,[k,slate,coal]))
  const heat=S(PI*q)**2
  for(let i=-6;i<=6;i++){
   const a=i*12
   line(a,b+26,a*(1.7+f),b-29-(98+82*f)*heat*rnd(i+46),k+'76',7)
  }
  poly([[-69,b+35],[-31,b-57],[31,b-57],[69,b+35]],milk)
  paint(-72,b+32,144,15,coal)
  disc(0,b-14,17,slate)
  if(last>0){
   const r=149*last
   for(const side of [-1,1])line(0,b-55,r*side,b-153,k,2)
   c.beginPath()
   c.arc(0,b-153,r,PI,T)
   c.fillStyle=k
   c.fill()
  }
  break
 }
}
c.restore()
const index=q<.333?0:q<.667?1:2
const label=words[index+1]||words[1]||text
type(text,-257,-113,30,k,345,540)
type(label,-257,-24,55,milk,352,690)
for(let i=0;i<3;i++){
 const a=-421+113*i
 box(a,67,103,5,2,slate)
 const amount=clamp(q*3-i)
 if(amount>0)box(a,67,103*amount,5,2,k)
}
type(String(Math.round(100*q))+'%',-257,119,19,muted,230,460)
    })(id-340)
  }
  /* end collection */
  /* collection 360 */
  if (id>=360 && id<380) {
    (function renderSection(n){
// Scalar light fields. The same arithmetic runs in WebGL and the software fallback.
// Keep coefficients floating point to support GLSL ES 1.00.
const {sin,cos,atan2,pow,log}=Math
function field(x,y,r,a,q,t) {
 switch(n){
  case 0:return .46+.4*sin(9.*x*y+q*sin(x*3.+t)+3.*cos(y*2.-t))+.15*cos(a*4.+t)
  case 1:return .05+min(1.,.024/abs(r-.58))+.46*exp(-5.*abs(r-.58))*(1.+cos(a*3.+t))-.74*max(0.,1.-r*1.8)*q
  case 2:return .4+.31*cos((14.+q*4.)*sqrt((x-.54)*(x-.54)+y*y)-t*4.)+.32*cos((14.+q*4.)*sqrt((x+.54)*(x+.54)+y*y)-t*4.)
  case 3:return .13+.2*r+.66*pow(abs(cos(6.*y+2.*sin(x*4.+t)+q*cos(x+y*3.-t))),18.)
  case 4:return .21+.5*pow(abs(sin((x-y*.7)*q*3.+1.5*sin(y*2.+x+t))),5.)+.28*pow(abs(cos(4.*y-t+x)),4.)
  case 5:return .15+.48*abs(fract((x+y)*q+t*.12)-fract((x-y)*q))+.46*exp(-3.*abs(y+.5*sin(t)+.28*x))
  case 6:return .12+.88*pow(abs(sin(a*2.+log(r+.02)*q+t*1.6)),6.)/(.45+r)-.42*exp(-r*9.)
  case 7:return .08+.24*exp(-abs(y)*3.)+.69*min(1.,exp(10.*(.43-sqrt(x*x+(abs(y)-.23)*(abs(y)-.23))))) * (y<0.?1.:.5+.5*sin(62.*y+q*sin(10.*x+20.*y+t*3.)))
  case 8:return .08+.62*exp(-3.*pow(abs(x+.13*sin(x*10.*q)-.54*sin(t)),2.)-4.*y*y)+.45*exp(-9.*abs(y-.34*cos(t)-.2*sin(q*10.*x)))*(.7+.3*sin(15.*x))
  case 9:return .13+.78*pow(abs(cos((3.+q)*(atan2(y,x-.62)-atan2(y,x+.62))+t)),8.)
  case 10:return .04+.28*abs(sin(4.*a))+.71*pow(fract(log(.03+max(abs(x),abs(y)))*q-t*.65),8.)
  case 11:return .08+.85*min(1.,pow(.18*q/(.15+4.*((x-.69*sin(t))*(x-.69*sin(t))+y*y))+.34/(.18+5.*((y-.46*cos(t))*(y-.46*cos(t))+(x+.5)*(x+.5)))+.22/(.12+5.*((x-.7)*(x-.7)+(y+.5)*(y+.5))),3.))
  case 12:return (.16+.7*pow(abs(cos(a-t)),q)+.2*sin(83.*r)) * min(1.,max(0.,(r-.16)*40.))
  case 13:return .45+.29*sin(8.*x+q*sin(6.*y+sin(4.*x+t))+cos(3.*x*y+t))+.26*sin(3.*y+cos(x+2.*t)*4.)
  case 14:return .11+.32*exp(-abs(y-x*.6)*2.)+.67*pow(abs(cos(q*x+sin(y*5.+t))+sin(q*y+cos(5.*x-t)))*.5,8.)
  case 15:return .09+.8*exp(-4.*abs(abs(y)-.13*sin(x*q+t)-.06*cos(8.*x-t*2.)))+.2*exp(-abs(y*4.))
  case 16:return .06+.87*fract(a*6.3661977+q*r*.3+t*.6)*(.6+.4*cos(a*7.+t))
  case 17:return .075+(.75+.24*sin(x*39.+t+.8*cos(x*12.)))*exp(-abs(y+.29*sin(x*q+t*.6)+.12*cos(7.*x-t))*max(2.,7.+y*8.))
  case 18:return .08+.89*exp(-8.*abs(abs(sin(q*x+.6*cos(y*5.+t)))-abs(cos(q*y+.55*cos(3.*x-t)))))+.18*cos(x*y*4.+t)
  case 19:return .09+(.24+.15*sin(46.*r+q*cos(a*4.+t))+.57*pow(abs(sin(a+.42*t)),15.))*min(1.,r*5.)
 }
 return 0.
}
const rgb=[1,3,5].map(start=>parseInt(k.slice(start,start+2),16))
const q=1.2+f*3.7,clock=t*.68
if(!gpu && texture!==false){
 texture=false
 if(typeof WebGLRenderingContext!=='undefined'){
  // Translate just the trusted, numeric expression for this preset.
  const expr=field.toString().split('case '+n+':return ')[1].split('\n')[0].trim().replaceAll('atan2','atan')
  const fragment=`precision highp float;
  varying vec2 uv;
  uniform vec3 tint;
  uniform vec2 pointer;
  uniform float f,t,m;
  void main(){
   float x=uv.x*1.64-pointer.x*.55;
   float y=uv.y-pointer.y*.46;
   float r=length(vec2(x,y));
   float a=atan(y,x);
   float q=f;
   float v=clamp(${expr},0.,1.);
   if(m>1.5)v=smoothstep(.52,.58,v);
   vec3 colour=tint*(.055+.86*v*v)+tint.brg*.55*v*(1.-v)+pow(v,8.)*.33;
   gl_FragColor=vec4(colour,1.);
  }`
  try{hardware(fragment)}catch{gpu=null}
 }
}
let layer=gpu?.paint(clock,q,x,y,rgb,[x,y])
if(!layer){
 const width=min(400,max(160,Math.round(W*.34))),height=Math.round(width/1.64)
 if(buf.width!==width||buf.height!==height){buf.width=width;buf.height=height}
 const frame=g.createImageData(width,height)
 let offset=0
 for(let row=0;row<height;row++){
  const Y=row*2/height-1-y*.46
  for(let col=0;col<width;col++){
   const X=(col*2/width-1)*1.64-x*.55
   let v=clamp(field(X,Y,sqrt(X*X+Y*Y),atan2(Y,X),q,clock))
   if(m===2)v=ease(clamp((v-.52)/.06))
   const light=.055+.86*v*v,scatter=.55*v*(1-v),specular=84*pow(v,8)
   frame.data[offset++]=rgb[0]*light+rgb[2]*scatter+specular
   frame.data[offset++]=rgb[1]*light+rgb[0]*scatter+specular
   frame.data[offset++]=rgb[2]*light+rgb[1]*scatter+specular
   frame.data[offset++]=255
  }
 }
 g.putImageData(frame,0,0)
 layer=buf
}
c.drawImage(layer,-w/2,-h/2,w,h)
    })(id-360)
  }
  /* end collection */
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
  /* collection 440 */
  if (id>=440 && id<460) {
    (function renderSection(n){
// The focal point sits right of centre so an HTML headline can occupy the left.
const L = Math.max(w*.5+100,670)
const B = Math.max(h*.5+90,440)
const X = 239+mx*.18+15*C(t*.38)
const Y = my*.22+24*S(t*.42)
const night='#0b0d19'
const pearl='#fff8eb'
const violet='#44315c'
const paint=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(a,b,d,e)}
const poly=(pts,col)=>path(pts,col,1,true)
function sun(a,b,r,col,alpha){
 const light=c.createRadialGradient(a,b,0,a,b,r)
 light.addColorStop(0,col+alpha)
 light.addColorStop(1,col+'00')
 disc(a,b,r,light)
}
function ring(a,b,r,col,size){
 c.beginPath()
 c.arc(a,b,r,0,T)
 c.lineWidth=size
 c.strokeStyle=col
 c.stroke()
}
function orbit(j,r,angle,draw){
 c.save()
 c.translate(X,Y)
 c.rotate(angle)
 c.translate(r,0)
 draw(j)
 c.restore()
}
function stroke(col,size){
 c.strokeStyle=col
 c.lineWidth=size
 c.stroke()
}
paint(-L,-B,L*2,B*2,gradient(-500,-300,460,300,[night,'#191929',night]))
sun(X,Y,550,k,'44')
c.lineJoin='round'
switch(n){
 case 0:{
  for(let i=0;i<18;i++){
   const D=i*34-389+Y
   c.beginPath()
   c.moveTo(X+148+D*.7,-B)
   c.bezierCurveTo(X-360*f+80*C(i*.26+t),D,X+230*f,121+D*.61,-428+i*54,B)
   c.lineTo(L,B)
   c.lineTo(L,-B)
   c.fillStyle=gradient(-77,D+65,241,D-138,[violet,'#762b52',k,pearl,k,violet])
   c.fill()
   stroke(pearl+'4a',1.3)
  }
  break
 }
 case 1:{
  for(let i=0;i<32;i++){
   const r=25+rnd(i+54)*89
   const a=X+(rnd(i)-.45)*603+47*C(.38*t+i)
   const b=Y+(rnd(9+i)-.5)*865+27*S(.56*t+i)
   c.beginPath()
   for(let j=0;j<=54;j++){
    const angle=T*j/54
    const d=r*(.72+.47*f+.12*S(4*angle+t+i)+.09*C(3*angle+.52*t))
    c.lineTo(a+d*C(angle),b+d*S(angle))
   }
   c.fillStyle=gradient(a-r,b-r,a+r,b+r,[k+'79',night+'76',k+'12',k+'91'])
   c.fill()
   stroke(k+'6b',1)
   disc(a-r*.31,b-r*.44,2+r*.043,pearl+'87')
  }
  break
 }
 case 2:{
  for(let i=0;i<12;i++){
   const a=X-264+i*51+47*S(i*.32+t*.74)
   const b=Y+92*C(t*.61+i*.37)
   const d=156+211*f
   poly([[a-d*.21,B],[a,b-153],[a+d,-B],[a+106,B]],gradient(a-87,b,a+146,b,[k+'05',k+'34',k+'b0',night+'ca']))
   path([[a-d*.21,B],[a,b-153],[a+d,-B]],pearl+'90',1.3)
   poly([[a,b-153],[a+106,B],[a+d,-B]],gradient(a,b-153,a+161,b,[pearl+'77',k+'03']))
  }
  break
 }
 case 3:{
  sun(X,Y,350+270*f,k,'bf')
  for(let i=0;i<185;i++){
   const a=i*T/185+.035*t
   const radius=193+(84+99*f)*rnd(i+3)*(.7+.3*S(i+t))
   path([[X+171*C(a),Y+171*S(a)],[X+radius*C(a),Y+radius*S(a)]],k+'37',1)
  }
  disc(X,Y,176,pearl)
  disc(X+26*C(t*.47)+mx*.036,Y+18*S(t*.47),176,gradient(X-170,Y-120,X+149,Y+149,[night,'#171127',night]))
  sun(X-156,Y-77,137,k,'88')
  break
 }
 case 4:{
  paint(-L,-B,L*2,B*2,gradient(-400,-200,X+146,270,['#faf8f4','#edeae6',k]))
  for(let i=0;i<26;i++){
   const a=-2.26+i*(.045+.062*f)+.15*S(t*.61+i*.05)+my*.0006
   c.save()
   c.translate(X+106,277)
   c.rotate(a)
   const r=380+86*C(i*.23+t*.5)
   box(-38,-r,90,r+66,41,gradient(-38,0,52,0,[k,'#d5e0eb','#ffffff','#edeef6']),pearl)
   c.restore()
  }
  break
 }
 case 5:{
  for(let i=0;i<31;i++){
   const q=fract(i/31-t*.038)
   c.save()
   c.globalAlpha=S(q*PI)
   const points=[]
   for(let j=0;j<=80;j++){
    const a=T*j/80
    const d=54+q*(292+282*f)+20*S(5*a+q*12+t*.7)+16*C(3*a-q*5)
    points.push([X+d*C(a),Y+.78*d*S(a)])
   }
   path(points,i%6?k:pearl,i%6?1.1:2.7)
   c.restore()
  }
  sun(X,Y,128,k,'ab')
  disc(X,Y,11,pearl)
  break
 }
 case 6:{
  const point=q=>[X-717+1240*q+166*C(q*20+t*.45),Y+(99+141*f)*S(19*q+.4*t)]
  const trail=Array.from({length:258},(_,j)=>point(j/257))
  path(trail,k+'19',24)
  path(trail,k+'52',6)
  path(trail,k,2)
  for(let i=0;i<3;i++){
   const [a,b]=point(fract(t*.08+i/3))
   sun(a,b,86,k,'a8')
   disc(a,b,4.5,pearl)
  }
  break
 }
 case 7:{
  for(let i=0;i<12;i++){
   const r=85+i*i*3.15
   const a=X+i*9*(.58+f)+mx*.01*i
   c.beginPath()
   c.moveTo(a-r,B)
   c.arc(a,Y,r,PI,T)
   c.lineTo(a+r,B)
   stroke(gradient(a-r,0,a+r,0,['#161728',k,'#373562','#100f1f']),7+3.4*i)
   stroke(gradient(a,Y-r,a,B,[pearl+'b5',k+'35',night]),1.2)
  }
  break
 }
 case 8:{
  c.save()
  c.translate(X,Y)
  c.rotate(-.45+mx*.00021)
  const d=9+18*f
  for(let i=-15;i<15;i++)for(let j=-15;j<15;j++){
   const a=i*37,b=j*37
   const turn=(i+j)%2
   const light=clamp(1-abs(i+j-12*S(t*.43))/10)
   c.globalAlpha=.23+light*.7
   const shine=turn?gradient(a,b,a+d,b,[night,k,night]):gradient(a,b,a,b+d,[night,'#696b82',night])
   paint(a,b,turn?d:37,turn?37:d,shine)
  }
  c.restore()
  break
 }
 case 9:{
  function branch(a,b,angle,r,depth){
   const u=a+C(angle)*r,v=b+S(angle)*r
   path([[a,b],[u,v]],depth>2?k:pearl+'b6',.7+depth*.9)
   if(!depth)return
   for(const side of [-1,1])branch(u,v,angle+side*(.28+f*.51)+.12*S(depth+t),r*.71,depth-1)
   if(depth>3)branch(u,v,angle-.02,r*.68,depth-1)
  }
  for(let i=0;i<3;i++)branch(500+mx*.06,Y+i*190-190,PI+(i-1)*.26,166,6)
  sun(X,Y,320,k,'50')
  break
 }
 case 10:{
  const r=232+72*f
  c.save()
  c.translate(X,Y)
  c.rotate(-.3+my*.0008)
  disc(0,0,r,'#100e1a')
  for(let i=0;i<17;i++){
   const q=(i+1)*PI/18
   const b=r*C(q)
   path([[-r*S(q),b],[r*S(q),b]],k+'90',1)
  }
  for(let i=0;i<36;i++){
   const q=fract(i/36+t*.067)*PI
   const pts=[]
   for(let j=0;j<=36;j++)pts.push([r*C(q)*S(j*PI/36),r*C(j*PI/36)])
   path(pts,k,.65+1.6*S(q))
  }
  ring(0,0,r,pearl,1.6)
  c.restore()
  sun(X-150,Y-168,170,k,'71')
  break
 }
 case 11:{
  for(let j=0;j<15;j++){
   const pts=[]
   for(let i=-28;i<=28;i++){
    const a=i*26
    const b=Y+180+j*14-(a-X+420)*.37+(68+f*76)*S(a*.008+j*.16+.63*t)
    pts.push([a,b])
   }
   poly([...pts,[L,B],[-L,B]],gradient(-180,70,450,350,[j%3?k:'#813744','#e87048',j%2?night:violet]))
   path(pts,pearl+'57',1.5)
  }
  break
 }
 case 12:{
  c.save()
  c.translate(X,Y)
  c.rotate(-.23)
  for(let i=-40;i<=40;i++){
   const q=i/40
   const a=13*i,b=76*S(q*7+t*.45)
   const r=(.34+.66*C(q*1.44)**2)*(35+(98+f*173)*abs(C(i*.35+t*1.24))**2)
   box(a,b-r,8,r*2,4,gradient(a,b-r,a,b+r,[k+'1f',k,pearl,k,'#212640']))
  }
  c.restore()
  break
 }
 case 13:{
  for(let i=0;i<24;i++)orbit(i,58+232*rnd(i),i*2.4+t*(.04+.08*rnd(i+17)),()=>{
   const r=25+87*rnd(i+9)
   const peak=[r*f,-r]
   poly([peak,[r,30],[-r*.74,70]],gradient(0,-r,0,70,[pearl,k+'83',night+'38']))
   poly([peak,[0,35],[-r*.74,70]],k+'86')
   path([[-r*.74,70],peak,[r,30],[0,35],peak],pearl+'a8',1)
  })
  break
 }
 case 14:{
  for(let i=0;i<73;i++){
   const q=i/72
   const pts=[]
   for(let j=0;j<=134;j++){
    const a=j*T/134
    const r=181+(55+91*f)*C(a*3+q*2.6+t*.51)
    pts.push([X+r*C(a),Y+r*S(a)+62*S(q*3.6+2*a)])
   }
   path(pts,i%14?k+'5f':pearl+'ae',i%14?.8:1.4)
  }
  break
 }
 case 15:{
  c.save()
  c.translate(X,Y)
  c.rotate(.42)
  for(let i=-6;i<=6;i++)for(let j=-7;j<=7;j++){
   const a=61*i,b=61*j
   const q=S(hypot(i,j+mx/173)*.95-1.6*t)
   const d=55-(1+q)*(3+13*f)
   c.globalAlpha=.32+.29*(1+q)
   box(a,b,d,d,5,gradient(a,b,a+d,b+d,[rnd(i*29+j)>.5?pearl:k,k+'75',night]),k+'91')
  }
  c.restore()
  break
 }
 case 16:{
  for(let i=0;i<47;i++)orbit(i,92,i*T/47+.23*t,()=>{
   c.rotate(.18+.56*f)
   c.beginPath()
   c.moveTo(0,0)
   c.quadraticCurveTo(77,-94,224,-41)
   c.lineTo(209,-5)
   c.quadraticCurveTo(92,-29,0,0)
   c.fillStyle=gradient(0,-73,25,10,[night,k,pearl,k,night])
   c.fill()
  })
  disc(X,Y,96,night)
  ring(X,Y,97,k,2)
  break
 }
 case 17:{
  for(let i=-18;i<19;i++)for(let j=-15;j<16;j++){
   const a=34*i+(j%2)*17,b=30*j
   const d=clamp(1-hypot(a-X-92*S(.76*t),b-Y)/455)
   const r=.9+d*(5+10*f)
   disc(a,b,r,night)
   disc(a+1.6,b-1.6,r,gradient(a,b-r,a,b+r,[pearl,k,k+'23']))
  }
  break
 }
 case 18:{
  for(let i=0;i<120;i++){
   const a=(i-60)*9
   c.beginPath()
   c.moveTo(a-92,-B)
   c.bezierCurveTo(X+144*f*S(t*.58+i*.07),Y-156,X+102*C(i*.08+t*.37),Y+158,a+177,B)
   stroke(i%9?k+'90':pearl,.7+1.43*rnd(i))
  }
  break
 }
 case 19:{
  paint(-L,-B,2*L,2*B,gradient(-450,-190,430,190,['#ffe6c6',k,'#b96346']))
  const d=148
  c.beginPath()
  c.moveTo(X-d,153)
  c.arc(X,Y-22,d,PI,T)
  c.lineTo(X+d,153)
  c.fillStyle=gradient(X-d,Y,X+d,Y,['#58262b','#b95641','#ffa862'])
  c.fill()
  poly([[X-d,153],[X+d,153],[X-d*(1+3*f),B],[-L,B]],'#71333f77')
  for(let i=0;i<6;i++){
   const a=X-d-i*48,b=153+i*34
   paint(a,b,d*2+i*96,34,gradient(a,b,a+296,b,[k,'#9f4935']))
   paint(a,b,d*2+i*96,8,pearl+'a8')
  }
  break
 }
}
if(n!==4 && n!==19)paint(-L,-B,L*2,B*2,gradient(-560,0,250,0,[night,night+'cf',night+'00']))
    })(id-440)
  }
  /* end collection */
  /* collection 460 */
  if (id>=460 && id<480) {
    (function renderSection(n){
const cycle=fract(t/5.4)
// Start the first real activation from the visible side of the demonstration.
if(!manual){
  flip=clamp(min((cycle-.18)*6,(.91-cycle)*6))
  light=Number(flip>=.5)
}
const state=ease(clamp(flip))
const onState=state>=.5
const goal=onState?(words[1]||text):text
const phase=4*state*(1-state)
const lightTint=(parseInt(k.slice(1,3),16)*.3+parseInt(k.slice(3,5),16)*.59+parseInt(k.slice(5),16)*.11)>145
const over=lightTint?dark:pale
const white='#f7f6fd'
const surface='#23232d'
const edge='#ffffff39'
const enter=hoverIndex===0 || hasFocus
const depth=down&&enter?6:0
const action=(width,height,X=0,Y=0)=>hotspot(0,X,Y,width,height)
const title=(X,Y,limit=300,colour=white,sz=37)=>{
  type(goal,X,Y+phase*4,sz*(1-phase*.07),colour,limit,610)
}
const bar=(X,Y,width,height,colour,rad=height/2)=>box(X-width/2,Y-height/2,width,height,rad,colour)
const stroke=(pts,colour=white,width=5)=>path(pts,colour,width)
const arc=(X,Y,r,a,b,colour,width=5)=>{
  c.beginPath()
  c.arc(X,Y,r,a,b)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
const panel=(width,height,radius,colour=surface,Y=0)=>{
  box(-width/2+1,Y-height/2+13-depth,width,height,radius,'#00000050')
  box(-width/2,Y-height/2,width,height,radius,colour,enter?k:edge)
}
const check=(X,Y,sz,colour)=>stroke([[X-sz,Y],[X-sz*.24,Y+sz*.65],[X+sz,Y-sz*.7]],colour,sz*.27)
const magnification=1.12*(enter&&!down?1.04:1)
c.scale(magnification,magnification)
c.translate(0,depth+2*S(t*2.5))
c.lineCap='round'
c.lineJoin='round'
switch(n){
 case 0:{
  panel(494,144,22)
  const tip=31+state*(76+f*57)
  bar(-148,-38,96,13,dark)
  path([[-181,-38],[-115,-38],[-115,tip],[-148,tip-26],[-181,tip]],gradient(0,-38,0,tip,[k,pale,k]),1,true)
  if(onState)check(-148,13,16,dark)
  title(54,0,307)
  action(494,144)
  break
 }
 case 1:
  panel(562,142,71)
  disc(-203,0,53,k)
  if(onState){
    for(const side of [-1,1])bar(-203+side*10,0,11,40,over)
  }else path([[-214,-22],[-214,22],[-180,0]],over,1,true)
  title(-53,0,166)
  for(let j=0;j<18;j++){
    const amp=(.1+state*.9)*abs(S(j*1.7+t*5)*C(j*.14+t*2))
    bar(52+10*j,0,6,10+amp*(37+44*f),j<18*state?k:'#888895')
  }
  action(562,142)
  break
 case 2:{
  const lift=(28+44*f)*phase
  panel(485,146,26)
  box(-205,-47,103,101,11,'#fbf8f0')
  box(-205,-47,103,26,7,k)
  for(let i=0;i<2;i++)bar(-176+i*44,-48,8,23,surface)
  if(onState)check(-153,15,21,dark)
  else stroke([[-173,16],[-133,16]],dark)
  if(!onState)stroke([[-153,-4],[-153,36]],dark)
  path([[-204,-20],[-103,-20],[-103,-20-lift],[-154,-20-lift*.88],[-204,-20-lift*.67]],'#e4e0dc',1,true)
  title(51,0,255)
  action(485,146)
  break
 }
 case 3:{
  const position=-183+366*state
  panel(524,144,72,'#f1eddb')
  c.save()
  c.beginPath()
  c.roundRect(-262,-72,524,144,72)
  c.clip()
  box(-270,-76,position+270,152,0,'#16192e')
  c.restore()
  disc(position,0,55,onState?k:'#ffa64c')
  if(onState)disc(position-22, -14,32+f*11,'#16192e')
  else for(let j=0;j<10;j++){
    const a=j*T/10+t*.6
    disc(position+(36+9*f)*C(a),(36+9*f)*S(a),3,dark)
  }
  title(onState?-61:61,0,244,onState?white:dark)
  action(524,144)
  break
 }
 case 4:{
  const gap=9+34*(1-state)
  for(const side of [-1,1]){
    const X=side*(123+gap/2)
    box(X-123,-84,246,168,12,gradient(X,-84,X,84,[k,'#977258']),'#ffffff5c')
    bar(X,-54,241,2,'#5139289c')
    stroke([[X-61,55],[X+61,55]],'#5c4435',2)
  }
  bar(0,0,(30+f*82)*state,179,'#ffefca',3)
  bar(0,0,344,81,dark,8)
  title(0,0,295)
  action(532,178)
  break
 }
 case 5:{
  panel(545,144,31)
  const d=18+14*f
  for(const sign of [-1,1]){
    const Y=sign*d,tail=Y*(1-2*state),colour=sign<0?k:white
    c.beginPath()
    c.moveTo(-229,Y)
    c.bezierCurveTo(-141,Y,-211,tail,-119,tail)
    c.strokeStyle=colour
    c.lineWidth=6
    c.stroke()
    stroke([[-132,tail-13],[-119,tail],[-132,tail+13]],colour)
  }
  title(68,0,295)
  action(545,144)
  break
 }
 case 6:{
  panel(481,197,48,gradient(0,-104,0,103,['#383842','#191920']))
  const rot=PI*(1.26+state*(.36+.25*f))
  for(let j=0;j<=24;j++){
    const angle=PI+.041*PI*j
    stroke([[-126+61*C(angle),18+61*S(angle)],[-126+74*C(angle),18+74*S(angle)]],angle<=rot?k:'#777887',3)
  }
  stroke([[-126,18],[-126+54*C(rot),18+54*S(rot)]],k,6)
  disc(-126,18,12,white)
  disc(-126,18,6,dark)
  bar(-126,51,123,3,mid)
  title(82,0,222)
  action(481,197)
  break
 }
 case 7:
  for(let i=3;i>0;i--){
    const d=(19+f*20)*state*i
    c.save()
    c.translate(i*17*state,-i*13-d)
    c.rotate(.018*state*i)
    panel(474-i*21,123,25,gradient(-200,0,200,0,['#393644',mid]))
    for(let j=0;j<3;j++)bar(36+j*43,-44,33,5,'#ffffff99')
    c.restore()
  }
  panel(480,127,28,k)
  disc(-180,0,25,over)
  for(let j=-1;j<=1;j++)disc(-180+j*11,0,3,k)
  title(32,0,306,over)
  action(480,127)
  break
 case 8:{
  panel(566,207,30)
  bar(0,-31,508,104,dark,15)
  if(onState)type(words[2]||'••••',0,-31,42,k,430,560)
  else for(let j=0;j<6;j++)disc((j-2.5)*(38+f*36),-31-14*phase,10,k)
  title(0,62,273,pale,26)
  if(onState)bar(0,81,86+94*f,2,k)
  action(566,207)
  break
 }
 case 9:
  for(let i=-3;i<=3;i++){
    c.save()
    c.globalAlpha=.55*(1-state*(.45+.55*f))
    for(const side of [-1,1])bar(side*(333+state*53),i*29,110+39*S(i+side),8,k)
    c.restore()
  }
  panel(421,134,15)
  title(0,0,333)
  for(const side of [-1,1])bar(0,side*(44+phase*11),84+state*199,3,k)
  action(421,134)
  break
 case 10:{
  panel(449,157,80)
  const radius=28+18*f
  for(const side of [-1,1]){
    c.save()
    c.translate(-144,0)
    c.rotate((side===1?0:PI)+state*t*2)
    arc(0,0,radius,-.7,1.32+state*.5,k,6)
    stroke([[radius*.96,-radius*.16],[radius*.76,-radius*.66],[radius*.3,-radius*.49]],k)
    c.restore()
  }
  disc(-144,0,8,onState?k:'#62656f')
  title(57,0,249)
  action(449,157)
  break
 }
 case 11:{
  const width=382+state*(80+112*f)
  panel(width,123,63,k)
  const X=71-width/2
  disc(X,0,43,over)
  bar(X,0,41,5,k)
  bar(X,0,5,41*(1-state),k)
  title(52,0,width-162,over)
  action(width,123)
  break
 }
 case 12:{
  panel(516,166,32)
  const r=19+f*26
  for(const side of [-1,1]){
    const X=-144+side*49*C(state*PI),Y=side*r*S(state*PI)
    disc(X,Y,20,side===1?k:pale)
    if(side===1)disc(X,Y,8,over)
  }
  const sign=onState?-1:1
  stroke([[-159,0],[-129,0]],k,4)
  stroke([[-144,10],[-144+sign*15,0],[-144,-10]],k,4)
  title(82,0,272)
  action(516,166)
  break
 }
 case 13:{
  panel(491,167,24)
  const d=34+(12+f*12)*state
  for(const a of [-1,1])for(const b of [-1,1]){
    stroke([[-143+a*(d-17),b*d],[-143+a*d,b*d],[-143+a*d,b*(d-17)]],white,4)
  }
  bar(-143,0,1.34*d,1.14*d,k,4)
  title(70,0,270)
  action(491,167)
  break
 }
 case 14:{
  const stub=52+state*(61+62*f)
  box(-162,-39-stub,324,stub+14,6,'#f7f0d4')
  for(let j=0;j<23;j++)bar((j-11)*11,-13-stub,3+j%5,27,dark,0)
  if(onState)check(0,-78,17,dark)
  panel(515,138,28,k,25)
  for(const side of [-1,1]){
    for(let j=0;j<7;j++)disc(185*side,25+(j-3)*17,3,over)
    disc(257*side,25,18,dark)
  }
  title(0,25,322,over)
  action(515,138,0,25)
  break
 }
 case 15:{
  panel(548,172,25)
  box(-248,-58,139,116,10,dark,edge)
  const width=28+state*(43+41*f)
  box(-248,-58,width,116,9,k)
  for(let j=-1;j<=1;j++)disc(-233,16*j,3,over)
  title(79,0,282)
  action(548,172)
  break
 }
 case 16:
  panel(528,142,29)
  for(let j=0;j<5;j++){
    const height=16+(9+11*f)*j
    bar(-215+j*21,45-height/2,13,height,j<2+state*3?k:'#575862')
  }
  title(68,0,273)
  action(528,142)
  break
 case 17:{
  panel(522,173,39)
  stroke([[-200,22],[-200,45],[-113,45],[-113,22]],k)
  const Y=-18+(25+f*28)*phase
  if(onState)check(-157,Y,24,k)
  else{
    stroke([[-157,Y-26],[-157,Y+22]],white)
    stroke([[-175,Y+4],[-157,Y+22],[-139,Y+4]],white)
  }
  title(70,0,277)
  action(522,173)
  break
 }
 case 18:{
  panel(509,162,28)
  const d=24+f*15
  for(let j=0;j<2;j++)bar(-145+(phase*24),d*(j-1+state),102,13,'#858593')
  bar(-145-phase*14,d*(1-2*state),102,19,k)
  title(72,0,260)
  action(509,162)
  break
 }
 case 19:{
  panel(502,156,78)
  const points=[],position=fract(t*(.35+f*.6))
  for(let j=0;j<=64;j++){
    const a=(j/64)*T
    points.push([-164-51*C(a*.5*(1+state)),31*S(a)*(1+state)*.5])
  }
  stroke(points,k,6)
  const [X,Y]=points[floor(position*64)]
  disc(X,Y,11,pale)
  title(61,0,241)
  action(502,156)
  break
 }
}
    })(id-460)
  }
  /* end collection */
  /* collection 480 */
  if (id>=480 && id<500) {
    (function renderSection(n){
// Re-sample the actual trace by arc length. Before the first move, drive it with a pen plotter.
const trace=[]
const phase=.86*t+.6+n*.38
const curve=a=>[332*S(a),120*S(a*2+.45)-28*C(a*3)]
if (active && historyPoints.length>1) {
  trace.push([mx,my],...historyPoints)
} else if(active) {
  for(let i=0;i<=42;i++) trace.push([mx-i*7,my+55*S(i*.096)])
} else {
  for(let i=0;i<=66;i++) trace.push(curve(phase-i*.048))
}
const [X,Y]=trace[0]
const breathing=.5+.5*S(3*t)
const running=[0]
for(let i=1;i<trace.length;i++) {
  running.push(running[i-1]+hypot(trace[i][0]-trace[i-1][0],trace[i][1]-trace[i-1][1]))
}
const lengthOfTrace=running[running.length-1]
function sample(distance) {
  const d=min(distance,lengthOfTrace)
  let i=1
  while(i<trace.length-1 && running[i]<d) i++
  const [x1,y1]=trace[i-1], [x2,y2]=trace[i]
  const ratio=(d-running[i-1])/max(.01,running[i]-running[i-1])
  return [x1+ratio*(x2-x1),y1+ratio*(y2-y1),Math.atan2(y2-y1,x2-x1)]
}
function point(u,offset=0) {
  const [x1,y1,angle]=sample(u*lengthOfTrace)
  return [x1-offset*S(angle),y1+offset*C(angle)]
}
function ring(x1,y1,r,colour,width=1,a=0,b=T) {
  c.beginPath()
  c.arc(x1,y1,r,a,b)
  c.strokeStyle=colour
  c.lineWidth=width
  c.stroke()
}
function focusDot(r=6) {
  disc(X,Y,r+3,dark)
  disc(X,Y,r,k)
  disc(X-1,Y-1,r*.42,pale)
}
function aim(x1,y1) {
  const d=hypot(x1-X,y1-Y)
  const a=Math.atan2(y1-Y,x1-X)
  return {d,a}
}
c.lineCap='round'
c.lineJoin='round'
switch(n) {
  case 0: {
    const pitch=12+21*f
    for(let i=-13;i<=13;i++) {
      const outer=abs(i)/14
      const L=i%4===0?23:10
      c.globalAlpha=1-outer**2
      for(let sign of [-1,1]) {
        path([[X+i*pitch,Y+22*sign],[X+i*pitch,Y+(22+L)*sign]],mid,1.5)
        path([[X+22*sign,Y+i*pitch],[X+(22+L)*sign,Y+i*pitch]],mid,1.5)
      }
    }
    c.globalAlpha=1
    path([[-492,Y],[492,Y]],k,1.5)
    path([[X,-294],[X,294]],k,1.5)
    const lx=clamp(X+122,-377,377), ly=clamp(Y-74,-260,260)
    box(lx-96,ly-21,192,42,7,dark,k)
    type(Math.round(X+500)+' × '+Math.round(Y+305),lx,ly,22,pale,161,540)
    ring(X,Y,14+breathing*4,k,2);focusDot(4)
    break
  }
  case 1: {
    const R=77+63*f
    c.translate(X,Y)
    disc(0,0,R+25,k)
    ring(0,0,R-24,dark,1.4)
    const chars=Array.from((text+'  •  ').repeat(3)).slice(0,56)
    c.save()
    c.rotate(t*.31)
    for(const glyph of chars) {
      type(glyph,0,-R,min(23,1.25*T*R/chars.length),dark,T*R/chars.length*.91,670)
      c.rotate(T/chars.length)
    }
    c.restore()
    const d=R*.32+5*breathing
    path([[-d,d],[d,-d],[d,d*.47]],dark,9)
    path([[d,-d],[-d*.47,-d]],dark,9)
    break
  }
  case 2: {
    const R=110+118*f
    const arc=1.83*t
    for(let i=1;i<=4;i++) ring(X,Y,R*i/4,mid,1)
    for(let i=0;i<54;i++) {
      const a=i*T/54
      const inner=R+(i%3===0?17:8)
      path([[X+R*C(a),Y+R*S(a)],[X+inner*C(a),Y+inner*S(a)]],k,1.3)
    }
    for(let i=0;i<33;i++) {
      const angle=arc-i*.024
      path([[X,Y],[X+R*C(angle),Y+R*S(angle)]],i?k+'12':pale,i?5:2)
    }
    for(let i=0;i<118;i++) {
      const px=(rnd(i+2)-.5)*930,py=(rnd(i+184)-.5)*550
      const {d,a}=aim(px,py)
      const lag=fract((arc-a)/T)
      if(d<R) {
        ring(px,py,4+9*lag,mid,1.6)
        disc(px,py,6*(1-lag),pale)
      } else disc(px,py,2.4,soft)
    }
    focusDot()
    break
  }
  case 3: {
    const body=min(lengthOfTrace,185+147*f)
    const fish=(u,v)=>{
      const [px,py,a]=sample(body*u)
      const offset=v+u*u*16*S(5*u-t*5)
      return [px-offset*S(a),py+offset*C(a)]
    }
    const width=u=>48*sqrt(max(0,S(PI*u)))*(1-u*.94)
    for(let sign of [-1,1]) {
      path([fish(.27,0),fish(.48,sign*(61+8*S(t*4))),fish(.55,sign*31)],soft,1,true)
      path([fish(.8,0),fish(1,sign*41),fish(.96,0)],mid,1,true)
    }
    for(let i=39;i>=0;i--) {
      const u=i/46
      const [px,py]=fish(u,0)
      disc(px,py,width(u)+2,i%13<7?k:pale)
    }
    for(const side of [-1,1]) {
      const [px,py]=fish(.087,side*15)
      disc(px,py,6,dark); disc(px-1,py-1,2,pale)
    }
    break
  }
  case 4: {
    path(trace,k,2.4)
    for(let i=23;i>=1;i--) {
      const u=i/24
      const [px,py,a]=sample(u*lengthOfTrace)
      const len=(25+f*42)*S(PI*u)**.44
      c.save()
      c.translate(px,py); c.rotate(a+(i%2?1:-1)*(.91+.2*S(t+i)))
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(.43*len,-len*.55,len,0)
      c.quadraticCurveTo(.52*len,len*.5,0,0)
      c.fillStyle=gradient(0,-len*.37,len,len*.21,[pale,k,mid])
      c.fill()
      path([[0,0],[len*.84,0]],dark,.9)
      c.restore()
    }
    focusDot(8)
    break
  }
  case 5: {
    const vertices=[]
    for(let i=0;i<=38;i++) {
      const width=(1-i/39)*(41+f*56)*(1+.17*C(t*3+i*.8))
      vertices.push(point(i/38,(i%2?1:-1)*width))
      if(i<2) continue
      const face=vertices.slice(-3)
      const [[a,b],, [d,e]]=face
      path(face,gradient(a,b,d+1,e,[i%2?pale:k,soft,dark]),1,true)
      path(face,mid,1.4)
    }
    focusDot()
    break
  }
  case 6: {
    const reach=101+170*f
    for(let i=-29;i<=29;i++) {
      const line=[]
      const px=i*15
      for(let j=-33;j<=33;j++) {
        const py=j*8
        const {d,a}=aim(px,py)
        const shift=exp(-d*d/(reach*reach))*d*(.69+.09*C(t*2.6-d*.047))
        line.push([px+C(a)*shift,py+S(a)*shift])
      }
      path(line,i%4===0?pale:k,i%2===0?2.3:1.2)
    }
    ring(X,Y,reach*.57,k,2)
    focusDot()
    break
  }
  case 7: {
    for(let side of [-1,1]) for(let i=-12;i<=12;i++) {
      const py=i*18
      const end=424*side
      const slack=(1-f)*157+23*S(t*.91+i*.22)
      c.beginPath();c.moveTo(end,py)
      c.bezierCurveTo(end*.6+X*.4,py+slack,X+60*side,Y+i*1.5,X,Y)
      c.strokeStyle=i%5===0?pale:mid;c.lineWidth=1.5;c.stroke()
      disc(end,py,3,k)
    }
    ring(X,Y,23+breathing*4,k,2)
    focusDot(12)
    break
  }
  case 8: {
    for(let i=-10;i<=10;i++) for(let j=-5;j<=5;j++) {
      const px=41*i,py=41*j
      const {d,a}=aim(px,py)
      const impact=exp(-d*d/(140+f*117)**2)
      c.save();c.translate(px,py)
      c.rotate(impact*(PI*.44+.22*S(d*.024-t*2)))
      c.scale(1,1-.7*impact)
      c.globalAlpha=.29+.71*impact
      path([[-17,-17],[17,-17],[-17,17]],k,1,true)
      path([[-17,17],[17,-17],[17,17]],C(a+t*.7)*impact>.25?pale:soft,1,true)
      c.restore()
    }
    focusDot(8)
    break
  }
  case 9: {
    const R=121
    function print() {
      for(let j=-9;j<=9;j++) {
        path([[-460,j*29],[460,j*29]],soft,.9)
        path([[j*48,-240],[j*48,240]],soft,.9)
      }
      type(text,0,0,204,k,851,790)
    }
    print()
    c.save()
    c.beginPath();c.arc(X,Y,R,0,T);c.clip()
    disc(X,Y,R,dark)
    const zoom=1.42+1.6*f
    c.translate(X,Y);c.scale(zoom,zoom);c.translate(-X,-Y)
    print()
    c.restore()
    ring(X,Y,R,k,5); ring(X,Y,R-8,pale,1)
    path([[X+84,Y+85],[X+135,Y+136]],k,18)
    ring(X,Y,R-14,pale,4,3.86,4.33+.16*breathing)
    break
  }
  case 10: {
    const width=11+f*32
    c.save()
    c.setLineDash([10,9])
    c.lineDashOffset=t*28
    for(let side of [-1,1]) {
      const seam=[]
      for(let i=0;i<160;i++) seam.push(point(i/159,side*width))
      path(seam,k,3)
    }
    c.restore()
    path(trace,k+'44',width)
    c.translate(X,Y); c.rotate(sample(8)[2]+.37)
    path([[-33,0],[96,0]],chrome,6)
    path([[-33,0],[-52,0]],pale,2)
    box(67,-3,26,6,3,dark)
    break
  }
  case 11: {
    for(let i=-11;i<=11;i++) for(let j=-6;j<=6;j++) {
      const px=i*37,py=j*37
      const {d,a}=aim(px,py)
      const influence=exp(-d*d/(135+289*f)**2)
      const bearing=PI+a+1.3*S(.9*t+j*.18)*(1-influence)
      c.save()
      c.translate(px,py);c.rotate(bearing)
      c.globalAlpha=.29+.7*influence
      path([[-13,0],[1,-6],[16,0],[1,6]],k,1,true)
      path([[1,-6],[16,0],[1,6]],pale,1,true)
      disc(0,0,2,dark)
      c.restore()
    }
    ring(X,Y,27,k,2)
    focusDot(10)
    break
  }
  case 12: {
    const signature=JSON.stringify([text,o.font,o.weight,o.tracking])
    if (memo!==signature) {
      buf.width=451;buf.height=148
      g.font=font(120,880);g.textAlign='center';g.textBaseline='middle'
      g.fillText(text,225,75,431)
      const bitmap=g.getImageData(0,0,451,148).data
      particles=[]
      for(let j=0;j<148;j+=5) for(let i=0;i<451;i+=5) {
        if(bitmap[(j*451+i)*4+3]>114)particles.push([i*2-450,j*2-150])
      }
      memo=signature
    }
    for(const [px,py] of particles) {
      const {d}=aim(px,py)
      const impact=exp(-d*d/25000)
      const r=1.9+f*1.13+impact*(2.5+S(t*2.5-d*.041))
      disc(px,py,r,impact>.41?pale:k)
    }
    ring(X,Y,76+9*S(t*1.5),mid,2)
    focusDot(4)
    break
  }
  case 13: {
    const angle=-.79
    const L=27+49*f
    const left=[],right=[]
    for(let i=0;i<=157;i++) {
      const u=i/157, [px,py]=sample(u*lengthOfTrace)
      const span=L*(1-u)*(.58+.39*C(16*u+1.7*t))
      left.push([px+span*C(angle),py+span*S(angle)])
      right.push([px-span*C(angle),py-span*S(angle)])
    }
    path([...left,...right.reverse()],gradient(X-291,Y-60,X,Y,[soft,mid,k,pale]),1,true)
    path(left,pale,1.4)
    c.translate(X,Y);c.rotate(angle)
    box(-L,-9,2*L,18,4,k,pale)
    box(-L+4,-5,2*L-8,10,2,dark)
    break
  }
  case 14: {
    c.save()
    c.globalCompositeOperation='lighter'
    for(let j=-16;j<16;j++) {
      const py=j*10
      const d=hypot(X,Y-py)
      const spread=(1-exp(-d*d/47900))*(16+f*31)
      const offset=spread*(.78+.21*S(t*3+j*.28))
      c.save()
      c.beginPath(); c.rect(-500,py,1000,10);c.clip()
      type(text,-offset,0,201,'#709bf58e',792,840)
      type(text,offset,0,201,k+'9b',792,840)
      type(text,0,0,201,'#ffffff6c',792,840)
      c.restore()
    }
    c.restore()
    ring(X,Y,57,k,2)
    path([[X-76,Y],[X+76,Y]],pale,1)
    path([[X,Y-76],[X,Y+76]],pale,1)
    break
  }
  case 15: {
    const glyphs=Array.from(text).slice(0,33)
    const gap=min(30+31*f,lengthOfTrace/max(1,glyphs.length))
    path(trace,soft,1)
    const backwards=trace[trace.length-1][0]<X
    for(let j=0;j<glyphs.length;j++) {
      const i=backwards?glyphs.length-1-j:j
      const d=(i+.75)*gap
      const [px,py]=sample(d)
      const [ax,ay]=sample(max(0,d-gap*.41))
      const [bx,by]=sample(d+gap*.41)
      c.save()
      c.translate(px,py)
      c.rotate(Math.atan2(by-ay,bx-ax)+(backwards?PI:0))
      type(glyphs[j],0,6*S(t*3+j*.48),max(12,gap*1.14),j%3?pale:k,max(3,gap*.95),710)
      c.restore()
    }
    focusDot(8)
    break
  }
  case 16: {
    for(let i=1;i<=23;i++) {
      const contour=[]
      const distance=i/23
      const R=distance*268
      for(let j=0;j<=116;j++) {
        const a=T*j/116
        const r=R*(1+f*(.18*C(a*4+distance*5+t)+.14*S(a*7+t*.62)))
        contour.push([X*(1-distance)+1.38*r*C(a),Y*(1-distance)+r*S(a)*.8])
      }
      path(contour,i%5===0?pale:mid,i%5===0?2.5:1.3)
    }
    ring(X,Y,19+4*breathing,k,2)
    focusDot()
    break
  }
  case 17: {
    for(let j=-4;j<=4;j++) for(let i=-6;i<=6;i++) {
      const px=61*i+j*13,py=50*j
      const {d}=aim(px,py)
      const pressure=exp(-d*d/16700)*(.92+.08*C(t*4))
      const plunge=pressure*(13+f*19)
      box(px-25,py-17,52,51,7,soft)
      box(px-25,py-20+plunge,52,max(1,53-plunge),7,mid)
      box(px-25,py-20+plunge,52,38,7,pressure>.5?k:dark,mid)
      path([[px-13,py-13+plunge],[px+15,py-13+plunge]],pressure>.5?pale:soft,2)
    }
    ring(X,Y,33+6*breathing,pale,2.6)
    focusDot(6)
    break
  }
  case 18: {
    for(let i=0;i<25;i++) {
      const u=(i+.4)/25
      const px=X*(1-u),py=Y*(1-u)
      c.save();c.translate(px,py)
      c.rotate((f*1.06+.2)*S(4*u+t*.6)*(1-u))
      box(-385*u,-203*u,770*u,406*u,4+u*17,null,i%6===0?pale:mid)
      if(i%6===0) disc(385*u,0,4,k)
      c.restore()
    }
    focusDot(9)
    break
  }
  case 19: {
    const angle=.93*S(t*.81)+.8*X/500
    const L=85+134*f
    const dx=L*C(angle),dy=L*S(angle)
    c.beginPath(); c.moveTo(-393,148)
    c.bezierCurveTo(-298,-156,X-dx,Y-dy,X,Y)
    c.bezierCurveTo(X+dx,Y+dy,301,186,393,-156)
    c.lineWidth=4.5;c.strokeStyle=k;c.stroke()
    path([[X-dx,Y-dy],[X+dx,Y+dy]],pale,1.5)
    path([[-393,148],[-298,-156]],mid,1.5)
    path([[301,186],[393,-156]],mid,1.5)
    for(let [px,py] of [[X-dx,Y-dy],[X+dx,Y+dy],[-298,-156],[301,186]]) {
      disc(px,py,7,pale);disc(px,py,4,dark)
    }
    for(let [px,py] of [[-393,148],[393,-156],[X,Y]])box(px-10,py-10,20,20,2,k,pale)
    break
  }
}
    })(id-480)
  }
  /* end collection */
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
  /* collection 520 */
  if (id>=520 && id<540) {
    (function renderSection(n){
// Draw the supplied artwork at its natural aspect ratio inside each reveal.
const upload=img[0]
const supplied=!!upload?.naturalWidth
const sweep=ease(clamp(.56+.54*S(t*1.27+.36)))
const unfold=active?ease(clamp(.5+mx/780)):sweep
const amount=(1-unfold)*(.3+.7*f)
const horizontal=[1,2,4,8,10,13,15,18].includes(n)
const accent=gradient(-100,-120,110,109,[pale,k,k,k+'a9'])
const solid=(points,fill=k)=>path(points,fill,1,true)
function imageMark(){
  const ratio=min(238/upload.naturalWidth,238/upload.naturalHeight)
  const a=upload.naturalWidth*ratio,b=upload.naturalHeight*ratio
  c.drawImage(upload,-a/2,-b/2,a,b)
}
function layer(angle,x,y,render){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  render()
  c.restore()
}
function ring(radius,width,tone,start=0,extent=T){
  c.beginPath()
  c.arc(0,0,radius,start,start+extent)
  c.strokeStyle=tone
  c.lineWidth=width
  c.stroke()
}
function revealLogo(){
  if(!supplied)return
  c.save()
  // The image travels through the same family of masks as the drawn emblem.
  if([0,5,6,9,15,16,19].includes(n)){
    const turn=[5,15,16].includes(n)?amount*1.26:0
    c.rotate(turn)
    c.beginPath();c.moveTo(0,0)
    c.arc(0,0,173,-PI/2,-PI/2+T*(1-amount*.8))
    c.closePath();c.clip()
    imageMark()
  }else if([2,3,7,11,17].includes(n)){
    c.beginPath();c.rect(-124,-124+229*amount,248,248);c.clip()
    c.translate(0,26*amount)
    imageMark()
  }else if([1,4,10,12,14,18].includes(n)){
    for(let i=-1;i<=1;i+=2){
      c.save()
      c.translate(i*amount*53,-i*amount*27)
      c.beginPath();c.rect(i<0?-120:0,-120,120,240);c.clip()
      imageMark()
      c.restore()
    }
  }else{
    c.beginPath();c.rect(-120,-120,241-220*amount,240);c.clip()
    imageMark()
  }
  c.restore()
}
c.lineCap='round'
c.lineJoin='round'
c.translate(horizontal?-222:0,horizontal?0:-59)
if(n===0){
  if(!supplied)for(let i=-4;i<=4;i++){
    const a=i*.339*(1-.76*amount)
    layer(a,0,76,()=>{
      box(-25,-183,50,193,6,gradient(0,-183,0,0,[i===4?pale:k,k,'#734429']),dark)
      path([[-16,-163],[-16,-20]],'#ffffff61',2)
    })
  }
  disc(0,75,11,dark)
  disc(0,75,6,pale)
}else if(n===1){
  if(!supplied){
    const d=32*amount
    layer(0,-d,0,()=>solid([[-92,-57],[0,-108],[0,11],[-92,77]],accent))
    layer(0,d,-d,()=>solid([[10,-108],[92,-59],[92,65],[10,11]],k))
    layer(0,0,d,()=>solid([[5,22],[86,74],[0,113],[-82,84]],mid))
  }
}else if(n===2){
  const offset=228*fract(t*.33)-114
  if(!supplied)for(let i=-5;i<=5;i++){
    const height=(103-14*abs(i))*(1-.86*amount)*(.9+.09*S(3*t+i))
    box(i*22-8,-height,16,2*height,8,i===0?pale:k)
  }
  path([[-134,134],[134,134]],soft)
  disc(offset,134,4+f*2,k)
}else if(n===3){
  if(!supplied)for(let i=0;i<12;i++){
    const length=(i%2?85:122)*(1-amount*(i%2?.25:.72))
    layer(i*T/12+amount*.49,0,0,()=>{
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-39,-22,-30,-length*.91,0,-length)
      c.bezierCurveTo(30,-length*.91,39,-22,0,0)
      c.fillStyle=gradient(0,0,0,-length,[dark,k,i%2?k:pale]);c.fill()
    })
  }
  if(!supplied)disc(0,0,15,pale)
}else if(n===4){
  if(!supplied){
    for(const side of [-1,1]){
      layer(side===1?0:PI,side*amount*42,0,()=>{
        solid([[-126,-70],[-57,-70],[76,70],[5,70]],gradient(-90,-70,32,70,[pale,k,'#8a443e']))
        solid([[-126,-70],[-97,-38],[-126,4],[-153,-27]],mid)
      })
    }
    solid([[-29,-35],[31,28],[58,-2],[0,-64]],accent)
  }
}else if(n===5){
  for(let i=0;i<32;i++)layer(i*T/32,0,0,()=>{
    path([[0,-148],[0,i%4?-142:-131]],i%4?soft:k,i%4?1.5:3)
  })
  if(!supplied)layer(.46-(1.2*amount)+my*.001,0,0,()=>{
    solid([[0,-112],[39,35],[0,9]],k)
    solid([[0,-112],[-39,35],[0,9]],pale)
    solid([[-13,40],[0,103],[13,40],[0,34]],mid)
  })
}else if(n===6){
  const moon=-91+168*unfold
  ring(132,1.5,mid,.3+t*.38,4.6)
  if(!supplied){
    disc(0,0,104,accent)
    c.save();c.globalCompositeOperation='destination-out'
    disc(moon,-16,93,dark);c.restore()
    ring(104,2,k)
  }
  disc(132*C(.3+t*.38),132*S(.3+t*.38),5,pale)
}else if(n===7){
  const strike=exp(-((amount-.17)**2)*170)
  box(-135,-134-amount*64,270,6,3,k)
  if(!supplied){
    c.scale(1+strike*.08,1-.12*strike)
    box(-110,-106,220,212,12,k)
    box(-97,-93,194,186,3,dark)
    type(Array.from(text)[0]||'P',0,5,150,pale,164,900)
    for(let i=0;i<42;i++)disc(rnd(i)*212-106,rnd(i+91)*202-101,1+rnd(i+151),dark)
  }
}else if(n===8){
  const split=38+(1-amount)*67
  for(let i=-1;i<=1;i++){
    path([[81,8],[176,split*i]],i===0?pale:i>0?k:mid,3)
  }
  path([[-177,8],[-64,8]],pale,3)
  if(!supplied){
    solid([[0,-117],[120,93],[-120,93]],gradient(-82,-18,58,90,[pale,k,mid]))
    solid([[0,-117],[1,27],[120,93]],'#ffffff5a')
    solid([[0,-48],[44,42],[-54,42]],dark)
  }
}else if(n===9){
  if(!supplied)for(let i=0;i<4;i++){
    const radius=104-i*24
    const rise=amount*(110-i*19)
    c.beginPath();c.moveTo(-radius,104)
    c.arc(0,-9+rise,radius,PI,T)
    c.lineTo(radius,104)
    c.lineWidth=15;c.strokeStyle=i%2?k:pale;c.stroke()
  }
  path([[-129,126],[129,126]],k,3)
}else if(n===10){
  if(!supplied)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const d=abs(i)+abs(j)
    if(d>3)continue
    const angle=T*rnd(75*i+j)
    const scatter=amount*(20+64*rnd(i+j))
    disc(35*i+scatter*C(angle),35*j+scatter*S(angle),14-d*.7,d===3?k:pale)
  }
}else if(n===11){
  const water=55-92*amount
  if(!supplied){
    c.save();c.beginPath();c.rect(-128,-119,256,water+119);c.clip()
    solid([[-103,0],[-7,-99],[-7,0]],pale)
    solid([[6,-87],[74,0],[6,0]],k)
    solid([[-119,12],[113,12],[81,51],[-90,51]],accent)
    c.restore()
  }
  for(let i=0;i<3;i++){
    const wave=[]
    for(let j=-20;j<=20;j++)wave.push([j*(6-i),water+18*i+4*C(j*.43-t*2+i)])
    path(wave,i===0?k:mid,5-i)
  }
}else if(n===12){
  if(!supplied){
    const tip=102-amount*118
    solid([[-124,-tip],[0,-22],[16,81],[-76,18]],accent)
    solid([[130,-tip],[63,56],[16,81],[-15,-25]],k)
    solid([[-15,-25],[16,81],[-64,9]],'#bc634e')
    solid([[-15,-25],[32,-74],[60,-61],[31,-59],[12,6]],pale)
  }
}else if(n===13){
  const joints=[[-101,92],[-101,-30],[-41,-92],[20,-30],[-40,31],[-101,-30],[41,-30],[101,-92],[101,92],[41,33],[101,-30]]
  const position=(joints.length-1)*(1-.8*amount)
  const i=min(joints.length-2,floor(position))
  const needle=joints[i].map((v,j)=>v+(joints[i+1][j]-v)*(position-i))
  if(!supplied){
    path(joints,soft,3)
    path([...joints.slice(0,i+1),needle],k,11)
    for(const [xNode,yNode] of joints)disc(xNode,yNode,4,pale)
  }
  path([[needle[0],-132],[needle[0],136]],soft)
  path([[-136,needle[1]],[136,needle[1]]],soft)
  disc(...needle,8,pale)
}else if(n===14){
  if(!supplied)for(let i=-2;i<=2;i++){
    const offset=i*(28+14*amount)
    c.beginPath()
    c.moveTo(-122,offset-43)
    c.bezierCurveTo(34,offset-43,-34,offset+43,122,offset+43)
    c.strokeStyle=i===0?pale:k;c.lineWidth=15;c.stroke()
  }
}else if(n===15){
  if(!supplied){
    for(let i=0;i<6;i++)layer(i*T/6+amount*1.5,0,0,()=>{
      c.beginPath();c.moveTo(0,-22)
      c.quadraticCurveTo(-82,-60,-30,-115)
      c.quadraticCurveTo(24,-124,15,-42)
      c.fillStyle=gradient(0,-116,0,-23,[pale,k,mid]);c.fill()
    })
    disc(0,0,19+amount*12,k)
  }
}else if(n===16){
  const radius=114+amount*26
  ring(radius,4,k)
  for(const s of [-1,1])path([[s*153,0],[s*204,0]],mid,3)
  if(!supplied)layer(amount*1.6,0,0,()=>{
    disc(0,0,94,k)
    c.beginPath();c.moveTo(-101,19)
    c.bezierCurveTo(-40,56,-42,-72,57,-36)
    c.bezierCurveTo(15,-26,10,35,101,12)
    c.lineTo(100,49);c.quadraticCurveTo(12,69,-18,17)
    c.quadraticCurveTo(-66,79,-101,55);c.fillStyle=dark;c.fill()
  })
}else if(n===17){
  const loops=[]
  for(let i=0;i<=144;i++){
    const a=i*T/144
    loops.push([113*C(a),76*S(a*2+amount*.8)])
  }
  if(!supplied){
    path(loops,mid,4)
    path(loops.slice(0,145-floor(96*amount)),accent,20)
    for(const i of [0,144-floor(96*amount)])disc(...loops[i],10,pale)
  }
}else if(n===18){
  if(!supplied){
    for(const s of [-1,1])layer(s>0?PI:0,-s*amount*42,0,()=>{
      path([[0,-92],[82,-92],[82,19],[52,49]],s>0?k:pale,31)
    })
    layer(amount*PI/2,0,0,()=>solid([[0,-40],[40,0],[0,40],[-40,0]],k))
  }
}else{
  for(let i=0;i<=14;i++)layer(PI*(i/14-.5),0,41,()=>{
    path([[0,-99],[0,-109-(1-amount)*(i%2?19:54)]],i%2?pale:k,8)
  })
  if(!supplied){
    c.save();c.beginPath();c.rect(-105,-121,210,162);c.clip()
    disc(0,41+60*amount,82,accent)
    c.restore()
    for(let i=0;i<4;i++)box(-116+i*20,54+i*17,232-i*40,7,4,i%2?mid:k)
  }
}
revealLogo()
c.globalAlpha*=.78+.22*unfold
if(horizontal)type(text,365+amount*16,3,98,pale,443,720)
else type(text,0,226+amount*9,68,pale,690,635)
    })(id-520)
  }
  /* end collection */
  /* collection 540 */
  if (id>=540 && id<560) {
    (function renderSection(n){
// Values are read from the same pipe-delimited fields as the original charts.
// Paired series use a fifth field with comma-separated reference values.
function numbers(source){
  return (source||'').split(',').slice(0,7).map(value=>{
    const number=Number(value.trim())
    return Number.isFinite(number)?clamp(number,-1e10,1e10):0
  })
}
const signed=n===3||n===4
const series=numbers(words[1]).map(value=>signed?value:abs(value))
const length=series.length
const reference=numbers(words[4]).map(value=>abs(value))
const labels=(words[2]||'').split(',')
const suffix=words[3]||''
const label=i=>labels[i]?.trim()||String(i+1)
const ref=i=>reference[i]||0
const format=value=>String(Math.round(value*100)/100)
const metric=value=>format(value)+(suffix?' '+suffix:'')
const total=series.reduce((a,b)=>a+b,0)
const ratio=i=>total?series[i]/total:0
const peak=max(1,...series.map(abs))
const common=max(peak,...reference)
const hover=active?clamp(floor((mx+406)*length/812),0,length-1):-1
const automatic=floor(fract(t/8)*length)
const selection=hasFocus?focusIndex:hover>=0?hover:chosen>=0?chosen:automatic
const pick=clamp(selection,0,length-1)
const amount=series[pick]
const wave=ease(.5+.5*S(t*3))
const white='#f4f5fa',muted='#c4c7d2',grid='#ffffff20',track='#303642',paper='#141720'
const width=812/length
const X=i=>-406+(i+.5)*width
const row=i=>-140+(i+.5)*290/length
const inkAt=i=>i===pick?k:'#727d94'
const barAt=i=>gradient(0,-140,0,160,[inkAt(i),i===pick?k+'77':'#4f586a'])
function line(x1,y1,x2,y2,colour=grid,size=1){
  path([[x1,y1],[x2,y2]],colour,size)
}
function circle(X,Y,r,colour,weight,start=0,extent=T){
  c.beginPath();c.arc(X,Y,r,start,start+extent)
  c.lineWidth=weight;c.strokeStyle=colour;c.stroke()
}
function node(X,Y,i,r=8){
  if(pick===i)disc(X,Y,r+8+wave*6,soft)
  disc(X,Y,r+2,paper)
  disc(X,Y,r,inkAt(i))
  if(pick===i)disc(X,Y,3,white)
}
function rules(){
  for(let j=0;j<5;j++)line(-404,145-70*j,404,145-70*j)
}
function aligned(value,X,Y,sz,colour,limit,align='left'){
  c.font=font(sz,550);c.textBaseline='middle'
  c.textAlign=align;c.fillStyle=colour;c.fillText(value,X,Y,limit)
}
function segment(i){
  return series.slice(0,i).reduce((a,b)=>a+b,0)/(total||1)
}
let reading=metric(amount)
box(-452,-263,904,534,31,'#00000038')
box(-452,-269,904,534,31,gradient(-412,-269,383,265,['#232834',paper,'#0f131d']),'#ffffff33')
aligned(text,-405,-216,30,white,459)
line(-406,-174,406,-174)
c.lineJoin='round';c.lineCap='round'
switch(n){
  case 0:{
    const axes=max(3,length)
    const position=(i,r)=>[r*S(T*i/axes),5-r*C(T*i/axes)]
    const polygon=r=>Array.from({length:axes+1},(_,i)=>position(i,r))
    const steps=3+floor(5*f)
    for(let j=1;j<=steps;j++)path(polygon(126*j/steps),grid,1)
    const points=series.map((value,i)=>position(i,126*value/max(peak,suffix==='%'?100:1)))
    for(let j=0;j<length;j++){
      const [a,b]=position(j,126)
      line(0,5,a,b,j===pick?mid:grid,2)
      const [u,v]=position(j,152)
      type(label(j),u*1.44,v,17,j===pick?k:muted,146)
    }
    if(length>=3)path(points,soft,1,true)
    path([...points,points[0]],k,3)
    points.forEach(([a,b],i)=>node(a,b,i,6))
    break
  }
  case 1:{
    const left=segment(1)*800
    const inset=1+f*5
    for(let i=0;i<length;i++){
      const X0=i?-400+left:-400
      const B=i?260*series[i]/(total-series[0]||1):260
      const Y=i?-125+260*(segment(i)-segment(1))/(1-segment(1)||1):-125
      const A=i?800-left:left
      if(A<=2*inset||B<=2*inset||!series[i])continue
      box(X0+inset,Y+inset,A-2*inset,B-2*inset,8,barAt(i))
      if(B>31&&A>56)type(label(i),X0+A*.5,Y+B*.5,20,white,A-30)
    }
    break
  }
  case 2:{
    rules()
    series.forEach((value,i)=>{
      const Y=145-252*value/peak
      line(X(i),145,X(i),Y,inkAt(i),4)
      node(X(i),Y,i,7+f*15)
      type(format(value),X(i),Y-35,18,white,width-14)
    })
    break
  }
  case 3:{
    line(0,-140,0,150,muted)
    const size=(10+21*f)*min(1,7/length)
    series.forEach((value,i)=>{
      const edge=327*value/peak
      box(min(0,edge),row(i)-size/2,abs(edge),size,5,inkAt(i))
      type((value>0?'+':'')+format(value),edge+(value<0?-36:36),row(i),18,white,61)
    })
    break
  }
  case 4:{
    rules()
    const sums=series.map((_,i)=>series.slice(0,i+1).reduce((a,b)=>a+b,0))
    const base=min(0,...sums),span=max(1,max(0,...sums)-base)
    const Y=value=>145-270*(value-base)/span
    const points=[[-406,Y(0)]]
    sums.forEach((value,i)=>{
      points.push([X(i),Y(sums[i-1]||0)],[X(i),Y(value)])
    })
    points.push([406,Y(total)])
    c.save();c.globalAlpha=.16+.54*f
    path([...points,[406,Y(0)]],k,1,true);c.restore()
    path(points,k,4)
    node(X(pick),Y(sums[pick]),pick)
    reading=metric(sums[pick])
    break
  }
  case 5:{
    c.lineCap='butt'
    circle(0,121,213,track,69,PI,PI)
    series.forEach((value,i)=>{
      const start=PI+PI*segment(i),span=PI*ratio(i)
      const gap=min(span*.28,.005+f*.063)
      circle(0,121,213,inkAt(i),i===pick?74:61,start+gap*.5,span-gap)
    })
    type(format(100*ratio(pick))+'%',0,54,57,white,254)
    type(label(pick),0,110,20,muted,264)
    break
  }
  case 6:{
    const bearings=['N','NE','E','SE','S','SW','W','NW']
    for(let j=1;j<=4;j++)circle(0,5,j*31,grid,1)
    series.forEach((value,i)=>{
      const key=bearings.indexOf(label(i).toUpperCase())
      const angle=T*(key<0?i/length:key/8)-PI/2
      const size=125*value/peak
      const span=.11+.24*f
      c.beginPath();c.moveTo(0,5);c.arc(0,5,size,angle-span,angle+span)
      c.fillStyle=inkAt(i);c.fill()
      type(label(i),161*C(angle),5+148*S(angle),17,muted,88)
    })
    break
  }
  case 7:{
    series.forEach((value,i)=>{
      const X1=-225+610*ref(i)/common,X2=-225+610*value/common
      aligned(label(i),-401,row(i),18,muted,140)
      line(-225,row(i),390,row(i))
      line(X1,row(i),X2,row(i),inkAt(i),5)
      circle(X1,row(i),5+6*f,white,2)
      node(X2,row(i),i,6+6*f)
    })
    reading=metric(amount)+' / '+format(ref(pick))+' planned'
    break
  }
  case 8:{
    const r=min(95,width*.41)
    series.forEach((value,i)=>{
      circle(X(i),0,r,track,7+12*f)
      circle(X(i),0,r,inkAt(i),7+12*f,-PI/2,T*clamp(value/100))
      type(format(value)+'%',X(i),0,r*.39,white,r*1.46)
    })
    break
  }
  case 9:{
    const count=min(180,Math.ceil(total))
    const cols=max(1,Math.ceil(sqrt(count*2.65)))
    const rows=Math.ceil(count/cols),step=min(745/cols,274/(rows||1))
    let idx=0
    for(let j=0;j<count;j++){
      while(idx<length-1&&(j+.5)/count>=segment(idx+1))idx++
      const a=(j%cols-(cols-1)/2)*step,b=(floor(j/cols)-(rows-1)/2)*step
      disc(a,b,step*(.19+f*.22),idx===pick?k:track)
    }
    break
  }
  case 10:{
    rules()
    for(let j=0;j<=6;j++)line(-400+j*133,-135,-400+j*133,145)
    const maxHours=max(1,...reference)
    series.forEach((value,i)=>{
      const a=-350+700*ref(i)/maxHours,b=113-209*value/peak
      if(i===pick){line(a,b,a,145,mid,2);line(-404,b,a,b,mid,2)}
      node(a,b,i,9+15*f)
      type(label(i),a,b-35,17,white,105)
    })
    reading=format(ref(pick))+' h  /  '+metric(amount)
    break
  }
  case 11:{
    series.forEach((value,i)=>{
      const r=137-i*111/length,weight=(.35+.4*f)*min(23,111/length)
      circle(-117,5,r,track,weight)
      circle(-117,5,r,inkAt(i),weight,-PI/2,T*clamp(value/100))
      if(value>100)circle(-117,5,r,white,weight*.48,-PI/2,T*clamp((value-100)/100))
      disc(111,row(i),6,inkAt(i))
      aligned(label(i),135,row(i),18,white,112)
      aligned(format(value)+'%',340,row(i),19,inkAt(i),84,'right')
    })
    break
  }
  case 12:{
    rules()
    series.forEach((value,i)=>{
      const height=value*(168+f*80)/peak
      box(X(i)-width*.5,145-height,width,height,0,barAt(i),paper)
      type(format(value),X(i),121-height,19,white,width-10)
    })
    break
  }
  case 13:{
    const ordinate=rank=>-110+233*clamp((rank-1)/max(1,common-1))
    for(let j=0;j<length;j++){
      const i=(pick+1+j)%length,a=ordinate(ref(i)),b=ordinate(series[i])
      c.beginPath();c.moveTo(-217,a);c.bezierCurveTo(90,a,-90,b,217,b)
      c.lineWidth=2+f*6;c.strokeStyle=inkAt(i);c.stroke()
      node(-217,a,i,6);node(217,b,i,6)
      aligned(format(ref(i))+'  '+label(i),-395,a,17,white,158)
      aligned(label(i)+'  '+format(series[i]),395,b,17,white,158,'right')
    }
    reading=format(ref(pick))+' → '+format(amount)
    break
  }
  case 14:{
    const sumRef=reference.slice(0,length).reduce((a,b)=>a+b,0)||1
    let before=-127,after=-127
    series.forEach((value,i)=>{
      const old=ref(i)*265/sumRef,newSize=ratio(i)*265
      const space=min(old*.3,newSize*.3,2+f*11)
      c.beginPath();c.moveTo(-312,before)
      c.bezierCurveTo(20,before,-20,after,312,after)
      c.lineTo(312,after+newSize-space)
      c.bezierCurveTo(-20,after+newSize-space,20,before+old-space,-312,before+old-space)
      c.fillStyle=gradient(-312,0,312,0,[inkAt(i),inkAt(i)+'65',inkAt(i)])
      c.fill()
      if(old>23)type(format(100*ref(i)/sumRef)+'%',-358,before+old*.5,16,white,77)
      if(newSize>23)type(format(100*ratio(i))+'%',358,after+newSize*.5,16,white,77)
      before+=old;after+=newSize
    })
    reading=format(100*ref(pick)/sumRef)+'% → '+format(100*ratio(pick))+'%'
    break
  }
  case 15:{
    for(let j=0;j<=6;j++)line(-230+617*j/6,-140,-230+617*j/6,150)
    series.forEach((value,i)=>{
      const start=-230+617*ref(i)/common,end=-230+617*value/common
      aligned(label(i),-398,row(i),18,muted,142)
      const height=10+min(20,138/length)*f
      box(min(start,end),row(i)-height/2,abs(end-start),height,6,inkAt(i))
      disc(start,row(i),4,white);disc(end,row(i),4,white)
    })
    reading=suffix+' '+format(ref(pick))+' – '+format(amount)
    break
  }
  case 16:{
    const radii=series.map(value=>sqrt(value/peak))
    const gap=6+f*17
    const scale=min(118,(808-gap*(length-1))/max(.01,2*radii.reduce((a,b)=>a+b,0)))
    const used=radii.reduce((sum,r)=>sum+2*r*scale,0)+gap*(length-1)
    let cursor=-used/2
    line(-405,126,405,126)
    radii.forEach((r,i)=>{
      const size=r*scale
      disc(cursor+size,126-size,size,barAt(i))
      if(size>21)type(format(series[i]),cursor+size,126-size,22,white,size*1.7)
      cursor+=2*size+gap
    })
    break
  }
  case 17:{
    rules()
    const points=series.map((value,i)=>[X(i),130-228*value/peak])
    path(points,gradient(-411,0,411,0,[k+'65',k]),3+f*7)
    points.forEach(([a,b],i)=>{
      line(a,b+9,a,145,grid,2)
      node(a,b,i,9)
      type(metric(series[i]),a,b-30,18,white,width-12)
    })
    break
  }
  case 18:{
    const size=min(78,width*.73)*(.5+.5*f)
    line(-406,7,406,7,muted)
    series.forEach((value,i)=>{
      const revenue=126*value/common,cost=126*ref(i)/common
      box(X(i)-size/2,4-revenue,size,revenue,[6,6,0,0],inkAt(i))
      box(X(i)-size/2,10,size,cost,[0,0,6,6],track,inkAt(i))
    })
    reading=(amount>ref(pick)?'+':'')+metric(amount-ref(pick))+' net'
    break
  }
  case 19:{
    rules()
    const upper=series.map((v,i)=>[X(i),135-251*max(v,ref(i))/common])
    const lower=series.map((v,i)=>[X(i),135-251*min(v,ref(i))/common])
    c.save();c.globalAlpha=.16+f*.6
    path([...upper,...lower.slice().reverse()],k,1,true)
    c.restore()
    path(upper,k,4);path(lower,white,3)
    line(X(pick),upper[pick][1],X(pick),lower[pick][1],white,2)
    node(...upper[pick],pick);node(...lower[pick],pick)
    reading=format(min(amount,ref(pick)))+' – '+metric(max(amount,ref(pick)))
    break
  }
}
aligned(label(pick)+'    '+reading,405,-216,23,white,335,'right')
for(let i=0;i<length;i++){
  const a=X(i)
  box(a-width*.5+4,176,width-8,65,12,pick===i?k+'1f':'#ffffff04',pick===i?mid:grid)
  type(label(i),a,197,16,muted,width-22,480)
  type(format(series[i]),a,222,19,white,width-18,650)
  hotspot(i,a,208,width-6,66)
}
const focal=X(pick)
box(focal-width*.31,239,width*.62,3.5,2,k)
disc(focal+width*.29*(wave*2-1),241,4,white)
    })(id-540)
  }
  /* end collection */
  /* collection 560 */
  if (id>=560 && id<580) {
    (function renderSection(n){
// Draw past both edges so the band remains continuous in wide and shallow embeds.
const half=min(6000,w/(2*max(.4,z)))+75
const limit=min(4300,h/(2*max(.4,z)))+30
const steer=active?mx:S(t*.77)*348
const phase=t+steer*.003
const accent=gradient(0,-72,0,116,[pale,k,mid])
const below=(topLine,tone)=>{
  path([[-half,limit],...topLine,[half,limit]],tone,1,true)
}
function series(step,fn){
  const points=[]
  for(let j=-half;j<=half+step;j+=step)points.push([j,fn(j)])
  return points
}
function repeat(spacing,fn){
  const count=Math.ceil(half/spacing)
  for(let j=-count;j<=count;j++)fn(j*spacing,j)
}
function local(px,py,angle,drawAt){
  c.save();c.translate(px,py);c.rotate(angle)
  drawAt()
  c.restore()
}
const arc=(px,py,r,from,to,tone,width=2)=>{
  c.beginPath();c.arc(px,py,r,from,to)
  c.lineWidth=width;c.strokeStyle=tone;c.stroke()
}
c.lineJoin='round'
if(n===0){
  for(let i=0;i<4;i++){
    const ridge=series(9,px=>{
      const u=px+(i+1)*(steer*.055+18*S(t*.6))
      const rock=abs(S(u*.009+2*i))*.68+abs(S(u*.028+1.72*i))*.21+.08*rnd(floor(u/22))
      return 6+i*52-rock*(79+f*141)
    })
    below(ridge,[soft,mid,k,dark][i])
    path(ridge,i===3?mid:'#ffffff41',2)
  }
}else if(n===1){
  const width=42+47*f
  repeat(width,(px,i)=>{
    const drop=61+44*S(i*.45-phase)
    const glint=px+width*(.52+.35*S(phase+i*.48))
    const strip=[[px,-80],[px+width+.7,-80],[px+width+.7,88+40*S((i+1)*.45-phase)],[glint,drop],[px,88+40*S(i*.45-phase)]]
    path(strip,gradient(px,0,px+width,0,[dark,k,i%2?k:pale,mid,dark]),1,true)
  })
  box(-half,-83,half*2,5,0,pale)
}else if(n===2){
  const sag=84+100*f
  const cable=px=>{
    const u=(px+230)/460
    return -135+4*sag*fract(u)*(1-fract(u))+.022*steer*S(u*T)*S(t*1.3)
  }
  repeat(460,px=>box(px-237,-165,14,342,5,k))
  repeat(23,px=>path([[px,cable(px)],[px,101]],mid,1.7))
  path(series(5,cable),pale,4)
  box(-half,97,half*2,14,1,k)
  disc(steer,87,7,pale)
}else if(n===3){
  const offset=36+19*f
  path([[-half,0],[half,0]],soft)
  repeat(102,(px,i)=>{
    disc(px,0,42,dark)
    disc(px,0,38,accent)
    c.save()
    disc(px,0,38,accent);c.clip()
    disc(px+offset*S(phase+i*.54),-6,36,dark)
    c.restore()
    arc(px,0,39,0,T,mid)
  })
}else if(n===4){
  box(-half,-92,half*2,20,0,pale)
  repeat(28,(px,i)=>{
    const curl=exp(-(((px-steer)/152)**2))
    const drop=84+f*(45+78*rnd(72+i))
    const lean=24*S(phase+i*.35)+30*curl
    path([[px,-71],[px+26,-71],[px+26+lean,drop-71-72*curl],[px+lean,drop-70-54*curl]],i%3?accent:mid,1,true)
  })
}else if(n===5){
  const loudness=px=>8+(30+87*f)*(exp(-(((px-steer)/135)**2))+.39*exp(-(((px+steer*.72)/116)**2)))
  const wave=px=>loudness(px)*(.84+.14*C(px*.076-phase*4))
  path([...series(3,wave),...series(3,px=>-wave(px)).reverse()],gradient(0,-116,0,116,[pale,k,soft,k,pale]),1,true)
  path(series(3,px=>S(px*.079+t*4)*wave(px)*.75),pale,2)
}else if(n===6){
  const gap=34+61*f
  for(let i=-1;i<=1;i++){
    const route=px=>i*gap*Math.tanh((px-steer*.46)/120)+14*S(px*.006-phase)
    path(series(6,route),[mid,pale,k][i+1],9)
    const stop=steer*.46+i*191
    disc(stop,route(stop),15,dark)
    disc(stop,route(stop),9,k)
  }
}else if(n===7){
  repeat(34,(px,i)=>{
    const tilt=.1+(.16+.24*f)*S(px*.008-phase)+.11*C(i+phase)
    const stem=118+76*rnd(i+79)
    local(px,109,tilt,()=>{
      path([[0,0],[0,-stem]],mid,3)
      for(let j=0;j<8;j++){
        const side=j%2?1:-1
        const base=-stem+j*6
        path([[0,base],[side*10,base-20],[side*11,base-9],[0,base+5]],j%2?k:pale,1,true)
      }
    })
  })
  below([[-half,99],[half,99]],k)
}else if(n===8){
  const pitch=T*82/16
  const pos=phase*62
  const teeth=13+f*9
  const gear=[]
  for(let i=0;i<64;i++){
    const a=i*T/64-pos/82
    const r=82+(i%4<2?1:-1)*teeth*.47
    gear.push([r*C(a),r*S(a)-45])
  }
  path(gear,accent,1,true)
  disc(0,-45,57,dark)
  local(0,-45,-pos/82,()=>{
    for(let i=0;i<6;i++){
      c.rotate(T/6)
      box(-4,-62,8,62,2,k)
    }
    disc(0,0,19,k);disc(0,0,8,dark)
  })
  const rack=[]
  repeat(pitch,(px)=>{
    const x0=px+pos%pitch
    for(let j=0;j<4;j++)rack.push([x0+j*pitch/4,38+(j%4<2?1:-1)*teeth*.47])
  })
  below(rack,k)
}else if(n===9){
  path([[-half,0],[half,0]],soft,2)
  repeat(58,px=>{
    const intensity=exp(-(((px-steer)/(56+114*f))**2))
    const rad=4+12*intensity
    disc(px,0,rad*3,k+'19')
    disc(px,0,rad*1.9,soft)
    disc(px,0,rad,k)
    disc(px,0,rad*.42,pale)
  })
}else if(n===10){
  for(let i=-10;i<=10;i++){
    const contour=series(7,px=>{
      const dx=(px-steer*.73+46*C(i*.28-phase))/(124+6*i)
      return i*(4+7*f)-(79-i*4)*exp(-dx*dx)+22*C(px*.012+i*.16+t*.6)
    })
    path(contour,i===0?pale:i%5?mid:k,i%5?1:3)
  }
}else if(n===11){
  const line=px=>64+S(px*.007+phase)*28
  path(series(9,line),mid,2)
  repeat(110,(px,i)=>{
    const distance=47+f*90+27*C(i+t)
    const tilt=.25*S(t+i)+steer*.0007
    local(px,line(px),tilt,()=>{
      path([[0,0],[-15,-distance*.52],[0,-distance]],soft,2)
      path([[0,-distance-32],[28,-distance],[0,-distance+41],[-28,-distance]],k,1,true)
      path([[0,-distance-32],[28,-distance],[0,-distance]],pale,1,true)
      path([[0,-distance+41],[-28,-distance],[0,-distance]],dark+'88',1,true)
    })
  })
}else if(n===12){
  const length=i=>55+f*(29+70*rnd(i+165))+22*S(phase+i)
  repeat(94,(px,i)=>{
    const apex=px+47+25*C(phase+i*.42)
    const left=[px,-length(i)*.58],right=[px+94,-length(i+1)*.58]
    const base=[apex,length(i)]
    path([left,right,base],gradient(px,-105,px+94,116,[pale,k,mid]),1,true)
    path([left,[px+47,0],base],dark+'55',1,true)
    path([right,[px+47,0],base],'#ffffff36',1,true)
  })
}else if(n===13){
  const lead=active?mx:460*S(.57*t)
  const direction=active?1:Math.sign(C(.57*t))
  local(lead,0,direction<0?PI:0,()=>{
    for(let i=-5;i<=5;i++){
      const trace=[]
      for(let j=16;j<950;j+=8)trace.push([-j,i*(.08+.19*f)*Math.sqrt(j*13)*.6+5*S(.04*j-phase*4)])
      path(trace,i%2?soft:k,2)
    }
    path([[-24,-13],[26,0],[-24,13]],pale,1,true)
    disc(-7,0,4,dark)
  })
}else if(n===14){
  const width=25+54*f
  for(let j=-half;j<half;j+=4){
    const a=j*.012+phase
    const r=width*abs(C(a))
    const centre=37*S(a)
    box(j,centre-r,4.6,r*2,0,C(a)>0?k:mid)
    box(j,centre-r,4.6,2.5,0,pale)
  }
}else if(n===15){
  const level=xLine=>45+17*C(xLine*.017+phase)
  below(series(4,level),k)
  repeat(53,(px,i)=>{
    const float=fract(t*.28+rnd(i+91))
    const xPoint=px+15*S(phase+i)
    const radius=(5+15*rnd(93-i))*(1-.54*float)
    const yPoint=level(px)-(51+133*f)*float
    disc(px,level(px)-3,17,k)
    arc(xPoint,yPoint,radius,0,T,mid,2)
    arc(xPoint,yPoint,radius*.72,3.5,4.6,pale,2)
  })
}else if(n===16){
  const pitch=31-f*15
  for(let j=-3;j<=3;j++)path([[-half,j*20],[half,j*20]],j%2?k:mid,14)
  repeat(pitch,(px,i)=>{
    const dx=px+4*S(t+steer*.01+i*.14)
    for(let j=-3;j<=3;j++)if((i+j)%2)box(dx,j*20-15,pitch*.76,30,4,gradient(0,j*20-15,0,j*20+15,[dark,pale,k,dark]))
  })
}else if(n===17){
  for(let i=0;i<94;i++){
    const life=fract(t*.37+rnd(2*i))
    const xPoint=steer-879*life
    const yPoint=(rnd(i+232)-.5)*life*(63+169*f)+14*S(phase+life*8)
    const r=1+(1-life)*3
    path([[xPoint,yPoint],[xPoint+42*(1-life),yPoint]],i%7?mid:pale,r)
  }
  const flame=c.createRadialGradient(steer,14*S(phase),1,steer,14*S(phase),45)
  flame.addColorStop(0,pale);flame.addColorStop(.27,k);flame.addColorStop(1,k+'00')
  disc(steer,14*S(phase),45,flame)
}else if(n===18){
  const top=-91-46*f
  repeat(153,px=>{
    const glow=exp(-(((px-steer)/210)**2))
    const colour=gradient(px-72,0,px+72,0,[k,glow>.55?pale:k,mid])
    c.beginPath();c.moveTo(px-75,123);c.lineTo(px-75,top)
    c.lineTo(px+78,top);c.lineTo(px+78,123)
    c.lineTo(px+62,123);c.arc(px,top+94,62,0,PI,true)
    c.lineTo(px-62,123);c.closePath()
    c.fillStyle=colour;c.fill()
    box(px-75,114,30,14,2,pale)
  })
}else{
  const survey=px=>-28-(44+56*f)*(.5+.26*S(px*.016+t*.79)+.18*C(px*.029)+.09*S(px*.08))
  path(series(4,survey),k,2.5)
  path([[-half,10],[half,10]],pale,2)
  repeat(16,(px,i)=>path([[px,10],[px,i%5?23:42]],i%5?mid:pale,2))
  box(steer-2,survey(steer),4,78-survey(steer),0,k)
  disc(steer,survey(steer),7,pale)
  path([[steer-12,82],[steer,67],[steer+12,82]],k,1,true)
}
    })(id-560)
  }
  /* end collection */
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
  /* collection 620 */
  if (id>=620 && id<640) {
    (function renderSection(n){
// Compact cards keep labels and values together in a smaller footprint than full-page sections.
const opts=Array.from({length:3},(_,i)=>words[i]||String(i+1))
const heading=words[3]||text
const pick=chosen>=0?chosen%3:hasFocus?focusIndex%3:floor(fract(t/11.4)*3)
const detailOf=i=>words[i+4]||opts[i]
const detail=detailOf(pick)
const bright=[1,2,5,8,9,12,13,14,16,18].includes(n)
const card=bright?'#f8f5ec':'#181d25',fg=bright?'#1b2426':'#f4f5f9',line=fg+'38'
const pulse=t*.81+mx*.002,dip=S(pulse),amount=.5+f
const marks=(count,fn)=>{for(let i=0;i<count;i++)fn(i)}
const stroke=(X,Y,A,B,col=line,width=1.2)=>path([[X,Y],[A,B]],col,width)
const oval=(X,Y,A,B,angle,col)=>{
 c.beginPath();c.ellipse(X,Y,A,B,angle,0,T);c.fillStyle=col;c.fill()
}
const arc=(X,Y,r,a,b,col,width)=>{
 c.beginPath();c.arc(X,Y,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
const label=(str,X,Y,size,width,weight=540,col=fg)=>{
 c.font=font(size,weight);c.fillStyle=col;c.textAlign='left';c.textBaseline='middle';c.fillText(str,X,Y,width)
}
const controls=(X=-196,Y=156,A=182)=>{
 marks(3,i=>{
  const xx=X+A*i,on=i===pick
  box(xx-A/2+5,Y-25,A-10,50,13,on?fg:card,on?fg:line)
  type(opts[i],xx,Y,20,on?card:fg,A-40,on?680:500)
  hotspot(i,xx,Y,A-12,50)
 })
}
const split=()=>{
 label(heading,-315,-149,39,355,670)
 marks(3,i=>{
  const Y=-54+i*74,on=i===pick
  box(-320,Y-29,269,58,13,on?fg:card,line)
  label(opts[i],-296,Y,23,190,570,on?card:fg)
  if(on)disc(-80,Y,7,k)
  hotspot(i,-185,Y,263,56)
 })
 label(detail,-314,168,22,600,520)
}
const rows=()=>{
 label(heading,-315,-152,39,507,650)
 label(detail,-313,90,24,617,480)
 controls(-208,162,208)
}
const panel=(drawCard)=>{
 c.save();box(-327,-111,654,163,17,fg+'0b');c.clip();drawCard();c.restore()
}
box(-w/2,-h/2,w,h,0,gradient(-370,-300,410,320,['#11161e','#262831','#0a1119']))
disc(mx*.06-145,15+my*.035,258+12*dip,soft)
box(-362,-214,736,457,34,'#00000038')
box(-368,-225,736,450,32,card,line)
c.lineCap='round';c.lineJoin='round'
switch(n){
 case 0:{
  const glyph=words[6]||'Aa',weight=[300,510,900][pick]
  label(heading,-310,-155,38,316,650)
  label(detailOf(0),-310,-58,67,249,weight)
  label(detailOf(1),-310,11,23,260,450)
  disc(158,-46,129,soft)
  c.save();c.clip()
  type(glyph,151+dip*17,-55+my*.03,183+123*f,k,490,weight)
  c.restore()
  controls(-208,158,208)
  break
 }
 case 1:{
  rows()
  const count=2+2*pick,r=32+12*f
  panel(()=>marks(count,i=>{
   const X=(i-(count-1)/2)*101,Y=-24+6*S(pulse+i*.72)
   disc(X+2,Y+4,r+4,'#30241922');disc(X,Y,r+3,'#fffcf6');disc(X,Y,r,k)
   disc(X,Y,r*.77,'#b97642')
   marks(13,j=>oval(X+19*S(j*7),Y+19*C(j*3),5,2,j+pulse,'#f5d5a0'))
  }))
  break
 }
 case 2:{
  split()
  const X=157
  box(X-54,24,108,87,16,'#bb7554')
  if(pick===2)marks(42,i=>disc(X-43+86*rnd(i),40+60*rnd(i+4),2+i%3,'#583521'))
  if(pick===0)disc(X+97,-125,28+4*dip,'#f2ba4f')
  if(pick===1)marks(24,i=>{
   const xx=61+216*rnd(i),yy=-176+162*fract(t*.41+rnd(i*3))
   stroke(xx,yy,xx-4,yy+9,'#5c94ca',3)
  })
  marks(7,i=>{
   const a=(i-3)*(.24+.13*f)+.05*dip
   const X1=X+S(a)*94,Y1=25-C(a)*130
   stroke(X,30,X1,Y1,'#225d3e',3)
   oval(X1,Y1,22,48,a,i%2?k:'#276b4d')
   stroke(X1,Y1,X1+27*S(a),Y1-27*C(a),'#fff7ce88',1.5)
  })
  break
 }
 case 3:{
  rows()
  panel(()=>{
   box(-312+208*pick,-113,208,167,0,soft)
   marks(104,i=>{
    const X=-308+6*i,a=7+(25+39*f)*abs(S(i*.29)*C(i*.67))
    box(X-1.6,-26-a,3.2,a*2,2,floor(i/35)===pick?k:line)
   })
   const xx=-310+208*pick+206*fract(pulse*.31)
   stroke(xx,-96,xx,39,pale,2);disc(xx,-94,4,k)
  })
  break
 }
 case 4:{
  rows()
  const points=[[-297,29],[-150,-49-47*f],[99,-34],[303,29]]
  panel(()=>{
   marks(13,i=>stroke(i*49-294,30,i*49-294,-98,fg+'1a'))
   path(points,fg+'56',3)
   const [X,Y]=points[pick],[A,B]=points[pick+1],u=fract(pulse*.32)
   stroke(X,Y,A,B,k,5)
   disc(X+u*(A-X),Y+u*(B-Y),10,pale)
   for(const point of points)disc(...point,5,k)
  })
  break
 }
 case 5:{
  label(heading,-313,-155,36,499,630)
  stroke(-308,-102,-308,82,k,7)
  type('“',-246,-14,134,fg,74,800)
  label(detail,-174,-20,39,476,520)
  stroke(-173,40,-169+(157+125*f)*(.74+.24*dip),40,k,5)
  controls(-206,152,206)
  break
 }
 case 6:{
  rows()
  panel(()=>{
   const ridge=q=>[q*623-312,33-107*q-(9+15*f)*S(q*18)-6*S(q*47)]
   const route=Array.from({length:126},(_,i)=>ridge(i/125))
   path([[-312,52],...route,[312,52]],soft,1,true);path(route,k,2.5)
   const [X,Y]=ridge([.16,.64,.91][pick])
   stroke(X,51,X,Y,k,2);disc(X,Y,16+5*dip,mid);disc(X,Y,6,pale)
  })
  break
 }
 case 7:{
  rows()
  panel(()=>{
   stroke(-195,-93,195,-93,k,4)
   marks(3,i=>marks(13,j=>{
    const X=(j-6)*(29+6*i),Y=-56+39*i-(9+16*f)*((j-6)/6)**2
    box(X-10,Y,20,15,5,i===pick?k:line)
    if(i===pick)box(X-10,Y+13,20,4,2,pale+'88')
   }))
   disc(dip*175,-93,5,pale)
  })
  break
 }
 case 8:{
  split()
  const X=162
  oval(X,86,135,27,0,'#28313a29')
  c.save();box(X-128,52,256,69,34,'#305f66');c.restore()
  for(let i=0;i<3;i++){
   const Y=40-i*(49+23*f)-(i===pick?13+4*dip:0)
   oval(X,Y,128,29,0,i===pick?[fg,'#cf612f','#4d7b3c'][i]:'#e4dfd3')
   marks(43,j=>{
    const a=j*2.4,r=sqrt(j/43)
    oval(X+111*r*C(a),Y+21*r*S(a),[7,13,17][i],i+3,a,i===pick?[k,'#ffcc69',k][i]:'#fffdf5')
   })
  }
  break
 }
 case 9:{
  rows()
  panel(()=>{
   const u=15+27*f
   box(-328,-113,656,168,0,k)
   for(let row=-7;row<=7;row++){
    if(pick===0)stroke(-332,row*u+11*dip,334,row*u-45+11*dip,fg,u*.34)
    else for(let col=-24;col<=24;col++){
     const X=col*u+10*dip,Y=row*u
     if(pick===2)disc(X,Y,u*.23,fg)
     else if((row+col)%2===0)box(X,Y,u,u,0,fg)
    }
   }
  })
  break
 }
 case 10:{
  split()
  const X=146,Y=-28,r=102+29*f
  disc(X,Y,r,'#0b1015')
  const start=([9,4,18][pick]-6)*T/24
  arc(X,Y,r-24,start,start+T/8,k,23)
  marks(24,i=>{
   const a=i*T/24
   stroke(X+(r-9)*C(a),Y+(r-9)*S(a),X+r*C(a),Y+r*S(a),pale,i%6?1:4)
  })
  const a=start+(1+dip)*PI/8
  stroke(X,Y,X+(r-25)*C(a),Y+(r-25)*S(a),pale,3);disc(X,Y,7,k)
  break
 }
 case 11:{
  label(heading,-314,-157,44,577,680)
  marks(3,i=>{
   const Y=-62+91*i,on=i===pick
   box(-319,Y-36,638,72,16,on?soft:fg+'09')
   if(on)box(-313,Y-27,5,54,2,k)
   label(opts[i],-285,Y,22,121,680,on?k:fg)
   label(detailOf(i),-122,Y,24,392,490)
   if(on)stroke(-121,Y+21,-120+(95+154*f)*(.8+.18*dip),Y+21,k,2)
   hotspot(i,0,Y,628,70)
  })
  break
 }
 case 12:{
  split()
  const X=160,A=88+pick*(19+13*f),B=113+pick*53
  const Y=87-B+6*dip
  box(X-25,Y-28,50,50,9,null,fg)
  box(X-A/2,Y,A,B,15,k,fg)
  marks(4,i=>stroke(X-A*.3+A*i*.2,Y+17,X-A*.3+A*i*.2,Y+B-17,fg+'60',3))
  for(const d of [-1,1])disc(X+d*A*.31,Y+B+7,8,fg)
  stroke(X-A*.7,117,X+A*.7,117,fg)
  break
 }
 case 13:{
  split()
  box(18,-105,268,22,8,k,fg)
  for(const d of [-1,1])stroke(153+d*86,-82,153+d*97,91,fg,14)
  stroke(65,0,243,0,fg,7)
  const X=[67,263,250][pick]+6*dip,Y=[-87,-103,81][pick],r=36+18*f
  disc(X,Y,r,card);c.save();c.clip()
  box(X-r,Y-9,r*2,21,3,k,fg)
  if(pick===0)box(X-12,Y-3,24,r,2,'#9d5d38',fg)
  if(pick===2)box(X-r,Y+13,r*2,9,3,fg)
  c.restore();arc(X,Y,r,0,T,fg,4)
  break
 }
 case 14:{
  rows()
  panel(()=>{
   const width=76+64*f
   marks(3,i=>{
    const X=(i-1)*(width+16)-width/2
    const Y=i===pick?-93+5*dip:-62
    box(X,Y,width,182,8,i===pick?k:'#30313c')
    stroke(X+11,Y+6,X+11,62,pale+'54',2)
    type(opts[i],X+width/2+4,Y+39,22,i===pick?dark:pale,width-28,650)
    stroke(X+20,Y+69,X+width-14,Y+69,pale,2)
   })
  })
  break
 }
 case 15:{
  rows()
  panel(()=>marks(3,i=>{
   const Y=-30+(i-1)*(30+22*f),col=i===pick?k:line
   stroke(-282,Y,282,Y,col,2)
   for(const X of [-282,282])disc(X,Y,6,col)
   const X=-272+544*fract(pulse*[.1,.22,.39][i])
   box(X-13,Y-7,26,14,7,col)
   if(i===pick)disc(X,Y,4,dark)
  }))
  break
 }
 case 16:{
  rows()
  panel(()=>{
   box(-332,-116,666,172,0,gradient(-317,-102,321,32,[k,pale]))
   const shift=(1-pick)*(50+71*f)+10*dip
   marks(4,i=>{
    const X=-242+i*110
    path([[X,-103],[X+79,-103],[X+79+shift,55],[X+shift,55]],'#fffcefdb',1,true)
   })
   box(-317,-109,14,164,0,'#48261d60')
  })
  break
 }
 case 17:{
  split()
  const X=163,Y=-30,r=126
  for(let i=2;i>=0;i--){
   const radius=[46,99,126][i]
   disc(X,Y,radius,i===pick?k:['#f8c885','#b95738','#2e577c'][i])
   arc(X,Y,radius,0,T,line,2)
  }
  const a=.64*pulse,radius=[19,69,111][pick]+8*f
  disc(X+radius*C(a),Y+radius*S(a),6,pale)
  break
 }
 case 18:{
  split()
  box(30,33,267,78,0,k)
  oval(124,43,74,18,0,'#32291428')
  oval(124,-7,48,73,0,'#a15b37')
  box(102,-117,44,86,12,'#a15b37')
  disc(209,23,39,'#343941')
  const [X,Y]=[[205,19],[118,-63],[59,76]][pick]
  const A=X+(pick===0?-1:1)*(56+51*f)
  path([[X,Y],[A,Y-37],[A,Y-72]],fg,2)
  disc(X,Y,11+3*dip,soft);disc(X,Y,5,pale);disc(A,Y-72,6,fg)
  break
 }
 case 19:{
  split()
  const X=158,Y=-24,r=112
  marks(3,i=>{
   const start=i*T/3-PI/2,end=start+T/3-.17
   arc(X,Y,r,start,end,i===pick?k:line,12+18*f)
   if(i===pick){
    const a=start+fract(pulse*[.18,.47,.24][pick])*(end-start)
    disc(X+r*C(a),Y+r*S(a),8,pale)
   }
  })
  type(opts[pick],X,Y,28,pale,158,580)
  break
 }
}
    })(id-620)
  }
  /* end collection */
  /* collection 640 */
  if (id>=640 && id<660) {
    (function renderSection(n){
const paper='#f2e7cc', coal='#181824', red='#c1352b', blue='#244780', gold='#d6a457'
const L=max(640,w/2),B=max(400,h/2)
const X=mx*.11+19*S(t*.58), Y=my*.13+12*C(.67*t)
const angle=t*.22+mx*.001
const paint=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(a,b,d,e)}
const poly=(pts,col)=>path(pts,col,1,true)
function turn(a,b,q,draw){
 c.save()
 c.translate(a,b)
 c.rotate(q)
 draw()
 c.restore()
}
function arc(a,b,r,start,end,col,size){
 c.beginPath()
 c.arc(a,b,r,start,end)
 c.strokeStyle=col
 c.lineWidth=size
 c.stroke()
}
function ring(r,col,size){arc(0,0,r,0,T,col,size)}
function leaf(r,width,fill,edge){
 c.beginPath()
 c.moveTo(0,0)
 c.bezierCurveTo(width,-r*.25,width,-r*.85,0,-r)
 c.bezierCurveTo(-width,-r*.85,-width,-r*.25,0,0)
 c.fillStyle=fill
 c.fill()
 if(edge){c.strokeStyle=edge;c.lineWidth=2.6;c.stroke()}
}
function texture(count,col){
 for(let i=0;i<count;i++)paint(rnd(21+i)*1200-600,rnd(i+191)*680-340,1+rnd(i)*2,1.6,col)
}
paint(-L,-B,L*2,B*2,paper)
switch(n){
 case 0:{
  disc(-260+X*.3,-16,177,coal)
  turn(-236,-1,-.18+Y*.002,()=>{
   const spread=156+105*f
   poly([[13,-39],[L,-spread],[L,spread],[13,39]],k)
   poly([[-85,-62],[56,-92],[56,92],[-85,62]],paper)
   paint(-87,-64,24,128,k)
   paint(60,-105,17,210,coal)
   type(text,392+X,0,121,coal,524,930)
   paint(152,-127,345+X,11,coal)
   paint(240,112,300-X,16,paper)
  })
  poly([[-L,-B],[0,-B],[-L,-86]],k)
  texture(1200,'#00000019')
  break
 }
 case 1:{
  paint(-L,-B,L*2,B*2,blue)
  for(let i=-41;i<42;i++){
   const pts=[]
   for(let j=-108;j<=108;j++){
    const a=6*j,phase=a*.029+t*.33+mx*.002
    const d=abs(S(phase))**.45
    pts.push([a,14*i+(d-.5)*(72+135*f)+42*S(i*.44+a*.006+t*.38)+Y])
   }
   path(pts,[k,paper,coal,'#b75c47','#327577'][Math.abs(i)%5],20)
  }
  break
 }
 case 2:{
  disc(193+X,-121,79,red)
  poly([[-133,79],[145,-130],[441,85]],blue)
  poly([[65,-69],[145,-130],[223,-72],[176,-83],[154,-58],[139,-89],[90,-56]],paper)
  for(let i=0;i<10;i++){
   const b=81+i*30
   const a=-187+21*i+X
   const d=166+134*f
   c.beginPath()
   c.moveTo(-L,b)
   c.bezierCurveTo(a-77,b,a-115,b-d,a+112,b-d*.67)
   c.bezierCurveTo(a-46,b-d*.6,a+32,b+60,L,b+23)
   c.lineTo(L,B)
   c.lineTo(-L,B)
   c.fillStyle=[blue,'#163459',k][i%3]
   c.fill()
   c.strokeStyle=paper
   c.lineWidth=4
   c.stroke()
   for(let j=0;j<13;j++){
    const q=fract(t*.45+rnd(j))
    disc(a+79+q*116,b-d*.67+q*q*73-48*S(q*PI)+22*rnd(j+11),1+4*rnd(i+j),paper)
   }
  }
  texture(900,'#17122129')
  break
 }
 case 3:{
  const reach=142+77*f
  function mobile(depth,span){
   path([[0,0],[0,84]],coal,2)
   turn(0,84,.14*S(depth*1.8+t*.95)+mx*.00016,()=>{
    path([[-span,0],[span,0]],coal,3)
    for(const side of [-1,1])turn(side*span,0,0,()=>{
     if(depth>0 && (side>0||depth===2))mobile(depth-1,span*.46)
     else{
      path([[0,0],[0,110]],coal,2)
      turn(0,112,angle+side,()=>{
       c.scale(1,.62)
       disc(0,0,51+15*depth,depth?k:side>0?coal:blue)
      })
     }
    })
   })
  }
  turn(X*.44,-B,0,()=>{
   path([[0,0],[0,B-237]],coal,2)
   c.translate(0,B-237)
   mobile(2,reach)
  })
  break
 }
 case 4:{
  const d=17+62*f
  turn(X*.32,Y,-.09,()=>{
   c.globalCompositeOperation='multiply'
   type(text,-d*C(.86*t+mx*.002),-d*.4,271,'#20b8d6',788,900)
   type(text,d*C(.86*t+mx*.002),d*.4,271,k,788,900)
   type(text,0,0,271,coal,788,900)
   for(const s of [-1,1])for(const q of [-1,1])turn(s*421,q*191,0,()=>{
    ring(13,coal,1.5)
    paint(-22,-1,44,2,coal)
    paint(-1,-22,2,44,coal)
   })
  })
  texture(1300,'#ffffff42')
  break
 }
 case 5:{
  paint(-L,-B,L*2,B*2,coal)
  for(let i=-30;i<=30;i++){
   const offset=floor(4*S(i*.34+mx*.003+t*.48))*12+Y
   for(let j=-12;j<=12;j++){
    const pitch=42+30*f
    const a=i*22,b=j*pitch+offset
    paint(a,b,21,pitch-1,[paper,k,'#c34330',blue,coal][(j+15)%5])
    for(let u=0;u<4;u++)paint(a+u*5,b,2,pitch-1,'#ffffff27')
   }
  }
  break
 }
 case 6:{
  paint(-L,-B,L*2,B*2,k)
  for(let j=-3;j<=3;j++)turn(j*217+X,Y,-.36,()=>{
   const d=69+58*f
   paint(-d,-B*1.5,d*2,B*3,coal)
   paint(-d+11,-B*1.5,6,B*3,paper)
  })
  paint(-L,-90,L*2,180,paper)
  type(text,-X,0,207,coal,827,950)
  paint(-371,-53+Y,742,5,k)
  break
 }
 case 7:{
  for(let i=-5;i<6;i++)turn(i*127+X,Y,(i%2-.45)*.038,()=>{
   for(let j=-25;j<=25;j++)paint(-55,j*16,74+39*rnd(i*17+j),4.4,coal+'73')
  })
  for(let i=0;i<2;i++)turn(X*(i?1:-1),i?88:-87,(i?1:-1)*(.05+.11*f+.05*C(t)),()=>{
   const top=Array.from({length:42},(_,j)=>[j*18-368,-76+8*rnd(j)])
   poly([...top,[370,76],[-368,76]],i?k:coal)
   type(words[i]||text,0,0,144,i?coal:paper,646,920)
   paint(-318,-94,87,29,'#e7c97eb9')
  })
  texture(500,'#ffffff43')
  break
 }
 case 8:{
  paint(-L,-B,L*2,B*2,'#142829')
  turn(X*.45,Y*.36,angle*.34,()=>{
   for(let j=0;j<20;j++)turn(0,0,j*T/20,()=>{
    leaf(257,33+24*f,gradient(-23,0,27,-180,[coal,k,'#10544d']),gold)
    c.translate(0,-213)
    disc(0,0,8,gold)
   })
   ring(165,gold,4)
   disc(0,0,139,coal)
   for(let j=0;j<10;j++)turn(0,0,j*T/10-angle,()=>leaf(137,32,gradient(0,0,0,-135,[gold,red,coal]),gold))
   disc(0,0,28,gold)
   disc(0,0,18,k)
  })
  break
 }
 case 9:{
  paint(-412,-247,2,494,coal)
  paint(-378,-211,212,3,coal)
  type(text,-251,-154,32,coal,247,480)
  for(let i=0;i<14;i++)paint(-412,-208+i*32,17+(i%3===0?14:0),1,coal)
  turn(91,267,.12+X*.0013,()=>{
   path([[0,0],[12,-266],[0,-476]],'#475731',5)
   for(let i=0;i<10;i++)turn(5,-50-i*41,(i%2?1:-1)*(.97+.18*S(i+t*.64)),()=>{
    const r=(204-i*11)*(.69+f*.6)
    leaf(r,45+i,'#466438',coal)
    leaf(r,34,k)
    path([[0,-r],[0,0]],paper,1.4)
    for(let j=1;j<=6;j++)path([[-19,-r*j/8-15],[0,-r*j/8],[19,-r*j/8-15]],coal+'77',1)
   })
  })
  texture(550,coal+'28')
  break
 }
 case 10:{
  paint(-L,-B,L*2,B*2,'#90372f')
  const cols=[k,'#e89848','#42212d']
  for(let i=0;i<3;i++){
   const b=-273+i*191
   const d=102+68*f
   for(let j=0;j<37;j++)paint(-468+X+24*rnd(j),b+Y+22*rnd(i+j),888+43*rnd(j+15),d+18*rnd(i+4*j),cols[i]+'26')
  }
  texture(2100,'#ffefd524')
  break
 }
 case 11:{
  paint(-L,-B,L*2,B*2,'#b5c2b3')
  poly([[-L,33],[L,-33],[L,B],[-L,B]],paper)
  const D=94+55*f
  poly([[-156,185],[X+391,246],[101,74]],'#61514d47')
  turn(-104,12,-.1,()=>{
   disc(0,43,D,blue)
   arc(D*.77,3,68,PI*1.45,PI*2.54,blue,25)
   poly([[-D,-186],[53,-186],[37,16],[-55,16],[-46,-110]],blue)
   paint(-48,-166,19,67,k)
   arc(0,42,D*.71,2.2,3.72,paper,13)
  })
  for(let i=0;i<6;i++){
   const a=81+i*46,b=52+36*C(i*2)+Y*.21
   disc(a,b,47,i%2?k:red)
   disc(a-14+X*.1,b-16,10,paper+'9e')
  }
  arc(211,78,152,0,PI,coal,10)
  paint(49,71,327,18,coal)
  texture(1300,paper+'28')
  break
 }
 case 12:{
  disc(X,-59,166,k)
  c.globalCompositeOperation='multiply'
  for(let i=0;i<3;i++){
   const pts=[]
   for(let j=-32;j<=32;j++)pts.push([j*21,66+i*73+Y+(71+85*f)*C(j*.13+.44*t+i*1.7+mx*.001)])
   poly([...pts,[L,B],[-L,B]],['#d77b64','#358e99','#615e94'][i])
  }
  c.globalCompositeOperation='source-over'
  texture(2400,coal+'37')
  break
 }
 case 13:{
  turn(X,Y,angle,()=>{
   const r=207+35*f
   const points=Array.from({length:112},(_,i)=>[(r+i%2*12)*C(i*T/112),(r+i%2*12)*S(i*T/112)])
   poly(points,k)
   ring(r-15,coal,6)
   ring(r-24,coal,2)
   for(let i=0;i<24;i++)turn(0,0,i*T/24,()=>paint(-2,-r+37,4,17,coal))
   ring(r-65,coal,3)
   type(text,0,0,74,coal,271,900)
   for(const sign of [-1,1])paint(-97,sign*58,194,6,coal)
  })
  texture(1300,paper+'74')
  break
 }
 case 14:{
  const r=194
  path([[-436,194],[418,194]],coal,1)
  for(let j=-3;j<=3;j++)paint(j*125,-254,1,496,k+'56')
  turn(X,Y,-.48,()=>{
   ring(r,k,2)
   c.beginPath()
   c.arc(0,0,r,0,T)
   c.clip()
   for(let i=0;i<164+341*f;i++){
    const a=rnd(i+134)*415-208
    const b=280*rnd(i)-76-68*S(t*.65+mx*.002)+78*C(a*.011)
    path([[a,b],[a+24,251]],i%2?k:coal+'71',.6+2*rnd(i+79))
   }
  })
  break
 }
 case 15:{
  paint(-L,-B,L*2,B*2,coal)
  for(let j=-8;j<=9;j++)for(let i=-7;i<=7;i++){
   const a=i*108+(j%2)*54
   const b=j*53-(22+49*f)*(.5+.5*S(i*.8+j*.56-t*1.3+mx*.003))
   poly([[a,b-28],[a+53,b],[a,b+28],[a-53,b]],paper)
   poly([[a,b+28],[a-53,b],[a-53,b+92],[a,b+120]],k)
   poly([[a,b+28],[a+53,b],[a+53,b+92],[a,b+120]],blue)
  }
  break
 }
 case 16:{
  paint(-L,-B,L*2,B*2,coal)
  for(let j=0;j<24;j++)turn(0,0,j*T/24,()=>{
   const q=4+11*f
   const pigment=[k,red,blue,gold][j%4]
   poly([[-28,-211],[-85+q,-690],[82-q,-690],[26,-211]],gradient(-30,-192,X,-430,[coal,pigment,paper+'ca']))
  })
  disc(0,0,206,coal)
  for(let i=0;i<12;i++)turn(0,0,i*T/12+angle*.31,()=>leaf(198,56,i%2?k:gold,coal))
  disc(0,0,59,coal)
  disc(0,0,47,paper)
  break
 }
 case 17:{
  turn(173+X,Y,angle*3,()=>{
   disc(0,0,219,coal)
   for(let i=0;i<28;i++)ring(87+i*4.5,'#77778a',.5+f)
   disc(0,0,74,k)
   disc(0,0,8,paper)
   arc(0,0,153,.15,.51,paper+'20',119)
   arc(0,0,153,PI+.15,PI+.51,paper+'20',119)
  })
  paint(-408,-224,446,448,k)
  type(text,-184,-149,64,coal,345,860)
  type(words[1]||text,-184,159,48,coal,311,500)
  for(let i=0;i<12;i++)paint(-348+i*28,-99+Y,14,195,coal)
  break
 }
 case 18:{
  paint(-L,-B,L*2,B*2,coal)
  type(text,X,Y,233,k,867,920)
  for(let j=-3;j<=3;j++)paint(-L,j*42+Y+14*S(t+j),L*2,1+11*f,coal)
  for(let i=-3;i<=3;i++)paint(i*106+X+42*C(t*.75),-198,4+9*f,396,coal)
  for(let i=-4;i<=4;i++)paint(i*97-12,-216,24,9,k)
  break
 }
 case 19:{
  turn(X,Y,angle*.63,()=>{
   disc(0,0,268,coal+'32')
   disc(0,-5,265,'#fbf6e6')
   ring(249,k,7)
   ring(180,k,3)
   for(let i=0;i<42;i++)arc(0,0,216,i*T/42,i*T/42+.091,k,17+23*f)
   for(let j=0;j<16;j++)turn(0,0,j*T/16-angle,()=>{
    leaf(158,28,k)
    leaf(135,12,paper)
    disc(0,-167,5,k)
   })
   disc(0,0,34,gold)
   disc(0,0,13,k)
  })
  break
 }
}
    })(id-640)
  }
  /* end collection */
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

// Ship just the drawing sections a template or multi-layer scene can call.
function studioSource(ids){
 const blocks=new Set(ids.map(id=>Math.floor(id/20)*20))
 let source=Studio.toString().replace(/\/\* collection (\d+) \*\/[\s\S]*?\/\* end collection \*\//g,(body,id)=>blocks.has(+id)?body:'')
 if(ids.every(id=>id>=260&&(id<680||id>682)))source=source
  .replace(/\/\* legacy drawings \*\/[\s\S]*?\/\* end legacy drawings \*\//,'')
  .replace(/\/\/ Stats data lives in Studio[\s\S]*?(?=function draw\(\))/,'')
 return source.replace(/^[ \t]+$/gm,'')
}
