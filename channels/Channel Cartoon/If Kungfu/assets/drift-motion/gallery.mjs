import fs from 'node:fs'
import {moves} from './motion.mjs'
let out=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DriftPlus • 126 động tác</title><style>
body{margin:4vw;background:#1c1a20;color:#f8eee2;font:16px system-ui}h1{letter-spacing:-1.8px;font-size:clamp(32px,5vw,66px);margin:14px 0}b,h2{color:#ffc18b}h2{margin-top:42px}div{display:grid;grid-template-columns:repeat(auto-fill,minmax(174px,1fr));gap:12px}a{border-radius:10px;overflow:hidden;background:#f0eadf;color:#2b2021;font-weight:600;text-decoration:none;padding-bottom:15px}a:hover{background:#ffcb9c}img{display:block;width:100%}small,span{display:block;margin:5px 14px}small{font:13px monospace;color:#8c4a1e}nav a{display:inline-block;margin:4px 4px 0 0;font-size:14px;padding:8px 12px;background:#343138;color:#ffcc9f}nav a:hover{color:#202022}</style><b>IF KUNGFU &nbsp; / &nbsp; DRIFTPLUS V6</b><h1>126 động tác</h1><p>Chọn ảnh để xem chuyển động 3D và tua từng nhịp.</p><nav>`
const groups=Array.from(new Set(moves.map(m=>m.group)))
groups.forEach((g,i)=>out+='<a href="#g'+i+'">'+g+'</a>')
out+='</nav>'
groups.forEach((g,i)=>{
 out+='<h2 id="g'+i+'">'+g+'</h2><div>'
 for(const m of moves.filter(x=>x.group===g)){
 const png=fs.readFileSync('/tmp/drift-pose-'+m.id+'.png')
 out+='<a href="Studio.html#'+m.id+'"><img alt="" src="data:image/png;base64,'+png.toString('base64')+'"><small>'+m.id+' · '+m.duration.toFixed(2)+' s</small><span>'+m.name+'</span></a>'
 }
 out+='</div>'
})
fs.writeFileSync('Gallery.html',out+'</html>')
