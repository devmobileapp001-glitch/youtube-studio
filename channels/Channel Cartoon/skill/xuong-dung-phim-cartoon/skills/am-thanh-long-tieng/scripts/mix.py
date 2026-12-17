"""Mix local, cleared audio stems against a film. Frame zero is the first picture."""
import sys,json,subprocess as sp,math
from pathlib import Path
from fractions import Fraction
def probe(p):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(p)]))['streams']
def num(x,lo,hi):
 if not isinstance(x,(float,int)) or not math.isfinite(x) or not lo<=x<=hi: raise ValueError(str(x))
 return x
cfg=json.loads(Path(sys.argv[1] if len(sys.argv)>1 else 'audio.json').read_text())
src=Path(cfg.get('video','Film.mp4'))
v=next(s for s in probe(src) if s['codec_type']=='video')
fps=float(Fraction(v['avg_frame_rate']));length=float(v['duration'])
args=['ffmpeg','-nostdin','-v','error','-n','-i',str(src)]
chains=[];groups={'voice':[],'music':[],'ambience':[],'sfx':[]}
for i,a in enumerate(cfg['tracks'],1):
 p=Path(a['file'])
 if not p.is_file(): raise FileNotFoundError(p)
 args+=['-i',str(p)]
 start=num(a['frame'],0,length*fps)/fps
 if start>=length: raise ValueError('Track starts after picture')
 offset=num(a.get('offset',0),0,86400)
 available=float(next(s for s in probe(p) if s['codec_type']=='audio').get('duration',length))
 dur=min(length-start,available-offset,num(a.get('duration',length),0,86400))
 if dur<=0: raise ValueError('No usable samples')
 gain=num(a.get('db',0),-96,18)
 fade=min(num(a.get('fade',.05),0,60),dur/2)
 tag='s'+str(i)
 chains.append(f'[{i}:a:0]atrim=start={offset}:duration={dur},asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume={gain}dB,afade=t=in:d={fade},afade=t=out:st={dur-fade}:d={fade},adelay={round(start*48000)}S:all=1,apad,atrim=duration={length}[{tag}]')
 groups[a['role']].append('['+tag+']')
def combine(tags,out):
 chains.append(''.join(tags)+f'amix=inputs={len(tags)}:duration=longest:normalize=0[{out}]')
 return '['+out+']'
buses={k:combine(tags,k) for k,tags in groups.items() if tags}
if not buses: raise ValueError('No tracks')
if 'voice' in buses and 'music' in buses and cfg.get('duck',True):
 chains+=['[voice]asplit=2[vo][side]','[music][side]sidechaincompress=threshold=0.035:ratio=5:attack=20:release=300[bed]']
 buses.update(voice='[vo]',music='[bed]')
combine(list(buses.values()),'mix')
chains.append('[mix]alimiter=limit=0.82:level=false:latency=true[out]')
sp.run(args+['-filter_complex',';'.join(chains),'-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',cfg.get('output','Master.mp4')],check=True)
