// <script defer src="element.js"></script><forma-motion template="liquid-knot"></forma-motion>
;(()=>{
 if(customElements.get('forma-motion'))return
 const base=new URL('.',document.currentScript.src)
 class LissomeMotion extends HTMLElement {
  static get observedAttributes(){return ['template','config','paused']}
  #version=0
  #view
  #reflecting=false
  constructor(){
   super()
   this.attachShadow({mode:'open'})
  }
  connectedCallback(){
   // An aria-label needs a role that allows it. Set it synchronously so the label is valid while the template is still loading.
   if(this.hasAttribute('aria-label')&&!this.hasAttribute('role'))this.setAttribute('role','group')
   this.#load()
  }
  disconnectedCallback(){this.#version++;this.#view?.destroy();this.#view=null}
  attributeChangedCallback(key,old,value){
   if(this.#reflecting||!this.isConnected||old===value)return
   if(key==='paused'&&this.#view)this.#view.set({paused:this.hasAttribute('paused')})
   else this.#load()
  }
  async #load(){
   const revision=++this.#version
   this.#view?.destroy();this.#view=null
   const root=this.shadowRoot
   root.innerHTML='<style>:host{display:block;height:clamp(260px,55vh,720px)}:host([hidden]){display:none}div{position:relative;width:100%;height:100%}</style><div><canvas></canvas></div>'
   const box=root.querySelector('div'),canvas=box.firstChild
   try{
    const {slugs,resolveConfig}=await import(new URL('element-config.mjs',base))
    const name=this.getAttribute('template')??slugs[0]
    const index=/^\d+$/.test(name)?Number(name):slugs.indexOf(name)
    const slug=slugs[index]
    if(!slug)throw Error('Unknown Lissome template')
    const {preset,mount}=await import(new URL('registry/'+slug+'.mjs',base))
    if(revision!==this.#version)return
    const config=resolveConfig(this.getAttribute('config'),preset)
    config.paused||=this.hasAttribute('paused')
    canvas.setAttribute('aria-label',this.getAttribute('aria-label')||slug.replaceAll('-',' '))
    if(config.motion===3){
     const outer=document.createElement('section')
     box.replaceWith(outer);outer.append(box)
     outer.style.height='300vh';box.style.cssText='position:sticky;top:0;height:100dvh'
     root.querySelector('style').textContent+=':host{height:auto}'
    }
    const view=this.#view=mount(canvas,config)
    const reflect=()=>{
     if(this.#view!==view)return
     this.#reflecting=true
     this.toggleAttribute('paused',view.state().paused)
     this.#reflecting=false
    }
    reflect()
    const observer=new MutationObserver(reflect)
    observer.observe(box.querySelector('button[data-forma-playback]'),{childList:true})
    const dispose=view.destroy
    view.destroy=()=>{observer.disconnect();dispose()}
    this.dispatchEvent(new CustomEvent('forma-ready',{detail:{id:index,slug}}))
   }catch(error){
    if(revision!==this.#version)return
    this.#view?.destroy();this.#view=null
    box.textContent='Motion unavailable. Check the template and configuration.'
    box.setAttribute('role','status')
    this.dispatchEvent(new CustomEvent('forma-error',{detail:error}))
   }
  }
 }
 customElements.define('forma-motion',LissomeMotion)
})()
