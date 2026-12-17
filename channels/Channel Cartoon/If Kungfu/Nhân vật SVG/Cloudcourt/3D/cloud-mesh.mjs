import fs from 'node:fs'
import * as T from '../../../../../ThreeJS/node_modules/three/build/three.module.js'
import {MarchingCubes} from '../../../../../ThreeJS/node_modules/three/examples/jsm/objects/MarchingCubes.js'
// Approximate the two web volumes by contours for viewers without custom shaders.
export function cloudMesh(world){
 const data=Function(fs.readFileSync('clouds.js','utf8')+';return weather()')()
 function noise(x,y,z){
  x=x*128-.5;y=y*128-.5;z=z*128-.5
  let i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),out=0
  x-=i;y-=j;z-=k
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)
   out+=(a?x:1-x)*(b?y:1-y)*(c?z:1-z)*data[((i+a)&127)+128*((j+b)&127)+16384*((k+c)&127)]
  return out/255
 }
 for(let high of [false,true]){
  let n=112,m=new MarchingCubes(n,new T.MeshBasicMaterial(),false,false,780000),sy=high?8:10,y0=high?19:-8
  m.isolation=0;m.field.fill(-.24)
  for(let i=3;i<n-3;i++)for(let k=3;k<n-3;k++){
   let X=144*(i/n-.5),Z=144*(k/n-.5),d=Math.hypot(X,Z)
   if(d>69||high&&d<33)continue
   let x=X*(high?.010:.017),z=Z*(high?.012:.018)
   for(let j=3;j<n-3;j++){
    let Y=y0+sy*(2*j/n-1),y=Y*(high?.017:.024),h=high?(Y-17)/6.8:(Y+8)/7.6
    if(Y>(high?25:-.6)||Y<(high?13:-16))continue
    let val=noise(x,y,z)+.32*(noise(x*3.81+.18,y*3.81+.18,z*3.81+.18)-.5)+.145*(noise(x*10.7,y*10.7,z*10.7)-.5)
    m.field[i+j*n+k*n*n]=val-(high?.48:.38)-(high?Math.max(h*.23,-h*.52):Math.abs(h)*.225)-Math.max(0,d-62)*.05-(high?Math.max(0,41-d)*.035:0)
   }
  }
  m.update();if(m.count>m.geometry.attributes.position.count)throw Error("Cloud capacity")
  let g=new T.BufferGeometry()
  for(let key of ['position','normal'])g.setAttribute(key,new T.BufferAttribute(m.geometry.attributes[key].array.slice(0,m.count*3),3))
  g.scale(72,sy,72);g.translate(0,y0,0)
  let rgb=[],dir=new T.Vector3(-.23,.49,-1).normalize(),v=new T.Vector3()
  for(let j=0;j<m.count;j++){
   let t=.53+.43*v.fromBufferAttribute(g.attributes.normal,j).dot(dir)
   let c=new T.Color(0xad8fa6).lerp(new T.Color(0xfff2d9),t)
   rgb.push(c.r,c.g,c.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  let mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name=high?'Sunlit clouds':'Valley mist';world.add(mesh)
 }
}
