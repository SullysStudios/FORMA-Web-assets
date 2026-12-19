import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../dist/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.zip':'application/zip','.jpg':'image/jpeg','.png':'image/png','.xml':'application/xml','.txt':'text/plain; charset=utf-8'}
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname))
  if(!file.startsWith(root)||!['GET','HEAD'].includes(req.method))throw Error()
  const body=await readFile(file)
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':body.length})
  res.end(req.method==='HEAD'?undefined:body)
 }catch{const page=await readFile(resolve(root,'404.html')).catch(()=>null);res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(page||'Not found')}
}).listen(port,'127.0.0.1',()=>console.log('Lissome at http://127.0.0.1:'+port))
