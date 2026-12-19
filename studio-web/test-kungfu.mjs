import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const channel=resolve('../channels/Channel Cartoon/If Kungfu')
const base=pathToFileURL(channel+'/.toon-tools/node_modules/three/').href
const T=await import(base+'build/three.module.js')
const {GLTFLoader}=await import(base+'examples/jsm/loaders/GLTFLoader.js')
const src=fs.readFileSync('kungfu.js','utf8').replaceAll('/ifk/',pathToFileURL(channel+'/assets/').href)
const {bindMotion,library}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
assert.equal(new Set(library.map(x=>x.id)).size,157)
const models=JSON.parse(fs.readFileSync('models/models.json')).filter(m=>m.version.startsWith('Toon · '))
const loader=new GLTFLoader()
let count=0
for(const m of models){
 try{
 const bytes=fs.readFileSync('models/'+m.key+'.glb')
 const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 assert.deepEqual(animations.map(a=>a.name),['idle','walk','run'])
 const motion=bindMotion(T,scene,m.key)
 const head=motion.head()
 if(scene.getObjectByName('Torso'))assert.equal(head.children.length,2)
 for(const clip of [...animations,...library]){
  motion.frame(clip,clip.duration*.46)
  scene.updateMatrixWorld(true)
  assert.ok(motion.head().getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite),clip.name)
  motion.reset()
 }
 count++
 if(count%40===0)console.log(count)
 }catch(e){console.error(m.name,e.message);process.exitCode=1}
}
console.log(count,'/',models.length,'models ×',library.length+3,'motions')
