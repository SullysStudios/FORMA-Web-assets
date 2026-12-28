#!/usr/bin/env node
// Lissome CLI. Uses the same engine as the MCP server, so results match the hosted and local MCP exactly.
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,copyFileSync,statSync} from 'node:fs'
import {resolve,join,basename} from 'node:path'
import {createRequire} from 'node:module'
import {kits,kitList,BASE as KIT_BASE,FORM_JS} from '../kits/index.mjs'
import {deflateSync} from 'node:zlib'

const root=new URL('../',import.meta.url)
const read=f=>readFileSync(new URL(f,root),'utf8')
const source='const catalogue='+read('mcp/snapshot/catalogue.json')+'\n'+read('dist/platforms.js')+'\n'+read('mcp/worker/core.js')+'\nexport {run,info,tools,catalogue}'
const social=await import('data:text/javascript;base64,'+Buffer.from(read('dist/social.js')+'\nexport {socialCardSvg,socialMeta,faviconSvg,faviconPixels,faviconHtml,encodePng,encodeIco,parseTint}').toString('base64'))
const {run,info,catalogue}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))

const help=`Lissome ${info.version}: website motion from the terminal

Usage: lissome <command> [options]

  list [query]                 Search templates (--limit n, --offset n, --free, --pro)
  show <template>              Defaults and supported settings
  essentials [query]           Working UI components (--group name)
  init                         Detect your framework and save lissome.config.json
                               (--format f, --dir path, --force)
  kits                         List the page kits (404, coming-soon, maintenance, link-in-bio,
                               event, menu, case-study, waitlist) for init --pages
  init --pages home,about,work Pro: multi-page plain-HTML starter sharing one nav and
                               theme (--site "Name", --brand kit.json, --dir path,
                               --base /sub/path/ for the 404 page's links and assets,
                               --hero liquid-knot to add a 3D hero to the kits that have one)
  add <template|essential>     Write a ready-to-use component
                               (essentials: --format snippet or split)
      --format <f>             html (default), embed, module, react, preset,
                               vue, svelte, webflow, framer, wordpress, shopify
      --set key=value          Override a setting (repeatable)
      --personality <p>        calm, luxury, playful or bold
      --recipe <r>             quiet-studio, clear-clinic, launch-night, weekend-club
  brand <logo.svg|png>         Pro: build a brand kit (brand.json) from a logo's colours and fonts
                               (--out file, --name text, --mode auto|light|dark, --accent #hex)
  poster <template>            Pro: render a still in your brand colours (--brand kit.json, --set tint=#hex)
                               Needs Playwright with Chromium; the CLI does not install it
  social <template>            1200x630 social card (SVG, offline) from the template's still; add --png to render a PNG
                               (--title, --subtitle, --url https://site, --image file, --brand kit.json, --set tint=#hex)
                               --png needs Playwright with Chromium (no WebGL); the CLI does not install it
  favicon [template]           Animated SVG favicon (still when reduced motion is on), static SVG, .ico and touch icons
                               in the template's colour (--set tint=#hex, --brand kit.json, --out dir)
  variations <template>        Reproducible setting mixes (--count n, --seed n)
  compose <template...>        Scene file for Composer and builder
      --name <text>  --driver Loop|Once|Scroll  --background #rrggbb
  tokens                       Motion tokens (--format dtcg|css, --personality p)
  validate <file>              Check a preset, config, scene or page against Lissome spec v1
  licence [key]                Check a licence key offline, or show your plan (--file <path>, LISSOME_LICENCE)
  mcp                          Start the local MCP server on stdio

Common: --out <dir or file>, --force to overwrite, --json for raw output,
--licence <key> (or LISSOME_LICENCE) for Pro: commercial use, no credit, brand kits, showcase templates.\n--brand <file> applies a brand kit (colours, radius, headings) to an add. Pro.
With lissome.config.json, add uses its format and folder when you leave them out.
Examples:
  lissome list particles
  lissome add submit-states --out components
  lissome add liquid-knot --format react --recipe quiet-studio --out src/motion
  lissome compose liquid-knot magnetic-cta --name "Launch" --out launch.forma.json
`

