import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const [who='Yuna',pose='0',angle='35',time='0.25',out='pose.svg',folder]=process.argv.slice(2)
const base=folder?path.resolve(folder):fileURLToPath(new URL('../assets/',import.meta.url))
const {cast,render,moves}=await import(pathToFileURL(path.join(base,'rig.mjs')))
cast.splice(0,cast.length,...JSON.parse(fs.readFileSync(path.join(base,'cast.json'))))
const index=cast.findIndex(x=>x[0]===who),mode=Number(pose)
if(index<0||!moves[mode]||![+angle,+time].every(Number.isFinite)||+time<0||+time>1)throw Error('Expected character, mode 0..16, degrees, phase 0..1, output.svg, optional actor directory')
const svg=render({index,mode,phase:+time,angle:+angle})
if(/NaN|Infinity|undefined/.test(svg))throw Error('Invalid coordinates')
fs.writeFileSync(out,svg,{flag:'wx'})
