# ngày 2026-12-17 | loại công cụ | nguồn If Kungfu | tags audio | tóm tắt Đồng bộ danh mục vào Frame Studio
from pathlib import Path
import csv,hashlib,json,re
assets=Path(__file__).resolve().parent
packs={'ifk-action-v2':'Hành động V2','ifk-disaster':'Nổ, sập và xe','ifk-audio':'Nhạc và SFX'}
def sync(html):
    data={}
    for pack,name in packs.items():
        with (assets/pack/'sounds.csv').open(encoding='utf-8-sig') as f:
            for r in csv.DictReader(f):
                p=assets/pack/r['file']
                assert p.is_file(),p
                src='/file/'+hashlib.sha256(str(p.relative_to(assets.parent)).encode()).hexdigest()[:20]
                assert src not in data
                data[src]=dict(pack=name,title=r['title'],group=r['category'].split(' ',1)[1],seconds=float(r['seconds']),cue=r['scene'],bpm=r['bpm'],loop=r['playback']=='Loop',file=p.name)
    value=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    html,n=re.subn(r'(<script id="sound-bank" type="application/json">).*?(</script>)',lambda m:m[1]+value+m[2],html,flags=re.S)
    assert n==1
    return html
if __name__=='__main__':
    page=assets.parents[3]/'studio-web/index.html'
    page.write_text(sync(page.read_text()))
