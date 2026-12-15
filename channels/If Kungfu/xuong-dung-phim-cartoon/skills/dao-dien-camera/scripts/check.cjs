const fs=require('node:fs'),path=require('node:path')
const plan=require('../assets/camera.cjs')
const file=process.argv[2]||'film.json'
const f=plan(JSON.parse(fs.readFileSync(path.resolve(file))))
console.table(f.shots.map(s=>({id:s.id,from:s.start,to:s.start+s.frames-1,move:s.move,lens:s.fov,transition:s.transition,frames:s.blend})))
console.log(f.total,'frames',f.total/f.fps,'seconds')
