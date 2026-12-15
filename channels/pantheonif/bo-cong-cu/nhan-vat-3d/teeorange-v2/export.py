from pathlib import Path
import os,shutil
tmp=Path(__file__).resolve().parent
repo=Path('/Users/user/youtube-studio/studio-web')
os.chdir(tmp)
rel='channels/pantheonif/bo-cong-cu/nhan-vat-3d/teeorange-v2/TeeOrange.blend'
Path(rel).parent.mkdir(exist_ok=True,parents=True);shutil.copy2('TeeOrange.blend',rel)
s=(repo/'catalog.py').read_text()
s=s[:s.index('sources=')]+'sources=[root/rel]\n'+s[s.index('def color'):]
exec(s.replace('if key not in chosen:return','').replace('else p.stem',"else 'TeeOrange v2'"))
exec((repo/'bake.py').read_text().replace('==10','==1'))
