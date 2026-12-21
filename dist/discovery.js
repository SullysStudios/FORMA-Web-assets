// Keep discovery pages static until the visitor explicitly requests playback.
const assetRoot=new URL('.',document.currentScript.src)
let scripts,active
function libraries(){
 if(!scripts)scripts=['presets','lissome','components'].reduce((ready,file)=>ready.then(()=>new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.onload=resolve;tag.onerror=reject;tag.src=new URL(file+'.js',assetRoot);document.head.append(tag)
 })),Promise.resolve())
 return scripts
}
function stopPreview(){
 if(!active)return
 const {engine,button,canvas,image}=active
 engine.destroy();canvas.replaceWith(image)
 button.textContent='Play preview';button.setAttribute('aria-label','Play preview of '+image.alt);active=null
}
for(const button of document.querySelectorAll('[data-preview]'))button.onclick=async()=>{
 if(active?.button===button)return stopPreview()
 button.setAttribute('aria-busy','true');if(button.dataset.loading)return;button.dataset.loading='true'
 try{
  await libraries();stopPreview()
  const image=button.previousElementSibling,id=Number(button.dataset.preview),config=setup(id)
  const link=button.closest('article')?.querySelector('a')
  if(link)for(const [k,v] of new URLSearchParams(link.hash.split('?')[1])){
   if(['speed','material','finish','detail','rig','physics','blend'].includes(k))config[k]=Number(v)
   if(k==='tint')config.tint=v
  }
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-label',image.alt);image.replaceWith(canvas)
  // Scroll scenes auto-preview in the card without taking over page scrolling.
  if(config.motion===3)config.motion=0
  const engine=(usesMesh(id)?Forma:Studio)(canvas,{...config,frameCap:30,interactive:false},{preview:true,sample:samplePath})
  active={button,engine,canvas,image}
  button.textContent='Stop';button.setAttribute('aria-label','Stop preview of '+image.alt)
 }catch{button.textContent='Preview unavailable'}finally{delete button.dataset.loading;button.removeAttribute('aria-busy')}
}
for(const button of document.querySelectorAll('.copy'))button.onclick=async()=>{
 const link=button.closest('article').querySelector('a')
 try{await navigator.clipboard.writeText(link.href);button.textContent='Copied'}
 catch{link.focus();button.textContent='Copy link manually'}
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stopPreview)
window.addEventListener('pagehide',stopPreview)
