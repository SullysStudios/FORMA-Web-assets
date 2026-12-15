// Only an explicit calibration changes thresholds. Nightly reports read them.
const budgets=require('./evidence-budgets.json')
const profiles=['card','desktop']
const metrics=['p95','droppedRatio']
function quantile(values,q){
 const sorted=[...values].sort((a,b)=>a-b)
 const index=(sorted.length-1)*q,low=sorted[Math.floor(index)],high=sorted[Math.ceil(index)]
 return low+(high-low)*(index-Math.floor(index))
}
const valid=r=>r&&metrics.every(k=>Number.isFinite(r[k])&&r[k]>=0)&&r.droppedRatio<=1
function comparable(cost,limit){
 return valid(limit)&&cost?.throttle===limit.throttle&&cost.runs?.length===3&&
  cost.runs.every(r=>valid(r)&&r.frames===limit.frames)
}

function assess(kind,record,table=budgets){
 const cost=record?.checks?.frameCost
 const result={profiles:{},breaches:[],status:'unrated'}
 for(const profile of profiles){
  const limit=table[record?.browser]?.[profile]?.[kind]
  result.profiles[profile]=null
  if(!cost?.pass||!comparable(cost[profile],limit))continue
  result.profiles[profile]=limit
  for(const k of metrics){
   if(cost[profile].runs.every(r=>r[k]>limit[k]))result.breaches.push(profile+' '+k)
  }
 }
 if(result.breaches.length)result.status='over budget'
 else if(profiles.every(p=>result.profiles[p]))result.status='within budget'
 return result
}

// Fit a class only to its entire population, never a partial or failed sweep.
function calibrate(records,profile,browser){
 if(!records.length)throw Error('No calibration records')
 const {frames}=records[0][profile].runs[0]
 const throttle=profile==='card'&&browser==='chromium'?4:1
 const limit={count:records.length,frames,throttle,p95:0,droppedRatio:0}
 if(!Number.isInteger(frames)||frames<1||!records.every(c=>comparable(c[profile],limit)))throw Error('Inconsistent '+profile+' runs')
 for(const k of metrics){
  const medians=records.map(c=>quantile(c[profile].runs.map(r=>r[k]),.5))
  const cutoff=quantile(medians,.9)
  // Round times up to the next whole ms so rAF timestamp jitter alone cannot trigger a breach.
  limit[k]=k==='p95'?Math.max(20,Math.ceil(cutoff-1e-8)):Math.min(.25,cutoff)
 }
 return limit
}
module.exports={assess,calibrate,budgets,profiles}
