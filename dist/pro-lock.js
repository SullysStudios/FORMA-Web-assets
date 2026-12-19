// The "needs Pro" message shared by the Library, Composer and Builder (S2-A3). The one licence panel lives in the Library (dist/licence-panel.js);
// every lock links to it at library.html#licence. Previewing is never locked: only applying a Pro template, exporting its code and brand kit files are.
const LissomeProLock=(()=>{
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
 if(!document.getElementById('fx-prolock-style')){
  const st=document.createElement('style');st.id='fx-prolock-style'
  st.textContent='.fx-locked{margin:.75rem 0;padding:.75rem 1rem;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:10px}.fx-locked p{margin:.25rem 0}.fx-locked .fx-row{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.6rem}'+
   '.fx-locked a{display:inline-flex;align-items:center;min-height:44px;padding:0 1rem;color:inherit;border:1px solid color-mix(in srgb,currentColor 45%,transparent);border-radius:8px;text-decoration:none}'
  document.head.append(st)
 }
 return {
  href:'library.html#licence',
  // what: the Pro template names (or "Brand kit files"). Returns HTML for a role=note block with the two actions.
  note(what){return '<div class="fx-locked" role="note"><p><strong>'+esc(what)+' needs a Pro licence.</strong></p><p>You can preview it as long as you like. Pro adds commercial use, no credit in exports, brand kits and the showcase templates.</p><div class="fx-row"><a href="library.html#licence">Add a licence</a><a href="pricing.html">See Pro</a></div></div>'},
  // Opens the Library's licence panel in the same tab. Composer and Builder keep their work in saved drafts, so nothing is lost.
  open(){location.href='library.html#licence'}
 }
})()
