const presets=[
 ['Liquid Knot','#a886ff',0,0,58,'Distortion'],
 ['Helix Stack','#ffa253',0,0,58,'Separation'],
 ['Tidal Field','#58f3d5',0,0,65,'Amplitude'],
 ['Ribbon Bloom','#ff729d',1,1,58,'Pleats'],
 ['Orbital Core','#659dff',0,1,64,'Tilt']
]
const groups=['3D objects','Typography','Transitions','Interactions','Products','Scroll','Shaders','Navigation','Environments','Sculptures','Particles']
// Retired templates stay loadable for saved projects and old links, but are hidden from listings.
const retired=new Set([17,18,19,21,22,25,52,58,59,60,73,199]),liveCount=()=>presets.length-retired.size
const rawCategory=i=>i>=51?newGroups[i]:i>=48?2:i>=45?1:i>=39?10:i>=29?9:i<5?0:1+Math.floor((i-5)/3)
presets.push(
 ['Liquid Type','#b699ff',0,0,48,'Ripple','Lissome'],
 ['Glyph Storm','#7bf4dd',0,0,65,'Scatter','FLUX'],
 ['Cascade','#ff986a',1,0,68,'Stagger','Motion'],
 ['Iris Portal','#7b9eff',0,0,58,'Feather','Day|Night'],
 ['Concertina','#ffa673',1,0,60,'Fold depth','Studio|Archive'],
 ['Pixel Dissolve','#df87ff',0,0,64,'Grain','Here|There'],
 ['Magnetic CTA','#bafa65',1,0,65,'Attraction','Explore'],
 ['Elastic Mesh','#ff82b3',0,0,64,'Tension',''],
 ['Spotlight Lens','#78d7ff',0,0,54,'Radius','Discover'],
 ['Exploded Lens','#ff9c59',0,0,66,'Separation','Optic 50'],
 ['Tilt Showcase','#c7a7ff',0,0,54,'Perspective','AURA|Limited edition'],
 ['Split Compare','#5addc7',1,0,50,'Split','Before|After'],
 ['Depth Journey','#95acff',0,3,60,'Focal length','Imagine|Design|Deliver'],
 ['Tile Assembly','#ff964f',0,3,64,'Distance','Unite'],
 ['Story Stack','#efa4d1',1,3,55,'Offset','Origins|Process|Future'],
 ['Aurora Drift','#54ffd0',0,0,54,'Turbulence'],
 ['Oil Slick','#ad8aff',0,0,60,'Dispersion'],
 ['Ripple Glass','#71bbff',0,0,63,'Frequency'],
 ['Orbit Menu','#a892ff',0,0,64,'Radius','Studio|Projects|Journal|Contact'],
 ['Depth Deck','#ff876f',1,0,60,'Spacing','Work|About|Contact'],
 ['Globe Links','#65d5ff',0,0,53,'Latitude','London|Tokyo|Sydney|New York'],
 ['Ridge Flight','#aa92ff',0,0,64,'Elevation'],
 ['Star Tunnel','#ffd192',0,0,72,'Trails'],
 ['Light Room','#ff74ac',0,0,60,'Depth']
)
const behaviours=['Liquid Knot','Helix Stack','Tidal Field','Ribbon Bloom','Orbital Core','Magnetic CTA','Elastic Mesh','Star Tunnel']
const sources=[0,1,2,3,4,11,12,27]
const tips=['Drag to rotate','Drag to rotate','Drag to rotate','Drag to rotate','Drag to rotate','Sweep across the type','Move through the particles','Move across the letters','Click to switch','Click to switch','Click to switch','Hover or tap the button','Pull the mesh','Move the lens','Drag to separate','Move to tilt','Drag to compare','Scroll through chapters','Scroll to assemble','Scroll through chapters','Move to bend light','Move to shift colour','Move to refract','Choose a link','Drag or select a card','Choose a location','Move to steer','Move to steer','Move to look around']
function setup(id){
 const [,tint,material,motion,detail,,text='']=presets[id]
 const destinationPaths={
  64:['gallery.html','index.html','privacy.html'],
  234:['library.html','composer.html','builder.html'],
  235:['index.html','library.html','gallery.html','essentials.html','brands.html','pricing.html'],
  236:['gallery.html','library.html','brands.html'],
 }
 const urls=(destinationPaths[id]||[]).map(path=>'https://forma-motion-lab-ka57.mawaiss564.chatgpt.site/'+path)
 const [finish,rig,force]=studies[id-29]||[0,0,0]
 return {density:65,radius:55,finish,grain:50,angle:0,sheen:50,rig,travel:50,id,tint,material,motion,detail,text,scale:100,speed:1,interactive:true,physics:id<5?id:force,blend:id<5?68:usesMesh(id)?34:0,damping:48,reverse:false,font:'Inter',quality:1,frameCap:0,urls,images:[],track:[],paused:false}
}

