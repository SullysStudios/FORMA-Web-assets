// Brand kit from logo: one validator, contrast guarantees, SVG and PNG inputs (including hostile ones), CLI round trip and Pro gate.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync,execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import zlib from 'node:zlib'
const B=createRequire(import.meta.url)('../dist/brandkit.js'),keys=JSON.parse(readFileSync('dist/tiers.json','utf8')).brandKeys
const throws=(f,re)=>assert.throws(f,re)
let n=0
const ok=(c,m)=>{assert(c,m);n++}

// 1. Validator: same rules as before, plus the holes found in review
assert.equal(B.brandKitCss({accent:'#abc',radius:'12px',headingFont:'Inter, sans-serif',cardBg:'linear-gradient(#fff,#000)'},keys),':root{--fx-accent:#abc;--fx-radius:12px;--fx-heading-font:Inter, sans-serif;--fx-card-bg:linear-gradient(#fff,#000)}');n++
for(const bad of [{accent:'red;}body{x:y'},{accent:'url(x)'},{radius:'1px;color:red'},{headingFont:'a;b'},{accent:'#fff\n}'},{nope:'#fff'},{},{name:'only'},{accent:['#fff']},{accent:{}},{accent:null},{accent:true}])throws(()=>B.brandKitCss(bad,keys));n++
for(const k of ['__proto__','constructor','toString','hasOwnProperty'])throws(()=>B.brandKitCss(JSON.parse('{"'+k+'":"#fff"}'),keys),/not supported/);n++
throws(()=>B.brandKitCss([],keys));throws(()=>B.brandKitCss(null,keys));throws(()=>B.brandKitCss('x',keys));n++

// 2. Colour maths
assert.equal(Math.round(B.contrast('#000000','#ffffff')),21);assert.equal(B.contrast('#777777','#777777'),1);n+=2
assert.deepEqual(['#f00','rgb(0 128 0)','hsl(240 100% 50%)','rgba(10,20,30,.5)','navy'].map(c=>{const p=B.parseColour(c);return [p.r,p.g,p.b].map(Math.round).join()}),['255,0,0','0,128,0','0,0,255','10,20,30','0,0,128']);n++
for(const c of ['none','currentColor','url(#x)','','rgb(1,2)','rgb(a b c)','#12','javascript:alert(1)'])assert.equal(B.parseColour(c),null,c);n++

