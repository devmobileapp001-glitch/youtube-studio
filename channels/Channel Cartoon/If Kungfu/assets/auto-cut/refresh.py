# ngày 2026-12-17 | loại công cụ | nguồn If Kungfu | tags rust | tóm tắt Đồng bộ mô-đun dựng kịch bản
import json,base64,sys
from pathlib import Path
d=Path(sys.argv[1])
sources={'k':('assets/auto-cut','Kian.mp4'),'v':('research/camera-van-dai','9-duong-may.mp4'),'y':('videos/van-dai-camera','Film.mp4'),'m':('assets/master-yun','master-yun.mp4')}
shots=[]
for row in Path('shots.tsv').read_text().splitlines():
 title,key,a,b,keywords=row.split('|')
 shots.append([title,*sources[key],float(a),float(b)])
p=d/'edit.js'
old=p.read_text()
start='// Frame Studio • script-to-timeline.'
assert old.count(start)==1 and old.rstrip().endswith('})')
js=Path('auto.js').read_text().replace('__WASM__',base64.b64encode(Path('core.wasm').read_bytes()).decode()).replace('__SOURCES__',json.dumps(shots,ensure_ascii=False)).replace('__SAMPLE__',json.dumps(Path('sample.txt').read_text().strip(),ensure_ascii=False))
v=Path('../../videos/camera-3d')
direct=(v/'direct.js').read_text()
def section(t,a,b):
 return t[t.index(a):t.index(b,t.index(a))]
# Rig extensions keep both feet on the floor. Move shoulder, hip and elbow in local coordinates.
rig=(v/'kian.js').read_text().replace('export ','')
for a,b in [
 ('.08*act.step+.11*act.strike','.08*act.step+.11*act.strike-.15*(act.recoil||0)-.09*(act.wind||0)-.07*(act.duck||0)'),
 ('-.025*act.strike','-.025*act.strike-.53*(act.duck||0)-.052*(act.block||0)'),
 ('+.08*act.strike:', '+.08*act.strike+.48*(act.duck||0)-.13*(act.recoil||0)-.12*(act.wind||0):'),
 ('-.21*act.strike','-.21*act.strike+.23*(act.wind||0)'),
 ('1.09*act.strike:0','1.09*act.strike+.1*(act.block||0):.08*(act.block||0)'),
 ('-.176*act.guard','-.176*act.guard-.10*act.strike'),
 ('2.42:2.59,act.guard','2.42:2.59+.16*(act.block||0),act.guard')
]:
 assert a in rig,a
 rig=rig.replace(a,b)
engine='\n'.join(['/*'+Path('mp4-muxer.LICENSE').read_text()+'*/',Path('mp4-muxer.js').read_text(),(v/'world.js').read_text(),rig,(v/'camera-rig.cjs').read_text().split('module.exports')[0]])
stage=Path('director.js').read_text()
for key,val in dict(ENGINE=engine,SHOTS=json.dumps(json.loads((v/'film.json').read_text())['shots']),CONFIGS='['+(v/'scene.json').read_text()+','+(v.parent/'ifk-v3/mist/scene.json').read_text()+']',LIGHT=section((v/'view.html').read_text(),'scene.add(world)','scene.add(sky)')+'scene.add(sky)',SHADOW=section(direct,'const shadows=','const buffer='),ACT=section(direct,'function act(t)','shadows.forEach')+'}',FEET=section(direct,'shadows.forEach','\n')).items():
 stage=stage.replace('__'+key+'__',val)
p.write_text(old.split(start)[0]+start+'\n'+stage+'\n'+js.split(start,1)[1].split('\n',1)[1])
for file,src,a,b in [('index.html','dialog.html','<dialog id="autoPanel">','</dialog>'),('edit.css','auto.css','#autoPanel{',None)]:
 dest=d/file
 s=dest.read_text()
 end=s.index(b,s.index(a))+len(b) if b else s.index("#autoOpen{",s.index(a))
 dest.write_text(s[:s.index(a)]+Path(src).read_text().rstrip()+"\n"+s[end:])
