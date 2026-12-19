// Pure export helpers for practical site assets: a 1200x630 social card and an animated favicon set.
// No DOM, no WebGL, no dependencies. Used by the CLI (lissome social, lissome favicon) and the library export dialog.
// Output is deterministic: the same inputs give the same bytes.
const SOCIAL_W=1200,SOCIAL_H=630
const xmlEscape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
// Colours end up inside SVG attributes, so accept only a plain hex colour and normalise it.
function parseTint(value){
 let v=String(value||'').trim().toLowerCase()
 const m=v.match(/^rgba?\(\s*(\d{1,3})\s*[ ,]\s*(\d{1,3})\s*[ ,]\s*(\d{1,3})\s*(?:[,/]\s*[0-9.]+%?\s*)?\)$/)
 if(m&&[m[1],m[2],m[3]].every(n=>+n<=255))v='#'+[m[1],m[2],m[3]].map(n=>(+n).toString(16).padStart(2,'0')).join('')
 if(/^#[0-9a-f]{3}$/.test(v))v='#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3]
 if(!/^#[0-9a-f]{6}$/.test(v))throw Error('Colour must be a hex value like #a886ff (or rgb(10,200,30)), got "'+String(value).slice(0,40)+'"')
 return v
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const hex2=n=>Math.round(Math.max(0,Math.min(255,n))).toString(16).padStart(2,'0')
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return '#'+[0,1,2].map(i=>hex2(x[i]+(y[i]-x[i])*t)).join('')}
const clip=(s,n)=>{s=String(s==null?'':s).replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1).trimEnd()+'…':s}
// Rough text width in em by character class (Inter-like): enough to keep text inside the card without measuring a font.
function textWidth(text,size){
 let w=0
 for(const ch of text){
  const c=ch.codePointAt(0)
  w+=c>0x2e80?1:/[MWmw@%]/.test(ch)?.9:/[A-Z0-9]/.test(ch)?.68:/[iljt.,:;'!|() ]/.test(ch)?.3:.56
 }
 return w*size
}
// Greedy wrap that also hard-breaks a word longer than the line. Returns lines; the last is ellipsised when text was dropped.
function wrapLines(text,size,width,maxLines){
 const lines=[];let line=''
 const push=()=>{if(line)lines.push(line);line=''}
 for(let word of text.split(' ')){
  while(textWidth(word,size)>width){
   let cut=1;while(cut<word.length&&textWidth(word.slice(0,cut+1),size)<=width)cut++
   push();lines.push(word.slice(0,cut));word=word.slice(cut)
  }
  if(!word)continue
  if(line&&textWidth(line+' '+word,size)>width){push();line=word}else line=line?line+' '+word:word
 }
 push()
 if(lines.length>maxLines){
  const kept=lines.slice(0,maxLines);let last=kept[maxLines-1]
  while(last.length>1&&textWidth(last+'…',size)>width)last=last.slice(0,-1)
  kept[maxLines-1]=last.replace(/\s+$/,'')+'…';return kept
 }
 return lines
}

// Favicon geometry, shared by the SVG and the raster so the static fallback matches the animated one.
const FAV={bg:'#121216',radius:.22,orb:.3,orbit:.39,dot:.07,start:-45}
function faviconSvg(options={}){
 const tint=parseTint(options.tint||'#a886ff'),animated=options.animated!==false
 const lite=mix(tint,'#ffffff',.55),deep=mix(tint,'#000000',.62)
 const c=32,r=n=>+(n*64).toFixed(2),rad=FAV.start*Math.PI/180
 // CSS (not SMIL) so the reduced-motion media query can switch it off. steps(24) is 2 frames a second at 12 s per turn:
 // it costs almost nothing and browsers that do not animate SVG favicons simply show the first frame.
 const motion=animated?'<style>.o{transform-origin:32px 32px;animation:s 12s steps(24) infinite}@keyframes s{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.o{animation:none}}</style>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'+motion+
  '<defs><radialGradient id="g" cx=".36" cy=".34" r=".78"><stop offset="0" stop-color="'+lite+'"/><stop offset=".55" stop-color="'+tint+'"/><stop offset="1" stop-color="'+deep+'"/></radialGradient></defs>'+
  '<rect width="64" height="64" rx="'+r(FAV.radius)+'" fill="'+FAV.bg+'"/>'+
  '<circle cx="'+c+'" cy="'+c+'" r="'+r(FAV.orbit)+'" fill="none" stroke="'+tint+'" stroke-opacity=".28" stroke-width="1.5"/>'+
  '<circle cx="'+c+'" cy="'+c+'" r="'+r(FAV.orb)+'" fill="url(#g)"/>'+
  '<g class="o"><circle cx="'+(c+r(FAV.orbit)*Math.cos(rad)).toFixed(2)+'" cy="'+(c+r(FAV.orbit)*Math.sin(rad)).toFixed(2)+'" r="'+r(FAV.dot)+'" fill="'+lite+'"/></g></svg>'
}
// Software raster of the static icon: RGBA, 3x3 supersampled so edges are smooth at 32 px.
function faviconPixels(size,tintValue,opaque){
 const tint=parseTint(tintValue||'#a886ff'),lite=rgb(mix(tint,'#ffffff',.55)),base=rgb(tint),deep=rgb(mix(tint,'#000000',.62)),bg=rgb(FAV.bg)
 const px=new Uint8Array(size*size*4),N=3
 const a=FAV.start*Math.PI/180,dx=.5+FAV.orbit*Math.cos(a),dy=.5+FAV.orbit*Math.sin(a)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let R=0,G=0,B=0,A=0
  for(let sy=0;sy<N;sy++)for(let sx=0;sx<N;sx++){
   const u=(x+(sx+.5)/N)/size,v=(y+(sy+.5)/N)/size
   // rounded square mask
   const q=FAV.radius,ex=Math.max(Math.abs(u-.5)-(.5-q),0),ey=Math.max(Math.abs(v-.5)-(.5-q),0)
   if(!opaque&&Math.hypot(ex,ey)>q)continue
   let c=bg,alpha=1
   const d=Math.hypot(u-.5,v-.5)
   // faint orbit ring
   if(Math.abs(d-FAV.orbit)<.012){const t=.28;c=[0,1,2].map(i=>c[i]+(base[i]-c[i])*t)}
   if(d<FAV.orb){
    const g=Math.min(1,Math.hypot(u-.36,v-.34)/.78)
    const k=g<.55?g/.55:(g-.55)/.45,from=g<.55?lite:base,to=g<.55?base:deep
    c=[0,1,2].map(i=>from[i]+(to[i]-from[i])*k)
   }
   if(Math.hypot(u-dx,v-dy)<FAV.dot)c=lite
   R+=c[0]*alpha;G+=c[1]*alpha;B+=c[2]*alpha;A+=alpha
  }
  const o=(y*size+x)*4
  if(A){px[o]=R/A;px[o+1]=G/A;px[o+2]=B/A;px[o+3]=Math.round(255*A/(N*N))}
 }
 return px
}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})()
const crc32=bytes=>{let c=0xffffffff;for(let i=0;i<bytes.length;i++)c=CRC[(c^bytes[i])&255]^(c>>>8);return (c^0xffffffff)>>>0}
function adler32(bytes){let a=1,b=0;for(let i=0;i<bytes.length;i++){a=(a+bytes[i])%65521;b=(b+a)%65521}return ((b<<16)|a)>>>0}
// Minimal PNG writer. deflate is optional (Node passes zlib.deflateSync for smaller files); without it, stored blocks are used.
function encodePng(pixels,size,deflate){
 const raw=new Uint8Array((size*4+1)*size)
 for(let y=0;y<size;y++){raw[y*(size*4+1)]=0;raw.set(pixels.subarray(y*size*4,(y+1)*size*4),y*(size*4+1)+1)}
 let z
 if(deflate)z=Uint8Array.from(deflate(raw))
 else{
  const blocks=Math.ceil(raw.length/65535),out=new Uint8Array(2+raw.length+blocks*5+4)
  out[0]=0x78;out[1]=1;let p=2
  for(let i=0;i<blocks;i++){
   const part=raw.subarray(i*65535,(i+1)*65535),n=part.length
   out[p++]=i===blocks-1?1:0;out[p++]=n&255;out[p++]=n>>8;out[p++]=~n&255;out[p++]=(~n>>8)&255
   out.set(part,p);p+=n
  }
  const ad=adler32(raw);out[p++]=ad>>>24;out[p++]=(ad>>>16)&255;out[p++]=(ad>>>8)&255;out[p++]=ad&255
  z=out
 }
 const chunk=(type,data)=>{
  const body=new Uint8Array(4+data.length);for(let i=0;i<4;i++)body[i]=type.charCodeAt(i);body.set(data,4)
  const out=new Uint8Array(12+data.length),dv=new DataView(out.buffer)
  dv.setUint32(0,data.length);out.set(body,4);dv.setUint32(8+data.length,crc32(body));return out
 }
 const head=new Uint8Array(13),hv=new DataView(head.buffer);hv.setUint32(0,size);hv.setUint32(4,size);head[8]=8;head[9]=6
 const parts=[Uint8Array.of(137,80,78,71,13,10,26,10),chunk('IHDR',head),chunk('IDAT',z),chunk('IEND',new Uint8Array(0))]
 const total=parts.reduce((n,p)=>n+p.length,0),png=new Uint8Array(total);let o=0
 for(const p of parts){png.set(p,o);o+=p.length}
 return png
}
// favicon.ico holding PNG payloads (supported since Vista and by every current browser).
function encodeIco(entries){
 const head=new Uint8Array(6+16*entries.length),dv=new DataView(head.buffer)
 dv.setUint16(2,1,true);dv.setUint16(4,entries.length,true)
 let offset=head.length
 entries.forEach((e,i)=>{
  const o=6+i*16;head[o]=e.size>=256?0:e.size;head[o+1]=e.size>=256?0:e.size
  dv.setUint16(o+4,1,true);dv.setUint16(o+6,32,true);dv.setUint32(o+8,e.png.length,true);dv.setUint32(o+12,offset,true);offset+=e.png.length
 })
 const out=new Uint8Array(offset);out.set(head);let p=head.length
 for(const e of entries){out.set(e.png,p);p+=e.png.length}
 return out
}
function faviconHtml(prefix=''){
 return ['<link rel="icon" href="'+prefix+'favicon.svg" type="image/svg+xml" sizes="any" media="(prefers-reduced-motion: no-preference)">',
  '<link rel="icon" href="'+prefix+'favicon-static.svg" type="image/svg+xml" sizes="any" media="(prefers-reduced-motion: reduce)">',
  '<link rel="icon" href="'+prefix+'favicon.ico" sizes="48x48 32x32">',
  '<link rel="apple-touch-icon" href="'+prefix+'apple-touch-icon.png">'].join('\n')
}
// The 1200x630 card. imageHref is an optional data: URI (webp, png or jpeg) shown cover-cropped on the right; otherwise a tint wash.
function socialCardSvg(options={}){
 const tint=parseTint(options.tint||'#a886ff'),title=clip(options.title||'Untitled',56),subtitle=clip(options.subtitle,140),credit=clip(options.credit,60)
 let image=''
 if(options.imageHref){
  if(!/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(options.imageHref))throw Error('The card image must be a base64 webp, png or jpeg data URI')
  image='<image href="'+options.imageHref+'" x="220" y="0" width="'+(SOCIAL_W-220)+'" height="'+SOCIAL_H+'" preserveAspectRatio="xMidYMid slice"/>'
 }
 const TEXT_W=540,sizes=[76,64,52,44]
 let size=44,lines=wrapLines(title,44,TEXT_W,3)
 for(const sz of sizes){const l=wrapLines(title,sz,TEXT_W,4);if(l.length<=3&&!l.some(x=>x.endsWith('…'))){size=sz;lines=l;break}}
 const lh=Math.round(size*1.08),subLines=subtitle?wrapLines(subtitle,28,TEXT_W,2):[]
 const top=SOCIAL_H/2-((lines.length-1)*lh)/2-(subLines.length?18*subLines.length:0)+size*.3
 const text=lines.map((l,i)=>'<tspan x="72" y="'+Math.round(top+i*lh)+'">'+xmlEscape(l)+'</tspan>').join('')
 const sub=subLines.length?'<text font-size="28" fill="#fff" fill-opacity=".74" font-family="Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">'+subLines.map((l,i)=>'<tspan x="72" y="'+Math.round(top+(lines.length-1)*lh+52+i*38)+'">'+xmlEscape(l)+'</tspan>').join('')+'</text>':''
 const foot=credit?'<text x="72" y="'+(SOCIAL_H-44)+'" font-size="20" fill="#fff" fill-opacity=".55" font-family="Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">'+xmlEscape(credit)+'</text>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+SOCIAL_W+' '+SOCIAL_H+'" width="'+SOCIAL_W+'" height="'+SOCIAL_H+'" role="img" aria-label="'+xmlEscape(title+(subtitle?': '+subtitle:''))+'">'+
  '<defs><radialGradient id="w" cx=".78" cy=".45" r=".7"><stop offset="0" stop-color="'+tint+'" stop-opacity=".55"/><stop offset="1" stop-color="'+tint+'" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="s" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0c0c10" stop-opacity=".95"/><stop offset=".4" stop-color="#0c0c10" stop-opacity=".62"/><stop offset="1" stop-color="#0c0c10" stop-opacity="0"/></linearGradient></defs>'+
  '<rect width="'+SOCIAL_W+'" height="'+SOCIAL_H+'" fill="#0c0c10"/><rect width="'+SOCIAL_W+'" height="'+SOCIAL_H+'" fill="url(#w)"/>'+image+
  '<rect width="'+SOCIAL_W+'" height="'+SOCIAL_H+'" fill="url(#s)"/>'+
  '<rect x="72" y="'+Math.round(top-size-22)+'" width="56" height="6" rx="3" fill="'+tint+'"/>'+
  '<text font-size="'+size+'" font-weight="700" fill="#fff" letter-spacing="-1" font-family="Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">'+text+'</text>'+sub+foot+'</svg>'
}
function socialMeta(options={}){
 const title=clip(options.title,70),desc=clip(options.description,200),image=String(options.image||'social-card.png'),page=options.url?String(options.url):''
 if(options.url&&!/^https?:\/\//i.test(page))throw Error('--url must start with http:// or https://')
 const abs=/^https?:\/\//i.test(image)?image:(page?page.replace(/\/+$/,'')+'/'+image.replace(/^\/+/,''):image)
 const tags=[['og:type','website'],['og:title',title],...(desc?[['og:description',desc]]:[]),['og:image',abs],['og:image:width',SOCIAL_W],['og:image:height',SOCIAL_H],['og:image:alt',title],...(page?[['og:url',page]]:[])]
 return tags.map(([k,v])=>'<meta property="'+k+'" content="'+xmlEscape(v)+'">').join('\n')+'\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="'+xmlEscape(title)+'">\n<meta name="twitter:image" content="'+xmlEscape(abs)+'">'
}
