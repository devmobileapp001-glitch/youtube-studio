from pathlib import Path
s=Path('Kian/viewer.html').read_text()
s=s.replace('const config=', 'const config=').replace(',actor=createActor(T,config),scene=', ';let actor=createActor(T,config);const scene=')
s=s.replace('<div id="stage">','''<div id="choose"><button data-person="0" class="on">Kian</button><button data-person="1">Nari</button><button data-person="2">Amara</button><button data-person="3">Orin</button></div><div id="stage">''')
s=s.replace('</style>','''main{max-width:calc((100vh - 222px)*1.77)}#choose{display:flex;gap:8px;margin-top:12px}#choose button{flex:1;letter-spacing:.06em}#choose button.on{background:#d8e3ff;border-color:#d8e3ff} @media(max-height:540px){main{max-width:96vw}}</style>''')
s=s.replace('actor.root.traverse(o=>','function shadowSetup(){actor.root.traverse(o=>').replace('let modeView=', '''}
shadowSetup()
for(const el of document.querySelectorAll('[data-person]'))el.onclick=()=>{
 const id=Number(el.dataset.person)
 for(const e of document.querySelectorAll('[data-person]'))e.classList.toggle('on',e===el)
 for(const [,a] of sil)scene.remove(a)
 sil.length=0;scene.remove(actor.root)
 actor.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 actor=createActor(T,{id,name:el.textContent});scene.add(actor.root)
 get('title').textContent=el.textContent
 shadowSetup();refresh()
}
let modeView=''')
Path('Studio.html').write_text(s)