function parse(argv){
 const args={_:[],set:[]}
 for(let i=0;i<argv.length;i++){
  const a=argv[i]
  if(!a.startsWith('--')){args._.push(a);continue}
  const key=a.slice(2)
  if(['force','json','help','version','free','pro','png'].includes(key)){args[key]=true;continue}
  const value=argv[++i]
  if(value===undefined)throw Error('--'+key+' needs a value')
  if(key==='set')args.set.push(value);else args[key]=value
 }
 return args
}
const value=v=>v==='true'?true:v==='false'?false:v!==''&&Number.isFinite(Number(v))?Number(v):v
function settings(list){
 const out={}
 for(const pair of list){
  const i=pair.indexOf('=')
  if(i<1)throw Error('Use --set key=value')
  out[pair.slice(0,i)]=value(pair.slice(i+1))
 }
 return out
}
function call(name,args){
 const r=run(name,args)
 if(r.isError)throw Error(r.content[0].text)
 return JSON.parse(r.content[0].text)
}
function save(path,text,force){
 if(existsSync(path)&&!force)throw Error(path+' exists. Use --force to overwrite.')
 writeFileSync(path,text)
 console.log('Wrote '+path)
}
function full(args){
 let out='',part=1,r
 do{r=call('export_component',{...args,part:part++});out+=r.source}while(part<=r.parts)
 return {...r,source:out}
}
// Hero templates ship real stills (dist/posters). Copy them beside the component and point the component at them.
function posterWire(template,format,source,dir,force){
 const tint=catalogue.templates.find(t=>t.slug===template)?.defaults?.tint||''
 const files=[template+'.webp',template+'-600.webp'],from=f=>new URL('dist/posters/'+f,root)
 if(!files.every(f=>existsSync(from(f))))return {source,wired:false}
 const set=template+'-600.webp 600w, '+template+'.webp 1440w'
 let out=source
 if(format==='html'||format==='embed')out=source.replace('<canvas ','<canvas data-poster="'+template+'.webp" data-poster-set="'+set+'"'+(tint?' data-poster-tint="'+tint+'"':'')+' ')
 else if(format==='module'||format==='react')out=source.replace('{...preset,...overrides}','{posterImage:new URL("'+template+'.webp",import.meta.url).href,'+(tint?'posterTint:"'+tint+'",':'')+'posterSet:new URL("'+template+'-600.webp",import.meta.url).href+" 600w, "+new URL("'+template+'.webp",import.meta.url).href+" 1440w",...preset,...overrides}')
 else return {source,wired:false}
 if(out===source)return {source,wired:false}
 for(const f of files){const to=join(dir,f);if(!existsSync(to)||force)copyFileSync(from(f),to)}
 return {source:out,wired:true,files}
}
const HERO_HELP=`Hero layout
  Put the canvas in a full-width container with a set height (for example 80vh) and position:relative.
  Put your headline above it with position:relative and z-index:2, so text sits over the motion.
  A still of the template loads first and crossfades to the live canvas. mount(canvas,{poster:false}) skips it.
  Reduced motion starts paused on the still. Place the pause button with mount(canvas,{controls:"#slot"}),
  style it with --forma-pause-bg, -ink, -radius and -right, or pass controls:false and call canvas.forma.set({paused}).
  Keep the headline and links in your HTML so the page works without motion.`
const style=a=>({...(a.personality&&{personality:a.personality}),...(a.recipe&&{recipe:a.recipe})})
const show=(a,v,text)=>console.log(a.json?JSON.stringify(v,null,2):text)

