// Library export dialog: social card PNG, favicon downloads and the 600x200 email banner GIF (with its HTML).
const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs').run(async({browser,url})=>{
 const page=await browser.newPage({acceptDownloads:true,viewport:{width:1280,height:900}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url+'/library.html');await page.waitForFunction(()=>document.getElementById('export'));await page.waitForTimeout(1000)
 await page.click('#export')
 const grab=async name=>{const [d]=await Promise.all([page.waitForEvent('download',{timeout:15000}),page.getByRole('button',{name}).click()]);return {name:d.suggestedFilename(),buf:fs.readFileSync(await d.path())}}
 const card=await grab('Download social card (1200×630)');assert.match(card.name,/-social\.png$/);assert.equal(card.buf.readUInt32BE(16),1200);assert.equal(card.buf.readUInt32BE(20),630)
 const fav=await grab('Download animated favicon');assert.equal(fav.name,'favicon.svg');assert.match(fav.buf.toString(),/prefers-reduced-motion:reduce/)
 const touch=await grab('Download favicon PNG (180)');assert.equal(touch.buf.readUInt32BE(16),180)
 await page.click('#videoOpen');await page.selectOption('#ratioV','600,200');await page.selectOption('#timeV','3')
 assert.equal(await page.$eval('#outputV',e=>e.value),'gif','the banner is always a GIF')
 await page.click('#startV');await page.waitForSelector('#saveV:not([hidden])',{timeout:90000})
 const [d]=await Promise.all([page.waitForEvent('download'),page.click('#saveV')]);const gif=fs.readFileSync(await d.path())
 assert.equal(gif.toString('latin1',0,6),'GIF89a');assert.equal(gif.readUInt16LE(6),600);assert.equal(gif.readUInt16LE(8),200);assert(gif.length<1e6,'banner stays under 1 MB: '+gif.length)
 const html=await page.inputValue('#emailV');assert.match(html,/width="600" height="200" alt="[^"<]+"/);assert(!/<script/i.test(html))
 assert.match(await page.textContent('#statusV'),/Outlook desktop shows only the first frame/)
 assert.deepEqual(errors,[])
 console.log('Library export buttons: social card, favicon downloads and the 600x200 email banner GIF passed.')
})
