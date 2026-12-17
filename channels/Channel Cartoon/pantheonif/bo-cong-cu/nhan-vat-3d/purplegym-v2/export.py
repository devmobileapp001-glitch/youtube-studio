from pathlib import Path
import os,shutil
tmp=Path(__file__).resolve().parent
repo=Path('/Users/user/youtube-studio/studio-web')
os.chdir(tmp)
rel='channels/pantheonif/bo-cong-cu/nhan-vat-3d/purplegym-v2/PurpleGym.blend'
Path(rel).parent.mkdir(exist_ok=True,parents=True);shutil.copy2('PurpleGym.blend',rel)
s=(repo/'catalog.py').read_text()
s=s[:s.index('sources=')]+'sources=[root/rel]\n'+s[s.index('def color'):]
exec(s.replace('if key not in chosen:return','').replace('else p.stem',"else 'PurpleGym v2'"))
exec((repo/'bake.py').read_text().replace('==10','==1'))
