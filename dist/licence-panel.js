// The Library's licence controls use the same state as the export and download actions.
function updateProBadge(badge,state=FormaPro.proState()){
 badge.textContent=state.unlocked?'Pro':'Pro · Locked'
}

{
 const panel=document.getElementById('licencePanel'),form=document.getElementById('licenceForm'),
  input=document.getElementById('licenceKey'),submit=document.getElementById('licenceActivate'),
  remove=document.getElementById('licenceRemove'),status=document.getElementById('licenceStatus'),
  feedback=document.getElementById('licenceFeedback')
 const reasons={
  malformed:'Enter a valid Forma licence key.',
  'bad-signature':'Forma could not verify this key.',
  expired:'This licence has expired.',
  'not-yet-valid':'This licence is not valid yet.',
  'no-public-key':'Licence activation is not available yet.',
  unsupported:'This browser cannot verify Forma licence keys.'
 }
 let checking=false
 function render(state){
  form.hidden=!state.enforced
  remove.hidden=!state.hasKey
  remove.disabled=checking
  submit.disabled=checking
  status.textContent=state.preview?'Preview access. Pro features are open while licensing is off.':
   state.pending?'Checking saved licence…':
   state.active?'Pro active'+(state.memoryOnly?' for this tab.':'.'):
   state.hasKey?'Free plan. '+(reasons[state.reason]||'Your saved key could not be verified.'):'Free plan.'
 }
 form.onsubmit=async event=>{
  event.preventDefault()
  if(checking)return
  checking=true
  render(FormaPro.proState())
  feedback.textContent='Checking licence…'
  const result=await FormaPro.activateLicence(input.value)
  checking=false
  render(result.state)
  feedback.textContent=result.ok?'Licence activated.':reasons[result.reason]||'Licence could not be activated.'
  if(result.ok){input.value='';remove.focus()}
  else input.focus()
 }
 remove.onclick=()=>{
  FormaPro.clearLicence()
  input.value=''
  feedback.textContent='Licence removed.'
  if(form.hidden)panel.querySelector('summary').focus()
  else input.focus()
 }
 render(FormaPro.proState())
 FormaPro.onProChange(state=>{
  if(!checking)feedback.textContent=''
  render(state)
 })
 // A link to #licence (the header icon, or a locked export in any tool) opens this panel and moves focus into it.
 const open=()=>{const d=document.getElementById('dialog');if(d&&d.open)d.close();panel.open=true;panel.scrollIntoView({block:'center'});(form.hidden?panel.querySelector('summary'):input).focus()}
 const fromHash=()=>{if(location.hash==='#licence')open()}
 addEventListener('hashchange',fromHash);fromHash()
 document.getElementById('licenceBtn').addEventListener('click',e=>{e.preventDefault();history.replaceState(null,'','#licence');open()})
}
