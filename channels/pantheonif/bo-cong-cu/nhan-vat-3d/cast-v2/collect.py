from pathlib import Path
import shutil,json
rows=[]
for line in Path('cast.txt').read_text().splitlines():
 n=line.split()[0]; p=Path(n)/'models'
 row=json.loads((p/'models.json').read_text())[0]
 assert row['name']==n and row['bones']==49 and row['duration']==4 and row['tracks']>=10
 rows.append(row)
 shutil.copy2(p/(row['key']+'.glb'),'models')
Path('models/models.json').write_text(json.dumps(rows,indent=2))
