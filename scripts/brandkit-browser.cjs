// Library "Import from logo": SVG and PNG import, keyboard use, reduced motion, phone and desktop, hostile files, axe, download and Pro note.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const B=require('../dist/brandkit.js'),keys=JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/tiers.json'),'utf8')).brandKeys
const crc=(()=>{const t=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c});return b=>{let c=-1;for(const x of b)c=t[(c^x)&255]^(c>>>8);return (c^-1)>>>0}})()
const chunk=(type,data)=>{const d=Buffer.from(data),h=Buffer.alloc(8);h.writeUInt32BE(d.length);h.write(type,4);const t=Buffer.concat([h.subarray(4),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(t));return Buffer.concat([h,d,c])}
function png(w,h,px){const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6;const rows=[];for(let y=0;y<h;y++){const r=[0];for(let x=0;x<w;x++)r.push(...px(x,y));rows.push(Buffer.from(r))}return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',zlib.deflateSync(Buffer.concat(rows))),chunk('IEND',[])])}
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="30" fill="#0a7a5a"/><text font-family="Poppins" fill="#0a7a5a">A</text></svg>'
const rules=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
require('./browser.cjs').run(async({browser,url})=>{
 let n=0
 for(const [width,height] of [[1440,900],[390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',acceptDownloads:true}),page=await ctx.newPage()
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+'/library.html');await page.evaluate(()=>document.fonts.ready)
  await page.locator('#styleTab').click()
  assert(await page.locator('#logoPick').isVisible());assert(await page.locator('#logoResult').isHidden())
  // Keyboard: Enter on the button opens the file chooser
  // Keyboard: Enter and Space on the button must trigger the hidden file input (proved with a click listener, so no browser file dialog is needed)
  await page.waitForTimeout(1000)
  await page.evaluate(()=>{window.__picks=0;document.getElementById('logoFile').addEventListener('click',e=>{window.__picks++;e.preventDefault()})})
  for(const key of ['Enter','Space']){
   await page.locator('#logoPick').focus()
   assert.equal(await page.evaluate(()=>document.activeElement.id),'logoPick','focus did not reach the button')
   await page.keyboard.press(key)
  }
  assert.equal(await page.evaluate(()=>window.__picks),2,'Enter and Space open the file picker');n+=2
  const upload=file=>page.setInputFiles('#logoFile',file)
  await upload({name:'acme.svg',mimeType:'image/svg+xml',buffer:Buffer.from(svg)})
  await page.locator('#logoResult').waitFor()
  assert.equal(await page.locator('#logoSwatches li').count(),6);assert.equal((await page.inputValue('#brandHex')).toLowerCase(),'#0a7a5a');assert.equal(await page.inputValue('#brandFace'),'Poppins')
  assert(await page.evaluate(()=>document.activeElement.id)==='logoHeading','focus moves to the result');n+=4
  assert.match(await page.textContent('#logoContrast'),/Contrast on the light page: text \d+(\.\d+)?:1/);n++
  const swatches=await page.locator('#logoSwatches i').evaluateAll(els=>els.map(e=>e.getAttribute('aria-hidden')));assert(swatches.every(v=>v==='true'))
  if(width===390)assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal scroll at phone width');n++
  // axe on the page with the result showing
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const res=await page.evaluate(async tags=>{const {violations}=await axe.run(document,{runOnly:{type:'tag',values:tags}});return violations.map(v=>v.id+': '+v.nodes.map(x=>x.target.join(' ')).join(' | '))},rules)
  assert.deepEqual(res,[],'axe at '+width);n++
  // Download: keyboard activation, valid kit
  await page.locator('#logoDownload').focus()
  const [dl]=await Promise.all([page.waitForEvent('download'),page.keyboard.press('Enter')])
  const kit=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));assert.equal(dl.suggestedFilename(),'brand.json');assert.equal(kit.accent,'#0a7a5a');B.brandKitCss(kit,keys);n+=3
  // PNG
  await upload({name:'red.png',mimeType:'image/png',buffer:png(48,48,(x,y)=>Math.hypot(x-24,y-24)<14?[220,30,50,255]:[255,255,255,255])})
  await page.waitForFunction(()=>document.getElementById('brandHex').value.toLowerCase()==='#dc1e32');n++
  // Hostile and wrong files leave a message and hide stale results
  for(const f of [{name:'x.txt',mimeType:'text/plain',buffer:Buffer.from('hello')},{name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<html></html>')},{name:'big.png',mimeType:'image/png',buffer:Buffer.alloc(9e6)},{name:'broken.png',mimeType:'image/png',buffer:Buffer.from('not a png')}]){
   await upload(f)
   await page.waitForFunction(()=>document.getElementById('logoResult').hidden)
   assert((await page.textContent('#brandNote')).length>5);n++
  }
  // Pro note once licensing is live; the download itself is never blocked in the Library
  await page.evaluate(()=>{delete window.formaProUnlocked;window.licenceEnforced=()=>true}) // no Pro hook yet: nothing is blocked (dist/pro.js defines the real one, covered by scripts/pro-test.cjs)
  await upload({name:'acme.svg',mimeType:'image/svg+xml',buffer:Buffer.from(svg)});await page.locator('#logoResult').waitFor()
  assert.match(await page.textContent('#logoNotes'),/Pro/)
  const [dl2]=await Promise.all([page.waitForEvent('download'),page.locator('#logoDownload').click()]);assert.equal(dl2.suggestedFilename(),'brand.json');n+=2
  // With the Pro hook defined and no licence, the download is held back with a clear message; with a licence it works
  await page.evaluate(()=>{window.formaProUnlocked=()=>false});await page.locator('#logoDownload').focus();await page.keyboard.press('Enter')
  assert.match(await page.textContent('#logoNotes'),/part of Pro. Add your licence/);n++
  await page.evaluate(()=>{window.formaProUnlocked=()=>true})
  const [dl3]=await Promise.all([page.waitForEvent('download'),page.locator('#logoDownload').click()]);assert.equal(dl3.suggestedFilename(),'brand.json');n++
  await page.evaluate(()=>{delete window.formaProUnlocked})
  // Two quick imports: the last one wins, and a failed import leaves no stale result and returns focus
  await upload({name:'a.svg',mimeType:'image/svg+xml',buffer:Buffer.from(svg)})
  await upload({name:'b.svg',mimeType:'image/svg+xml',buffer:Buffer.from(svg.replace(/#0a7a5a/g,'#8a2be2'))})
  await page.waitForFunction(()=>document.getElementById('brandHex').value.toLowerCase()==='#8a2be2');await page.waitForTimeout(300)
  assert.equal((await page.inputValue('#brandHex')).toLowerCase(),'#8a2be2');n++
  await upload({name:'x.txt',mimeType:'text/plain',buffer:Buffer.from('x')})
  await page.waitForFunction(()=>document.getElementById('logoResult').hidden);assert.equal(await page.evaluate(()=>document.activeElement.id),'logoPick');assert.equal(await page.textContent('#logoNotes'),'');n+=2
  assert.deepEqual(errors,[]);await ctx.close()
 }
 console.log('Library logo import: '+n+' checks passed at 1440 and 390 px, reduced motion, keyboard, axe')
}).catch(e=>{console.error(e);process.exit(1)})
