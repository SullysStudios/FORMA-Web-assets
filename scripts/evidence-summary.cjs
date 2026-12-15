// Summarise one sweep. Only write a candidate calibration on explicit request.
const fs=require('node:fs')
const path=require('node:path')
const {assess,calibrate,budgets,profiles}=require('./evidence-budgets.cjs')
const {templates}=require('../dist/registry.json')
const browsers=['chromium','firefox','webkit']
const checks=['determinism','reducedMotion','pause','spec','frameCost','errors','axe','weight','roundTrip']
const live=templates.filter(t=>!t.retired)
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
function load(dir){
 const data=[]
 for(const t of live){
  const file=path.join(dir,t.id+'.json')
  if(!fs.existsSync(file))continue
  const row=read(file)
  if(row.id!==t.id||row.slug!==t.slug)throw Error('Catalogue mismatch in '+file)
  data.push(row)
 }
 if(new Set(data.map(r=>r.engineHash)).size>1)throw Error('Cannot aggregate different engine hashes')
 return data
}

function fit(data,essentials){
 const table={}
 for(const browser of browsers){
  const rows=data.filter(r=>r.browsers[browser])
  if(!rows.length)continue
  if(rows.length!==live.length)throw Error('Incomplete '+browser+' sweep')
  const records=rows.map(r=>r.browsers[browser])
  if(new Set(records.map(r=>JSON.stringify([r.version,r.os,r.webgl.type]))).size>1)throw Error('Mixed platforms for '+browser)
  const {version,os,webgl,timestamp}=records[0]
  const group=table[browser]={version,os,webgl:webgl.type,engineHash:rows[0].engineHash,timestamp}
  for(const profile of profiles){
   group[profile]={}
   for(const kind of ['2d','shader','3d']){
    const costs=rows.filter(r=>r.kind===kind).map(r=>r.browsers[browser].checks.frameCost)
    if(!costs.length)continue
    if(!costs.every(c=>c?.pass))throw Error('Failed measurement for '+kind)
    group[profile][kind]=calibrate(costs,profile,browser)
   }
  }
 }
 if(essentials){
  const sources=['essentials','essentials-plus'].map(n=>fs.readFileSync(path.join(__dirname,'../dist',n+'.js'),'utf8')).join('\n')
  const slugs=new Function(sources+'\nreturn essentials.map(e=>e.slug)')()
  const hash=require('node:crypto').createHash('sha256').update(sources).digest('hex')
  if(hash!==essentials.hash||essentials.browser!=='chromium')throw Error('Essentials source mismatch')
  const group=table.chromium??={card:{},desktop:{}}
  group.essentials={hash,version:essentials.version,os:essentials.os,timestamp:essentials.timestamp}
  for(const p of profiles)group[p].essentials=calibrate(slugs.map(s=>essentials.items[s]),p,'chromium')
 }
 return table
}
function summarise(data,table=budgets){
 const result={live:live.length,retired:templates.filter(t=>t.retired).map(t=>t.id),engineHash:data[0]?.engineHash,browsers:{}}
 for(const browser of browsers){
  const rows=data.filter(r=>r.browsers[browser])
  const absent=live.filter(t=>!rows.some(r=>r.id===t.id)).map(t=>t.id)
  if(!rows.length){result.browsers[browser]={tested:0};continue}
  const summary=result.browsers[browser]={tested:rows.length,absent,checks:{},overBudget:[],unrated:[]}
  for(const key of checks){
   const failed=rows.filter(r=>!r.browsers[browser].checks[key]?.pass).map(r=>r.id)
   summary.checks[key]={passed:rows.length-failed.length,failed}
  }
  for(const row of rows){
   const {status,breaches}=assess(row.kind,row.browsers[browser],table)
   if(status==='over budget')summary.overBudget.push({id:row.id,name:row.name,breaches})
   if(status==='unrated')summary.unrated.push(row.id)
  }
  const ranked=rows.filter(r=>r.kind==='2d'&&r.browsers[browser].checks.frameCost?.pass).map(row=>{
   const {p95,droppedRatio}=row.browsers[browser].checks.frameCost.card
   return {id:row.id,name:row.name,p95,droppedRatio}
  }).sort((a,b)=>b.droppedRatio-a.droppedRatio||b.p95-a.p95||a.id-b.id)
  summary.slowestCanvasCards=ranked.slice(0,10)
  if(browser==='chromium')summary.speedPassComparison=[5,70,106,107,95].map(id=>{
   const index=ranked.findIndex(r=>r.id===id)
   return index<0?{id,rank:null}:{...ranked[index],rank:index+1}
  })
 }
 return result
}
function componentSummary(report,table=budgets){
 const overBudget=[],unrated=[]
 for(const [slug,cost] of Object.entries(report.items)){
  const record={browser:report.browser,checks:{frameCost:{...cost,pass:true}}}
  const {status,breaches}=assess('essentials',record,table)
  if(status==='over budget')overBudget.push({slug,breaches})
  if(status==='unrated')unrated.push(slug)
 }
 return {browser:report.browser,tested:Object.keys(report.items).length,overBudget,unrated}
}
if(require.main===module){
 const {values,positionals}=require('node:util').parseArgs({allowPositionals:true,options:{calibrate:{type:'string'},essentials:{type:'string'}}})
 if(positionals.length>1)throw Error('Expected one results directory')
 const rows=load(positionals[0]||'dist/evidence/data')
 if(!rows.length)throw Error('No live evidence rows')
 const components=values.essentials&&read(values.essentials)
 if(values.calibrate){
  const candidate=fit(rows,components)
  fs.writeFileSync(values.calibrate,JSON.stringify(candidate,null,2)+'\n',{flag:'wx'})
 }
 const summary=summarise(rows)
 if(components)summary.essentials=componentSummary(components)
 console.log(JSON.stringify(summary,null,2))
}
module.exports={fit,summarise,load,componentSummary}
