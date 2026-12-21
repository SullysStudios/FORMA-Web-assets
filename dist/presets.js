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
 const [finish,rig,force]=id>=240&&id<260
  ? [ [3,6,10,8,17,20,12,1,24,4,5,22,31,11,15,2,32,9,36,14][id-240],0,4 ]
  : studies[id-29]||[0,0,0]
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
function usesMesh(id){return (id>=240&&id<260)|| id===51||id<5||(id>=29&&id<=44)||(id>=130&&id<=135)}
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
 const light=!usesMesh(id)&&!(id>=360&&id<440)&&!(id>=660&&id<680)&&![6,12,20,21,22,27,61,62,63,94,96,102].includes(id)
 const mood=category(id)===9?'Luxury Product':category(id)===12?'Playful':colour==='orange'||colour==='pink'?'Bold Launch':colour==='purple'?'Luxury Product':'Calm SaaS'
 const use=['hero','heading','page change','hover','shop','story','background','menu','landscape','hero','background','background','button','pointer','screenshot','branding','chart','separator','landing page','section','content','product','landing page','style','physics'][category(id)]
 return {...(designNotes[id]?{reason:designNotes[id]}:{}),colour,mood,use,light,retired:retired.has(id),tags:[name,groups[category(id)],mood,colour,use,words[id]||'',designNotes[id]||'',light?'mobile safe':'adaptive'].join(' ').toLowerCase()}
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

