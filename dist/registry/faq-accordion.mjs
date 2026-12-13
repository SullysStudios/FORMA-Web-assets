// Call mount(canvas) in a sized container. Call the returned .destroy() on unmount.
export const preset={
  "density": 65,
  "radius": 55,
  "finish": 0,
  "grain": 50,
  "angle": 0,
  "sheen": 50,
  "rig": 0,
  "travel": 50,
  "id": 124,
  "tint": "#91bdff",
  "material": 0,
  "motion": 0,
  "detail": 58,
  "text": "How long does setup take? · About five minutes.|Can I cancel any time? · Yes, from your settings.|Do you offer refunds? · Within 30 days, no questions.|Is there a free plan? · Yes, for personal projects.",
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
};
export function mount(canvas,overrides={}){return mountTemplate(canvas,{...preset,...overrides})}
function usesMesh(id){return id===51||id<5||(id>=29&&id<=44)||(id>=130&&id<=135)}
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
 let logoKey='',aux=create(),tex=null,dust=null,dustKey=''
 let time=o.time||0,x=0,y=0,tx=0,ty=0,active=false,down=false,last=0,af,vis=true,dirty=true,memo='',particles=[],img=[],hits=[],focusIndex=0,hasFocus=false,flip=0,manual=false,scroll=o.scroll??.23,offset=0,dragX,dragOffset,clickX,light=0,chosen=-1,switchAt=0
 const frames=()=>o.text.split('|').map(x=>x.trim()).filter(Boolean).slice(0,7)
 function load(){texture=null;img=(o.images||[]).map(src=>{if(!src)return null;let im=new Image;im.onload=()=>{dirty=true;signal.invalidate?.()};im.src=src;return im})}
 function size(){let box=signal.clock?{width:canvas.clientWidth,height:canvas.clientHeight}:canvas.getBoundingClientRect(),ratio=min(devicePixelRatio,2,1800/max(1,box.width))*o.quality;canvas.width=max(1,Math.round(box.width*ratio));canvas.height=max(1,Math.round(box.height*ratio));dirty=true}
 function set(p){
  if(Number.isFinite(p.scroll))scroll=p.scroll
  Object.assign(o,p);if(p.restart||p.id!=null){historyPoints.length=0;light=0;time=p.time||0;x=y=tx=ty=flip=offset=0;manual=false;scroll=.23;focusIndex=0;active=false;chosen=-1;switchAt=0}
  if(!o.interactive){x=y=tx=ty=0;down=active=false}
  if(p.quality)size()
  if(p.images)load();if(p.detail!=null&&o.id===16)active=false
  canvas.style.touchAction=o.interactive&&o.motion!==3?'none':'pan-y'
  canvas.tabIndex=o.interactive?0:-1
  canvas.style.cursor=o.interactive?((o.id>=8&&o.id<=11)||o.id>=48?'pointer':'grab'):'default'
  canvas.setAttribute('aria-label',o.text.replaceAll('|',', ')||'Animated scene')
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
 function font(sz,wt=700){return wt+' '+sz+'px "'+o.font+'",sans-serif'}
 function type(text,X,Y,sz,ink='#fff',limit=900,wt=700){
  c.font=font(sz,wt);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.fillText(text,X,Y,limit)
 }
 function photo(i,X,Y,w,h){
  let p=img[i];if(!p?.naturalWidth)return false
  let k=max(w/p.width,h/p.height),sw=w/k,sh=h/k
  c.drawImage(p,(p.width-sw)/2,(p.height-sh)/2,sw,sh,X,Y,w,h);return true
 }
 function hotspot(i,X,Y,w,h){
  let m=c.getTransform(),u=m.a*X+m.c*Y+m.e,v=m.b*X+m.d*Y+m.f
  hits.push({i,u,v,w:w*hypot(m.a,m.b),h:h*hypot(m.c,m.d)})
  if(hasFocus&&focusIndex===i)box(X-w/2-4,Y-h/2-4,w+8,h+8,14,null,'white')
 }
 // The fragment shader is optional. The same scene runs on a 2D-only canvas.
 let gpu=null,texture=null,fluidA,fluidB,noise,lastWave=0
 function hardware(){
  if(!((o.id>=20&&o.id<=22)||(o.id>=61&&o.id<=63))||typeof WebGLRenderingContext==='undefined')return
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
  compile(gl.FRAGMENT_SHADER,`precision highp float;
  varying vec2 uv;uniform vec3 tint;uniform float t,f,id,m;uniform vec2 pointer;
  float fourth(float a){return a*a*a*a;}
  void main(){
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
 function draw(){
  const {id,tint:k,material:m}=o,words=frames(),text=words[0]||'Forma',W=canvas.width,H=canvas.height,unit=min(W/1000,H/610),w=W/unit,h=H/unit,f=o.detail/100
  const z=o.scale/100,p=clamp(scroll),t=(o.reverse?-1:1)*(o.motion===3?p*6:time),mx=x*500,my=y*300,amt=o.blend/100
  const dark='#101019',pale='#fcfaff',soft=k+'44',mid=k+'99',chrome=gradient(-70,-150,70,165,[pale,k,'#6a6078',k,pale,k]),ink=m===0?chrome:m===1?k:pale
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.translate(W/2,H/2);c.scale(unit,unit);hits=[]
  c.save()
  if(![5,6,7,11,12,20,21,22].includes(id)){
    if(m===1)c.globalAlpha=.88
    if(m===2)c.setLineDash([6,5])
  }
  if(o.motion===1)c.rotate(.16*S(t*.95))
  if(o.motion===2){let r=1+.095*S(2.6*t);c.scale(r,r)}
  if(amt){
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
  if(id>=52){
   const loop=.5+.5*S(t*1.4),u=o.motion===3?(o.reverse?1-p:p):loop,X=active?mx:230*S(t),Y=active?my:105*C(t*1.7)
   function glow(x,y,r,col){
    let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');disc(x,y,r,grad)
   }
   function arc(x,y,r,start,end,color,width){
    c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()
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
   }else if(id<=57){
    if(id===55)for(let i of [-2,2,-1,1,0]){c.save();c.translate(i*(80+49*f+25*u),i*i*13);c.rotate(i*(.09+.17*u)+X*.00018);sheet(abs(i)%2,233,322);c.restore()}
    if(id===56){c.rotate(X*.0004);sheet(0,570,362);box(X*.4-125,110+Y*f*.2-36,250,72,36,pale);type(text,X*.4,110+Y*f*.2,32,dark,215)}
    if(id===57)for(let d of Array.from({length:6},(_,i)=>i*T/6+t*(.24+f)).sort((a,b)=>C(a)-C(b))){
     c.save();c.translate(305*S(d),67*C(d));let s=.77+.26*C(d);c.scale(s,s);box(-105,-152,210,304,22,gradient(-100,-150,100,150,[k,C(d)>0?pale:dark,k]));type(text,0,0,40,dark,180);c.restore()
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
    let W=240,H=144
    if(buf.width!==W){buf.width=W;buf.height=H}
    const bitmap=g.createImageData(W,H),rgb=[1,3,5].map(i=>parseInt(k.slice(i,i+2),16))
    for(let j=0,index=0;j<H;j++)for(let i=0;i<W;i++,index+=4){
     let a=(i/W-.5)*9,b=(j/H-.5)*6,r=hypot(a-X*.003,b-Y*.003),q
     if(id===61)q=S(3*b+S(a+t)+2*S(a*.8-t*.7)+.24*S(14*b+t))
     if(id===62)q=C((7+f*8)*r-3*t+S(3*a+t)+C(b*4-t))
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
    const n=words.length
    if(id!==65){
    if(id===66)arc(0,0,165+f*50,0,T,k,2)
    words.forEach((word,i)=>{
     const a=i*T/n+t*.27,slot=(i-(n-1)/2),x=id===64?0:id===65?slot*(180+f*32):(180+110*f)*C(a),y=id===64?slot*(70+22*f):id===65?34*S(a):180*S(a)
     const hit=hypot(X-x,Y-y)<94||focusIndex===i&&hasFocus
     const W=id===64?465+35*S(t+i):174
     box(x-W/2,y-31,W,62,31,hit?k:'#22222f',k);type(word,x,y,26,hit?dark:pale,W-25);hotspot(i,x,y,W,62)
    })
    }
   }else if(id<=75){
    box(-w/2,-h/2,w,h,0,gradient(0,-h/2,0,h/2,[dark,k+'55',dark]))
    if(id===67){const y=50-160*u*f;glow(0,y,340,k);disc(0,y,102,pale);for(let j=0;j<3;j++)hills(85+j*62,j,['#483957','#28213d',dark][j])}
    if(id===68){for(let j=0;j<4;j++){let y=-50+j*81;c.globalAlpha=.26+.21*j;for(let i=-18;i<=18;i++){let x=36*i+28*S(t*.35+j),l=48+114*rnd(i*142+j);path([[x-29,y],[x,y-l],[x+29,y]],dark,1,true)}box(-w/2,y-1,w,h,0,dark);glow(X*.6,y,215+f*134,soft)}}
    if(id===69){
     // Neon street at night: signs stream past on both sides, mirrored on the wet road.
     const vy=-60,signs=words.length?words:['OPEN'],tones=[k,'#ff4fa3','#4ff0ff','#ffd34f']
     c.fillStyle=gradient(0,-h/2,0,vy+40,['#07060d',k+'38']);c.fillRect(-w/2,-h/2,w,h)
     c.fillStyle=gradient(0,vy,0,h/2,['#1a1622','#09080e']);c.fillRect(-w/2,vy,w,h/2-vy)
     path([[-w/2,h/2],[-14,vy],[14,vy],[w/2,h/2]],'#0c0b12',1,true)
     for(let j=0;j<12;j++){const q=fract(j/12+t*.18),p=q*q,y=vy+p*(h/2-vy+40);path([[0,y],[0,y+4+p*42]],'#ffffff'+(q>.12?'44':'14'),1+p*7)}
     const N=12,list=[]
     for(let i=0;i<N;i++)for(const side of [-1,1])list.push([fract(i/N+t*.05*(.6+f)+(side>0?.5/N:0)),side,i])
     list.sort((a,b)=>a[0]-b[0])
     for(const [q,side,i] of list){
      const p=q*q,s=30+p*640,top=vy-s*.95,bot=vy+s*.42,road=14+(bot-vy)/(h/2-vy)*(w/2-14),x=side*max(24+s*.6,road),col=tones[(i+(side>0?1:0))%4],on=rnd(i*7+side+9)>.22||S(t*11+i*3)>.1
      const cx=x+side*s*.25,cy=top+s*.34,sw=s*.44,sh=s*.15,word=signs[(i*3+(side>0?1:0))%signs.length]
      c.globalAlpha=clamp(q*3.5)
      box(side>0?x:x-s*.5,top,s*.5,bot-top,0,'#13111c');path([[x,top],[x,bot]],'#ffffff1a',max(1,s*.006))
      for(let r=0;r<4;r++)for(let cl=0;cl<3;cl++)if(rnd(i*31+r*7+cl+side)>.6)box((side>0?x+s*.06:x-s*.44)+cl*s*.13,top+s*(.6+r*.07),s*.07,s*.035,0,'#ffd99a'+(rnd(i+r+cl)>.5?'40':'22'))
      for(const mirror of [0,1]){
       c.save();if(mirror){c.globalAlpha*=.2;c.translate(0,2*bot);c.scale(1,-1)}
       if(on)glow(cx,cy,s*.42,col+'44')
       c.beginPath();c.roundRect(cx-sw/2,cy-sh/2,sw,sh,sh*.3);c.lineWidth=max(1,s*.012);c.strokeStyle=on?col:col+'44';c.stroke()
       type(word,cx,cy,s*.085,on?pale:col+'55',sw*.86,800);c.restore()
      }
     }
     c.globalAlpha=1
    }
    if(id===70||id===73||id===75)for(let j=0;j<5;j++){
     const q=t*.38+j*1.7
     if(id===70)glow(w*.37*S(q),h*.37*C(q*1.45),w*(.3+f*.27),j%2?k:'#9a70ff')
     if(id===73)glow(w*.4*S(q),h*.34*S(q*2),h*(.28+.43*f),j%2?'#3dfaec88':k+'af')
     if(id===75){c.save();c.rotate(q*.37);c.scale(1,.42);glow(340*S(q),130*C(q),123+f*216,k);c.restore()}
    }
    if(id===71)for(let j=0;j<15+f*20;j++)glow(.54*w*S(j*14+t*.16),.31*h*C(j*8+t*.12),260,j%3?k+'29':'#ffffff26')
    if(id===72)for(let j=0;j<12;j++)hills(-65+j*36,j*.67,gradient(0,-210+j*36,0,42+j*36,[k,dark]),.5+f)
    if(id===74)for(let j=0;j<60;j++){let pts=[];for(let i=-w/2;i<w/2+7;i+=6)pts.push([i,5*j-150+(66+f*89)*S(i*.005+j*.05+t*.55)+36*C(i*.01+t)]);path(pts,k,1.4)}
   }else if(id<=81&&id>=78){
    // Rebuilt micro-interactions: springs, squash and stretch, celebration. Timelines run on scene time.
    c.scale(1.3,1.3)
    const spr=(s,fq=11,dm=5.5)=>s<=0?0:1-exp(-dm*s)*C(fq*s),kick=(s,fq=16,dm=5)=>s<=0?0:exp(-dm*s)*S(fq*s),lerp=(a,b,q)=>a+(b-a)*q
    const mixc=(a,b,q)=>'#'+[1,3,5].map(n=>Math.round(parseInt(a.slice(n,n+2),16)*(1-q)+parseInt(b.slice(n,n+2),16)*q).toString(16).padStart(2,'0')).join('')
    const alpha=(hex,a)=>hex.slice(0,7)+Math.round(clamp(a)*255).toString(16).padStart(2,'0'),hi=mixc(k,'#ffffff',.38),lo=mixc(k,'#0d0b18',.5)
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
    const shell=(W,H,R,ink='#1b1a25')=>{c.save();c.shadowColor='#000000b0';c.shadowBlur=30;c.shadowOffsetY=14;box(-W/2,-H/2,W,H,R,ink);c.restore()}
    const rim=(W,H,R,ink='#ffffff1f')=>{c.lineWidth=2;c.strokeStyle=ink;c.beginPath();c.roundRect(-W/2+1,-H/2+1,W-2,H-2,R-1);c.stroke()}
    const knob=(r)=>{c.save();c.shadowColor='#000000b8';c.shadowBlur=22;c.shadowOffsetY=10;const g2=c.createRadialGradient(-r*.35,-r*.42,r*.08,0,0,r);g2.addColorStop(0,'#ffffff');g2.addColorStop(1,'#d6d1e6');disc(0,0,r,g2);c.restore()}
    if(id===78){
     let isOn,el
     if(manual){isOn=!!light;el=time-switchAt}else{const ph=fract(t/3.4)*3.4;isOn=ph>=1.7;el=isOn?ph-1.7:ph}
     const a=spr(el,10,5.2),ap=spr(el-.03,10,5.2),pos=isOn?lerp(-1,1,a):lerp(1,-1,a),vel=(a-ap)/.03*(isOn?2:-2)
     const TW=264,TH=128,R=64,KR=50,kx=pos*(TW/2-R),fill=isOn?a:1-a
     if(fill>.02)glow(0,0,260,alpha(k,.32*fill))
     shell(TW,TH,R)
     c.save();c.beginPath();c.roundRect(-TW/2,-TH/2,TW,TH,R);c.clip()
     if(fill>.001)disc(kx,0,fill*TW*1.12,gradient(-TW/2,-TH/2,TW/2,TH/2,[hi,k,lo]))
     for(let i=0;i<7;i++){const sx=-TW/2+30+i*32,sy=(rnd(i+3)-.5)*TH*.6;disc(sx,sy,1.4+rnd(i)*1.6,alpha(pale,fill*(.45+.4*S(t*3+i))))}
     c.fillStyle=gradient(0,-TH/2,0,TH/2,['#00000070','#00000000','#ffffff14']);c.fillRect(-TW/2,-TH/2,TW,TH)
     c.restore();rim(TW,TH,R)
     const st=clamp(abs(vel)*.055,0,.36)
     c.save();c.translate(kx,0);c.scale(1+st,1-st*.5);knob(KR)
     const dir=clamp(vel*.12,-1,1),gaze=(isOn?1:-1)*.55*(1-abs(dir))+dir,blink=(el>.45&&el<.55)?.14:1
     c.fillStyle=dark
     for(const e of [-14,14]){c.beginPath();c.ellipse(e+gaze*7,-7,5.5,9.5*blink,0,0,T);c.fill()}
     c.lineWidth=4;c.lineCap='round';c.strokeStyle=dark;c.beginPath()
     if(isOn&&a>.55){c.arc(gaze*6,7,11,.16*PI,.84*PI);c.stroke();disc(-27+gaze*5,9,6.5,alpha(k,.55));disc(27+gaze*5,9,6.5,alpha(k,.55))}
     else{c.moveTo(-7+gaze*6,15);c.lineTo(7+gaze*6,15);c.stroke()}
     c.restore()
     if(isOn){const s=el-.14;if(s>0&&s<.75){const q=clamp(1-s/.75);c.lineCap='round';for(let i=0;i<10;i++){const ang=i/10*T+.3,d=KR+14+s*90;path([[kx+C(ang)*d,S(ang)*d],[kx+C(ang)*(d+16*q),S(ang)*(d+16*q)]],alpha(i%2?pale:hi,q),3.5)}}}
     type(text,0,TH/2+58,30,pale,420)
     c.globalAlpha=clamp(el*4);type(isOn?'On':'Off',0,TH/2+98+(1-ease(clamp(el*4)))*16,22,isOn?hi:'#9b98ad',200,600);c.globalAlpha=1
     hotspot(0,0,0,TW,TH)
    }else if(id===79){
     const R0=64+f*24,RR=R0*1.5
     const moonAt=(j,a)=>{const rx=R0*(1.95+j*.42),ry=rx*(.3+.07*j),roll=-.38+j*.4,mx2=C(a)*rx,my2=S(a)*ry,cr=C(roll),sr=S(roll);return [mx2*cr-my2*sr,mx2*sr+my2*cr,S(a)]}
     const moons=[0,1,2].map(j=>{const sp=1.3-j*.28,a=t*sp+j*2.1,[mx2,my2,z]=moonAt(j,a);return {j,sp,a,x:mx2,y:my2,z,r:(8+j*3.5)*(.72+.38*(z+1)/2)}})
     const moon=m=>{
      for(let s=14;s>=1;s--){const [px,py,pz]=moonAt(m.j,m.a-s*.055);disc(px,py,m.r*(1-s/16)*.55,alpha(m.j===1?k:hi,.28*(1-s/14)*(pz<0?.5:1)))}
      const mg=c.createRadialGradient(m.x-m.r*.4,m.y-m.r*.45,1,m.x,m.y,m.r);mg.addColorStop(0,'#ffffff');mg.addColorStop(1,m.j===1?k:mixc(hi,'#7b6cff',.35));disc(m.x,m.y,m.r,mg)
     }
     glow(0,0,R0*3.4,alpha(k,.22))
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
     c.textAlign='left';c.font=font(26,600);c.fillStyle=pale;const lab=(text||'Loading'),lw=c.measureText(lab).width;c.fillText(lab+'.'.repeat(floor(t*2.2)%4),-lw/2,R0+122)
    }else if(id===80){
     const P=6.4
     let el=manual?(light?min(time-switchAt,5.6):(time-switchAt<.8?5.6+time-switchAt:0)):fract(t/P)*P
     const u=clamp(el/3.3),prog=el<3.3?clamp(.6*ease(clamp(u*1.6))+.4*ease(clamp((u-.52)/.48))):1
     const ce=el-3.3,done=ce>=0,fade=el>5.6?1-clamp((el-5.6)/.6):1,wob=done?kick(ce,15,4.2):0
     const TW=470,TH=100,R=50
     c.save();c.globalAlpha=fade;c.scale(1+.07*wob,1-.1*wob)
     glow(0,0,320,alpha(k,done?.08+.3*clamp(1-ce/2.4):.06+.08*prog))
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
    }else{
     const P=6
     let el=manual?(light?min(.5+time-switchAt,3.5):(time-switchAt<1.2?3.6+time-switchAt:0)):fract(t/P)*P
     let d
     if(el<.5)d=.045*max(0,S(clamp((el-.1)/.4)*PI))
     else if(el<1.7){const v=(el-.5)/1.2;d=clamp(ease(v)+.06*S(v*T)*(1-v))}
     else if(el<3.6)d=1
     else d=max(-.05,1-spr(el-3.6,9,4.6))
     const TW=470,TH=108,R=54,HR=44,travel=TW-2*R,hx=-TW/2+R+d*travel,ce=el-1.7,confirmed=el>=1.7&&el<3.6,bounce=confirmed?kick(ce,16,4.5):0
     c.save();c.scale(1+.06*bounce,1-.08*bounce)
     glow(0,0,330,alpha(k,confirmed?.08+.26*clamp(1-ce/2):.05+.1*d))
     shell(TW,TH,R)
     c.save();c.beginPath();c.roundRect(-TW/2,-TH/2,TW,TH,R);c.clip()
     const fw=confirmed?TW:hx+TW/2+HR
     box(-TW/2,-TH/2,fw,TH,R,gradient(-TW/2,0,TW/2,0,[lo,k,hi]))
     c.fillStyle=gradient(0,-TH/2,0,0,['#ffffff26','#ffffff00']);c.fillRect(-TW/2,-TH/2,TW,TH/2)
     if(!confirmed){
      c.globalAlpha=clamp(1-d*1.8);type(text,R*.55,2,28,'#ffffff5a',330,600)
      const sx=-TW/2+fract(t*.42)*(TW+300)-150;c.save();c.beginPath();c.rect(sx,-TH/2,110,TH);c.clip();type(text,R*.55,2,28,pale,330,600);c.restore();c.globalAlpha=1
     }else{const tp=spr(ce-.04,12,6);c.globalAlpha=clamp(ce*4);type('Confirmed',-HR*.5,2+(1-tp)*28,30,dark,320,800);c.globalAlpha=1}
     c.restore();rim(TW,TH,R,confirmed?'#ffffff60':'#ffffff1f')
     c.save();c.translate(hx,0);const sq=confirmed?kick(ce,18,5):0;c.scale(1-.14*sq,1+.14*sq);knob(HR)
     c.lineCap='round';c.lineJoin='round';c.strokeStyle=k;c.lineWidth=5
     if(confirmed){c.setLineDash([70,70]);c.lineDashOffset=70*(1-clamp(ce*3));c.beginPath();c.moveTo(-15,1);c.lineTo(-4,13);c.lineTo(17,-12);c.stroke();c.setLineDash([])}
     else for(let i=0;i<2;i++){const ox=-7+i*12+3*S(t*6);c.globalAlpha=.55+.45*i;c.beginPath();c.moveTo(ox-5,-10);c.lineTo(ox+5,0);c.lineTo(ox-5,10);c.stroke();c.globalAlpha=1}
     c.restore()
     c.restore()
     if(confirmed)confetti(hx,-TH/2,ce,24,7)
     hotspot(0,0,0,TW,TH)
    }
   }else if(id<=81){
    const q=down?.9:1+(.03+.04*f)*(active?1:loop)
    c.scale(q*1.45,q*1.45);const on=manual?!!light:fract(t*.22)>.6
    if(id===79){arc(0,0,54+f*45,0,T,soft,12);arc(0,0,54+f*45,3*t,3*t+1+4*u,k,12);type(text,0,148,28,pale,310)}
    else{
     if(id===76)glow(X*.21,Y*.3,145+loop*81,k+'99')
     const W=id===78?205:330
     box(-W/2,-53,W,106,53,on?k:'#292837',k)
     if(id===78){disc((on?1:-1)*49,0,40,pale);type(text,0,113,29,pale,375)}
     else if(id===81){type(on?'Unlocked':text,0,0,29,on?dark:pale,172);disc((on?1:-1)*(110+4*S(t*3)),0,40,pale)}
     else if(id===80){box(-160,-48,12+308*(on?1:fract(t/(2+4*f))),96,48,k);type(on?'Done':text,0,0,32,pale,278)}
     else if(id===77&&on)path([[-30,0],[-7,22],[32,-23]],dark,8)
     else type(on?'Done':text,0,0,33,on?dark:pale,280)
     hotspot(0,0,0,W,106)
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
     for(let i=14;i>=0;i--)box(-a/2+i*Math.tan(yaw),-b/2-i*Math.tan(tilt)/C(yaw),a,b,min(a,b)*.095,i?chrome:'#101014')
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
   }else if(id<=105){
    const q=.18+.82*u
    if(id===100)type(Math.round(q*(100+f*9900)).toLocaleString('en-GB'),0,0,167,ink,700)
    if(id===101)for(let j=0;j<7;j++){
     let a=-330+j*94,b=115-(86+39*j)*(.73+.27*S(t+j)),d=10+f*21
     box(a,b,60,115-b,0,k);path([[a,b],[a+d,b-d],[a+60+d,b-d],[a+60,b]],pale,1,true);path([[a+60,b],[a+60+d,b-d],[a+60+d,115-d],[a+60,115]],mid,1,true)
    }
    if(id===102){
     for(let j=0;j<1000;j++){let y=j/500-1,r=sqrt(1-y*y),a=j*2.4+t*.6;if(C(a)>0)disc(183*r*S(a),y*183,1.75,k)}
     for(let j=0;j<4;j++){let a=j*1.6+t*.45,b=a+2.23;const line=[];for(let i=0;i<=60;i++){let u=i/60,r=174+105*f*S(u*PI);line.push([r*S(a+(b-a)*u),r*C(a+(b-a)*u)])}path(line,pale,2);disc(...line[floor(fract(t*.43+j*.2)*60)],6,k)}
    }
    if(id===103){let pts=[];for(let i=0;i<=100;i++)pts.push([7*i-350,115-i*2.2+f*79*C(i*.19+t)]);for(let g=0;g<4;g++)path([[-350,140-g*70],[350,140-g*70]],'#ffffff12',1);c.globalAlpha=.9;path([[-350,170],...pts,[350,170]],gradient(0,-120,0,170,[k+'55',k+'00']),1,true);c.globalAlpha=1;path(pts,k,6);const pk=pts[floor(100*u)];glow(pk[0],pk[1],40,k+'66');disc(...pk,12,pale);type('+'+Math.round(12+u*36)+'%',pk[0],pk[1]-40,22,pale,120,800)}
    if(id===104){arc(0,0,150,0,T,soft,26);arc(0,0,150,-PI/2,-PI/2+q*T,k,26);type(Math.round(q*100)+'%',0,0,78,pale,235)}
    if(id===105){const n=floor(160*q);for(let i=0;i<160;i++){const lead=abs(i-n)<3;disc(i%20*32-304,floor(i/20)*32-132,lead?13:11,i<n?k:i<n+3?k+'88':'#ffffff14')}type(Math.round(q*100)+'%',0,-190,40,pale,200,800)}
    type(text,0,232,33,pale,650)
   }else if(id<=111){
    // Section dividers: two translucent back layers for depth, then a solid front with a soft
    // upward shadow and a lit edge. edge() returns roughly -1..1 for position a across the width.
    const A=34+f*80,vn=x=>{const i=floor(x),q=ease(fract(x));return rnd(i)*(1-q)+rnd(i+1)*q}
    function edge(a,L){
     const s=t*(1-.22*L),ph=L*1.7
     if(id===106)return .7*S(9*a+s+ph)+.3*S(17*a-s*1.3+ph)
     if(id===107)return vn(a*13+L*5+s*.06)*1.25+vn(a*44+L*9)*.42+vn(a*140+L*3)*.16-.92
     if(id===108){let y=.5*S(5*a+s*.8+ph)+.22*S(11*a-s+ph);for(let d=0;d<4;d++){const c0=fract(.13+d*.27+L*.11),drip=fract(s*.16+d*.31);y+=exp(-(((a-c0)*34)**2))*(.4+1.3*ease(drip))}return y}
     if(id===109)return (abs(fract(a*5+L*.5+s*.04)-.5)*4-1)*.95
     if(id===110){const q=floor(a*64)/64;let env=.18;for(let d=0;d<3;d++)env+=exp(-(((q-fract(s*.07+d/3+L*.1))*8)**2));return .3-env*(.35+.65*vn(q*24+s*3+L*7))*1.25}
     return .35-sqrt(max(0,1-(fract(8*a+s*.04+L*.5)*2-1)**2))
    }
    const shape=L=>{const pts=[];for(let j=0;j<=360;j++){const a=j/360;pts.push([(a-.5)*w,edge(a,L)*A-(2-L)*A*.32])}return pts}
    for(const L of [0,1]){const pts=shape(L);path([[-w/2,h/2],...pts,[w/2,h/2]],k+(L?'6b':'33'),1,true)}
    const front=shape(2),body=[[-w/2,h/2],...front,[w/2,h/2]]
    c.save();c.shadowColor='#00000080';c.shadowBlur=28;c.shadowOffsetY=-8
    path(body,k,1,true);c.restore()
    if(id===109){
     c.save();c.beginPath();body.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip()
     for(let j=0;j<360;j+=1){const a0=front[j],a1=front[j+1];if(!a1)break;const up=a1[1]<a0[1];c.fillStyle=up?'#ffffff1f':'#00000033';c.fillRect(a0[0],min(a0[1],a1[1])-2,a1[0]-a0[0]+.6,A*2.6)}
     c.restore()
    }
    if(id===107)path(front.map(([x,y])=>[x,y-3]),'#fffdf5e0',5)
    path(front,id===107?'#ffffff70':'#ffffff4d',id===107?1.4:2)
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
     const focus=active?clamp((mx-left)/step,0,n-1):chosen>=0?min(chosen,n-1):hasFocus?focusIndex:(n-1)*(.5-.5*C(t*.55)),best=Math.round(focus)
     glow(left+focus*step,-20,260+120*f,k+'40')
     plans.forEach((plan,j)=>{
      const [name,price='']=plan.split('·').map(v=>v.trim()),s=exp(-((j-focus)**2)*2.6),lift=(18+52*f)*s,on=s>.5
      c.save();c.translate(left+j*step,10-lift);c.scale(1+.05*s,1+.05*s)
      box(-cw/2,-195,cw,390,24,on?gradient(0,-195,0,195,[k+'4d','#1b1a24','#16161d']):'#17171f',s>.35?k:'#ffffff24')
      if(j===best&&s>.6){box(-58,-212,116,30,15,k);type('POPULAR',0,-197,13,dark,100,800)}
      type(name.toUpperCase(),0,-140,17,on?k:'#ffffffa6',cw-40,800)
      if(price){type(price,0,-80,price.length>5?46:62,pale,cw-36,800);type('per month',0,-34,15,'#ffffff80',cw-40,500)}
      for(let r=0;r<3;r++){const y=8+r*36;disc(-cw/2+38,y,8,on?k:'#ffffff40');box(-cw/2+56,y-5,(cw-100)*(.9-.18*r),10,5,'#ffffff1f')}
      box(-cw/2+24,128,cw-48,46,23,on?k:'#2a2a36');type('Choose',0,151,17,on?dark:pale,cw-60,700)
      hotspot(j,0,0,cw,390);c.restore()
     })
    }
    if(id===119){
     const n=items.length,roles=['Founder, Studio North','Head of Growth','Product Designer','Marketing Lead','Creative Director','Engineering Lead','Brand Manager']
     const ph=o.motion===3?u*n:abs(t)*(.16+.3*f)+.1,cur=floor(ph),e=ease(clamp((fract(ph)-.7)/.3))
     c.rotate(mx*.00022);c.transform(1,my*.00025,0,1,0,0)
     for(let j=3;j>=0;j--){
      const d=j-e,idx=(cur+j)%n
      c.save()
      if(d<0){c.translate(d*760,-d*60);c.rotate(d*.35);c.globalAlpha=1+d}
      else{c.translate(0,d*28);c.scale(1-d*.06,1-d*.06);c.globalAlpha=clamp(3-d)}
      box(-320,-160,640,320,26,d<0?'#1a1922':gradient(0,-160,0,160,['#1d1c26','#16151d']),d<.5?k+'88':'#ffffff24')
      if(d<0||d<.7){c.globalAlpha*=d<0?1:clamp(1-d*1.45)
       for(let s=0;s<5;s++)star(-60+s*30,-112,11,k)
       const quote=lines('“'+items[idx]+'”',34,560)
       quote.forEach((line,i)=>type(line,0,-36+(i-(quote.length-1)/2)*44,34,pale,580,700))
       const role=roles[idx%7];c.font=font(18,600);const rw=min(300,c.measureText(role).width),sx=-(52+rw)/2
       disc(sx+20,112,20,k);type('AJMRKSL'[idx%7],sx+20,113,18,dark,30,800);type(role,sx+52+rw/2,112,18,'#ffffffa6',300,600)
      }
      c.restore()
     }
    }
    if(id===120){
     const n=items.length,slot=250,count=n*Math.ceil((w+slot*2)/(slot*n)),L=count*slot
     type('TRUSTED BY TEAMS AT',0,-150,17,k,700,800)
     for(let row=0;row<2;row++){
      const y=row?95:-20,dir=row?1:-1,speed=(40+90*f)*(row?.8:1)
      for(let j=0;j<count;j++){
       const idx=row?n-1-j%n:j%n,name=items[idx],x=((j*slot+dir*t*speed)%L+L)%L-L/2,fade=clamp((w/2-abs(x))/200),near=active&&abs(x-mx)<slot/2&&abs(y-my)<60
       if(fade<=0)continue
       c.save();c.globalAlpha=fade*(near?1:row?.55:.8);c.translate(x,y);if(near)c.scale(1.08,1.08)
       c.font=font(32,800);const tw=min(170,c.measureText(name).width),sx=-(44+tw)/2,mark=near?k:pale
       if(idx%4===0)disc(sx+15,0,15,mark)
       if(idx%4===1)box(sx,-15,30,30,8,mark)
       if(idx%4===2)path([[sx+15,-17],[sx+31,13],[sx-1,13]],mark,1,true)
       if(idx%4===3)arc(sx+15,0,12,0,T,mark,6)
       type(name,sx+44+tw/2,1,32,mark,170,800);c.restore()
      }
     }
    }
    if(id===121){
     const gap=16,cw=(860-3*gap)/4,ch=(430-gap)/2,PX=active?mx:330*S(t*.7),PY=active?my:150*C(t*1.1)
     ;[[0,0,2,1],[2,0,1,1],[3,0,1,2],[0,1,1,1],[1,1,2,1]].forEach(([a,b,sw,sh],j)=>{
      const x0=-430+a*(cw+gap),y0=-215+b*(ch+gap),tw=sw*cw+(sw-1)*gap,th=sh*ch+(sh-1)*gap,near=exp(-hypot(PX-x0-tw/2,PY-y0-th/2)/(220+200*f)),ic=near>.45?k:pale
      box(x0,y0,tw,th,22,'#16161e')
      c.save();box(x0,y0,tw,th,22);c.clip();glow(PX,PY,190+170*f,k+'3a')
      if(j===0)for(let r=0;r<7;r++){const v=30+70*(.5+.5*S(t*1.3+r));box(x0+tw-210+r*26,y0+th-30-v,15,v,4,r===6?k:k+'55')}
      if(j===2)for(let r=1;r<5;r++)arc(x0+tw/2,y0+th/2,r*22+6*S(t+r),0,T,k+'66',2)
      if(j===4){const pts=[];for(let i=0;i<=40;i++)pts.push([x0+tw-230+i*5.5,y0+th/2+10+22*S(i*.3+t*1.6)]);path(pts,k,3)}
      c.restore()
      const rim=c.createRadialGradient(PX,PY,0,PX,PY,230+190*f);rim.addColorStop(0,k);rim.addColorStop(1,'#ffffff18')
      c.beginPath();c.roundRect(x0,y0,tw,th,22);c.lineWidth=1.6;c.strokeStyle=rim;c.stroke()
      c.save();c.translate(x0+50,y0+50);box(-24,-24,48,48,13,'#ffffff0d')
      if(j===0)path([[4,-15],[-8,2],[0,2],[-4,15],[8,-2],[0,-2]],ic,1,true)
      if(j===1)path([[0,-15],[13,-9],[11,6],[0,15],[-11,6],[-13,-9],[0,-15]],ic,2.4)
      if(j===2){arc(0,0,14,0,T,ic,2.4);c.beginPath();c.ellipse(0,0,6,14,0,0,T);c.lineWidth=2;c.stroke();path([[-14,0],[14,0]],ic,2)}
      if(j===3){box(-11,-1,22,16,4,ic);arc(0,-3,7,PI,T,ic,3)}
      if(j===4)star(0,1,15,ic)
      c.restore()
      const label=items[j%items.length];c.font=font(24);const lw=min(tw-56,c.measureText(label).width)
      type(label,x0+28+lw/2,y0+th-62,24,pale,tw-56)
      box(x0+28,y0+th-38,min(tw-56,96+30*j),8,4,'#ffffff1a')
     })
    }
    if(id===122){
     const when=Date.parse(words[2]||''),real=Number.isFinite(when)&&!signal.clock
     const rem=real?max(0,(when-Date.now())/1000):(4+floor(f*40))*86400+5*3600+42*60+30-abs(t)%86400
     const s=floor(rem),parts=[floor(s/86400),floor(s/3600)%24,floor(s/60)%60,s%60],q=clamp((fract(rem)-.78)/.22)
     type(real&&rem<=0?'Live now':items[0],0,-178,50,pale,820,800)
     parts.forEach((v,j)=>{
      const x=(j-1.5)*172,roll=j===3||(parts[3]===59&&(j===2||(parts[2]===59&&(j===1||parts[1]===23))))
      glow(x,-20,150,k+'26');box(x-72,-92,144,144,20,'#1c1b26',k+'66')
      c.save();c.translate(x,-20);if(roll&&rem>0)c.scale(1,max(.04,1-q));type(String(v).padStart(2,'0'),0,3,76,m===1?k:pale,130,800);c.restore()
      path([[x-72,-20],[x+72,-20]],'#0c0c12',3);type(['DAYS','HOURS','MINS','SECS'][j],x,82,15,k,140,800)
     })
     if(words[1]){const bw=min(320,70+words[1].length*13);box(-bw/2,148,bw,56,28,k);type(words[1],0,176,20,dark,bw-30);hotspot(1,0,176,bw,56)}
    }
    if(id===123){
     for(let j=0;j<90;j++){const v=.4+.6*abs(S(t*(.6+rnd(j+3))+j));disc((rnd(j)-.5)*w-mx*.04*(1+rnd(j+9)),(rnd(j+50)-.5)*h-my*.04,.7+1.6*rnd(j+7),'#ffffff'+Math.round(40+180*v).toString(16).padStart(2,'0'))}
     const R=300+60*f,a=t*.7,ox=R*C(a),oy=64*S(a),moon=()=>disc(ox*C(-.18)-oy*S(-.18),ox*S(-.18)+oy*C(-.18),14,pale),ring=(from,to)=>{c.beginPath();c.ellipse(0,0,R,64,-.18,from,to);c.strokeStyle=mid;c.lineWidth=2;c.stroke()}
     c.save();c.translate(mx*.03,-70+14*S(t*.9)+my*.03)
     ring(PI,T);if(S(a)<0)moon()
     const glitch=S(t*3.1)*S(t*7.3)>.55?8+10*f:0
     if(glitch){type('404',-glitch,2,230,k+'aa',700,800);type('404',glitch,-2,230,'#5cf2ff88',700,800)}
     type('404',0,0,230,ink,700,800)
     ring(0,PI);if(S(a)>=0)moon()
     c.restore()
     type(items[0],0,110,32,pale,700)
     if(words[1]){const bw=min(320,70+words[1].length*13);box(-bw/2,160,bw,56,28,k);type(words[1],0,188,20,dark,bw-30);hotspot(1,0,188,bw,56)}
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
   function layer(i){scene(i,0,0,A,B);type(words[i]||['Day','Night'][i],0,0,91,pale,A*.8)}
   box(-A/2,-B/2,A,B,22,null,'#ffffff33');c.clip();layer(0)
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
   c.clip();layer(1);c.restore()
   if(id===8&&a>.01){c.beginPath();c.arc(mx*.42,my*.32,(570+f*177)*a,0,T);c.strokeStyle=k;c.lineWidth=2+5*f;c.shadowBlur=28*f;c.shadowColor=pale;c.stroke()}
   if(id===9){for(let j=0;j<9;j++){let q=clamp(a*(1+f)-f*j/8);c.fillStyle=gradient(-A/2+j*A/9,0,-A/2+(j+q)*A/9,0,['#0000','#0009']);c.fillRect(-A/2+j*A/9,-B/2,A/9*q*(1-q),B)}}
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
   c.rotate(-.3+.14*y)
   let gap=18+(active?clamp(.5+x*.65):.54+.46*S(t*1.52))*f*110
   for(let i=-3;i<=3;i++){
    let a=i*gap,R=[128,116,143,135,114,139,147][i+3],metal=gradient(0,-R,0,R,['#18191d',pale,'#454954',dark,'#545966','#18191d',k])
    c.save();c.translate(a,0);c.scale(.37,1)
    for(let n=-33;n<=0;n+=3)disc(n,0,R,m===1?k:metal)
    disc(0,0,R-4,'#191921');disc(0,0,R-12,i%2?k:metal);disc(0,0,R-17,'#090917')
    for(let j=0;j<6;j++){c.beginPath();c.arc(0,0,R-23-j*4,0,T);c.strokeStyle='#4e4b5b';c.lineWidth=1;c.stroke()}
    let lens=c.createRadialGradient(-40,-52,2,0,0,92);[pale,k,'#443174','#101829','#030409'].forEach((s,n)=>lens.addColorStop(n/4,s));disc(0,0,R-49,lens);c.restore()
   }
   c.rotate(.3-.14*y);type(text,0,217,21,k,600,600)
  }else if(id===15){
   let a=x*.45*f+.11*S(t),b=y*.34*f+.044*C(t)
   c.transform(C(a),b,-a*.45,C(b),0,0)
   for(let i=12;i>0;i--)box(-166+i*a*5,-204+i,332,408,22,'#201734',k+'35')
   box(-166,-204,332,408,22,gradient(-155,-200,155,200,[k,'#35305e','#1c152e']),pale);c.clip()
   if(!photo(0,-166,-204,332,408)){
    for(let j=0;j<25;j++){c.save();c.rotate(.12*j+t*.15);c.beginPath();c.ellipse(0,-26,60,117,0,0,T);c.lineWidth=2;c.strokeStyle=k;c.stroke();c.restore()}
   }
   type(text,0,146,42,pale,278);c.fillStyle=gradient(-260+a*600,0,160+a*600,200,['#fff0','#fff4','#fff0']);c.fillRect(-166,-204,332,408)
  }else if(id===16){
   let d=(active?clamp(x*.58+.5):clamp(f+.12*S(t*.8)))*810-405
   box(-405,-190,810,380,25,null,pale);c.clip();scene(1,0,0,810,380);c.save();c.beginPath();c.rect(-405,-190,d+405,380);c.clip();scene(0,0,0,810,380);c.restore()
   for(let j=0;j<2;j++)type(words[j]||'',j?295:-295,139,24,pale,180)
   path([[d,-190],[d,190]],pale,3);disc(d,0,26,pale);type('Ⅱ',d,0,18,dark)
  }else if(id===17){
   let a=o.motion===3?(o.reverse?1-p:p):.5-.5*C(t*.7)
   for(let i=22;i>=0;i--){let r=fract(i/23+a*1.95),w=120+r*r*(990+f*303);c.globalAlpha=.18+.8*r;c.save();c.rotate(.32*S(r*5+a*4));box(-w/2+mx*.07,-w*.29,w,w*.58,31,null,k);c.restore()}
   c.globalAlpha=1;let b=a*(words.length-1);type(words[Math.round(b)]||text,0,0,89+47*(b-Math.round(b)),pale,738)
  }else if(id===18){
   let a=o.motion===3?(o.reverse?1-p:p):.5-.5*C(t*.83)
   for(let j=0;j<8;j++)for(let i=0;i<4;i++){
    let q=rnd(i+j*24+1),v=1-ease(clamp((a-q*.29)*1.5)),X=(j-3.5)*93,Y=(i-1.5)*93
    c.save();c.translate(X*(1+v*.24)+v*f*360*S(q*52),Y+v*f*350*C(q*52));c.rotate(v*(q-.5)*4);c.scale(1-.58*v,1-.58*v);box(-45,-45,90,90,6,k);c.clip();c.translate(-X,-Y);scene(1,0,0,748,375);type(text,0,0,102,pale,660);c.restore()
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
    for(let j=0;j<1800;j++){
     let Y=j/900-1,r=sqrt(1-Y*Y),a=j*2.399963+t*.21+x*1.6
     if(C(a)<0)continue
     c.globalAlpha=.22+.78*C(a);disc(204*r*S(a),Y*204,1.8,k)
    }c.globalAlpha=1
   }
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
  }else if(id===26){
   let Y=-69+my*.13
   let sky=c.createLinearGradient(0,-h/2,0,Y+160);sky.addColorStop(0,'#080617');sky.addColorStop(.62,k+'82');sky.addColorStop(1,'#ff8960')
   c.fillStyle=sky;c.fillRect(-w/2,-h/2,w,h);disc(mx*.18,Y-22,88,gradient(0,Y-110,0,Y+66,['#ffe7a8','#ff627d']))
   for(let j=0;j<75;j++){
    let q=(j+fract(t*4))/75,r=.38+q*2.2,pts=[]
    for(let i=-52;i<=52;i++){
     let X=i*r*15+mx*.26,R=X/280,depth=q*7+t*.39
     let a=clamp(abs(R)*.9,0,1)*f*(1.1+.44*S(R*4+depth*2)+.26*S(R*13-depth)+.1*C(depth*9+R*24))
     pts.push([X,Y+q*q*530+56-r*139*a])
    }
    path([...pts,[w,h],[-w,h]],dark,1,true);path(pts,j%6?mid:pale,1.25)
   }
  }else if(id===27){
   c.globalCompositeOperation='lighter'
   for(let i=1;i<1300;i++){
    let a=rnd(i)*T+t*.052,l=fract(rnd(i+733)+t*.19),r=(14+l*l*771)*(.6+.6*rnd(i*43)),X=mx*.46,Y=my*.5
    let h=r*(1+(.06+.21*f)*l);c.globalAlpha=.12+l*.87
    path([[X+r*C(a),Y+r*S(a)],[X+h*C(a),Y+h*S(a)]],i%4?k:pale,.37+2*l*l)
   }
  }else if(id===28){
   let X=mx*.64,Y=my*.59
   c.shadowBlur=10;c.shadowColor=k
   for(let i=0;i<28;i++){
    let a=fract((i+t*1.5)/28),d=86+pow4(a)*(1060+f*700)
    c.globalAlpha=.1+.88*a;box((1-a)*X-d/2,(1-a)*Y-d*.31,d,d*.62,3,null,i%5?k:pale)
   }
   for(let i=-9;i<=9;i++){path([[X,Y],[i*129,h*.6]],soft);path([[X,Y],[i*129,-h*.6]],soft)}
  }
  if(m===2&&![5,6,7,11,12,20,21,22].includes(id)){
   c.globalCompositeOperation='source-atop';c.fillStyle=dark+'90'
   for(let a=-h;a<h;a+=7)c.fillRect(-w,a,w*2,2)
  }
  c.restore();signal.frame?.(x,y)
 }
 function pow4(n){return n*n*n*n}
 function render(now){
  if(!signal.clock)af=requestAnimationFrame(render);if(!vis||document.hidden)return
  if(!signal.force&&(o.frameCap&&now-last<1000/o.frameCap-1.3)||(o.id>=20&&o.id<=22&&now-last<31&&!dirty))return
  let dt=clamp((now-last)/1000,0,.13);last=now
  if(!o.paused){
   if(signal.clock){}else if(o.motion===3){
    if(!signal.preview){let host=canvas.parentElement.parentElement,r=host.getBoundingClientRect();scroll=clamp(-r.top/max(1,r.height-innerHeight))**(1/o.speed)}
    time=scroll*6
   }else time+=dt*o.speed
   if(manual)flip+=clamp(light-flip,-dt*o.speed*1.35,dt*o.speed*1.35)
   dirty=true
  }
  if(o.track?.length>1&&!down){[x,y]=signal.sample(o.track,o.reverse?-time:time);active=true}
  else if(abs(tx-x)+abs(ty-y)>.0001){let k=1-exp(-dt*(3+o.damping*.28));x+=k*(tx-x);y+=k*(ty-y);dirty=true}
  if(dirty){draw();dirty=false}
 }
 function locate(e){
  let r=canvas.getBoundingClientRect(),X=(e.clientX-r.left)/r.width,Y=(e.clientY-r.top)/r.height
  return {X,Y,hit:hits.slice().reverse().find(h=>abs(X*canvas.width-h.u)<h.w/2&&abs(Y*canvas.height-h.v)<h.h/2)}
 }
 function point(e){
  if(!o.interactive)return
  let {X,Y,hit}=locate(e),r=canvas.getBoundingClientRect(),s=min(r.width/1000,r.height/610)*o.scale/100;tx=clamp((X-.5)*r.width/(s*500),-1,1);ty=clamp((Y-.5)*r.height/(s*300),-1,1);active=true
  if(o.id>=82&&o.id<=87){historyPoints.unshift([tx*500,ty*300]);historyPoints.length=min(42,historyPoints.length)}
  if(down&&o.id===24)offset=dragOffset+(X-dragX)*2.3
  canvas.style.cursor=hit||[8,9,10].includes(o.id)?'pointer':down?'grabbing':'grab';dirty=true
 }
 function activate(i){
  if(!o.interactive)return
  if((o.id>=8&&o.id<=10)||(o.id>=48&&o.id<=50)){if(!manual)flip=clamp(.5+.68*S(time*1.1-.36));manual=true;light=flip>.5?0:1;if(o.paused)flip=light;dirty=true}
  if(i!=null&&o.id>=76&&o.id<=81){if(!manual)light=o.id===78?(fract(time/3.4)>=.5?1:0):o.id>=79?0:fract(time*.22)>.6?1:0;manual=true;light=1-light;switchAt=time;dirty=true}
  if(i!=null&&(o.id===118||o.id===124||o.id===65)){chosen=i;dirty=true}
  if(i==null)return
  let label=frames()[i],url=o.urls?.[i]||''
  if(o.id===24)offset=-i
  if(signal.preview)signal.activate?.(label,url)
  else{
   let event=new CustomEvent('forma:select',{bubbles:true,cancelable:true,detail:{label,url,index:i}})
   if(canvas.dispatchEvent(event)&&url&&/^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|\.\.?\/)/i.test(url)&&!url.includes('\\'))location.assign(url)
  }
 }
 on(canvas,'pointermove',point)
 on(canvas,'pointerdown',e=>{if(!o.interactive)return;down=true;canvas.setPointerCapture(e.pointerId);dragX=locate(e).X;dragOffset=offset;clickX=e.clientX;point(e)})
 on(canvas,'lostpointercapture',()=>{down=false;dirty=true;if(o.id===24)offset=Math.round(offset);dirty=true})
 on(canvas,'pointerleave',()=>{if(down||o.id===16||o.id===14)return;active=false;tx=ty=0;dirty=true})
 on(canvas,'click',e=>{if(abs(e.clientX-clickX)<12)activate(locate(e).hit?.i)})
 on(canvas,'focus',()=>{hasFocus=dirty=true})
 on(canvas,'blur',()=>{hasFocus=false;dirty=true})
 on(canvas,'keydown',e=>{
  if(!o.interactive)return
  if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(hits.length?focusIndex:undefined);return}
  if(!e.key.startsWith('Arrow'))return;e.preventDefault()
  let s=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1
  if(hits.length){focusIndex=(focusIndex+s+hits.length)%hits.length;if(o.id===24)offset=-focusIndex;canvas.setAttribute('aria-label',frames()[focusIndex]||o.text)}
  else if(o.motion===3)scroll=clamp(scroll+.08*s)
  else{tx=clamp(tx+s*.12,-1,1);active=true}dirty=true
 })
 if(o.id>=20&&o.id<=22){buf.width=320;buf.height=198;try{hardware()}catch{gpu=null}}
 if(o.id>=61&&o.id<=63){try{hardware()}catch{gpu=null}}
 let obs=new ResizeObserver(size),io=new IntersectionObserver(([e])=>vis=e.isIntersecting)
 load();set({});size();if(!signal.clock){obs.observe(canvas);io.observe(canvas)};if(!signal.clock)af=requestAnimationFrame(render)
 return {poster(){draw();return new Promise(resolve=>canvas.toBlob(resolve,"image/png"))},resize:size,seek(value,progress,now){time=value*o.speed;scroll=progress;dirty=true;render(now)},set(change){if(change.tint||change.material!=null)memo=logoKey='';set(change)},state:()=>({...o,time,scroll}),scrub(delta){scroll=clamp(scroll+delta*.0011*o.speed);dirty=true},destroy(){gpu?.dispose();cancelAnimationFrame(af);events.abort();obs.disconnect();io.disconnect()}}
}
function mountTemplate(canvas,options){
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 const o={...options,paused:!!options.paused||preference.matches}
 canvas.style.display='block';canvas.style.width='100%';canvas.style.height='100%'
 const host=canvas.parentElement
 const position=host.style.position
 const adjust=getComputedStyle(host).position==='static'
 if(adjust)host.style.position='relative'
 const effect=(usesMesh(o.id)?Forma:Studio)(canvas,o,{sample:samplePath})
 const control=document.createElement('button')
 control.type='button'
 control.dataset.formaPlayback=''
 control.style.cssText='position:absolute;z-index:12;bottom:12px;right:12px;min-height:44px;padding:9px 15px;background:#191623;color:#fff;border:1px solid #bdb3d1;border-radius:22px;font:600 14px/1.3 system-ui;cursor:pointer'
 control.onfocus=()=>{control.style.outline='3px solid #ffdf86'}
 control.onblur=()=>{control.style.outline=''}
 const label=()=>{control.textContent=o.paused?'Play animation':'Pause animation'}
 const set=effect.set,destroy=effect.destroy
 effect.set=change=>{
  set(change)
  if(change.paused!==undefined){o.paused=!!change.paused;label()}
 }
 const reduce=e=>{if(e.matches)effect.set({paused:true})}
 preference.addEventListener('change',reduce)
 control.onclick=()=>effect.set({paused:!o.paused})
 label();host.appendChild(control)
 effect.destroy=()=>{
  preference.removeEventListener('change',reduce)
  control.remove()
  if(adjust)host.style.position=position
  delete canvas.forma
  destroy()
 }
 canvas.forma=effect
 return effect
}