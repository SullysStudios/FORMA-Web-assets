// Bundle just this page and its one renderer, so file:// needs no module requests.
async function source(path){
 const response=await fetch(path)
 if(!response.ok)throw Error(path)
 return response.text()
}
async function bundledStyles(){
 const css=await source('brands/site.css')
 const response=await fetch('inter.woff2')
 if(!response.ok)throw Error('inter.woff2')
 const bytes=await response.arrayBuffer()
 const font=await new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(reader.error)
  reader.readAsDataURL(new Blob([bytes],{type:'font/woff2'}))
 })
 return css.replace('url(../inter.woff2)','url('+font+')')
}
for(const button of document.querySelectorAll('[data-site]')){
 button.onclick=async()=>{
  const {site,motion}=button.dataset,status=button.nextElementSibling
  button.disabled=true;status.textContent='Preparing HTML…'
  try{
   const [html,css,renderer]=await Promise.all([source('brands/'+site+'.html'),bundledStyles(),source('registry/'+motion+'.mjs')])
   const code=renderer.replace(/^export /gm,'')+`
customElements.define('forma-motion',class extends HTMLElement{
 connectedCallback(){
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-label',this.getAttribute('aria-label'))
  this.replaceChildren(canvas)
  this.style.position='relative'
  this.view=mount(canvas,JSON.parse(this.getAttribute('config')))
 }
 disconnectedCallback(){this.view?.destroy()}
})`
   const page=html.replace('<link rel="stylesheet" href="site.css">',()=>'<style>'+css+'</style>')
    .replace('<script defer src="../element.js"></script>',()=>'<script type="module">'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
   const a=document.createElement('a')
   a.download=site+'.html';a.href=URL.createObjectURL(new Blob([page],{type:'text/html'}));a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   status.textContent='HTML prepared'
  }catch{status.textContent='Download failed. Please retry.'}
  finally{button.disabled=false}
 }
}