const finishGroups=[
 ['Metal','Brushed steel','Spun alloy','Hammered foil','Mirror bands','Anodised'],
 ['Mineral','Veined marble','Agate','Obsidian','Sandstone','Cut quartz'],
 ['Optical','Soap film','Prism','Opal','Diffraction','Polar ice'],
 ['Fabric','Velvet','Twill','Corduroy','Satin weave','Mesh'],
 ['Print','Halftone','Woodcut','Cel shade','Crosshatch','Newsprint'],
 ['Signal','Scanlines','Circuit','Pixel steps','Oscilloscope','Dot matrix'],
 ['Organic','Tree rings','Ripple','Dunes','Coral','Lightning'],
 ['Light','Rim glow','Eclipse','Laser grid','Softbox','Plasma']
]
const finishNames=['Original',...finishGroups.flatMap(g=>g.slice(1))]
const rigs=['Original','Push in','Turntable','Crane','Figure eight','Barrel roll']

// Stable IDs keep saved presets and existing external links valid.
function usesMesh(id){return id===51||id<5||(id>=29&&id<=44)||(id>=130&&id<=135)}
function isCloud(id){return id===2||(id>=39&&id<=44)}
presets.push(
 ['Mobius Fold','#ddafff',0,1,61,'Width'],
 ['Nautilus','#ffbc84',0,0,64,'Coil'],
 ['Solar Flare','#ff785e',0,1,58,'Petal depth'],
 ['Twin Strand','#65dbff',0,0,47,'Turns'],
 ['Bellows','#cca1ff',0,0,56,'Ridge depth'],
 ['Lattice Bloom','#86ffca',0,1,52,'Aperture'],
 ['Ripple Disc','#91adff',0,0,53,'Amplitude'],
 ['Gyroscope','#ffba69',0,1,57,'Inclination'],
 ['Spindle','#ff89bb',0,1,68,'Fluting'],
 ['Silk Canopy','#91ecdf',1,0,56,'Drape'],
 ['Spiral Galaxy','#a99aff',0,0,58,'Arm curl'],
 ['Ion Shell','#58caff',0,0,60,'Pulsation'],
 ['Gravity Well','#ff935b',0,0,63,'Depth'],
 ['Firefly Drift','#ffdd88',0,0,51,'Wander'],
 ['Lorenz Wings','#8be8ff',0,0,57,'Spread'],
 ['Wave Loom','#ff80bd',0,0,55,'Amplitude'],
 ['Orbit Type','#bd9dff',0,0,52,'Tilt','LISSOME'],
 ['Echo Press','#ff8f60',1,0,67,'Echo depth','Echo'],
 ['Split Flap','#79f2ce',1,0,56,'Delay','SIGNAL'],
 ['Torn Edge','#ca98ff',0,0,53,'Roughness','Dawn|Dusk'],
 ['Radial Sweep','#78ddfb',0,0,53,'Blades','Open|Close'],
 ['Diamond Grid','#ff946b',0,0,59,'Stagger','Before|After']
)
tips.push(...Array(16).fill('Drag to rotate'),'Move to tilt','Move to steer','Sweep across the letters',...Array(3).fill('Click to switch'))
const studies=[
 [11,2,0],[2,4,0],[5,1,0],[4,2,0],[1,4,0],
 [36,2,0],[14,3,0],[39,2,0],[16,4,0],[19,3,2],
 [0,0,0],[0,2,0],[0,0,0],[0,0,5],[0,0,0],[0,0,0]
]

