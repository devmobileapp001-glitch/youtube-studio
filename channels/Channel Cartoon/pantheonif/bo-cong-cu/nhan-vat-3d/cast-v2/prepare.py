from pathlib import Path
root=Path(__file__).parent
for row in (root/'cast.txt').read_text().splitlines():
 n=row.split()[0];d=root/n;d.mkdir(exist_ok=True)
 s=(root/'template.py').read_text()
 def sub(a,b,value):
  global s
  i=s.index(a);s=s[:i]+value+s[s.index(b,i):]
 sub("skin=mat(","rig,j=",f"cfg='{row}'\n"+(root/'colors').read_text())
 sub("loft('Varsity'"," x=.132*sx*s",(root/'clothes').read_text())
 sub("peach=mat(","next(n for n","peach=skin\n")
 sub("for s in [-1,1]:","from mathutils import Quaternion",(root/'hair').read_text())
 s=s.replace('Bo',n).replace('1.18,skin','(1.055 if girl else 1.18),skin').replace('],cream,ft','],shoe,ft').replace('],cream,[fa','],sleeve,[fa').replace('(.94,.031,.062,orange),(.954,.006,.064,cream)','(.94,.031,.062,cuff),(.954,.006,.064,sleeve)').replace('],m,fa,.002','],m if not tee else skin,fa,.002').replace("def surface(",(root/'sleeves').read_text()+"def surface(")
 s=s.replace('.28*q**','jaw*q**').replace('.020*g(', '(.016 if girl else .023)*g(').replace('.030 if top else -.023','.030*eye if top else -.023*eye').replace('.018*(1-u**2)','(.012 if girl else .019)*(1-u**2)').replace('1.774+.014','1.771+.018').replace('1.609-.013','1.609-(.016 if girl else .010)').replace('x=s*.084','x=s*(.083 if girl else .086)').replace('1.719,.028,.029','1.719,.028*eye,.029*eye').replace('1.718,.024,.025','1.718,.024*eye,.025*eye').replace('1.722,.0175,.021','1.722,.0175*eye,.021*eye').replace('range(155)','range(119)').replace('k/154','k/118').replace('i/192 for i in range(192)','i/152 for i in range(152)')
 s=s.replace('sc.frame_set(1)\nfor p,e','rig.scale=(scale,)*3\nsc.frame_set(1)\nfor p,e').replace("cam.location=(5*", "z*=scale;scale_camera=height_factor\n cam.location=(5*").replace('def pose(a,z,scale):','def pose(a,z,height_factor):').replace('cam.data.ortho_scale=scale','cam.data.ortho_scale=scale_camera*scale').replace('2.21','2.40').replace('1.03,2.40','1.10,2.40').replace("1.71 if name","1.76 if name").replace('else 1.03,.81','else 1.10,.93').replace("('portrait',0,1),('turn',39,1),('profile',86,1)","('portrait',0,1)")
 (d/'build.py').write_text(s)
 (d/'export.py').write_text((root/'exportbase.py').read_text().replace('bo-v2',n.lower()+'-v2').replace('Bo',n))
