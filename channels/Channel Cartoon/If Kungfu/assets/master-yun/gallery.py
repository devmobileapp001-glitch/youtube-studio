from pathlib import Path
s=Path('../toon-cast-v1/Studio.html').read_text()
model=Path('actor.mjs').read_text()
fn=model[model.index('export function createActor'):].replace('export function createActor','function createYun')
s=s.replace('const config=',fn+'\nconst config=').replace('data-person="0" class="on"','data-person="0"').replace('>Orin</button>','>Orin</button><button data-person="4" class="on">Sư phụ Vân</button>').replace("name:'Kian'","name:'Sư phụ Vân'").replace('let actor=createActor(T,config)','let actor=createYun(T,config)').replace('actor=createActor(T,{id,name:el.textContent})',"actor=id===4?createYun(T,{name:el.textContent}):createActor(T,{id,name:el.textContent})").replace('focus.y+=.018','focus.y+=actor.parts.hair.getObjectByName("Whisker1")?-.022:.018').replace('1.18:3.39','(actor.parts.hair.getObjectByName("Whisker1")?1.55:1.18):3.39')
Path("Studio-5.html").write_text(s)
