from pathlib import Path
import base64,os
s=Path('../magic-toon-v6/DriftPlus/actor.mjs').read_text()
def sub(a,b,repl):
 global s
 i=s.index(a);s=s[:i]+repl+'\n'+s[s.index(b,i):]
def read(name):return Path('src/'+name).read_text()
sub('options={...','const scene=',"options={id:DEFAULT_ID,...options}")
sub('const skin=','const edge=',read('head.js'))
sub('head.scale.setScalar','// A single grid',read('face.js')+read('hair.js'))
sub('ball(body,.024','function handTone',read('clothes.js'))
sub('const ivory=','function makeHand','const ivory=skin,linen=K?trim:N?wrap:A?gold:streak,nail=skin,seam=crease')
sub(' float hem=', ' gl_FragColor=vec4(c,1.);'+chr(96), ''' float a=abs(x-.5);
 vec3 belt=vec3(.026,.019,.039);
 vec3 edge=vec3(.92,.48,.13);
 if(y<.046)c=belt;
 if(abs(y-.061)<.005)c=edge;
 float y0=.365+.022*sin(6.283*x);
 if(abs(y-y0)<.063)c=${N?'vec3(.9,.65,.38)':O?'vec3(.40,.106,.049)':'belt'};
 if(abs(abs(y-y0)-.05)<.006)c=edge;
 if(${N?'true':'false'}&&y>.425&&a>.235){
 float u=x>.5?x-1.:x;
 float crossing=.45*(y-.661)+.02;
 float r=abs(u-crossing);
 if(y>.66&&abs(u)<crossing)c=vec3(.018,.124,.158);
 if(y>.64&&abs(u+crossing)<.029)c=vec3(.66,.6,.5);
 if(r<.033)c=vec3(.95,.825,.63);
 if(abs(r-.029)<.004)c=edge;
 }
 if(y>.425&&a>.24){
 float off=abs(.5-a);
 if(${K?'true':'false'}&&off<.012)c=belt;
 if(${A?'true':'false'}&&off<.07+.13*(y-.48))c=belt;
 if(${A?'true':'false'}&&abs(off-.07-.13*(y-.48))<.006)c=edge;
 }
 if(${N?'true':'false'}&&y<.30&&abs(y-.164-.067*sin(x*62.83))<.008)c=vec3(.16,.66,.56);
 if(${O?'true':'false'}&&abs(.5-a-.14)<.032)c=belt;''')
s=s.replace('grid(hero,64,40,dye,.016)','grid(hero,64,40,dye,.007)').replace('let z=Math.sign(si)','let z=(O?1.16:K?1.09:F?.94:1)*Math.sign(si)').replace('let hemi=-.163','let hemi=(N?-.26:A?-.096:O?-.28:-.16)')
s=s.replace('upper=limb(hero,.102,.073,cloth),lower=limb(hero,.077,.048,cloth)','upper=limb(hero,A?.087:O?.112:.096,O?.106:.074,A?skin:cloth,.006),lower=limb(hero,O?.107:.073,.048,A?skin:K?trim:cloth,.006)')
sub('for(let o of [thigh,shin])','ball(shoe,.057', '''for(let j=0;j<(K?2:4);j++){
let y=.54+j*.1
loft(shin,[[y,.089-j*.002],[y+.032,.088-j*.002]],j===0?gold:trim,.002)}
loft(upper,[[.29,.105,.105],[.41,.103,.103]],K?trim:N?wrap:A?gold:cloth,.002)
loft(upper,[[.36,.106],[.377,.106]],gold,0)''')
s=s.replace('[1.107,.001]],wrap,.008','[1.107,.001]],linen,.004').replace("basic('b3a68d')","gold")
s=s.replace('.49+.398*(head.scale.x-1)','.239').replace('-.30*head.scale.x','-.221*head.scale.x').replace('s*.224)','s*(O?.261:K?.247:.211))')
s=s.replace('const amp=style!=="drift"?0:idle?.014:run?.077:.04','const amp=idle?.012:run?.113:.043').replace('run?.134:.014','run?.035:.006')
s=s.replace("-.055,.82,.63","-.32,.65,.89").replace(".045-w,.045+w","-.065-w,-.065+w")
s=s.replace("1.29+look","1.44+look")
s=s.replace('m,w=.015','m,w=.007')
s=s.replace("limb(hero,.11,.09,pants)","limb(hero,O?.122:.11,O?.121:N?.083:.094,pants)").replace("limb(hero,.089,.069,pants)","limb(hero,O?.122:.093,O?.088:.069,pants)")
s=s.replace("if(y<.046)c=belt;", """if(y<.046)c=belt;
 if(${K?'true':'false'}&&y<.29&&a>.18&&a<.365&&abs(y-.165-.075*cos(26.*(a-.28)))<.008)c=vec3(.98,.33,.06);
 if(${A?'true':'false'}&&abs(y-.192)+abs(fract(16.*x)-.5)*.2<.065)c=vec3(.29,.068,.055);
 if(${O?'true':'false'}&&y<.3&&abs(y-.19-.024*cos(106.*x))<.012)c=vec3(.25,.25,.4);""")
s=s.replace("(.025+(run?.052:0)","(.04+(run?.052:0)").replace("-.221*head.scale.x","-.14*head.scale.x")
s=s.replace("-.022,-.14","-.04,-.14")
s=s.replace("body.rotation.set(-hip.z*.5,-turn, -tilt)","body.rotation.set(-hip.z*.24,-turn*.5, -tilt)")
s=s.replace("const g=group(parent);g.scale.set(1.09,1.09,s*1.09)","const g=group(parent);g.scale.set(.96,.96,s*.96)")
s=s.replace('mix(l[2],h[2],q)+fold+waist','mix(l[2],h[2],q)+fold+waist-(F?.033:0)*Math.exp(-(((v-.4)/.18)**2))')
s=s.replace('mix(l[1],h[1],q)+fold','mix(l[1],h[1],q)-(F?.026:0)*Math.exp(-(((v-.4)/.18)**2))+fold')
s=s.replace('const neck=limb(hero','const neck=limb(hero')
three=Path(os.environ['THREE_DIR'])
v=read('view.html').replace('THREE_DATA',base64.b64encode((three/'build/three.module.min.js').read_bytes()).decode()).replace('Cận tóc','Cận mặt').replace("mode='walk'","mode='idle'").replace('az=.83,el=.14','az=1.17,el=.04').replace('focus.y+=.094','focus.y+=.018').replace('3.04:3.39','1.18:3.39').replace('1.49,0','1.156,0').replace(':7.22',':5.65').replace('data-mode="idle"','data-mode="idle" class="on"').replace('data-mode="walk" class="on"','data-mode="walk"')
for i,name in enumerate(['Kian','Nari','Amara','Orin']):
 p=Path(name);p.mkdir(exist_ok=True)
 code=s.replace('DEFAULT_ID',str(i)).replace("'MagicToon'",repr(name))
 (p/'actor.mjs').write_text(code)
 (p/'viewer.html').write_text(v.replace('/*ACTOR*/',code).replace('/*CONFIG*/',"{name:'"+name+"',hair:'drift'}"))
