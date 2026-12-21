// Motion tokens on the generated template pages: the same panel as the Library, byte-identical to the CLI output,
// reachable by keyboard, readable at 390 px, no console errors, axe clean.
const assert=require('node:assert/strict'),{readFile}=require('node:fs/promises'),fs=require('node:fs'),os=require('node:os'),{spawnSync}=require('node:child_process'),path=require('node:path')
const brand=JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/brand.json'),'utf8')),bin=path.join(__dirname,'../bin/'+brand.cliCommand+'.mjs')
const rules=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
const cli=(format,personality)=>{
 const out=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'token-pages-')),'tokens.out')
 const r=spawnSync(process.execPath,[bin,'tokens','--format',format,'--out',out,...(personality?['--personality',personality]:[])],{encoding:'utf8'});assert.equal(r.status,0,r.stderr)
 return fs.readFileSync(out,'utf8')
}
require('./browser.cjs').run(async({browser,url})=>{
 for(const [width,motion] of [[1440,'no-preference'],[390,'reduce']]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:motion,hasTouch:width<500,isMobile:width<500,permissions:['clipboard-read','clipboard-write'],acceptDownloads:true})
  for(const slug of ['liquid-knot','bauhaus-beat','neon-avenue']){
   const page=await context.newPage(),problems=[];page.on('pageerror',e=>problems.push(e.message));page.on('console',m=>m.type()==='error'&&problems.push(m.text()))
   const where=slug+' @'+width
   const res=await page.goto(url+'/t/'+slug+'.html');assert(res.ok(),where+' loads')
   const panel=page.locator('[data-token-panel]')
   assert.equal(await panel.count(),1,where+' has one token panel')
   assert(await panel.locator('textarea').isVisible(),where+' is open under its heading')
   await panel.locator('[data-token-personality]').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.dataset.tokenFormat!==undefined),true,where+' Tab moves through the controls in order')
   // Everything on the page opens at the personality the visitor picks, and matches the CLI exactly.
   const all=await panel.locator('textarea').inputValue()
   assert.equal(all,cli('css'),where+' all personalities match the CLI')
   await panel.locator('[data-token-personality]').selectOption('bold')
   const css=await panel.locator('textarea').inputValue()
   assert.equal(css,cli('css','bold'),where+' CSS for bold matches the CLI')
   assert.match(css,/--forma-bold-duration-medium: 240ms/)
   await panel.locator('[data-token-format]').selectOption('dtcg')
   const json=await panel.locator('textarea').inputValue()
   assert.equal(json,cli('dtcg','bold'),where+' JSON for bold matches the CLI')
   const [file]=await Promise.all([page.waitForEvent('download'),panel.locator('[data-token-download]').click()])
   assert.equal(file.suggestedFilename(),await page.evaluate(()=>tokenArtifact('dtcg','bold').filename));assert.equal(await readFile(await file.path(),'utf8'),json)
   await panel.locator('[data-token-copy]').click();await panel.getByText('Copied motion tokens.').waitFor()
   assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),json)
   await panel.locator('[data-token-format]').selectOption('css')
   const help=await panel.locator('.token-help').innerText()
   assert.match(help,/drops to 1 ms when the visitor prefers reduced motion/);assert.match(help,new RegExp('npx '+brand.cliCommand+' tokens --format css --personality bold'))
   // Layout: nothing wider than the screen; controls and the source box are usable at 390 px.
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,where+' no horizontal overflow')
   for(const sel of ['[data-token-copy]','[data-token-download]','[data-token-personality]']){const box=await panel.locator(sel).first().boundingBox();assert(box.height>=43,where+' '+sel+' is at least 44 px tall, got '+box.height)}
   await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
   const violations=await page.evaluate(async t=>(await axe.run(document,{runOnly:{type:'tag',values:t}})).violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).slice(0,3).join(' | ')),rules)
   assert.deepEqual(violations,[],where+' axe')
   assert.deepEqual(problems,[],where+' no page errors')
   await page.close()
  }
  await context.close()
 }
 console.log('Motion tokens on template pages: keyboard, CLI parity for CSS and JSON, download, copy, 390 px layout and axe passed on three templates.')
}).catch(e=>{console.error(e);process.exitCode=1})
