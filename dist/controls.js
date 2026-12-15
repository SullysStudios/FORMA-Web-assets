// Which controls apply to which template. One adapter for the Library, Composer and builder.
// The measured matrix is dist/controls.json (scripts/controls.cjs, also published as `controls` in registry.json).
// Until it has loaded, or when it cannot be fetched (file:// pages, offline), every control applies,
// which is what the tools did before the matrix existed. Hiding a control never changes saved data.
// Needs presets.js for names. Pure apart from loadControls(), which fetches one small file.

const CONTROL_NAMES=['speed','intensity','colour','personality','brand','shape']
const CONTROL_LABELS={speed:'Speed',intensity:'Distortion and motion strength',colour:'Colour',personality:'Motion personality',brand:'Brand',shape:'Shape'}
// Plain-language reasons, written from what the measurements actually say: the control changes nothing visible.
const CONTROL_REASONS={
 speed:'it does not change this template',
 intensity:'it does not change this template',
 colour:'this template uses its own fixed palette, so a tint changes nothing',
 personality:'it does not change this template',
 brand:'neither a brand colour nor a font changes this template',
 shape:'only 3D object templates can take another shape or a 3D model'
}
// Saved values that belong to each control, used to say "saved but not used".
const CONTROL_FIELDS={speed:['speed'],intensity:['detail','blend'],colour:['tint'],personality:[],brand:['tint','font'],shape:['shape','model']}

let controlMatrix=null
const controlSlug=id=>presets[id][0].toLowerCase().replaceAll(' ','-')

function setControlMatrix(matrix){
 controlMatrix=matrix&&typeof matrix==='object'?matrix:null
 if(typeof document!=='undefined')document.dispatchEvent(new Event('forma:controls'))
}
function controlsFor(id){
 const list=controlMatrix&&presets[id]&&controlMatrix[controlSlug(id)]
 return Array.isArray(list)?CONTROL_NAMES.filter(c=>list.includes(c)):CONTROL_NAMES.slice()
}
function supports(id,control){return controlsFor(id).includes(control)}
// [{control,label,reason}] for every control this template ignores, in matrix order.
function unsupportedFor(id){
 const on=controlsFor(id)
 return CONTROL_NAMES.filter(c=>!on.includes(c)).map(c=>({control:c,label:CONTROL_LABELS[c],reason:CONTROL_REASONS[c]}))
}
function describeUnsupported(id){
 const list=unsupportedFor(id)
 if(!list.length)return ''
 return list.map(({label,reason})=>label+' does not apply: '+reason+'.').join(' ')
}
// Controls the template ignores but whose saved value differs from the template's defaults.
// The value stays in the data. The UI only says so.
function savedButUnused(id,config,defaults){
 return unsupportedFor(id).filter(({control})=>CONTROL_FIELDS[control].some(k=>config[k]!==undefined&&JSON.stringify(config[k])!==JSON.stringify(defaults?.[k]))).map(({control})=>control)
}
function loadControls(url){
 if(typeof fetch!=='function')return Promise.resolve(null)
 return fetch(url).then(r=>r.ok?r.json():null).then(j=>{setControlMatrix(j&&j.templates);return controlMatrix}).catch(()=>null)
}
if(typeof document!=='undefined'&&document.currentScript&&/^https?:|^file:/.test(document.currentScript.src)&&!/^file:/.test(document.currentScript.src))
 loadControls(document.currentScript.src.replace(/controls\.js(\?.*)?$/,'controls.json'))
