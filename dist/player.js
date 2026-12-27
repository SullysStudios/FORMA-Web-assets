function pose(layer,t){
 const keys=layer.keys
 if(!keys.length)return {dx:0,dy:0,scale:100,turn:0,opacity:100}
 let i=keys.findIndex(k=>k.at>=t)
 if(i<0)return keys.at(-1)
 if(!i)return keys[0]
 let a=keys[i-1],b=keys[i],p=(t-a.at)/Math.max(.001,b.at-a.at)
 if(layer.ease==='Custom'&&layer.curve&&p>0&&p<1){
  const [x1,y1,x2,y2]=layer.curve
  const cubic=(r,s,t)=>3*(1-t)*(1-t)*t*r+3*(1-t)*t*t*s+t*t*t
  let lo=0,hi=1
  for(let j=0;j<18;j++){
   const mid=(lo+hi)/2
   if(cubic(x1,x2,mid)<p)lo=mid
   else hi=mid
  }
  p=cubic(y1,y2,(lo+hi)/2)
 }
 if(layer.ease==='Smooth')p=p*p*(3-2*p)
 if(layer.ease==='Ease out')p=1-(1-p)**3
 if(layer.ease==='Spring')p=1-(1-p)**3*Math.cos(9*p)
 let r={}
 for(let k of ['dx','dy','turn','scale','opacity'])r[k]=a[k]+(b[k]-a[k])*p
 return r
}
function playScene(host,project,control={}){
 let nodes=[],P=project,t=control.at??0,playing=control.playing??true,af,last=0,active=true,mobile=false,freeze=false,force=true,audio=null,voice=null,button=null,beat=0,meter=null,levels=new Uint8Array(64),raw=[0,0],mouse=[0,0],W=0,H=0,editor=!!control.editor
 const {cos,sin,PI,min,max,abs}=Math,clamp=(x,l=0,h=1)=>max(l,min(h,x)),el=tag=>document.createElement(tag)
 const root=host.shadowRoot||host.attachShadow({mode:'open'}),style=el('style'),stage=el('section'),controller=new AbortController()
 const on=(obj,event,fn)=>obj.addEventListener(event,fn,{signal:controller.signal})
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 if(reduce.matches&&!editor){playing=false;freeze=true;t=P.duration*.4}
 style.textContent=`
 :host{display:block;width:100%;position:relative;isolation:isolate;container-type:inline-size;color-scheme:dark}
 *{box-sizing:border-box}section{width:100%;aspect-ratio:1.64;position:relative;overflow:hidden;isolation:isolate;touch-action:pan-y;font-family:Inter,Arial,sans-serif}
 section.phone{aspect-ratio:.62}
 .layer{position:absolute;left:0;top:0;margin:0;padding:0;transform-origin:center center;display:flex;align-items:center;white-space:pre;line-height:1;user-select:text}
 canvas,img{display:block;width:100%;height:100%;object-fit:cover}
 button,a{cursor:pointer;text-decoration:none;border:none;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;width:100%;height:100%;font-family:inherit;font-weight:570;letter-spacing:-.025em;padding:0;gap:.62em;transition:scale .2s}
 a:hover,button:hover{scale:1.035}button:focus-visible,a:focus-visible{outline:3px solid #78cfff;outline-offset:3px}
 svg{width:.9em;height:.9em;flex:none;fill:currentColor}
 .badge{display:inline-flex;gap:.13em;height:1.56em;align-items:center;margin-right:1em}
 .badge i{width:.15em;border-radius:1em;display:block;background:currentColor}
 .edit .layer{touch-action:none;cursor:move;user-select:none}.edit .layer:hover{outline:1px dashed #d7c2ff80;outline-offset:2px}
 .edit .layer>*{pointer-events:none!important}
 .edit .layer.locked{pointer-events:none}
 .edit.guides{background-image:linear-gradient(#fff3 1px,transparent 1px),linear-gradient(90deg,#fff3 1px,transparent 1px);background-size:calc(100% / 12) calc(100% / 8)}
 .edit.guides .picked{outline:1px solid #d6b7ff;outline-offset:1px}
 .access{position:absolute;bottom:8px;right:8px;width:auto;height:auto;min-height:44px;padding:9px 15px;border-radius:22px;border:1px solid #bdb3d1;font:600 14px/1.3 system-ui;cursor:pointer;z-index:12;background:#17151a;color:#fff}
 .access:focus-visible{outline:3px solid #ffdf86}
 `
 const pause=el('button')
 pause.className='access';pause.textContent=playing?"Pause animation":"Play animation"
 pause.onclick=()=>{if(t>=P.duration)t=0;playing=!playing;freeze=!playing;pause.textContent=playing?'Pause animation':'Play animation';last=0;force=true}
 root.replaceChildren(style,stage)
 function stopSound(){
  if(voice){voice.gain.setTargetAtTime(0,audio.currentTime,.04);let old=audio;setTimeout(()=>old.close().catch(()=>{}),220)}
  audio=voice=meter=null;beat=0
  if(button){button.querySelector('path').setAttribute('d','M4 2L21 12 4 22Z');button.lastChild.textContent=button.dataset.label;button.setAttribute('aria-pressed','false');button=null}
 }
 function sound(b,L){
  const same=button===b;stopSound();if(same)return
  let AC=window.AudioContext||window.webkitAudioContext
  if(!AC){b.lastChild.textContent='Audio unavailable';return}
  audio=new AC();audio.resume().catch(()=>{});voice=audio.createGain();meter=audio.createAnalyser();meter.fftSize=128
  voice.gain.value=0;voice.gain.setTargetAtTime(.13,audio.currentTime,.24);voice.connect(meter);meter.connect(audio.destination)
  let base=L.note||110
  for(let [i,ratio] of [1,1.5,2,2.25,3,3.75,4.5].entries()){
   let osc=audio.createOscillator(),vol=audio.createGain(),lfo=audio.createOscillator(),amount=audio.createGain()
   osc.frequency.value=base*ratio;osc.detune.value=i%2?4:-3;osc.type='sine';vol.gain.value=.33/(1+i*.37)
   lfo.frequency.value=.1+i*.051;amount.gain.value=vol.gain.value*.92;lfo.connect(amount);amount.connect(vol.gain);osc.connect(vol);vol.connect(voice);lfo.start();osc.start()
  }
  button=b;b.querySelector('path').setAttribute('d','M4 2H10V22H4ZM14 2H20V22H14Z');b.lastChild.textContent='Stop sound';b.setAttribute('aria-pressed','true')
 }
 function applyStyle(n,L){
  let {wrap,child}=n
  wrap.classList.toggle('locked',!!L.locked);wrap.style.mixBlendMode=L.blend
  wrap.style.pointerEvents=editor?(L.locked?'none':'auto'):['dust','light','image'].includes(L.kind)?'none':'auto'
  if(L.kind==='text'){
   Object.assign(wrap.style,{fontFamily:'"'+L.font+'",sans-serif',fontWeight:L.weight,fontStyle:L.italic?'italic':'normal',lineHeight:L.leading/100,letterSpacing:L.tracking/100+'em',textAlign:L.align,color:L.tint,justifyContent:L.align==='center'?'center':L.align==='right'?'flex-end':'flex-start'})
   wrap.replaceChildren()
   if(L.mark){
    const mark=el('span');mark.className='badge';mark.setAttribute('aria-hidden','true')
    for(let v of [32,68,100,53,83,34,58,26]){let s=el('i');s.style.height=v+'%';mark.append(s)}
    wrap.append(mark)
   }
   const copy=el('span');copy.textContent=L.text;wrap.append(copy)
  }
  if(L.kind==='button'){
   child.style.background=L.tint;child.style.color=L.ink;child.dataset.label=L.text
   child.replaceChildren()
   if(L.action==='audio'){
    child.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2L21 12 4 22Z"/></svg>'
    child.type='button';child.setAttribute('aria-pressed','false');child.onclick=()=>sound(child,L)
   }else{
    child.href=/^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|\.\.?\/)/i.test(L.url)&&!L.url.includes('\\')?L.url:'#'
    if(editor)child.onclick=e=>e.preventDefault()
   }
   child.append(document.createTextNode(L.text))
  }
  if(L.kind==='image'){child.src=L.src;child.alt=L.alt;child.style.objectFit=L.fit;child.style.borderRadius=L.radius+'%'}
  if(L.kind==='light')n.engine?.set(L)
 }
 function layout(){
  mobile=control.phone??(host.clientWidth<640)
  stage.classList.toggle('phone',mobile)
  W=stage.clientWidth;H=stage.clientHeight
  for(let [i,n] of nodes.entries()){
   let L=P.layers[i],box=mobile&&L.mobile?L.mobile:L
   n.wrap.style.width=box.w+'%';n.wrap.style.height=box.h+'%'
   if(L.kind==='text'){
    let px=W*L.size/100*(mobile?1.44:1)
    n.wrap.style.fontSize=px+'px'
    let natural=n.wrap.scrollWidth
    if(natural>n.wrap.clientWidth+1)n.wrap.style.fontSize=px*n.wrap.clientWidth/natural+'px'
   }
   if(L.kind==='button')n.child.style.fontSize=min(W*(mobile?.036:.018),box.h*H*.0047,box.w*W/(100*max(6,L.text.length*.63+3)))+'px'
   if(n.engine&&(n.w!==n.child.clientWidth||n.h!==n.child.clientHeight)){n.w=n.child.clientWidth;n.h=n.child.clientHeight;n.engine.resize()}
   if(L.kind==='dust'){n.child.width=max(1,n.child.clientWidth*1.5);n.child.height=max(1,n.child.clientHeight*1.5)}
  }
  force=true
 }
 function make(){
  stopSound()
  nodes.forEach(n=>n.engine?.destroy());nodes=[];stage.replaceChildren()
  stage.className=editor?'edit':''
  stage.setAttribute('aria-label',P.name)
  for(let [i,L] of P.layers.entries()){
   const wrap=el(L.kind==='text'&&['h1','h2','h3','p'].includes(L.tag)?L.tag:'div')
   wrap.className='layer';wrap.dataset.layer=i;wrap.style.zIndex=P.layers.length-i
   let child=null
   if(L.kind!=='text'){child=el(L.kind==='button'?L.action==='audio'?'button':'a':L.kind==='image'?'img':'canvas');wrap.append(child)}
   stage.append(wrap)
   if(editor){wrap.onpointerdown=e=>{if(!L.locked)control.drag?.(e,i,stage)};wrap.ondblclick=()=>control.edit?.(i);if(child)child.tabIndex=-1}
   const n={wrap,child,engine:null,stamp:-1,signal:{clock:true,preview:editor,sample:samplePath,invalidate:()=>{force=true}}}
   nodes.push(n);applyStyle(n,L)
  }
  layout()
  nodes.forEach((n,i)=>{
   let L=P.layers[i],canvas=n.child
   if(L.kind==='light')n.engine=spectra(canvas,L)
   if(L.kind==='asset'){
    let opts={...L.cfg,paused:false}
    n.engine=(usesMesh(opts.id)?Forma:Studio)(canvas,opts,n.signal)
    if(editor)canvas.tabIndex=-1
   }
   if(['dust','light'].includes(L.kind))canvas.setAttribute('aria-hidden','true')
  })
  if(!editor)stage.append(pause)
  background();paint(performance.now(),true)
 }
 function background(){
  stage.style.backgroundColor=P.bg
  host.style.background='radial-gradient(ellipse at 70% 47%,'+P.halo+', '+P.bg+' 79%)'
  let lum=clamp(P.ambient/100)
  stage.style.backgroundColor='transparent'
  host.style.background='radial-gradient(ellipse at 70% 47%,'+P.halo+Math.round(255*lum).toString(16).padStart(2,'0')+',transparent 77%),'+P.bg
 }
 function dust(n,L,s){
  let c=n.child.getContext('2d'),w=n.child.width,h=n.child.height
  c.clearRect(0,0,w,h);c.fillStyle=L.tint
  for(let j=0;j<Math.floor(L.density*4);j++){
   let a=w*((.2+Math.sin(j*32.2)*4524.833+5000+.002*s)%1),b=h*((Math.sin(j*67.1)*353.4+400+.006*s)%1)
   let r=(.35+.9*Math.abs(sin(j*23)))*w/1500
   c.globalAlpha=clamp((.5+.36*sin(s*1.8+j*13))*L.glow/70)
   if(j%29===0){c.fillRect(a-4*r,b-.42*r,8*r,.84*r);c.fillRect(a-.42*r,b-4*r,.84*r,8*r)}
   else c.fillRect(a,b,r*1.6,r*1.6)
  }
 }
 function paint(now,immediate=false){
  if(meter){meter.getByteFrequencyData(levels);beat=levels[1]/255*.74}
  for(let j=0;j<2;j++)mouse[j]+=(raw[j]-mouse[j])*.18
  for(let [i,n] of nodes.entries()){
   let L=P.layers[i],visible=!L.hidden&&t>=L.start-.0001&&t<=L.end+.0001
   n.wrap.style.visibility=visible?'visible':'hidden'
   if(!visible)continue
   let B=mobile&&L.mobile?L.mobile:L, k=pose(L,t),time=max(0,t-L.start),s=time*L.speed,p=clamp(time/max(.01,L.end-L.start)),r=2*PI*s/6,v=L.amount/100
   let x=B.x+k.dx,y=B.y+k.dy,scale=k.scale/100,angle=L.angle+k.turn,alpha=L.alpha*k.opacity/10000
   let enter=1-(1-clamp(s/.9))**3
   if(L.motion==='Float')y+=4*v*sin(r)
   if(L.motion==='Spin')angle+=s*45*v
   if(L.motion==='Breathe')scale*=1+.17*v*sin(2*r)
   if(L.motion==='Sway')angle+=18*v*sin(r)
   if(L.motion==='Drift')x+=9*v*sin(r)
   if(L.motion==='Slide up'){y+=14*v*(1-enter);alpha*=enter}
   if(L.motion==='Fade in')alpha*=enter
   if(L.motion==='Zoom in'){scale*=1-v*(1-enter);alpha*=enter}
   let par=editor?0:L.depth*.001
   n.wrap.style.opacity=clamp(alpha)
   n.wrap.style.transform='translate3d('+((x/100+mouse[0]*par)*W)+'px,'+((y/100+mouse[1]*par)*H)+'px,0) translate(-50%,-50%) rotate('+angle+'deg) scale('+max(.001,scale)+')'
   if(immediate||force||now-n.stamp>=(L.kind==='light'?31:L.kind==='dust'?46:0)){
    if(L.kind==='dust')dust(n,L,s)
    if(L.kind==='light')n.engine.draw(.9+(P.driver==='Loop'?L.speed*(L.end-L.start)*(1-cos(2*PI*p))*.21:s),editor?[0,0]:mouse,beat)
    if(L.kind==='asset'){
     n.signal.force=immediate||force
     if(usesMesh(L.cfg.id))n.engine.seek(s,now);else n.engine.seek(s,p,now)
    }
    n.stamp=now
   }
  }
  force=false;control.progress?.(t,playing)
 }
 function frame(now){
  af=requestAnimationFrame(frame)
  if(!active||document.hidden){last=0;return}
  let dt=last?max(0,(now-last)*.001):0;last=now
  let animate=playing&&!freeze
  if(animate){
   if(!editor&&P.driver==='Scroll'){
    let outer=host.parentElement,r=outer.getBoundingClientRect()
    t=P.duration*clamp(-r.top/max(1,r.height-innerHeight))
   }else{
    t+=dt
    if(t>P.duration){
     if(P.driver==='Once'){t=P.duration;playing=false;pause.textContent='Replay animation'}
     else t%=P.duration
    }
   }
  }
  if(animate||force||(!freeze&&!editor&&(abs(mouse[0]-raw[0])+abs(mouse[1]-raw[1])>.002||voice||nodes.some(n=>n.engine&&P.layers[nodes.indexOf(n)].kind==='asset'))))paint(now)
 }
 on(stage,'pointermove',e=>{if(freeze||editor)return;let r=stage.getBoundingClientRect();raw=[(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5]})
 on(stage,'pointerleave',()=>raw=[0,0])
 on(document,'visibilitychange',()=>{if(document.hidden){stopSound();last=0}})
 let ro=new ResizeObserver(()=>{layout();paint(performance.now(),true)}),io=new IntersectionObserver(([v])=>{active=v.isIntersecting;if(!active)stopSound()})
 make();document.fonts.ready.then(()=>{if(!controller.signal.aborted)layout()});ro.observe(host);io.observe(host);af=requestAnimationFrame(frame)
 return {stage,refresh(){layout();background();paint(performance.now(),true)},change(i,cfg){let n=nodes[i];applyStyle(n,P.layers[i]);if(cfg&&P.layers[i].kind==='asset')n.engine.set(cfg);layout();paint(performance.now(),true)},seek(v){t=clamp(v,0,P.duration);paint(performance.now(),true)},play(v){playing=v;last=0;if(v&&t>=P.duration)t=0;force=true},highlight(i,grid){stage.classList.toggle('guides',grid);nodes.forEach((n,j)=>n.wrap.classList.toggle('picked',i===j))},destroy(){stopSound();cancelAnimationFrame(af);controller.abort();io.disconnect();ro.disconnect();nodes.forEach(n=>n.engine?.destroy());root.replaceChildren()}}
}