// Additional templates are append-only to preserve saved template IDs.
groups.push('Hero backgrounds','Buttons & micro-interactions','Cursors','Device mockups','Logo reveals','Data & stats','Section dividers','Industry kits')
const packs=[
 ['Torus Tide'],
 ['Lens Array','Gravity Tiles','Ripple Touch'],
 ['Gallery Fan','Floating Label','Colour Carousel'],
 ['Chapter Rail','Aperture Zoom','Layer Ascent'],
 ['Silk Noise','Plasma Rings','Light Caustics'],
 ['Index Rail','Ribbon Tabs','Compass Dial'],
 ['Solar Horizon','Mist Forest','Neon Avenue'],
 ['Mesh Gradient','Rolling Fog','Slow Terrain','Polar Haze','Light Folds','Orbital Glow'],
 ['Press Bloom','Success Check','Spring Toggle','Orbit Loader','Progress Pill','Slide Confirm'],
 ['Comet Trail','Magnetic Blobs','Spotlight Reveal','Ribbon Ink','Pixel Wake','Orbit Halo'],
 ['Phone Tilt','Laptop Lift','Twin Screens','Tablet Float','Desktop Stage','Pocket Stack'],
 ['Logo Assembly','Logo Extrude','Logo Dissolve','Logo Sweep','Logo Echo','Logo Spin'],
 ['Stat Counter','Column Rise','Globe Routes','Growth Line','Radial Target','Dot Ledger'],
 ['Wave Edge','Paper Tear','Liquid Divide','Folded Peak','Pulse Edge','Scallop'],
 ['Supper Club','Training Studio','Course Finder','Cloud Desk','Design Practice','Travel Journal']
]
const newLabels=['Aperture','Tension','Amplitude','Spacing','Lift','Rotation','Distance','Zoom','Depth','Flow','Frequency','Ripple','Engraving','Offset','Radius','Height','Mist','Perspective','Spread','Layers','Height','Blur','Folds','Radius','Lift','Bounce','Tension','Radius','Duration','Travel','Length','Pull','Radius','Curl','Size','Orbit','Tilt','Opening','Spread','Tilt','Lift','Spacing','Tiles','Depth','Scatter','Feather','Copies','Spin','Target','Depth','Arc','Rise','Progress','Fill','Height','Roughness','Flow','Height','Pulse','Depth','Rotation','Speed','Lift','Rise','Spacing','Depth']
const words={55:'Terra Editions',56:'Field Notes|Cedar & wild fig',57:'AURA|Rose|Amber|Rain|Moss',58:'Gather|Build|Launch',59:'Beyond',60:'Layers',64:'Gallery|About|Privacy',65:'Studio|Projects|Journal',66:'North|East|South|West',69:'OPEN|NOODLES|HOTEL|24H|ARCADE|RECORDS',76:'Continue',77:'Confirm',78:'Notifications',79:'Loading',80:'Upload',81:'Slide to confirm',84:'Reveal',88:'Lissome',89:'Workspace',90:'Twin',91:'Portfolio',92:'Studio',93:'Gallery',100:'Monthly visits|5842|+12.4%',101:'Monthly revenue|24,31,27,48,45,64,82|Jan,Feb,Mar,Apr,May,Jun,Jul',102:'Global network|6|Active routes',103:'Product adoption|12,19,16,33,38,32,53,55,74|Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep',104:'Launch checklist|78|Tasks completed',105:'Workshop capacity|68|Seats reserved',112:'Supper Club',113:'Ironwell',114:'Kestrel Academy',115:'Cloud Desk',116:'Atelier Nine',117:'Roam'}
const newGroups=[]
packs.forEach((names,g)=>names.forEach((name,j)=>{
 const i=presets.length
 const tint=['#a691ff','#61e6da','#ff9c69','#91bdff','#ff84af','#d6ed87'][(j+2*g)%6]
 presets.push([name,tint,0,g===3?3:0,58,newLabels[i-52]||'Depth',words[i]||(i>=94&&i<=99?['Northwind','AXIS','Lumen','Lissome','Echo','Orbit'][i-94]:'')])
 newGroups[i]=g===0?0:g<7?g+2:g+4
 tips.push(g===5?'Choose a link':g===8?'Press to interact':g===3?'Scroll to animate':g===0?'Drag to rotate':'Move across the preview')
}))
function metadata(id){
 const [name,tint]=presets[id],r=parseInt(tint.slice(1,3),16),g=parseInt(tint.slice(3,5),16),b=parseInt(tint.slice(5),16)
 const colour=r>g&&r>b?(g>b?'orange':'pink'):g>b?'green':r>g?'purple':'blue'
 const light=!usesMesh(id)&&![6,12,20,21,22,27,61,62,63,94,96,102].includes(id)
 const mood=category(id)===9?'Luxury Product':category(id)===12?'Playful':colour==='orange'||colour==='pink'?'Bold Launch':colour==='purple'?'Luxury Product':'Calm SaaS'
 const use=['hero','heading','page change','hover','shop','story','background','menu','landscape','hero','background','background','button','pointer','screenshot','branding','chart','separator','landing page','section','content','product','landing page','style','physics'][category(id)]
 return {colour,mood,use,light,retired:retired.has(id),tags:[name,groups[category(id)],mood,colour,use,words[id]||'',light?'mobile safe':'adaptive'].join(' ').toLowerCase()}
}

