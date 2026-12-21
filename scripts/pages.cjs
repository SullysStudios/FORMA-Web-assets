// Rebuild only the catalogue routes owned by this generator.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'../dist'),out=path.join(root,'t')
const {templates}=JSON.parse(fs.readFileSync(path.join(root,'registry.json'),'utf8'))
const base=new URL('./',fs.readFileSync(path.join(root,'index.html'),'utf8').match(/property="og:url" content="([^"]+)"/)[1]).href
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const urls=['','library.html','motion-icons.html','essentials.html','site-preview.html','builder.html','composer.html','gallery.html','privacy.html','pricing.html']
urls.push('evidence/index.html',...templates.filter(t=>!t.retired).map(t=>'evidence/'+t.slug+'.html'))
urls.push('brands.html',...fs.readdirSync(path.join(root,'brands')).filter(n=>n.endsWith('.html')).sort().map(n=>'brands/'+n))
const names=Object.fromEntries(new Function(fs.readFileSync(path.join(root,'essentials.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'essentials-plus.js'),'utf8')+'\nreturn essentials')().map(e=>[e.slug,e.name]))
fs.mkdirSync(out,{recursive:true})
const made=[]
for(const item of templates){
 const {id,slug,name,group,colour,mood,use,thumbnail,defaults}=item
 if(!/^[a-z0-9-]+$/.test(slug)||urls.includes('t/'+slug+'.html'))throw Error('Invalid or duplicate slug '+slug)
 const route='t/'+slug+'.html',url=base+route,title=esc(name+' · '+group+' | Lissome'),desc=esc(item.reason||'Preview '+name+' in motion. Customise the '+colour+' palette and timing for your '+use+', then export the design for your website.')
 made.push(route);if(!item.retired)urls.push(route)
 const working=item.essentials&&item.essentials.length?`<section class="working" style="margin-bottom:3rem" aria-labelledby="workingLissome"><h2 id="workingLissome">Need the working version?</h2><p>This template is a picture of an interface part. These Essentials are real HTML with keyboard and screen reader support:</p><div class="cards">${item.essentials.map(s=>`<a href="../essentials.html#${s}">${esc(names[s]||s)} ↗</a>`).join('')}</div></section>`:''
 const related=templates.filter(t=>t.group===group&&t.id!==id&&!t.retired).slice(0,3)
 const page=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${base+thumbnail}"><meta property="og:image:alt" content="${esc(name)} preview">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${base+thumbnail}">
<link rel="icon" href="../mark.svg"><link rel="stylesheet" href="../discovery.css"><link rel="stylesheet" href="../access.css"><link rel="stylesheet" href="../token-panel.css"></head>
<body><a class="skipLissome" href="#mainLissome">Skip to content</a><header><a class="brand" href="../"><img src="../mark.svg" alt="">Lissome</a><a href="../gallery.html">Mix gallery</a><a href="../library.html">Library</a></header>
<main id="mainLissome" tabindex="-1"><section class="feature"><div><p class="eyebrow">${esc(group)}</p><h1>${esc(name)}</h1><p>${desc}</p>
<p class="tags">${esc(mood)} · ${esc(use)} · ${esc(colour)}</p><a class="cta" href="../library.html#${slug}">Customise in Library ↗</a>${item.retired?'':`<p><a href="../evidence/${slug}.html">View evidence report</a></p>`}</div>
<div class="art" style="--tone:${defaults.tint}"><img src="../${thumbnail}" alt="${esc(name)}"><button data-preview="${id}" aria-label="Play preview of ${esc(name)}">Play preview</button></div></section>${working}<section class="tokens" aria-labelledby="tokensHeading" style="margin-bottom:3rem;--accent:#c8afff"><h2 id="tokensHeading">Motion tokens</h2><p>Take this timing with you as CSS custom properties or Design Tokens JSON. Choose the personality that fits your brand.</p><details data-token-panel open></details></section>
<h2>More from ${esc(group)}</h2><div class="cards">${related.map(t=>`<a href="${t.slug}.html"><img loading="lazy" src="../${t.thumbnail}" alt="">${esc(t.name)} ↗</a>`).join('')}</div></main>
<script src="../tokens.js"></script><script src="../recipes.js"></script><script src="../token-panel.js"></script><script src="../token-page.js"></script><script src="../discovery.js"></script><script src="../sitenav.js"></script></body></html>\n`
 fs.writeFileSync(path.join(root,route),page)
}
for(const name of fs.readdirSync(out))if(/^[a-z0-9-]+\.html$/.test(name)&&!made.includes('t/'+name))fs.unlinkSync(path.join(out,name))
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n')
console.log(templates.length+' landing pages and '+urls.length+' sitemap URLs')
