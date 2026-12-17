# If Kungfu | Offline playback pack | lossless encoding of Blender renders
from pathlib import Path
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
import json,base64
def encode(p):
 w=Path('web')/(p.stem+'.webp')
 Image.open(p).save(w,lossless=True,method=2)
 return 'data:image/webp;base64,'+base64.b64encode(w.read_bytes()).decode()
with ThreadPoolExecutor(4) as pool: urls=list(pool.map(encode,sorted(Path('frames').glob('*.png'))))
bones=Path('bones.json').read_text()
assert len(urls)==len(json.loads(bones))==198
Path('Reed.html').write_text(Path('viewer.html').read_text().replace('__BONES__',bones).replace('__URLS__',json.dumps(urls)))
