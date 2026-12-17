import subprocess as sp,json
from pathlib import Path
def join(rows):
 Path('edit.ffconcat').write_text('ffconcat version 1.0\n'+''.join("file '"+r['spec']['id']+"/Film.mp4'\n" for r in rows))
 tmp=Path('Picture.next.mp4')
 sp.run(['ffmpeg','-y','-v','error','-f','concat','-safe','1','-i','edit.ffconcat','-map','0:v','-c:v','copy','-movflags','+faststart',str(tmp)],check=True)
 sp.run(['python3','qa.py',str(tmp),'--plan','timeline.json','--report','picture-qa.json'],check=True)
 tmp.replace('Picture.mp4')
 p=Path('picture-qa.json');data=json.loads(p.read_text());data['file']='Picture.mp4';p.write_text(json.dumps(data,indent=2))
