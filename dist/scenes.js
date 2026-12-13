const colourways={
 'Solar flare':['#ffe1a2','#ff9859','#ff5188','#de49ff','#7047ff','#59b9ff'],
 'Ion blue':['#c3ffff','#54fcf6','#49bcff','#2150ff','#b78cff'],
 'Orchid':['#ffded2','#ff98cf','#ef3afc','#8244e5','#9555ff'],
 'Ultraviolet':['#c2b2ff','#9164ff','#4c25ef','#5b82ff','#84d4ff'],
 'Ember':['#fff4a7','#ffb071','#ff7426','#ff3025','#fb4c96'],
 'Glacier':['#ffffff','#c8daed','#9eaee5','#b8cbdf','#fffaff'],
 'Chlorophyll':['#fcffbe','#c1fa64','#56ed91','#20b87a','#91f6e5']
}
const forms=['Bloom','Shell','Knot','Silk','Helicoid']
const fonts=['Inter','Arial','Georgia','Courier New','Trebuchet MS','Times New Roman','Impact','Verdana']
const modes=['None','Float','Breathe','Spin','Sway','Slide up','Fade in','Zoom in','Drift']
const layerTones=['#bd9aff','#73ceee','#ff9f82','#8cdcb0','#e8c071','#ed98cd','#81a5ff']
function base(kind,name,x,y,w,h,options={}){
 return {kind,name,x,y,w,h,angle:0,alpha:100,start:0,end:8,locked:false,hidden:false,mobile:null,
   blend:'normal',speed:1,motion:'None',amount:48,ease:'Smooth',keys:[],tone:layerTones[0],depth:0,...options}
}
function key(at,dx=0,dy=0,scale=100,turn=0,opacity=100){return {at,dx,dy,scale,turn,opacity}}
function lightLayer(form='Bloom',palette='Solar flare'){
 return base('light','Spectral '+form,71,50,61,101,{form,colors:[...colourways[palette]],palette,density:53,detail:66,glow:63,speed:.55,depth:26,angle:-7,mobile:{x:51,y:32,w:95,h:60},keys:[key(0,0,0,98,-5),key(4,0,-1.5,102,5),key(8,0,0,98,-5)]})
}
function particles(){
 return base('dust','Star field',50,50,100,100,{tint:'#eadfff',density:57,glow:55,depth:4,speed:.6,tone:layerTones[4]})
}
function copyLayer(text='Your headline',x=33,y=47,size=12){
 return base('text','Headline',x,y,49,38,{text,font:'Inter',size,weight:520,tracking:-6,leading:94,align:'left',tint:'#ffffff',italic:false,tone:layerTones[1],tag:'h2',mobile:{x:50,y:66,w:86,h:30}})
}
function caption(text='INDEPENDENT SOUND'){
 return {...copyLayer(text,31.5,21.5,1.32),name:'Eyebrow',w:48,h:7,tracking:19,leading:110,weight:600,tint:'#e5e0ed',tone:layerTones[2],tag:'p',mark:true,mobile:{x:50,y:49,w:86,h:5}}
}
function action(text='Play sound'){
 return base('button','Sound button',17,79,19,9,{text,tint:'#ffffff',ink:'#121019',action:'audio',url:'#work',tone:layerTones[3],mobile:{x:24,y:86,w:34,h:7.5},note:110})
}
function elementLayer(i,settings){
 const cfg={...setup(i),...settings};delete cfg.time;delete cfg.restart
 return base('asset',presets[i][0],50,50,86,88,{cfg,speed:1,depth:0,mobile:{x:50,y:40,w:100,h:66},tone:layerTones[0]})
}
function makeScene(name,layers,bg='#080716',halo='#452064'){
 return {version:3,name,bg,halo,ambient:46,duration:8,driver:'Loop',layers}
}
function starters(){
 let heading={...copyLayer('Sonic\nBloom',32,48.5,13.65),keys:[key(0),key(4,0,-.7),key(8)]}
 let first=makeScene('Sonic Bloom',[heading,caption('SPATIAL AUDIO'),action(),lightLayer(),particles()],'#080713','#45235f')
 const metal=makeScene('Alloy',[{...copyLayer('Alloy',50,49,25),align:'center',weight:650,w:94,tint:'#242422',mobile:{x:50,y:70,w:94,h:22}}, {...caption('MATERIAL STUDIES'),tint:'#2a2a29',mark:false}, {...elementLayer(0),name:'Molten chrome',x:57,w:69,h:95,cfg:{...setup(0),tint:'#cccccd',speed:.62},keys:[key(0),key(4,5,-3,101,12),key(8)]}, {...action('View series'),tint:'#1d1d1b',ink:'#ffffff',action:'link',name:'View series'}],'#eae9e5','#ffffff')
 metal.layers.unshift(metal.layers.splice(2,1)[0]);metal.layers[0].y=49;metal.layers[0].x=75;metal.layers[1].x=34;metal.layers[0].w=43;metal.layers[0].h=76;metal.layers[0].mobile={x:50,y:35,w:90,h:47}
 let valley=makeScene('Afterlight',[{...copyLayer('Afterlight',50,43,15.4),font:'Georgia',weight:400,italic:true,w:96,align:'center',mobile:{x:50,y:43,w:96,h:23}}, {...caption('FIELD RECORDINGS'),x:50,align:'center',mark:false,mobile:{x:50,y:30,w:90,h:7}},{...action('Listen'),x:50,w:16,note:146.83,mobile:{x:50,y:67,w:33,h:7}}, {...elementLayer(26),w:100,h:100,cfg:{...setup(26),detail:43,speed:.42},mobile:null}], '#161126','#412969')
 let ripple=makeScene('Undercurrent',[{...copyLayer('Under\ncurrent',32,45,11.7),weight:540,leading:86},{...caption('COASTAL INSTITUTE'),tint:'#7df4e4',mark:false,y:19},{...action('Explore'),name:'Explore link',action:'link',tint:'#90ffdc'}, {...elementLayer(2),x:68,y:50,w:89,h:102,cfg:{...setup(2),speed:.65},mobile:{x:50,y:27,w:115,h:46}},particles()],'#031516','#136264')
 const shell=makeScene('Helio',[{...copyLayer('Hēlio',50,50,17),weight:410,w:90,align:'center',mobile:{x:50,y:48,w:80,h:24}},{...lightLayer('Shell','Ember'),x:50,y:50,w:98,h:116,mobile:{x:50,y:49,w:110,h:70}},{...caption('LIGHT IN MOTION'),x:50,y:10,align:'center',mark:false,mobile:{x:50,y:12,w:90,h:5}}, {...action('Listen'),x:50,y:89,w:16,tint:'#ffb56f',note:82.41,mobile:{x:50,y:85,w:35,h:8}}],'#190609','#722427')
 const motion=makeScene('Offset',[{...copyLayer('Offset',50,48,23),w:95,align:'center',italic:true,weight:820,tracking:-8,tint:'#12100f',mobile:{x:50,y:49,w:95,h:21}},{...caption('CREATIVE DEVELOPMENT'),mark:false,tint:'#171a15',y:12},{...elementLayer(21),w:100,h:100,cfg:{...setup(21),tint:'#c4ff42',speed:.25},mobile:null}],'#d1fa79','#eaff73')
 const lens=makeScene('Aperture',[{...copyLayer('Focus.\nReframed.',32,45,9.8),weight:550,tracking:-6},{...caption('OPTIC STUDIO'),tint:'#ffb35d',mark:false},{...elementLayer(14),x:71,y:49,w:69,h:85,cfg:{...setup(14),text:'',detail:42},mobile:{x:50,y:26,w:103,h:45}},{...action('Discover'),name:'Product link',action:'link',tint:'#ffb561'}],'#111111','#4b3121')
 const arc=makeScene('Nightfall',[{...copyLayer('Nightfall',50,49,15.6),align:'center',font:'Georgia',weight:400,w:98,mobile:{x:50,y:49,w:96,h:18}}, {...caption('SYNTHETIC SKIES'),x:50,align:'center',mark:false,mobile:{x:50,y:32,w:90,h:5}},{...action('Play sound'),x:50,note:130.81,mobile:{x:50,y:70,w:32,h:8}}, {...lightLayer('Silk','Ion blue'),x:50,y:54,w:120,h:119,alpha:66,mobile:{x:50,y:49,w:173,h:100}},particles()],'#060a14','#133776')
 return [first,metal,valley,ripple,shell,motion,lens,arc]
}
