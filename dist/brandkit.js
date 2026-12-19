// Lissome brand kits. One home for: (1) validating a brand kit, (2) turning a logo into a kit.
// Shared by the CLI, the Library and the tests. Pure functions, no network, no DOM. Safe to load as a script or require().
// A kit only ever holds the keys in dist/tiers.json brandKeys; every value is checked here before it reaches CSS.
// Colour work is done in OKLab/OKLCH so palette choices are perceptual, and every text colour is checked against WCAG 2 contrast.

const BRAND_SAFE={
 colour:/^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([0-9 ,.%/]+\)|var\(--[a-z0-9-]+\))$/i,
 length:/^[0-9.]+(px|rem|em|%|ch)?$|^clamp\([0-9a-z.,% ()+*-]+\)$/i,
 font:/^[A-Za-z0-9 ,'"-]{1,80}$/,
 gradient:/^(linear|radial)-gradient\([#0-9a-zA-Z .,%()\-]+\)$/
}
const quotesBalanced=v=>(v.match(/'/g)||[]).length%2===0&&(v.match(/"/g)||[]).length%2===0
const brandKind=k=>/Font$/.test(k)?'font':/Size$|Max$|Pad$|^radius$/.test(k)?'length':k==='cardBg'?'any':'colour'
const hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)

// Validate a parsed kit against the brandKeys map from tiers.json. Returns the CSS custom properties as one :root rule.
// Throws an Error with a plain message. Only string (or finite number) values are accepted, and only own keys.
function brandKitCss(kit,keys){
 if(!kit||typeof kit!=='object'||Array.isArray(kit))throw Error('Brand kit must be a JSON object')
 const out=[]
 for(const k of Object.keys(kit)){
  if(k==='name')continue
  if(!hasOwn(keys,k))throw Error('Brand kit key "'+k+'" is not supported. Use: '+Object.keys(keys).join(', '))
  const v=kit[k],kind=brandKind(k)
  const str=String(v)
  const ok=(typeof v==='string'||(typeof v==='number'&&Number.isFinite(v)))&&(kind==='any'?BRAND_SAFE.colour.test(str)||BRAND_SAFE.gradient.test(str):BRAND_SAFE[kind].test(str))&&!/url\s*\(|expression|@import/i.test(str)&&(kind!=='font'||quotesBalanced(str))
  if(!ok)throw Error('Brand kit value for "'+k+'" is not a safe '+(kind==='any'?'colour or gradient':kind)+': '+String(v).slice(0,40))
  out.push(keys[k]+':'+v)
 }
 if(!out.length)throw Error('Brand kit has no values')
 return ':root{'+out.join(';')+'}'
}

// ---------- colour maths ----------
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const toLin=c=>{c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)}
const fromLin=c=>255*(c<=0.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-0.055)
function rgbToOklab(r,g,b){
 const R=toLin(r),G=toLin(g),B=toLin(b)
 const l=Math.cbrt(0.4122214708*R+0.5363325363*G+0.0514459929*B),m=Math.cbrt(0.2119034982*R+0.6806995451*G+0.1073969566*B),s=Math.cbrt(0.0883024619*R+0.2817188376*G+0.6299787005*B)
 return {L:0.2104542553*l+0.793617785*m-0.0040720468*s,a:1.9779984951*l-2.428592205*m+0.4505937099*s,b:0.0259040371*l+0.7827717662*m-0.808675766*s}
}
function oklabToLinear(L,a,b){
 const l=Math.pow(L+0.3963377774*a+0.2158037573*b,3),m=Math.pow(L-0.1055613458*a-0.0638541728*b,3),s=Math.pow(L-0.0894841775*a-1.291485548*b,3)
 return [4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s]
}
const inGamut=v=>v.every(x=>x>=-0.0005&&x<=1.0005)
// OKLCH to #rrggbb. Out-of-gamut colours keep lightness and hue and lose chroma, instead of clipping channels (which shifts hue).
function oklchToHex(L,C,h){
 L=clamp(L,0,1)
 const rad=h*Math.PI/180
 const at=c=>oklabToLinear(L,c*Math.cos(rad),c*Math.sin(rad))
 let lin=at(C)
 if(!inGamut(lin)){let lo=0,hi=C;for(let i=0;i<24;i++){const mid=(lo+hi)/2;inGamut(at(mid))?lo=mid:hi=mid};lin=at(lo)}
 return '#'+lin.map(x=>Math.round(clamp(fromLin(clamp(x,0,1)),0,255)).toString(16).padStart(2,'0')).join('')
}
function hexToRgb(hex){
 let h=String(hex).replace('#','')
 if(h.length===3||h.length===4)h=h.split('').map(c=>c+c).join('')
 if(!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h))return null
 return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:h.length===8?parseInt(h.slice(6,8),16)/255:1}
}
const rgbHex=(r,g,b)=>'#'+[r,g,b].map(x=>clamp(Math.round(x),0,255).toString(16).padStart(2,'0')).join('')
function hexToOklch(hex){
 const c=hexToRgb(hex),o=rgbToOklab(c.r,c.g,c.b),C=Math.hypot(o.a,o.b)
 return {L:o.L,C,h:C<1e-4?0:(Math.atan2(o.b,o.a)*180/Math.PI+360)%360}
}
function luminance(hex){const c=hexToRgb(hex);return 0.2126*toLin(c.r)+0.7152*toLin(c.g)+0.0722*toLin(c.b)}
// WCAG 2 contrast ratio between two #rrggbb colours (1 to 21).
function contrast(a,b){
 const x=luminance(a),y=luminance(b)
 return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)
}
const deltaE=(p,q)=>Math.hypot(p.L-q.L,p.a-q.a,p.b-q.b)
const NAMED={black:'#000000',white:'#ffffff',red:'#ff0000',green:'#008000',lime:'#00ff00',blue:'#0000ff',yellow:'#ffff00',orange:'#ffa500',purple:'#800080',pink:'#ffc0cb',gray:'#808080',grey:'#808080',silver:'#c0c0c0',maroon:'#800000',navy:'#000080',teal:'#008080',aqua:'#00ffff',cyan:'#00ffff',magenta:'#ff00ff',fuchsia:'#ff00ff',olive:'#808000',brown:'#a52a2a',gold:'#ffd700',indigo:'#4b0082',violet:'#ee82ee',coral:'#ff7f50',crimson:'#dc143c',salmon:'#fa8072',tomato:'#ff6347',turquoise:'#40e0d0',orchid:'#da70d6',khaki:'#f0e68c',beige:'#f5f5dc',ivory:'#fffff0',lavender:'#e6e6fa',tan:'#d2b48c',skyblue:'#87ceeb',royalblue:'#4169e1',steelblue:'#4682b4',slategray:'#708090',slategrey:'#708090',darkgray:'#a9a9a9',darkgrey:'#a9a9a9',lightgray:'#d3d3d3',lightgrey:'#d3d3d3',dimgray:'#696969',dimgrey:'#696969',darkblue:'#00008b',darkgreen:'#006400',darkred:'#8b0000',whitesmoke:'#f5f5f5',gainsboro:'#dcdcdc'}
// Parse a CSS colour (hex, rgb(), hsl(), a small set of names). Returns {r,g,b,a} or null. Never throws.
function parseColour(text){
 const s=String(text||'').trim().toLowerCase()
 if(!s||s==='none'||s==='transparent'||s==='currentcolor'||s==='inherit')return null
 if(s[0]==='#')return hexToRgb(s)
 if(hasOwn(NAMED,s))return hexToRgb(NAMED[s])
 const m=/^(rgb|hsl)a?\(([^)]*)\)$/.exec(s)
 if(!m)return null
 const parts=m[2].replace(/[,/]/g,' ').trim().split(/\s+/)
 if(parts.length<3||parts.length>4)return null
 const num=(p,scale)=>{const n=parseFloat(p);return Number.isFinite(n)?(p.endsWith('%')?n/100*scale:n):NaN}
 const a=parts[3]===undefined?1:clamp(num(parts[3],1),0,1)
 if(m[1]==='rgb'){
  const r=num(parts[0],255),g=num(parts[1],255),b=num(parts[2],255)
  return [r,g,b,a].some(Number.isNaN)?null:{r:clamp(r,0,255),g:clamp(g,0,255),b:clamp(b,0,255),a}
 }
 const h=(((parseFloat(parts[0])%360)+360)%360)/360,sat=clamp(num(parts[1],1)/(parts[1].endsWith('%')?1:100),0,1),l=clamp(num(parts[2],1)/(parts[2].endsWith('%')?1:100),0,1)
 if([h,sat,l,a].some(Number.isNaN))return null
 const q=l<0.5?l*(1+sat):l+sat-l*sat,p=2*l-q
 const f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p}
 return {r:f(h+1/3)*255,g:f(h)*255,b:f(h-1/3)*255,a}
}

