"""Scene-level resumable build. All paths are relative to the movie directory."""
import argparse,sys,re,json,time,hashlib,subprocess as sp
from pathlib import Path
import art,board,continuity,library,finish,dialogue
def save(path,data):
 p=Path(path);temp=p.with_suffix('.next.json')
 temp.write_text(json.dumps(data,ensure_ascii=False,indent=2));temp.replace(p)
def load(path):return json.loads(Path(path).read_text())
def command(folder,mode):sp.run(['node','film.cjs',mode],cwd=folder,check=True)
def main():
 parser=argparse.ArgumentParser()
 parser.add_argument('mode',choices=['plan','review','render','join'])
 parser.add_argument('--force',action='append',default=[])
 args=parser.parse_args()
 book=load('movie.json');rows=[];index={};t=0;fmt=None;notes=[];shots=[]
 for spec in book['scenes']:
  name=spec['id']
  if not re.fullmatch('[a-z0-9][a-z0-9_-]*',name) or name in index:raise ValueError(name)
  folder=Path(name)
  f=json.loads(sp.check_output(['node','-e',"console.log(JSON.stringify(require('./camera.cjs')(require('./film.json'))))"],cwd=folder))
  fmt0={k:f[k] for k in ('width','height','fps')}
  if fmt and fmt!=fmt0:raise ValueError('Different fps or dimensions in '+name)
  fmt=fmt0
  assets,designs=library.inventory(folder,f)
  sig=hashlib.sha256(json.dumps(assets,sort_keys=True).encode()).hexdigest()
  index[name]={'inputs':assets,'cast':designs}
  rows.append(dict(spec=spec,film=f,start=t,key=sig,designs=designs))
  notes+=art.compare(spec,book.get('art',{}),load(folder/'scene.json'),f)
  t+=f['total'];shots.extend(f['shots'])
 if not rows or set(args.force)-set(index):raise ValueError('Check scene IDs')
 save('assets.json',index);save('timeline.json',{**fmt,'shots':shots,'frames':t})
 notes+=continuity.check(rows)
 errors=board.write(rows,book.get('script',{}))
 save('checks.json',{'errors':errors,'review':notes})
 print('frames',t,'review',notes,flush=True)
 if errors:raise ValueError(errors)
 if args.mode=='plan':return
 report={}
 for row in rows:
  name=row['spec']['id'];folder=Path(name);cache=folder/'cache.json';film=folder/'Film.mp4'
  if args.mode=='review':
   command(folder,'review');continue
  meta=load(cache) if cache.exists() else {}
  reuse=meta.get('key')==row['key'] and film.is_file() and library.hashfile(film)==meta.get('output')
  if args.mode=='join' and not reuse:raise ValueError('Missing or stale scene '+name)
  start=time.monotonic()
  if not reuse or name in args.force and args.mode=='render':
   command(folder,'render')
   sp.run([sys.executable,'qa.py','Film.mp4','--plan','film.json'],cwd=folder,check=True)
   save(cache,dict(key=row['key'],output=library.hashfile(film)))
   status='rendered'
  else:status='reused'
  report[name]={'status':status,'seconds':round(time.monotonic()-start,3),'warnings':load(folder/'render-qa.json')['warnings']}
  save('render-log.json',report);print(name,status,flush=True)
 if args.mode in ['render','join']:finish.join(rows)
if __name__=='__main__':main()
