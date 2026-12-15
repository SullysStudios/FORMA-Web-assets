const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {generate}=require('./evidence-pages.cjs')
const payload='<script>alert("bad")</script>'
const t={id:0,name:'Preview & '+payload,slug:'preview',group:'Studio',kind:'2d'}
const templates=[t,{id:1,slug:'no-data',name:'New',group:'Studio'},{id:2,slug:'gone',name:'Retired example',retired:true}]
const limits={frames:12,p95:30,droppedRatio:.5,throttle:4}
const budgets={chromium:{card:{'2d':limits}}}
const pass={pass:true},hash='a'.repeat(64)
const run={p50:20,p95:45,droppedRatio:.25,frames:12}
const profile={...run,throttle:4,runs:[run,run,run]}
const checks={
 determinism:{...pass,hashes:[hash,hash,hash]},reducedMotion:{...pass,preference:true,attribute:true},
 pause:pass,spec:pass,frameCost:{...pass,card:profile,desktop:{...profile,throttle:1}},
 errors:{pass:false,messages:[payload],error:payload},axe:{...pass,violations:[]},weight:{...pass,html:800,embed:400},roundTrip:pass
}
const chromium={browser:'chromium',version:'120',os:'Linux',timestamp:'2026-01-01T00:00:00Z',webgl:{type:'software',renderer:payload},checks}
const fixture={...t,engineHash:hash,browsers:{chromium}}
function withFixture(fn){
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'test-reports-'))
 const data=path.join(temp,'data'),out=path.join(temp,'reports')
 fs.mkdirSync(data)
 fs.writeFileSync(path.join(data,'0.json'),JSON.stringify(fixture))
 const opts={out,data,templates,brand:'A & B',budgets}
 return Promise.resolve().then(()=>{
  generate(opts)
  return fn(opts)
 }).finally(()=>fs.rmSync(temp,{recursive:true,force:true}))
}
module.exports={withFixture}
if(require.main===module)withFixture(opts=>{
 const page=name=>fs.readFileSync(path.join(opts.out,name+'.html'),'utf8')
 const index=page('index'),html=page('preview')
 for(const text of [index,html]){
  assert(!text.includes(payload))
  assert(text.includes('&lt;script&gt;'))
  assert(text.includes('A &amp; B'))
  assert(text.includes('Not tested on real devices'))
 }
 assert(index.includes('Retired example (#2)'))
 assert(!fs.existsSync(path.join(opts.out,'gone.html')))
 assert(index.includes('0 passed · 1 tested · 1 untested'))
 assert(index.includes('0.0%'))
 assert(html.includes('>Fail<'))
 assert(html.includes('>over budget<'))
 assert(html.includes('45.00 ms'))
 assert(html.includes(chromium.timestamp)&&html.includes(hash))
 assert.equal(html.match(/No result recorded/g).length,2)
 assert.equal(page('no-data').match(/No result recorded/g).length,3)
 assert.equal(html.match(/<td><\/td>/g).length,9)
 generate({...opts,budgets:{}})
 assert(page('preview').includes('>unrated<'))
 assert.throws(()=>generate({...opts,templates:[{...t,slug:'../escape'}]}))
 console.log('Evidence report fixtures passed')
})
