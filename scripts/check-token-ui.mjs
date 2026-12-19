// The UI, CLI file output, and MCP source must use identical token bytes and filenames.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const read=path=>readFileSync(path,'utf8')
const ui=new Function(['tokens','recipes','token-panel'].map(name=>read('dist/'+name+'.js')).join('\n')+
 '\nreturn {tokenArtifact,personalities}')()
const core='const catalogue='+read('mcp/snapshot/catalogue.json')+'\n'+read('dist/platforms.js')+'\n'+read('mcp/worker/core.js')
const {run}=new Function(core+'\nreturn {run}')()
const directory=mkdtempSync(join(tmpdir(),'lissome-token-ui-'))
try{
 for(const personality of [undefined,...Object.keys(ui.personalities)])for(const format of ['css','dtcg']){
  const artifact=ui.tokenArtifact(format,personality)
  const result=run('get_motion_tokens',{format,...(personality&&{personality})})
  assert(!result.isError)
  const response=JSON.parse(result.content[0].text)
  assert.equal(artifact.filename,response.filename)
  assert.equal(artifact.source,response.source)
  const path=join(directory,artifact.filename)
  const args=['bin/lissome.mjs','tokens','--format',format,'--out',path]
  if(personality)args.push('--personality',personality)
  execFileSync(process.execPath,args,{stdio:'inherit'})
  assert.equal(read(path),artifact.source)
 }
}finally{
 rmSync(directory,{recursive:true,force:true})
}
console.log('CSS and Design Tokens JSON match CLI and MCP for all personality scopes.')