// ---------- palette from pixels ----------
// Cluster RGBA pixels in OKLab, drop anti-aliasing blends, find a background. data is RGBA bytes.
function paletteFromPixels(width,height,data){
 if(!(width>0&&height>0)||data.length<width*height*4)throw Error('Image has no pixels')
 const stride=Math.max(1,Math.floor(Math.sqrt(width*height/40000))),bins=new Map()
 let seen=0,opaque=0
 for(let y=0;y<height;y+=stride)for(let x=0;x<width;x+=stride){
  const i=(y*width+x)*4,a=data[i+3];seen++
  if(a<32)continue
  if(a>=250)opaque++
  const key=(data[i]>>3)<<10|(data[i+1]>>3)<<5|(data[i+2]>>3)
  const e=bins.get(key)||{n:0,r:0,g:0,b:0};e.n+=a/255;e.r+=data[i]*a/255;e.g+=data[i+1]*a/255;e.b+=data[i+2]*a/255;bins.set(key,e)
 }
 const total=[...bins.values()].reduce((s,e)=>s+e.n,0)
 if(!total)throw Error('Image is fully transparent')
 const items=[...bins.values()].map(e=>{const r=e.r/e.n,g=e.g/e.n,b=e.b/e.n;return {n:e.n,r:r*e.n,g:g*e.n,b:b*e.n,lab:rgbToOklab(r,g,b)}}).sort((p,q)=>q.n-p.n)
 const clusters=[]
 for(const it of items){
  const hit=clusters.find(c=>deltaE(c.lab,it.lab)<0.045)
  if(hit){hit.n+=it.n;hit.r+=it.r;hit.g+=it.g;hit.b+=it.b}else clusters.push({...it})
 }
 for(const c of clusters){c.hex=rgbHex(c.r/c.n,c.g/c.n,c.b/c.n);c.lab=rgbToOklab(c.r/c.n,c.g/c.n,c.b/c.n);c.share=c.n/total}
 clusters.sort((p,q)=>q.n-p.n)
 // A cluster lying between two larger ones is an anti-aliased edge, not a design colour.
 const big=clusters.filter(c=>c.share>=0.04)
 const between=c=>{
  for(let i=0;i<big.length;i++)for(let j=i+1;j<big.length;j++){
   const p=big[i].lab,q=big[j].lab
   if(big[i]===c||big[j]===c)continue
   const dx=q.L-p.L,dy=q.a-p.a,dz=q.b-p.b,len=dx*dx+dy*dy+dz*dz
   if(len<1e-6)continue
   const t=clamp(((c.lab.L-p.L)*dx+(c.lab.a-p.a)*dy+(c.lab.b-p.b)*dz)/len,0,1)
   if(Math.hypot(p.L+t*dx-c.lab.L,p.a+t*dy-c.lab.a,p.b+t*dz-c.lab.b)<0.03)return true
  }
  return false
 }
 const kept=clusters.filter(c=>(c.share>=0.012||(c.share>=0.004&&Math.hypot(c.lab.a,c.lab.b)>=0.12))&&(c.share>=0.1||!between(c)))
 // Background: an opaque image whose four corners agree on one colour that covers at least a fifth of it.
 let background=null
 if(opaque/seen>0.97&&kept.length){
  const px=(x,y)=>{const i=(y*width+x)*4;return rgbToOklab(data[i],data[i+1],data[i+2])}
  const corners=[px(0,0),px(width-1,0),px(0,height-1),px(width-1,height-1)]
  if(corners.every(c=>deltaE(c,corners[0])<0.05)){
   const hit=kept.find(c=>deltaE(c.lab,corners[0])<0.06)
   if(hit&&hit.share>=0.2)background=hit.hex
  }
 }
 return {colours:kept.map(c=>({hex:c.hex,share:Math.round(c.share*1000)/1000,background:c.hex===background})),background,transparent:opaque/seen<=0.97}
}

