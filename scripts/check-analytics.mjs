// Analytics: off by default, cookieless, DNT/GPC, allow-listed payloads, no PII, and wiring present on the pages.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import vm from 'node:vm'
const src=readFileSync('dist/analytics.js','utf8')
function boot({href='https://lissome.example/library.html?x=secret#mix=private',nav={},extra={}}={}){
 const calls=[],listeners={},u=new URL(href)
 const ctx={navigator:nav,location:{href,origin:u.origin,pathname:u.pathname,protocol:u.protocol,hostname:u.hostname,search:u.search,hash:u.hash},
  document:{addEventListener:(t,f)=>listeners[t]=f,cookie:''},
  fetch:(url,opt)=>{calls.push({url,opt,body:JSON.parse(opt.body)});return Promise.resolve()},
  getSelection:()=>'',URL,JSON,Object,...extra}
 ctx.window=ctx
 vm.runInNewContext(src,ctx)
 return {A:ctx.LissomeAnalytics,calls,listeners,ctx}
}
const plaus={provider:'plausible',domain:'lissome.example',endpoint:'https://plausible.example/api/event'}
// 1. Off by default: nothing is sent and enabled() is false.
{const {A,calls}=boot();assert.equal(A.enabled(),false);assert.equal(A.track('export',{format:'html',action:'copy',surface:'library'}),false);assert.equal(calls.length,0)}
// 2. Configured: payload carries origin+path only, allow-listed props only, no credentials.
{const {A,calls}=boot();A.configure(plaus)
 assert.equal(A.track('export',{format:'html',action:'copy',surface:'library',email:'a@b.c',text:'hello',scene:{layers:[]}}),true)
 const c=calls[0];assert.equal(c.url,plaus.endpoint)
 assert.deepEqual(c.body,{name:'export',url:'https://lissome.example/library.html',domain:'lissome.example',props:{format:'html',action:'copy',surface:'library'}})
 assert.equal(c.opt.credentials,'omit');assert.equal(c.opt.referrerPolicy,'no-referrer');assert.equal(c.opt.method,'POST')
 assert(!/secret|private|a@b\.c|hello/.test(c.opt.body),'no query, hash or free text in the body')
 assert(!('cookie' in c.opt.headers)&&!c.opt.headers.Authorization)}
// 3. Unknown events, bad values and out-of-range ids are rejected or stripped.
{const {A,calls}=boot();A.configure(plaus)
 assert.equal(A.track('page_content',{}),false);assert.equal(A.track('__proto__',{}),false);assert.equal(A.track('constructor',{}),false)
 A.track('export',{format:'<script>',action:'download',surface:'library'});assert.deepEqual(calls[0].body.props,{action:'download',surface:'library'})
 A.track('template_view',{template:-1,surface:'library'});A.track('template_view',{template:1.5,surface:'library'});A.track('template_view',{template:'7',surface:'library'});A.track('template_view',{template:99999,surface:'library'})
 assert(calls.slice(1).every(c=>!('template' in c.body.props)))}
// 4. Do Not Track and Global Privacy Control silence everything, evaluated live.
for(const nav of [{doNotTrack:'1'},{doNotTrack:'yes'},{msDoNotTrack:'1'},{globalPrivacyControl:true}]){
 const {A,calls}=boot({nav});A.configure(plaus);assert.equal(A.enabled(),false,JSON.stringify(nav));assert.equal(A.track('composer_open',{source:'direct'}),false);assert.equal(calls.length,0)}
{const {A,calls}=boot({nav:{doNotTrack:'0',globalPrivacyControl:false}});A.configure(plaus);assert.equal(A.track('composer_open',{source:'direct'}),true);assert.equal(calls.length,1)}
// 5. Local dev, file: pages, insecure or credentialed endpoints send nothing.
for(const href of ['http://localhost:4173/library.html','http://127.0.0.1/','file:///x/library.html']){const {A,calls}=boot({href});A.configure(plaus);A.track('composer_open',{source:'direct'});assert.equal(calls.length,0,href)}
for(const endpoint of ['http://evil.example/e','https://u:p@evil.example/e','javascript:alert(1)','//evil.example']){const {A,calls}=boot();A.configure({...plaus,endpoint});A.track('composer_open',{source:'direct'});assert.equal(calls.length,0,endpoint)}
assert.throws(()=>boot().A.configure({provider:'google'}))
// 6. Umami and generic endpoint shapes. No screen, language or referrer fields.
{const {A,calls}=boot();A.configure({provider:'umami',website:'site-id',endpoint:'https://umami.example/api/send'});A.track('pricing_view',{plan:'pro'})
 assert.deepEqual(calls[0].body,{type:'event',payload:{website:'site-id',hostname:'lissome.example',url:'https://lissome.example/library.html',name:'pricing_view',data:{plan:'pro'}}})}
{const {A,calls}=boot();A.configure({provider:'endpoint',endpoint:'https://collect.example/f'});A.track('checkout_start',{plan:'pro'});assert.deepEqual(Object.keys(calls[0].body).sort(),['name','props','url'])}
// 7. Custom adapter gets sanitised events; duplicate template views and floods are capped.
{const {A}=boot(),got=[];A.use(e=>got.push(e));A.configure.length;
 assert.equal(A.enabled(),true);A.track('template_view',{template:3,surface:'library'});assert.equal(A.track('template_view',{template:3,surface:'library'}),false)
 for(let i=0;i<150;i++)A.track('cli_copy',{command:'add'});assert.equal(got.length,100,'hard cap per page load')}