// 3. Kit invariants over a grid of hues, lightness and chroma, in all modes
let kits=0
for(let h=0;h<360;h+=15)for(const L of [.15,.3,.5,.7,.85,.95])for(const C of [0,.04,.1,.2]){
 const accent=B.oklchToHex(L,C,h)
 for(const mode of ['auto','light','dark']){
  const {kit,report}=B.buildBrandKit({colours:[{hex:accent,share:1,background:false}],fonts:[]},{mode})
  const c=(a,b)=>B.contrast(kit[a],kit[b]),tag=accent+' '+mode+' '
  B.brandKitCss(kit,keys)
  assert(c('ink','paper')>=12,tag+'ink');assert(c('cardInk','cardBg')>=12,tag+'cardInk')
  assert(c('muted','paper')>=4.5&&c('muted','cardBg')>=4.5,tag+'muted')
  assert(c('accent','paper')>=3&&c('accent','cardBg')>=3,tag+'accent '+c('accent','paper'))
  assert(c('success','paper')>=4.5&&c('danger','paper')>=4.5&&c('success','cardBg')>=4.5&&c('danger','cardBg')>=4.5,tag+'status')
  assert(report.contrast.textOnAccentRatio>=4.5,tag+'onAccent')
  if(mode!=='auto')assert.equal(report.mode,mode)
  if(B.contrast(accent,kit.paper)>=3&&B.contrast(accent,kit.cardBg)>=3)assert.equal(kit.accent,accent,tag+'brand colour must not move when it already works')
  kits++
 }
}
n+=kits
// Yellow cannot be read on a light page, so the kit goes dark rather than turning it olive
{const {kit,report}=B.buildBrandKit({colours:[{hex:'#ffd400',share:1,background:false}],fonts:[]});assert.equal(kit.accent,'#ffd400');assert.equal(report.mode,'dark');assert.equal(report.contrast.textOnAccent,'#000000');n+=3}
// A logo shown on a dark background gets a dark kit; --mode overrides
{const p={colours:[{hex:'#0b0b10',share:.6,background:true},{hex:'#7aa2ff',share:.4,background:false}],background:'#0b0b10',fonts:[]};assert.equal(B.buildBrandKit(p).report.mode,'dark');assert.equal(B.buildBrandKit(p,{mode:'light'}).report.mode,'light');n+=2}
// Grey logo: neutral accent and a note
{const {kit,report}=B.buildBrandKit({colours:[{hex:'#222222',share:1,background:false}],fonts:[]});assert(report.notes.some(x=>/neutral/.test(x)));assert.equal(kit.accent,'#222222');n+=2}
throws(()=>B.buildBrandKit({colours:[],fonts:[]}),/usable colour/);n++
// name and font are sanitised
{const {kit}=B.buildBrandKit({colours:[{hex:'#3366cc',share:1,background:false}],fonts:['Poppins','Bad;Font','x'.repeat(60),'Open Sans']},{name:'Acme <b>"Co"</b>;}'});B.brandKitCss(kit,keys);assert.equal(kit.headingFont,'Poppins, Open Sans');assert(!/[<>";}]/.test(kit.name));n+=3}

// 4. SVG
const svg=(body,vb='0 0 100 100')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'">'+body+'</svg>'
{const p=B.paletteFromSvg(svg('<rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="30" fill="#0a7a5a"/>'));assert.equal(p.background,'#ffffff');assert.equal(B.pickAccent(p.colours).hex,'#0a7a5a');n+=2}
{const p=B.paletteFromSvg(svg('<style>.a{fill:#e11d48}.b{fill:#111}</style><g fill="#2563eb"><path d="M10 10h80v80H10z"/><path class="a" d="M0 0h20v20z"/></g><rect class="b" width="2" height="2"/>'));const hex=p.colours.map(c=>c.hex);assert(hex.includes('#2563eb')&&hex.includes('#e11d48'));n++}
{const p=B.paletteFromSvg(svg('<defs><linearGradient id="g"><stop offset="0" stop-color="#ff0066"/><stop offset="1" stop-color="#6600ff"/></linearGradient><clipPath id="c"><rect width="100" height="100" fill="#00ff00"/></clipPath></defs><rect width="60" height="60" fill="url(#g)"/>'));const hex=p.colours.map(c=>c.hex);assert(hex.includes('#ff0066')&&hex.includes('#6600ff')&&!hex.includes('#00ff00'),'clipPath fill must be ignored');n++}
{const p=B.paletteFromSvg(svg('<text font-family="\'Helvetica Neue\', Poppins, sans-serif" fill="#123456">A</text><text style="font-family:Georgia,serif" fill="#123456">B</text>'));assert.deepEqual(p.fonts,['Helvetica Neue','Poppins','Georgia']);n++}
{const p=B.paletteFromSvg(svg('<script>alert(1)</script><image href="http://evil.example/x.png"/><foreignObject><div style="color:#00ff00"></div></foreignObject><rect width="50" height="50" fill="#336699"/>'));assert.deepEqual(p.colours.map(c=>c.hex),['#336699']);n++}
{const t=Date.now();B.paletteFromSvg(svg('<path d="'+'M1 1l1 1'.repeat(40000)+'" fill="#123"/>'));assert(Date.now()-t<3000,'large path must stay fast');n++}
{const p=B.paletteFromSvg(svg('<path d="M0 0L50 0L50 50" fill="#ff0000" opacity=".01"/><rect width="9" height="9" fill="#0000ff"/>'));assert.equal(B.pickAccent(p.colours).hex,'#0000ff');n++}
throws(()=>B.paletteFromSvg('<html></html>'),/Not an SVG/);throws(()=>B.paletteFromSvg(svg('<rect width="1" height="1" fill="none"/>')),/No colours/);throws(()=>B.paletteFromSvg(svg('x'.repeat(3e6))),/too large/);n+=3

// 5. PNG (our own encoder, so every colour type and depth is covered)
const crc=(()=>{const t=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c});return b=>{let c=-1;for(const x of b)c=t[(c^x)&255]^(c>>>8);return (c^-1)>>>0}})()
const chunk=(type,data)=>{const d=Buffer.from(data),h=Buffer.alloc(8);h.writeUInt32BE(d.length);h.write(type,4);const t=Buffer.concat([h.subarray(4),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(t));return Buffer.concat([h,d,c])}
function png({w,h,type=6,depth=8,interlace=0,px,palette,trns,filter=0,rawOverride}){
 const ch={0:1,2:3,3:1,4:2,6:4}[type],hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=depth;hdr[9]=type;hdr[12]=interlace
 const passes=interlace?[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]]:[[0,0,1,1]],rows=[]
 if(!rawOverride)for(const [x0,y0,dx,dy] of passes)for(let y=y0;y<h;y+=dy){
  const bits=[];for(let x=x0;x<w;x+=dx)bits.push(...px(x,y))
  let row
  if(depth===8)row=Buffer.from(bits);else if(depth===16)row=Buffer.from(bits.flatMap(v=>[v,0]))
  else{row=Buffer.alloc(Math.ceil(bits.length*depth/8));bits.forEach((v,i)=>{const b=i*depth;row[b>>3]|=v<<(8-depth-(b&7))})}
  const f=filter;let out=Buffer.from(row);if(f===1)for(let i=row.length-1;i>=0;i--)out[i]=(row[i]-(i>=Math.max(1,ch*depth>>3)?row[i-Math.max(1,ch*depth>>3)]:0))&255
  rows.push(Buffer.concat([Buffer.from([f]),out]))
 }
 const raw=rawOverride||zlib.deflateSync(Buffer.concat(rows))
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),...(palette?[chunk('PLTE',palette)]:[]),...(trns?[chunk('tRNS',trns)]:[]),chunk('IDAT',raw),chunk('IEND',[])])
}
const inflate=(b,o)=>zlib.inflateSync(b,o)
const disc=(x,y,w=40)=>Math.hypot(x-w/2,y-w/2)<w*.3
const check=(buf,rgb)=>{const d=B.decodePng(new Uint8Array(buf),inflate);const i=(20*d.width+20)*4;assert.deepEqual([...d.data.subarray(i,i+4)].slice(0,3),rgb);const j=0;return d}
for(const interlace of [0,1])for(const filter of [0,1]){
 check(png({w:40,h:40,type:6,interlace,filter,px:(x,y)=>disc(x,y)?[200,30,60,255]:[255,255,255,255]}),[200,30,60])
 check(png({w:40,h:40,type:2,interlace,filter,px:(x,y)=>disc(x,y)?[200,30,60]:[255,255,255]}),[200,30,60])
 check(png({w:40,h:40,type:0,interlace,filter,px:(x,y)=>[disc(x,y)?90:255]}),[90,90,90])
 check(png({w:40,h:40,type:4,interlace,filter,px:(x,y)=>[disc(x,y)?90:255,255]}),[90,90,90])
 check(png({w:40,h:40,type:3,depth:8,interlace,filter,palette:[255,255,255,10,200,100],px:(x,y)=>[disc(x,y)?1:0]}),[10,200,100])
 check(png({w:40,h:40,type:3,depth:4,interlace,filter,palette:[255,255,255,10,200,100],px:(x,y)=>[disc(x,y)?1:0]}),[10,200,100])
 check(png({w:40,h:40,type:3,depth:1,interlace,filter,palette:[255,255,255,10,200,100],px:(x,y)=>[disc(x,y)?1:0]}),[10,200,100])
 check(png({w:40,h:40,type:2,depth:16,interlace,filter,px:(x,y)=>disc(x,y)?[200,30,60]:[255,255,255]}),[200,30,60])
 n+=8
}
{const d=B.decodePng(new Uint8Array(png({w:4,h:4,type:3,depth:8,palette:[0,0,0,5,5,5],trns:[0,255],px:(x,y)=>[(x+y)%2]})),inflate);assert.equal(d.data[3],0);assert.equal(d.data[7],255);n+=2}
// Palette from a rendered PNG: red disc on white with a blurred edge
{
 const W=64,data=new Uint8Array(W*W*4)
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-31.5,y-31.5),t=Math.min(1,Math.max(0,(d-18)/3)),i=(y*W+x)*4;data.set([Math.round(220*(1-t)+255*t),Math.round(30*(1-t)+255*t),Math.round(50*(1-t)+255*t),255],i)}
 const p=B.paletteFromPixels(W,W,data);assert.equal(p.background,'#ffffff');const a=B.pickAccent(p.colours);assert(B.contrast(a.hex,'#dc1e32')<1.3,'accent '+a.hex);assert(p.colours.length<=3,'anti-aliased edge must not become colours: '+p.colours.map(c=>c.hex));n+=3
}
// Transparent PNG: transparency is not a colour
{const W=32,data=new Uint8Array(W*W*4);for(let y=8;y<24;y++)for(let x=8;x<24;x++)data.set([0,90,200,255],(y*W+x)*4);const p=B.paletteFromPixels(W,W,data);assert.deepEqual(p.colours.map(c=>c.hex),['#005ac8']);assert.equal(p.transparent,true);n+=2}
throws(()=>B.paletteFromPixels(8,8,new Uint8Array(8*8*4)),/transparent/);throws(()=>B.paletteFromPixels(0,0,new Uint8Array(0)));n+=2
// Hostile PNGs
const good=png({w:8,h:8,px:()=>[1,2,3,255]})
throws(()=>B.decodePng(new Uint8Array([1,2,3]),inflate),/Not a PNG/);throws(()=>B.decodePng(new Uint8Array(good.subarray(0,good.length-30)),inflate));throws(()=>B.decodePng(new Uint8Array(good.subarray(0,40)),inflate));n+=3
throws(()=>B.decodePng(new Uint8Array(png({w:60000,h:60000,px:()=>[0,0,0,0],rawOverride:zlib.deflateSync(Buffer.alloc(10))})),inflate),/too large/);n++
throws(()=>B.decodePng(new Uint8Array(png({w:4000,h:4000,px:()=>[0,0,0,0],rawOverride:zlib.deflateSync(Buffer.alloc(10))})),inflate,1e6),/too large/)
throws(()=>B.decodePng(new Uint8Array(png({w:100,h:100,px:()=>[0,0,0,0],rawOverride:zlib.deflateSync(Buffer.alloc(5e7))})),inflate));n+=2 // decompression bomb stops at the declared size
throws(()=>B.decodePng(new Uint8Array(png({w:8,h:8,type:5,px:()=>[0]})),inflate),/Unsupported/);throws(()=>B.decodePng(new Uint8Array(png({w:8,h:8,filter:9,px:()=>[1,2,3,255]})),inflate),/filter/);n+=2
throws(()=>B.decodePng(new Uint8Array(png({w:8,h:8,type:3,px:()=>[0]})),inflate),/palette/);n++
{const t=Date.now();for(let i=0;i<20;i++){const b=Buffer.from(good);b[40+i%20]^=0xff;try{B.decodePng(new Uint8Array(b),inflate)}catch{}}assert(Date.now()-t<2000);n++}


