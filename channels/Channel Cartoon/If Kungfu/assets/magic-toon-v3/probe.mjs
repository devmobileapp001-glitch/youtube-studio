import * as T from '../../../../ThreeJS/node_modules/three/build/three.module.js'
import {createActor,cycles} from './actor.mjs'
let a=createActor(T)
for(let g of ['walk','run']){for(let j=0;j<20;j++){
let {hip,feet,knees}=a.pose(j/20/cycles[g].hz,g)
console.log(g,j,...[hip.y,feet[1].point.x,feet[1].point.y,knees[1].x,knees[1].y].map(x=>x.toFixed(3)))
}}
