const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname+'/../dist')
const read=p=>fs.readFileSync(p,'utf8'),catalogue=JSON.parse(read('registry.json')).templates
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]))
const pages=['','library.html','motion-icons.html','essentials.html','site-preview.html','builder.html','composer.html','gallery.html','privacy.html','pricing.html','brands.html',...fs.readdirSync('brands').filter(n=>n.endsWith('.html')).map(n=>'brands/'+n)]
pages.push('evidence/index.html',...catalogue.filter(t=>!t.retired).map(t=>'evidence/'+t.slug+'.html'))
for(const page of pages)assert(urls.some(u=>u.pathname==='/'+page),page)
assert.equal(urls.length,catalogue.filter(t=>!t.retired).length+pages.length)
assert.equal(new Set(urls.map(u=>u.href)).size,urls.length)
for(const url of urls)assert(fs.existsSync(url.pathname.slice(1)||'index.html'),url.href)
for(const item of catalogue){
 const route='t/'+item.slug+'.html',s=read(route)
 const url=urls.find(u=>u.pathname==='/'+route)
 assert(item.retired?!url:url&&s.includes('rel="canonical" href="'+url.href+'"'),item.slug)
 assert.equal(s.includes('href="../evidence/'+item.slug+'.html"'),!item.retired,item.slug)
 assert(s.includes('data-preview="'+item.id+'"'))
 assert(s.includes('../library.html#'+item.slug+'"'))
 for(const [,file] of s.matchAll(/(?:href|src)="([^"#]+)"/g)){
  if(!file.startsWith('https:'))assert(fs.existsSync('t/'+file),file)
 }
}
const links=[...read('gallery.html').matchAll(/href="library.html#([^?]+)\?([^"]+)"/g)]
assert.equal(links.length,9)
for(const [,slug,q] of links){
 const item=catalogue.find(t=>t.slug===slug);assert(item)
 const opts=new URLSearchParams(q.replaceAll('&amp;','&'))
 assert.match(opts.get('tint'),/^#[0-9a-f]{6}$/i)
 assert(+opts.get('speed')>0)
}
console.log(catalogue.length+' canonicals, '+links.length+' mixes and '+urls.length+' sitemap routes passed')