// Refreshed data templates retain their original IDs and accept legacy title-only content.
;['Trend strength','Column depth','Arc height','Line weight','Ring width','Cell size'].forEach((label,i)=>{
 presets[100+i][5]=label
 tips[100+i]=i===1||i===3?'Move across the chart to inspect values':i===2?'Move to rotate the network':'Watch the value reveal'
})

// Page sections. Appended after the industry kits so earlier IDs stay stable.
groups.push('Page sections')
;[
 ['Pricing Lift','#a691ff','Lift','Starter · £9|Pro · £29|Team · £79','Choose a plan'],
 ['Quote Stack','#ff9c69','Pace','Shipped our launch page in an afternoon.|Clients keep asking who built our site.|Motion that never slows the page down.','Choose a testimonial'],
 ['Logo Marquee','#61e6da','Speed','Calder|Lumen|Arcadia|Kite|Vanta|Orbit','Choose a partner'],
 ['Bento Glow','#91bdff','Glow','Fast|Secure|Global|Private|Insights','Choose a feature'],
 ['Launch Countdown','#ff84af','Days','Launching soon|Notify me','Press the button'],
 ['Lost in Space','#d6ed87','Drift','Lost in space|Back home','Press the button']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=19;words[i]=text;tips.push(tip)
})

// Content blocks. Appended after the page sections.
groups.push('Content blocks')
;[
 ['FAQ Accordion','#91bdff','Pace','How long does setup take? · About five minutes.|Can I cancel any time? · Yes, from your settings.|Do you offer refunds? · Within 30 days, no questions.|Is there a free plan? · Yes, for personal projects.','Choose a question'],
 ['Newsletter Signup','#ff84af','Pace','Get the monthly notes|Subscribe','Press the button'],
 ['Compare Table','#61e6da','Pace','Unlimited projects|Offline exports|Custom brand colours|Priority support|No watermark','Rows fill in on a loop'],
 ['Team Grid','#ff9c69','Lift','Ava Patel · Design lead|Sam Okafor · Engineering|Mia Chen · Growth|Leo Haddad · Support','Move across the team'],
 ['Roadmap Line','#a691ff','Pace','Idea · Q1|Private beta · Q2|Public launch · Q3|Scale · Q4','Milestones fill on a loop'],
 ['Rating Summary','#d6ed87','Pace','4.9|Based on 2,300 reviews','The score counts up on a loop']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=20;words[i]=text;tips.push(tip)
})

// Studio objects: 3D product and sculpture templates requested by Astra (A4).
// Geometry lives in lissome.js as case 130–135; until then make() falls back to the default mesh.
groups.push('Studio objects')
;[
 ['Product Pedestal','#c9b7fa','Step height','Drag to orbit the plinth'],
 ['Studio Bottle','#78d6b6','Shoulder curve','Turn the bottle'],
 ['Airflow Sneaker','#ff885e','Sole relief','Rotate to inspect the tread'],
 ['Glass Phone','#95b5ff','Edge radius','Tilt the screen'],
 ['Folded Continuum','#de9ee4','Fold depth','Orbit the folds'],
 ['Prism Crystal','#86dcec','Facets','Rotate the facets']
].forEach(([name,tint,label,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,60,label])
 newGroups[i]=21;tips.push(tip)
})

