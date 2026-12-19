// Motion tokens and recipes. Pure data and functions; needs tokens.js (personalities, applyPersonality, applyBrand).
// Tokens follow the W3C Design Tokens format 2025.10: duration values are {value, unit}, easing is cubicBezier.

const motionScale={
 calm:{durations:[240,480,900],easing:[.33,0,.2,1],spring:[.3,1.12,.6,1]},
 luxury:{durations:[300,600,1100],easing:[.65,0,.35,1],spring:[.33,1.06,.45,1]},
 playful:{durations:[160,320,600],easing:[.34,1.56,.64,1],spring:[.34,1.7,.6,1]},
 bold:{durations:[120,240,450],easing:[.2,0,0,1],spring:[.2,1.3,.3,1]}
}

// A recipe is a named bundle: one personality plus brand tokens. Invented example brands only.
const recipes={
 'quiet-studio':{label:'Quiet studio',personality:'luxury',tint:'#c9b7fa',font:'Inter',hint:'Premium products and design studios'},
 'clear-clinic':{label:'Clear clinic',personality:'calm',tint:'#7fd8be',font:'Inter',hint:'Health, finance and education'},
 'launch-night':{label:'Launch night',personality:'bold',tint:'#ff7a6b',font:'Inter',hint:'Product launches, sport and campaigns'},
 'weekend-club':{label:'Weekend club',personality:'playful',tint:'#ffd166',font:'Inter',hint:'Consumer apps, events and kids'}
}

function motionTokens(name){
 const names=name?[name]:Object.keys(motionScale)
 const out={$description:'Lissome motion tokens (W3C Design Tokens 2025.10)',motion:{}}
 for(const n of names){
  const s=motionScale[n],p=personalities[n]
  if(!s||!p)throw Error('Unknown personality '+n)
  const ms=v=>({$type:'duration',$value:{value:v,unit:'ms'}})
  out.motion[n]={
   $description:p.hint,
   duration:{short:ms(s.durations[0]),medium:ms(s.durations[1]),long:ms(s.durations[2])},
   easing:{standard:{$type:'cubicBezier',$value:[...s.easing]},spring:{$type:'cubicBezier',$value:[...s.spring]}},
   template:{speed:{$type:'number',$value:p.speed},damping:{$type:'number',$value:p.damping}}
  }
 }
 return out
}

function motionCSS(name){
 const names=name?[name]:Object.keys(motionScale)
 let vars='',quiet=''
 for(const n of names){
  const s=motionScale[n]
  if(!s)throw Error('Unknown personality '+n)
  ;['short','medium','long'].forEach((k,i)=>{vars+=' --forma-'+n+'-duration-'+k+': '+s.durations[i]+'ms;\n';quiet+=' --forma-'+n+'-duration-'+k+': 1ms;\n'})
  vars+=' --forma-'+n+'-easing: cubic-bezier('+s.easing.join(', ')+');\n --forma-'+n+'-spring: cubic-bezier('+s.spring.join(', ')+');\n'
 }
 return '/* Lissome motion tokens */\n:root {\n'+vars+'}\n@media (prefers-reduced-motion: reduce) {\n :root {\n'+quiet.replace(/^ /gm,'  ')+' }\n}\n'
}

function applyRecipe(config,name){
 const r=recipes[name]
 if(!r)return {...config}
 return applyBrand(applyPersonality(config,r.personality),r)
}
