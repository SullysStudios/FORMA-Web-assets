// GIF89a, global 3:3:2 palette, looping extension and per-frame LZW dictionary.
function gifWriter(width,height){
 const parts=[],bytes=(...a)=>parts.push(Uint8Array.from(a)),word=n=>[n&255,n>>8]
 bytes(71,73,70,56,57,97,...word(width),...word(height),247,0,0)
 for(let i=0;i<256;i++)bytes(Math.round((i>>5)*255/7),Math.round((i>>2&7)*255/7),(i&3)*85)
 bytes(33,255,11,...Array.from('NETSCAPE2.0',c=>c.charCodeAt(0)),3,1,0,0,0)
 function frame(data,delay){
  bytes(33,249,4,4,...word(delay),0,0,44,0,0,0,0,...word(width),...word(height),0,8)
  const dict=new Map(),block=new Uint8Array(255)
  let bits=9,next=258,queue=0,pending=0,count=0
  function flush(){if(count){bytes(count);parts.push(block.slice(0,count));count=0}}
  function emit(code){
   queue|=code<<pending;pending+=bits
   while(pending>=8){block[count++]=queue&255;if(count===255)flush();pending-=8;queue>>>=8}
  }
  emit(256)
  let prefix=-1
  for(let i=0;i<data.length;i+=4){
   const c=(data[i]&224)|((data[i+1]>>3)&28)|(data[i+2]>>6)
   if(prefix<0){prefix=c;continue}
   const key=prefix*256+c,match=dict.get(key)
   if(match!==undefined){prefix=match;continue}
   emit(prefix)
   if(next===1<<bits&&bits<12)bits++
   if(next<4096)dict.set(key,next++)
   else{emit(256);bits=9;next=258;dict.clear()}
   prefix=c
  }
  emit(prefix)
  if(next===1<<bits&&bits<12)bits++
  emit(257)
  if(pending)block[count++]=queue&255
  flush();bytes(0)
 }
 return {frame,finish:()=>new Blob([...parts,Uint8Array.of(59)],{type:'image/gif'})}
}
