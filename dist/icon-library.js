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
  select(current,!!linked)
  filter()
})()