// Brand kits: landing heroes for invented brands. Text is "Brand|Call to action".
groups.push('Brand kits')
;[
 ['Clinic Kit','#7fd8be','Pulse','Fernhill Clinic|Book an appointment'],
 ['Property Kit','#ffb46b','Glow','Harbour Keys|View homes'],
 ['Counsel Kit','#d9c27a','Ink','Ledger & Lane|Book a consultation'],
 ['Gig Kit','#b28cff','Tempo','Low Tide Sessions|Get tickets'],
 ['Charity Kit','#8fd16a','Lift','Open Harvest|Donate today'],
 ['Fashion Kit','#ff8fb0','Swatches','Thread & Form|Shop the drop']
].forEach(([name,tint,label,text])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=22;words[i]=text;tips.push('Press the button')
})

// Art styles and Physics. All physics is analytic in time, so covers, video and scrubbing are exact.
groups.push('Art styles','Physics')
;[
 ['Swiss Grid','#e63b2e','Grid','Form|Follows|Function',23,'Move across the preview'],
 ['Brutalist Stack','#ffd23f','Jitter','RAW|HONEST|LOUD|PLAIN',23,'Move across the preview'],
 ['Y2K Chrome','#b8a6ff','Sparkle','Hyper Mode',23,'Move across the preview'],
 ['Risograph','#2f6bff','Offset','Print Club',23,'Move across the preview'],
 ['Glass Panels','#7fd8be','Glow','Studio OS',23,'Move to tilt the panels'],
 ['Girih Tiles','#e8c27a','Density','',23,'Move across the pattern'],
 ['Cloth Sheet','#ff84af','Wind','',24,'Move to push the cloth'],
 ['Ink Flow','#5ad1e6','Turbulence','',24,'Move to stir the ink'],
 ['Murmuration','#c9b7fa','Spread','',24,'Move to scatter the flock'],
 ['Ball Cradle','#c8ccd6','Swing','',24,'Watch the swing'],
 ['Magnetic Field','#ff7a6b','Strength','',24,'Move the south pole'],
 ['Jelly Bounce','#91bdff','Bounce','',24,'Watch the bounce']
].forEach(([name,tint,label,text,g,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=g;if(text)words[i]=text;tips.push(tip)
})

// Physics 2 (Mo, 14 Dec 2026): nine more closed-form physics scenes, same section as 148–153.
;[
 ['Pendulum Wave','#9fb4ff','Swing','Move to orbit the row'],
 ['Domino Run','#ff8a5c','Speed','Watch the chain fall'],
 ['Plucked Strings','#ffd166','Pluck','Move onto a string to pull it'],
 ['Bounce Box','#ff5fa2','Energy','Move to push the balls'],
 ['Spinning Top','#7fd8be','Nutation','Move to orbit the camera'],
 ['Kepler Orbits','#b28cff','Eccentricity','Move to tilt the system'],
 ['Ripple Tank','#5ad1e6','Frequency','Move to add a third source'],
 ['Falling Slinky','#ff7a6b','Stretch','Watch the bottom coil'],
 ['Wrecking Ball','#e8c27a','Impact','Watch the impact']
].forEach(([name,tint,label,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,''])
 newGroups[i]=24;tips.push(tip)
})

// Art styles 2 (Mo, 14 Dec 2026): nine more styles, same section as 142–147.
;[
 ['Bauhaus Beat','#d8322a','Tempo','Form|Colour|Rhythm','Move to shift the machine'],
 ['Deco Sunburst','#c9a14a','Rays','The Gilded Room','Move to bend the rays'],
 ['Memphis Party','#ff5fa2','Bounce','Hello!','Move to scatter the shapes'],
 ['Vapor Sunset','#29f0ff','Speed','Night Drive','Move to steer'],
 ['Pop Halftone','#ffd23f','Dot size','POW!','Move the light'],
 ['Paper Cut','#e98a8a','Layers','','Move to shift the layers'],
 ['Neon Sign','#ff4fa3','Flicker','Open Late','Move closer to the sign'],
 ['Op Art','#2f6bff','Bulge','','Move the bulge'],
 ['Blueprint','#9cc7ff','Blades','Turbine T-04','Move to read coordinates']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=23;if(text)words[i]=text;tips.push(tip)
})

