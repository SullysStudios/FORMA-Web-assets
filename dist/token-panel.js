// Mount the same token export controls in the Style tab and the export dialog.
function tokenArtifact(format,name){
 const css=format==='css'
 return {
  source:css?motionCSS(name):JSON.stringify(motionTokens(name),null,2),
  filename:'lissome-motion'+(name?'-'+name:'')+(css?'.css':'.tokens.json'),
  type:css?'text/css':'application/json'
 }
}

function mountTokenPanel(host,initialName){
 host.classList.add('token-panel')
 host.innerHTML=`<summary>Motion tokens</summary>
  <div class="token-options">
   <label>Personality <select data-token-personality><option value="">All personalities</option></select></label>
   <label>Format <select data-token-format><option value="css">CSS custom properties</option><option value="dtcg">Design Tokens JSON</option></select></label>
  </div>
  <div class="token-preview" aria-hidden="true"><div></div></div>
  <button type="button" data-token-play></button>
  <textarea rows="6" readonly spellcheck="false" aria-label="Motion token source"></textarea>
  <div class="token-actions"><button type="button" data-token-copy>Copy tokens</button><button type="button" data-token-download>Download tokens</button></div>
  <div data-token-status role="status"></div>
  <div class="token-help">
   <h4>Use in your own CSS</h4>
   <pre tabindex="0" aria-label="CSS example"><code data-token-snippet></code></pre>
   <p>In the CSS file every duration drops to 1 ms when the visitor prefers reduced motion. The JSON keeps the full durations, so add your own reduced-motion rule when you use it.</p>
   <p>From a terminal, in a copy of the <a href="https://github.com/SullysStudios/FORMA-Web-assets">Lissome repository</a>: <code data-token-cli></code></p>
  </div>`
 const select=host.querySelector('[data-token-personality]')
 const format=host.querySelector('[data-token-format]')
 const source=host.querySelector('textarea')
 const status=host.querySelector('[data-token-status]')
 for(const [name,{label}] of Object.entries(personalities))select.add(new Option(label,name))
 let followPersonality=true
 const trackPreview=host.querySelector('.token-preview')
 const play=host.querySelector('[data-token-play]')
 let animation
 let artifact
 function refresh(){
  artifact=tokenArtifact(format.value,select.value||undefined)
  source.value=artifact.source
  const name=select.value||Object.keys(motionScale)[0]
  play.textContent='Preview '+personalities[name].label+' easing'
  animation?.cancel()
  status.textContent=''
  const scope=select.value||name
  host.querySelector('[data-token-snippet]').textContent='.card {\n  transition: transform\n    var(--forma-'+scope+'-duration-medium)\n    var(--forma-'+scope+'-easing);\n}'
  host.querySelector('[data-token-cli]').textContent='node bin/lissome.mjs tokens --format '+(format.value==='css'?'css':'dtcg')+(select.value?' --personality '+select.value:'')
 }
 function updatePersonality(name){
  if(!followPersonality)return
  if(artifact&&select.value===(name||''))return
  select.value=name||''
  refresh()
 }
 play.onclick=()=>{
  const tokens=motionScale[select.value||Object.keys(motionScale)[0]]
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const distance=trackPreview.clientWidth-trackPreview.firstElementChild.offsetWidth
  animation?.cancel()
  animation=trackPreview.firstElementChild.animate(
   [{transform:'translateX(0)'},{transform:'translateX('+distance+'px)'}],
   {duration:reduce?1:tokens.durations[1],easing:'cubic-bezier('+tokens.easing.join(', ')+')',fill:'forwards'}
  )
 }
 select.onchange=()=>{followPersonality=false;refresh()}
 format.onchange=refresh
 const track=action=>window.LissomeAnalytics?.track('export',{format:format.value==='css'?'tokens-css':'tokens-json',action,surface:'library'})
 host.querySelector('[data-token-copy]').onclick=async()=>{
  track('copy')
  try{
   await navigator.clipboard.writeText(artifact.source)
   status.textContent='Copied motion tokens.'
  }catch{
   source.focus()
   source.select()
   status.textContent='Use your browser’s Copy command to copy the selected tokens.'
  }
 }
 host.querySelector('[data-token-download]').onclick=()=>{
  track('download')
  const link=document.createElement('a')
  const url=URL.createObjectURL(new Blob([artifact.source],{type:artifact.type}))
  link.href=url
  link.download=artifact.filename
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 updatePersonality(initialName)
 return updatePersonality
}
