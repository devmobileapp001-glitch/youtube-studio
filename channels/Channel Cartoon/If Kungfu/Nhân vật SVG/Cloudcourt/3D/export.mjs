import {cloudMesh} from './cloud-mesh.mjs'
import fs from 'node:fs'
import * as T from '../../../../../ThreeJS/node_modules/three/build/three.module.js'
import {GLTFExporter} from '../../../../../ThreeJS/node_modules/three/examples/jsm/exporters/GLTFExporter.js'
import {GLTFLoader} from '../../../../../ThreeJS/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {mergeVertices} from '../../../../../ThreeJS/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'
globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
let world=Function(fs.readFileSync('world.js','utf8')+';return build')()(T)
for(let m of world.children)if(m.isMesh){
 m.geometry=mergeVertices(m.geometry,.00001)
 m.material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.92})
}
cloudMesh(world)
let bin=await new GLTFExporter().parseAsync(world,{binary:true})
let check=await new GLTFLoader().parseAsync(bin,'')
check.scene.traverse(o=>{if(o.geometry){o.geometry.computeBoundingSphere();if(!Number.isFinite(o.geometry.boundingSphere.radius))throw Error(o.name);console.log(o.name,o.geometry.attributes.position.count)}})
fs.writeFileSync('Cloudcourt.glb',Buffer.from(bin))
