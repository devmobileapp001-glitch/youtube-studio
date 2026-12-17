const path=require('node:path'),fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const roots=[__dirname]
if(process.env.SCENE_DEPS)roots.unshift(path.resolve(process.env.SCENE_DEPS))
for(let d=__dirname;d!==path.dirname(d);d=path.dirname(d))roots.push(path.join(d,'ThreeJS'))
function resolve(name){return require.resolve(name,{paths:roots})}
const three=path.resolve(path.dirname(resolve('three')),'..')
if(JSON.parse(fs.readFileSync(path.join(three,'package.json'))).version!=='0.170.0')throw Error('Use three 0.170.0 in this scene or set SCENE_DEPS to its project directory')
module.exports={three,playwright:()=>require(resolve('playwright')),load:p=>import(pathToFileURL(path.join(three,p)).href)}
