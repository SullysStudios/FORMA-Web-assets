import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const sources=['presets','tokens','recipes','controls','recipe-picker'].map(file=>readFileSync('dist/'+file+'.js','utf8'))
const {setup,recipes,setControlMatrix,recipeValues,recipePatch,recipeDiffers,supports,usesMesh}=new Function(
 sources.join('\n')+'\nreturn {setup,recipes,setControlMatrix,recipeValues,recipePatch,recipeDiffers,supports,usesMesh}'
)()
setControlMatrix(JSON.parse(readFileSync('dist/controls.json')).templates)
for(const id of [0,35,42,61,106,163]){
 const initial={...setup(id),blend:73,tint:'#123456',font:'Georgia'},base=recipeValues(initial)
 for(const key of Object.keys(recipes)){
  const patch=recipePatch(initial,key,base)
  const styled={...initial,...patch}
  assert.deepEqual(recipePatch(styled,key,base),patch,'A recipe must be repeatable from its original values')
  assert.equal(recipeDiffers(styled,key,base),false)
  assert.deepEqual({...styled,...base},initial)
  if(!supports(id,'colour'))assert.equal(styled.tint,initial.tint)
  if(!supports(id,'brand'))assert.equal(styled.font,initial.font)
  if(usesMesh(id))assert.equal(styled.physics,initial.physics)
 }
}
console.log('Recipe determinism and compatibility passed for four recipes on six templates.')