// ---------- PNG decoding (8 and 16 bit, all colour types, interlaced or not). inflate is zlib.inflateSync or similar. ----------
function decodePng(bytes,inflate,maxPixels=16e6){
 const sig=[137,80,78,71,13,10,26,10]
 if(bytes.length<33||sig.some((v,i)=>bytes[i]!==v))throw Error('Not a PNG file')
 const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let pos=8,hdr=null,plte=null,trns=null;const idat=[]
 while(pos+12<=bytes.length){
  const len=dv.getUint32(pos),type=String.fromCharCode(...bytes.subarray(pos+4,pos+8))
  if(len>bytes.length-pos-12)throw Error('PNG is truncated')
  const body=bytes.subarray(pos+8,pos+8+len)
  if(type==='IHDR')hdr={w:dv.getUint32(pos+8),h:dv.getUint32(pos+12),depth:body[8],type:body[9],interlace:body[12]}
  else if(type==='PLTE')plte=body
  else if(type==='tRNS')trns=body
  else if(type==='IDAT')idat.push(body)
  else if(type==='IEND')break
  pos+=12+len
 }
 if(!hdr||!idat.length)throw Error('PNG is missing image data')
 const {w,h,depth,type,interlace}=hdr
 if(interlace>1)throw Error('Unsupported PNG format')
 if(!w||!h||w*h>maxPixels)throw Error('PNG is too large (limit '+Math.round(maxPixels/1e6)+' megapixels)')
 const channels={0:1,2:3,3:1,4:2,6:4}[type]
 if(!channels||![1,2,4,8,16].includes(depth))throw Error('Unsupported PNG format')
 if(type===3&&!plte)throw Error('PNG palette is missing')
 const bpp=Math.max(1,channels*depth>>3),rowBytes=wd=>Math.ceil(wd*channels*depth/8)
 const passes=interlace?[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]]:[[0,0,1,1]]
 let need=0;for(const [x0,y0,dx,dy] of passes){const pw=Math.ceil((w-x0)/dx),ph=Math.ceil((h-y0)/dy);if(pw>0&&ph>0)need+=(rowBytes(pw)+1)*ph}
 let raw
 try{raw=inflate(Buffer.concat(idat.map(c=>Buffer.from(c))),{maxOutputLength:need+16})}catch{throw Error('PNG image data is corrupt or larger than its header says')}
 if(raw.length<need)throw Error('PNG data is truncated')
 const out=new Uint8Array(w*h*4);let off=0
 const sample=(row,x,c)=>{
  if(depth===8)return row[x*channels+c]
  if(depth===16)return row[(x*channels+c)*2]
  const bit=(x*channels+c)*depth,v=(row[bit>>3]>>(8-depth-(bit&7)))&((1<<depth)-1)
  return type===3?v:Math.round(v*255/((1<<depth)-1))
 }
 for(const [x0,y0,dx,dy] of passes){
  const pw=Math.ceil((w-x0)/dx),ph=Math.ceil((h-y0)/dy)
  if(pw<=0||ph<=0)continue
  const rb=rowBytes(pw);let prev=new Uint8Array(rb)
  for(let y=0;y<ph;y++){
   const f=raw[off++],row=new Uint8Array(raw.subarray(off,off+rb));off+=rb
   for(let i=0;i<rb;i++){
    const a=i>=bpp?row[i-bpp]:0,b=prev[i],c=i>=bpp?prev[i-bpp]:0
    let add=0
    if(f===1)add=a;else if(f===2)add=b;else if(f===3)add=(a+b)>>1
    else if(f===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);add=pa<=pb&&pa<=pc?a:pb<=pc?b:c}
    else if(f!==0)throw Error('PNG has a corrupt row filter')
    row[i]=(row[i]+add)&255
   }
   for(let x=0;x<pw;x++){
    let r,g,b,al=255
    if(type===0){r=g=b=sample(row,x,0);if(trns&&trns.length>=2&&(depth===16?r===trns[0]:r===trns[1]))al=0}
    else if(type===2){r=sample(row,x,0);g=sample(row,x,1);b=sample(row,x,2);if(trns&&trns.length>=6&&r===(depth===16?trns[0]:trns[1])&&g===(depth===16?trns[2]:trns[3])&&b===(depth===16?trns[4]:trns[5]))al=0}
    else if(type===3){const i=sample(row,x,0);if(i*3+2>=plte.length)al=0;r=plte[i*3]||0;g=plte[i*3+1]||0;b=plte[i*3+2]||0;if(trns&&i<trns.length)al=trns[i]}
    else if(type===4){r=g=b=sample(row,x,0);al=sample(row,x,1)}
    else{r=sample(row,x,0);g=sample(row,x,1);b=sample(row,x,2);al=sample(row,x,3)}
    const o=((y0+y*dy)*w+x0+x*dx)*4;out[o]=r;out[o+1]=g;out[o+2]=b;out[o+3]=al
   }
   prev=row
  }
 }
 return {width:w,height:h,data:out}
}