// 7. Findings from the hostile review
{ // scanner stays linear on hostile SVG
 const slow=(label,text,limit=1500)=>{const t=Date.now();try{B.paletteFromSvg(text)}catch{};const ms=Date.now()-t;assert(ms<limit,label+' took '+ms+' ms')}
 slow('unclosed tags',svg('<a '.repeat(200000)))
 slow('style flood','<svg viewBox="0 0 1 1">'+'<style>'.repeat(60000)+'</svg>')
 slow('rule flood','<svg viewBox="0 0 1 1"><style>'+'.a{'.repeat(150000)+'</style></svg>')
 slow('gradient flood','<svg viewBox="0 0 1 1">'+'<linearGradient id=a>'.repeat(30000)+'</svg>')
 slow('attribute flood','<svg viewBox="0 0 1 1"><rect '+'a="1" '.repeat(100000)+'/></svg>')
 slow('big polygon',svg('<polygon points="'+'1,2 '.repeat(450000)+'" fill="#123"/>'),3000)
 throws(()=>B.paletteFromSvg(svg('<g>'.repeat(30000))),/too many elements/);n+=7
}
{ // palette edge cases a designer would expect to work
 const one=(body,mode)=>{const p=B.paletteFromSvg(svg(body));return B.buildBrandKit(p,{mode})}
 assert.equal(one('<rect width="100" height="100" fill="#e4002b"/>').kit.accent,'#e4002b','full-bleed single colour')
 const tile=one('<rect width="94" height="94" x="3" y="3" fill="#0a4fd6"/><circle cx="50" cy="50" r="20" fill="#fff"/>');n+=2
 assert.notEqual(tile.kit.accent,'#ffffff');assert(B.contrast(tile.report.source,'#0a4fd6')<1.3,'tile colour is the brand: '+tile.report.source)
 assert.equal(one('<defs><linearGradient id="a"><stop offset="0" stop-color="#e91e63"/><stop offset="1" stop-color="#9c27b0"/></linearGradient><linearGradient id="b" xlink:href="#a"/></defs><rect width="60" height="60" fill="url(#b)"/>').report.palette.length>=1,true)
 assert(B.paletteFromSvg(svg('<style>path{fill:#e91e63}</style><path d="M0 0h50v50z"/>')).colours.some(c=>c.hex==='#e91e63'),'tag selector')
 assert(B.paletteFromSvg(svg('<g color="#2255cc"><rect width="50" height="50" fill="currentColor"/></g>')).colours.some(c=>c.hex==='#2255cc'),'currentColor')
 const dot=B.paletteFromSvg(svg('<rect width="100" height="40" fill="#111"/><circle cx="90" cy="20" r="3.2" fill="#0a84ff"/>'));assert.equal(B.pickAccent(dot.colours).hex,'#0a84ff','tiny vivid accent');n+=4
 // bright brands stay on a light page when the accent can be darkened a little
 for(const hex of ['#ff7800','#1db954','#ff6a00','#ff4081'])assert.equal(B.buildBrandKit({colours:[{hex,share:1,background:false}],fonts:[]}).report.mode,'light',hex+' should stay light');n+=6
 assert.equal(B.buildBrandKit({colours:[{hex:'#ffd400',share:1,background:false}],fonts:[]}).report.mode,'dark');n++
 // --accent override beats the logo, even for neutrals
 for(const hex of ['#222222','#ffffff','#ff00aa'])assert.equal(B.buildBrandKit({colours:[{hex:'#e4002b',share:1,background:false}],fonts:[]},{accent:hex}).report.source,hex);n+=3
}
{ // PNG details
 const tr=(o)=>B.decodePng(new Uint8Array(png(o)),inflate)
 assert.equal(tr({w:4,h:4,type:3,palette:[1,2,3],px:()=>[5]}).data[3],0,'palette index past PLTE is transparent')
 assert.equal(tr({w:2,h:2,type:2,trns:[0,255,0,255,0,255],px:()=>[255,255,255]}).data[3],0,'RGB colour key')
 assert.equal(tr({w:2,h:2,type:0,trns:[0,200],px:()=>[200]}).data[3],0,'grey colour key')
 throws(()=>B.decodePng(new Uint8Array(png({w:8,h:8,interlace:2,px:()=>[1,2,3,255]})),inflate),/Unsupported/)
 throws(()=>B.decodePng(new Uint8Array(png({w:100,h:100,rawOverride:zlib.deflateSync(Buffer.alloc(5e7)),px:()=>[0]})),inflate),/corrupt or larger/);n+=5
}
{ // validator: quotes must balance, no url()
 for(const bad of [{headingFont:'a"b\'c'},{headingFont:"'Playfair Display, serif"},{cardBg:'linear-gradient(url(a.png))'}])throws(()=>B.brandKitCss(bad,keys));n+=3
 B.brandKitCss({headingFont:"'Playfair Display', serif"},keys);B.brandKitCss({headingFont:'"Playfair Display", serif'},keys);n+=2
}

