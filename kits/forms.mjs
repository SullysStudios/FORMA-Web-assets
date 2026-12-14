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
  if(btn.dataset.state)return
  var url=f.dataset.endpoint||'',host=location.hostname,local=!host||host==='localhost'||host==='127.0.0.1'||/\\.local$/.test(host)
  var live=/^https:\\/\\//.test(url),bad=url&&!live&&!(local&&/^http:\\/\\/(localhost|127\\.0\\.0\\.1)[:\\/]/.test(url)),sendIt=live||(url&&!bad)
  var say=function(t){if(out){out.hidden=false;out.textContent=t}}
  var finish=function(ok,why){
   btn.fxState(ok?'done':'error')
   if(ok){say((f.dataset.thanks||'Thank you.')+(sendIt?'':' (Preview only. Set data-endpoint on this form to collect real submissions.)'));f.dispatchEvent(new CustomEvent('kit:sent',{bubbles:true}))}
   else say(why||'That did not send. Please try again.')
  }
  if(bad){console.warn('Form endpoint must start with https://');return finish(false,'This form is not set up correctly yet. Please try again later.')}
  if(!sendIt&&!local){console.warn('This form has no data-endpoint, so nothing was sent.');return finish(false,'This form is not connected yet. Please try again later.')}
  btn.fxState('loading')
  if(!sendIt)return setTimeout(function(){finish(true)},700)
  var ctl=new AbortController(),timer=setTimeout(function(){ctl.abort()},10000)
  fetch(url,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'},signal:ctl.signal,redirect:'error'}).then(function(r){clearTimeout(timer);finish(r.ok)},function(){clearTimeout(timer);finish(false)})
 })
})
})();`

export const field=(id,label,{type='email',name=id,autocomplete='email',error='Enter a valid email address.'}={})=>
 `<div class="fx-field" data-fx="field-validate" data-error="${esc(error)}"><input id="${id}" name="${name}" type="${type}" required placeholder=" " autocomplete="${autocomplete}" aria-describedby="${id}-msg"><label for="${id}">${esc(label)}</label><svg class="fx-field-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><p id="${id}-msg" class="fx-field-msg"></p></div>`
export const submit=label=>`<span class="fx-submit"><button type="submit" class="fx-submit-btn" data-fx="submit-states" data-manual><span class="fx-submit-label">${esc(label)}</span><span class="fx-submit-spin" aria-hidden="true"></span><svg class="fx-submit-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><span class="fx-sr" role="status"></span></span>`

