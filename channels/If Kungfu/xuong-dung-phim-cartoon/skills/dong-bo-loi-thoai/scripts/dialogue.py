"""Build local captions and an RMS jaw track from timed cues and isolated voice files."""
import json,sys,subprocess as sp,array,math
from pathlib import Path
def stamp(i,fps):
 ms=round(1000*i/fps)
 return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def build(root,f,frames):
 fps=f['fps'];out=[];mouth={};last=0
 for i,c in enumerate(f.get('cues',[]),1):
  a,b=c['start'],c['end'];who=c.get('speaker')
  if type(a)!=int or type(b)!=int or not last<=a<b<=frames or not c['text'].strip():raise ValueError(f'Invalid/overlapping cue {i}')
  last=b;out.append(f"{i}\n{stamp(a,fps)} --> {stamp(b,fps)}\n{c['text']}\n\n")
  if not who:continue
  if who not in [p['name'] for p in f['actors']]:raise ValueError(who)
  vol=mouth.setdefault(who,[0]*frames)
  path=root/c['voice']
  if not path.is_file():raise FileNotFoundError(path)
  pcm=array.array('h',sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ss',str(c.get('offset',0)),'-t',str((b-a)/fps),'-ar','16000','-ac','1','-f','s16le','-']))
  if not pcm:raise ValueError('No voice samples')
  if sys.byteorder!='little':pcm.byteswap()
  levels=[]
  for k in range(b-a):
   chunk=pcm[round(16000*k/fps):round(16000*(k+1)/fps)]
   levels.append(math.sqrt(sum(x*x for x in chunk)/max(1,len(chunk))))
  peak=max(60,sorted(levels)[int(.91*len(levels))])
  for k,l in enumerate(levels):
   vol[a+k]=round(min(1,max(0,l/peak-.04))**.64*.75+.25*(vol[a+k-1] if k else 0),3)
 (root/'Captions.srt').write_text(''.join(out))
 (root/'mouth.json').write_text(json.dumps(mouth))
if __name__=='__main__':
 f=json.loads(Path('film.json').read_text());build(Path('.'),f,sum(int(s['seconds']*f['fps']+.5) for s in f['shots']))
