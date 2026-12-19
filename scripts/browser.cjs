// Shared isolated server for browser checks. No connection to production.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const root=path.resolve(__dirname,'../dist')
const read=n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')
function exportsForTest(){
 const t=read('tools')
 return new Function(['presets','lissome','components','spec','platforms'].map(read).join('\n')+'\n'+
 t.slice(0,t.indexOf('function encodeFile'))+t.slice(t.indexOf('function mountTemplate'),t.indexOf('function current'))+
 t.slice(t.indexOf('function reactCode'),t.indexOf('const mixKeys'))+'\nreturn {output,setup,reactCode,platformExport,presets}')()
}
async function run(test){
 const engine=process.env.LISSOME_BROWSER||'chromium',launcher=require('playwright')[engine]
 const api=exportsForTest()
 const server=http.createServer((req,res)=>{
  try{
   const u=new URL(req.url,'http://localhost'),name=u.pathname
   if(name==='/export'){
    const id=Number(u.searchParams.get('id')||0)
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return res.end(api.output(api.setup(id),'html'))
   }
   const p=path.resolve(root,'.'+(name==='/'?'/index.html':name))
   if(!p.startsWith(root+path.sep))throw Error()
   res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'})[p.split('.').pop()]||'application/octet-stream')
   res.end(fs.readFileSync(p))
  }catch{res.writeHead(404).end()}
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 let browser
 try{
  browser=await launcher.launch(engine==='chromium'?{executablePath:process.env.LISSOME_CHROME||undefined,args:['--disable-gpu','--disable-webgl','--font-render-hinting=none']}:{})
  const url='http://127.0.0.1:'+server.address().port
  await test({browser,url,api,root})
 }finally{await browser?.close();server.close()}
}
module.exports={run,exportsForTest}
