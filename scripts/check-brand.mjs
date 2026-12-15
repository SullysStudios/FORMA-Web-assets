// Brand constants (S2-C4): brand.json is valid and every frozen public identifier still exists in source.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {classify,rewrite} from './rebrand.mjs'
const root=join(fileURLToPath(import.meta.url),'..','..'),read=f=>readFileSync(join(root,f),'utf8')
const b=JSON.parse(read('dist/brand.json')),bad=[]
for(const k of ['name','legacyName','candidateName','frozen'])if(!b[k])bad.push('brand.json missing '+k)
const all=['dist/spec.js','dist/forma.js','dist/element.js','dist/editor.js','dist/tools.js','dist/recipes.js','dist/app.js','schema/forma-spec.v1.json'].map(read).join('\n')
for(const [k,v] of Object.entries({specEnvelope:b.frozen.specEnvelope,presetMarker:b.frozen.presetMarker,cssVariablePrefix:b.frozen.cssVariablePrefix,customElement:b.frozen.customElement}))if(!all.includes(v))bad.push('frozen '+k+' "'+v+'" not found in source')
const proSrc=read('dist/pro.js')
for(const k of b.frozen.storagePrefixes.filter(k=>k==='forma-licence'))if(!proSrc.includes("'"+k+"'"))bad.push('frozen storage name "'+k+'" missing from dist/pro.js')
const L=b.legacyName,sample=`<title>Page · ${L}</title> ?${L}:Studio {${L},Studio} ${L}.toString() start${L} ${L}Motion ${L}-205.zip`
const hits=classify(sample).length
if(b.name===L&&rewrite(sample)!==sample)bad.push('rewrite changed text while the name is unchanged')
if(rewrite(sample)!==sample.replace('Page · '+L,'Page · '+b.name))bad.push('rewrite must change only the display occurrence')
if(hits!==1)bad.push('expected exactly one display occurrence in sample, got '+hits)
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
console.log('Brand: name '+b.name+', candidate '+b.candidateName+', '+(Object.keys(b.frozen).length-1)+' frozen groups intact, rewrite rules classify identifiers safely.')
