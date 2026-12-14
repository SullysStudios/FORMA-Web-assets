// Bundle just this page and its one renderer, so file:// needs no module requests.
async function source(path){
 const response=await fetch(path)
 if(!response.ok)throw Error(path)
 return response.text()
}
for(const button of document.querySelectorAll('[data-site]')){
 button.onclick=async()=>{
  const {site,motion}=button.dataset,status=button.nextElementSibling
  button.disabled=true;status.textContent='Preparing HTML…'
  try{
   const [html,css,renderer]=await Promise.all([source('brands/'+site+'.html'),source('brands/site.css'),source('registry/'+motion+'.mjs')])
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
