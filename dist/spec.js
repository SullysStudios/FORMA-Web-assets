// Forma spec v1: one versioned envelope for templates and scenes.
// Validation stays in validate() and readScene(); this file adds the version and migration.
const FORMA_SPEC='forma/1'
function specKind(x){
 if(x&&x.spec===FORMA_SPEC)return x.kind
 if(x&&x.version===3&&Array.isArray(x.layers))return 'scene'
 if(x&&Number.isInteger(x.id))return 'template'
 return null
}
function toSpec(x){
 const kind=specKind(x)
 if(!kind)throw Error('Not a Forma template or scene')
 if(x.spec===FORMA_SPEC)return x
 return kind==='scene'?{spec:FORMA_SPEC,kind,scene:x}:{spec:FORMA_SPEC,kind,template:x}
}
function fromSpec(x,check={}){
 if(x&&typeof x.spec==='string'&&x.spec!==FORMA_SPEC)throw Error('Unsupported Forma spec '+x.spec)
 const doc=toSpec(x)
 if(!['template','scene'].includes(doc.kind)||!doc[doc.kind])throw Error('Invalid Forma spec file')
 const v=check.validate||(typeof validate==='function'?validate:null)
 const r=check.readScene||(typeof readScene==='function'?readScene:null)
 if(doc.kind==='template'){if(!v)throw Error('No template validator');return {kind:'template',template:v(structuredClone(doc.template))}}
 if(!r)throw Error('No scene validator')
 return {kind:'scene',scene:r(structuredClone(doc.scene))}
}
