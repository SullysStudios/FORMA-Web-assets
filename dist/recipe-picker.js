// Recipe picker shared by the Library, Composer and page builder.
// A recipe is a named bundle of motion personality plus brand colour and typeface (recipes.js). This file is only the
// interface: a listbox of recipes with live thumbnails, an "Applied" state, Reset to recipe and a restore for the
// original values. What "applying" means on each page is supplied by an adapter, so one undo step is whatever
// that page's own history calls one step. Needs presets.js, controls.js and recipes.js. The page also loads
// lissome.js and components.js for thumbnails; without them the options simply have no picture.
//
// adapter = {
//   templateId()        id the picker previews and checks the matrix against, or null when nothing is selected
//   snapshot()          the values to return to ("original"), opaque to the picker
//   config()            current config of that template, used for thumbnails and the modified check
//   apply(key,base)     apply recipe `key` computed from baseline `base`, as one undo step
//   restore(base)       put the baseline back, as one undo step
//   modified(key,base)  true when the current values differ from what the recipe gives
//   undo,redo,canUndo,canRedo   optional: only for pages that have no history of their own
// }
const RECIPE_FIELDS=[...RECIPE_MOTION,'tint','font']
function recipeValues(config){
 return Object.fromEntries(RECIPE_FIELDS.map(key=>[key,config[key]]))
}
function recipePatch(config,key,base){
 const expected=recipeValues(applyRecipeFor({...config,...base},key))
 const effects=recipeEffects(config.id)
 const fields=RECIPE_MOTION.filter(field=>effects.personality&&!(field==='physics'&&usesMesh(config.id)))
 if(effects.tint)fields.push('tint')
 if(effects.font)fields.push('font')
 return Object.fromEntries(fields.map(field=>[field,expected[field]]))
}
function recipeDiffers(config,key,base){
 return Object.entries(recipePatch(config,key,base)).some(([field,value])=>config[field]!==value)
}
const RECIPE_CSS=`
.rp [hidden]{display:none!important}
.rp{display:grid;gap:10px;margin-top:12px}
.rp-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.rp-head h3{margin:0;font-size:.92rem;letter-spacing:-.02em}
.rp-actions{display:flex;gap:6px;flex-wrap:wrap}
.rp-actions button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #383840;background:#111115;color:inherit;font:inherit;font-size:.82rem;cursor:pointer}
.rp-actions button:hover:not(:disabled){border-color:#807697}
.rp-actions button:disabled{opacity:.46;cursor:default}
.rp-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.rp-opt{display:grid;gap:5px;padding:8px;border:1px solid #383840;border-radius:12px;background:#111115;color:inherit;cursor:pointer;text-align:left;min-width:0;position:relative;font-size:.84rem}
.rp-opt:hover{border-color:#807697}
.rp-opt[aria-selected=true]{border-color:var(--accent,var(--tint,#a886ff));background:#352b4c;box-shadow:inset 0 0 0 1px var(--accent,var(--tint,#a886ff))}
.rp-opt:focus-visible,.rp-actions button:focus-visible{outline:2px solid var(--accent,var(--tint,#a886ff));outline-offset:2px}
.rp-opt canvas{position:static;width:100%;height:auto;aspect-ratio:16/10;border-radius:8px;background:#0c0c10;display:block}
.rp-opt b{font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.rp-opt small{color:#c8c5d7;font-size:.74rem;line-height:1.35}
.rp-opt .rp-tag{font-size:.7rem;font-weight:600;padding:2px 7px;border-radius:99px;background:var(--accent,var(--tint,#a886ff));color:#151019}
.rp-opt .rp-note{color:#ffd9a0;font-size:.72rem;line-height:1.35}
.rp-status{margin:0;font-size:.8rem;color:#c1bfcb;line-height:1.45;min-height:2.4em}
.rp-empty{margin:0;font-size:.82rem;color:#c1bfcb}
@media (max-width:420px){.rp-list{grid-template-columns:minmax(0,1fr)}.rp-opt{grid-template-columns:42% minmax(0,1fr);align-items:center;column-gap:10px}.rp-opt canvas{grid-row:1/5}}
@media (prefers-reduced-motion:no-preference){.rp-opt{transition:border-color .15s,background-color .15s}}
`
let recipePickerSeq=0
function recipePicker(host,adapter,options={}){
 if(!document.getElementById('rp-style')){const s=document.createElement('style');s.id='rp-style';s.textContent=RECIPE_CSS;document.head.append(s)}
 const uid='rp'+(++recipePickerSeq),keys=Object.keys(recipes)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let applied=null,baseline=null,engines=[],templateId=null,drawn='',timer=null,redraw=false,waiting=[],pending=0,seen=false
 const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);n.append(...kids);return n}
 const head=el('h3',{id:uid+'-h'},options.title||'Recipes')
 const undoBtn=el('button',{type:'button'},'Undo recipe'),redoBtn=el('button',{type:'button'},'Redo recipe')
 const resetBtn=el('button',{type:'button'},'Reset to recipe'),origBtn=el('button',{type:'button'},'Original')
 origBtn.title='Go back to the values from before the first recipe'
 const actions=el('div',{class:'rp-actions'},...(adapter.undo?[undoBtn,redoBtn]:[]),resetBtn,origBtn)
 const list=el('div',{class:'rp-list',role:'listbox','aria-labelledby':uid+'-h','aria-describedby':uid+'-s'})
 const status=el('p',{class:'rp-status',id:uid+'-s',role:'status'})
 const empty=el('p',{class:'rp-empty'},options.empty||'Choose a template to see how each recipe looks on it.')
 const root=el('div',{class:'rp'},el('div',{class:'rp-head'},head,actions),list,empty,status)
 host.replaceChildren(root)

 const say=s=>{status.textContent='';requestAnimationFrame(()=>{status.textContent=s})}
 function stopEngines(){for(const e of engines)try{e.destroy&&e.destroy()}catch{}engines=[]}
 function thumb(canvas,config){
  if(typeof Forma==='undefined'||typeof Studio==='undefined')return
  try{
   canvas.width=240;canvas.height=150
   Object.defineProperty(canvas,'clientWidth',{configurable:true,get:()=>240});Object.defineProperty(canvas,'clientHeight',{configurable:true,get:()=>150})
   const cfg={...config,paused:true,interactive:false,track:[],text:config.text},eng=(usesMesh(cfg.id)?Forma:Studio)(canvas,cfg,{preview:true,activate(){}})
   engines.push(eng);return eng
  }catch{}
 }
 // Building a mesh takes most of a second on a slow phone, so thumbnails wait until the picker is on or near the screen
 // and are drawn one per task, leaving gaps for scrolling and taps. A hidden panel draws nothing.
 function drawNext(){
  if(!seen||!waiting.length)return
  waiting.shift()()
  pending=setTimeout(drawNext,30)
 }
 function schedule(){clearTimeout(pending);pending=setTimeout(drawNext,30)}
 const watcher=new IntersectionObserver(entries=>{seen=entries.at(-1).isIntersecting;if(seen)schedule()},{rootMargin:'200px'})
 function build(){
  const id=adapter.templateId()
  templateId=id
  const focused=list.contains(document.activeElement)&&document.activeElement.dataset.recipe
  stopEngines();waiting=[];list.replaceChildren()
  root.querySelector('.rp-empty').hidden=id!=null
  list.hidden=id==null
  if(id==null){drawn=id;update();return}
  const current=adapter.config(),base=adapter.previewBase?.(baseline)??baseline
  keys.forEach((key,i)=>{
   const r=recipes[key],notes=recipeNotes(id,key),isApplied=applied===key
   const canvas=el('canvas',{'aria-hidden':'true'})
   const name=el('b',{},r.label,el('span',{class:'rp-tag',hidden:''},'Applied'))
   const opt=el('div',{class:'rp-opt',role:'option',id:uid+'-'+key,'aria-selected':String(isApplied),tabindex:isApplied||(!applied&&i===0)?'0':'-1','data-recipe':key},canvas,name,el('small',{},r.hint),...notes.map(n=>el('small',{class:'rp-note'},n)))
   opt.setAttribute('aria-describedby',uid+'-s')
   list.append(opt)
   const config=applyRecipeFor(base?{...current,...base}:current,key)
   waiting.push(()=>{
    const eng=thumb(canvas,config)
    if(!eng)return
    const on=()=>{if(!reduced.matches)eng.set?.({paused:false})}
    const off=()=>eng.set?.({paused:true})
    opt.addEventListener('pointerenter',on);opt.addEventListener('pointerleave',off);opt.addEventListener('focus',on);opt.addEventListener('blur',off)
    if(opt.matches(':hover')||opt===document.activeElement)on()
   })
  })
  schedule()
  if(focused){
   const option=[...list.children].find(el=>el.dataset.recipe===focused)
   if(option){for(const el of list.children)el.tabIndex=el===option?0:-1;option.focus({preventScroll:true})}
  }
  drawn=id
  update()
 }
 function update(){
  const modified=applied&&baseline&&adapter.modified(applied,baseline)
  resetBtn.disabled=!applied||!modified
  origBtn.disabled=!applied
  if(adapter.undo){undoBtn.disabled=!adapter.canUndo();redoBtn.disabled=!adapter.canRedo()}
  for(const opt of list.children){
   const on=opt.dataset.recipe===applied
   opt.setAttribute('aria-selected',String(on))
   opt.querySelector('.rp-tag').hidden=!on
  }
 }
 function choose(key){
  if(adapter.templateId()==null)return
  const base=baseline??adapter.snapshot()
  const previous=selection()
  adapter.apply(key,base,previous)
  baseline=base;applied=key
  adapter.changed?.(selection())
  const notes=recipeNotes(adapter.templateId(),key)
  say(recipes[key].label+' applied.'+(notes.length?' '+notes.join('. ')+'.':'')+(adapter.undo?' Use Undo recipe to go back.':''))
  refresh()
 }
 list.addEventListener('click',e=>{
  const option=e.target.closest('.rp-opt')
  if(!option)return
  for(const previous of list.children)previous.tabIndex=previous===option?0:-1
  option.focus({preventScroll:true})
  choose(option.dataset.recipe)
 })
 list.addEventListener('keydown',e=>{
  const opts=[...list.children],i=opts.indexOf(document.activeElement)
  if(i<0)return
  const move=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[e.key]
  let to=null
  if(move)to=(i+move+opts.length)%opts.length
  else if(e.key==='Home')to=0
  else if(e.key==='End')to=opts.length-1
  if(to!=null){e.preventDefault();e.stopPropagation();opts.forEach((o,j)=>o.tabIndex=j===to?0:-1);opts[to].focus();return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();choose(opts[i].dataset.recipe)}
 })
 resetBtn.onclick=()=>{if(!applied)return;adapter.apply(applied,baseline);adapter.changed?.(selection());say('Reset to '+recipes[applied].label+'.');refresh()}
 origBtn.onclick=()=>{
  if(!baseline)return
  adapter.restore(baseline,selection())
  applied=null;baseline=null
  adapter.changed?.(selection())
  say('Original values restored.');refresh(true)
 }
 undoBtn.onclick=()=>{loadSelection(adapter.undo());say('Recipe change undone.');refresh()}
 redoBtn.onclick=()=>{loadSelection(adapter.redo());say('Recipe change redone.');refresh()}
 // Thumbnails are redrawn when the template or the applied recipe changes, not on every slider move.
 function refresh(force){
  redraw ||= !!force
  clearTimeout(timer)
  timer=setTimeout(()=>{
   const id=adapter.templateId()
   if(id!==templateId){applied=null;baseline=null}
   if(redraw||drawn!==id)build();else update()
   redraw=false
  },40)
 }
 function selection(){return applied?{applied,baseline}:null}
 function loadSelection(value){
  templateId=adapter.templateId()
  applied=value?.applied??null;baseline=value?.baseline??null;refresh(true)
 }
 reduced.addEventListener('change',build)
 build()
 watcher.observe(root)
 return {
  refresh,selection,loadSelection,
  reset(){loadSelection(null)},
  destroy(){reduced.removeEventListener('change',build);clearTimeout(timer);clearTimeout(pending);watcher.disconnect();stopEngines();host.replaceChildren()}
 }
}