// Typography 2 (Mo, 14 Dec 2026): nine more type scenes, listed under Typography (group 1).
;[
 ['Rubber Stretch','#ff7a6b','Stretch','Stretch','Pull a letter up or down'],
 ['Weight Wave','#9fb4ff','Wave','Variable','Move to steer the wave'],
 ['Typewriter','#ffd166','Typing speed','Hello, world.|Typed live, one key at a time.','Watch it type'],
 ['Letter Drop','#7fd8be','Bounce','GRAVITY','Move under the letters'],
 ['Marquee Rows','#ff5fa2','Speed','MOVE|MAKE|SHIP','Move to scrub the rows'],
 ['Shatter Type','#b28cff','Force','BREAK','Move to aim the hit'],
 ['Odometer','#61e6da','Roll','48,210|happy customers','Watch the count land'],
 ['Marker Notes','#ff9c59','Ink','Ship faster|with less effort','Watch the notes draw'],
 ['Glitch Type','#29f0ff','Glitch','GLITCH','Watch for the bursts']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=1;words[i]=text;tips.push(tip)
})

// Transitions 2 (Mo, 14 Dec 2026): twelve more scene changes, listed under Transitions (group 2). Click to switch.
;[
 ['Cube Turn','#9fb4ff','Pull back','Studio|Gallery'],
 ['Page Turn','#e8c27a','Bend','Chapter one|Chapter two'],
 ['Spring Push','#ff7a6b','Overshoot','Before|After'],
 ['Zoom Blur','#5ad1e6','Rush','Here|There'],
 ['Venetian Blinds','#c9b7fa','Slats','Morning|Evening'],
 ['Liquid Morph','#ff5fa2','Wobble','Calm|Storm'],
 ['Tile Fall','#7fd8be','Spread','Old|New'],
 ['Ink Spread','#2f6bff','Bleed','Draft|Final'],
 ['Split Doors','#ffd166','Gap','Enter|Inside'],
 ['Glitch Cut','#29f0ff','Glitch','Signal|Noise'],
 ['Strip Cascade','#ff9c59','Strips','Spring|Summer'],
 ['Light Leak','#ffb46b','Burn','Film|Digital']
].forEach(([name,tint,label,text])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=2;words[i]=text;tips.push('Click to switch')
})

// Interactions 2 (Mo, 14 Dec 2026): twelve pointer-driven patterns, listed under Interactions (group 3).
;[
 ['Tilt Card','#b28cff','Tilt','Aurora Card|•••• 4417','Move to tilt the card'],
 ['Googly Eyes','#ff84af','Wobble','','Move and they will watch'],
 ['Dot Text','#5ad1e6','Repel','HELLO','Move through the dots'],
 ['Glow Cards','#9fb4ff','Glow','Analytics|Automations|Security|Payments|Insights|Support','Move across the cards'],
 ['Hover Columns','#ff9c59','Expand','Studio|Travel|Food|Music|Sport','Move across the gallery'],
 ['Needle Field','#ff7a6b','Density','','Move and the needles follow'],
 ['Elastic Divider','#7fd8be','Stretch','Stretch the line','Pull the line up or down'],
 ['Floating UI','#91bdff','Depth','','Move to shift the layers'],
 ['Dial Control','#ffd166','Ticks','Volume','Move around the dial'],
 ['Dock Magnify','#61e6da','Magnify','','Move along the dock'],
 ['Liquid Trail','#ff5fa2','Thickness','','Move to draw the trail'],
 ['Magnetic List','#c9b7fa','Pull','Work|Studio|Journal|Shop|Contact','Move down the list']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=3;if(text)words[i]=text;tips.push(tip)
})

