"""Decode the delivered file and report errors separately from creative review cues."""
import sys,subprocess as sp,json,re,argparse
from pathlib import Path
from fractions import Fraction
p=argparse.ArgumentParser()
p.add_argument('video');p.add_argument('--plan');p.add_argument('--require-audio',action='store_true');p.add_argument('--report')
a=p.parse_args()
errors=[];cues=[];data={'file':a.video,'errors':errors,'review':cues}
def run(*cmd):
 return sp.run(cmd,capture_output=True,text=True)
try:
 probe=run('ffprobe','-v','error','-show_streams','-of','json',a.video)
 if probe.returncode: raise ValueError(probe.stderr)
 streams=json.loads(probe.stdout)['streams']
 v=next(s for s in streams if s['codec_type']=='video' and not s.get('disposition',{}).get('attached_pic'))
 audio=next((s for s in streams if s['codec_type']=='audio'),None)
 fps=float(Fraction(v['avg_frame_rate']));duration=float(v['duration'])
 data.update(width=v['width'],height=v['height'],fps=fps,duration=duration,audio=bool(audio))
 if not audio and a.require_audio: errors.append('Missing audio')
 if audio and abs(float(audio.get('duration',duration))-duration)>max(.1,2/fps): cues.append('Check difference in audio and video duration')
 cmd=['ffmpeg','-nostdin','-v','info','-nostats','-xerror','-progress','pipe:1','-i',a.video,'-map','0:v:0','-vf','scale=480:-2,blackdetect=d=0.25:pix_th=0.08,freezedetect=n=-52dB:d=0.8']
 if audio:cmd+=['-map','0:a:0','-af','silencedetect=n=-50dB:d=1.2,ebur128=peak=true:framelog=verbose']
 result=run(*cmd,'-fps_mode','passthrough','-f','null','-')
 if result.returncode: errors.append(result.stderr[-650:])
 counts=re.findall(r'^frame=\s*(\d+)',result.stdout,re.M)
 data['frames']=int(counts[-1]) if counts else 0
 if not data['frames']: errors.append('No decoded frames')
 if a.plan:
  f=json.loads(Path(a.plan).read_text())
  expected=sum(int(s['seconds']*f['fps']+.5) for s in f['shots'])
  for key,value in dict(width=f['width'],height=f['height'],fps=f['fps'],frames=expected).items():
   if abs(data[key]-value)>.001: errors.append(f'{key} expected {value}, found {data[key]}')
 for line in result.stderr.splitlines():
  if re.search(r'(black_start|freeze_(start|end|duration)|silence_(start|end))',line): cues.append(line.split('] ')[-1])
 if audio:
  for key,pat in [('lufs',r'I:\s+(-?[\d.]+) LUFS'),('peak_dbtp',r'Peak:\s+(-?[\d.]+) dBFS')]:
   hits=re.findall(pat,result.stderr)
   if hits:data[key]=float(hits[-1])
  if data.get('peak_dbtp',-100)>-1:cues.append('Check true peak')
  if data.get('lufs',-100)<-60:cues.append('Check near-silent audio')
except Exception as ex: errors.append(str(ex) or type(ex).__name__)
data['status']='error' if errors else 'review' if cues else 'no_automatic_flags'
dest=Path(a.report or a.video+'.qa.json')
if dest.resolve()==Path(a.video).resolve():raise ValueError('Report must be a different file')
dest.write_text(json.dumps(data,ensure_ascii=False,indent=2))
print(data['status'],dest)
sys.exit(1 if errors else 0)
