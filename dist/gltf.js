// Static glTF 2.0 scene import. Never resolve a buffer or image over the network.
function checkedModel({positions:p,normals:n,indices:i}){
 if(![p,n,i].every(Array.isArray)||!p.length||p.length>196605||p.length%3||n.length!==p.length||
    !i.length||i.length>600000||i.length%3||!i.every(k=>Number.isInteger(k)&&k>=0&&3*k<p.length)||
    ![p,n].every(a=>a.every(x=>Number.isFinite(x)&&Math.abs(x)<=2)))throw Error('Invalid or oversized triangle mesh')
 const bounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}
 p.forEach((x,j)=>{let k=j%3;bounds.min[k]=Math.min(bounds.min[k],x);bounds.max[k]=Math.max(bounds.max[k],x)})
 return {positions:p,normals:n,indices:i,bounds}
}
async function loadModel(url){
 const limit=16*1024*1024
 if(typeof url==='string'&&!url.startsWith('blob:'))throw Error('Choose a local model')
 const file=typeof url==='string'?await (await fetch(url)).blob():url
 if(!file||file.size>limit)throw Error('Choose a model under 16 MB')
 const bytes=await file.arrayBuffer(),view=new DataView(bytes),read=i=>view.getUint32(i,true)
 let json=bytes,bin
 if(read(0)===0x46546c67){
  if(read(4)!==2||read(8)!==bytes.byteLength||read(16)!==0x4e4f534a)throw Error('Expected a GLB 2.0 file')
  const end=20+read(12)
  json=bytes.slice(20,end)
  if(end<bytes.byteLength&&read(end+4)===0x004e4942)bin=bytes.slice(end+8,end+8+read(end))
 }
 const doc=JSON.parse(new TextDecoder().decode(json))
 if(doc.asset?.version!=='2.0'||doc.extensionsRequired?.length||doc.skins?.length)throw Error('Use an uncompressed static glTF 2.0 mesh')
 const buffers=doc.buffers.map(({uri},i)=>{
  if(!i&&!uri&&bin)return bin
  if(!/^data:application\/(octet-stream|gltf-buffer);base64,/.test(uri))throw Error('Embed buffers or choose a GLB')
  return Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0)).buffer
 })
 function accessor(index,width,budget){
  const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],b=buffers[v.buffer]
  const type={5121:[1,'getUint8'],5123:[2,'getUint16'],5125:[4,'getUint32'],5126:[4,'getFloat32']}[a.componentType]
  if(!type||a.sparse||a.normalized||a.type!==(width===3?'VEC3':'SCALAR')||(width===3)!==(a.componentType===5126))throw Error('Unsupported accessor')
  const [size,method]=type,step=v.byteStride??size*width,start=a.byteOffset??0,offset=v.byteOffset??0
  if(![a.count,start,step,offset,v.byteLength].every(x=>Number.isSafeInteger(x)&&x>=0)||!a.count||a.count>budget||step<size*width||start+(a.count-1)*step+width*size>v.byteLength||offset+v.byteLength>b.byteLength)throw Error('Invalid model or mesh exceeds 65,535 vertices / 200,000 faces')
  const data=new DataView(b,offset,v.byteLength)
  return Array.from({length:a.count*width},(_,i)=>data[method](start+Math.floor(i/width)*step+i%width*size,true))
 }
 const positions=[],indices=[],normals=[],seen=new Set()
 const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
 const multiply=(a,b)=>identity.map((_,i)=>[0,1,2,3].reduce((sum,k)=>sum+a[i%4+4*k]*b[4*Math.floor(i/4)+k],0))
 function walk(id,parent,depth){
  if(seen.has(id)||depth>64)throw Error('Invalid scene hierarchy')
  seen.add(id)
  const node=doc.nodes[id],{rotation:[x,y,z,w]=[0,0,0,1],scale=[1,1,1],translation=[0,0,0]}=node
  const local=node.matrix??[1-2*y*y-2*z*z,2*x*y+2*w*z,2*x*z-2*w*y,0,2*x*y-2*w*z,1-2*x*x-2*z*z,2*y*z+2*w*x,0,2*x*z+2*w*y,2*y*z-2*w*x,1-2*x*x-2*y*y,0,...translation,1].map((v,i)=>i<12?v*scale[i>>2]:v)
  const m=multiply(parent,local)
  if(node.mesh!=null)for(const part of doc.meshes[node.mesh].primitives){
   if((part.mode??4)!==4)continue
   const base=positions.length/3,p=accessor(part.attributes.POSITION,3,65535-base)
   const faces=part.indices==null?Array.from({length:p.length/3},(_,i)=>i):accessor(part.indices,1,600000-indices.length)
   if(faces.length%3||indices.length+faces.length>600000)throw Error('Invalid triangle count')
   for(const i of faces){if(i>=p.length/3)throw Error('Invalid index');indices.push(base+i)}
   for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++){
    positions.push(m[j]*p[i]+m[4+j]*p[i+1]+m[8+j]*p[i+2]+m[12+j]);normals.push(0)
   }
  }
  for(const child of node.children||[])walk(child,m,depth+1)
 }
 const children=new Set(doc.nodes.flatMap(n=>n.children||[]))
 for(const id of doc.scenes?.[doc.scene??0]?.nodes??doc.nodes.map((_,i)=>i).filter(i=>!children.has(i)))walk(id,identity,0)
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
 positions.forEach((x,i)=>{let j=i%3;lo[j]=Math.min(lo[j],x);hi[j]=Math.max(hi[j],x)})
 let radius=0
 for(let i=0;i<positions.length;i+=3){
  for(let j=0;j<3;j++)positions[i+j]-=(hi[j]+lo[j])/2
  radius=Math.max(radius,Math.hypot(...positions.slice(i,i+3)))
 }
 if(!radius)throw Error('No usable triangle mesh')
 positions.forEach((x,i)=>positions[i]=+(x/radius).toFixed(6))
 // Area-weighted normals in world space also handle nonuniform node scale.
 for(let i=0;i<indices.length;i+=3){
  const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2],p=positions
  for(let j=0;j<3;j++){
   const u=(j+1)%3,v=(j+2)%3,d=(p[b+u]-p[a+u])*(p[c+v]-p[a+v])-(p[b+v]-p[a+v])*(p[c+u]-p[a+u])
   normals[a+j]+=d;normals[b+j]+=d;normals[c+j]+=d
  }
 }
 for(let i=0;i<normals.length;i+=3){
  const d=Math.hypot(...normals.slice(i,i+3))||1
  for(let j=0;j<3;j++)normals[i+j]=+(normals[i+j]/d).toFixed(6)
 }
 return checkedModel({positions,normals,indices})
}