// Surreal hero backgrounds (205–214).
;[
 ['Stair Loop','#ff9c69','Steps','Move to tilt the light'],
 ['Doorways','#7fd8be','Door swing','Move to shift the horizon'],
 ['Hollow City','#9fb4ff','Skyline density','Move to shift the eclipse'],
 ['Moire Tunnel','#ff5fa2','Drift','Move to pull the rings apart'],
 ['Rorschach Bloom','#b28cff','Bloom','Move to stir the ink'],
 ['Infinite Library','#e8c27a','Depth','Move to lean down the aisle'],
 ['Shard Sky','#5ad1e6','Shards','Move to slide the shards'],
 ['Three Suns','#ff8a5c','Height','Move to plant a pillar'],
 ['Time Smear','#ffb46b','Lag','Move to drag the lag'],
 ['Dew Lens','#78d7ff','Droplets','Move to wipe the glass']
].forEach(([name,tint,label,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,''])
 newGroups[i]=11;tips.push(tip)
})

// Micro-interactions 2 (15 Dec 2026): nine more buttons and controls, listed under Buttons & micro-interactions (group 12). IDs 215 to 223.
;[
 ['Heart Burst','#ff6b95','Pop','Like','Press the heart'],
 ['Magnetic Button','#a691ff','Pull','Get started','Move near the button'],
 ['Bell Ring','#ffb46b','Swing','Notifications','Press the bell'],
 ['Hold to Confirm','#ff7a6b','Fill','Hold to delete','Press and hold'],
 ['Segmented Control','#61e6da','Stretch','Day|Week|Month','Choose a range'],
 ['Add to Cart','#7fd8be','Bounce','Add to cart','Add or adjust quantity'],
 ['Copy Check','#91bdff','Snap','Copy link|lissome.so','Press to copy'],
 ['Dynamic Island','#c9b7fa','Open','Now playing','Press the island'],
 ['Star Rating','#ffd166','Pop','Rate it','Choose a star']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=12;words[i]=text;tips.push(tip)
})

// Product launches. IDs 224–227 follow the typography, shader and physics additions.
;[
 ['Automatic Watch','#87d5ce','Parallax','Meridian|Automatic · 38 mm','Move to tilt the watch'],
 ['Studio Headphones','#d8a0a8','Parallax','Resonance|Wireless over-ear','Move to tilt the headphones'],
 ['Fragrance Reveal','#d9904d','Parallax','Santal No. 4|Sandalwood & amber|EAU DE PARFUM','Move to turn the bottle'],
 ['Material Swatches','#a3b18a','Parallax','Weave Collection|Moss|Clay|Sand','Choose a material']
].forEach(([name,tint,label,text,tip])=>{
 const id=presets.length
 presets[id]=[name,tint,0,0,58,label,text]
 newGroups[id]=4;words[id]=text;tips[id]=tip
})

// Data & stats additions. IDs 228–233 follow the earlier category expansions.
;[
 ['Funnel Steps','#99db83','Stage gap','Trial conversion|100,78,48,36,23|Visit,Sign-up,Trial,Active,Paid'],
 ['Share Breakdown','#aeb4ff','Ring width','Traffic sources|52,31,17|Organic,Direct,Referral'],
 ['Activity Heatmap','#8ce8c5','Color intensity','Weekly activity|22,48,36,86,65,99,75|Mon,Tue,Wed,Thu,Fri,Sat,Sun'],
 ['Revenue Bridge','#fac386','Bar width','Net revenue|52,14,-8,25,-5|Opening,New,Churn,Expansion,Fees'],
 ['Goal Tracker','#f3a9ba','Bar thickness','Quarterly goals|79,54,88,65|Activation,Retention,Revenue,Referrals'],
 ['Milestone Ladder','#9ac6ff','Marker size','Rollout progress|20,48,65,76,82,98|Jan,Feb,Mar,Apr,May,Jun']
].forEach(([name,tint,label,text])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=16;words[i]=text;tips.push('Move across the chart to inspect values')
})

// Navigation patterns (IDs 234–236).
;[
 ['Waypoint Line','#87d5fe','Contours','Library|Composer|Builder'],
 ['Modular Launchpad','#c7a7ff','Contours','Home|Library|Gallery|Essentials|Brands|Pricing'],
 ['Filmstrip Index','#f6ad80','Reveal','Gallery|Library|Brands']
].forEach(([name,tint,label,text])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=7;words[i]=text;tips.push('Choose a link')
})

