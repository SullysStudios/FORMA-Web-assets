// Pure export helpers. Also bundled into the Worker and the standalone stdio server.
const platformFormats={
 webflow:['Webflow','embed.html','Paste into a Webflow Code Embed and test on a published staging page.'],
 vue:['Vue','vue','Save in your Vue 3 components folder. Import the component and insert it into your template.'],
 svelte:['Svelte','svelte','Save as a Svelte component. Import and render it on the page.'],
 framer:['Framer','tsx','Paste into a Framer code component. Use Preview for motion. The design canvas shows a still.'],
 wordpress:['WordPress','html','Paste the entire block in the WordPress code editor. Requires permission to publish scripts.'],
 shopify:['Shopify','liquid','Save under sections/ in a duplicate theme, then add Lissome motion in the theme editor.']
}
// Optional motion tokens (the CSS from motionCSS) added to an export. Pages and single-file components get a :root rule;
// code files get comments, so runtime behaviour never changes. The settings block is never touched.
function tokenSnippet(format,css){
 if(format==='module'||format==='react'||format==='framer')return '// Motion tokens as CSS custom properties. Paste into your stylesheet.\n'+css.trimEnd().split('\n').map(line=>'// '+line).join('\n')+'\n'
 if(format==='svelte')return '<style>\n'+css.replace(/:root \{/g,':global(:root) {')+'</style>'
 return '<style>\n'+css+'</style>\n'
}
function platformExport(format,options,runtime,title,background=false,tokenCss){
 const source=platformSource(format,options,runtime,title,background)
 if(tokenCss===undefined)return source
 const snippet=tokenSnippet(format,tokenCss)
 if(format==='vue'||format==='svelte')return source+'\n'+snippet
 if(format==='framer'||format==='wordpress'){const cut=source.indexOf('\n')+1;return source.slice(0,cut)+snippet+source.slice(cut)}
 return snippet+source
}
function platformSource(format,options,runtime,title,background=false){
 const story=options.motion===3
 const outer=story?'position:relative;height:300vh':'position:relative'
 const inner=(story?'position:sticky;top:0;height:100dvh':'position:relative;height:clamp(320px,60vh,840px)')+
  (background?';background:radial-gradient(ellipse at center,'+options.tint+'32,transparent 74%),#131317':'')
 const literal=value=>JSON.stringify(value,null,2).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('{%','\\u007b%').replaceAll('{{','\\u007b{')
 const label=literal(options.text||title)
 const settings=literal({spec:'forma/1',kind:'template',template:options})
 const mount=`function startForma(host,overrides={}){
// Lissome settings — edit the JSON below or copy it into Lissome.
const lissomeSettings = ${settings};
// End Lissome settings
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-label',${label})
 host.appendChild(canvas)
 const effect=mountTemplate(canvas,{...lissomeSettings.template,...overrides})
 return ()=>{effect.destroy();canvas.remove()}
}
${runtime}`
 if(format==='vue')return `<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const host=ref(null)
let cleanup
onMounted(()=>{cleanup=startForma(host.value)})
onBeforeUnmount(()=>cleanup?.())
${mount}
</script>
<template><div style="${outer}"><div ref="host" style="${inner}"></div></div></template>`
 if(format==='svelte')return `<script>
import { onMount } from 'svelte'
let host
onMount(()=>startForma(host))
${mount}
</script>
<div style="${outer}"><div bind:this={host} style="${inner}"></div></div>`
 if(format==='framer')return `// @ts-nocheck
import * as React from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"
/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 * @framerIntrinsicWidth 720
 * @framerIntrinsicHeight 440
 */
export default function LissomeMotion({style, speed=${options.speed}, paused=${options.paused}}){
 const host=React.useRef(null)
 const still=paused||RenderTarget.current()===RenderTarget.canvas
 React.useEffect(()=>startForma(host.current,{speed,paused:still}),[speed,still])
 return <div style={{...style,width:"100%",height:"${story?'300vh':'100%'}"}}>
  <div ref={host} style={{position:"${story?'sticky':'relative'}",top:0,height:"${story?'100dvh':'100%'}",background:"${background?'#131317':'transparent'}"}} />
 </div>
}
addPropertyControls(LissomeMotion,{
 speed:{type:ControlType.Number,min:0.1,max:2.5,step:0.1,defaultValue:${options.speed}},
 paused:{type:ControlType.Boolean,defaultValue:${options.paused}}
})
${mount}`
 const shell=`<div style="${outer}"><div style="${inner}"></div></div>`
 if(format==='shopify')return `${shell}
{% raw %}<script>
(()=>{
 const section=document.currentScript.closest('.shopify-section')
 const cleanup=startForma(document.currentScript.previousElementSibling.firstElementChild)
 function unload(event){
  if(event.target!==section)return
  cleanup()
  document.removeEventListener('shopify:section:unload',unload)
 }
 if(section)document.addEventListener('shopify:section:unload',unload)
 ${mount}
})()
</script>{% endraw %}
{% schema %}
{"name":"Lissome motion","settings":[],"presets":[{"name":"Lissome motion"}]}
{% endschema %}`
 const embed=shell+'<script>\n(()=>{\n'+mount+'\nstartForma(document.currentScript.previousElementSibling.firstElementChild)\n})()\n</script>'
 if(format==='wordpress')return '<!-- wp:html -->\n'+embed+'\n<!-- /wp:html -->'
 if(format==='webflow')return embed
 throw Error('Unsupported platform')
}
