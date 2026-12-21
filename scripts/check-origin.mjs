// One production origin: canonicals, social URLs, the sitemap and robots must all use scripts/origin.json.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const dist=path.resolve(import.meta.dirname,'../dist')
const {origin}=JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname,'origin.json'),'utf8'))
const read=n=>fs.readFileSync(path.join(dist,n),'utf8')
assert.match(read('robots.txt'),new RegExp('Sitemap: '+origin.replaceAll('.','\\.')+'/sitemap\\.xml'))
for(const [,loc] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g))assert(loc.startsWith(origin+'/'),loc)
let pages=0
for(const dir of ['.','t'])for(const name of fs.readdirSync(path.join(dist,dir)).filter(n=>n.endsWith('.html'))){
 const s=read(path.join(dir,name))
 for(const [,tag] of s.matchAll(/<(?:link rel="canonical"|meta property="og:url")[^>]*>/g).map(m=>[0,m[0]])){
  const url=tag.match(/(?:href|content)="([^"]+)"/)?.[1]
  assert(url?.startsWith(origin+'/'),name+': '+tag)
 }
 pages++
}
console.log('Production origin '+origin+' is the only canonical host across '+pages+' pages, the sitemap and robots')
