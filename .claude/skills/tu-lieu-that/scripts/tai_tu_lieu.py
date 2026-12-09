"""Tải tư liệu có giấy phép mở theo manifest JSON vào channels/vang-bac/tu-lieu-that/ và ghi nguon.csv.
Chạy: ~/lemo-opuscar/.venv/bin/python tai_tu_lieu.py manifest.json   (CHỈ chạy khi người dùng đã đồng ý tải)
Pexels: curl https://www.pexels.com/download/video/<ID>/ (chuyển hướng sang CDN), cắt 9 giây, bỏ tiếng, 1080p30.
Commons: API công khai, chỉ lấy CC0 / public domain / no restrictions."""
import os,sys,csv,subprocess,json,urllib.parse,urllib.request,re
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','..','..','channels','vang-bac','tu-lieu-that'))
UA={'User-Agent':'QueSoiVangBac-research/1.0'}
os.makedirs(ROOT+'/video',exist_ok=True); os.makedirs(ROOT+'/anh',exist_ok=True)
M=json.load(open(sys.argv[1],encoding='utf-8')); NG=ROOT+'/nguon.csv'
rows=[r for r in csv.reader(open(NG,encoding='utf-8-sig'))][1:] if os.path.exists(NG) else []
have={r[0] for r in rows}
for v in M.get('pexels',[]):
    f=f"video/{v['ten']}.mp4"; out=f'{ROOT}/{f}'; raw=out+'.goc'
    if not os.path.exists(out):
        subprocess.run(['curl','-sL','-m','180','-o',raw,f"https://www.pexels.com/download/video/{v['id']}/"],check=True)
        if os.path.getsize(raw)<200000: os.remove(raw); print('lỗi tải',v['ten']); continue
        subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-t','9','-an','-vf','scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-f','mp4',out],check=True); os.remove(raw)
    if f not in have: rows.append([f,v['mo_ta'],'Pexels',f"https://www.pexels.com/video/{v['slug']}-{v['id']}/",'Pexels License'])
    print('ok',v['ten'],flush=True)
def api(**p):
    p['format']='json'; return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p),headers=UA),timeout=30))
for t in M.get('commons',[]):
    pg=list(api(action='query',titles='File:'+t,prop='imageinfo',iiprop='url|extmetadata',iiurlwidth=2400)['query']['pages'].values())[0]
    ii=(pg.get('imageinfo') or [{}])[0]; lic=ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value','')
    if not re.search(r'cc0|public domain|no restrictions',lic,re.I): print('bỏ (giấy phép):',t,lic); continue
    n=re.sub(r'[^a-z0-9]+','-',t.lower().rsplit('.',1)[0]).strip('-')[:40]; f=f'anh/{n}.jpg'; out=f'{ROOT}/{f}'
    if not os.path.exists(out):
        tmp=out+'.tmp'; subprocess.run(['curl','-sL','-m','120','-A',UA['User-Agent'],'-o',tmp,ii.get('thumburl') or ii['url']],check=True)
        subprocess.run(['sips','-s','format','jpeg','-Z','2400',tmp,'--out',out],capture_output=True); os.remove(tmp)
    if f not in have: rows.append([f,t.rsplit('.',1)[0],'Wikimedia Commons',ii.get('descriptionurl',''),lic])
    print('ok',n,lic,flush=True)
with open(NG,'w',encoding='utf-8-sig',newline='') as fo:
    w=csv.writer(fo); w.writerow(['file','mo_ta','nguon','url','giay_phep']); w.writerows(rows)
