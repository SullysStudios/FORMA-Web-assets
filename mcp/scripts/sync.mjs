import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
const dir=process.argv[2]
if(!dir)throw Error('Provide the Lissome dist directory')
const read=n=>fs.readFileSync(path.join(dir,n),'utf8')
const registry=JSON.parse(read('registry.json'))
const source=read('presets.js')
const {finishNames,rigs,presets,tips,usesMesh,isCloud}=new Function(source+'\nreturn {finishNames,rigs,presets,tips,usesMesh,isCloud}')()
const bundles={},images=[]
for(const t of registry.templates){
 const code=read(t.module),index=code.indexOf('function usesMesh(')
 if(index<0)throw Error(t.slug)
 const kind=usesMesh(t.id)?'mesh':t.id>=260?'studio-'+Math.floor(t.id/20):'studio'
 if(bundles[kind]&&bundles[kind]!==code.slice(index))throw Error('Runtime mismatch')
 bundles[kind]=code.slice(index)
 Object.assign(t,{kind,solid:kind==='mesh'&&!isCloud(t.id),detailLabel:presets[t.id][5],interaction:tips[t.id]})
 images.push(execFileSync('convert',[path.join(dir,t.thumbnail),'-background','#141419','-alpha','remove','-thumbnail','300x185','-quality','78','jpeg:-']).toString('base64'))
}
const engine=['presets','lissome','components','spectra','scenes','tokens','recipes'].map(n=>read(n+'.js')).join('\n')
const E=new Function(engine+'\nreturn {elementLayer,personalities,quietUses,motionTokens,motionCSS,recipes,motionScale}')()
const layer=E.elementLayer(0);delete layer.cfg;delete layer.name
const motion={tokens:E.motionTokens(),css:Object.fromEntries(Object.keys(E.motionScale).map(n=>[n,E.motionCSS(n)])),allCSS:E.motionCSS(),personalities:E.personalities,quietUses:E.quietUses,recipes:E.recipes}
const schema=JSON.parse(fs.readFileSync(path.join(dir,'../schema/forma-spec.v1.json'),'utf8'))
const X=new Function(read('essentials.js')+'\n'+read('essentials-plus.js')+'\nreturn {essentials,essentialGroups,essentialParts,essentialSource}')()
const kit=X.essentials.map(e=>({slug:e.slug,name:e.name,group:e.group,summary:e.summary,api:e.api||'',source:X.essentialSource(e),...X.essentialParts(e)}))
fs.writeFileSync('snapshot/catalogue.json',JSON.stringify({...registry,finishNames,rigs,images,bundles,motion,layer,schema,essentials:{groups:X.essentialGroups,items:kit}}))
