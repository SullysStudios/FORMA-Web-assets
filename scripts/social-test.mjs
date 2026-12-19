// Social card and favicon exports: pure helpers (dist/social.js) and the CLI commands. No browser needed.
import {readFileSync,writeFileSync,mkdirSync,existsSync,mkdtempSync,rmSync,statSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {inflateSync,deflateSync} from 'node:zlib'
import assert from 'node:assert/strict'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),cli=join(root,'bin/lissome.mjs')
const src=readFileSync(join(root,'dist/social.js'),'utf8')
const m=new Function(src+';return {faviconSvg,faviconPixels,encodePng,encodeIco,socialCardSvg,socialMeta,faviconHtml,parseTint}')()
const dir=mkdtempSync(join(tmpdir(),'lissome-social-'))
const sh=(...a)=>spawnSync(process.execPath,[cli,...a],{cwd:dir,encoding:'utf8'})
function readPng(buf){
 assert.deepEqual([...buf.subarray(0,8)],[137,80,78,71,13,10,26,10]);let o=8,idat=[],w,h
 while(o<buf.length){const n=buf.readUInt32BE(o),type=buf.toString('latin1',o+4,o+8);if(type==='IHDR'){w=buf.readUInt32BE(o+8);h=buf.readUInt32BE(o+12)}if(type==='IDAT')idat.push(buf.subarray(o+8,o+8+n));o+=12+n}
 const raw=inflateSync(Buffer.concat(idat));assert.equal(raw.length,(w*4+1)*h);return {w,h,raw}
}
try{
 // colours are validated before they reach an attribute
 assert.equal(m.parseTint('#ABC'),'#aabbcc')
 for(const bad of ['red','#12','#gggggg','"><script>','#a886ff"onload="x'])assert.throws(()=>m.parseTint(bad),/hex/)
 // favicon: animated SVG is slow, stops on reduced motion, runs no script; static has no animation
 const anim=m.faviconSvg({tint:'#c8a46b'}),still=m.faviconSvg({tint:'#c8a46b',animated:false})
 assert.match(anim,/animation:s 12s steps\(24\) infinite/);assert.match(anim,/prefers-reduced-motion:reduce\)\{\.o\{animation:none/)
 assert(!/<script|onload|href=/i.test(anim));assert(!/animation|<style/.test(still));assert(anim.length<1200)
 assert.equal(m.faviconSvg({tint:'#c8a46b'}),anim,'deterministic')
 // raster fallback: valid PNG at several sizes, transparent corners, opaque centre, tint-coloured orb
 for(const n of [32,48,180,192]){const {w,h}=readPng(Buffer.from(m.encodePng(m.faviconPixels(n,'#c8a46b'),n)));assert.equal(w,n);assert.equal(h,n)}
 const px=m.faviconPixels(64,'#ff0000');assert.equal(px[3],0,'corner is transparent');const mid=(32*64+32)*4;assert.equal(px[mid+3],255);assert(px[mid]>px[mid+1]*2,'orb is red-ish for a red tint')
 const a=Buffer.from(m.encodePng(m.faviconPixels(32,'#a886ff'),32)),b=Buffer.from(m.encodePng(m.faviconPixels(32,'#a886ff'),32,deflateSync))
 assert.deepEqual(readPng(a).raw,readPng(b).raw,'stored and deflated PNGs decode to the same pixels');assert(b.length<a.length)
 // ico
 const ico=Buffer.from(m.encodeIco([{size:32,png:Buffer.from(m.encodePng(m.faviconPixels(32,'#a886ff'),32))},{size:48,png:Buffer.from(m.encodePng(m.faviconPixels(48,'#a886ff'),48))}]))
 assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),2);assert.equal(ico[6],32);assert.equal(ico[22],48);assert.equal(readPng(ico.subarray(ico.readUInt32LE(18),ico.readUInt32LE(18)+ico.readUInt32LE(14))).w,32)
 // head tags: animated for no-preference, still for reduce, raster fallback
 const html=m.faviconHtml('/i/');assert.match(html,/favicon\.svg"[^>]*no-preference/);assert.match(html,/favicon-static\.svg"[^>]*reduce/);assert.match(html,/\/i\/favicon\.ico/)
 // card: size, escaping, clipping, image validation
 const card=m.socialCardSvg({title:'A <b>&"\'</b> '+'x'.repeat(80),subtitle:'<img src=x onerror=1>',tint:'#123456',credit:'Made with Lissome'})
 assert.match(card,/viewBox="0 0 1200 630" width="1200" height="630"/);assert(!/<b>|<img/.test(card));assert.match(card,/&lt;b&gt;/);assert.match(card,/…/);assert.match(card,/Made with Lissome/)
 assert(!/Made with/.test(m.socialCardSvg({title:'x'})),'no credit unless asked')
 assert.throws(()=>m.socialCardSvg({title:'x',imageHref:'https://evil.example/a.png'}),/data URI/);assert.throws(()=>m.socialCardSvg({title:'x',imageHref:'data:image/svg+xml;base64,AAAA'}),/data URI/)
 assert.throws(()=>m.socialCardSvg({title:'x',tint:'url(#x)'}),/hex/)
 assert.match(m.socialCardSvg({title:'x',imageHref:'data:image/webp;base64,AAAA'}),/<image href="data:image\/webp/)
 for(const t of ['Hi','A moderately long title for a hero','An extremely long headline that goes on and on and on past all reason'])assert((m.socialCardSvg({title:t}).match(/<tspan/g)||[]).length<=3)
 // meta tags: absolute image when a site URL is given, escaped, https only
 const meta=m.socialMeta({title:'T "q"',description:'a & b',image:'c.png',url:'https://site.test/'})
 assert.match(meta,/og:image" content="https:\/\/site\.test\/c\.png"/);assert.match(meta,/og:image:width" content="1200"/);assert.match(meta,/twitter:card" content="summary_large_image"/);assert.match(meta,/&quot;q&quot;/);assert.match(meta,/a &amp; b/)
 assert.throws(()=>m.socialMeta({title:'x',url:'javascript:alert(1)'}),/http/)
 // review fixes: rgb() colours, opaque touch icon, long unbroken words, wrapped subtitle, sizes=any
 assert.equal(m.parseTint('rgb(10, 200, 30)'),'#0ac81e');assert.equal(m.parseTint('rgba(255,0,0,.5)'),'#ff0000');assert.throws(()=>m.parseTint('rgb(300,0,0)'),/hex/);assert.throws(()=>m.parseTint('hsl(10,50%,50%)'),/hex/)
 assert.equal(m.faviconPixels(64,'#a886ff',true)[3],255,'opaque icon has no transparent corner')
 assert.match(m.faviconHtml(),/favicon\.svg" type="image\/svg\+xml" sizes="any"/)
 {const long=m.socialCardSvg({title:'Supercalifragilisticexpialidocious_'.repeat(3),subtitle:'M'.repeat(90)})
  assert((long.match(/<tspan/g)||[]).length<=5);assert.match(long,/…/)
  const sub=m.socialCardSvg({title:'Hi',subtitle:'A fairly long subtitle that explains the template in a sentence or two for the reader'});assert.equal((sub.match(/<tspan/g)||[]).length,3,'title plus a two-line subtitle')}
 // CLI: social
 {const r=sh('social','liquid-knot','--subtitle','Motion for heroes','--url','https://site.test','--out','out');assert.equal(r.status,0,r.stderr)
  const svg=readFileSync(dir+'/out/liquid-knot-social.svg','utf8');assert.match(svg,/<image href="data:image\/webp;base64,/);assert.match(svg,/Liquid Knot/);assert.match(r.stdout,/og:image" content="https:\/\/site\.test\/liquid-knot-social\.svg"/);assert.match(r.stdout,/PNG or JPEG/)
  assert.notEqual(sh('social','liquid-knot','--out','out').status,0,'will not overwrite without --force');assert.equal(sh('social','liquid-knot','--out','out','--force').status,0)
  const re=sh('social','liquid-knot','--set','tint=#c8a46b','--out','re');assert.equal(re.status,0,re.stderr);assert(!/<image/.test(readFileSync(dir+'/re/liquid-knot-social.svg','utf8')),'a retinted card does not use the wrong-coloured still');assert.match(re.stdout,/lissome poster/)
  const plain=sh('social','echo-press','--out','plain');assert.equal(plain.status,0,plain.stderr);assert(!/<image/.test(readFileSync(dir+'/plain/echo-press-social.svg','utf8')))
  assert.notEqual(sh('social','nope-template').status,0);assert.notEqual(sh('social','liquid-knot','--set','tint=red','--out','bad').status,0)
  assert.notEqual(sh('social','liquid-knot','--url','javascript:x','--out','bad2').status,0);assert(!existsSync(dir+'/bad2/liquid-knot-social.svg'),'a bad --url writes nothing')
  writeFileSync(dir+'/fake.png','notpng');assert.match(sh('social','liquid-knot','--image','fake.png','--out','bad3').stderr,/real webp, png or jpg/);mkdirSync(dir+'/x.png');assert.match(sh('social','liquid-knot','--image','x.png','--out','bad3').stderr,/not a file/)
  writeFileSync(dir+'/kit.json','{"accent":"rgb(10,200,30)"}');assert.equal(sh('social','liquid-knot','--brand','kit.json','--out','kit').status,0);assert.equal(sh('favicon','--brand','kit.json','--out','kitfav').status,0);assert.match(readFileSync(dir+'/kitfav/favicon.svg','utf8'),/#0ac81e/)
  assert.equal(sh('social','liquid-knot','--image',root+'/dist/posters/liquid-knot.webp','--out','img').status,0)
  const p=sh('social','liquid-knot','--png','--out','png');if(/needs Playwright/.test(p.stderr)){assert.notEqual(p.status,0);assert.match(p.stderr,/npx playwright install chromium/);assert(existsSync(dir+'/png/liquid-knot-social.svg'),'the SVG is still written')}
  else if(p.status===0){const buf=readFileSync(dir+'/png/liquid-knot-social.png');assert.equal(buf.readUInt32BE(16),1200);assert.equal(buf.readUInt32BE(20),630)}
  else assert.match(p.stderr,/Chromium/)
 }
 // CLI: favicon
 {const r=sh('favicon','liquid-knot','--out','fav');assert.equal(r.status,0,r.stderr)
  for(const f of ['favicon.svg','favicon-static.svg','favicon.ico','apple-touch-icon.png','icon-192.png'])assert(statSync(dir+'/fav/'+f).size>100,f)
  assert.match(readFileSync(dir+'/fav/favicon.svg','utf8'),/#a886ff/);assert.equal(readPng(readFileSync(dir+'/fav/apple-touch-icon.png')).w,180);assert.match(r.stdout,/prefers-reduced-motion: reduce/)
  assert.notEqual(sh('favicon','liquid-knot','--out','fav').status,0,'will not overwrite without --force')
  assert.equal(sh('favicon','--set','tint=#00ff88','--out','fav2').status,0);assert.match(readFileSync(dir+'/fav2/favicon.svg','utf8'),/#00ff88/)
  assert.notEqual(sh('favicon','nope-template','--out','fav3').status,0)
 }
 console.log('Social card and favicon: pure helpers, PNG and ICO encoders, escaping, reduced-motion CSS and both CLI commands passed.')
}finally{rmSync(dir,{recursive:true,force:true})}
