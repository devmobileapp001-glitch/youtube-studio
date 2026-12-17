def check(rows):
 notes=[];designs={};previous={}
 for row in rows:
  s=row['spec'];f=row['film'];now={}
  for a in f['actors']:
   name=a['name'];key=(name,s.get('costumes',{}).get(name,'default'))
   sig=row['designs'][name]
   if key in designs and designs[key]!=sig:notes.append(f"{s['id']} changed design {key}")
   designs[key]=sig
   def state(end):
    t=f['total']-1 if end else 0
    pose=(a.get('beats') or [a])[-1 if end else 0]
    at=pose['at'] if not end or a.get('beats') else a.get('to',a['at'])
    items=sorted((p['hand'],p['kind'],p.get('color')) for p in a.get('props',[]) if p.get('start',0)<=t<p.get('end',f['total']))
    return (at,pose['yaw'],pose['mode'],items)
   now[name]=state(True)
   if s.get('continuous') and name in previous and state(False)!=previous[name]:notes.append(f"{s['id']} recheck position, facing, mode or props for {name}")
  if s.get('continuous') and set(previous)!=set(now):notes.append(s['id']+' changed cast')
  previous=now
 return notes
