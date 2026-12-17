const fs=require('fs'),{Resvg}=require('@resvg/resvg-js')
const read=n=>fs.existsSync(n+'.txt')?fs.readFileSync(n+'.txt','utf8'):''
const full=read('defs')+'<g stroke="#21192d" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+read('body')+read('face')+read('front')+'</g>'
for(let [id,w,h,box] of [['Mira',900,1650,'0 0 600 1100'],['Portrait',1080,1080,'101 0 324 324']]){
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+box+'"><title>Mira · '+id+'</title>'+full+'</svg>'
let png=new Resvg(svg).render().asPng();fs.writeFileSync(id+'.svg',svg);fs.writeFileSync(id+'.png',png);console.log(id,svg.length,png.length)
}
let svg=fs.readFileSync('Mira.svg','utf8')
const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mira • SVG</title><style>
*{box-sizing:border-box}body{margin:0;background:#14262d;color:#fff5df;font:16px system-ui}main{width:min(1220px,96vw);margin:auto;display:grid;grid-template-columns:1fr 1fr;min-height:100dvh;align-items:center;gap:3vw;padding:24px}section{border-radius:28px;background:radial-gradient(ellipse at 50% 36%,#fff7df,#e8ceb3);height:calc(100dvh - 48px);display:flex;align-items:center;position:relative}section svg{width:100%;height:96%;z-index:1}h1{font-size:clamp(45px,7vw,110px);margin:0;letter-spacing:-.06em;line-height:1.1}small{color:#88d7c6;letter-spacing:3px;font-weight:600}article>svg{display:block;width:100%;height:min(55vh,47vw);margin:12px auto;background:#96c7c1;border-radius:24px}button,a{font:inherit;border-radius:20px;border:1px solid #557270;padding:9px 17px;color:inherit;background:transparent;cursor:pointer;text-decoration:none}button.on{background:#ffbe57;color:#291f29;border-color:#ffbe57}nav{display:flex;flex-wrap:wrap;gap:8px}footer{display:flex;gap:8px;margin-top:16px}footer a{border:none;padding:5px 8px;color:#98ddcc}section:before{content:'';width:58%;height:2%;bottom:5.8%;left:26%;border-radius:50%;background:#b89984;position:absolute}body.dark section,body.dark article>svg{background:#4f5364}body.dark section:before{background:#292d39}
@media(max-width:720px){main{grid-template-columns:1fr;padding:10px;gap:25px}section{height:80vh}article>svg{height:80vw}}
</style><main><section>${svg}</section><article><small>IF KUNGFU　 /　 SVG</small><h1>Mira</h1><svg viewBox="101 0 324 324" xmlns="http://www.w3.org/2000/svg"><use href="#drawing"/></svg>
<nav><button class="on">Mỉm cười</button><button>Nháy mắt</button><button>Tập trung</button><button id="bg">Đổi nền</button></nav><footer><a href="Mira.svg" download>↓ SVG toàn thân</a><a href="Portrait.svg" download>↓ SVG cận mặt</a></footer></article></main>
<script>
const eyes=document.querySelector('#eyes'),mouth=document.querySelector('#mouth'),oldEyes=eyes.innerHTML,oldMouth=mouth.innerHTML,buttons=document.querySelectorAll('button')
buttons.forEach((btn,i)=>btn.onclick=()=>{
 if(i===3){document.body.classList.toggle('dark');return}
 buttons.forEach(b=>b.classList.toggle('on',b===btn))
 eyes.innerHTML=oldEyes;mouth.innerHTML=oldMouth
 if(i===1)eyes.innerHTML+='<path d="M277 136Q305 124 332 138L330 156Q308 163 279 154Z" stroke="none" fill="#dc7955"/><path d="M280 139L287 141Q305 152 325 141Q306 160 280 139" fill="#201628" stroke-width="1.6"/>'
 if(i===2){
 mouth.innerHTML='<path d="M313 196Q332 183 353 194Q329 210 313 196" fill="#ae4a46" stroke="none"/><path d="M313 196Q330 192 353 194" fill="none" stroke="#632735" stroke-width="2.4"/>'
 eyes.querySelector('g path:last-child').setAttribute('d','M282 119Q304 117 327 128L327 133Q306 125 282 119ZM349 128Q358 116 376 116Q365 119 350 133Z')
 }
})
</script></html>`
fs.writeFileSync('Mira.html',html.replace('<g stroke="#21192d"','<g id="drawing" stroke="#21192d"'))