// 6. CLI: logo to kit, kit to add, refusals, Pro gate
const dir=mkdtempSync(join(tmpdir(),'lissome-brandkit-')),cli=(...a)=>spawnSync('node',['bin/lissome.mjs',...a],{encoding:'utf8'})
try{
 const logo=join(dir,'logo.svg'),out=join(dir,'brand.json')
 writeFileSync(logo,svg('<rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="30" fill="#0a7a5a"/><text font-family="Poppins" fill="#0a7a5a">A</text>'))
 let r=cli('brand',logo,'--out',out,'--name','Acme');assert.equal(r.status,0,r.stderr);n++
 const kit=JSON.parse(readFileSync(out,'utf8'));assert.equal(kit.name,'Acme');assert.equal(kit.accent,'#0a7a5a');assert.equal(kit.headingFont,'Poppins');B.brandKitCss(kit,keys);n+=3
 r=cli('brand',logo,'--out',out);assert.notEqual(r.status,0);assert.match(r.stderr,/--force/);n++
 r=cli('add','liquid-knot','--brand',out,'--out',join(dir,'o'));assert.equal(r.status,0,r.stderr);assert(readFileSync(join(dir,'o','liquid-knot.html'),'utf8').includes('0a7a5a'));n++
 const pngFile=join(dir,'l.png');writeFileSync(pngFile,png({w:40,h:40,px:(x,y)=>disc(x,y)?[200,30,60,255]:[255,255,255,255]}))
 r=cli('brand',pngFile,'--out',join(dir,'p.json'),'--mode','dark','--json');assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).report.mode,'dark');n++
 r=cli('brand',logo,'--out',join(dir,'a.json'),'--accent','#ff00aa');assert.equal(r.status,0);assert.equal(JSON.parse(readFileSync(join(dir,'a.json'),'utf8')).accent,'#ff00aa');n++
 for(const bad of [['brand'],['brand',join(dir,'missing.svg')],['brand',logo,'--mode','blue'],['brand',logo,'--accent','red']]){r=cli(...bad,'--out',join(dir,'x.json'));assert.notEqual(r.status,0,bad.join(' '));assert(!existsSync(join(dir,'x.json')));n++}
 r=cli('brand',logo,'--out',dir,'--force');assert.notEqual(r.status,0);assert.match(r.stderr,/Could not write/);assert(!/EISDIR|at /.test(r.stderr));n++
 r=cli('brand',logo,'--out',join(dir,'n.json'),'--accent','#222222');assert.equal(JSON.parse(readFileSync(join(dir,'n.json'),'utf8')).accent,'#222222');n++
 const jpg=join(dir,'x.jpg');writeFileSync(jpg,'x');r=cli('brand',jpg);assert.notEqual(r.status,0);assert.match(r.stderr,/SVG or PNG/);n++
 const evil=join(dir,'evil.svg');writeFileSync(evil,'not svg');r=cli('brand',evil);assert.notEqual(r.status,0);n++
 // Pro gate once a public key exists
 const priv=join(dir,'private.jwk'),gen=execFileSync('node',['scripts/licence-keygen.mjs',priv],{encoding:'utf8'}),pub=join(dir,'public.jwk');writeFileSync(pub,gen.trim().split('\n').pop())
 r=cli('brand',logo,'--out',join(dir,'g.json'),'--public-key',pub);assert.notEqual(r.status,0);assert.match(r.stderr,/Pro licence/);assert(!existsSync(join(dir,'g.json')));n++
 const key=execFileSync('node',['scripts/licence-issue.mjs',priv,'--holder','T','--id','T1'],{encoding:'utf8'}).trim()
 r=cli('brand',logo,'--out',join(dir,'g.json'),'--public-key',pub,'--licence',key);assert.equal(r.status,0,r.stderr);n++
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('Brand kit: '+n+' checks passed ('+kits+' generated kits meet contrast in light, dark and auto; PNG and SVG hostile inputs refused; CLI round trip and Pro gate)')