const FRAMEWORKS=[['React','react',['react','next','@remix-run/react','gatsby']],['Vue','vue',['vue','nuxt']],['Svelte','svelte',['svelte','@sveltejs/kit']]]
function detect(dir){
 let pkg={}
 try{pkg=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'))}catch{}
 const deps={...pkg.dependencies,...pkg.devDependencies}
 for(const [name,format,keys] of FRAMEWORKS){const hit=keys.find(k=>deps[k]);if(hit)return {name,format,via:hit}}
 return {name:'plain HTML',format:'html',via:null}
}
function configFile(){return resolve('lissome.config.json')}
function loadConfig(){
 try{return JSON.parse(readFileSync(configFile(),'utf8'))}catch(e){if(e.code==='ENOENT')return {};throw Error('lissome.config.json is not valid JSON: '+e.message)}
}
const licenceLib=()=>createRequire(import.meta.url)(new URL('dist/licence.js',root).pathname)
const tiers=JSON.parse(read('dist/tiers.json')),brandInfo=JSON.parse(read('dist/brand.json'))
const proSlugs=new Set(catalogue.templates.filter(t=>t.tier==='pro').map(t=>t.slug)) // registry.json is the single source of truth
const publicKeyOption=a=>a['public-key']?{publicKey:JSON.parse(readFileSync(resolve(a['public-key']),'utf8'))}:{}
// Plan for this run. Honour-based and offline. Until a public key exists nothing can be sold, so everything stays open.
async function plan(a){
 const lib=licenceLib(),opts=publicKeyOption(a),key=a.licence||process.env.LISSOME_LICENCE
 const enforced=lib.licenceEnforced(opts)
 if(!key)return {enforced,pro:!enforced,preview:!enforced,licence:null}
 const r=await lib.verifyLicence(key,opts)
 if(!r.valid){
  if(!enforced)return {enforced,pro:true,preview:true,licence:null}
  throw Error('Licence not valid ('+r.reason+'). Check the key, or remove --licence to continue on the free plan.')
 }
 return {enforced,pro:true,preview:false,licence:r}
}
const upgrade=what=>what+' needs a Pro licence (one-time, includes commercial use). Get one at '+(brandInfo.site||'the project site')+' and pass it with --licence <key> or LISSOME_LICENCE.\nEverything else is free: lissome list --free'
const creditLib=()=>createRequire(import.meta.url)(new URL('dist/credit.js',root).pathname)
// Credit wording and placement live in dist/credit.js, shared with the site. The CLI only supplies the data.
const credit=(source,format)=>creditLib().creditSource(source,format,{name:brandInfo.name,site:brandInfo.site,creditFormats:tiers.creditFormats,commentFormats:tiers.commentFormats})
const brandLib=()=>createRequire(import.meta.url)(new URL('dist/brandkit.js',root).pathname)
// One validator for every brand kit: dist/brandkit.js. Reading a kit file never changes it.
function brandCss(file){
 let b;try{b=JSON.parse(readFileSync(resolve(file),'utf8'))}catch(e){throw Error('Brand kit '+file+' is not valid JSON: '+e.message)}
 return brandLib().brandKitCss(b,tiers.brandKeys)
}
// lissome brand <logo.svg|logo.png>: palette and font hints from a logo into a brand kit file. Pro, offline, nothing is uploaded.
async function brandFromLogo(a,file){
 const pl=await plan(a)
 if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits from a logo'))
 const lib=brandLib(),path=resolve(file),ext=path.split('.').pop().toLowerCase()
 if(!existsSync(path))throw Error('No such file: '+file)
 if(!['svg','png'].includes(ext))throw Error('Use an SVG or PNG logo. For JPEG or WebP, open the Library and use Import from logo, or export a PNG.')
 const bytes=readFileSync(path)
 if(bytes.length>8e6)throw Error('Logo is larger than 8 MB')
 const mode=a.mode||'auto'
 if(!['auto','light','dark'].includes(mode))throw Error('--mode is auto, light or dark')
 const palette=ext==='svg'?lib.paletteFromSvg(bytes.toString('utf8')):(()=>{const {width,height,data}=lib.decodePng(new Uint8Array(bytes),(b,o)=>createRequire(import.meta.url)('node:zlib').inflateSync(b,o));return lib.paletteFromPixels(width,height,data)})()
 if(a.accent&&!/^#[0-9a-f]{6}$/i.test(String(a.accent)))throw Error('--accent must be #rrggbb')
 const {kit,report}=lib.buildBrandKit(palette,{mode,accent:a.accent,name:a.name||basename(path).replace(/\.[^.]+$/,'')})
 lib.brandKitCss(kit,tiers.brandKeys) // the kit we write must pass the same check as one the user writes
 const out=resolve(a.out||'brand.json')
 if(existsSync(out)&&!a.force)throw Error(out+' exists. Use --force to overwrite.')
 try{writeFileSync(out,JSON.stringify(kit,null,2)+'\n')}catch(e){throw Error('Could not write '+out+'. Use --out with a file name.')}
 if(a.json)return console.log(JSON.stringify({file:out,kit,report},null,2))
 console.log('Wrote '+out)
 const c=report.contrast
 console.log('Palette: '+report.palette.slice(0,6).join(' ')+'\nAccent '+kit.accent+' ('+report.mode+' page '+kit.paper+')'+(kit.headingFont?', heading font '+kit.headingFont:'')+'\nContrast: ink '+c.inkOnPaper+':1, muted '+c.mutedOnPaper+':1, accent '+c.accentOnPaper+':1, text on accent '+c.textOnAccent+' '+c.textOnAccentRatio+':1')
 for(const n of report.notes)console.log('Note: '+n)
 console.log('Use it: lissome add <template> --brand '+(a.out||'brand.json'))
}

// lissome init --pages home,about,work: a plain-HTML multi-page starter sharing one nav, one theme and the same Essentials. Pro.
const SCAFFOLD_PARTS=['scroll-progress','shrink-header','split-heading','reveal','motion-toggle']
// Apply a visitor's saved "Reduce motion" choice before first paint, so the page-to-page fade respects it too.
const CALM_FIRST='<script>try{if(localStorage.getItem("fx-motion")==="reduce")document.documentElement.dataset.motion="reduce"}catch(e){}</script>'
// lissome init --pages ... --hero liquid-knot: embed one 3D hero template, with its still poster, in every kit that has a hero slot.
function heroFor(a,pl,dir){
 const template=String(a.hero),t=catalogue.templates.find(x=>x.slug===template)
 if(!t)throw Error('Unknown hero template '+template+'. Try: lissome list hero')
 if(t.use!=='hero')throw Error(template+' is not a hero template. Hero templates: '+catalogue.templates.filter(x=>x.use==='hero'&&!x.retired).map(x=>x.slug).join(', '))
 if(proSlugs.has(template)&&pl.enforced&&!pl.pro)throw Error(upgrade(template+' is a Pro template and'))
 const set=settings(a.set)
 if(a.brand){const kit=JSON.parse(readFileSync(resolve(a.brand),'utf8'));if(kit.accent&&set.tint===undefined)set.tint=kit.accent}
 mkdirSync(dir,{recursive:true})
 const r=full({template,format:'embed',settings:set,...style(a)}),w=posterWire(template,'embed',r.source,dir,a.force)
 if(!w.wired)throw Error(template+' has no shipped still, so it cannot be used as a kit hero')
 const free=pl.enforced&&!pl.pro
 const src=free?credit(w.source,'embed'):w.source
 return {template,source:src,files:w.files,pro:proSlugs.has(template)&&pl.preview}
}
// Designed default for pages that are not kits: a real home and a real inner page, not lorem boxes.
function plain(n,site,others,title,file){
 const esc=x=>String(x).replace(/[<>&"']/g,'')
 const card=(h,t,href)=>'<'+(href?'a href="'+href+'"':'div')+' class="pg-card"><strong>'+esc(h)+'</strong><span>'+esc(t)+'</span>'+(href?'<i aria-hidden="true">&rarr;</i>':'')+'</'+(href?'a':'div')+'>'
 if(n==='home')return '<main id="main" class="pg">\n<section class="pg-hero"><p class="pg-eyebrow">'+esc(site)+'</p><h1 class="fx-split" data-fx="split-heading">Say what you do in one clear line.</h1><p>Replace this with a sentence a stranger understands in five seconds. Then give them one obvious next step.</p>'+(others[0]?'<p class="pg-cta"><a class="pg-btn" href="'+file(others[0])+'">'+esc(title(others[0]))+'</a></p>':'')+'</section>\n'+(others.length?'<ul class="pg-grid">'+others.map(o=>'<li>'+card(title(o),'A short line about the '+title(o).toLowerCase()+' page.',file(o))+'</li>').join('')+'</ul>':'')+'\n</main>'
 return '<main id="main" class="pg">\n<section class="pg-hero"><p class="pg-eyebrow">'+esc(site)+'</p><h1 class="fx-split" data-fx="split-heading">'+title(n)+'</h1><p>Replace this paragraph with the real copy for the '+title(n)+' page.</p></section>\n<ul class="pg-grid"><li>'+card('First point','One honest sentence that earns the next.')+'</li><li>'+card('Second point','Say what changes for the reader.')+'</li><li>'+card('Third point','Finish with proof, then a next step.')+'</li></ul>\n</main>'
}
function scaffold(a,dir,brandCssText,hero){
 const names=String(a.pages).split(',').map(x=>x.trim().toLowerCase()).filter(Boolean)
 if(!names.length||names.length>12||new Set(names).size!==names.length||names.some(n=>!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n)||n.length>30))throw Error('--pages takes 1 to 12 distinct names like home,about,work (lowercase letters, numbers, hyphens, up to 30 characters)')
 if(names[0]!=='home')names.unshift('home')
 const kit=n=>kits[n],used=names.map(kit).filter(Boolean)
 const title=n=>kit(n)?kit(n).title:n.replace(/-/g,' ').replace(/^./,c=>c.toUpperCase()),file=n=>n==='home'?'index.html':n+'.html'
 const parts=[...new Set([...SCAFFOLD_PARTS,...used.flatMap(k=>k.essentials)])].map(n=>call('get_essential',{name:n,format:'split'}).files)
 const pick=ext=>parts.map(f=>Object.entries(f).filter(([k])=>k.endsWith(ext)).map(([,v])=>v).join('\n')).join('\n')
 const site=(a.site||'Your site').replace(/[<>&"']/g,'').slice(0,40)
 const until=new Date(Date.now()+45*864e5).toISOString().slice(0,10)
 const css=(brandCssText?brandCssText+'\n':'')+`body{margin:0;min-height:100vh;display:flex;flex-direction:column;font:400 1.0625rem/1.6 system-ui,sans-serif;color:var(--fx-ink,#17171c);background:var(--fx-paper,#fff)}
main{flex:1;width:min(60rem,100% - 2.5rem);margin:0 auto;padding:7rem 0 5rem;display:grid;gap:2rem}
main h1{font-size:clamp(2.2rem,6vw,4rem)}main p{max-width:40rem;color:var(--fx-muted,#6b6b78)}
footer{border-top:1px solid var(--fx-line,#e4e4ea);padding:2rem 1.25rem;display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}
a{color:inherit}nav a[aria-current=page]{text-decoration:underline;text-underline-offset:.3em}
.pg{gap:3rem}.pg-hero{display:grid;gap:1.1rem;justify-items:start}.pg-hero h1{max-width:16ch;line-height:1;letter-spacing:-.04em}
.pg-eyebrow{margin:0;font:600 .78rem/1 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--fx-muted,#6b6b78)}
.pg-btn{display:inline-flex;align-items:center;min-height:3rem;padding:0 1.5rem;border-radius:99px;background:var(--fx-accent,#6d4aff);color:var(--fx-on-accent,#fff);font-weight:600;text-decoration:none}
.pg-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));gap:1rem}
.pg-card{display:grid;gap:.4rem;height:100%;box-sizing:border-box;padding:1.4rem;border:1px solid var(--fx-line,#e4e4ea);border-radius:18px;text-decoration:none;position:relative}
.pg-card strong{font-size:1.15rem}.pg-card span{color:var(--fx-muted,#6b6b78)}.pg-card i{position:absolute;right:1.2rem;top:1.2rem;font-style:normal}
a.pg-card:hover{border-color:var(--fx-accent,#6d4aff)}
/* Pages cross-fade into each other where the browser supports cross-document view transitions. */
@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}
:root[data-motion="reduce"]::view-transition-group(*),:root[data-motion="reduce"]::view-transition-old(*),:root[data-motion="reduce"]::view-transition-new(*){animation:none!important}
`+pick('.css')+(used.length?'\n'+KIT_BASE+used.map(k=>'\n/* kit: '+k.slug+' */\n'+k.css).join('\n'):'')
 const js=pick('.js')+'\n'+used.map(k=>k.js?k.js+';':'').join('\n')+(used.some(k=>k.forms)?'\n'+FORM_JS:'')+'\n'
 const links=names.filter(n=>!kit(n)||kit(n).inNav)
 const base=a.base===undefined?'/':String(a.base)
 if(!/^(\.\/|\/|\/[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*\/)$/.test(base))throw Error('--base takes /, ./ or a path like /my-site/')
 const nav=(cur,pre)=>'<header class="fx-head" data-fx="shrink-header"><a href="'+pre+'index.html" class="fx-head-logo">'+site+'</a><nav aria-label="Main">'+links.map(n=>'<a href="'+pre+file(n)+'"'+(n===cur?' aria-current="page"':'')+'>'+title(n)+'</a>').join('')+'</nav></header>'
 const shell=(n,k)=>{
  const pre=k&&k.root?base:'',bare=k&&k.chrome==='bare'
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title(n)+' · '+site+'</title><link rel="stylesheet" href="'+pre+'site.css">'+CALM_FIRST+'</head>\n<body'+(k?' class="kit kit-'+k.slug+(k.dark?' kit-dark':'')+'"':'')+'>\n<div class="fx-prog" data-fx="scroll-progress" aria-hidden="true"></div>\n'+(bare?'':nav(n,pre)+'\n')+
  (k?k.body({site,until,base,hero:k.hero&&hero?hero.source:'',pages:links.filter(x=>x!==n).map(x=>({href:file(x),title:title(x)}))}):plain(n,site,links.filter(x=>x!==n&&x!=='home'),title,file))+
  '\n<footer><span>'+site+'</span><button type="button" class="fx-motion" data-fx="motion-toggle" role="switch" aria-checked="false"><i aria-hidden="true"></i>Reduce motion</button></footer>\n<script src="'+pre+'site.js"></script>\n</body></html>\n'
 }
 mkdirSync(dir,{recursive:true})
 save(join(dir,'site.css'),css,a.force);save(join(dir,'site.js'),js,a.force)
 for(const n of names)save(join(dir,file(n)),shell(n,kit(n)),a.force)
 names.hero=hero?used.filter(k=>k.hero).map(k=>k.slug):[]
 return names
}
async function main(argv){
 const a=parse(argv),[cmd,...rest]=a._
 if(cmd==='add'){const c=loadConfig();if(!a.format&&c.format)a.format=c.format;if(!a.out&&c.dir)a.out=c.dir}
 if(a.version)return console.log(info.version)
 if(!cmd||a.help||cmd==='help')return console.log(help)
 if(cmd==='init'&&a.pages){
  const pl=await plan(a)
  if(pl.enforced&&!pl.pro)throw Error(upgrade('Multi-page scaffolding'))
  let css='';if(a.brand){if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'));css=brandCss(a.brand)}
  const dir=resolve(a.dir||'.'),hero=a.hero&&String(a.pages).split(',').some(n=>kits[n.trim().toLowerCase()]?.hero)?heroFor(a,pl,dir):null
  const made=scaffold(a,dir,css,hero)
  if(a.hero&&!hero)console.log('Note: none of these pages has a hero slot, so --hero was not used. Kits with a hero: '+kitList.filter(k=>k.hero).map(k=>k.slug).join(', '))
  if(hero){console.log('Hero '+hero.template+' (with still poster) added to: '+made.hero.join(', '));if(hero.pro)console.log('Note: '+hero.template+' is a Pro template. It is free while licensing is in preview.')}
  if(pl.preview)console.log('Note: multi-page scaffolding is a Pro feature. It is free while licensing is in preview.')
  return console.log('Created '+made.length+' pages ('+made.join(', ')+') sharing one nav, one theme and the Essentials. Open index.html, or run: npx http-server')
 }
 if(cmd==='init'){
  const found=detect(process.cwd()),formats=['html','embed','module','react','preset','vue','svelte','webflow','framer','wordpress','shopify']
  const format=a.format||found.format
  if(!formats.includes(format))throw Error('Unknown format '+format+'. Use one of: '+formats.join(', '))
  const dir=a.dir||(existsSync(resolve('src'))?'src/motion':'motion')
  save(configFile(),JSON.stringify({format,dir},null,2)+'\n',a.force)
  return console.log((found.via?'Detected '+found.name+' ('+found.via+'). ':'No framework found, using plain HTML. ')+'Next: lissome add liquid-knot')
 }
 if(cmd==='init'){
  const found=detect(process.cwd()),formats=['html','embed','module','react','preset','vue','svelte','webflow','framer','wordpress','shopify']
  const format=a.format||found.format
  if(!formats.includes(format))throw Error('Unknown format '+format+'. Use one of: '+formats.join(', '))
  const dir=a.dir||(existsSync(resolve('src'))?'src/motion':'motion')
  save(configFile(),JSON.stringify({format,dir},null,2)+'\n',a.force)
  return console.log((found.via?'Detected '+found.name+' ('+found.via+'). ':'No framework found, using plain HTML. ')+'Next: lissome add liquid-knot')
 }
 if(cmd==='licence'||cmd==='license'){
  const key=a.file?readFileSync(resolve(a.file),'utf8'):rest[0]||process.env.LISSOME_LICENCE
  const opts=publicKeyOption(a),lib=licenceLib()
  if(!key){
   const enforced=lib.licenceEnforced(opts)
   return show(a,{plan:enforced?'free':'preview',enforced},enforced?'Free plan. Pro adds commercial use, no credit in exports, brand kits and '+proSlugs.size+' showcase templates. '+upgrade('Pro'):'Licensing has not launched yet, so everything is available. Pro (later) adds commercial use, no credit in exports, brand kits and '+proSlugs.size+' showcase templates.')
  }
  const r=await lib.verifyLicence(key,opts)
  show(a,r,r.valid?'Valid '+r.tier+' licence '+r.id+(r.holder?' for '+r.holder:'')+(r.expires?', expires '+new Date(r.expires*1000).toISOString().slice(0,10):', no expiry'):'Not valid: '+r.reason)
  if(!r.valid)process.exitCode=1
  return
 }
 if(cmd==='mcp'){await import(new URL('mcp/scripts/local.mjs',root));return}
 if(cmd==='list'){
  const r=call('search_templates',{...(rest.length&&{query:rest.join(' ')}),limit:Number(a.limit||20),...(a.offset&&{offset:Number(a.offset)})})
  r.results=r.results.map(t=>({...t,tier:proSlugs.has(t.slug)?'pro':'free'}))
  const shown=a.free?r.results.filter(t=>t.tier==='free'):a.pro?r.results.filter(t=>t.tier==='pro'):r.results
  return show(a,{...r,results:shown},shown.map(t=>t.slug.padEnd(26)+t.group.padEnd(20)+t.use.padEnd(14)+(t.tier==='pro'?'Pro':'')).join('\n')+'\n'+shown.length+' of '+r.total+(r.results.some(t=>t.tier==='pro')?'  (Pro templates are marked)':''))
 }
 const need=()=>{if(!rest[0])throw Error('Name a template. Try: lissome list');return rest[0]}
 if(cmd==='show'){
  const r=call('get_template',{template:need()})
  return show(a,r,r.name+' ('+r.slug+')'+(proSlugs.has(r.slug)?' · Pro':'')+'\n'+r.group+' · '+r.use+' · '+r.mood+'\n'+r.interaction+'\n\nSettings: '+Object.keys(r.controls).join(', ')+'\nPreview: '+r.preview+(r.workingVersions?'\nWorking version (real HTML, not a picture): '+r.workingVersions.map(e=>'lissome add '+e).join(', '):''))
 }
 if(cmd==='kits')return console.log(kitList.map(k=>k.slug.padEnd(14)+k.blurb).join('\n')+'\n'+kitList.length+' page kits. Scaffold them with: lissome init --pages home,'+kitList.slice(0,3).map(k=>k.slug).join(',')+' --site "Your Name"')
 if(cmd==='essentials'){
  const r=call('search_essentials',{...(rest.length&&{query:rest.join(' ')}),...(a.group&&{group:a.group})})
  return show(a,r,r.results.map(e=>e.slug.padEnd(20)+e.group.padEnd(22)+e.name).join('\n')+'\n'+r.total+' essentials. Add one with: lissome add <slug>')
 }
 if(cmd==='add'&&rest[0]&&catalogue.essentials.items.some(e=>e.slug===rest[0])){
  const pl=await plan(a),format=a.format==='split'?'split':'snippet',r=call('get_essential',{name:rest[0],format}),dir=resolve(a.out||'.')
  let css=''
  if(a.brand){if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'));css=brandCss(a.brand)}
  mkdirSync(dir,{recursive:true})
  if(format==='split'){for(const [f,text] of Object.entries(r.files))save(join(dir,f),text+'\n',a.force);if(css)save(join(dir,'brand.css'),'/* Brand kit */\n'+css+'\n',a.force)}
  else save(join(dir,r.filename),(css?'<style>/* Brand kit */\n'+css+'</style>\n':'')+r.source,a.force)
  return console.log(r.usage+(css?(format==='split'?'\nLink brand.css before your component styles.':'\nBrand kit variables are at the top of the file.'):''))
 }
 if(cmd==='add'){
  const template=need(),format=a.format||'html',pl=await plan(a),isPro=proSlugs.has(template)
  if(isPro&&pl.enforced&&!pl.pro)throw Error(upgrade(template+' is a Pro template and'))
  const set=settings(a.set)
  if(a.brand){
   if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'))
   const kit=JSON.parse(readFileSync(resolve(a.brand),'utf8'));brandCss(a.brand)
   if(kit.accent&&set.tint===undefined)set.tint=kit.accent
   if(kit.headingFont&&set.font===undefined&&catalogue.templates.find(t=>t.slug===template)?.defaults?.text)set.font=String(kit.headingFont).split(',')[0].replace(/['"]/g,'').trim()
  }
  const base={template,format,settings:set,...style(a)}
  const r=full(base),dir=resolve(a.out||'.'),free=pl.enforced&&!pl.pro
  mkdirSync(dir,{recursive:true})
  const isHero=catalogue.templates.find(t=>t.slug===template)?.use==='hero'
  const wire=(src,f)=>isHero?posterWire(template,f,src,dir,a.force):{source:src,wired:false}
  const main=wire(r.source,format)
  save(join(dir,r.filename),free?credit(main.source,format):main.source,a.force)
  if(format==='react'){const c=wire(full({...base,format:'module'}).source,'module');save(join(dir,r.companion.file),free?credit(c.source,'module'):c.source,a.force)}
  if(main.wired)for(const f of main.files)console.log('Wrote '+join(dir,f)+' (poster)')
  if(isHero&&(format==='html'||format==='embed'||format==='module'||format==='react'))console.log('\n'+HERO_HELP+'\n')
  if(isPro&&pl.preview)console.log('Note: '+template+' is a Pro template. It is free while licensing is in preview.')
  if(free&&(tiers.creditFormats.includes(format)||tiers.commentFormats.includes(format)))console.log('Free plan: the file carries a small "Made with '+brandInfo.name+'" credit. A Pro licence removes it and covers commercial use.')
  if(r.instructions||r.usage)console.log(r.instructions||r.usage)
  return
 }
 if(cmd==='brand'){
  if(!rest[0])throw Error('Name a logo. Try: lissome brand logo.svg')
  return brandFromLogo(a,rest[0])
 }
 if(cmd==='poster'){
  // Pro, opt-in: render a still in your colours. Needs Playwright and a Chromium with WebGL, which the CLI does not install.
  const template=need(),pl=await plan(a)
  if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand-coloured posters'))
  const set=settings(a.set)
  if(a.brand){brandCss(a.brand);const kit=JSON.parse(readFileSync(resolve(a.brand),'utf8'));if(kit.accent&&set.tint===undefined)set.tint=kit.accent}
  let chromium
  try{({chromium}=createRequire(import.meta.url)('playwright'))}catch{throw Error('lissome poster needs Playwright, which is not installed here. Run: npm i -D playwright && npx playwright install chromium\nThe CLI itself stays browser-free; add and init never need this. Without it, the module shows a gradient in your tint until the first frame.')}
  const r=full({template,format:'html',settings:set,...style(a)}),dir=resolve(a.out||'.')
  mkdirSync(dir,{recursive:true})
  const browser=await chromium.launch(process.env.LISSOME_CHROME?{executablePath:process.env.LISSOME_CHROME}:{}).catch(e=>{throw Error('Could not start Chromium ('+String(e.message).split('\n')[0]+'). Run: npx playwright install chromium, or set LISSOME_CHROME to a Chrome binary.')})
  try{
   const page=await browser.newPage({viewport:{width:1440,height:878}})
   await page.setContent(r.source)
   await page.addStyleTag({content:'html,body{background:transparent!important}[data-forma-playback],a[href*="Made with"]{display:none!important}'})
   await page.waitForFunction(()=>document.querySelector('canvas')?.forma,null,{timeout:10000}).catch(()=>{throw Error('The template did not start. WebGL may be unavailable in this Chromium.')})
   await page.waitForTimeout(1500);await page.locator('canvas').evaluate(c=>c.forma.set({paused:true}))
   const big=join(dir,template+'.jpg'),small=join(dir,template+'-600.jpg')
   if(!a.force&&(existsSync(big)||existsSync(small)))throw Error(big+' exists. Use --force to overwrite.')
   await page.locator('canvas').screenshot({path:big,type:'jpeg',quality:82})
   await page.setViewportSize({width:600,height:366});await page.waitForTimeout(400)
   await page.locator('canvas').screenshot({path:small,type:'jpeg',quality:82})
   console.log('Wrote '+big+'\nWrote '+small)
  }finally{await browser.close()}
  const tint=set.tint||catalogue.templates.find(t=>t.slug===template)?.defaults?.tint||''
  console.log('\nUse it: <canvas data-poster="'+template+'.jpg" data-poster-set="'+template+'-600.jpg 600w, '+template+'.jpg 1440w"'+(tint?' data-poster-tint="'+tint+'"':'')+'> in an html or embed export,\nor mount(canvas,{posterImage:"'+template+'.jpg",posterTint:"'+tint+'"}) in a module.')
  return
 }

 if(cmd==='social'){
  // Offline: an SVG card with the template's real still embedded. --png is opt-in and needs a browser (no WebGL), like lissome poster.
  const template=need(),pl=await plan(a),entry=catalogue.templates.find(t=>t.slug===template)
  if(!entry)throw Error('Unknown template "'+template+'". Try: lissome list')
  const set=settings(a.set)
  if(a.brand){
   if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'))
   brandCss(a.brand);const kit=JSON.parse(readFileSync(resolve(a.brand),'utf8'));if(kit.accent&&set.tint===undefined)set.tint=kit.accent
  }
  const defaultTint=entry.defaults?.tint||'#a886ff',tint=social.parseTint(set.tint||defaultTint),retinted=tint!==social.parseTint(defaultTint)
  let imageHref,imageNote=''
  const stillFile=new URL('dist/posters/'+template+'.webp',root)
  if(a.image){
   const f=resolve(a.image)
   if(!existsSync(f)||!statSync(f).isFile())throw Error(f+' is not a file')
   if(statSync(f).size>5*1024*1024)throw Error('--image is larger than 5 MB. Use a smaller webp, png or jpg.')
   const bytes=readFileSync(f),head=bytes.subarray(0,12)
   const mime=head.subarray(0,4).toString('latin1')==='RIFF'&&head.subarray(8,12).toString('latin1')==='WEBP'?'image/webp':head[0]===0x89&&head.toString('latin1',1,4)==='PNG'?'image/png':head[0]===0xff&&head[1]===0xd8&&head[2]===0xff?'image/jpeg':''
   if(!mime)throw Error('--image must be a real webp, png or jpg file')
   imageHref='data:'+mime+';base64,'+bytes.toString('base64')
  }else if(existsSync(stillFile)&&!retinted)imageHref='data:image/webp;base64,'+readFileSync(stillFile).toString('base64')
  else if(retinted&&existsSync(stillFile))imageNote='The shipped still is in the default colours, so this card uses a '+tint+' wash instead. Render one in your colours with lissome poster, then pass it with --image.'
  else imageNote=entry.use==='hero'?'':'This template has no shipped still, so the card is a colour wash. Pass your own screenshot with --image.'
  const free=pl.enforced&&!pl.pro
  const meta=social.socialMeta({title:a.title||entry.name,description:a.subtitle,image:a.png?template+'-social.png':template+'-social.svg',url:a.url}) // validates --url before anything is written
  const svg=social.socialCardSvg({title:a.title||entry.name,subtitle:a.subtitle,tint,imageHref,credit:free?creditLib().creditText({name:brandInfo.name}):''})
  const dir=resolve(a.out||'.');mkdirSync(dir,{recursive:true})
  const svgPath=join(dir,template+'-social.svg'),pngPath=join(dir,template+'-social.png')
  if(a.png&&existsSync(pngPath)&&!a.force)throw Error(pngPath+' exists. Use --force to overwrite.')
  save(svgPath,svg,a.force)
  if(a.png){
   let chromium
   try{({chromium}=createRequire(import.meta.url)('playwright'))}catch{throw Error('lissome social --png needs Playwright, which is not installed here. Run: npm i -D playwright && npx playwright install chromium\nThe SVG card was written. Open it in a browser or any design tool to export a PNG, or install Playwright and run this again.')}
   const browser=await chromium.launch(process.env.LISSOME_CHROME?{executablePath:process.env.LISSOME_CHROME}:{}).catch(e=>{throw Error('Could not start Chromium ('+String(e.message).split('\n')[0]+'). Run: npx playwright install chromium, or set LISSOME_CHROME to a Chrome binary.')})
   try{
    const page=await browser.newPage({viewport:{width:1200,height:630}})
    await page.setContent('<!doctype html><body style="margin:0;background:#0c0c10">'+svg)
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:pngPath,type:'png'})
   }finally{await browser.close()}
   console.log('Wrote '+pngPath)
  }
  if(imageNote)console.log('Note: '+imageNote)
  console.log('\nAdd to <head>'+(a.url?'':' (pass --url https://yoursite.com for absolute image links, which social networks require)')+':\n'+meta)
  if(!a.png)console.log('\nNote: most networks only read PNG or JPEG for link previews. Re-run with --png, or export the SVG to PNG, before using these tags.')
  return
 }
 if(cmd==='favicon'){
  // Offline and dependency-free: the animated icon is plain SVG; the fallbacks are rasterised in JavaScript.
  const template=rest[0],pl=await plan(a),entry=template?catalogue.templates.find(t=>t.slug===template):null
  if(template&&!entry)throw Error('Unknown template "'+template+'". Try: lissome list')
  const set=settings(a.set)
  if(a.brand){
   if(pl.enforced&&!pl.pro)throw Error(upgrade('Brand kits'))
   brandCss(a.brand);const kit=JSON.parse(readFileSync(resolve(a.brand),'utf8'));if(kit.accent&&set.tint===undefined)set.tint=kit.accent
  }
  const tint=social.parseTint(set.tint||entry?.defaults?.tint||'#a886ff'),dir=resolve(a.out||'.');mkdirSync(dir,{recursive:true})
  const png=n=>social.encodePng(social.faviconPixels(n,tint,n===180),n,deflateSync)
  const files={'favicon.svg':social.faviconSvg({tint,animated:true}),'favicon-static.svg':social.faviconSvg({tint,animated:false}),
   'favicon.ico':Buffer.from(social.encodeIco([{size:32,png:png(32)},{size:48,png:png(48)}])),'apple-touch-icon.png':Buffer.from(png(180)),'icon-192.png':Buffer.from(png(192))}
  for(const f of Object.keys(files))if(existsSync(join(dir,f))&&!a.force)throw Error(join(dir,f)+' exists. Use --force to overwrite.')
  for(const [f,data] of Object.entries(files)){writeFileSync(join(dir,f),data);console.log('Wrote '+join(dir,f))}
  console.log('\nAdd to <head>:\n'+social.faviconHtml()+'\n\nThe SVG icon turns slowly (two frames a second) in browsers that animate favicons. With reduced motion on, the still SVG is used. Browsers that never animate SVG icons show it still.')
  return
 }
 if(cmd==='variations'){
  const r=call('generate_variations',{template:need(),settings:settings(a.set),count:Number(a.count||3),...(a.seed&&{seed:Number(a.seed)}),...style(a)})
  return show(a,r,r.map((v,i)=>(i+1)+'. lissome add '+v.template+' '+Object.entries(v.settings).map(([k,x])=>'--set '+k+'='+JSON.stringify(x).replace(/^"|"$/g,'')).join(' ')+(v.personality?' --personality '+v.personality:'')+(v.recipe?' --recipe '+v.recipe:'')).join('\n'))
 }
 if(cmd==='compose'){
  if(!rest.length)throw Error('Name one to six templates')
  const r=call('compose_scene',{items:rest.map(template=>({template,...style(a)})),...(a.name&&{name:a.name}),...(a.driver&&{driver:a.driver}),...(a.background&&{background:a.background})})
  save(resolve(a.out||r.filename),JSON.stringify(r.spec,null,2)+'\n',a.force)
  return console.log(r.usage)
 }
 if(cmd==='tokens'){
  const r=call('get_motion_tokens',{format:a.format||'css',...(a.personality&&{personality:a.personality})})
  if(a.out)return save(resolve(a.out),r.source,a.force)
  return console.log(r.source)
 }
 if(cmd==='validate'){
  if(!rest[0])throw Error('Name a file to validate')
  const r=call('validate_file',{file:readFileSync(resolve(rest[0]),'utf8')})
  show(a,r,(r.valid?'Valid ':'Invalid ')+(r.format||'file')+(r.kind?' ('+r.kind+')':'')+(r.errors.length?'\n'+r.errors.map(e=>'  '+e).join('\n'):''))
  if(!r.valid)process.exitCode=1
  return
 }
 throw Error('Unknown command '+cmd+'. Run lissome help')
}

main(process.argv.slice(2)).catch(e=>{console.error('forma: '+e.message);process.exitCode=1})
export {catalogue}
