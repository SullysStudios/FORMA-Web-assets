// Reproducible SVG archive. Keep asset slugs separate from preset IDs.
const fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const read=name=>fs.readFileSync('dist/'+name,'utf8')
const {items,svg}=new Function(read('motion-icons.js')+'\nreturn MotionIcons')()
const files={
  'LICENSE.txt':fs.readFileSync('LICENSE','utf8'),
  'README.txt':[
    'Open index.html locally to search, adjust and export the 200 Lissome motion icons.',
    'The SVG folders contain the same artwork for dark backgrounds in three formats.',
    'load plays once on insertion. still has no animation. hover needs inline SVG in a button or link for keyboard focus.',
    'For light surfaces, set Ink to a dark colour in the editor. The preview background adapts to Ink. The SVG stays transparent.',
    'Animated versions respect reduced motion. Give controls clear labels and hide decorative SVGs with aria-hidden="true".',
    'Use catalogue.csv for the name, slug, collection and individual design reason for every icon.'
  ].join('\n'),
  'catalogue.csv':[['Name','Slug','Collection','Why it works'],...items.map(i=>[i.name,i.slug,i.group,i.why])]
    .map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n')
}
for(const item of items) for(const trigger of ['load','hover','still']){
  files[trigger+'/'+item.slug+'.svg']=svg(item,{trigger})
}
files['index.html']=read('motion-icons.html')
  .replace('<script defer src="analytics.js"></script>','')
  .replace('href="./"','href="index.html"')
  .replace('href="library.html"','href="catalogue.csv"')
  .replace('>Library</a>','>Catalogue CSV</a>')
  .replace(/<a class="pack"[^>]*>Download set ↓<\/a>/,'<a class="pack" href="README.txt">How to use</a>')
for(const name of ['motion-icons.js','icon-library.js','motion-icons.css','mark.svg','Inter-LICENSE.txt']) files[name]=read(name)
// Release download, not a tracked file. See docs/DOWNLOADS.md.
const out='build/downloads/Lissome-icons.zip'
fs.mkdirSync('build/downloads',{recursive:true})
execFileSync('python',['-c',`
import sys,json,zipfile,xml.etree.ElementTree as ET
files=json.load(sys.stdin)
with zipfile.ZipFile(sys.argv[1],'w') as z:
    for name,content in files.items():
        if name.endswith('.svg'): ET.fromstring(content)
        z.writestr(zipfile.ZipInfo(name),content,compress_type=zipfile.ZIP_DEFLATED)
    z.writestr(zipfile.ZipInfo('inter-latin.woff2'),open('dist/inter-latin.woff2','rb').read())
`,out],{input:JSON.stringify(files)})
console.log(items.length+' icons packed with offline editor and catalogue.')
