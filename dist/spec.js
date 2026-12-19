// Lissome spec v1: one versioned envelope for templates, scenes and pages.
// Validation stays in validate() and readScene(); this file adds the version, the page (project) check and migration.
// Writers call toSpec(). Readers call fromSpec(), which also accepts every older bare shape:
// a template config ({id,...}), a Library export ({forma:2,options}), a scene ({version:3,layers}) and a builder page ({pages}).
const LISSOME_SPEC='forma/1'
const SPEC_KINDS=['template','scene','project']
function specKind(x){
 if(!x||typeof x!=='object'||Array.isArray(x))return null
 if(x.spec===LISSOME_SPEC)return SPEC_KINDS.includes(x.kind)?x.kind:null
 if(x.forma!==undefined&&x.forma!==2)return null
 if(x.version===3&&Array.isArray(x.layers))return 'scene'
 if(Array.isArray(x.pages))return 'project'
 if(x.forma===2&&x.options&&typeof x.options==='object')return 'template'
 if(x.options&&typeof x.options==='object'&&Number.isInteger(x.options.id))return 'template'
 if(Number.isInteger(x.id))return 'template'
 return null
}
function toSpec(x){
 const kind=specKind(x)
 if(!kind)throw Error('Not a Lissome template, scene or page')
 if(x.spec===LISSOME_SPEC)return x
 return {spec:LISSOME_SPEC,kind,[kind]:kind==='template'&&x.options&&!Number.isInteger(x.id)?x.options:x}
}
// A builder page: a title, brand sync settings and its sections (scenes). Colours default for files that predate them.
// An envelope is checked strictly; a bare file from an older builder keeps the old leniency (long title cut, bad colour reset).
function readProject(o,scene,legacy){
 const colour=c=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c),bad=()=>{throw Error('Invalid page file')}
 if(!o||typeof o!=='object'||Array.isArray(o)||!Array.isArray(o.pages))bad()
 if(legacy)return {title:String(o.title||'My landing page').slice(0,90),sync:o.sync===true,accent:colour(o.accent)?o.accent:'#ba9bff',bg:colour(o.bg)?o.bg:'#0d0c13',pages:o.pages.map(p=>scene(p))}
 if(o.title!==undefined&&(typeof o.title!=='string'||o.title.length>90))bad()
 if(o.sync!==undefined&&typeof o.sync!=='boolean')bad()
 for(const k of ['accent','bg'])if(o[k]!==undefined&&!colour(o[k]))bad()
 return {title:o.title??'My landing page',sync:o.sync===true,accent:o.accent??'#ba9bff',bg:o.bg??'#0d0c13',pages:o.pages.map(p=>scene(p))}
}
function fromSpec(x,check={}){
 if(x&&typeof x.spec==='string'&&x.spec!==LISSOME_SPEC)throw Error('Unsupported Lissome spec '+x.spec)
 const doc=toSpec(x)
 if(!SPEC_KINDS.includes(doc.kind)||!doc[doc.kind])throw Error('Invalid Lissome spec file')
 const v=check.validate||(typeof validate==='function'?validate:null)
 const r=check.readScene||(typeof readScene==='function'?readScene:null)
 if(doc.kind==='template'){
  if(!v)throw Error('No template validator')
  const t=structuredClone(doc.template)
  if(t&&Array.isArray(t.images))t.images=t.images.map(i=>i??'') // older Library files saved empty image slots as null
  return {kind:'template',template:v(t)}
 }
 if(!r)throw Error('No scene validator')
 if(doc.kind==='project')return {kind:'project',project:readProject(structuredClone(doc.project),r,x!==doc)}
 return {kind:'scene',scene:r(structuredClone(doc.scene))}
}
