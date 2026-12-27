// Cookieless, provider-agnostic usage events. Off by default: until the owner sets a provider in CONFIG, track() sends nothing.
// No cookies, no localStorage or sessionStorage, no fingerprinting inputs (screen, language, referrer, user agent are never read).
// Honours Do Not Track and Global Privacy Control. Only allow-listed event names and enumerated property values leave the page,
// so scene content, text, file names, URLs with query or hash, and form fields cannot be sent. See docs/ANALYTICS.md.
(function(root){
 'use strict'
 // Owner edit point. provider: 'none' | 'plausible' | 'umami' | 'endpoint'. Nothing is sent while provider is 'none'.
 //  plausible: {provider:'plausible',domain:'example.com',endpoint:'https://plausible.example/api/event'}
 //  umami:     {provider:'umami',website:'<website id>',endpoint:'https://umami.example/api/send'}
 //  endpoint:  {provider:'endpoint',endpoint:'https://collect.example/lissome'} (your own receiver, gets {name,url,props})
 var CONFIG={provider:'none'}

 var FORMATS=['embed','html','module','json','preset','react','vue','svelte','webflow','framer','wordpress','shopify','png','gif','video','page','scene','snippet','tokens-json','tokens-css']
 var SURFACES=['home','library','composer','builder','essentials','pricing','other']
 var PLANS=['free','pro']
 var EVENTS={
  template_view:{template:'id',surface:SURFACES},
  composer_open:{source:['direct','home-demo']},
  export:{format:FORMATS,action:['download','copy'],surface:SURFACES},
  cli_copy:{command:['add','init','list','mcp','licence','other']},
  pricing_view:{plan:PLANS},
  checkout_start:{plan:PLANS},
  waitlist_join:{plan:PLANS}
 }
 var LIMIT=100,sent=0,seen={},custom=null
 function spec(name){return typeof name==='string'&&Object.prototype.hasOwnProperty.call(EVENTS,name)?EVENTS[name]:null}

 function dnt(){
  var n=root.navigator||{}
  return n.doNotTrack==='1'||n.doNotTrack==='yes'||root.doNotTrack==='1'||n.msDoNotTrack==='1'
 }
 function gpc(){return !!(root.navigator&&root.navigator.globalPrivacyControl===true)}
 function local(){var h=root.location&&root.location.hostname;return !h||h==='localhost'||h==='127.0.0.1'||h==='[::1]'||h.slice(-6)==='.local'}
 function secure(u){
  try{var p=new URL(u);return !p.username&&!p.password&&(p.protocol==='https:'||(p.protocol==='http:'&&(p.hostname==='localhost'||p.hostname==='127.0.0.1')))}catch(e){return false}
 }
 function active(){
  if(!custom&&!(CONFIG.provider!=='none'&&CONFIG.endpoint&&secure(CONFIG.endpoint)))return false
  if(dnt()||gpc())return false
  if(!CONFIG.allowLocal&&local())return false
  return true
 }
 // Origin and path only. Query strings and hashes carry mix links and user scene data, so they never leave.
 function page(){var l=root.location;return l&&/^https?:$/.test(l.protocol)?l.origin+l.pathname:null}
 // Keep only declared props with declared values. Free text, numbers outside 0-9999 and unknown keys are dropped.
 function clean(name,props){
  var s=spec(name),out={},k,v
  if(!s)return null
  props=props||{}
  for(k in s){
   if(!Object.prototype.hasOwnProperty.call(props,k))continue
   v=props[k]
   if(s[k]==='id'){if(typeof v==='number'&&v%1===0&&v>=0&&v<=9999)out[k]=v}
   else if(typeof v==='string'&&s[k].indexOf(v)>-1)out[k]=v
  }
  return Object.keys(out).length||!Object.keys(s).length?out:null
 }
 function post(body,json){
  if(typeof root.fetch!=='function')return
  // credentials omit: nothing ambient (cookies, auth) rides along. text/plain avoids a CORS preflight on Plausible.
  root.fetch(CONFIG.endpoint,{method:'POST',body:JSON.stringify(body),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',headers:{'Content-Type':json?'application/json':'text/plain'}}).catch(function(){})
 }
 var adapters={
  plausible:function(e){if(!CONFIG.domain)return false;post({name:e.name,url:e.url,domain:CONFIG.domain,props:e.props})},
  umami:function(e){if(!CONFIG.website)return false;post({type:'event',payload:{website:CONFIG.website,hostname:root.location.hostname,url:e.url,name:e.name,data:e.props}},true)},
  endpoint:function(e){post({name:e.name,url:e.url,props:e.props},true)}
 }
 function adapter(p){return Object.prototype.hasOwnProperty.call(adapters,p)?adapters[p]:null}
 function track(name,props){
  try{
   var url=page(),p=clean(name,props)
   if(!p||!url||!active()||sent>=LIMIT)return false
   if(name==='template_view'){var key=p.template+'|'+p.surface;if(seen[key])return false;seen[key]=1}
   var e={name:name,url:url,props:p},a=adapter(CONFIG.provider)
   if(!custom&&!a)return false
   if(custom)custom(e)
   else if(a(e)===false)return false
   sent++
   return true
  }catch(err){return false}
 }
 function configure(next){
  var provider=next&&next.provider
  if(provider!=='none'&&!adapter(provider))throw new Error('Unknown analytics provider')
  CONFIG={provider:provider};['domain','website','endpoint','allowLocal'].forEach(function(k){if(next[k]!==undefined)CONFIG[k]=next[k]})
  custom=null;sent=0;seen={}
 }
 // Receives the same sanitised {name,url,props} the built-in adapters get. Use it to wire any other provider.
 function use(fn){custom=typeof fn==='function'?fn:null;sent=0;seen={}}
 function surface(){
  var f=((root.location&&root.location.pathname)||'').split('/').pop().replace(/\.html$/,'')
  return SURFACES.indexOf(f)>-1?f:f===''||f==='index'?'home':'other'
 }

 // Declarative hooks for static pages. Only pricing_view, checkout_start and waitlist_join can be fired from markup, so
 // user-supplied HTML rendered into a page cannot forge template views or exports. <button data-fx-event="checkout_start" data-fx-plan="pro"> fires on click;
 // <form data-fx-event="waitlist_join" data-fx-plan="pro"> fires on submit. Form fields and button text are never read.
 var HOOKS=['pricing_view','checkout_start','waitlist_join']
 function fromAttrs(el){
  var name=el.getAttribute('data-fx-event'),props={},s=HOOKS.indexOf(name)>-1?spec(name):null,k,v
  if(!s)return
  for(k in s){v=el.getAttribute('data-fx-'+k);if(v!==null)props[k]=v}
  track(name,props)
 }
 var doc=root.document
 if(doc){
  doc.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-fx-event]');if(t&&t.tagName!=='FORM')fromAttrs(t)},true)
  doc.addEventListener('submit',function(e){var t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-fx-event'))fromAttrs(t)},true)
  // A manual copy of an `node bin/lissome.mjs ...` or `lissome ...` command. Only the sub-command is classified; the copied text is never sent.
  doc.addEventListener('copy',function(){
   try{
    var m=/^\s*(?:(?:npx\s+)?lissome|node\s+bin\/lissome\.mjs)\s+([a-z]+)/.exec(String(root.getSelection())),c=m&&m[1]
    if(m)track('cli_copy',{command:EVENTS.cli_copy.command.indexOf(c)>-1?c:'other'})
   }catch(err){}
  })
 }

 root.LissomeAnalytics={track:track,configure:configure,use:use,enabled:active,surface:surface,events:Object.keys(EVENTS)}
 if(typeof module==='object'&&module.exports)module.exports=root.LissomeAnalytics
})(typeof window!=='undefined'?window:globalThis)