// ---------- palette and font hints from SVG text ----------
const GENERIC_FONTS=/^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|inherit|initial|unset|emoji|math|fangsong)$/i
const num=v=>{const n=parseFloat(v);return Number.isFinite(n)?n:NaN}
// Control-point bounding box of a path's d attribute (absolute and relative commands). Approximate by design.
function pathBox(d){
 const toks=String(d).match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g)||[]
 let i=0,cmd='',x=0,y=0,sx=0,sy=0,x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
 const take=n=>{const v=[];for(let k=0;k<n;k++){const t=toks[i++];if(t===undefined||/[a-zA-Z]/.test(t))return null;v.push(parseFloat(t))}return v}
 const pt=(px,py)=>{x0=Math.min(x0,px);y0=Math.min(y0,py);x1=Math.max(x1,px);y1=Math.max(y1,py)}
 let guard=0
 while(i<toks.length&&guard++<200000){
  if(/[a-zA-Z]/.test(toks[i]))cmd=toks[i++]
  const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase()
  if(C==='Z'){x=sx;y=sy;continue}
  const n={M:2,L:2,T:2,H:1,V:1,C:6,S:4,Q:4,A:7}[C]
  if(!n){i++;continue}
  const v=take(n);if(!v){break}
  const ox=rel?x:0,oy=rel?y:0
  if(C==='H'){x=v[0]+ox;pt(x,y)}
  else if(C==='V'){y=v[0]+oy;pt(x,y)}
  else if(C==='A'){x=v[5]+ox;y=v[6]+oy;pt(x,y)}
  else{for(let k=0;k<n;k+=2)pt(v[k]+ox,v[k+1]+oy);x=v[n-2]+ox;y=v[n-1]+oy}
  if(C==='M'){sx=x;sy=y;cmd=rel?'l':'L'}
 }
 return isFinite(x0)?{w:x1-x0,h:y1-y0}:null
}
function parseStyleDecls(text){
 const o={};for(const part of String(text||'').slice(0,20000).split(';')){const k=part.indexOf(':');if(k>0)o[part.slice(0,k).trim().toLowerCase()]=part.slice(k+1).trim()}
 return o
}
const SKIP_CONTENT=new Set(['clippath','mask','filter','metadata','title','desc','script','style','symbol','pattern','marker','foreignobject','defs'])
const MAX_TAGS=20000
// One pass over the source, no backtracking: tags are found with indexOf, attributes with a small scanner. Cost is linear in file size.
function tokeniseSvg(src){
 const tokens=[],low=src.toLowerCase();let i=0
 while(i<src.length){
  const lt=src.indexOf('<',i);if(lt<0)break
  if(src[lt+1]==='?'||src[lt+1]==='!'){const gt=src.indexOf('>',lt);i=gt<0?src.length:gt+1;continue}
  // find the closing > outside quotes
  let j=lt+1,q='';for(;j<src.length;j++){const c=src[j];if(q){if(c===q)q=''}else if(c==='"'||c==="'")q=c;else if(c==='>')break}
  if(j>=src.length)break
  const raw=src.slice(lt+1,j),m=/^(\/?)([a-zA-Z][\w:.-]*)/.exec(raw)
  if(!m){i=j+1;continue}
  const tag=m[2].toLowerCase().replace(/^[a-z0-9]+:/,''),close=m[1]==='/',self=raw.endsWith('/')
  const body=raw.slice(m[0].length)
  if(tokens.length>=MAX_TAGS)throw Error('SVG has too many elements (limit '+MAX_TAGS+')')
  tokens.push({close,tag,body,self,style:null})
  i=j+1
  if(!close&&!self&&tag==='style'){const end=low.indexOf('</style',i);const text=src.slice(i,end<0?src.length:end);tokens[tokens.length-1].style=text.slice(0,200000).replace(/<!\[CDATA\[|\]\]>/g,'');i=end<0?src.length:end}
 }
 return tokens
}
// Attribute lookup over one tag body (a scanner, not a regex per name, so no backtracking on hostile input).
function attrsOf(body){
 const out={};let i=0
 while(i<body.length){
  while(i<body.length&&/[\s/]/.test(body[i]))i++
  let k=i;while(k<body.length&&!/[\s=/>]/.test(body[k]))k++
  const name=body.slice(i,k).toLowerCase();i=k
  while(i<body.length&&/\s/.test(body[i]))i++
  if(body[i]!=='='){if(name&&!(name in out))out[name]='';continue}
  i++;while(i<body.length&&/\s/.test(body[i]))i++
  let val
  if(body[i]==='"'||body[i]==="'"){const e=body.indexOf(body[i],i+1);val=body.slice(i+1,e<0?body.length:e);i=e<0?body.length:e+1}
  else{let e=i;while(e<body.length&&!/\s/.test(body[e]))e++;val=body.slice(i,e);i=e}
  if(name&&!(name in out))out[name]=val
 }
 return out
}
// Rules like ".a,.b{fill:#f00}" and "path{fill:#f00}". Only class, tag and * selectors; anything fancier is ignored.
function parseStyleSheet(text,classes,tags){
 let i=0,rules=0
 while(i<text.length&&rules++<5000){
  const open=text.indexOf('{',i);if(open<0)break
  const close=text.indexOf('}',open);if(close<0)break
  const decl=parseStyleDecls(text.slice(open+1,close))
  for(const sel of text.slice(i,open).split(',')){
   const t=sel.trim()
   if(/^\.[\w-]+$/.test(t))classes[t.slice(1)]={...classes[t.slice(1)],...decl}
   else if(/^[a-zA-Z][\w-]*$/.test(t)||t==='*')tags[t.toLowerCase()]={...tags[t.toLowerCase()],...decl}
  }
  i=close+1
 }
}
// Read colours (weighted by drawn area, roughly) and font names from an SVG source string. Nothing is fetched or executed.
function paletteFromSvg(text,maxBytes=1e6){
 text=String(text)
 if(text.length>maxBytes)throw Error('SVG is too large (limit '+Math.round(maxBytes/1e5)/10+' MB)')
 if(!/<svg[\s>]/i.test(text))throw Error('Not an SVG file')
 const src=text.replace(/<!--[\s\S]*?-->/g,'')
 const tokens=tokeniseSvg(src),classes={},tags={},gradients={},hrefs={}
 let gid=null
 for(const t of tokens){
  if(t.style!==null)parseStyleSheet(t.style,classes,tags)
  if(t.close){if(t.tag==='lineargradient'||t.tag==='radialgradient')gid=null;continue}
  const at=attrsOf(t.body)
  if(t.tag==='lineargradient'||t.tag==='radialgradient'){
   gid=at.id||null
   if(gid){gradients[gid]=gradients[gid]||[];const h=at.href||at['xlink:href'];if(h&&h[0]==='#')hrefs[gid]=h.slice(1)}
   if(t.self)gid=null
  }else if(t.tag==='stop'&&gid){const st=parseStyleDecls(at.style),c=parseColour(st['stop-color']??at['stop-color']??'#000');if(c&&gradients[gid].length<64)gradients[gid].push(c)}
 }
 const stopsOf=(id,depth=0)=>{const own=gradients[id]||[];return own.length||depth>6||!hrefs[id]?own:stopsOf(hrefs[id],depth+1)}
 const root=tokens.find(t=>t.tag==='svg'&&!t.close),rootAt=root?attrsOf(root.body):{}
 const vb=(rootAt.viewbox||'').trim().split(/[\s,]+/).map(parseFloat)
 let vw=vb.length===4&&vb[2]>0?vb[2]:num(rootAt.width),vh=vb.length===4&&vb[3]>0?vb[3]:num(rootAt.height)
 if(!(vw>0&&vh>0)){vw=100;vh=100}
 const viewArea=vw*vh,weights=new Map(),fonts=[];let background=null,defaulted=true
 const add=(c,w,isBg)=>{
  if(!c||c.a<0.1)return
  const hex=rgbHex(c.r,c.g,c.b);weights.set(hex,(weights.get(hex)||0)+w*c.a)
  if(isBg)background=hex
 }
 const stack=[{fill:'#000000',stroke:'none',color:'#000000'}];let skip=0
 const paint=(value,w,isBg,color)=>{
  if(value===undefined)return
  const v=String(value).trim()
  const u=/^url\(\s*['"]?#([^'")]+)['"]?\s*\)/i.exec(v)
  if(u){const stops=stopsOf(u[1]);stops.forEach(c=>add(c,w/Math.max(1,stops.length),false));if(stops.length)defaulted=false;return}
  const c=parseColour(v.toLowerCase()==='currentcolor'?color:v);if(c){add(c,w,isBg);defaulted=false}
 }
 for(const t of tokens){
  const {close,tag,self}=t
  if(close){
   if(skip>0&&SKIP_CONTENT.has(tag))skip--
   else if(!skip&&(tag==='g'||tag==='svg'||tag==='a')&&stack.length>1)stack.pop()
   continue
  }
  if(skip){if(SKIP_CONTENT.has(tag)&&!self)skip++;continue}
  if(SKIP_CONTENT.has(tag)){if(!self)skip=1;continue}
  const at=attrsOf(t.body)
  const cls=(at.class||'').split(/\s+/).slice(0,20).reduce((o,c)=>({...o,...classes[c]}),{})
  const style={...tags['*'],...tags[tag],...cls,...parseStyleDecls(at.style)}
  const parent=stack[stack.length-1]
  const color=style.color??at.color??parent.color
  const fill=style.fill??at.fill??parent.fill,stroke=style.stroke??at.stroke??parent.stroke
  const ff=style['font-family']??at['font-family'];if(ff)fonts.push(ff)
  const opacity=parseFloat(style.opacity??at.opacity??'1'),fo=Number.isFinite(opacity)?clamp(opacity,0,1):1
  if(tag==='g'||tag==='svg'||tag==='a'){if(!self)stack.push({fill,stroke,color});continue}
  const strokeW=num(style['stroke-width']??at['stroke-width'])||1
  let area=0
  if(tag==='rect')area=Math.abs(num(at.width)*num(at.height))
  else if(tag==='circle'){const r=num(at.r);area=Math.PI*r*r}
  else if(tag==='ellipse')area=Math.PI*num(at.rx)*num(at.ry)
  else if(tag==='path'){const b=pathBox(at.d||'');if(b)area=b.w*b.h*0.6;if(!(area>0)&&b)area=Math.max(b.w,b.h)*strokeW}
  else if(tag==='polygon'||tag==='polyline'){
   const p=(at.points||'').trim().split(/[\s,]+/).slice(0,200000).map(parseFloat).filter(Number.isFinite)
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
   for(let i=0;i+1<p.length;i+=2){if(p[i]<x0)x0=p[i];if(p[i]>x1)x1=p[i];if(p[i+1]<y0)y0=p[i+1];if(p[i+1]>y1)y1=p[i+1]}
   if(x1>=x0)area=(x1-x0)*(y1-y0)*0.6
  }
  else if(tag==='line')area=Math.hypot(num(at.x2)-num(at.x1),num(at.y2)-num(at.y1))*strokeW
  else if(tag==='text'||tag==='tspan')area=viewArea*0.02
  else continue
  if(!(area>0))area=viewArea*0.003
  const w=clamp(area/viewArea,0.0005,1)*fo
  const wideBg=tag==='rect'&&area/viewArea>=0.9&&(!at.x||num(at.x)<=0.01*vw)
  paint(fill==='none'?undefined:fill,w,wideBg,color)
  if(stroke&&stroke!=='none')paint(stroke,Math.min(w,strokeW*Math.sqrt(area)/viewArea+0.0005),false,color)
 }
 const total=[...weights.values()].reduce((s,v)=>s+v,0)
 if(!total)throw Error('No colours found in this SVG')
 const colours=[...weights].sort((p,q)=>q[1]-p[1]).map(([hex,w])=>({hex,share:Math.round(w/total*1000)/1000,background:hex===background}))
 const merged=[]
 for(const c of colours){const r=hexToRgb(c.hex),lab=rgbToOklab(r.r,r.g,r.b);const hit=merged.find(m=>deltaE(m.lab,lab)<0.03);if(hit){hit.share=Math.round((hit.share+c.share)*1000)/1000;hit.background=hit.background||c.background}else merged.push({...c,lab})}
 const fontNames=[]
 for(const f of fonts.slice(0,200))for(const part of f.split(',')){const n=part.trim().replace(/^['"]|['"]$/g,'').trim();if(n&&!GENERIC_FONTS.test(n)&&/^[A-Za-z0-9 -]{1,40}$/.test(n)&&!fontNames.includes(n))fontNames.push(n)}
 return {colours:merged.filter(c=>c.share>=0.004).map(({lab,...c})=>c),background,fonts:fontNames.slice(0,3),transparent:!background,defaulted}
}

// ---------- building a kit ----------
// Move lightness (hue and chroma held, chroma gamut-mapped) until the colour reaches `ratio` against `against`. Returns hex.
function fitContrast(L,C,h,against,ratio){
 const bgDark=luminance(against)<0.4,dir=bgDark?1:-1
 let hex=oklchToHex(L,C,h)
 for(let i=0;i<120&&contrast(hex,against)<ratio;i++){L=clamp(L+dir*0.01,0,1);hex=oklchToHex(L,C,h)}
 if(contrast(hex,against)<ratio)hex=oklchToHex(bgDark?1:0,0,0)
 return hex
}
const bestOn=(bg,...opts)=>opts.reduce((best,c)=>contrast(bg,c)>contrast(bg,best)?c:best)
// Choose an accent from the palette: prefer saturated colours; a small vivid mark beats a large pale one.
function pickAccent(colours){
 const lab=c=>({...c,o:hexToOklch(c.hex)})
 const candidates=colours.filter(c=>!c.background).map(lab)
 const vivid=candidates.filter(c=>c.o.C>=0.05&&c.o.L>0.12&&c.o.L<0.97)
 if(vivid.length)return vivid.sort((p,q)=>Math.sqrt(q.share)*q.o.C-Math.sqrt(p.share)*p.o.C)[0]
 // Only neutral marks left: a coloured tile or full-bleed logo carries the brand colour in its background.
 const bg=colours.filter(c=>c.background).map(lab).find(c=>c.o.C>=0.05&&c.o.L>0.12&&c.o.L<0.97)
 if(bg)return bg
 const any=candidates.sort((p,q)=>q.share-p.share)[0]||colours.map(lab).sort((p,q)=>q.share-p.share)[0]
 return any||null
}
function sanitiseFont(list){
 const fam=(list||[]).map(f=>String(f).trim()).filter(f=>/^[A-Za-z0-9 -]{1,40}$/.test(f)&&!GENERIC_FONTS.test(f)).slice(0,3)
 return fam.length?fam.join(', '):null
}
// palette: {colours:[{hex,share,background}], background, fonts:[]}. options: {mode:'auto'|'light'|'dark', name}.
// Returns {kit, report}. The kit uses only supported brandKeys and always passes brandKitCss. The report explains the choices.
function buildBrandKit(palette,options={}){
 const notes=[]
 const forced=options.accent&&hexToRgb(options.accent)?String(options.accent).toLowerCase():null
 const picked=forced?{hex:forced}:pickAccent(palette.colours)
 if(!picked)throw Error('Could not find a usable colour in this logo')
 const original=picked.hex,o=hexToOklch(original),neutral=o.C<0.05
 if(neutral)notes.push('This logo is black, white or grey, so the accent is neutral. Pass your own accent to add colour.')
 const hue=neutral?260:o.h
 const wantDark=options.mode==='dark'||(options.mode!=='light'&&palette.background&&hexToOklch(palette.background).L<0.35)
 const trial=dark=>{
  const paper=dark?oklchToHex(0.17,neutral?0.004:0.014,hue):oklchToHex(0.985,neutral?0.002:0.007,hue)
  const card=dark?oklchToHex(0.22,neutral?0.004:0.016,hue):'#ffffff'
  const fitted=fitContrast(o.L,o.C,o.h,paper,3)
  const keep=contrast(original,paper)>=3&&contrast(original,card)>=3
  const accent=keep?original:fitContrast(o.L,o.C,o.h,contrast(fitted,card)>=3?paper:card,3)
  const need=contrast(accent,paper)>=3&&contrast(accent,card)>=3?accent:fitContrast(hexToOklch(accent).L,hexToOklch(accent).C,hexToOklch(accent).h,card,3)
  const lab=c=>{const r=hexToRgb(c);return rgbToOklab(r.r,r.g,r.b)}
  return {dark,paper,card,accent:need,drift:keep?0:deltaE(lab(original),lab(need))}
 }
 let choice
 if(options.mode==='dark'||options.mode==='light')choice=trial(options.mode==='dark')
 else if(wantDark)choice=trial(true)
 else{const light=trial(false);choice=light.drift<=0.09?light:(d=>d.drift<light.drift-0.05?d:light)(trial(true))}
 const {dark,paper,card,accent}=choice
 if(choice.drift>0)notes.push('The logo colour '+original+' is too close to the page colour for readable UI, so the accent was moved to '+accent+' (same hue).')
 const ink=fitContrast(dark?0.96:0.2,0.02,hue,paper,12)
 const muted=fitContrast(dark?0.72:0.5,0.025,hue,card,4.5)
 const mutedOnPaper=contrast(muted,paper)>=4.5?muted:fitContrast(hexToOklch(muted).L,0.025,hue,paper,4.5)
 const line=oklchToHex(dark?0.34:0.88,neutral?0.003:0.012,hue)
 const cardInk=fitContrast(dark?0.96:0.2,0.02,hue,card,12)
 const success=fitContrast(dark?0.75:0.5,0.14,150,card,4.5),danger=fitContrast(dark?0.72:0.5,0.17,25,card,4.5)
 const successFinal=contrast(success,paper)>=4.5?success:fitContrast(hexToOklch(success).L,0.14,150,paper,4.5)
 const dangerFinal=contrast(danger,paper)>=4.5?danger:fitContrast(hexToOklch(danger).L,0.17,25,paper,4.5)
 const kit={}
 const name=String(options.name||'').replace(/[^A-Za-z0-9 ._-]/g,'').trim().slice(0,40)
 if(name)kit.name=name
 Object.assign(kit,{accent,ink,muted:mutedOnPaper,line,paper,success:successFinal,danger:dangerFinal,cardBg:card,cardInk})
 const font=sanitiseFont(palette.fonts)
 if(font)kit.headingFont=font
 else notes.push('No typeface found. Logos usually have text converted to outlines. Set headingFont yourself if you want one.')
 if(font)notes.push('headingFont comes from the logo file. Load that font on your site, or the browser falls back.')
 const onAccent=bestOn(accent,'#ffffff','#000000')
 const report={
  mode:dark?'dark':'light',
  source:original,
  palette:palette.colours.map(c=>c.hex),
  contrast:{
   inkOnPaper:round2(contrast(ink,paper)),mutedOnPaper:round2(contrast(mutedOnPaper,paper)),mutedOnCard:round2(contrast(mutedOnPaper,card)),
   accentOnPaper:round2(contrast(accent,paper)),accentOnCard:round2(contrast(accent,card)),
   cardInkOnCard:round2(contrast(cardInk,card)),successOnPaper:round2(contrast(successFinal,paper)),dangerOnPaper:round2(contrast(dangerFinal,paper)),
   textOnAccent:onAccent,textOnAccentRatio:round2(contrast(accent,onAccent))
  },
  accentSafeForText:contrast(accent,paper)>=4.5&&contrast(accent,card)>=4.5,
  notes
 }
 if(!report.accentSafeForText)notes.push('Use the accent for buttons, icons and large text. For small body text on the page use ink.')
 return {kit,report}
}
const round2=x=>Math.round(x*100)/100

if(typeof module!=='undefined'&&module.exports)module.exports={BRAND_SAFE,brandKitCss,parseColour,contrast,luminance,hexToOklch,oklchToHex,paletteFromPixels,paletteFromSvg,decodePng,buildBrandKit,pickAccent}
