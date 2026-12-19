// Glue only: inline the <style> and <script> of each Lissome component into page.html, once per component.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
const [,, here, work, ...parts]=process.argv
let styles='',scripts=''
for(const p of parts){
 const s=readFileSync(join(work,'parts',p+'.html'),'utf8')
 for(const m of s.matchAll(/<style>([\s\S]*?)<\/style>/g))styles+=m[1].trim()+'\n'
 for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))scripts+=m[1].trim()+'\n'
}
const site=join(work,'site');mkdirSync(site,{recursive:true})
const page=readFileSync(join(here,'page.html'),'utf8').replace('/*{{components-css}}*/',()=>styles).replace('/*{{components-js}}*/',()=>scripts)
writeFileSync(join(site,'index.html'),page)
for(const f of ['site.css','site.js'])copyFileSync(join(here,f),join(site,f))
// The stills that lissome add copies are not shipped: this site retints the hero, so the module skips them and keeps a tinted gradient.
copyFileSync(join(work,'motion','silk-canopy.mjs'),join(site,'silk-canopy.mjs'))
