import {esc} from './util.mjs'
// Form behaviour shared by the waitlist, RSVP and notify forms. Preview mode until the page owner sets data-endpoint.
export const FORM_JS=`(function(){
document.querySelectorAll('form[data-kit-form]').forEach(function(f){
 if(f.kitReady)return;f.kitReady=1
 var btn=f.querySelector('[data-fx="submit-states"]'),out=f.querySelector('[data-kit-result]')
 f.addEventListener('submit',function(e){
  e.preventDefault()
  var bad=null
  f.querySelectorAll('.fx-field').forEach(function(w){
   var i=w.querySelector('input'),m=w.querySelector('.fx-field-msg'),ok=i.checkValidity()&&i.value!==''
   w.dataset.state=ok?'valid':'invalid';i.setAttribute('aria-invalid',ok?'false':'true')
   m.textContent=ok?'':(w.dataset.error||i.validationMessage||'Please check this field')
   if(!ok&&!bad)bad=i
  })
  if(bad)return bad.focus()
  var url=f.dataset.endpoint||'',live=/^https:\\/\\//.test(url)
  var finish=function(ok){
   btn.fxState(ok?'done':'error')
   if(out){out.hidden=false;out.textContent=ok?(f.dataset.thanks||'Thank you.')+(live?'':' (Preview only. Set data-endpoint on this form to collect real submissions.)'):'That did not send. Please try again.'}
   if(ok)f.dispatchEvent(new CustomEvent('kit:sent',{bubbles:true}))
  }
  btn.fxState('loading')
  if(!live)return setTimeout(function(){finish(true)},700)
  fetch(url,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(function(r){finish(r.ok)},function(){finish(false)})
 })
})
})();`

export const field=(id,label,{type='email',name=id,autocomplete='email',error='Enter a valid email address.'}={})=>
 `<div class="fx-field" data-fx="field-validate" data-error="${esc(error)}"><input id="${id}" name="${name}" type="${type}" required placeholder=" " autocomplete="${autocomplete}" aria-describedby="${id}-msg"><label for="${id}">${esc(label)}</label><svg class="fx-field-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><p id="${id}-msg" class="fx-field-msg"></p></div>`
export const submit=label=>`<span class="fx-submit"><button type="submit" class="fx-submit-btn" data-fx="submit-states" data-manual><span class="fx-submit-label">${esc(label)}</span><span class="fx-submit-spin" aria-hidden="true"></span><svg class="fx-submit-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><span class="fx-sr" role="status"></span></span>`

