// Design tokens and motion personalities. Pure functions over a template config:
// no DOM access and no state, so the result can be exported like any other config.
// Needs presets.js for usesMesh and metadata.

const personalities={
 calm:{label:'Calm',hint:'Slow, soft drift. For wellbeing, finance and education.',speed:.6,damping:72,physics:1,blend:22},
 luxury:{label:'Luxury',hint:'Unhurried sway with weight. For premium products and studios.',speed:.75,damping:64,physics:0,blend:28},
 playful:{label:'Playful',hint:'Bouncy squash and stretch. For consumer apps and events.',speed:1.25,damping:30,physics:6,blend:50},
 bold:{label:'Bold',hint:'Fast, punchy pulses. For launches, sport and campaigns.',speed:1.5,damping:22,physics:7,blend:60}
}
// Interface and content templates stay readable: body motion is capped and limited to sway or bob.
const quietUses=['button','menu','chart','landing page','section','content','separator']

function applyPersonality(config,name){
 const p=personalities[name]
 if(!p)return {...config}
 const out={...config,speed:p.speed,damping:p.damping},quiet=quietUses.includes(metadata(config.id).use)
 // 3D templates keep their own physics: on the mesh renderer each value is a different deformation.
 if(usesMesh(config.id)){out.blend=Math.round(Math.min(100,(config.blend||34)*p.blend/34));return out}
 out.physics=quiet?(p.physics===1?1:0):p.physics
 out.blend=quiet?Math.min(12,Math.round(p.blend/4)):p.blend
 return out
}

// Brand tokens: tint (#rrggbb) and font family. Invalid values are ignored, never thrown,
// so a half-filled brand panel cannot break a template.
function applyBrand(config,brand={}){
 const out={...config}
 if(/^#[0-9a-f]{6}$/i.test(brand.tint||''))out.tint=brand.tint.toLowerCase()
 if(/^[- A-Za-z0-9_]{1,56}$/.test(brand.font||''))out.font=brand.font.trim()
 return out
}

// Tasteful remix: the same seed always gives the same mix. Random numbers are drawn in a fixed
// order, so locking one part (motion, finish, camera) never changes the others.
const remixPalette=['#a886ff','#7fd8be','#ff9c69','#91bdff','#ff84af','#d6ed87','#ffd166','#5ad1e6','#c9b7fa','#ff7a6b','#86dcec','#e8c39e']
function remixConfig(config,seed,lock={}){
 let r=(seed>>>0)||1
 const rnd=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296,pick=a=>a[Math.floor(rnd()*a.length)],range=(a,b)=>a+rnd()*(b-a)
 const id=config.id,mesh=usesMesh(id),quiet=quietUses.includes(metadata(id).use),out={...config}
 const motion={physics:quiet?pick([0,1]):pick([0,1,2,3,4,6,7]),blend:Math.round(quiet?range(4,14):range(25,70)),speed:Math.round(range(.7,1.4)*10)/10,reverse:rnd()<.2,detail:Math.round(range(35,80))}
 const roll=rnd(),surface={tint:pick(remixPalette),material:quiet||roll<.55?0:roll<.9?1:2}
 const solid={material:0,finish:1+Math.floor(rnd()*40),angle:Math.floor(rnd()*180),grain:Math.round(range(25,75)),sheen:Math.round(range(35,80))}
 const camera={rig:1+Math.floor(rnd()*5),travel:Math.round(range(30,70))}
 if(!lock.motion){Object.assign(out,motion);if(mesh)out.physics=config.physics}
 if(!lock.finish){Object.assign(out,surface);if(mesh&&!isCloud(id))Object.assign(out,solid)}
 if(mesh&&!lock.camera)Object.assign(out,camera)
 return out
}
