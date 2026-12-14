// Fails if any tracked text file still holds a merge conflict marker. Guards against committing an unresolved merge.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8',maxBuffer:1<<28}).split('\0').filter(f=>f&&!/\.(webp|png|jpe?g|gif|zip|glb|woff2?|ico|pdf)$/i.test(f))
const bad=[]
for(const f of files){
 let text;try{text=readFileSync(f,'utf8')}catch{continue}
 const lines=text.split('\n')
 lines.forEach((l,i)=>{if(/^(<{7}|>{7})( |$)/.test(l)||(l==='======='&&lines.slice(Math.max(0,i-400),i).some(x=>/^<{7}( |$)/.test(x))))bad.push(f+':'+(i+1))})
}
if(bad.length){console.error('Unresolved merge conflict markers:\n'+bad.slice(0,20).join('\n'));process.exit(1)}
console.log('No merge conflict markers in '+files.length+' tracked files')