// Page sections continued. Keep the original section IDs stable.
;[
 ['Programme Ledger','#eac071','Line spacing','Fieldwork Summit|Research in the wild|Prototyping with clay|Designing for repair','Choose a session'],
 ['Edition Index','#f6aa99','Page turn','Common Ground|Field notes|In conversation|From the archive','Choose an article'],
 ['Product Status','#7cdeb8','Pulse','System status|API|Dashboard|Exports','Choose a service']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=19;words[i]=text;tips.push(tip)
})

// Navigation 3 (18 Dec 2026): three practical patterns, listed under Navigation (group 7). IDs 240–242.
;[
 ['Mega Menu','#91bdff','Reach','Products|Solutions|Resources|Company','Hover a menu to open it'],
 ['Tab Bar','#ff9c59','Bounce','Home|Search|Saved|Bag|You','Tap a tab'],
 ['Command Palette','#c9b7fa','Results','Open project|New scene|Export HTML|Brand kit|Switch theme|Shortcuts','Choose a command']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=7;words[i]=text;tips.push(tip)
})

// Merged sections (Mo, 13 Dec 2026). IDs never change; only the section a template is listed under.
// Sculptures (9) and Studio objects (21) join 3D objects (0); Brand kits (22) join Industry kits (18) as Brand Templates.
const mergedGroups={9:0,21:0,22:18}
const category=i=>{const g=rawCategory(i);return g in mergedGroups?mergedGroups[g]:g}
groups[18]='Brand Templates'
const liveGroup=g=>!(g in mergedGroups)&&presets.some((v,i)=>category(i)===g&&!retired.has(i))

// Section-specific mixer controls. The Library always shows the template's own detail control and speed;
// these are the extra controls for each section. Keys are template config keys the engines read.
// value is the neutral default to show when a config does not set the key (opacity, tracking, weight are optional).
const sectionControls=(()=>{
 const size={key:'scale',label:'Size',min:40,max:160,step:1,unit:'%'},motion={key:'blend',label:'Motion amount',min:0,max:100,step:1},follow={key:'damping',label:'Pointer follow',min:0,max:100,step:1}
 const opacity={key:'opacity',label:'Opacity',min:.1,max:1,step:.05,value:1},tracking={key:'tracking',label:'Letter spacing',min:-5,max:30,step:.5,unit:'px',value:0},weight={key:'weight',label:'Weight',min:300,max:900,step:100,value:600}
 const res={key:'quality',label:'Resolution',min:.4,max:1.5,step:.05,unit:'×'}
 const mesh=[size,opacity,{key:'finish',label:'Gloss',min:0,max:40,step:1},{key:'sheen',label:'Sheen',min:0,max:100,step:1},{key:'grain',label:'Grain',min:0,max:100,step:1},{key:'angle',label:'Camera angle',min:0,max:180,step:1,unit:'°'},{key:'rig',label:'Lighting rig',min:0,max:5,step:1},{key:'travel',label:'Float',min:0,max:100,step:1}]
 const ui=[size,motion,follow],type=[size,weight,tracking,motion]
 return {
  '3D objects':mesh,'Products':[size,opacity,motion,follow],'Particles':[{key:'density',label:'Density',min:10,max:100,step:1},size,{key:'travel',label:'Drift',min:0,max:100,step:1},opacity],
  'Shaders':[opacity,res],'Environments':[opacity,size,motion],'Hero backgrounds':[opacity,size,motion],'Art styles':[opacity,size,motion],
  'Typography':type,'Logo reveals':type,'Brand Templates':type,'Page sections':[...type.slice(0,3),follow],'Content blocks':[...type.slice(0,3),follow],
  'Transitions':[size,motion],'Interactions':ui,'Navigation':ui,'Buttons & micro-interactions':ui,'Cursors':[size,follow],'Scroll':[size,motion],
  'Device mockups':[size,motion],'Data & stats':[size,weight,opacity,follow],'Section dividers':[opacity,motion],'Physics':[size,{key:'blend',label:'Wobble',min:0,max:100,step:1},follow]
 }
})()
