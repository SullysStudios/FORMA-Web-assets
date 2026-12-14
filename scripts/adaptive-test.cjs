// Adaptive resolution is deterministic: frame times come from a synthetic clock, not the machine.
// Slow frames step the canvas down, fast frames step it back up, a display that cannot go faster locks the step.
const assert=require('node:assert/strict')
require('./browser.cjs').run(async({browser,api,url})=>{
 // A fixed-size host: the export page lets the canvas size its own container, which would feed resolution back into layout.
 const host=id=>{const code=api.output(api.setup(id),'module',false).replace('export const preset','const preset').replace('export function mount','function mount')
  return '<div style="width:900px;height:600px;position:relative"><canvas id=c></canvas></div><script>'+code+'\nwindow.e=mount(document.getElementById("c"),{controls:false,poster:false})</script>'}
 for(const id of [6,0]){ // 6 draws on the 2D engine, 0 on the 3D engine
  const page=await browser.newPage({viewport:{width:900,height:600}})
  await page.addInitScript(()=>{ // manual frame clock: nothing runs until the test steps it
   window.__q=[];window.__t=0
   window.requestAnimationFrame=f=>{window.__q.push(f);return window.__q.length}
   window.cancelAnimationFrame=()=>{}
   // __step: fixed cadence. __load: cost in proportion to pixels drawn, rounded up to whole 60 Hz refreshes like a real display.
   window.__step=(gap,n)=>{for(let i=0;i<n;i++){window.__t+=gap;const q=window.__q.splice(0);for(const f of q)f(window.__t)}}
   window.__load=(msFull,n)=>{const c=document.querySelector('canvas'),full=c.clientWidth*c.clientHeight;for(let i=0;i<n;i++){window.__t+=Math.max(1,Math.ceil(msFull*(c.width*c.height)/full/16.7))*16.7;const q=window.__q.splice(0);for(const f of q)f(window.__t)}}
  })
  await page.route('**/host.html',r=>r.fulfill({contentType:'text/html',body:host(id)}));await page.goto(url+'/host.html')
  const width=()=>page.locator('canvas').evaluate(c=>c.width)
  const full=await width()
  await page.evaluate(()=>__load(14,40));assert.equal(await width(),full,'id '+id+': fast frames leave the full resolution alone')
  await page.evaluate(()=>__load(120,500));const low=await width();assert(low<full&&low>=full*.5-2,'id '+id+': slow frames step down but never below half ('+full+' to '+low+')')
  await page.evaluate(()=>__load(12,900));assert(await width()>low,'id '+id+': fast frames step back up')
  await page.close()
 }
 // A display capped at 30 fps gains nothing from fewer pixels: the step is undone and adapting stops.
 const page=await browser.newPage({viewport:{width:900,height:600}})
 await page.addInitScript(()=>{window.__q=[];window.__t=0;window.requestAnimationFrame=f=>{window.__q.push(f);return 1};window.cancelAnimationFrame=()=>{};window.__step=(g,n)=>{for(let i=0;i<n;i++){window.__t+=g;for(const f of window.__q.splice(0))f(window.__t)}}})
 await page.route('**/host.html',r=>r.fulfill({contentType:'text/html',body:host(6)}));await page.goto(url+'/host.html')
 const full=await page.locator('canvas').evaluate(c=>c.width)
 await page.evaluate(()=>__step(33.3,400))
 assert.equal(await page.locator('canvas').evaluate(c=>c.width),full,'a 30 fps display ends at full resolution')
 console.log('Adaptive resolution: steps down, never below half, steps back up, locks on a capped display (2D and 3D engines)')
})
