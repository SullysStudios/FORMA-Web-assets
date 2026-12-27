let metricTimer
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const serial=c=>JSON.stringify(c,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
const fileURL=s=>!s||(/^(https?:\/\/|mailto:|tel:|#|\/(?!\/)|\.\.?\/)/i.test(s)&&!s.includes('\\'))
const isLink=i=>(i>=580&&i<640)||(i>=380&&i<400)||(i>=460&&i<480)||[11,23,24,25,64,65,66,76,77,81,234,235,236].includes(i)||(i>=112&&i<=118)||i===122||i===123||i===125||(i>=136&&i<=141)
function encodeFile(file,limit=1024){
 return new Promise((resolve,reject)=>{
  if(!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(file.type)||file.size>16000000){reject(Error('Choose an SVG, PNG, JPEG or WebP under 16 MB.'));return}
  let im=new Image(),url=URL.createObjectURL(file)
  im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('This image could not be opened.'))}
  im.onload=()=>{
   URL.revokeObjectURL(url);let c=document.createElement('canvas'),s=Math.min(1,limit/Math.max(im.width,im.height))
   c.width=Math.max(1,im.width*s);c.height=Math.max(1,im.height*s);let g=c.getContext('2d')
   g.drawImage(im,0,0,c.width,c.height);resolve(c)
  };im.src=url
 })
}
$('edit').onclick=()=>{
 const {id}=state,links=isLink(id),fields=state.text.split('|'),many=[17,19,23,24,25,64,65,66,118,120,122,126,127,128,234,235,236].includes(id)||id===227||(id>=380&&id<400),photos=(id>=280&&id<300)||[320,335,394].includes(id)||(id>=500&&id<540)||(id>=88&&id<=99)||[55,56,57,127,226,227].includes(id)||[8,9,10,48,49,50,13,15,16,18,19,22,24].includes(id),images=[...state.images]
 const stats=category(id)===16,scalar=[100,102,104,105].includes(id)
 const statFields=['Title',id===102?'Route count':id===104||id===105?'Percentage':scalar?'Total':'Values',scalar?'Caption':'Labels','Suffix']
 if(stats)while(fields.length<(id===100?2:id>=540?4:3))fields.push('')
 modal('Edit '+presets[id][0],'<form id="content"><div id="items" class="links"></div>'+(many?'<div class="actions"><button type="button" class="action" id="removeItem">Remove last</button><button type="button" class="action" id="addItem">Add item</button></div>':'')+(links?'<small>Use a full URL, #section or /path. Blank destinations emit a forma:select event in the embed.</small>':'')+(stats&&!scalar?'<small>Enter comma-separated numbers in Values and matching comma-separated names in Labels.</small>':'')+(id===122?'<small>Add a third item with a date such as 2027-03-01 to count down to it. Without a date the clock runs as a demo.</small>':'')+(id===22?'':'<div class="field"><label for="typeface">Typeface</label><input type="text" maxlength="56" id="typeface"><small>Use a font available on your website.</small></div>')+'<div id="photos"></div><p id="message" role="alert" class="statusline"></p><div class="actions"><button class="primary" id="applyContent">Apply changes</button></div></form>')
 if($('typeface'))$('typeface').value=state.font
 let pending=0
 function addItem(value,url){
  let row=document.createElement('div'),i=$('items').childElementCount+1
  if(!links)row.style.gridTemplateColumns='1fr'
  row.innerHTML='<input aria-label="Text '+i+'" type="text" maxlength="'+(many?26:52)+'" required pattern="[^\\|]+" placeholder="Text '+i+'">'+(links?'<input aria-label="Destination '+i+'" type="text" maxlength="500" placeholder="/projects">':'')
  if(id>=580&&id<640){
   const fields=id<600?['Action','Brand','Tagline','Edition','Specimen']:['Option 1','Option 2','Option 3','Heading','Detail 1','Detail 2','Detail 3']
   row.firstElementChild.setAttribute('aria-label',fields[i-1]||'Text '+i)
   if(i>(id<600?1:3)){row.lastElementChild.hidden=true;row.style.gridTemplateColumns='1fr'}
  }
  if(stats&&statFields[i-1]){
   const label=statFields[i-1]
   row.firstElementChild.setAttribute('aria-label',label)
   row.firstElementChild.placeholder=label
   row.firstElementChild.required=i===1
  }
  row.firstElementChild.value=value;if(links)row.lastElementChild.value=url||''
  $('items').append(row)
 }
 function photoFields(){
  if(!photos)return
  $('photos').replaceChildren()
  for(let i=0;i<(id===394?$("items").childElementCount:(id>=280&&id<300)||[8,9,10,48,49,50,16,500,509,513,518].includes(id)?2:[55,57].includes(id)?5:id===227?Math.max(0,$('items').childElementCount-1):[19,24,127].includes(id)?$('items').childElementCount:1);i++){
   let field=document.createElement('div')
   field.innerHTML='<div class="row"><label for="upload'+i+'">'+(id===127?'Photo ':id>=94&&id<=99?'Logo ':id>=88&&id<=93?'Screenshot ':'Image ')+''+(i+1)+'</label><button class="action" type="button">Remove</button></div><input id="upload'+i+'" type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml">'
   let b=field.querySelector('button'),input=field.querySelector('input');b.hidden=!images[i]
   b.onclick=()=>{images[i]='';input.value='';b.hidden=true}
   input.onchange=async()=>{if(!input.files[0])return;pending++;$('applyContent').disabled=true
    try{let pic=await encodeFile(input.files[0]);images[i]=pic.toDataURL('image/webp',.88);b.hidden=false;$('message').textContent='Image ready. Apply to preview.'}catch(e){$('message').textContent=e.message}finally{pending--;if($('applyContent'))$('applyContent').disabled=pending>0}
   };$('photos').append(field)
  }
 }
 if(id!==22)fields.forEach((v,i)=>addItem(v,state.urls[i]))
 photoFields()
 if(many){
  $('addItem').onclick=()=>{if($('items').childElementCount<(id===24?5:6)){addItem('');photoFields()}else $('message').textContent='This layout is full.'}
  $('removeItem').onclick=()=>{if($('items').childElementCount>2){$('items').lastChild.remove();photoFields()}}
 }
 $('content').onsubmit=e=>{
  e.preventDefault()
  const rows=[...$('items').children],urls=links?rows.map(r=>r.lastElementChild.value.trim()):[],values=rows.map(r=>r.firstElementChild.value.trim())
  if(!urls.every(fileURL)||values.some((x,i)=>(!x&&(!stats||i===0))||x.includes('|'))){$('message').textContent='Check that labels have text, contain no | character, and each link uses a supported destination.';return}
  let font=$('typeface')?.value.replace(/[^\w -]/g,'').trim()||'Inter'
  apply({text:values.join('|'),urls,font,images:Array.from(images.slice(0,$('photos').childElementCount),v=>v||'')});$('dialog').close()
 }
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
// Optional motion tokens in an export: a :root rule for pages, a comment for modules. `tokens` is a personality name, or '' for all four.
// The Lissome settings block is never touched, so the file re-imports exactly as before.
function tokenBlock(tokens,format){return tokenSnippet(format,motionCSS(tokens||undefined))}
function output(c,format='embed',bg=true,tokens){
 let title=presets[c.id][0],back=bg?'radial-gradient(ellipse at center,'+c.tint+'32,transparent 74%),#131317':'transparent',full=format==='html',story=c.motion===3
 if(format==='json')return JSON.stringify(toSpec(c),null,2)
 const settings='// Lissome settings — edit the JSON below or copy it into Lissome.\nconst lissomeSettings = '+serial({spec:'forma/1',kind:'template',template:c})+';\n// End Lissome settings\n'
 let bundle=[usesMesh,samplePath,usesMesh(c.id)?Forma:studioSource([c.id]),mountTemplate].map(fn=>fn.toString()).join('\n')
 if(format==='module')return (tokens===undefined?'':tokenBlock(tokens,format))+settings+'// Call mount(canvas) in a sized container. Call the returned .destroy() on unmount.\n// Poster: a tint gradient shows until the first frame (poster:\"css background\" to change, poster:false to skip).\n// Pause button: mount(canvas,{controls:"#slot"}) places it, controls:false hides it (then call canvas.forma.set({paused}) yourself).\n// Style it with --forma-pause-bg, -ink, -border, -radius, -font, -focus, -right, -bottom and -z.\nexport const preset=lissomeSettings.template;\nexport function mount(canvas,overrides={}){return mountTemplate(canvas,{...preset,...overrides})}\n'+bundle
 let block='<div style="width:100%;position:relative;'+(story?'height:300vh;':'')+'"><div style="width:100%;height:'+(full||story?'100dvh':'clamp(320px,60vh,840px)')+';'+(story?'position:sticky;top:0;':'')+'background:'+back+'">'+
 '<canvas aria-label="'+escapeText(c.text||title)+'"></canvas>\n<script>\n(()=>{\n'+settings+bundle+'\nmountTemplate(document.currentScript.previousElementSibling,lissomeSettings.template);\n})();\n<\/script>\n</div></div>'
 if(!full)return (tokens===undefined?'':tokenBlock(tokens,format))+block
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title>'+(tokens===undefined?'':tokenBlock(tokens,format))+'</head><body style="margin:0;'+(bg?'background:#131317':'')+'">'+block+'</body></html>'
}
function current(){if(recording)stopRecording();let c=engine.state();delete c.restart;return c}
$('export').onclick=()=>{
 let c=current(),format='embed',bg=true
 modal('Export '+presets[c.id][0],'<div class="tabs" id="formats"><button>Embed</button><button>HTML</button><button>Module</button><button>Preset</button><button>React</button></div><div class="row" id="bgrow"><label for="bg">Include background</label><button id="bg" role="switch" aria-label="Include background"></button></div><p id="note"></p><textarea id="code" aria-label="Exported code" spellcheck="false" readonly></textarea><div class="actions"><button class="action" id="copy">Copy code</button><button class="primary" id="download">Download embed code</button></div>')
 const tokenSettings=document.createElement('details')
 $('inside').append(tokenSettings)
 mountTokenPanel(tokenSettings,motionChoice?.name)
 const tokenRow=document.createElement('div');tokenRow.className='row'
 tokenRow.innerHTML='<label for="tokenInclude">Include motion tokens in this export</label><button id="tokenInclude" role="switch" aria-checked="false" aria-label="Include motion tokens in this export"></button>'
 $('inside').append(tokenRow)
 const tokenOn=()=>$('tokenInclude').getAttribute('aria-checked')==='true',tokenName=()=>tokenSettings.querySelector('[data-token-personality]').value
 $('tokenInclude').onclick=()=>{$('tokenInclude').setAttribute('aria-checked',!tokenOn());update()}
 tokenSettings.addEventListener('change',()=>{if(tokenOn())update()})
 async function poster(){
  const blob=await engine.poster()
  if(!blob||c.opacity==null||c.opacity===1)return blob
  const image=await createImageBitmap(blob)
  const canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  const ctx=canvas.getContext('2d')
  ctx.globalAlpha=c.opacity;ctx.drawImage(image,0,0);image.close()
  return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 }
 const still=document.createElement('button')
 still.className='action';still.textContent='Download PNG poster'
 still.onclick=async()=>{const a=document.createElement('a'),blob=await poster().catch(()=>null);if(!blob){still.textContent='Try again';return}window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:'png',action:'download',surface:'library'});a.href=URL.createObjectURL(blob);a.download=slug(presets[c.id][0])+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 $('inside').append(still)
 // Practical exports: 1200x630 social card from the live frame, and a favicon in the template colour (see social.js).
 const saveBlob=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 const card=document.createElement('button')
 card.className='action';card.textContent='Download social card (1200×630)'
 card.onclick=async()=>{
  try{
   const frame=await poster(),href=frame?await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(frame)}):''
   const svg=socialCardSvg({title:presets[c.id][0],subtitle:c.text||'',tint:/^#[0-9a-f]{6}$/i.test(c.tint)?c.tint:'#a886ff',imageHref:/^data:image\/png;base64,/.test(href)?href:'',credit:LissomePro.socialCredit()})
   const img=new Image();await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})
   const cv=document.createElement('canvas');cv.width=1200;cv.height=630;cv.getContext('2d').drawImage(img,0,0,1200,630)
   const blob=await new Promise(ok=>cv.toBlob(ok,'image/png'));if(!blob)throw Error('no blob')
   saveBlob(blob,slug(presets[c.id][0])+'-social.png');card.textContent='Download social card (1200×630)'
  }catch{card.textContent='Try again'}
 }
 const fav=document.createElement('button')
 fav.className='action';fav.textContent='Download animated favicon'
 fav.onclick=()=>{const tint=/^#[0-9a-f]{6}$/i.test(c.tint)?c.tint:'#a886ff';saveBlob(new Blob([faviconSvg({tint,animated:true})],{type:'image/svg+xml'}),'favicon.svg')}
 const touch=document.createElement('button')
 touch.className='action';touch.textContent='Download favicon PNG (180)'
 touch.onclick=()=>{const tint=/^#[0-9a-f]{6}$/i.test(c.tint)?c.tint:'#a886ff';saveBlob(new Blob([encodePng(faviconPixels(180,tint,true),180)],{type:'image/png'}),'apple-touch-icon.png')}
 $('inside').append(card,fav,touch)
 addExtras(c)
 const downloadNames={embed:'embed code',html:'complete page',module:'JavaScript module',json:'editable preset',react:'React component',
  webflow:'Webflow embed',vue:'Vue component',svelte:'Svelte component',framer:'Framer component',wordpress:'WordPress block',shopify:'Shopify section'}
 const formats=['embed','html','module','json','react',...Object.keys(platformFormats)]
 for(const [name] of Object.values(platformFormats)){
  const button=document.createElement('button')
  button.textContent=name
  $('formats').append(button)
 }
 $('note').setAttribute('aria-live','polite')
 $('note').insertAdjacentHTML('afterend','<div id="proLock" aria-live="polite"></div>')
 function update(){
  let i=formats.indexOf(format)
  Array.from($('formats').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('bgrow').hidden=i===2||i===3;$('bg').setAttribute('aria-checked',bg)
  const platform=platformFormats[format]
  const tokens=tokenOn()&&format!=='json'?tokenName():undefined
  if(platform){
   const runtime=[usesMesh,samplePath,usesMesh(c.id)?Forma:studioSource([c.id]),mountTemplate].map(fn=>fn.toString()).join('\n')
   $('code').value=platformExport(format,c,runtime,presets[c.id][0],bg,tokens===undefined?undefined:motionCSS(tokens||undefined))
  }else $('code').value=format==='react'?reactCode(c,bg,tokens):output(c,format,bg,tokens)
  tokenRow.hidden=format==='json'
  $('code').value=LissomePro.applyCredit($('code').value,format)
  // A Pro template previews freely; its code needs a licence once licensing is live. The preset JSON is a save file and stays open.
  const held=format!=='json'&&LissomePro.locked()&&LissomePro.tierOfId(c.id)==='pro'
  if(held)$('code').value=''
  $('code').hidden=held;$('copy').disabled=$('download').disabled=held
  $('proLock').innerHTML=held?LissomeProLock.note(presets[c.id][0]):''
  $('copy').textContent='Copy code'
  $('download').textContent='Download '+(downloadNames[format]||platform[0])
  const help=platform?platform[2]:['Paste into a page that allows inline scripts.','Open this complete page directly in a browser.','Import mount and call mount(canvas) in a sized container. Call .destroy() on unmount.'+(c.motion===3?' Set the outer wrapper to 300vh and the inner one to sticky, top 0.':''),'Import this editable preset from Studio tools on another device.','Save as LissomeMotion.jsx and render <LissomeMotion />. React is the only dependency.'][i]
  $('note').textContent=help+(format==='webflow'&&$('code').value.length>50000?' Large embed. Host the module separately if the editor rejects it.':'')+(c.paused?' This version starts paused.':'')+(LissomePro.creditNote(format)?' '+LissomePro.creditNote(format):'')+(c.images.some(Boolean)?' Your images are embedded.':'')
 }
 Array.from($('formats').children).forEach((b,j)=>b.onclick=()=>{format=formats[j];update()})
 $('bg').onclick=()=>{bg=!bg;update()};update()
 $('copy').onclick=async()=>{window.LissomeAnalytics&&LissomeAnalytics.track('export',{format,action:'copy',surface:'library'});let field=$('code'),button=$('copy');try{await navigator.clipboard.writeText(field.value);button.textContent='Copied'}catch{field.select();button.textContent=document.execCommand('copy')?'Copied':'Select and copy'}window.lissomeCue?.(button.textContent==='Copied'?'Success':'Error')}
 $('download').onclick=()=>{window.LissomeAnalytics&&LissomeAnalytics.track('export',{format,action:'download',surface:'library'});let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('code').value],{type:platformFormats[format]?'text/plain':format==='json'?'application/json':format==='module'?'text/javascript':'text/html'}));a.download=(['vue','svelte','framer','react'].includes(format)?'Lissome'+presets[c.id][0].replace(/[^a-zA-Z0-9]/g,''):format==='json'?slug(presets[c.id][0]):'lissome-'+slug(presets[c.id][0]))+(format==='react'?'.jsx':platformFormats[format]?'.'+platformFormats[format][1]:format==='json'?'.forma.json':format==='module'?'.mjs':format==='embed'?'.embed.html':'.html');a.click();window.lissomeCue?.('Tap');setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
}
function validate(c){
 if(!c||!Number.isInteger(c.id)||!presets[c.id])throw Error()
 const p=setup(c.id)
 for(const [key,limit] of Object.entries({density:100,radius:100,finish:40,grain:100,angle:180,sheen:100,rig:5,travel:100})){
  if(c[key]===undefined)c[key]=p[key]
  if(key==="density"&&c[key]<10)throw Error()
  if(!Number.isInteger(c[key])||c[key]<0||c[key]>limit)throw Error()
 }
 if(c.frameCap===undefined)c.frameCap=0;if(![0,15,24,30,60].includes(c.frameCap))throw Error()
 for(let key of Object.keys(p))if(typeof c[key]!==typeof p[key])throw Error()
 if(!/^#[0-9a-f]{6}$/i.test(c.tint)||!/^[- A-Za-z0-9_]{1,56}$/.test(c.font)||c.text.length>250||!Array.isArray(c.images)||c.images.length>7||!c.images.every(v=>typeof v==='string'&&(!v||/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(v)))||!Array.isArray(c.urls)||!c.urls.every(v=>typeof v==='string'&&fileURL(v))||!Array.isArray(c.track)||c.track.length>800||!c.track.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))throw Error()
 for(let [k,a,b] of [['material',0,2],['physics',0,7],['motion',0,3],['quality',.4,1.5],['damping',0,100],['detail',0,100],['speed',.1,2.5],['scale',40,160],['blend',0,100]])if(!Number.isFinite(c[k])||c[k]<a||c[k]>b)throw Error()
 if(![c.material,c.physics,c.motion].every(Number.isInteger))throw Error()
 for(let k in p)p[k]=c[k]
 for(const [k,a,b] of [['opacity',.1,1],['tracking',-5,30],['weight',300,900]])if(c[k]!==undefined){if(!Number.isFinite(c[k])||c[k]<a||c[k]>b)throw Error();p[k]=c[k]}
 for(let k of ['time','rx','ry','scroll'])if(Number.isFinite(c[k]))p[k]=c[k]
 if(c.model){if(!usesMesh(c.id))throw Error();p.model=checkedModel(c.model)}
 if(c.shape!==undefined){if(!usesMesh(c.id)||!['sphere','cube','torus','cylinder','cone'].includes(c.shape))throw Error();if(!c.model)p.shape=c.shape}
 if(Number.isFinite(c.morph)&&!c.model)p.morph=Math.max(0,Math.min(1,c.morph))
 return p
}
function importPreset(){
 modal('Import a preset','<label for="uploadPreset">Select a Lissome preset file (.forma.json)</label><input type="file" id="uploadPreset" accept="application/json,.json"><p id="status" role="status"></p>')
 $('uploadPreset').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  try{if(f.size>23000000)throw Error();let doc=toSpec(JSON.parse(await f.text()));if(doc.kind!=='template'){$('status').textContent='This file is a '+(doc.kind==='scene'?'scene. Import it in Composer or the page builder.':'page. Import it in the page builder.');return}let o=fromSpec(doc).template;o.paused||=reduced.matches;loadPreset(o);$('dialog').close();notify('Preset imported')}catch{$('status').textContent='Choose a valid Lissome preset (.forma.json) under 23 MB.'}
 }
}
function webPreview(){
 let c=current()
 modal('Website preview','<div class="row wraprow"><div class="select"><select aria-label="Layout" id="layout"><option>Split hero</option><option>Backdrop</option><option>Component</option></select></div><div class="select"><select id="width" aria-label="Width"><option value="100%">Desktop</option><option value="768px">Tablet</option><option value="390px">Phone</option></select></div><button class="action" id="theme">Light page</button></div><iframe title="Sample website" sandbox="allow-scripts" id="website"></iframe><div class="row"><input aria-label="Example headline" type="text" id="headline" value="Made to move." maxlength="64"></div>',true)
 let light=false
 function render(){
  let layout=$('layout').selectedIndex,name=escapeText($('headline').value),base=output({...c,urls:[]},'embed',false)
  $('website').style.maxWidth=$('width').value
  $('website').srcdoc='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;background:'+(light?'#f6f5f2;color:#121216':'#111115;color:#fff')+';font-family:"'+c.font+'",Arial,sans-serif}header{display:flex;justify-content:space-between;padding:24px 6vw;border-bottom:1px solid #8884}main{min-height:84vh;display:grid;align-items:center;position:relative;grid-template-columns:'+(layout?'1fr':'42% 58%')+'}h1{font-size:clamp(45px,7vw,105px);line-height:.96;letter-spacing:-.07em;margin:0 0 24px;overflow-wrap:anywhere}section{padding:5vw 6vw;z-index:1;pointer-events:none}p{max-width:32ch;line-height:1.55}b{display:inline-block;border:1px solid currentColor;padding:11px 18px;border-radius:30px}article{min-width:0;'+(layout===1?'position:absolute;inset:0;opacity:.68;overflow:hidden':'')+'}article>div>div{height:82vh!important}footer{padding:8vw 6vw;border-top:1px solid #8884}@media(max-width:600px){main{grid-template-columns:1fr}article>div>div{height:55vh!important}section{padding-top:46px}}</style></head><body><header><strong>North Studio</strong><span>Work &nbsp; / &nbsp; Contact</span></header><main>'+(layout===2?'':'<section><h1>'+name+'</h1><p>Independent design and creative development.</p><b>Selected work</b></section>')+'<article>'+base+'</article></main><footer>Selected work</footer></body></html>'
 }
 $('layout').onchange=render;$('width').onchange=()=>{$('website').style.maxWidth=$('width').value}
 $('theme').onclick=()=>{light=!light;$('theme').textContent=light?'Dark page':'Light page';render()}
 $('headline').onchange=render;render()
}
$('web').onclick=webPreview
function performancePanel(){
 modal('Performance','<p>Measured on this browser. Quality changes the render resolution and follows the scene into your export.</p><div class="row"><label for="quality">Render quality</label><div class="select"><select id="quality"><option value="1">Full</option><option value="0.75">Balanced</option><option value="0.5">Low power</option></select></div></div><div class="row"><label for="cap">Frame cap</label><div class="select"><select id="cap"><option value="0">Automatic</option><option value="60">60 fps</option><option value="30">30 fps</option><option value="24">24 fps</option><option value="15">15 fps</option></select></div></div><div class="row"><div><small>Draw rate</small><span class="metric" id="fps"></span></div><div><small>Render size</small><span class="metric" id="size"></span></div></div><small>Frame rate depends on this device and browser. Frame caps approximate slower playback. They cannot emulate a specific phone GPU.</small><div class="actions"><button class="primary" id="layoutTest">Test screen sizes</button></div>')
 $('cap').value=state.frameCap;$('cap').onchange=()=>apply({frameCap:+$('cap').value})
 $('quality').value=state.quality;$('quality').onchange=()=>apply({quality:+$('quality').value})
 function update(){let el=$('scene');if(!$('fps'))return;$('fps').textContent=state.paused?'Paused':stats.fps+' fps';$('size').textContent=el.width+' × '+el.height}
 update();clearInterval(metricTimer);metricTimer=setInterval(update,750);$('layoutTest').onclick=()=>{clearInterval(metricTimer);webPreview()}
}
function brand(){
 modal('Import brand style','<p>Choose a logo, screenshot, HTML or CSS file, or paste site styles. Files stay in your browser.</p><input type="file" id="brandFile" accept="image/png,image/jpeg,image/webp,.css,.html,.htm,.txt"><textarea id="brandText" placeholder="Paste HTML or CSS with hex or RGB colours and font-family declarations" aria-label="Site styles"></textarea><div class="actions"><button class="action" id="scan">Extract colours</button></div><div id="brandColours"></div><div class="field"><label for="brandFont">Font family</label><input id="brandFont" type="text" maxlength="55"></div><p class="statusline" id="msg"></p><div class="actions"><button class="primary" id="paint">Apply and keep style</button></div>')
 let pick=state.tint
 $('brandFont').value=state.font
 const rgb=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')
 function palette(values){
  let totals=new Map();values.forEach(v=>totals.set(v,(totals.get(v)||0)+1))
  let options=[...totals].sort((a,b)=>b[1]-a[1]).map(a=>a[0]).slice(0,12)
  $('brandColours').replaceChildren()
  $('msg').textContent=options.length?'Choose a colour. Your website must supply the selected font.':'No colours detected. Paste hex values or RGB colours.'
  if(!options.length)return
  for(let v of options){
   let b=document.createElement('button');b.ariaLabel=b.title=v;b.className='swatch';b.style.setProperty('--sw',v)
   b.onclick=()=>{pick=v;for(let el of $('brandColours').children)el.setAttribute('aria-pressed',el===b);$('msg').textContent=v.toUpperCase()+' selected. Fonts must be available on the target site.'}
   $('brandColours').append(b)
  }
  $('brandColours').firstChild.click()
 }
 function scan(s){
  let a=[...s.matchAll(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(v=>'#'+(v[1].length===3?v[1].split('').map(x=>x+x).join(''):v[1].slice(0,6)).toLowerCase())
  for(let v of s.matchAll(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/gi))a.push(rgb(v.slice(1,4).map(Number)))
  let name=s.match(/font-family\s*:\s*['"]?([\w -]+)/i)?.[1]?.trim()
  if(name)$('brandFont').value=name.slice(0,52);palette(a)
 }
 $('scan').onclick=()=>scan($('brandText').value)
 $('brandFile').onchange=async e=>{
  let file=e.target.files[0];if(!file)return
  try{
   if(file.type.startsWith('image/')){
    let pic=await encodeFile(file,110),d=pic.getContext('2d').getImageData(0,0,pic.width,pic.height).data,a=[]
    for(let i=0;i<d.length;i+=4)if(d[i+3]>175)a.push(rgb([d[i],d[i+1],d[i+2]].map(n=>Math.round(n/17)*17)))
    palette(a)
   }else scan(await file.slice(0,1500000).text())
  }catch{$('msg').textContent='Unable to read this file.'}
 }
 $('paint').onclick=()=>{keep=true;apply({tint:pick,font:$('brandFont').value.replace(/[^\w -]/g,'').trim()||'Inter'});$('dialog').close();notify('Brand style applied. Keep style is on.')}
}
function interpret(input){
 const s=input.toLowerCase(),themes={purple:'#a886ff',violet:'#9849ff',lavender:'#bba6ff',green:'#81db8f',red:'#ff515d',mint:'#58f3d5',gold:'#ffc055',silver:'#dde1ec',white:'#ffffff',blue:'#639bff',pink:'#ff77ac',orange:'#ff903d',black:'#151521',teal:'#31c6b1',cyan:'#47faff',yellow:'#f4ed70'}
 const ids=[/knot|chrome loop/,/helix|coil/,/tidal|wave|sea/,/ribbon|bloom|flower/,/orbit|gyroscope/,/type|heading|word|typography/,/glyph|scatter/,/cascade|letter/,/portal|iris/,/fold/,/dissolve|pixel/,/magnetic|button|cta/,/mesh|elastic/,/spotlight/,/lens|exploded/,/showcase|product/,/compare|before/,/depth journey|storytelling/,/assembly|assemble/,/stacked cards|chapters/,/aurora|northern lights/,/oil|hologram/,/ripple|glass|water/,/menu|navigation/,/carousel|deck/,/globe|world/,/ridge|mountain|landscape/,/star|space|tunnel/,/room|corridor/]
 let id=presets.findIndex(v=>s.includes(v[0].toLowerCase()))
 if(id<0)id=ids.findIndex(v=>v.test(s))
 let c=id<0||state.id===id?{...state}:defaults(id)
 c.tint=s.match(/#[a-f0-9]{6}\b/)?.[0]||Object.entries(themes).find(([n])=>s.includes(n))?.[1]||c.tint
 if(/satin|matte|soft finish/.test(s))c.material=1
 if(/chrome|metal|gloss/.test(s))c.material=0
 if(/wire|outline/.test(s))c.material=2
 if(/slow|calm|gentle/.test(s))c.speed=.5
 if(/fast|rapid|energetic/.test(s))c.speed=1.9
 if(/spin|rotate/.test(s))c.motion=1
 if(/pulse|breath/.test(s))c.motion=2
 if(/float|drift/.test(s))c.motion=0
 if(/scroll/.test(s))c.motion=3
 if(/large|bigger|oversized/.test(s))c.scale=134
 if(/small|smaller|tiny/.test(s))c.scale=75
 if(/reverse|backwards/.test(s))c.reverse=true
 let b=['drift','spring','wave motion','twist','orbit motion','magnetism','bounce','vortex'].findIndex(n=>s.includes(n))
 if(b>=0){c.physics=b;c.blend=75}
 let words=input.match(/["“]([^"”]{1,48})["”]/)?.[1]
 if(words&&c.text)c.text=words
 return c
}
async function director(){
 modal('Art director','<label for="brief">Describe your scene</label><textarea id="brief" maxlength="400" placeholder="A slow gold knot with a spring motion"></textarea><div class="suggestions" id="ideas"></div><p id="mode" class="statusline">Local keyword mode</p><div class="actions"><button class="primary" id="generate">Apply direction</button></div>')
 for(let text of ['Slow gold knot with spring','Mint glyph storm “NOVA”','Purple orbit menu','Blue satin ribbon with a pulse']){
  let b=document.createElement('button');b.textContent=text;b.onclick=()=>$('brief').value=text;$('ideas').append(b)
 }
 let ready=false,mode=$('mode')
 $('generate').onclick=async()=>{
  let input=$('brief').value.trim();if(!input)return $('brief').focus()
  let c=interpret(input),ai=false,session
  $('generate').disabled=true
  if(ready){
   try{
    mode.textContent='Generating on this device…'
    session=await LanguageModel.create()
    let raw=await session.prompt('Choose one preset and settings. Reply with one plain JSON object only. Fields id (integer), tint (#rrggbb), speed (0.1 to 2.5), material (0 chrome, 1 satin, 2 wire), motion (0 float, 1 spin, 2 pulse, 3 scroll), physics (0 drift, 1 spring, 2 wave, 3 twist, 4 orbit, 5 magnet, 6 bounce, 7 vortex), blend (0 to 100). Presets: '+presets.map(([n],i)=>i+' '+n).join(', ')+'. Request: '+input)
    let obj=JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1))
    let next=obj.id===c.id?{...c}:defaults(obj.id)
    for(let k of ['speed','tint','material','motion','physics','blend'])if(obj[k]!=null)next[k]=obj[k]
    if(next.text&&c.text)next.text=c.text
    c=validate(next);ai=true
   }catch{}finally{session?.destroy()}
  }
  if(!mode.isConnected)return
  if(JSON.stringify(c)===JSON.stringify(state)){mode.textContent='No settings changed. Try a template name, colour, speed or motion.';$('generate').disabled=false;return}
  loadPreset(c);$('dialog').close();notify((ai?'On-device AI':'Local keyword mode')+' · '+presets[c.id][0])
 }
 try{ready=typeof LanguageModel!=='undefined'&&await LanguageModel.availability()==='available'}catch{}
 mode.textContent=ready?'On-device AI available. No prompt leaves your browser.':'Local keyword mode. Try a template name, hex colour, speed, finish or quoted text. On-device AI needs a browser with a ready model.'
}
$('guide').onclick=()=>modal('Using Lissome','<p><b>Pick a collection.</b> Browse all '+presets.length+' templates or choose a category. Where available, Edit content changes text, images and links. Separate images can be set for each transition.</p><p><b>Material Lab.</b> Choose a finish for Liquid Knot, Helix Stack, Ribbon Bloom Orbital Core or any sculpture. Adjust the pattern and highlights under Surface controls in Motion mixer. The swatches use your current tint. Selecting a base style borrows its finish on compatible surfaces.</p><p><b>Remix settings.</b> Lock motion, finish or camera before remixing. Use Apply with the same seed and object to repeat the unlocked choices. Camera movements affect the 3D objects, sculptures and particle systems.</p><p><b>Motion mixer.</b> Choose a component, borrow physics, then select a finish. Switch back to Customise for colour and speed. Keep style carries the mix across template changes.</p><p><b>Direct the motion.</b> The circle beside full screen records up to 12 seconds of rotation or pointer movement. Switch components in the mixer to transfer your path. Click again to stop. It stores a reusable path, without video or clicks. Recording switches scroll scenes to timed playback.</p><p><b>Interact.</b> Drag a shape, click a transition or scroll over a story. Restart restores automatic transitions. Set destinations for menus and buttons. Arrow keys select links and Enter opens them on export.</p><p><b>Reuse.</b> Save a named preset in this browser or export JSON for another device. Embed includes a self-contained script. Module is for JavaScript projects. In scroll mode, the HTML export supplies its own sticky section.</p><p><b>Accessibility.</b> Motion starts paused for visitors who prefer reduced motion. Keep essential navigation and headings in your page HTML as well.</p>')
$('tools').onclick=()=>{
 modal('Studio tools','<div id="toolList"></div>')
 for(let [key,name,help,run] of [
 ['wand','Art director','Describe a look in plain English.',director],
 ['palette','Brand importer','Extract colours and type from files or code.',brand],
 ['record','Motion recorder','Capture and replay your pointer or rotation.',()=>{$('dialog').close();record()}],
 ['monitor','Website preview','Test the scene inside a responsive page.',webPreview],
 ['gauge','Performance','Measure frame rate and set render quality.',performancePanel],
 ['code','Developer registry','Get the current module or the full JSON catalogue.',developerRegistry],
 ['grid','Page builder','Stack scenes and sync brand colours.',()=>location.href='builder.html'],
 ['code','Download all '+presets.length,'Get every original template for offline use.',downloadPack],
 ['import','Import preset','Load a reusable Lissome JSON file.',importPreset],
 ['book','Guide','Learn the controls and export options.',$('guide').onclick]]){
  let b=document.createElement('button');b.className='tool';b.innerHTML=icon(key)+'<span><b>'+name+'</b>'+help+'</span>';b.onclick=run;$('toolList').append(b)
 }
}
function developerRegistry(){
 const name=slug(presets[state.id][0]),file=name+'.mjs'
 modal('Developer registry','<p>Download the original module for <b>'+escapeText(presets[state.id][0])+'</b>. For your custom mix use Export code and choose Module.</p><div class="row"><a class="action" href="registry/'+file+'" download>Get module</a><a class="action" href="registry.json" download>Get registry</a></div><p>Place the module beside your page and give the canvas a sized parent.</p><textarea id="example" aria-label="Module example" readonly></textarea><p>The JSON catalogue lists all '+presets.length+' templates. Resolve file paths relative to the catalogue URL.</p>')
 $('example').value="import { mount } from './"+file+"'\nconst scene = mount(document.querySelector('canvas'))\n// On unmount, call scene.destroy()"
}
function downloadPack(){
 modal('Download all templates','<p>All '+presets.length+' original templates, with an offline gallery, HTML pages, embed snippets, JavaScript modules and editable JSON presets.</p><p>Use Export code for your current mix or saved designs.</p><div class="actions"><a class="primary" style="display:flex;align-items:center;text-decoration:none" href="https://github.com/SullysStudios/FORMA-Web-assets/releases/download/downloads/Lissome-Templates.zip" rel="noopener">Download ZIP</a></div>')
}

$('sendScene').onclick=()=>{try{sessionStorage.setItem('forma-transfer',JSON.stringify(current()));location.href='composer.html'}catch{alert('This effect is too large to transfer. Export a JSON preset and import it from the composer.')}}

function reactCode(c,bg,tokens){
 const outer=c.motion===3?{height:'300vh',position:'relative'}:{position:'relative'}
 const inner=c.motion===3?{height:'100dvh',position:'sticky',top:0}:{height:'clamp(320px,60vh,840px)'}
 if(bg)inner.background='radial-gradient(ellipse at center,'+c.tint+'32,transparent 74%),#131317'
 return `"use client";
import { createElement, useEffect, useRef } from "react";
${output(c,'module',false,tokens)}
export default function LissomeMotion(){
 const host=useRef(null)
 useEffect(()=>{
  const canvas=document.createElement("canvas")
  canvas.setAttribute("aria-label",${serial(c.text||presets[c.id][0])})
  host.current.appendChild(canvas)
  const effect=mount(canvas)
  return ()=>{ effect.destroy();canvas.remove() }
 },[])
 return createElement("div",{style:${serial(outer)}},createElement("div",{ref:host,style:${serial(inner)}}))
}`
}
const mixKeys=['tint','material','speed','motion','physics','blend','scale','detail','finish','density','radius','grain','angle','sheen','rig','travel','damping','reverse','interactive']
function mixURL(c){
 const url=new URL('library.html',location.href),params=new URLSearchParams()
 for(const key of mixKeys)params.set(key,String(c[key]))
 if(c.shape)params.set('shape',c.shape)
 if(c.opacity!=null)params.set('opacity',String(c.opacity))
 url.hash=slug(presets[c.id][0])+'?'+params.toString()
 return url.href
}
function readMix(){
 const [name,q]=location.hash.slice(1).split('?')
 if(!q)return
 const id=presets.findIndex(([n])=>slug(n)===name)
 if(id<0)return
 const config=defaults(id),params=new URLSearchParams(q)
 try{
  for(const key of mixKeys)if(params.has(key)){
   const v=params.get(key)
   config[key]=typeof config[key]==='number'?Number(v):typeof config[key]==='boolean'?v==='true':v
  }
  if(params.has('shape'))config.shape=params.get('shape')
  if(params.has('opacity'))config.opacity=Number(params.get('opacity'))
  loadPreset(validate(config))
  history.replaceState(null,'',mixURL(config))
 }catch{notify('Invalid mix. Using the original template.')}
}
window.addEventListener('hashchange',readMix)
readMix()
function addExtras(c){
 const box=document.createElement('div')
 box.innerHTML='<div class="actions"><button class="action" id="mixLink">Copy mix link</button><button class="action" id="videoOpen">Video or GIF</button></div><input id="mixAddress" aria-label="Mix URL" readonly><small>Links share style and motion only. Text, URLs, recordings and uploads stay private.</small>'
 $('inside').append(box)
 $('mixAddress').value=mixURL(c)
 $('mixLink').onclick=async e=>{
  const b=e.currentTarget,url=mixURL(c)
  try{await navigator.clipboard.writeText(url);b.textContent='Link copied'}catch{$('mixAddress').select();b.textContent='Select and copy'}
 }
 $('videoOpen').onclick=()=>videoMenu(c)
}

function videoMenu(config){
 const formats=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp9','video/webm']
 const mime=window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&formats.find(m=>MediaRecorder.isTypeSupported(m))

 const ext=mime?.includes('mp4')?'mp4':'webm'
 modal('Export motion','<label>Format<select id="outputV">'+(mime?'<option value="video">'+ext.toUpperCase()+' · 30 fps target</option>':'')+'<option value="gif">Animated GIF · 480 px · 12 fps</option></select></label><label>Playback<select id="loopV"><option value="normal">Original</option><option value="eight">Figure eight · seamless return</option></select></label><p>Keep this tab visible. GIFs use a reduced colour palette.</p><label>Canvas<select id="ratioV"><option value="1080,1920">Vertical · 9:16</option><option value="1080,1080">Square · 1:1</option><option value="1920,1080">Landscape · 16:9</option><option value="600,200">Email banner · 600×200 GIF</option></select></label><label>Length (seconds)<select id="timeV"><option>3</option><option selected>6</option><option>10</option><option>15</option><option>30</option></select></label><canvas id="videoCanvas"></canvas><div class="actions"><button class="primary" id="startV">Record '+ext.toUpperCase()+'</button><a class="action" id="saveV" hidden>Download '+ext.toUpperCase()+'</a></div><p role="status" id="statusV"></p><textarea id="emailV" aria-label="Email HTML for the banner" readonly hidden rows="4" spellcheck="false"></textarea>')
 const view=$('videoCanvas'),ctx=view.getContext('2d'),ratio=$('ratioV'),duration=$('timeV'),button=$('startV'),save=$('saveV'),status=$('statusV'),source=document.createElement('canvas')
 save.addEventListener('click',()=>{window.LissomeAnalytics&&LissomeAnalytics.track('export',{format:/\.gif$/.test(save.download)?'gif':'video',action:'download',surface:'library'})})
 const mesh=usesMesh(config.id),format=$('outputV'),loop=$('loopV'),email=()=>ratio.value==='600,200',gif=()=>format.value==='gif'||email()
 let renderer,stream,recorder,url,raf,start=0,closed=false,failed=false
 source.style.cssText='position:fixed;left:-10000px;top:0;pointer-events:none'
 document.body.append(source)
 function size(){
  let [w,h]=ratio.value.split(',').map(Number)
  if(gif()&&!email()){const scale=480/Math.max(w,h);w=Math.round(w*scale);h=Math.round(h*scale)}
  view.width=w;view.height=h;view.style.width='auto'
  source.style.width=w+'px';source.style.height=h+'px'
  if(renderer)renderer.resize()
 }
 size()
 renderer=(mesh?Forma:Studio)(source,{...config,quality:1/Math.min(devicePixelRatio,2),paused:false,interactive:false,frameCap:0},{clock:true,force:true,preview:true,sample:samplePath})
 function paint(t){
  if(email()&&!recorder)t+=.75
  const progress=Math.min(1,t/+duration.value),now=performance.now()
  const eight=loop.value==='eight',angle=progress*Math.PI*2
  const phase=eight?(1-Math.cos(angle))/2:progress
  const time=eight?phase*duration.value/Math.PI:t
  if(mesh)renderer.seek(config.motion===3?phase*10:time,now)
  else renderer.seek(time,phase,now)
  ctx.fillStyle='#131317';ctx.fillRect(0,0,view.width,view.height)
  const w=view.width,h=view.height
  ctx.globalAlpha=config.opacity??1
  if(eight)ctx.drawImage(source,w*(.055*Math.sin(angle)-.06),h*(.035*Math.sin(2*angle)-.06),1.12*w,1.12*h)
  else ctx.drawImage(source,0,0,w,h)
  ctx.globalAlpha=1
 }
 function reset(){
  if(url)URL.revokeObjectURL(url)
  url=null;save.hidden=true;save.removeAttribute('href');$('emailV').hidden=true
  if(email())format.value='gif'
  button.textContent=gif()?'Create GIF':'Record '+ext.toUpperCase()
  save.textContent=gif()?'Download GIF':'Download '+ext.toUpperCase()
  status.textContent=!gif()&&ext==='webm'?'MP4 unavailable in this browser. Recording WebM instead.':''
  size();paint(0)
 }
 format.onchange=loop.onchange=ratio.onchange=duration.onchange=reset
 reset()
 function unlock(){
  stream?.getTracks().forEach(t=>t.stop())
  format.disabled=loop.disabled=ratio.disabled=duration.disabled=button.disabled=false
  button.textContent=gif()?'Create GIF':'Record '+ext.toUpperCase();recorder=null
 }
 function stop(){
  cancelAnimationFrame(raf)
  if(recorder?.state==='recording'){button.disabled=true;recorder.stop()}
 }
 function tick(now){
  const t=Math.max(0,(now-start)/1000)
  paint(t);status.textContent='Recording '+t.toFixed(1)+' / '+duration.value+' s'
  if(t>=+duration.value)stop()
  else raf=requestAnimationFrame(tick)
 }
 let rendering=false
 function makeGIF(){
  reset()
  const fps=email()?8:12,writer=gifWriter(view.width,view.height),frames=fps*Math.min(Number(duration.value),email()?6:30)
  rendering=true;button.textContent='Cancel'
  format.disabled=loop.disabled=ratio.disabled=duration.disabled=true
  let i=0
  function advance(){
   if(closed||!rendering)return
   try{
    paint(i/fps)
    writer.frame(ctx.getImageData(0,0,view.width,view.height).data,Math.round(100*(i+1)/fps)-Math.round(100*i/fps))
    status.textContent='Encoding frame '+(++i)+' of '+frames
    if(i<frames){raf=requestAnimationFrame(advance);return}
    const clip=writer.finish()
    save.href=url=URL.createObjectURL(clip);save.download=slug(presets[config.id][0])+'.gif'
    save.hidden=false;status.textContent='Ready · '+(clip.size/1e6).toFixed(2)+' MB'
    if(email()){
     const name=slug(presets[config.id][0])+'.gif',alt=escapeText(presets[config.id][0]+' motion banner')
     $('emailV').value='<a href="https://example.com"><img src="'+name+'" width="600" height="200" alt="'+alt+'" style="display:block;border:0;width:100%;max-width:600px;height:auto"></a>'
     $('emailV').hidden=false
     status.textContent+=(clip.size>1e6?' · Large for email: try 3 seconds. ':' · ')+'Upload the GIF and use the HTML below. Outlook desktop shows only the first frame, so put the message in the text around it.'
    }
   }catch{status.textContent='GIF failed. Try a shorter clip.'}
   rendering=false;unlock()
  }
  advance()
 }
 button.onclick=()=>{
  if(rendering){rendering=false;cancelAnimationFrame(raf);unlock();reset();return}
  if(gif())return makeGIF()
  if(recorder)return stop()
  try{
   reset();failed=false
   stream=view.captureStream(30)
   const parts=[]
   recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:10000000})
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   recorder.onerror=()=>{failed=true;cancelAnimationFrame(raf)}
   recorder.onstop=()=>{
    unlock()
    if(closed)return
    if(failed||!parts.length){status.textContent='Recording failed. Keep the tab visible and try again.';return}
    const clip=new Blob(parts,{type:mime})
    save.href=url=URL.createObjectURL(clip)
    save.download=slug(presets[config.id][0])+'.'+ext
    save.hidden=false;status.textContent='Ready · '+(clip.size/1e6).toFixed(2)+' MB'
   }
   recorder.start();start=performance.now();format.disabled=loop.disabled=ratio.disabled=duration.disabled=true
   button.textContent='Stop';raf=requestAnimationFrame(tick)
  }catch{unlock();status.textContent='This device could not start recording.'}
 }
 function hidden(){if(document.hidden&&recorder){failed=true;stop()}}
 document.addEventListener('visibilitychange',hidden)
 $('dialog').addEventListener('close',()=>{
  closed=true;stop();document.removeEventListener('visibilitychange',hidden)
  if(url)URL.revokeObjectURL(url)
  renderer.destroy();source.remove()
 },{once:true})
}
