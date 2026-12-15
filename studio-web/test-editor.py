"""Smoke test with generated media, no network services or real jobs."""
import json, pathlib, shutil, subprocess, tempfile, os, time, urllib.request as http
from pathlib import Path
src=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 home=root/'channels/If Kungfu'
 for name in ['studio-web/server.mjs','studio-web/work.mjs','studio-web/editor.mjs']+['channels/If Kungfu/xuong-dung-phim-cartoon/skills/ve-nhan-vat-svg/assets/'+n+'.mjs' for n in ['rig','ensemble']]:
  (root/name).parent.mkdir(parents=True,exist_ok=True)
  shutil.copy(src/name,root/name)
 def sample(source,name):
  subprocess.run(['ffmpeg','-v','error','-f','lavfi','-i',source,'-t','2',str(home/name)],check=True)
 sample('color=c=red:s=320x180:r=30','video.mp4')
 sample('sine=frequency=550','music.wav')
 url='http://127.0.0.1:4682'
 proc=subprocess.Popen(['node','studio-web/server.mjs'],cwd=root,env={**os.environ,'PORT':'4682'})
 def api(op,v=None):
  return json.load(http.urlopen(http.Request(url+'/edit/'+op,data=json.dumps(v).encode() if v else None,headers={'Origin':url,'X-Studio':'1'})))
 try:
  time.sleep(1)
  assert proc.poll() is None
  items=api('list')['items']
  def clip(kind):
   return {'src':next(m['src'] for m in items if m['type']==kind),'in':0,'out':1,'start':0,'speed':1,'gain':1,'fadeIn':0,'fadeOut':0,'zoom':1,'sat':1,'contrast':1,'light':0}
  job=api('export?channel=If%20Kungfu',dict(name='test',ratio='9:16',clips=[clip('video'),clip('video')],sounds=[dict(clip('audio'),start=1)]))
  for _ in range(150):
   time.sleep(.2)
   task=api('task?id='+job['id'])
   if task['state']!='running': break
  assert task['state']=='done',task
  out=next(home.glob('videos/*/*.mp4'))
  info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',out]))['streams']
  assert [x['codec_name'] for x in info]==['h264','aac']
  assert abs(float(info[0]['duration'])-2)<.05 and info[0]['height']==1920
  def peak(t):
   data=subprocess.check_output(['ffmpeg','-loglevel','error','-ss',t,'-i',out,'-t','0.5','-f','s16le','-'])
   return max(memoryview(data).cast('h'))
  assert peak('0.2')<50 and peak('1.2')>500
  print('PASS vertical cuts, silent source, delayed audio, MP4')
 finally:
  proc.terminate();proc.wait()