const designNotes={}
const expansion=[
  // BEGIN CATALOGUE (generated by scripts/collections.cjs)
  [0,"Loom Torus","#f9ac74","Weave tension","","Drag to turn the braid","Interlaced strands lift over and under a shared hoop, showing a textile studio’s construction technique in a single rotating silhouette."],
  [0,"Fluted Amphora","#97c7f4","Waist","","Turn the vessel","A rolled lip, steep shoulder and fluted belly catch different highlights as a ceramics collection turns into view."],
  [0,"Nautilus Chamber","#f9bbca","Flare","","Inspect the spiral","A tapered logarithmic horn opens towards the viewer, giving a natural history exhibit a focal object with a visible growth rule."],
  [0,"Iris Turbine","#81e7ce","Blade pitch","","Drag to inspect the impeller","Swept radial fins revolve around a hub to illustrate how blade pitch changes a clean energy product."],
  [0,"Pillow Block","#bfabff","Inflation","","Drag to inspect the seams","Padded faces round out against inset seams to give a furniture or foam supplier a tactile material study."],
  [0,"Offset Orrery","#ffd087","Orbit tilt","","Turn the orbital model","A polished satellite and three independently turning orbital planes give an astronomy story a legible model of inclination."],
  [0,"Cantilever Stair","#adc6ff","Stair rise","","Look down the staircase","A sweep of floating wedge treads around an empty shaft gives an architecture studio a rotating circulation diagram."],
  [0,"Vortex Funnel","#a3f0e4","Vortex depth","","Inspect the throat","An open trumpet narrowing into a rippling drain helps a fluid simulation product introduce flow with a visible change in cross section."],
  [0,"Lantern Fold","#ff8a56","Fold depth","","Turn the lantern","Alternating ridges wrap a tapered paper shell so a lighting designer can demonstrate how folding controls reflected light."],
  [0,"Chain Coupling","#e8d6ac","Link gauge","","Inspect the linked rings","Three perpendicular oblong links show interlocking hardware clearly enough to anchor a jewellery or engineering collection."],
  [0,"Saddle Canopy","#b9e6fd","Curvature","","Turn the tensile surface","A fine ribbed membrane rises at opposite corners, giving a structural practice a compact demonstration of tensile geometry."],
  [0,"Lobed Resonator","#ef93c5","Resonance","","Inspect the lobes","Alternating concave and convex pockets surround a hollow core, turning an audio identity into a study of standing waves."],
  [0,"Flux Coils","#d8f988","Magnetic gap","","Drag around the winding","Two tightly wound springs split around a central conductor to illustrate inductive coupling in an electronics feature."],
  [0,"Cut Gem Halo","#89caff","Pavilion","","Inspect the facets","A faceted stone turns in a suspended setting, allowing a jewellery landing page to show crown and pavilion proportions."],
  [0,"Prismatic Causeway","#c7b2ff","Relief","","Turn the basalt cluster","A compact field of unequal hexagonal columns gives a geology article a rotating elevation model."],
  [0,"Catenary Mobile","#ffb795","Chain sag","","Follow the moving arches","Sagging metal arcs and weighted ends swing around a central mount to introduce a kinetic art exhibition."],
  [0,"Pulse Spool","#88ebbb","Winding","","Inspect the drum","A strand spirals between two flanges, letting a cable manufacturer show both the reel and the wire gauge."],
  [0,"Porcelain Bloom","#ffe0d1","Petal lift","","Look inside the blossom","Nested cupped petals catch light at different depths, framing a fragrance reveal with a dimensional botanical form."],
  [0,"Figure Eight Track","#a797ff","Overpass","","Trace the crossing","A fine raised rail passes above its own return path to give a logistics page a continuous route without an ambiguous junction."],
  [0,"Accordion Bellows","#9ee4fb","Compression","","Inspect the concertina","Pleated walls expand between rigid collars to give an industrial design page a close view of flexible seals."],
  [1,"Tidal Mirror","#6de7db","Water disturbance","DRIFT","Move across the waterline","Broken bands of reflected lettering put a coastal retreat’s name above the water while its reflection responds to visitors."],
  [1,"Saddle Stitch","#ff997b","Stitch length","Binding","Move to pull the thread","A bright thread crosses the headline through paired perforations, giving a bookbinder’s masthead an identifiable construction detail."],
  [1,"Foil Proof","#f6cd88","Polish","Éclat","Move to catch the light","A narrow travelling reflection follows the contours of a metallic wordmark, letting a stationery studio demonstrate foil finishing in its header."],
  [1,"Glass Rule","#94dbff","Refraction","FOCUS","Slide the glass over the letters","A passing cylinder enlarges a band of letters and compresses its edges to demonstrate an optics brand’s product in the headline."],
  [1,"Trail Letters","#bbee86","Grade","Wander","Move to bend the trail","Each letter leans into a curved route with its own tangent so an outdoor guide’s title feels like a trail underfoot."],
  [1,"Kiln Relief","#ffa07c","Extrusion","CLAY","Move to change the viewing angle","A stack of fired-colour edges builds a chunky inscription whose apparent depth changes as ceramic shoppers move across it."],
  [1,"Suspended Type","#ffe59e","Swing","KINETIC","Move to nudge the hangers","Individually weighted letters swing from a common rail, making a museum’s kinetic sculpture programme tangible before the first exhibit."],
  [1,"Ink Register","#ff5380","Plate separation","PRINT","Move to separate the inks","Two spot-colour impressions approach registration between printer’s marks to show a press customer how the image is built."],
  [1,"Velocity Cuts","#c1ff4a","Trail length","SPRINT","Move to accelerate the lines","Horizontal speed trails taper behind a sheared word while the baseline stays fixed, keeping a race title readable during acceleration."],
  [1,"Star Catalogue","#b4b7ff","Orbit depth","NOVA","Move to shift the star map","A thin constellation passes behind tall lettering and threads in front at the edges, lending a planetarium title depth without obscuring the name."],
  [1,"Pleated Poster","#ff9065","Crease","FOLD","Move to shift the folds","Alternating inclined strips cast their own shadows across a printed word, letting a packaging designer show how a flat identity survives a fold."],
  [1,"Measure Type","#6dd3ff","Expansion","METRIC","Move to spread the letters","A moving typographic ruler follows the exact span of a tracked word, illustrating variable spacing for a type specimen."],
  [1,"Contour Fill","#e0b1ff","Outline spacing","ECHO","Move to sweep in solid ink","A diagonal ink front replaces an array of nested letter outlines, giving an audio label a bold transition between silence and sound."],
  [1,"Index Couplets","#ffe178","Indent","FIELD|NOTES","Move to offset the lines","Two title lines slide against opposite margins around an animated index mark, keeping an editorial series and its issue title visibly related."],
  [1,"Swivel Spine","#84e5c1","Turn depth","VOLUME","Move across the spines","Letters rotate locally over slim projected edges in sequence, borrowing the rhythm of books on a shelf for a publisher’s homepage."],
  [1,"Anatomy Guides","#e5bb89","Guide travel","Ag","Move to inspect the type","Measurement bars and a movable lens compare a capital and descender on one baseline so a foundry can explain its letter proportions."],
  [1,"Marble Inlay","#8fc9ff","Vein width","STONE","Move to bend the veins","Flowing mineral veins run only inside the word while its polished rim stays still, showing a stone supplier’s finish at display scale."],
  [1,"Ticket Punch","#f6ba53","Punch size","ADMIT|ONE","Move to run the ticket punch","A perforated stub tilts away from a printed title as a travelling punch crosses the ticket, introducing a festival’s admissions section."],
  [1,"Equinox Type","#ffaf91","Arc height","DUSK","Move to set the sun","The same letters change from pale to ink-dark where they cross a descending sun, preserving a sunset event’s name against both sky and light."],
  [1,"Typesetter Blocks","#ff98ba","Lift","PLAY","Move over a block to raise it","A travelling lift picks out a row of individually printed blocks, inviting young readers to follow the order of letters in a word."],
  [2,"Zip Fastener","#ff7a60","Tooth size","Thread|Cloth","Click to zip between samples","A travelling slider interlocks two toothed edges, giving fabric galleries a transition that echoes the construction of a garment."],
  [2,"Orbit Transfer","#8cb2ff","Orbital bend","Dawn|Dusk","Click to switch orbits","An offset circular mask travels through a curved orbit before filling the frame, letting a space feature move from one body to another."],
  [2,"Contact Wash","#f1af75","Wash spread","Negative|Print","Click to develop the print","A photo emerges through staggered pools of developer with a soft border, turning a photographer’s before-and-after into a darkroom process."],
  [2,"Projection Reel","#aab3ff","Leader width","Reel A|Reel B","Click to run the reel","Two frames travel past sprocket holes and a narrow film leader, keeping a director’s reel switch recognisable even with sound muted."],
  [2,"Topographic Crossing","#abdfa1","Contour depth","Valley|Summit","Click to cross the ridge","Successive elevation contours pass across the next view like a moving map, guiding a trail reader from lowland to summit."],
  [2,"Scissor Wings","#ff8eab","Cut angle","Act I|Act II","Click to change acts","Two diagonal wings cut in from opposite corners and meet across a stage, hiding a theatre programme change behind a choreographed overlap."],
  [2,"Vortex Thread","#cab2ff","Spiral turns","Form|Flux","Click to unwind the spiral","An Archimedean spiral carries a new picture from the centre outwards like a record groove, linking two tracks on a release page."],
  [2,"Ink Roller","#ffe476","Bristle depth","Primer|Pigment","Click to paint the next layer","Unequal bristle tracks and a rolling edge apply the next image in a single stroke, demonstrating a paint maker’s coverage visually."],
  [2,"Starburst Cut","#f6ab77","Ray depth","Sound|Light","Click to open the burst","A pointed show-poster burst expands from the pointer and swallows the frame, giving a festival lineup an energetic scene change."],
  [2,"Granary","#edcc84","Grain height","Seed|Harvest","Click to pour the next scene","An accumulating mound slides down its own slopes while loose grains fall ahead, linking a food producer’s ingredient and harvest photographs."],
  [2,"Woven Exposure","#7be6dd","Warp width","Warp|Weft","Click to weave the pictures","Perpendicular bands weave a photograph into the previous view, letting a textile archive show two related patterns at once."],
  [2,"Tide Gate","#7bc8fc","Swell","Shore|Reef","Click to change the tide","A curling waterline carries foam and a darker undertow across a destination photograph, introducing a dive location as the tide rises."],
  [2,"Folded Map","#c3d878","Panel shadow","Here|Beyond","Click to unfold the map","Successive map panels unfold around upright hinges and catch slivers of light, exposing a tour itinerary one region at a time."],
  [2,"Train Window","#fff192","Pillar width","Outbound|Return","Click to change direction","Rounded window cutouts reveal the oncoming landscape behind moving pillars, creating a route switch for a rail itinerary."],
  [2,"Letterpress Screen","#e896b2","Screen pitch","Type|Image","Click to ink the screen","A diagonal field of growing halftone dots merges into the future frame, matching the visual language of printed arts catalogues."],
  [2,"Clockwork Lock","#a4a1ff","Notch width","Open|Close","Click to turn the lock","Concentric rings turn in opposite directions and align at a common index, making a precision watch collection switch feel mechanical."],
  [2,"Puzzle Drop","#82ddbd","Tab size","Piece|Whole","Click to fit the pieces","Interlocking jigsaw rows slide home from alternating sides, lending a learning site a clear cue that related parts form a whole."],
  [2,"Diamond Conveyor","#a7cbff","Facet size","Raw|Cut","Click to cut the facets","A staggered conveyor of outlined lozenges grows into a seamless sheet, revealing a gemstone’s polished state along the direction of its cut."],
  [2,"Page Curl Ribbon","#f8bf98","Curl depth","Draft|Edition","Click to peel away the top layer","A curling diagonal strip exposes its shaded underside as it lifts from the corner, distinguishing an updated publication from an earlier draft."],
  [2,"Gatefold Release","#dda7ef","Spine depth","Sleeve|Liner","Click to open the sleeve","A central printed sleeve contracts into two foreshortened panels, giving a record collector a reveal modelled on opening a gatefold."],
  [3,"Harmonic Plotter","#a3f2cf","Harmonic ratio","","Move in two axes to tune the drawing","Two coupled oscillators plot a live spirograph, giving a science exhibition an interactive introduction to frequency ratios."],
  [3,"Kaleidoscope Bench","#ffa9ce","Facet depth","","Sweep the mirrored wedges","Repeated moving facets make the pointer a pattern design tool for a textile studio’s landing page."],
  [3,"Relief Survey","#c0df9e","Slope height","","Move to raise the terrain","A moving summit lifts an isometric contour grid so mapmakers can demonstrate elevation in a single compact illustration."],
  [3,"Heat Imprint","#ff8657","Thermal radius","","Move over the sensing panel","A high-resolution thermal imprint spreads from the pointer, making a sensor technology demonstration respond to proximity."],
  [3,"Pricing Balance","#e2d593","Balance travel","Subscription|Ownership","Move horizontally or choose a side","A suspended balance shifts between two editable choices, offering a comparison article an interactive opening question."],
  [3,"Focus Pull","#f2b667","Depth of field","Foreground|Middle|Distance","Pull focus across the scene","Three overlapping illustrated depth planes fade in and out of focus, explaining photographic focal distance with one gesture."],
  [3,"Stereo Position","#a49cff","Echo reach","Left|Right","Pan a source between the speakers","An emitter crosses a stereo pair while concentric wavefronts show the relative signal at each ear for an audio product demo."],
  [3,"Print Inspector","#f2bd96","Lens magnification","Edition 01","Hover to magnify the print","A travelling loupe enlarges continuous engraved linework around the pointer so printmakers can show craft detail in context."],
  [3,"Architect Louvres","#becaff","Blade depth","","Move to tilt the facade","A bank of fins turns in sequence to reveal an illuminated interior, giving a shading system an interactive material study."],
  [3,"Cutaway Floor","#84d6ce","Room height","Studio|Kitchen|Terrace|Hall","Choose a room to lift it from the plan","Rooms rise independently from an isometric floor plan, providing architectural portfolios with spatial navigation."],
  [3,"Tidal Clock","#92dcf8","Swell size","Low tide|High tide","Scrub through the tidal cycle","A moving horizon reveals a stepped harbour wall, connecting a tide forecast to the amount of shore that remains usable."],
  [3,"Night Sign","#ec96f2","Neon spread","AFTER HOURS","Move to energise letters","Individual neon tubes wake under the pointer, giving an evening venue a light-up masthead whose wording stays readable."],
  [3,"Prism Splitter","#90ceff","Dispersion","","Move vertically to redirect the beam","A steerable white beam divides into a spectrum at a glass wedge, making a compact optics demonstration for education sites."],
  [3,"Darkroom Bath","#f6a88f","Developer strength","FIELD NOTES","Move down to develop the print","A liquid boundary reveals a layered landscape inside a paper print, linking an archive’s browsing interaction to film development."],
  [3,"Vinyl Scrub","#e79a7e","Groove depth","Side A|Side B","Move to cue the arm and tap to flip sides","A tonearm follows pointer distance from the centre of a rotating record so a label can preview side selection visually."],
  [3,"Balance Mechanism","#c2b7f7","Crank throw","","Drag across the crank cycle","A slider crank converts an adjustable rotation into linear motion, letting engineering sites explain the mechanism without a movie."],
  [3,"Wind Tunnel","#8aeada","Wake spread","","Steer the aerofoil through the stream","Streamlines split around a movable foil and rejoin behind it, illustrating airflow for a cycling or aviation product page."],
  [3,"Silk Loom","#e9c482","Weave density","","Move both axes to bow the threads","Threads interlace around a movable shuttle, giving a materials catalogue a responsive demonstration of woven construction."],
  [3,"Echo Finder","#96ee98","Scan width","","Move the sweep to illuminate a contact","A directed sonar sweep reveals contacts by bearing, turning a marine exhibition’s entry screen into a discovery interaction."],
  [3,"Layer Inspection","#f6b3d6","Layer spacing","Finish|Glass|Display|Frame","Move up to separate the layers","An exploded axonometric stack peels open under the pointer so a hardware site can explain its construction one layer at a time."],
  [4,"Vinyl Pull","#ff8667","Sleeve reveal","Out of season|Terra Sound • LP 018","Move sideways to draw out the record","A grooved record rotates free of a printed sleeve so a label can present cover art and the physical pressing together."],
  [4,"Ceramic Pour","#e5ae89","Pour angle","Oblique|Stoneware collection","Move across the vessel to tip the rim","A footed pitcher pours into its matching cup, showing how the pair works together on a tableware page."],
  [4,"Pocket Flash","#a1d9fe","Lens extension","Offset|35 mm • compact","Move across the lens to focus","A telescoping lens and moving glass reflection demonstrate a compact camera’s collapsible optics."],
  [4,"Soft Beam","#ffcc80","Beam reach","Aperture|Task light","Aim the light with the pointer","An articulated lamp follows the visitor and casts a wide pool of light to show its usable reach."],
  [4,"Bottle Bloom","#ff9ba7","Bubble lift","SORREL|Rhubarb soda • 330 ml","Move to shift the carbonation stream","A metallic pull-tab can sits among rising bubbles, giving a drinks campaign a tactile, repeatable hero."],
  [4,"Key Travel","#a9edbc","Switch depth","Tactile|Low profile switches","Sweep across the keys to press them","A wave of individually sinking keycaps communicates switch travel on a keyboard configurator."],
  [4,"Gift Drawer","#e7baff","Tray travel","Unfold|The discovery set","Slide the drawer with the pointer","A rigid sleeve retreats over three fitted sample vials so a gift shop can explain the contents before purchase."],
  [4,"Cycling Profile","#a8e7f2","Spoke trail","Cairn|Endurance road series","Move sideways to accelerate the wheel rotation","Spinning wheels and an articulated crank reveal the drivetrain while the frame geometry stays legible."],
  [4,"Coffee Ritual","#eeb77e","Extraction","Crema|Double espresso","Move up and down to adjust cup fill","Two espresso streams meet in a reflective cup beneath a portafilter, linking a countertop machine to its result."],
  [4,"Iridescent Case","#c3b3ff","Hinge travel","Still air|True wireless","Move upwards to lift the lid","A hinged charging case opens behind two suspended earbuds, revealing the magnetic wells without a cutaway."],
  [4,"Sun Filter","#fcbe78","Polarisation","Dune|Polarised collection","Shift the light across the lenses","A moving horizon reflects separately in two tinted lenses to demonstrate the sunglasses’ curved silhouette."],
  [4,"Chronograph Dial","#a5e7bd","Hand offset","Split seconds|Sports timer","Sweep along the dial to advance the hand","A knurled stopwatch and a subsidiary counter stage elapsed time for a precision equipment page."],
  [4,"Vault Sleeve","#93b5ff","Card spread","Ledger|Slim card wallet","Move upwards to fan out the cards","Stitched leather and offset payment cards make the storage capacity of a pocket wallet visible at a glance."],
  [4,"Nib Study","#f2cf8b","Ink width","Cadence|Fountain pen • fine","Move across the signature to guide the nib","An engraved nib lays down a variable-width flourish that lets a stationery brand show the character of its pen."],
  [4,"Studio Monitor","#ffa77d","Cone throw","Room tone|Active monitor","Move vertically to change the bass response","Concentric speaker cones flex beside expanding wavefronts, providing an audio product demonstration that works muted."],
  [4,"Paper Wings","#9cd6c4","Page lift","The field guide|Clothbound edition","Turn the page by moving across the spine","A page curls across a stitched book with layered edges, allowing publishers to reveal an illustration in context."],
  [4,"Jewellery Orbit","#ffdfaa","Band offset","Solstice|Brushed gold • 18k","Move to separate the two bands","Interlocking elliptical bands catch travelling highlights so a jewellery store can show a stacking combination."],
  [4,"Precision Grind","#ceaf8a","Burr gap","Boulder|Manual grinder","Move across to turn the crank","A hand crank revolves above a fluted barrel while grounds collect below, linking the mechanism to the finished grind."],
  [4,"Travel Ready","#b1cbfa","Handle extension","Transit|Cabin series • 38 L","Move up to extend the telescopic handle","A handle rises on twin rails above a ribbed case, giving travellers an immediate sense of its packed and rolling profiles."],
  [4,"Running Sole","#cced72","Layer spacing","Strata|Trail cushioning system","Move vertically to pull apart the outsole","A sculpted trainer separates into an upper, a cushioned midsole and tread blocks to explain the construction of a trail shoe."],
  [5,"Lens Teardown","#f6a35f","Element gap","Optics|Assembled|Glass groups|Focal plane","Scroll to separate the optics","A compact objective expands into individually spaced glass elements before a ray path appears, explaining where focus is formed."],
  [5,"Watershed Atlas","#64ddb6","River course","Catchment|Headwaters|Confluence|Estuary","Scroll downstream","The route to the estuary is drawn over elevation contours and joined by tributaries, turning a river report into a guided descent."],
  [5,"Pattern Cutting","#f796ae","Seam allowance","Field coat|Paper pattern|Join panels|Finished cut","Scroll to assemble the garment","Cut pieces converge on a garment and a stitched seam closes, showing the work behind a made-to-order collection."],
  [5,"Lunar Departure","#e8d49f","Orbit height","Mission log|Launch|Transfer|Orbit","Scroll through the flight plan","A capsule travels from a planetary limb to a curved lunar approach, making mission stages easy to follow beside an article."],
  [5,"Foundry Proof","#dfed6a","Axis range","Typeface|Outline|Weight|Proof","Scroll to print a specimen","An outlined glyph gains weight and leaves an impression on ruled paper, demonstrating type development in a foundry release."],
  [5,"Building Exploded","#9bc4ff","Storey gap","North block|Foundation|Services|Roof garden","Scroll to raise the floors","Floor plates rise from a site footprint to expose services and a planted roof for a property overview."],
  [5,"Record to Master","#f5a773","Signal height","The session|Capture|Shape|Master","Scroll to press the mix","A rough audio trace becomes an ordered spectrum and then grooves on a record, showing a studio’s production process."],
  [5,"Fibre Spinning","#f1cba1","Twist count","Natural yarn|Separate|Twist|Spool","Scroll to wind the thread","Loose fibres cross into a twisted strand and collect on a spindle, illustrating a textile maker’s process with continuous movement."],
  [5,"Coffee Extraction","#efba89","Drip rate","Slow coffee|Dose|Bloom|Extract","Scroll to brew","A cone of grounds expands under water and drips into a glass server, explaining a filter recipe one physical step at a time."],
  [5,"Line to Landmark","#b1eaed","Structure height","Suspension|Anchors|Towers|Deck","Scroll to span the gap","Twin pylons grow before cables and a deck connect them, helping an engineering case study explain construction order."],
  [5,"Solar Daybook","#ffcd61","Sun elevation","Daylight|First light|Solar noon|Last light","Scroll from dawn to dusk","A moving sun shifts the shadow of a small architecture model, showing how one site changes through a day."],
  [5,"Strata Borehole","#eda473","Layer tilt","Field survey|Surface|Sediment|Bedrock","Scroll beneath the ground","Descending through a cutaway of rock seams reveals a drill core alongside the current depth for a field research story."],
  [5,"Carbon Path","#7fe4a2","Leaf span","Canopy|Germinate|Branch|Leaf","Scroll to grow the canopy","The trunk branches recursively and leaves unfurl last, giving a restoration project a visible sequence of growth."],
  [5,"Kinetic Binding","#ed9c75","Page curl","First edition|Cover|Signatures|Endpaper","Scroll to turn the leaves","A book opens with staggered leaf turns and a printed endpaper, giving publishers a physical preview of a new edition."],
  [5,"Potters Wheel","#e5a585","Rim width","Thrown clay|Centre|Pull|Flare","Scroll to shape the vessel","A spinning mound narrows into a neck and opens at the rim, explaining the changing profile of wheel-thrown ceramics."],
  [5,"Transit Branches","#7fd7ff","Junction spacing","Cross town|Local line|Interchange|Network","Scroll to connect the city","Lines grow through shared stops on a schematic map, clarifying how a transport expansion creates new connections."],
  [5,"Roll Development","#f6d69b","Reveal contrast","Darkroom|Expose|Develop|Print","Scroll to bring up the print","A negative in a film strip becomes a positive landscape as it advances, giving a photographer’s process page a natural reveal."],
  [5,"Archive Index","#d2a9ff","Card offset","The archive|Catalogue|Classify|Retrieve","Scroll to retrieve a card","Index cards separate into a fan before a selected card rises, introducing how a historical archive can be searched."],
  [5,"Seismic Dispatch","#e97b68","Wave amplitude","Seismograph|Quiet|Tremor|Aftershock","Scroll to trace the signal","A moving pen plots a rising impulse and decaying aftershocks, giving readers control over the pace of a science explainer."],
  [5,"Reentry Shield","#e49870","Plasma width","Return flight|Atmosphere|Air brake|Descent","Scroll through reentry","A hot capsule cools as its parachute inflates, marking the transition from atmospheric braking to controlled descent."],
  [6,"Polar Film","#8ededf","Birefringence","","Move to shift the polariser","Overlapping retardation bands split light into satin ribbons for an optical equipment launch."],
  [6,"Halo Transit","#ef9e65","Occultation","","Move the dark disc","A moving eclipse cuts into a glowing corona, creating a dark focal area for a keynote countdown."],
  [6,"Interference Basin","#84c6ff","Wavelength","","Move the wave source","Intersecting wavefronts from two sources form visible interference nodes for a sound engineering demo."],
  [6,"Contour Melt","#e4ed91","Fault depth","","Drag the fault line","Warped elevation contours converge around a moving fault, giving a mapping platform an interactive header."],
  [6,"Pleated Organza","#dfa7e9","Fold width","","Sweep across the textile","Translucent diagonals gather into pleats that can carry a fashion campaign between colour stories."],
  [6,"Diamond Diffuser","#88f0d1","Facet scale","","Refract the highlights","A field of offset prism facets catches a roving line of light behind luxury packaging."],
  [6,"Afterglow Well","#c995ff","Gravity","","Move the lens","A spiralling lens compresses into a bright vanishing point for a deep-space chapter opening."],
  [6,"Waterline Sun","#ff9a69","Reflection","","Shift the low sun","A warm disc dissolves into broken horizontal reflections below the horizon for a coastal destination page."],
  [6,"Reed Glass","#9fd1ee","Flute count","","Bend the glass","Repeated cylindrical lenses fracture a pair of soft discs, lending depth to a translucent furniture catalogue."],
  [6,"Magnetogram","#ed989a","Flux","","Shift the poles","Field lines arc between a pair of opposing poles to illustrate attraction on an engineering landing page."],
  [6,"Neon Canyon","#9eaaff","Passage","","Steer down the corridor","An illuminated angular tunnel accelerates towards a vanishing point for a racing event reveal."],
  [6,"Lava Suspension","#ff765e","Surface tension","","Bring the drops together","Three suspended drops fuse across a shared surface, turning a liquid product page into a viscosity study."],
  [6,"Pearl Dial","#d9c5ff","Brushing","","Turn the highlight","An anisotropic radial sheen around a dark spindle mimics a precision dial for a watch collection."],
  [6,"Paper Marbling","#e4b078","Comb pitch","","Comb the pigment","Fine nested swirls follow a moving comb to reference hand-marbled endpapers for a publisher."],
  [6,"Window Caustic","#9df8bd","Refraction","","Steer the light","An undulating lattice bends a narrow shaft of light across a wall, suggesting a pool just outside the frame."],
  [6,"Liquid Horizon","#879cff","Shear","","Tilt the horizon","Two mirrors of a luminous fluid meet at a broken horizon, leaving calm space above a music player."],
  [6,"Lenticular Fan","#fbe175","Aperture","","Rotate the vanes","Triangular slats open and close towards a common apex like a mechanical display at an exhibition."],
  [6,"Aurora Veil","#73e3ac","Ionosphere","","Guide the magnetic curtain","Uneven rays rise from a sinuous green edge, giving a northern travel story a softly lit skyline."],
  [6,"Stress Fracture","#9bceff","Stress","","Change the load","Thin bright seams reveal a deformed crystalline cell pattern behind materials testing copy."],
  [6,"Signal Vinyl","#f690cc","Groove pitch","","Scrub the centre","Eccentric grooves pass beneath a narrow beam to evoke an analogue record on an album page."],
  [7,"Transfer Map","#8cddbf","Bend distance","Tickets|Route|Departures|Fares|Access","Choose a station","A moving train follows a single bent line between stops, making a transport site’s main destinations legible in travel order."],
  [7,"Channel Strip","#f6c66a","Signal strength","Radio|Shows|Hosts|Sessions|Podcasts","Tune to a channel","Independently damped level meters give an audio archive a recognisable mixer while a fixed row keeps the station links steady."],
  [7,"Visa Stamps","#ffa991","Stamp rotation","Reykjavik|Oslo|Stockholm|Helsinki","Select a stamp","Rotating seals make a travel journal’s country index look collected by hand, with a second impression marking the current stop."],
  [7,"Block Directory","#b0b8ff","Tower height","Lobby|Residences|Gardens|Views|Enquiries","Select a building","A skyline lights one facade at a time, turning an architect’s navigation into a small-scale preview of the development."],
  [7,"Signal Fan","#f8e697","Fan spread","Learn|Host|Attend|Support|Join","Select a spoke","A hinged fan converges on one pivot so conference visitors can compare five ways to participate without opening a deep menu."],
  [7,"Chapter Margins","#f1bb7c","Margin sweep","Foundation|Materials|Process|Assembly|Aftercare","Choose a chapter","A typeset contents page pairs animated dot leaders with oversized chapter numerals for long-form craft guides."],
  [7,"Flight Indicators","#aee1ed","Shutter height","Departures|Arrivals|Parking|Connections","Choose a service","Mechanical split flaps sweep a flight board, helping travellers pick the service they need from a compact timetable."],
  [7,"Wayfinder Steps","#bce588","Stair rise","Brief|Design|Prototype|Launch","Select a step","A moving footfall climbs a staircase of stages so clients can explore the stages of commissioning a project."],
  [7,"Record Crate","#e6a7ff","Sleeve lean","Ambient|Soul|Breaks|Electro|Disco","Choose a record","A grooved disc peeks out above each selected sleeve, giving a music shop’s genre links a tactile browsing cue."],
  [7,"Masonry Atlas","#fbc2ae","Stone relief","Furniture|Textiles|Objects|Lighting|Garden|Sale","Select a tile","A staggered wall of carved tiles gives a homeware shop large, individually recognisable touch targets."],
  [7,"Coastal Buoys","#74e1e2","Wave height","Marina|Berths|Tides|Lessons|Weather","Choose a beacon","Buoys rise independently from a moving swell so a sailing club can present sea conditions and amenities as one coastal scene."],
  [7,"Crossing Lines","#beb2fc","Track separation","Practice|Work|People|Research","Choose a line","Parallel paths braid into one illuminated knot, connecting a design collective’s departments to its shared identity."],
  [7,"Library Spines","#f3dcb4","Extraction","Fiction|Essays|Poetry|Science|Children|History","Pick a spine","One volume rises from a shelf while its neighbours stay readable, echoing the action of choosing a book in a catalogue."],
  [7,"Court Plan","#b5f98c","Arc radius","Schedule|Teams|Scores|Tickets","Choose a court zone","A dashed trajectory travels between courtside destinations to give a tournament website a sport-specific visual index."],
  [7,"Gallery Mat","#f5aa90","Aperture","Photography|Drawing|Editions|Print","Select a frame","A moving aperture cuts through each framed print so visitors can preview the visual vocabulary of a gallery’s departments."],
  [7,"Circular Timetable","#f2ceff","Dial arc","Dawn|Morning|Afternoon|Evening|Late","Pick a time slot","A half-day dial sweeps from left to right, making a festival programme easy to enter by time of day."],
  [7,"Cord Finder","#ffb794","Cord tension","Instruments|Effects|Cables|Cases","Select a socket","A patch lead bends towards a lit socket, translating an equipment shop’s departments into a playable instrument panel."],
  [7,"Park Trail","#b1df93","Contour spread","Lookout|Campsite|Waterfall|Visitor centre","Choose a marker","Layered elevation contours and a moving route indicate that these park links lead to places rather than articles."],
  [7,"Section Flags","#f3c35b","Fabric lift","Clubs|Matches|Academy|Merch|Members","Choose a pennant","Rippling pennants provide a supporter site with a lively navigation strip that keeps club links clear of the moving tips."],
  [7,"Date Ladder","#98c7ff","Focus radius","March|April|May|June|July|August","Pick a month","A magnified date window moves down the margin beside evenly spaced months so a seasonal archive can be scanned in order."],
  [8,"Summit Observatory","#91aeff","Star arc","","Move to pan the night sky","An articulated telescope follows star trails above a mountain silhouette, giving an astronomy programme a clear subject against a dark reading area."],
  [8,"Headland Light","#ffbd71","Beam spread","","Steer the beacon","A slowly sweeping beam connects a striped cliff beacon to distant shipping lights for a coastal safety or travel story."],
  [8,"Vermilion Crossing","#ff7967","Bridge crown","","Glide over the water","A curved footbridge and sloping temple roofs anchor a destination header while blossoms drift past on separate depth planes."],
  [8,"Canyon Walls","#ff9966","Mesa height","","Look between the mesas","Layered sandstone pillars reveal windblown sediment and strata as the viewpoint shifts, inviting exploration on an outdoor itinerary."],
  [8,"Wind Lease","#7fe7cf","Rotor span","","Pan across the wind farm","Independently turning offshore turbines and their fragmented reflections give an energy project a sense of scale."],
  [8,"Saturn Outpost","#ebc0ff","Ring tilt","","Change the viewing angle","A striped gas giant passes behind a field of orbital debris, turning an observatory event header into a miniature planetarium."],
  [8,"Highline Gondolas","#fada61","Cable sag","","Follow the cabins","Two cabins travel in opposite directions along a curved cable, making mountain transport recognisable without a caption."],
  [8,"Rice Terraces","#a5e986","Terrace width","","Look across the ridges","Stacked flooded contours catch moving bands of light, creating an agricultural landscape for a provenance story."],
  [8,"Kelp Cathedral","#69e8cd","Current","","Disturb the shoal","Fish weave between bending kelp and submerged shafts of sunlight, giving a conservation campaign a view below the surface."],
  [8,"Midnight Interchange","#ff6d9e","Lane curve","","Bend the overpass","Streams of headlights follow an elevated road into layered city windows, lending a transport report a strong vanishing point."],
  [8,"Caldera Watch","#ff663b","Fountain height","","Lean into the plume","A glowing vent sends sparks on ballistic paths above cooling lava seams, setting up a geology feature with a legible cross-section."],
  [8,"Balloon Valley","#ffbf73","Aerostat size","","Float with the balloons","Individually striped balloons move over receding hills, illustrating the scale and pace of a dawn flight experience."],
  [8,"Viaduct Express","#ff6c54","Arch span","","Track the train","A lit passenger train cuts across a stone arcade at dusk, giving a railway itinerary an animated landmark between chapters."],
  [8,"Orchard Rows","#c9e67e","Row spacing","","Shift the vanishing point","Orchard rows converge towards a farmhouse while leaves move in the foreground, suggesting a farm tour through perspective."],
  [8,"Spore Lanterns","#8dffce","Cap radius","","Wander among the spores","Translucent gills illuminate rising spores at several depths, giving a natural history page a close view of the forest floor."],
  [8,"Salt Pan Mirage","#a3edff","Mirror depth","","Look across the salt flats","A distant monolith repeats below a shivering horizon while polygons of salt expand towards the viewer, framing a landscape portfolio."],
  [8,"Regatta Sound","#fff0bb","Sail fullness","","Follow the fleet","Triangular sails flex above directional wakes, suggesting wind and race positions for a sailing club landing page."],
  [8,"Glacier Slope","#b0eaff","Snow line","","Pan past the ice face","Faceted ice peaks reveal a moving snow line above dark fractured valleys for an alpine route guide."],
  [8,"Night Ferry Window","#7eb7ff","Droplet scale","","Shift focus through the glass","Sliding raindrops refract harbour lights behind a window frame, lending a journey journal an intimate interior viewpoint."],
  [8,"Container Quay","#ffbd4b","Hoist travel","","Pan around the quay","A hoist cycles over stacks of corrugated containers while a freighter passes, explaining port operations in a logistics introduction."],
  [10,"Tidal Atlas","#62e6ce","Elevation","","Move to lift the seabed","An oblique cloud of sounding points turns a flat cartography or climate header into a survey that visitors can tilt."],
  [10,"Duplex Signal","#ad9bff","Twist","","Move to rotate the strands","Two differently lit helices exchange pulses across a ladder, giving a research story a clear direction of information flow."],
  [10,"Glass Dandelion","#ffdba1","Release","","Sweep to blow seeds away","Individual seeds peel off a spherical head on slender threads, giving a campaign about dispersal or growth a focal moment."],
  [10,"Aperture Rush","#94c1ff","Exposure","","Steer the vanishing point","Accelerating streaks stretch near the edges and leave a calm centre for the title of a product launch."],
  [10,"Reef Colony","#ff967e","Spread","","Move to bend the colony","Branch tips spawn smaller polyp clusters at different depths so an ecological report can suggest growth without a video loop."],
  [10,"Satin Fold","#ecadff","Drape","","Move to pinch the silk","Ordered rivulets of light roll over a folded surface and make a textile collection feel tactile beneath type."],
  [10,"Snow Globe Study","#8fdaff","Swirl","","Move to stir the snow","A fixed glass rim contains a field of circulating flakes, letting a seasonal promotion keep its snowfall inside a small card."],
  [10,"Transfer Routes","#ffe375","Arc height","","Move to steer the transfer","Bundles of parcels take independent arched routes between hubs, illustrating parallel delivery on a logistics page."],
  [10,"Quartz Assembly","#7ff2d4","Diffusion","","Move to fracture the lattice","Points separate from ordered crystal faces and gather at their edges, making precision assembly legible in a materials demo."],
  [10,"Signal Canopy","#ffb18d","Peak height","","Move across the spectrum","A vanishing grid of sampled peaks travels towards the viewer to lend an audio release a rhythm without requiring sound."],
  [10,"Paper Jovian","#bed2ff","Band shear","","Move to turn the planet","Strips of drifting flecks wrap around an illuminated limb so a space editorial can show differential rotation at a glance."],
  [10,"Fountain Court","#87e9f6","Jet height","","Move to direct the jets","Nested arcs of water beads rise and fall onto an elliptical basin, giving a hotel or park page a clear architectural centre."],
  [10,"Polar Curtains","#99ffbe","Flutter","","Move to lift the curtains","Long vertical trains of points brighten along a shifting auroral edge, framing travel copy against an open foreground."],
  [10,"Ash Letters","#ff915b","Lift","EMBER","Sweep across the word to loosen sparks","A legible word sheds glowing embers from its actual lettering, allowing a launch headline to disintegrate and re-form."],
  [10,"Orbital Dock","#b6a5ff","Inclination","","Move to tilt the rings","Packets queue on independent dotted belts around an empty core, leaving a natural slot for a service mark or status label."],
  [10,"Monsoon Window","#86adff","Wind","","Move to change the wind","Diagonal raindrops meet a receding floor in small expanding ellipses, building two planes of depth behind weather copy."],
  [10,"Sunlit Spores","#dbf68d","Seed size","","Move to send a breeze","Translucent pollen discs drift through a diagonal beam with different focal depths, softening a wellness masthead."],
  [10,"Probability Fan","#ffb5dc","Dispersion","","Move to bias the stream","A narrow stream splits into a widening statistical fan, illustrating why forecasts lose precision at longer horizons."],
  [10,"Seismic Locator","#b3ff82","Pulse range","","Move to shift the epicentre","A pressure ring lights up a bed of sampling stations in sequence, giving a monitoring dashboard a recognisable idle state."],
  [10,"Falling Weave","#fdcd73","Interlace","","Move to separate the strands","Particles switch depth at every crossing to trace an over-and-under pattern for a craft or manufacturing story."],
  [11,"Chroma Caul","#fa9588","Fold depth","","Move to gather the folds","An illuminated drape folds diagonally towards the bottom edge, protecting the headline area of a fashion launch."],
  [11,"Cellular Atlas","#8ae7bc","Cell spread","","Push the cell boundaries","Breathing membranes gather along one edge, giving a life sciences introduction an organic field behind straight type."],
  [11,"Axiom Angles","#a696ff","Facet width","","Shift the glass stack","Offset triangular prisms catch highlights in sequence, adding architectural depth to a software landing page."],
  [11,"Solar Occlusion","#ffb15a","Corona reach","","Slide the shadow","A travelling umbra leaves a thin glowing rim beside the hero title, suggesting a rare event for a launch page."],
  [11,"Porcelain Flight","#98cce7","Fan span","","Open the fan","A slow unfurling of softly shaded fins shapes the corner of a light product header."],
  [11,"Echo Sounder","#6bdffc","Echo spacing","","Move the sound source","Expanding contour fronts trace an acoustic wave, making a recording platform recognisable before the first play."],
  [11,"Auric Script","#ffd185","Flourish","","Guide the light pen","A luminous line winds around itself with a moving pen tip, drawing the eye across a luxury invitation."],
  [11,"Vaulted Hall","#8da6ff","Rib depth","","Look up through the vault","Receding arch sections turn an empty title area into an entryway for an exhibition site."],
  [11,"Carbon Weave","#c6d9ff","Thread width","","Tilt the fabric","Alternating over and under bands pick up a narrow moving reflection for a technical textiles feature."],
  [11,"Frost Branches","#b6f4ff","Branch spread","","Turn the branch tips","Crystalline fronds grow away from the corners to frame seasonal copy without a decorative border asset."],
  [11,"Etched Meridian","#ff8c66","Longitude spread","","Roll the sphere","A cutaway wire globe turns behind a fixed margin, giving a global report a precise geometric motif."],
  [11,"Molten Cove","#ef866e","Tide reach","","Shift the shoreline","Warm contour bands undulate against a cool bay of negative space for a hospitality landing page."],
  [11,"Spectrum Spine","#9dffa6","Bar reach","","Reshape the spectrum","Staggered pillars bend around a travelling crest, translating a music platform’s rhythm into an abstract equaliser."],
  [11,"Quartz Scatter","#9ed6ff","Cut angle","","Rotate the shards","Small refracting facets cast layered coloured shadows across one side of a skincare hero."],
  [11,"Gossamer Loop","#eb96fd","Filament span","","Steer the loop","A twisted veil of hairline filaments turns against a dark backing, echoing fine craftsmanship on a studio homepage."],
  [11,"Mica Mosaic","#ffa98c","Tile separation","","Draw a wave through the tiles","A moving patch of warm translucent tilework outlines the right margin for a design collective introduction."],
  [11,"Turbine Scrollwork","#b7ddff","Vane pitch","","Change the vane angle","A ring of polished rotor blades catches a travelling highlight while a dark centre leaves room for a product silhouette."],
  [11,"Perforated Light","#f7dc9a","Hole diameter","","Move the light source","An illuminated perforated screen projects widening holes onto a dark wall, referencing physical lighting in a venue header."],
  [11,"Ink Tributaries","#93dfcb","Stream spread","","Bend the current","Hundreds of tapering strokes feed a common channel, illustrating a data pipeline on a service landing page."],
  [11,"Architectural Noon","#f7ac67","Shadow length","","Move the sun angle","An arch cut from a warm plaster wall casts a long shadow over shallow stairs, creating a stage for a collection announcement."],
  [12,"Bookmark Fold","#ffba81","Ribbon length","Save story|Story saved","Toggle the bookmark","A textile ribbon slides through a reading tab and folds below its edge, giving a long read a visible saved state."],
  [12,"Listen Switch","#aaebd8","Wave amplitude","Listen|Pause","Toggle the listening state","A play wedge yields to a moving signal trace and pause bars, pairing a podcast action with an unmistakable playback state."],
  [12,"Calendar Tearoff","#f8d78f","Sheet lift","Add event|Added","Toggle the event state","A calendar leaf peels around a pinned top edge to acknowledge an event selection while preserving the original call to action."],
  [12,"Palette Invert","#e4e0ff","Moon sweep","Day mode|Night mode","Toggle the theme preview","An eclipse travels across a button whose surface changes with it, previewing the two theme states directly on the control."],
  [12,"Parcel Seal","#d6ae81","Tape width","Bundle items|Bundled","Toggle the bundle","Two halves of a kraft parcel draw together under a label, making the grouping action feel tangible on a shopping site."],
  [12,"Shuffle Tracks","#caa4ff","Track spread","Shuffle off|Shuffle on","Cross the tracks","Parallel routes braid into crossing arrows so a playlist’s playback order is visible before any audio starts."],
  [12,"Meter Boost","#f3e985","Dial sweep","Standard|Boost","Change power mode","A needle climbs from economy to boost behind an instrument bezel so a device dashboard can show both the mode and the degree of change."],
  [12,"Notice Stack","#ff9ab0","Stack spacing","View updates|Close updates","Expand the alert stack","A stack of notification slips fans open around one label, making the action of revealing more updates spatially clear."],
  [12,"Reveal Key","#a9c5ff","Mask spacing","Show code|Hide code|SAMPLE","Toggle visibility","A row of masking dots lifts away from an editable sample code, showing exactly which field the visibility action affects."],
  [12,"Reading Focus","#e8ce9d","Peripheral fade","Focus on text|Show margins","Toggle reading focus","Marginalia retreats as the central reading line gains contrast, previewing a distraction-free reading preference."],
  [12,"Sync Arcs","#78dec3","Orbit size","Sync off|Sync on","Toggle synchronisation","Two open paths draw into a continuous exchange around a shared centre, identifying synchronisation among nearby settings."],
  [12,"Foldout Plus","#f6a1cc","Extension","More options|Fewer options","Expand or collapse","A circular plus extends into a labelled bar while its vertical arm folds away, coupling disclosure and the next available action."],
  [12,"Route Reversal","#a8daff","Track height","Inbound|Outbound","Swap direction","Two endpoints trade places along separated tracks so transport users can see that both ends of a route have switched."],
  [12,"Frame Fit","#a39cff","Frame spread","Fit to view|Actual size","Toggle the preview size","Four precision corners and a tiny print change scale together, demonstrating the difference between fitting and actual size."],
  [12,"Queue Ticket","#f9cb89","Tear depth","Join queue|Leave queue","Toggle the queue state","A perforated claim stub slides out of a ticket machine to give a waitlist action an unmistakable second state."],
  [12,"Side Panel Tab","#a7d9b9","Drawer width","Open panel|Close panel","Toggle the panel","A handle travels with a small sliding panel to teach the direction of a workspace drawer before users open it."],
  [12,"Quality Steps","#f2b6e7","Step height","Economy|High fidelity","Switch quality level","Increasing signal bars fill from left to right to explain a media quality choice on narrow screens."],
  [12,"Offline Pin","#a3e1fa","Travel","Keep offline|Remove copy","Toggle availability","A file drops into a local tray and becomes a check, identifying offline availability separately from cloud saving."],
  [12,"Pin To Top","#f5aba3","List spacing","Pin item|Unpin item","Toggle pinning","One highlighted row rises through a miniature list, previewing the ordering change behind a pin action."],
  [12,"Loop Toggle","#cded87","Belt speed","Play once|Repeat","Toggle repeat","A travelling bead retraces a bent path that closes when repeat is enabled, helping listeners see when playback will cycle."],
  [13,"Drafting Crosshair","#b5d9ff","Tick pitch","","Move to read canvas coordinates","A precision crosshair projects real coordinates onto short rulers, giving a layout or drawing demo an accurate sense of scale."],
  [13,"Marquee Wheel","#ecfe83","Letter radius","VIEW PROJECT","Move to carry the caption","A rotating caption surrounds an angled arrow and keeps the project action next to the pointer on a portfolio cover."],
  [13,"Echo Locator","#79efc3","Sweep range","","Move to scan the field","A travelling radar sweep lights individual returns at the pointer, offering an exploration cue for a map or location picker."],
  [13,"Koi Guide","#ffb277","Tail length","","Move to guide the fish","A tapered articulated koi follows each turn with its fins a beat behind, making an aquarium or children’s exhibit feel inhabited."],
  [13,"Vine Scribe","#aee885","Leaf span","","Trace a path to grow foliage","Alternating leaves unfurl along the actual pointer stroke, connecting a nursery identity to a visitor’s movement."],
  [13,"Prismatic Pennant","#9fbcff","Sail width","","Sweep to unfold the facets","Alternating triangular faces pivot along the wake to suggest folded reflective material for a fashion or architecture cover."],
  [13,"Ripple Finder","#9eeaff","Bend","","Move to refract the stripes","The pointer locally bends a bank of ruled lines like a liquid lens, drawing attention to an interactive scientific surface."],
  [13,"Silk Suspension","#ecacff","Tension","","Pull the anchor to bend the cords","Suspended cords gather at a single fingertip-sized anchor, making a creative tool’s drag affordance visible from across a page."],
  [13,"Tile Impression","#ffc677","Imprint size","","Sweep across the mosaic","Facets tip and glint under the cursor like embossed metal, turning a surface-finishing sample into a tactile swatch."],
  [13,"Print Loupe","#b2caff","Magnification","DETAIL","Move over the letters","A circular magnifier enlarges the actual underlying word and its registration grid for a type foundry or print process page."],
  [13,"Tailor Stitch","#f7abb8","Seam width","","Draw a seam across the canvas","Parallel dashed seams follow the trace and meet a moving needle, giving a tailoring service a recognisable browsing gesture."],
  [13,"Vector Compass","#80f1dd","Capture radius","","Move to align the bearings","A field of tiny directional needles turns towards the pointer with a distance falloff, visualising influence across a network."],
  [13,"Perforated Type","#e9f588","Hole size","GRAIN","Move to change the halftone","The pointer swells the dot screen within editable type so a campaign word can shift texture while retaining its shape."],
  [13,"Chisel Stroke","#ffd4a1","Nib width","","Sweep to draw with the nib","A fixed nib angle produces broad downstrokes and narrow turns, making a lettering studio’s craft visible in the pointer response."],
  [13,"Colour Split","#ee98fc","Separation","SPECTRUM","Move to separate colour plates","Three offset impressions come back into register at the cursor, inviting visitors to explore the mechanics of colour printing."],
  [13,"Trail Typesetter","#94baff","Letter scale","FOLLOW ME","Move to set the words along your path","A moving baseline spaces individual letters by distance travelled, keeping a short invitation readable through changes in pointer speed."],
  [13,"Contour Probe","#86f4b0","Relief","","Move to raise a summit","Nested survey contours deform around a moving summit, turning a cursor into a small interactive terrain study."],
  [13,"Pressure Keys","#ec9b6a","Travel","","Move to depress the bed of keys","A cluster of solid keys sinks beneath a contact point and springs up behind it, previewing the feel of a hardware product."],
  [13,"Orbiting Frames","#cca5ff","Frame spacing","","Move to pivot the nested frames","Successive rectangular apertures pivot towards a common focus, giving an architectural gallery a sense of moving perspective."],
  [13,"Bezier Pen","#f78e9b","Handle length","","Move to steer the tangent handles","A pen node pulls two adjoining curves while tangent guides rotate together, showing how a smooth vector join is constructed."],
  [14,"Fold Open","#b69cff","Fold angle","Fieldwork|Glacial valleys|Volume 03","Move horizontally to unfold the display","Two hinged displays open from a central gutter to show how an editorial spread adapts to a foldable screen."],
  [14,"Training Watch","#d4ef79","Ring weight","Intervals|04:32|Running","Move to advance the activity rings","A workout timer sits inside layered progress rings with a crown and perforated sport strap, staging fitness software on the wrist."],
  [14,"Reader Ink","#ddd3bd","Page curl","Between tides|Chapter seven|R. Moore","Sweep across the page to lift a corner","A warm monochrome display with a turning leaf gives ebook designers a paper-like reading preview."],
  [14,"Car Console","#87dbee","Road curvature","North pass|24 km|Drive","Steer the route left or right","A winding route advances between twin gauges so a navigation team can show an interface at dashboard scale."],
  [14,"Pocket Console","#ffa28c","Jump height","Little dune|Stage 03|780","Move upwards to jump","A miniature platform course scrolls between tactile controls, helping a game studio stage its own handheld trailer still."],
  [14,"Till Receipt","#93e6bf","Receipt travel","Studio shop|Order 037|Paid","Move down to print the receipt","A printed receipt emerges beneath the payment display, tying a checkout confirmation to its physical counterpart."],
  [14,"Smart Mirror","#f3b6a4","Reflection","08:24|Tuesday|18°","Move across the glass to steer the reflection","A soft moving light crosses essential information on an arched mirror, letting homeware teams preview ambient displays."],
  [14,"Photo Loupe","#fad485","Magnification","Archive|Iceland|Frame 16","Move to magnify the photograph","A circular lens follows a portfolio image on a landscape tablet, showing full framing and crop detail together."],
  [14,"Music Wheel","#98baf9","Scrub range","Shallows|Sable Coast|Live session","Rotate the click wheel with horizontal motion","A rotating thumb wheel scrubs a waveform on a pocket music player, giving an album launch a nostalgic interaction."],
  [14,"Twin Campaign","#f0aade","Panel spacing","Anew|Spring season|New arrivals","Pull the two displays apart","Two tilted phones expose complementary campaign artwork, allowing merchandisers to check two mobile creative directions at once."],
  [14,"Stream Desk","#f09587","Mixer height","Studio four|Live room|Edit suite","Move to ride the audio meters","A broadcast monitor and illuminated mixing deck make level changes visible while keeping the programme feed legible."],
  [14,"Desk Signage","#ade2cd","Ticker speed","Platform four|Eastbound|09:48","Move to accelerate the information line","A station departure card moves across a long LED housing, giving signage designers a realistic wide-format test."],
  [14,"Tablet Canvas","#ffc6a3","Brush reach","Ink lab|Paper 04|Brush","Trace a stroke across the tablet","A stylus follows a painted path on a drawing tablet, connecting tool position with mark-making in a creative app."],
  [14,"Wrist Handoff","#a0c1f5","Transfer range","Wayfinder|On foot|West gate","Move to relay the marker between screens","A shared waypoint travels from a phone map to a watch, illustrating the handoff between companion apps."],
  [14,"Camera Finder","#adf4af","Focus size","Coastline|24 mm|1 / 250","Move the focus box over the viewfinder","A moving focus reticle on a camera back lets photographers storyboard an autofocus demo using their own shot."],
  [14,"Pocket Translator","#a1c5fc","Voice amplitude","Hello|Bonjour|Conversation","Sweep across the two microphones","Opposed speech traces move through a dual-language handset to communicate translation direction across a table."],
  [14,"Portable Cinema","#dfb885","Screen lift","Westward|A short film|03:14","Move vertically to unroll the screen","A miniature projector throws a beam onto a retracting cinema screen, presenting an independent film still as a screening."],
  [14,"Weather Station","#90d9ea","Wind speed","Marine forecast|16°|Southwest","Move to steer drifting weather fronts","A segmented temperature panel and animated wind indicator give a weather service a compact bedside-device preview."],
  [14,"Code Pair","#88e1bc","Window offset","Workspace|Source|Preview","Move to expand the preview pane","An adjustable divider trades space between an editor and a running preview, demonstrating responsive development tools."],
  [14,"Patent Display","#d5bdff","Layer depth","Signal|Display assembly|OLED","Move upwards to separate the layers","Glass, display and machined frame fan into an exploded assembly so a hardware team can explain screen construction."],
  [15,"Fan Imprint","#ff9560","Opening arc","Folio","Move to open the fan","Pages fan out from a common hinge and settle above an imprint name, giving a publisher’s credits a gesture borrowed from opening a book."],
  [15,"Quarry Cut","#e6cdaa","Facet spread","Quarry","Move to separate the facets","A stone monolith separates into planes along its natural diagonals, turning an architecture practice’s mark into a tiny exploded model."],
  [15,"Signal Relay","#93ebff","Signal reach","Relay","Move to tune the bands","Successive signal bars rise towards a central tower while an impulse crosses their base, linking a podcast network’s identity to transmission."],
  [15,"Botanic Press","#c8e38b","Petal spread","Camellia","Move to unfold the blossom","A flower opens with a stagger between its inner and outer petals, creating a quiet signature for a botanical skincare line."],
  [15,"Crossing Tape","#fa765c","Slip","Interlace","Move to pull the ribbons together","Two folded stripes slide into an interlocking weave, giving a collaborative design practice an animated account of how its partners fit together."],
  [15,"Magnetic North","#f0dd88","Needle travel","Azimuth","Move to steer the needle","A kite-shaped needle seeks a bearing between fixed survey ticks, making a wayfinding studio’s logo point in the visitor’s direction."],
  [15,"Night Transit","#b4a2ff","Occlusion","Umbra","Move the eclipse across the mark","A shadow passes over a luminous ring and briefly exposes its contour, creating an astronomy title sting with an identifiable silhouette."],
  [15,"Rail Stamp","#efb7ad","Compression","Pressroom","Move to compress the stamp","An ink impression spreads sideways under a descending stamp head, giving a print shop a physical end to its wordmark animation."],
  [15,"Prism Return","#96d9f2","Dispersion","Refraction","Move to split the beam","Light enters a triangular prism and leaves in separated rays, giving an optics exhibition a precise entrance cue for its own image."],
  [15,"Arch Riser","#f5cd93","Arch height","Portico","Move to lift the arches","Nested archways rise from a shared plinth in perspective order to introduce an architectural tour with a sense of arrival."],
  [15,"Dot Foundry","#e2ff78","Scatter","Raster","Move to draw points into the grid","Type specimen dots pull into an orderly diamond from distinct trajectories, giving a digital foundry an identifiable pixel signature."],
  [15,"Ferry Crossing","#79c9ef","Wave height","Crosswater","Move to raise the waterline","A vessel emerges from a moving tide and settles on its reflection, tying a ferry operator’s mark to the harbour the site serves."],
  [15,"Fold Compass","#ffa58b","Fold angle","Crease","Move to unfold the wings","A folded paper crane opens from two triangular creases, giving an origami workshop’s booking page a compact demonstration of the craft."],
  [15,"Plotter Pass","#9bf3be","Plotter reach","Plotline","Move to trace the mark","A cutting head follows a technical line from node to node, letting a fabrication studio reveal its identity through its manufacturing process."],
  [15,"Parallel Paths","#f09ac9","Route spread","Alongside","Move to bring the routes together","Separated lanes bend through opposing turns to meet on a common heading, illustrating a mobility partner’s promise of connected journeys."],
  [15,"Spin Inlay","#a793ff","Blade turn","Torque","Move to rotate the blades","A turbine resolves into a six-blade rosette as a bearing seats at its centre, giving a hardware maker a recognisable mechanical signature."],
  [15,"High Tide Seal","#96f0e0","Seal radius","Neap","Move to roll the seal","A rolling medallion enclosing a breaking wave settles between two registration lines, introducing a coastal food label like a quality stamp."],
  [15,"Silk Unwind","#ffbb75","Curl radius","Filament","Move to relax the loops","A continuous thread draws a looping monogram between two thread ends, displaying a textile label’s emphasis on a continuous fibre."],
  [15,"Lockstep Mark","#a3b8ff","Travel","Keyway","Move to close the brackets","Opposing brackets click together around a small diamond, making a security product’s lockup read as a deliberate change of state."],
  [15,"Radiant Crown","#ffdb74","Ray length","Sunward","Move to bring up the sun","A morning disc rises into an expanding crown of rays, giving a solar collective’s site a small repeatable sunrise introduction."],
  [16,"Capability Radar","#90dccd","Grid density","Skills assessment|84,60,88,55,77,92|Craft,Research,Code,Testing,Writing,Design|%","Select an axis below","A polygon traces six competencies against a common scale and isolates one spoke for a focused development conversation."],
  [16,"Budget Mosaic","#dfa5f2","Tile inset","Studio budget|48,22,16,9,5|People,Space,Tools,Travel,Other|k","Select a cost centre below","A partitioned rectangle turns spending into directly comparable areas, with exact amounts for narrow categories."],
  [16,"Distance Pins","#f6c182","Pin radius","Distance by stage|18,37,26,41,19,28|Bay,Ridge,Loch,Pass,Glen,Cape|km","Inspect a stage below","Thin stems and broad heads keep route distances readable without covering the scale behind them."],
  [16,"Net Sentiment","#98cbff","Bar thickness","Change in sentiment|12,-8,19,6,-13,11|Mon,Tue,Wed,Thu,Fri,Sat|pt","Inspect a daily change","A diverging plot extends left for losses and right for gains, preserving the sign when colour perception varies."],
  [16,"Run Total","#8ed8bf","Area fill","Registrations to date|110,162,91,240,287,113|Jan,Feb,Mar,Apr,May,Jun","Select a month for its cumulative total","A filled staircase accumulates registrations at each reporting date, separating discrete updates from continuous estimates."],
  [16,"Seat Distribution","#ffa690","Segment gap","Council seats|39,22,13,7,4|Civic,Green,Union,Local,Other","Choose a group for its share of seats","A segmented semicircle presents a coalition at a glance while a central readout gives the exact selected share."],
  [16,"Wind Rose","#a5d7f6","Petal width","Wind by direction|19,7,13,23,9,16|N,NE,SE,S,SW,NW|km/h","Select a bearing for wind speed","Radial bars extend from a common centre at measured bearings to highlight the strongest incoming wind."],
  [16,"Plan And Actual","#becbff","Marker size","Monthly production|132,151,143,114,148|Feb,Mar,Apr,May,Jun|kg|127,129,149,125,161","Select a month to compare with its target","Joined markers show the distance between plan and actual output with the shortfall visible in either direction."],
  [16,"Session Clocks","#8ce9ce","Track width","Session completion|92,61,84,73|Setup,Explore,Practice,Review|%","Choose a session for the completion rate","Separated clock faces show completion on a consistent percentage scale so course designers can identify drop-off."],
  [16,"Unit Census","#f2d486","Dot size","Orchard census|31,19,17,12,8|Apple,Pear,Plum,Fig,Cherry","Select a species to isolate its trees","A counted dot plot uses one mark per tree for small inventories and keeps the exact counts in its legend."],
  [16,"Effort Return","#c6a6f6","Point size","Projects by effort and reach|720,480,260,520,850|Brand,Launch,Shop,Email,App|views|64,21,15,43,85","Choose a project to compare hours with reach","A two-axis scatterplot distinguishes high reach from high effort and exposes both measurements for each project."],
  [16,"Quota Tracks","#ffac89","Ring weight","Sales against quota|135,84,106,79|West,North,South,East|%","Select a territory for its quota","Concentric arcs share a start line and a distinct second pass marks teams that exceed their quota."],
  [16,"Density Bins","#9ccaff","Histogram height","Response times|11,24,41,31,22,9,4|0–1s,1–2s,2–3s,3–4s,4–5s,5–6s,6–7s","Pick a time interval for its request count","Touching bars express equal-duration bins and a moving highlight isolates the latency tail for a service report."],
  [16,"Position Shift","#ace0c1","Line weight","Weekly rankings|2,1,4,3,5|Orca,Crane,Swift,Fox,Lynx|rank|4,2,1,5,3","Select a team to trace its changing rank","Two ranked lists and curved links make a leaderboard reshuffle traceable even when paths cross."],
  [16,"Share Stream","#e0b5fe","Ribbon separation","Traffic mix|38,26,23,13|Direct,Events,Search,Social|%|22,43,27,8","Choose a source to compare its share across two periods","Ribbons connect two normalised stacks to show how the traffic mix shifts while preserving the total at each end."],
  [16,"Span Windows","#ffc488","Interval width","Production schedule|5,9,11,15,18|Concept,Design,Build,Test,Launch|day|1,4,6,10,15","Pick a phase to inspect its time window","A time-span chart exposes overlaps between work phases using a shared day axis and explicit endpoints."],
  [16,"Portfolio Bubbles","#a4d3f6","Bubble spacing","Fund allocation|55,28,16,8,6|Equity,Bonds,Cash,Land,Other|k","Select an asset class for its allocation","Area-proportional circles sit on a shared baseline to turn a portfolio summary into an inspectable composition."],
  [16,"Percentile Stair","#f2adcc","Line thickness","Delivery percentile|8,11,14,19,29|P10,P25,P50,P75,P90|min","Select a percentile to read the delivery time","Named percentile points climb from best case to slow tail, exposing service variation beyond an average."],
  [16,"Cost Balance","#b8d887","Column width","Monthly cash flow|184,212,225,179,260|Mar,Apr,May,Jun,Jul|k|110,144,137,148,162","Choose a month to see income minus costs","A common baseline separates cash in from cash out, with a signed balance calculated for the selected month."],
  [16,"Volume Ribbon","#b7c1ff","Ribbon opacity","Weekly low and high|69,87,63,61,76,94,81|Mon,Tue,Wed,Thu,Fri,Sat,Sun|dB|34,32,28,37,41,36,29","Select a day to compare peak and quiet levels","A shaded envelope connects low and high sound readings so venue managers can compare both peaks and daily spread."],
  [17,"Alpine Relief","#afdcab","Elevation","","Move to look across the passes","Three overlapping ridgelines shift at different speeds, giving travel pages a sense of distance as the next section approaches."],
  [17,"Satin Hem","#e8a2ca","Pleat width","","Move along the pleats","A narrow strip of pleated fabric catches light between folds, separating fashion collections with the same texture as the garments."],
  [17,"Wire Bridge","#8fb3ff","Cable sag","","Move to change tension","Suspension cables bow between two slender pylons, turning a civil engineering section break into a working silhouette."],
  [17,"Eclipse Chain","#ffd17e","Occlusion","","Move the shadow along the row","A procession of crescents passes through different phases, marking time between chapters of an astronomy feature."],
  [17,"Paper Fringe","#ff8255","Fringe depth","","Move over the cut strips","Cut strips kick out individually beneath a single binding, introducing the next craft workshop with the movement of a paper fringe."],
  [17,"Sound Ribbon","#91eccf","Loudness","","Move to shift the beat","A narrow ribbon widens around travelling audio peaks, giving a label a quiet separator between artist playlists."],
  [17,"Rail Junction","#c6abff","Lane spacing","","Move to switch tracks","Three coloured transit routes cross through a shared stop, connecting two parts of a city guide with a readable map motif."],
  [17,"Wheat Border","#ecc77b","Wind strength","","Move to bend the stems","Seed heads lean across a planted edge in a travelling gust, separating farm produce from its provenance story."],
  [17,"Mechanical Teeth","#bfd1ec","Tooth depth","","Move to slide the rack","An animated toothed rack meshes with a pinion on a contrasting field, giving a maker’s technical page a small working mechanism."],
  [17,"Beacon Chain","#fc9874","Signal width","","Move the light between beacons","Dots on a low horizon pass a light from one station to the next, linking sections of a network rollout story."],
  [17,"Contour Stitch","#8dd9fb","Contour spacing","","Move to shift the contour centre","A family of finely spaced contours gathers around a moving hill, creating a map-like pause between survey findings."],
  [17,"Kite Festival","#ff94aa","String reach","","Move to steer the kites","Small paper kites lift from a shared string between sections, carrying a family festival’s colour code into its programme."],
  [17,"Falling Facets","#d1b8ff","Facet depth","","Move to tilt the facets","Triangular faces descend at different angles to form a shifting crystal edge, separating mineral specimens from their descriptions."],
  [17,"Harbour Wake","#85eeef","Wake angle","","Move to steer the vessel","A small craft leaves divergent ripples across a horizontal route, guiding the eye from one portion of a coastal itinerary to the next."],
  [17,"Ribbon Splice","#fdaa76","Twist depth","","Move along the ribbon","A flat ribbon flips to expose its darker reverse, marking a change of subject on a design case study without a hard cut."],
  [17,"Spring Tide Pools","#82c9ff","Bubble reach","","Move to displace the bubbles","Small rings escape from pooled hollows in the waterline, helping a drinks brand separate flavour information from serving ideas."],
  [17,"Fabric Selvedge","#f2c392","Thread density","","Move across the weave","Alternating over-and-under yarns slide into place along a narrow selvedge, giving a textile catalogue a reusable woven rule."],
  [17,"Comet Passage","#c0c4ff","Tail spread","","Move to steer the crossing","A fan of tapered paths converges at a bright comet head, guiding a science reader through a long break between chapters."],
  [17,"Window Arcade","#ffd397","Arch clearance","","Move the light across the arches","A lit arcade frames the next section through successive openings, extending the silhouette of a gallery building into its exhibition list."],
  [17,"Survey Datum","#a8e181","Marker height","","Move the measuring cursor","A ruler and a moving elevation staff meet on a surveyed line, giving an engineering report a precise change of scale between charts."],
  [18,"Estuary Almanac","#76e5df","Tidal range","Tide times|Estuary|A field guide to the coast|COASTAL SURVEY   /   08","Move to shift the tide, then open the tide guide","Moving waterlines against a stationary sun let a coastal publisher signal tide information before visitors read the guide."],
  [18,"Carbon Editions","#ff643b","Ink offset","Browse editions|CARBON|Books for looking closer|INDEPENDENT PRESS","Move across the covers to separate the inks","Offset ink plates slide over a stack of book covers, turning a small press catalogue into a sample of its print craft."],
  [18,"Pith Tea House","#ffc449","Citrus cut","See the blends|Pith|A little more zest.|LOOSE LEAF  /  SMALL BATCH","Move to fan the fruit slices","Rotating citrus cross-sections expose the ingredients of a tea blend while the collection link stays still."],
  [18,"Lintel Works","#d69f70","Cantilever","Selected spaces|Lintel|Architecture in section|STUDIO   /   BUILT WORK","Move across the elevations","Sliding floor plates reveal the gaps between storeys, giving an architecture practice a portfolio opener that demonstrates its approach to light."],
  [18,"Night Shift Radio","#dd94ff","Signal width","Programme|Night Shift|Radio after hours|LIVE SESSIONS   /   FM","Move along the spectrum","A travelling band of light picks out individual sound bars so a station identity doubles as a cue to find its programme."],
  [18,"Minute Hand","#98b6ff","Dial depth","View collection|Minute|Time, quietly kept.|INSTRUMENTS   /   SERIES ONE","Move the pointer to set the long hand","A floating dial responds to precise pointer angles, demonstrating the fine movement at the heart of a watch collection."],
  [18,"Draft Cycling","#dbff47","Slipstream","Explore the kit|DRAFT|Built to break away|CYCLING   /   RACEWEAR","Move to bend the slipstream","Speed stripes peel around a spinning wheel and give a racewear launch a sense of acceleration without moving the call to action."],
  [18,"Fired Earth Studio","#cd805e","Vessel belly","Studio pieces|Fired Earth|Objects made by hand|STONEWARE   /   COLLECTION","Move to reshape the clay","A vessel silhouette expands beneath fine turning lines, inviting buyers to explore the small variations in handmade pottery."],
  [18,"Loopline Transit","#ff735a","Track radius","Explore routes|Loopline|The city in reach.|METRO   /   CITY NETWORK","Move between the tracks","Moving train lights on connected route lines turn an abstract transport mark into a preview of a journey planner."],
  [18,"Reverb Refills","#abdf94","Fill level","How it works|Reverb|Bring the bottle back.|REFILL   /   REUSE","Move vertically to change the fill","Liquid rises inside a reusable container as a reminder of how a refill service works before customers open its instructions."],
  [18,"Windborne School","#ffae9a","Tail sweep","Find a lesson|Windborne|Learn to fly the wind.|COASTAL KITE SCHOOL","Move to steer the kite","A kite pulls a curving line towards the pointer, letting prospective students feel the steering idea from the first screen."],
  [18,"Blue Forest","#72d4a4","Current","Field reports|Blue Forest|Restoring the kelp coast|MARINE RESEARCH","Move to steer the current","Swaying fronds at different depths establish the habitat of a marine restoration project around a route into field reports."],
  [18,"Dialled Coffee","#da6339","Swirl","Shop the roast|Dialled|Fresh from the drum.|COFFEE   /   ROASTERY","Move to change the crema spiral","A top-down espresso cup reveals ripples of crema, giving a roaster a sensory product introduction using only drawn colour and motion."],
  [18,"Twin Lens Atelier","#97d4fd","Lens spread","Find your pair|Twin Lens|Frames with a point of view.|OPTICAL ATELIER","Sweep the lens highlights","Two lenses magnify a moving stripe pattern and show an optical retailer’s product benefit directly in its masthead."],
  [18,"Traverse Club","#ff592e","Slope depth","Trail notes|Traverse|Above the tree line|ALPINE CLUB   /   WINTER","Move to shift the ridgeline","Successive mountain silhouettes drift at different speeds to place a trail guide in the landscape it describes."],
  [18,"Helio Grid","#ffba38","Panel tilt","See installations|Helio|Put sunlight to work.|LOCAL SOLAR","Move between the panel rows","A diagonal light sweep catches a field of tilted photovoltaic panels, connecting an installer’s identity with the hardware on its projects page."],
  [18,"Kern Foundry","#deff82","Side bearings","See specimens|Kern|Type with character|DIGITAL FOUNDRY|Ag","Move to space the letterforms","A pair of editable type specimens moves between measured side bearings, helping a foundry introduce spacing as part of its design."],
  [18,"Selvedge Mill","#ba4565","Weave pitch","Browse cloth|Selvedge|Woven close to home.|TEXTILE MILL","Move to part the warp threads","A moving over-under weave gives a mill a recognisable material signature and helps shoppers anticipate the cloth selection."],
  [18,"Cut Stem","#ef83ae","Petal opening","Seasonal cuts|Cut Stem|Flowers for right now.|GARDEN   /   FLORIST","Move to open the petals","A layered bloom opens one ring of petals at a time, letting a florist introduce a seasonal selection with a living mark."],
  [18,"Bright Tank","#f8ac48","Carbonation","Current pours|BRIGHT TANK|Small batches. Tall tales.|INDEPENDENT BREWERY","Move to agitate the bubbles","Bubbles rise through a cutaway pint beneath a steady foam line, framing a brewery’s rotating tap list in its own product."],
  [19,"Seasonal Menu","#e7b688","Portion spread","Roots|Greens|Citrus|At the table|Beetroot, rye & dill|Sorrel, pea & fennel|Orange, honey & mint","Choose a course","Selecting a course recomposes a plated illustration alongside editable ingredient notes, giving a restaurant a compact tasting menu."],
  [19,"Venue Floorplan","#8de2cc","Room glow","Studio|Atrium|Garden|Find your space|Workshops for 24|Talks for 120|Receptions for 60","Choose a room to highlight it","A floorplan lights up the selected room and surfaces its capacity, connecting venue hire details to real spatial choices."],
  [19,"Shipping Zones","#99c6ff","Route arc","Local|National|Overseas|Delivery options|Bike courier · Today|Rail freight · 2 days|Air mail · 5 days","Select a delivery region","A moving package traces progressively longer routes across a map to clarify the difference between delivery zones."],
  [19,"Curriculum Path","#d6ed7b","Track rise","Observe|Prototype|Present|Design in practice|01   Research in the field|02   Build a working model|03   Public critique","Choose a learning stage","A stepped track joins three course stages while the selected one reveals its project brief, so visitors can inspect the learning sequence."],
  [19,"Hotel Suites","#f5b58c","View depth","Canopy|Dunes|Harbour|Stay a little longer|Forest view · Sleeps two|Sand terrace · Sleeps four|Bay window · Sleeps three","Select a suite to change the view","Three room choices change an animated window view and occupancy details to help hotel guests compare stays."],
  [19,"Service Radius","#9fdaf4","Ring spacing","Express|Standard|Regional|Where we collect|Central district · 2 hours|Outer boroughs · Same day|Nearby towns · Next day","Choose a collection area","Selectable service rings show how collection times change with distance without requiring an address first."],
  [19,"Archive Decades","#ff9362","Print rotation","1980s|1990s|2000s|Design archive|Postmodern print|Digital experiments|Independent web","Choose a decade","An archive shelf swaps its period artwork as visitors move between decades, helping a museum organise a densely populated collection."],
  [19,"Energy Tariffs","#b1e0a9","Peak height","Morning|Afternoon|Night|When to charge|06–11    Peak|11–18    Standard|22–06    Off peak","Compare time windows","A moving consumption silhouette puts the selected tariff window in context for households planning an overnight charge."],
  [19,"Artist Residency","#ffafc1","Fan angle","Ceramics|Print|Sound|Open studios|Kiln room · Tuesday|Edition room · Thursday|Listening room · Friday","Select a resident discipline","Three overlapping workshop posters fan towards the chosen discipline and pair its artwork with a visit date."],
  [19,"Outreach Projects","#ece2a7","Cluster size","Water|Food|Shelter|On the ground|Repairing wells in six villages|Growing school gardens|Rebuilding family homes","Select a project to see its focus","A field of marks assembles into a project-specific silhouette so a charity can introduce its three priorities without ranking their worth."],
  [19,"Clinic Journey","#b6b7ff","Connector bend","Arrival|Consultation|Aftercare|Your first visit|Check in at reception|Meet your care team|Take home a plan","Choose a stage of the visit","A curved path through three appointment stages lets patients preview unfamiliar steps in their first visit."],
  [19,"Material Passport","#d9bf9f","Sample relief","Source|Make|Return|Trace this chair|Oak from a managed woodland|Joined without glue|Repairable at our workshop","Choose a lifecycle stage","A chair separates into its constituent parts as people inspect sourcing, assembly and repair in one product section."],
  [19,"Podcast Seasons","#e59cff","Groove amplitude","One|Two|Three|Field recordings|City roofs · 8 episodes|Salt marsh · 6 episodes|Deep forest · 9 episodes","Choose a season","A moving record carries a different waveform for each series, helping listeners match a season to its subject before playback."],
  [19,"Travel Itinerary","#a5dae2","Journey bend","London|Paris|Venice|By night train|Depart St Pancras|Dinner by the Seine|Arrive at the lagoon","Choose a stop","A sleeper train moves along a winding route between selectable stops, pairing each city with the next event in the itinerary."],
  [19,"Craft Process","#ffbc80","Stage detail","Sketch|Cut|Fold|How a shade takes shape|Find the profile|Score the sheet|Form the pleats","Choose a making step","Switching from measured outlines to a folded lampshade helps a maker explain how raw material becomes a finished piece."],
  [19,"Team Disciplines","#87d6ba","Orbit reach","Research|Design|Delivery|Meet the practice|Interviews and usability|Identity and systems|Prototyping and engineering","Choose a team","Three interactive clusters connect related skills around a central hub, letting an agency explain who contributes at each stage."],
  [19,"Bakery Collection","#f7ca77","Tray spacing","Dawn|Midday|Evening|From the oven|07.00 · Sourdough|12.00 · Seed rolls|17.00 · Baguettes","Choose a bake time","A bread tray changes its shape and arrangement with each bake time, letting customers plan a pickup around the fresh batch."],
  [19,"Membership Benefits","#9faaff","Card separation","Reader|Patron|Founder|Support the journal|Digital back catalogue|Four print editions|Annual studio visit","Choose a membership","A stack of membership cards expands to highlight the selected benefit so supporters can see what each commitment unlocks."],
  [19,"Product Roadtest","#eefe5f","Trail length","Asphalt|Gravel|Snow|Tested outside|Fast on city streets|Stable on loose stone|Traction in cold weather","Choose a surface","A rolling tyre meets three animated surfaces, helping a cycling shop describe handling through the terrain riders recognise."],
  [19,"Museum Levels","#ec977c","Floor separation","Ground|First|Second|Inside the museum|Reception and bookshop|Modern collection|Temporary exhibitions","Choose a floor to illuminate it","An exploded stack of floor plates highlights the selected gallery and helps visitors plan a museum visit before arrival."],
  [20,"Specimen Card","#e2ed9a","Crop size","Fine|Medium|Bold|Type study|Folio|Letterform 01|Aa","Choose a weight","An enlarged moving crop exposes the stem width of a selected glyph, helping typographers compare weights before using a font."],
  [20,"Recipe Yield","#f4b48d","Bowl size","2 portions|4 portions|6 portions|Bread dough|250 g flour   ·   160 ml water|500 g flour   ·   320 ml water|750 g flour   ·   480 ml water","Choose a serving size","Adding bowls with each selection ties editable ingredient quantities directly to a recipe yield."],
  [20,"Care Calendar","#73d3ab","Leaf spread","Light|Water|Soil|Calathea|Filtered morning light|Keep the soil just damp|Peat free, well drained","Choose a care topic","A plant responds with light, rain or a soil cutaway as shoppers switch between three care instructions."],
  [20,"Listening Notes","#fdbd66","Trace height","Opening|Chorus|Coda|Listening notes|Muted piano enters|Three voices in unison|A long tape fade","Select a passage","A marker selects the matching region of a drawn waveform and explains the passage for listeners reading a track analysis."],
  [20,"Illustrated Glossary","#b3acf9","Curve height","Attack|Sustain|Release|Sound glossary|Time to the first peak|Level while held|Fade after the key lifts","Choose a term","A highlighted envelope segment connects each synthesis term to the part of the sound it controls."],
  [20,"Evidence Quote","#84d9ee","Margin notes","Finding|Method|Source|Research notebook|More shade keeps streets cooler.|Twelve street pairs at midday.|Neighbourhood survey, August.","Select a note","A margin marker ties an editorial claim to its supporting method and source in the same reading space."],
  [20,"Trail Profile","#facc7b","Vertical relief","Meadow|Ridge|Summit|Hike profile|1.2 km   ·   Easy start|3.5 km   ·   Steep steps|5.0 km   ·   Viewpoint","Choose a landmark","A height marker travels over an illustrated ascent so walkers can connect a distance note with its slope."],
  [20,"Cinema Seat Guide","#f597b5","Row fan","Front|Centre|Rear|Screen one|Immersive close view|Balanced sightlines|Near the aisle exits","Choose a seating zone","Changing the highlighted arc of seats connects seating guidance with a small floor plan before a visitor books."],
  [20,"Ingredient Layers","#b8e699","Layer spacing","Base|Filling|Garnish|Inside the bowl|Toasted black rice|Carrot and ginger|Pea shoots and lime","Choose an ingredient layer","An exploded bowl isolates base, filling and garnish for diners who want to check what sits beneath the top layer."],
  [20,"Pattern Key","#fca395","Repeat size","Stripe|Check|Dot|Pattern sample|Yarn dyed twill|Brushed cotton|Printed linen","Choose a swatch","A moving fabric sample changes both repeat and pattern, giving catalogue readers a close inspection of three finishes."],
  [20,"Service Hours","#8ddad2","Dial radius","London|New York|Tokyo|Studio overlap|09–12 GMT|04–07 EST|18–21 JST","Choose a location","A marked clock sector pairs the same shared hours with three local readings for distributed teams."],
  [20,"Changelog Diff","#91dbae","Highlight sweep","Added|Changed|Fixed|Release 2.8|Offline saves|Faster previews|Restored draft titles","Choose a release category","A line marker lands on the selected type of change, helping customers skim a technical release without reading a long feed."],
  [20,"Travel Allowance","#b2d8ff","Bag spacing","Personal|Cabin|Checked|Baggage guide|40 × 30 × 15 cm|55 × 40 × 20 cm|75 × 50 × 30 cm","Choose a luggage type","A scale drawing grows with the selected luggage class so travellers can compare physical size alongside exact dimensions."],
  [20,"Drawing Detail","#eead96","Magnification","Joint|Edge|Foot|Workshop drawing|Mortise and tenon|Rounded oak profile|Replaceable felt pad","Choose a construction detail","A moving loupe on a technical illustration connects a furniture specification to its location on the object."],
  [20,"Editors Picks","#b4a5fa","Spine width","Land|Water|Sky|On our shelf|A walk through granite|The estuary diaries|Reading clouds","Choose a title","A selected book lifts out of a compact shelf and reveals its title, making a three-item reading list easy to explore."],
  [20,"Commute Card","#efef84","Lane spacing","Walk|Cycle|Tram|To the gallery|18 min from the park|7 min via the bridge|4 min from Central","Choose a travel mode","Three differently paced travellers move along lanes between common endpoints so visitors can weigh travel options quickly."],
  [20,"Light Study","#feaa76","Shadow length","Dawn|Noon|Dusk|Window light|East facing terrace|Overhead skylight|West facing lounge","Choose a time of day","A cast shadow changes direction inside a miniature room, linking a property description to the times each space gets light."],
  [20,"Cutaway Caption","#83bcff","Orbit size","Core|Mantle|Crust|Inside the Earth|Iron and nickel|Slowly flowing rock|Thin outer shell","Choose a planetary layer","A cross-section pulls attention to the selected material and puts a science caption next to its exact layer."],
  [20,"Attribution Map","#e0c3a6","Leader offset","Photo|Styling|Set|In the frame|Luca North|Asha Cole|Ember Objects","Select a contributor","Leader lines point from a still life to individual creative credits so a portfolio can acknowledge contributors in context."],
  [20,"Training Interval","#f77c6a","Track width","Warm up|Work|Recover|Interval set|5 min   ·   Easy pace|60 sec   ·   Strong pace|90 sec   ·   Walk","Choose a training phase","An animated track isolates the intended intensity of each workout phase so the plan stays readable before a timer starts."],
  [23,"Constructivist Signal","#ff4329","Wedge angle","SIGNAL","Pivot the loudspeaker","A diagonal headline projects from a cut-paper loudspeaker, making a festival announcement feel like a printed call to action."],
  [23,"Marbled Endpaper","#f0cd82","Comb depth","","Comb the colours","Hand-combed bands nest into feather shapes for a bookshop or stationery page that evokes traditional binding papers."],
  [23,"Woodblock Crest","#96c9df","Wave height","","Lift the swell","Carved-looking foam flecks peel away from stacked waves, framing a distant mountain on an ocean conservation cover."],
  [23,"Calder Balance","#f56846","Arm reach","","Nudge the mobile","Unequal paper weights swing from nested pivots, illustrating balance on an interactive sculpture programme."],
  [23,"Chromatic Offset","#f65abd","Registration drift","AFTER","Misalign the plates","Two colour plates slide past a dark key impression, exposing a print registration effect for a music night poster."],
  [23,"Bargello Flame","#f1a763","Stitch height","","Move through the pattern","Stepped stitches create undulating flames with thread highlights, suggesting a woven sample for an interiors collection."],
  [23,"Monumental Type","#def752","Slab width","WORK","Pull the overprint","A compressed title moves against monumental slanted blocks, providing an unmistakable masthead for an industrial portfolio."],
  [23,"Newspaper Cutup","#f2b945","Cut angle","OPEN|STUDIO","Scatter the fragments","Torn columns and tilted strips of headline type create an independent arts publication cover with editable display lines."],
  [23,"Enamel Inlay","#4ed0ae","Petal curve","","Turn the enamel","Gold outlines surround individually shaded enamel cells, translating a jewellery technique into a moving medallion."],
  [23,"Field Notebook","#6c9b4b","Leaf length","HERBARIUM","Turn the specimen","A botanical study unfolds beside a measured title strip for a natural products catalogue."],
  [23,"Colour Field","#c74c41","Band height","","Shift the pigments","Feathered blocks of suspended colour move against a canvas ground, offering a quiet opening for gallery essays."],
  [23,"Gouache Still Life","#eca349","Pitcher width","","Move the tabletop light","A cutout pitcher, a bowl of fruit and angled shadows give a food journal a painted editorial still life."],
  [23,"Screenprint Hills","#ffc864","Ink overlap","","Pull the layers apart","Transparent ridges overlap a grainy sun, turning three printing plates into a compact outdoor campaign poster."],
  [23,"Radial Letterpress","#f78447","Impression radius","PRESS","Rotate the impression","A toothed seal and pressed circular wordmark make an editable edition stamp for a small press."],
  [23,"Charcoal Measure","#8b6f5f","Hatch density","","Change the lighting","Uneven pencil hatching wraps a sphere on measured construction lines, illustrating a drawing class without photography."],
  [23,"Isometric Pavement","#5adaa9","Block lift","","Raise the paving","Three-colour blocks rise in a wave across an isometric pavement, evoking architectural model making for a spatial studio."],
  [23,"Cut Glass Window","#5abbd1","Lead spacing","","Move the transmitted light","Lead strips outline jewel-like panes around a glowing central rosette for a craft exhibition entrance."],
  [23,"Jazz Record Sleeve","#eb7143","Groove width","SIDE A|Quartet","Spin the pressing","Fine rotating grooves slide out from behind a bold typographic sleeve, giving an independent record label a physical release card."],
  [23,"Kinetic Stencil","#a5de47","Bridge width","SHIFT","Move the stencil cuts","A grid of open stencil bridges crosses an oversized word, producing a legible moving title for a streetwear drop."],
  [23,"Ceramic Orbit","#5789d0","Brush width","","Turn the painted plate","A spinning rim of brushstroke arcs surrounds a handmade central bloom, suggesting a decorated ceramic collection."],
  [24,"Rolling Cycloid","#ffa17c","Tracer reach","","Move to change the rolling radius","A luminous pen rides a rolling wheel and leaves its exact curve behind, linking circular motion and linear travel for a mechanics lesson."],
  [24,"Escapement Train","#efc678","Tooth length","","Move to shift the drive phase","Three meshed wheels counterrotate at tooth-count ratios, giving a precision workshop an immediately readable signature."],
  [24,"Probability Pins","#69dece","Rebound height","","Move to bias the drop","Balls follow reproducible binary paths through a pin board while the catch bins trace their distribution, an intuitive introduction to sampling."],
  [24,"Hanging Cable","#a5b7ff","Cable slack","","Move the right support","A chain settles into a catenary between supports at unequal heights, showing the structural role of tension on an architecture page."],
  [24,"Soap Junctions","#f0aaff","Surface tension","","Move to disturb the bubbles","A rising raft of iridescent films flattens along shared boundaries, giving a skincare ingredient story a light tactile surface."],
  [24,"Variable Focus","#82cdff","Lens power","","Move to tilt the light","Parallel rays converge through a polished lens at an adjustable focus, illustrating how optical power changes an image."],
  [24,"Crosshead Drive","#fd9f67","Crank radius","","Move to rotate the drive","A connecting rod converts a crank orbit into a constrained piston stroke for an engineering product breakdown."],
  [24,"Counterweight","#a1f7c8","Load ratio","","Move to shift the fulcrum","A weighted beam responds to leverage with hanging masses that stay vertical, making trade-offs visible on a comparison page."],
  [24,"Wing Tunnel","#94ddff","Camber","","Move vertically to change incidence","Streamlines separate around a swept foil and accelerate near the leading edge, offering an interactive introduction to aerodynamic shaping."],
  [24,"Vortex Street","#ff91ba","Wake width","","Move the obstacle","Counterrotating wisps stagger downstream of a cylinder to make wake formation visible for a marine engineering story."],
  [24,"Diffraction Gate","#bdadff","Slit spacing","","Move to change the wavelength","Two gaps turn straight wavefronts into intersecting arcs, with a receiver showing where their phases reinforce one another."],
  [24,"Chassis Travel","#b6da59","Damping","","Move to increase road roughness","Two unsprung wheels follow a moving road beneath a quieter suspended body, explaining ride isolation on an automotive page."],
  [24,"Harbour Buoy","#56dcd9","Wave height","","Move to change the waterline","A striped buoy tilts with the local slope of a layered swell, creating a marine marker with a credible waterline."],
  [24,"Gimbal Lock","#ebb06e","Axis tilt","","Move to turn the outer cage","Nested orthogonal rings precess around a bright rotor, giving camera stabilisation features an inspectable mechanical diagram."],
  [24,"Rotating Table","#bea2fe","Spin rate","","Move to change launch direction","Straight throws appear to curve across a turning reference grid, making rotating-frame motion concrete for a science feature."],
  [24,"Sand Regulator","#f6c069","Flow width","","Move to shift the falling stream","A trickle of grains transfers between glass chambers as one pile recedes and another grows, supporting a calm waiting state."],
  [24,"Hinged Lattice","#79e5bc","Opening angle","","Move to open the lattice","Neighbouring squares rotate in opposite directions around common corners, demonstrating a sheet that grows in both dimensions."],
  [24,"Convection Cells","#ff885d","Cell width","","Move to push warm air upwards","Trails alternate rising and falling columns between warm and cool plates, making passive ventilation understandable in a building feature."],
  [24,"Resonant Plate","#a8bfff","Excitation","","Move to mix vibration modes","A wire membrane develops travelling nodes and antinodes as two modes interfere, giving a sound installation a physical visual identity."],
  [24,"Ballistic Range","#fa9d87","Initial speed","","Move vertically to aim","A launcher sends projectiles along parabolas with progressively smaller rebounds, giving a sports explainer a tangible angle and range study."]
// END CATALOGUE
]
for (const [group,name,tint,label,content,tip,reason] of expansion) {
 const id=presets.length
 presets.push([name,tint,0,group===5?3:0,56,label,content])
 newGroups[id]=group
 words[id]=content
 tips[id]=tip
 designNotes[id]=reason
}

// Navigation 3 (18 Dec 2026): three practical patterns, listed under Navigation (group 7). IDs 680–682.
;[
 ['Mega Menu','#91bdff','Reach','Products|Solutions|Resources|Company','Hover a menu to open it'],
 ['Tab Bar','#ff9c59','Bounce','Home|Search|Saved|Bag|You','Tap a tab'],
 ['Command Palette','#c9b7fa','Results','Open project|New scene|Export HTML|Brand kit|Switch theme|Shortcuts','Choose a command']
].forEach(([name,tint,label,text,tip])=>{
 const i=presets.length
 presets.push([name,tint,0,0,58,label,text])
 newGroups[i]=7;words[i]=text;tips[i]=tip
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
