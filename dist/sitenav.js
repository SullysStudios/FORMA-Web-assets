// Shared site navigation. One link list for every standalone page; pages keep their own links as a no-JS fallback.
(function(){
 var s=document.currentScript,base=s&&s.src?s.src.replace(/[^\/]*$/,''):'',here=location.pathname.split('/').pop()||'index.html'
 var links=[['Library','library.html'],['Essentials','essentials.html'],['Page builder','builder.html'],['Mix gallery','gallery.html'],['See it on your site','site-preview.html'],['Brands','brands.html'],['Pricing','pricing.html']]
 var h=document.querySelector('header');if(!h)return
 Array.prototype.slice.call(h.querySelectorAll(':scope>a, :scope>nav')).forEach(function(n){if(!/\b(brand|word)\b/.test(n.className)&&!n.querySelector('img'))n.remove()})
 var nav=document.createElement('nav');nav.className='sitenav';nav.setAttribute('aria-label','Site')
 links.forEach(function(l){var a=document.createElement('a');a.href=base+l[1];a.textContent=l[0];if(here===l[1])a.setAttribute('aria-current','page');nav.appendChild(a)})
 var c=document.createElement('a');c.href=base+'composer.html';c.className='sitenav-cta';c.textContent='Open composer';nav.appendChild(c)
 h.appendChild(nav)
 var st=document.createElement('style')
 st.textContent='header{height:auto;min-height:0;padding-block:12px;display:flex;align-items:center;flex-wrap:wrap;gap:8px 20px}.sitenav{display:flex;align-items:center;gap:6px 22px;margin-left:auto;font-size:15px;flex-wrap:wrap}.sitenav a{color:#d6d5db;text-decoration:none;padding:6px 0}.sitenav a:hover{color:#c2a5ff}.sitenav a[aria-current=page]{color:#fff;box-shadow:inset 0 -2px #c2a5ff}.sitenav .sitenav-cta{border:1px solid #ffffff33;border-radius:50px;padding:9px 16px;color:#fff}.sitenav .sitenav-cta:hover{border-color:#c2a5ff}@media(max-width:600px){.sitenav{margin-left:0;width:100%;font-size:14px;gap:16px;flex-wrap:nowrap;overflow-x:auto;white-space:nowrap;scrollbar-width:none;padding-bottom:2px}.sitenav::-webkit-scrollbar{display:none}.sitenav a{flex:none}}'
 document.head.appendChild(st)
})()
