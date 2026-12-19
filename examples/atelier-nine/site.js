// Page glue: mount the Lissome hero scene, honour the reduce-motion switch, and drive the demo form.
import {mount} from './silk-canopy.mjs'

const canvas=document.getElementById('hero-canvas')
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='reduce'
// controls places the pause button beside the hero actions; the --forma-pause-* variables in site.css style it.
const options={tint:'#c8a46b',speed:.55,scale:115,interactive:false,controls:'#hero-pause'}
const engine=mount(canvas,{...options,paused:calm()})
// The module already follows the system setting; this adds the site-wide switch.
const sync=()=>engine.set({paused:calm()})
addEventListener('fx:motion',sync)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})

const form=document.getElementById('enquiry'),button=form.querySelector('[data-fx="submit-states"]')
form.addEventListener('submit',event=>{
 event.preventDefault()
 const inputs=[...form.querySelectorAll('input')]
 const bad=inputs.filter(i=>!i.checkValidity()||!i.value.trim())
 if(bad.length){
  for(const i of bad){
   const f=i.closest('[data-fx="field-validate"]');f.dataset.state='invalid';i.setAttribute('aria-invalid','true')
   f.querySelector('.fx-field-msg').textContent=i.value.trim()?i.validationMessage:'Please fill in this field'
  }
  bad[0].focus();return
 }
 if(button.dataset.state)return
 button.fxState('loading')
 setTimeout(()=>button.fxState('done'),900)
})
