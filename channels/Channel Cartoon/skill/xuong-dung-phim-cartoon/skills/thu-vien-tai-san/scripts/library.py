import hashlib,json
from pathlib import Path
def hashfile(path):
 h=hashlib.sha256()
 with open(path,'rb') as src:
  for block in iter(lambda:src.read(1048576),b''):h.update(block)
 return h.hexdigest()
def inventory(folder,f):
 files=[p for p in folder.iterdir() if p.suffix in ('.js','.cjs','.mjs','.py','.json','.html') and p.name not in ['shots.json','Studio.html','mouth.json','render-qa.json','review-qa.json','audio.json','cache.json'] and not p.name.endswith('.qa.json')]
 files.extend(folder/'actors'/s for s in ('cast.json','rig.mjs','ensemble.mjs'))
 for cue in f.get('cues',[]):
  if cue.get('speaker'):files.append(folder/cue['voice'])
 assets={str(p.relative_to(folder)):hashfile(p) for p in files}
 cast=json.loads((folder/'actors/cast.json').read_text())
 designs={a[0]:hashlib.sha256(json.dumps(a,sort_keys=True).encode()).hexdigest() for a in cast}
 return assets,{a['name']:designs[a['name']] for a in f['actors']}
