import sys,os
from pathlib import Path
home=Path(__file__).resolve().parent
for n in sys.argv[sys.argv.index('--')+1:]:
 p=home/n/'build.py'
 print('Building',n,flush=True)
 exec(compile(p.read_text(),str(p),'exec'),{'__file__':str(p)})
