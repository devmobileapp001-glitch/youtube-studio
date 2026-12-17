// Build a portable project. Each scene can still run film.cjs on its own.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const [out,input]=process.argv.slice(2)
if(!out||!input)throw Error('node series.cjs <new-dir> <movie.json>')
const f=JSON.parse(fs.readFileSync(input,'utf8')),seen=new Set()
if(!f.scenes?.length)throw Error('No scenes')
for(const {id,style='court'} of f.scenes){
 if(!/^[a-z0-9][a-z0-9_-]*$/.test(id)||seen.has(id)||!['court','pavilion'].includes(style))throw Error('Bad scene '+id)
 seen.add(id)
}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.mkdirSync(out)
fs.copyFileSync(input,path.join(out,'movie.json'))
const files={'dao-dien-nghe-thuat':'art.py','phan-canh-storyboard':'board.py','quan-ly-lien-tuc':'continuity.py','thu-vien-tai-san':'library.py','dung-phim-hau-ky':'finish.py','quan-ly-render':'movie.py','kiem-tra-video':'qa.py','am-thanh-long-tieng':'mix.py','dong-bo-loi-thoai':'dialogue.py'}
for(const [name,file] of Object.entries(files))fs.copyFileSync(path.resolve(__dirname,'../skills',name,'scripts',file),path.join(out,file))
for(const s of f.scenes){
 const dir=path.join(out,s.id)
 execFileSync(process.execPath,[path.join(__dirname,'new.cjs'),dir,s.style||'court'])
 if(s.film)fs.copyFileSync(path.resolve(path.dirname(input),s.film),path.join(dir,'film.json'))
}
