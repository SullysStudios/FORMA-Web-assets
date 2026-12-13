// Keep stdout exclusively for MCP messages. Build the same source as the hosted download.
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
const source='const catalogue='+read('snapshot/catalogue.json')+'\n'+read('../dist/platforms.js')+'\n'+read('worker/core.js')+'\n'+read('worker/stdio.js')
await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
