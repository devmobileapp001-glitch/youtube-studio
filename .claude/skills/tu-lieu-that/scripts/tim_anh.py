"""Tìm ảnh/video tư liệu có giấy phép mở trên Wikimedia Commons, chỉ lấy CC0 / public domain / công chức Mỹ.
Dùng API công khai (không vượt chống bot). Ghi nguồn + giấy phép từng file vào nguon.csv."""
import json,sys,os,re,csv,urllib.parse,urllib.request,time
H=os.path.dirname(os.path.abspath(__file__)); UA={'User-Agent':'QueSoiVangBac-research/1.0 (education; contact via channel)'}
OK=re.compile(r'(cc0|public domain|pd[- ]|pdm|us gov|government|no restrictions)',re.I)
def api(**p):
    p['format']='json'; u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=30))
def find(q,n=12,kind='bitmap'):
    r=api(action='query',generator='search',gsrsearch=f'{q} filetype:{kind}',gsrnamespace=6,gsrlimit=n,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=1920)
    out=[]
    for pg in (r.get('query',{}).get('pages',{}) or {}).values():
        ii=(pg.get('imageinfo') or [{}])[0]; m=ii.get('extmetadata',{})
        lic=(m.get('LicenseShortName',{}).get('value','') or '')
        if not OK.search(lic): continue
        out.append(dict(title=pg['title'],lic=lic,w=ii.get('width'),h=ii.get('height'),url=ii.get('thumburl') or ii.get('url'),orig=ii.get('url'),page=ii.get('descriptionurl'),mime=ii.get('mime'),artist=re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:80]))
    return out
if __name__=='__main__':
    for q in sys.argv[1:]:
        res=find(q)
        print('##',q,len(res))
        for x in res: print('  ',x['w'],'x',x['h'],'|',x['lic'],'|',x['title'][:70])
