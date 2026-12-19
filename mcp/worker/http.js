export default {async fetch(request){
 const url=new URL(request.url)
 const path=url.pathname
 if(path==='/mcp'){
  if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}})
  const origin=request.headers.get('Origin')
  if(origin&&origin!==url.origin&&origin!=='https://forma-motion-mcp-ka57.mawaiss564.chatgpt.site')return new Response(null,{status:403})
  if(Number(request.headers.get('content-length'))>65536)return new Response(null,{status:413})
  let data
  try{const body=await request.text();if(body.length>65536)return new Response(null,{status:413});data=JSON.parse(body)}
  catch{return Response.json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}},{status:400})}
  const response=rpc(data)
  return response?Response.json(response,{headers:{'Cache-Control':'no-store'}}):new Response(null,{status:202})
 }
 if(path==='/lissome-mcp.mjs')return new Response(localSource,{headers:{'Content-Type':'application/javascript; charset=utf-8','Content-Disposition':'attachment; filename="lissome-mcp.mjs"'}})
 if(path==='/')return new Response(page,{headers:{'Content-Type':'text/html;charset=utf-8','Referrer-Policy':'no-referrer'}})
 return new Response('Not found',{status:404})
}}
