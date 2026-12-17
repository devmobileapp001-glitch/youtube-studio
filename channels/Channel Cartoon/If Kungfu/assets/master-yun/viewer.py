from pathlib import Path
v=Path('../toon-cast-v1/Orin/viewer.html').read_text()
v=v[:v.index('// Standalone actor')]+Path('actor.mjs').read_text()+'\n'+v[v.index('const config='):]
v=v.replace("name:'Orin'","name:'Sư phụ Vân'").replace('focus.y+=.018','focus.y+=.004').replace('1.18:3.39','1.445:3.39').replace('az=1.17,el=.04','az=.99,el=.02').replace('>Đứng<','>Thủ tĩnh<').replace('scene.background=new T.Color(fog)',Path('backdrop.js').read_text()).replace(' const result=actor.pose',' floor.visible=grid.visible=ticks.visible=!L||modeView==="legs"\n const result=actor.pose')
v=v.replace('0xece7e2','0xd3cfb9').replace('0xb7aec0,0xcfc6ce','0xacae9e,0xc4c3ac').replace('floor.visible=grid.visible=ticks.visible=', 'ticks.visible=false; floor.visible=grid.visible=').replace('0x493e68','0x273c39').replace('1.445:3.39','1.55:3.39').replace('focus.y+=.004','focus.y-=.022').replace('#141722','#10272b').replace('#ffd691','#ebc27e')
Path('viewer.html').write_text(v)
