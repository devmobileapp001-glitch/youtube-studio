import csv,json,html
from pathlib import Path
from dialogue import stamp
def write(rows,script):
 lines=[];cards=[];captions=[];errors=[];refs=[];tracks=[]
 for row in rows:
  f=row['film'];s=row['spec'];name=s['id'];fps=f['fps']
  for shot in f['shots']:
   i=shot['start'];j=i+shot['frames'];mid=i+shot['frames']//2
   full=row['start']+i
   lines.append([name,shot['id'],full,full+j-i-1,stamp(full,fps),shot.get('move',''),shot['intent']])
   title=html.escape(f"{name} · {stamp(full,fps)} · {shot['intent']}")
   cards.append(f'<figure><img loading="lazy" src="{name}/review/{mid:06d}.jpg" alt="Review pending"><figcaption>{title}</figcaption></figure>')
  for c in f.get('cues',[]):
   a=row['start']+c['start'];b=row['start']+c['end']
   if c.get('voice'):tracks.append(dict(role='voice',file=name+'/'+c['voice'],frame=a,offset=c.get('offset',0),duration=(b-a)/fps,fade=.015,db=0))
   captions.append(f"{len(captions)+1}\n{stamp(a,fps)} --> {stamp(b,fps)}\n{c['text']}\n\n")
   if script:
    key=c.get('line');refs.append(key)
    if key not in script or ' '.join(script[key].split())!=' '.join(c['text'].split()):errors.append(f'{name} wording mismatch {key}')
 if script and refs!=list(script):errors.append('Line order, repeats or omissions differ from script')
 with open('Storyboard.csv','w',newline='',encoding='utf-8-sig') as out:
  w=csv.writer(out);w.writerow(['scene','shot','first_frame','last_frame','time','move','intent']);w.writerows(lines)
 Path('Storyboard.html').write_text('<!doctype html><meta charset="utf-8"><title>Storyboard</title><style>body{background:#181623;color:#ffe7bb;font:17px system-ui;display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr))}figure{margin:12px}img{width:100%}figcaption{padding:8px}</style>'+''.join(cards))
 Path('Captions.srt').write_text(''.join(captions))
 Path('audio-plan.json').write_text(json.dumps(dict(video='Picture.mp4',output='Master.mp4',tracks=tracks),indent=2))
 return errors
