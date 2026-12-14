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
const sample='<title>Page · Forma</title> ?Forma:Studio {Forma,Studio} Forma.toString() startForma FormaMotion Forma-205.zip'
const hits=classify(sample).length
if(rewrite(sample).replace(/Forma/g,'')!==sample.replace(/Forma/g,'')&&b.name==='Forma')bad.push('rewrite changed text while name is Forma')
if(hits!==1)bad.push('expected exactly one display occurrence in sample, got '+hits)
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
console.log('Brand: name '+b.name+', candidate '+b.candidateName+', '+(Object.keys(b.frozen).length-1)+' frozen groups intact, rewrite rules classify identifiers safely.')
