// Package only the measured pages and their local assets for download.
const fs=require('node:fs'),path=require('node:path')
const {generate}=require('./evidence-pages.cjs')
const root=path.resolve(process.argv[2]||'reports/output')
const out=path.join(root,'evidence')
generate({offline:true,data:path.join(root,'data'),out})
for(const asset of ['inter.woff2','mark.svg'])fs.copyFileSync(path.join('dist',asset),path.join(root,asset))
for(const t of require('../dist/registry.json').templates){
 if(t.retired)continue
 fs.copyFileSync(path.join('dist',t.id+'.webp'),path.join(root,t.id+'.webp'))
}
