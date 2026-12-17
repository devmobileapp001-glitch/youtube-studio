import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const source=fileURLToPath(new URL('../assets/',import.meta.url))
const [dest,name,shirt='70665b,302935,a19488',size='1',hair='curl']=process.argv.slice(2)
if(!dest||!name||!/^([a-f0-9]{6},){2}[a-f0-9]{6}$/i.test(shirt)||!(+size>=.82&&+size<=1.14)||!['curl','plain','drift'].includes(hair))throw Error('node build.mjs NEW_FOLDER NAME [base,shade,highlight] [0.82..1.14] [curl|plain|drift]')
const req=createRequire(path.resolve('project.cjs'))
const lib=process.env.THREE_DIR||path.dirname(path.dirname(req.resolve('three')))
const three=fs.readFileSync(path.join(lib,'build/three.module.min.js')).toString('base64')
const config={name,coat:shirt.split(','),headSize:+size,hair}
const model=fs.readFileSync(source+'actor.mjs','utf8').replace('export function createActor(T,options={}){','export function createActor(T,options={}){\noptions={...'+JSON.stringify(config)+',...options,...(options.curl===false&&options.hair===undefined?{hair:"plain"}:{})}')
const html=fs.readFileSync(source+'view.html','utf8').replace('THREE_DATA',three).replace('/*ACTOR*/',()=>model.replace(/<\/script/ig,'<\\/script')).replace('/*CONFIG*/',()=>JSON.stringify(config).replaceAll('<','\\u003c'))
fs.mkdirSync(dest)
fs.writeFileSync(path.join(dest,'actor.mjs'),model)
fs.writeFileSync(path.join(dest,'viewer.html'),html)
fs.copyFileSync(path.join(lib,'LICENSE'),path.join(dest,'THREE-LICENSE.txt'))
