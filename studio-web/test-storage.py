import tempfile,pathlib,shutil,json,time,subprocess,urllib.request as h
base=pathlib.Path(tempfile.mkdtemp())
base.mkdir(parents=True,exist_ok=True)
for f in ['studio-web/server.mjs','studio-web/work.mjs','studio-web/editor.mjs','channels/If Kungfu/xuong-dung-phim-cartoon/skills/ve-nhan-vat-svg/assets/rig.mjs','channels/If Kungfu/xuong-dung-phim-cartoon/skills/ve-nhan-vat-svg/assets/ensemble.mjs']:
 (base/f).parent.mkdir(parents=True,exist_ok=True)
 shutil.copy(pathlib.Path(__file__).resolve().parents[1]/f,base/f)
import os
p=subprocess.Popen(['node','studio-web/server.mjs'],cwd=base,env={**os.environ,'PORT':'4617'})
time.sleep(.8)
origin='http://127.0.0.1:4617'
def req(route,body=None):
 data=body if isinstance(body,bytes) else json.dumps(body).encode() if body!=None else None
 return json.load(h.urlopen(h.Request(origin+'/'+route,data,{'Origin':origin,'X-Studio':'1'})))
try:
 c=req('create',dict(type='channels',name='New Channel'))
 assert c in req('status')['channels']
 a=req('create',dict(type='scripts',name='Test Script'))
 for s in ['Hello','World']:
  req('save?id='+a,dict(name='Test',text=s))
 assert req('text?id='+a)['history'][0]['text']=='Hello'
 b=req('create',dict(type='films',name='Test Movie'))
 t=req('import?name=abc.jpg&type=thumbs',b'test-fixture')
 req('save?id='+b,dict(name='Demo',title='My movie',description='Test',keywords='a, b',links=[a],cover=t))
 req('save?id='+b,dict(fav=True,archived=True))
 x=next(x for x in req('api?scan=1') if x['id']==b)
 assert x['cover']==t and x['links']==[a] and x['archived'] and x['fav'] and x['title']=='My movie'
 assert req('api?channel=New%20Channel')==[]
 print('PASS create channel, scripts, versions, film, cover, links, metadata, save/archive and isolation')
finally:p.terminate();p.wait()
