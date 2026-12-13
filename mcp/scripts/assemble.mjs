import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
const core='const catalogue='+read('snapshot/catalogue.json')+'\n'+read('../dist/platforms.js')+'\n'+read('worker/core.js')
const local=core+'\n'+read('worker/stdio.js')
fs.writeFileSync('worker/index.js',core+'\nconst localSource='+JSON.stringify(local)+'\nconst page='+JSON.stringify(read('worker/page.html'))+'\n'+read('worker/http.js'))
