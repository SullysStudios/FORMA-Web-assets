// Builds the three release downloads into build/downloads/ with SHA256SUMS. Used by CI and by hand.
// Needs Node and Python 3 (as `python`). Does not publish anything. See docs/DOWNLOADS.md.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,statSync,rmSync,mkdirSync} from 'node:fs'
const out='build/downloads'
const jobs=[['scripts/icon-pack.cjs','Lissome-icons.zip'],['scripts/build-pack.cjs','Lissome-Templates.zip'],['scripts/scenes-pack.cjs','Lissome-Scenes.zip']]
const MAX=1.9*1024**3 // GitHub allows 2 GB per release asset
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true})
const sums=[]
for(const [script,file] of jobs){
 execFileSync('node',[script],{stdio:['ignore','inherit','inherit']})
 const size=statSync(out+'/'+file).size
 if(!size||size>MAX)throw Error(file+' is '+size+' bytes')
 sums.push(createHash('sha256').update(readFileSync(out+'/'+file)).digest('hex')+'  '+file)
 console.log(file+' '+(size/1048576).toFixed(1)+' MB')
}
writeFileSync(out+'/SHA256SUMS',sums.join('\n')+'\n')
console.log(sums.join('\n'))
