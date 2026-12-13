import {createInterface} from 'node:readline'
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 if(!line.trim())continue
 let response
 try{response=rpc(JSON.parse(line))}
 catch{response={jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}}
 if(response)process.stdout.write(JSON.stringify(response)+'\n')
}