// 8. Declarative hooks and manual CLI copy. Selection text itself is never sent.
{const {A,calls,listeners,ctx}=boot();A.configure(plaus)
 const el=(attrs,tag='BUTTON')=>({tagName:tag,getAttribute:k=>attrs[k]??null,hasAttribute:k=>k in attrs,closest(){return this}})
 listeners.click({target:el({'data-fx-event':'checkout_start','data-fx-plan':'pro'})});assert.deepEqual(calls.pop().body.props,{plan:'pro'})
 listeners.submit({target:el({'data-fx-event':'waitlist_join','data-fx-plan':'free','data-fx-email':'a@b.c'},'FORM')});assert.equal(calls.length,0,'submitting does not confirm a sign-up')
 listeners.click({target:el({'data-fx-event':'waitlist_join','data-fx-plan':'pro'})});assert.equal(calls.length,0,'clicks cannot confirm a sign-up')
 ctx.getSelection=()=>'node bin/lissome.mjs add submit-states --out components';listeners.copy();assert.deepEqual(calls.pop().body.props,{command:'add'})
 ctx.getSelection=()=>'lissome weird --token=abc';listeners.copy();assert.deepEqual(calls.pop().body.props,{command:'other'})
 ctx.getSelection=()=>'lissome-licence-secret';listeners.copy();assert.equal(calls.length,0)
 ctx.getSelection=()=>'some paragraph';listeners.copy();assert.equal(calls.length,0)}
// 7b. Review fixes: prototype-named providers rejected, empty or all-invalid events dropped, missing domain is not counted as sent, window.doNotTrack honoured.
{const {A,calls}=boot();for(const p of ['constructor','__proto__','toString'])assert.throws(()=>A.configure({provider:p}),p)
 A.configure(plaus);assert.equal(A.track('export',{format:'nope',action:'x',surface:'y'}),false,'all-invalid props: drop the event');assert.equal(calls.length,0)
 A.configure({provider:'plausible',endpoint:plaus.endpoint});assert.equal(A.track('composer_open',{source:'direct'}),false,'no domain, nothing sent, not counted')}
{const {A,calls}=boot({extra:{doNotTrack:'1'}});A.configure(plaus);assert.equal(A.track('composer_open',{source:'direct'}),false);assert.equal(calls.length,0)}
{const {A,calls,listeners}=boot();A.configure(plaus)
 const el=attrs=>({tagName:'BUTTON',getAttribute:k=>attrs[k]??null,hasAttribute:k=>k in attrs,closest(){return this}})
 for(const name of ['export','template_view','composer_open','cli_copy'])listeners.click({target:el({'data-fx-event':name,'data-fx-format':'html','data-fx-template':'3','data-fx-action':'copy','data-fx-surface':'library'})})
 assert.equal(calls.length,0,'markup can only fire pricing and checkout events')}
// 9. Source rules: no storage, cookies, beacon, fingerprint inputs or third-party hosts in the adapter.
for(const bad of ['document.cookie','localStorage','sessionStorage','sendBeacon','screen.','navigator.language','navigator.userAgent','document.referrer','canvas','indexedDB','http://','XMLHttpRequest'])assert(!src.replace(/\/\/.*$/gm,'').includes(bad),'analytics.js must not use '+bad)
assert(/^\s*var CONFIG=\{provider:'none'\}/m.test(src),'ships with provider none')
// 9b. Exported and embedded output never carries the adapter or its attributes.
for(const f of readdirSync('dist').filter(f=>/^(app|tools|editor|builder|portable|platforms|player|scenes|element|essentials.*)\.js$/.test(f))){
 const code=readFileSync('dist/'+f,'utf8').replace(/window\.LissomeAnalytics&&LissomeAnalytics\.track\([^;\n]*\)[;\n]?/g,'')
 assert(!/analytics\.js|data-fx-event/.test(code),f+' must not reference analytics.js or data-fx-event outside track() calls')}
// 10. Wiring: every page loads the adapter before its app scripts; privacy page exists; no page ships a third-party tracker.
for(const page of ['index','library','composer','builder','essentials','gallery','brands']){
 const html=readFileSync(`dist/${page}.html`,'utf8');assert(/<script (defer )?src="analytics\.js"><\/script>/.test(html),page+' loads analytics.js')
 assert(html.indexOf('analytics.js')<html.search(/<script[^>]*src="(?!analytics)/),page+': analytics.js loads first')}
assert(/no cookies/i.test(readFileSync('dist/privacy.html','utf8')))
for(const f of readdirSync('dist').filter(f=>/\.html$/.test(f)))assert(!/plausible\.io|umami\.is|googletagmanager|google-analytics|hotjar|segment\.com|mixpanel|posthog|fullstory/i.test(readFileSync('dist/'+f,'utf8')),f+' has no third-party tracker')
console.log('Analytics: off by default, DNT and GPC honoured, allow-listed payloads, no storage or PII, pages wired.')
