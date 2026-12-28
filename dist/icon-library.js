(() => {
  const {items,svg,defaults,settings} = MotionIcons
  const $ = id => document.getElementById(id)
  const small = matchMedia('(max-width:820px)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const params = new URLSearchParams(location.search)
  const mix = settings(Object.fromEntries(params))
  const linked = items.find(item=>item.slug===params.get('icon'))
  let current = linked || items[0]
  const savedKey = 'lissome.motion-icons.saved.1'
  let saved = new Set()
  try { saved = new Set(JSON.parse(localStorage.getItem(savedKey)||'[]')) } catch {}
  const savedOnly = () => $('saved').getAttribute('aria-pressed')==='true'
  const buttons = new Map()
  const groups = new Set(items.map(item=>item.group))
  for (const name of groups) $('group').add(new Option(name,name))
  $('search').value = params.get('q') || ''

  // Use one copy of the hover keyframes for the whole grid.
  const styles = new Set()
  for (const item of items) {
    const button = document.createElement('button')
    button.className='tile'
    button.setAttribute('aria-label',item.name)
    button.innerHTML=svg(item,{trigger:'hover'})+'<span>'+item.name+'</span><i aria-hidden="true">★</i>'
    const style = button.querySelector('style')
    styles.add(style.textContent)
    style.remove()
    button.querySelector('svg').setAttribute('aria-hidden','true')
    button.querySelector('i').hidden=!saved.has(item.slug)
    button.onclick=event=>{
      select(item,true)
      // Keyboard activation jumps straight to the controls, even on the first tile.
      if (!small.matches && !event.detail) $('title').focus({preventScroll:true})
    }
    buttons.set(item,button)
  }
  const sheet = document.createElement('style')
  sheet.textContent = [...styles].join('\n')
  document.head.append(sheet)

  function filter() {
    const q = $('search').value.toLowerCase().trim().split(/\s+/)
    const group = $('group').value
    const results = items.filter(item=>{
      const text = [item.name,item.group,item.why].join(' ').toLowerCase()
      return (!savedOnly() || saved.has(item.slug)) && (!group || item.group===group)
        && q.every(word=>text.includes(word))
    })
    const tiles=results.map(item=>buttons.get(item))
    if (tiles.length!==$('grid').childElementCount || tiles.some((el,i)=>$('grid').children[i]!==el)) $('grid').replaceChildren(...tiles)
    $('count').textContent=results.length+' of '+items.length+' icons'
    $('empty').hidden=!!results.length
    $('empty').textContent=savedOnly() && !saved.size ? 'Choose an icon and select Save to keep it on this device.' : 'No matches. Try another task or clear your filters.'
    $('clear').hidden=!(q[0] || group || savedOnly())
    if (results.length && !results.includes(current) && !$('sheet').open) select(results[0])
  }
  $('search').oninput=$('group').onchange=filter
  $('saved').onclick=()=>{
    $('saved').setAttribute('aria-pressed',!savedOnly())
    filter()
  }
  $('clear').onclick=()=>{
    $('search').value=$('group').value=''
    $('saved').setAttribute('aria-pressed',false)
    filter()
    $('search').focus()
  }

  function favourite() {
    const on=saved.has(current.slug)
    $('star').setAttribute('aria-pressed',on)
    $('star').textContent=on?'★ Saved':'☆ Save'
    buttons.get(current).querySelector('i').hidden=!on
  }
  $('star').onclick=()=>{
    if (saved.has(current.slug)) saved.delete(current.slug)
    else saved.add(current.slug)
    favourite()
    if (savedOnly()) filter()
    shipState()
    try {localStorage.setItem(savedKey,JSON.stringify([...saved]))}
    catch {$('status').textContent='Saved for this tab only'}
  }

  function select(item,open=false) {
    buttons.get(current).setAttribute('aria-pressed',false)
    current=item
    buttons.get(item).setAttribute('aria-pressed',true)
    $('category').textContent=item.group
    $('title').textContent=item.name
    $('why').textContent=item.why
    $('number').textContent=String(items.indexOf(item)+1).padStart(3,'0')+' / '+items.length
    favourite()
    if (open && small.matches) {
      $('sheet').append($('editor'))
      $('sheet').showModal()
      $('sheet').scrollTop=0
    }
    preview()
  }
  $('editor').onkeydown=e=>{
    if (e.key==='Escape' && !small.matches) {
      const button=buttons.get(current)
      if (button.isConnected) button.focus()
      else $('search').focus()
    }
  }
  $('close').onclick=()=>$('sheet').close()
  $('sheet').onclose=()=>{
    $('dock').append($('editor'))
    filter()
    if (document.activeElement===document.body) (buttons.get(current).isConnected ? buttons.get(current) : $('search')).focus()
  }
  small.onchange=()=>{if (!small.matches) $('sheet').close()}

  function preview() {
    const still=mix.trigger==='still'
    $('status').textContent=''
    $('manual').hidden=true
    $('stroke').value=mix.weight.toFixed(1)+' px'
    $('time').value=mix.duration+' ms'
    $('duration').disabled=still
    $('play').disabled=still||reduced.matches
    $('play').textContent=still?'Still':reduced.matches?'Reduced motion':'↻ Replay'
    $('hint').textContent=still?'No animation styles in this export.':
      mix.trigger==='hover'?'Inline inside a button or link for hover and keyboard focus. Reduced motion stays still.':
      'Plays once on insertion. Stays still with reduced motion.'
    const rgb=mix.ink.match(/\w\w/g).map(x=>parseInt(x,16))
    const darkInk=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114<132
    const stage=$('art').parentElement
    stage.style.backgroundColor=darkInk?'#f5f4f9':'#111115'
    stage.style.color=darkInk?'#18171f':'#e1dfe9'
    $('art').innerHTML=svg(current,{...mix,trigger:still?'still':'load'})
    bench()
  }

  // Show the icon inside real controls at UI sizes, on a light and a dark surface.
  let uiSize=24
  const lum=hex=>{const c=hex.match(/\w\w/g).map(x=>{x=parseInt(x,16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
  const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
  function bench() {
    const quiet=mix.trigger==='still'
    const make=trigger=>svg(current,{...mix,trigger:quiet?'still':trigger}).replace(' role="img"',' aria-hidden="true"')
    // Buttons and links answer hover and focus; status rows play once.
    const icon=make('hover'),once=make('load')
    const html=tone=>`<div class="stage ${tone}" style="--ui:${uiSize}px">
<button type="button" class="btn row">${icon}<span>Continue</span></button>
<div class="toast row">${once}<span>${current.name}</span></div>
<a href="#" class="nav row" onclick="return false">${icon}<span>${current.group}</span></a>
<div class="tr row"><span class="row">${once}<span>${current.name}</span></span><small>Today</small></div></div>`
    $('stages').innerHTML=html('light')+html('dark')
    const surfaces=[['light','#f5f4f9'],['dark','#111115']]
    const weak=[]
    for (const [name,hex] of surfaces) for (const [part,colour] of [['ink',mix.ink],['accent',mix.accent]]) {
      const r=ratio(colour,hex)
      if (r<3) weak.push(part+' '+r.toFixed(1)+':1 on '+name)
    }
    $('contrast').textContent=weak.length?'Low contrast (under 3:1 for graphics): '+weak.join(', ')+'. Check the other surface before using this pair.'
      :'Ink and accent keep at least 3:1 against both surfaces.'
  }
  for (const b of document.querySelectorAll('.sizes button')) b.onclick=()=>{
    uiSize=Number(b.dataset.size)
    for (const o of document.querySelectorAll('.sizes button')) o.setAttribute('aria-pressed',o===b)
    bench()
  }
  for (const key of Object.keys(defaults)) {
    $(key).value=mix[key]
    $(key).oninput=()=>{
      mix[key]=typeof defaults[key]==='number'?Number($(key).value):$(key).value
      preview()
    }
  }
  $('reset').onclick=()=>{
    Object.assign(mix,defaults)
    for (const key of Object.keys(mix)) $(key).value=mix[key]
    preview()
  }
  $('play').onclick=preview
  reduced.onchange=preview
  async function copy(text,message) {
    try {
      await navigator.clipboard.writeText(text)
      $('status').textContent=message
    } catch {
      $('manual').hidden=false
      $('manual').value=text
      $('manual').select()
      $('status').textContent='Select and copy below'
    }
  }
  $('copy').onclick=()=>copy(svg(current,mix),'SVG copied')
  $('share').onclick=()=>{
    const url=new URL(location.href)
    url.search=new URLSearchParams({icon:current.slug,...mix})
    copy(url.href,'Link copied')
  }
  $('share').hidden=location.protocol==='file:'
  $('download').onclick=()=>{
    const link=document.createElement('a')
    link.download=current.slug+'.svg'
    link.href=URL.createObjectURL(new Blob([svg(current,mix)],{type:'image/svg+xml'}))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }

  // Branded shortlist: saved icons as light and dark SVG pairs in one ZIP, with a manifest and contrast notes.
  const SURFACE={light:'#f5f4f9',dark:'#111115'}
  const FALLBACK={light:'#18171f',dark:'#e1dfe9'}
  const hexOk=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
  let kitName=''
  const crcTable=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0})
  const crc32=bytes=>{let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
  function zip(files) {
    const enc=new TextEncoder(),parts=[],central=[]
    let offset=0
    for (const [name,text] of files) {
      const n=enc.encode(name),d=enc.encode(text),crc=crc32(d)
      const head=new DataView(new ArrayBuffer(30))
      head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(6,0x0800,true)
      head.setUint32(14,crc,true);head.setUint32(18,d.length,true);head.setUint32(22,d.length,true);head.setUint16(26,n.length,true)
      parts.push(head,n,d)
      const rec=new DataView(new ArrayBuffer(46))
      rec.setUint32(0,0x02014b50,true);rec.setUint16(4,20,true);rec.setUint16(6,20,true);rec.setUint16(8,0x0800,true)
      rec.setUint32(16,crc,true);rec.setUint32(20,d.length,true);rec.setUint32(24,d.length,true);rec.setUint16(28,n.length,true);rec.setUint32(42,offset,true)
      central.push(rec,n)
      offset+=30+n.length+d.length
    }
    const size=central.reduce((t,x)=>t+x.byteLength,0)
    const end=new DataView(new ArrayBuffer(22))
    end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,size,true);end.setUint32(16,offset,true)
    return new Blob([...parts,...central,end],{type:'application/zip'})
  }
  function shortlist() {
    const picked=items.filter(item=>saved.has(item.slug))
    const notes=[],manifest={generator:'Lissome motion icons',brandKit:kitName||null,settings:{weight:mix.weight,duration:mix.duration,trigger:mix.trigger},surfaces:SURFACE,icons:[]}
    const files=[]
    const accentSeen={}
    for (const item of picked) {
      const entry={slug:item.slug,name:item.name,files:{}}
      for (const tone of ['light','dark']) {
        const surface=SURFACE[tone]
        let ink=hexOk(mix.ink)?mix.ink:FALLBACK[tone],adjusted=false
        if (ratio(ink,surface)<3) {ink=FALLBACK[tone];adjusted=true}
        if (ratio(mix.accent,surface)<3) accentSeen[tone]=ratio(mix.accent,surface)
        const name=item.slug+'-'+tone+'.svg'
        files.push([name,svg(item,{...mix,ink})])
        entry.files[tone]={file:name,ink,accent:mix.accent,inkAdjusted:adjusted,inkContrast:Number(ratio(ink,surface).toFixed(2)),accentContrast:Number(ratio(mix.accent,surface).toFixed(2))}
        if (adjusted) notes.push(item.slug+' '+tone+': brand ink was under 3:1, used '+ink)
      }
      manifest.icons.push(entry)
    }
    for (const tone of Object.keys(accentSeen)) notes.push('Accent is '+accentSeen[tone].toFixed(1)+':1 on the '+tone+' surface. Check it before shipping.')
    manifest.warnings=[...new Set(notes)]
    return {files:[['manifest.json',JSON.stringify(manifest,null,2)],...files],count:picked.length,warnings:manifest.warnings}
  }
  function shipState() {
    $('ship').disabled=!saved.size
    $('ship').textContent=saved.size?'Download '+saved.size+' saved as ZIP ↓':'Download shortlist ZIP ↓'
  }
  $('kit').onchange=async()=>{
    const file=$('kit').files[0]
    if (!file) return
    try {
      const kit=JSON.parse(await file.text())
      if (!kit||typeof kit!=='object'||Array.isArray(kit)) throw Error('Brand kit must be a JSON object')
      let used=[]
      for (const key of ['ink','accent']) if (kit[key]!==undefined) {
        if (!hexOk(kit[key])) throw Error('Brand kit '+key+' must be a #rrggbb colour')
        mix[key]=kit[key].toLowerCase();$(key).value=mix[key];used.push(key)
      }
      if (!used.length) throw Error('Brand kit has no ink or accent colour')
      kitName=file.name
      $('shipStatus').textContent='Applied '+used.join(' and ')+' from '+file.name
      preview()
    } catch (e) {
      $('shipStatus').textContent='Could not use that kit: '+e.message
    }
  }
  $('ship').onclick=()=>{
    const out=shortlist()
    const link=document.createElement('a')
    link.download='lissome-icon-shortlist.zip'
    link.href=URL.createObjectURL(zip(out.files))
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    $('shipStatus').textContent=out.count+' icons, '+(out.files.length-1)+' SVGs'+(out.warnings.length?'. '+out.warnings.join(' '):'. Contrast checks passed.')
  }
  shipState()
  select(current,!!linked)
  filter()
})()
