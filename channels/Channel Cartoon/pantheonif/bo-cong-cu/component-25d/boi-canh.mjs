import { perspective, layer, shade, path } from './phoi-canh.mjs';
import { finishWall, finishes } from './noi-that.mjs';

export const views = {
  'bo-hall': { label:'Hành lang nhà Bo', eye:[.84,1.53,-.18], at:[.92,1.25,3.80], lens:.70 },
  'bo-door': { label:'Cửa phòng tắm Bo', eye:[.49,1.45,1.44], at:[1.74,1.09,2.83], lens:.68 },
  'bo-bath': { label:'Phòng tắm Bo', eye:[4.29,1.61,3.08], at:[2.47,1.09,2.67], lens:.70 },
  'bo-kitchen': { label:'Bếp nhà Bo', eye:[.85,1.66,6.59], at:[1.0,1.08,8.87], lens:.85 },
  'cleo-bath': { label:'Phòng tắm Cleo', eye:[1.1,1.60,-.21], at:[1.13,1.10,1.71], lens:.70 },
  'cleo-hall': { label:'Hành lang nhà cũ Cleo', eye:[-1.11,1.48,3.68], at:[-.23,1.03,1.20], lens:.85 },
  'school-stage': { label:'Hội trường từ cuối lối đi', eye:[-2.45,2.45,1.47], at:[.1,1.95,10.1], lens:1.03 },
  'school-crowd': { label:'Khán giả nhìn từ sân khấu', eye:[.4,2.33,10.82], at:[.13,1.13,6.18], lens:.81 },
  'bus-stop': { label:'Bến xe và phố', eye:[-2.4,1.58,-3.0], at:[1.65,1.70,4.0], lens:.90 },
  'bus-interior': { label:'Bên trong xe buýt', eye:[.20,1.58,.25], at:[.1,1.14,5.65], lens:.73 },
  'cleo-porch': { label:'Hiên nhà mới Cleo', eye:[-1.03,1.58,-3.75], at:[1.10,1.21,.12], lens:.91 },
  'cleo-foyer': { label:'Sảnh nhà mới Cleo', eye:[.88,1.67,.08], at:[1.58,1.12,2.91], lens:.84 },
};

const floor = ([x,z,X,Z], y=0) => [[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]];
function tiles(g, rect, color, spacing=.40, stride=spacing) {
  const [x,z,X,Z]=rect;
  for (let a=x,i=0;a<X-.001;a+=spacing,i++) {
    for (let b=z,j=0;b<Z-.001;b+=stride,j++) {
      const variant = 1+((i*7+j*11)%9-4)*.018;
      g.face(floor([a,b,Math.min(X,a+spacing),Math.min(Z,b+stride)]),shade(color,variant),{edge:shade(color,.78)});
    }
  }
}
function wall(g, axis, base, from, to, H, col, cut=[], finish) {
  const side = Math.sign(g.camera.eye[axis==='x'?0:2]-base);
  const material=finish?.kind?finish:finish?.[side];
  const thickness=finish?.thickness??(material ? .07 : .035);
  const give = (a,b,y,h,paint=col) => {
    if (b-a<.001 || h-y<.001) return;
    const rect = axis==='x'?[base-thickness,a,base+thickness,b]:[a,base-thickness,b,base+thickness];
    g.box(rect,y,h,paint);
    if(material) {
      const p=(u,Y)=>axis==='x'?[base+side*.072,Y,u]:[u,Y,base+side*.072];
      g.group([p(a,y),p(b,y),p(b,h),p(a,h)],detail=>{
        finishWall(detail,axis,base,side,[from,to],{from:a,to:b,bottom:y,top:h},material);
      },-.035);
    }
  };
  let cursor=from;
  for (const {span:[a,b],low=0,high} of [...cut].sort((p,q)=>p.span[0]-q.span[0])) {
    give(cursor,a,0,H);
    give(a,b,0,low);
    give(a,b,high,H);
    cursor=b;
  }
  give(cursor,to,0,H);
}
function door(g,{axis='x',base,start,width,height=2.05,angle=0,color='#70464c',hardware='#b3905a',round=false,hinged='low',slot=false}) {
  const u=hinged==='low'?1:-1;
  const p=(a,y,depth=0) => {
    const n = Math.sin(angle)*a+depth*Math.cos(angle);
    const s = start+u*(Math.cos(angle)*a-depth*Math.sin(angle));
    return axis==='x'?[base+n,y,s]:[s,y,base+n];
  };
  const face=(a,b,y,Y,col,depth=0) => g.face([p(a,y,depth),p(b,y,depth),p(b,Y,depth),p(a,Y,depth)],col,{lit:shade(col,1.12),edge:shade(col,.77)});
  const casing = round ? '#879b89' : '#c5a789';
  const wallSide = Math.sign(g.camera.eye[axis==='x'?0:2]-base)||-1;
  const framePoint=(a,y,depth)=>axis==='x'?[base+wallSide*depth,y,start+u*a]:[start+u*a,y,base+wallSide*depth];
  const frame=(a,b,y,Y)=>{
    const p=(u,v)=>framePoint(u,v,.105), q=(u,v)=>framePoint(u,v,.067);
    g.group([p(a,y),p(b,y),p(b,Y),p(a,Y)],f=>{
      f.face([q(a,y),p(a,y),p(a,Y),q(a,Y)],shade(casing,.66));
      f.face([q(b,y),p(b,y),p(b,Y),q(b,Y)],shade(casing,.81));
      f.face([p(a,y),p(b,y),p(b,Y),p(a,Y)],casing,{lit:shade(casing,1.2),edge:shade(casing,.83)});
      f.line(p(a+.009,y+.009),p(b-.009,y+.009),shade(casing,1.18),.009);
      f.line(p(a+.009,y+.009),p(a+.009,Y-.009),shade(casing,1.18),.009);
    },-.015);
  };
  for (const a of [-.067,width+.007]) frame(a,a+.06,0,height+.076);
  frame(-.067,width+.067,height,height+.075);
  const [ex,,ez]=g.camera.eye;
  const normal=axis==='x'?[(ex-base),(ez-start)]:[(ez-base),(ex-start)];
  const faceVisible=normal[0]*Math.cos(angle)-u*normal[1]*Math.sin(angle)<0;
  const show=faceVisible?-1:1;
  g.face([p(width,.018,-.022),p(width,.018,.022),p(width,height,.022),p(width,height,-.022)],shade(color,.73),{lit:shade(color,.99)});
  g.face([p(.001,height,-.022),p(width,height,-.022),p(width,height,.022),p(.001,height,.022)],shade(color,.81));
  face(0,width,.018,height,color,.022*show);
  for (const [bottom,top] of [[.25,.93],[1.17,1.86]]) {
    face(.135,width-.135,bottom,top,shade(color,.71),.025*show);
    face(.155,width-.155,bottom+.022,top-.024,shade(color,1.03),.027*show);
    face(.177,width-.177,bottom+.046,top-.046,shade(color,.92),.032*show);
  }
  for (const y of [.35,1.7]) face(.02,.074,y,y+.12,shade(hardware,.76),.031*show);
  const handle=p(width-.15,1.02,show*.041);
  g.drawAt(handle,q=>{
    const gfx=g.context;
    const r=.025*q.ppm;
    const l=q.x-r*2.4,t=q.y-r*2.4;
    const gradient=gfx.createLinearGradient(l,0,l+5*r,0);
    gradient.addColorStop(0,shade(hardware,.62));
    gradient.addColorStop(.44,shade(hardware,1.36));
    gradient.addColorStop(1,shade(hardware,.89));
    gfx.fillStyle=gradient;
    gfx.beginPath();gfx.roundRect(l,t,3.2*r,5.5*r,r*.7);gfx.fill();
    gfx.fillStyle=shade(hardware,1.3);
    gfx.beginPath();gfx.roundRect(q.x-r,q.y-r*.52,round?2*r:4*r,1.13*r,r*.54);gfx.fill();
    if (slot&&faceVisible) {
      gfx.beginPath();
      for(let i=0;i<10;i++){
        const a=-Math.PI/2+i*Math.PI/5,radius=i%2?r*.37:r*.72;
        const x=q.x+Math.cos(a)*radius,y=q.y+r*1.9+Math.sin(a)*radius;
        i?gfx.lineTo(x,y):gfx.moveTo(x,y);
      }
      gfx.closePath();gfx.fillStyle='#5785bc';gfx.fill();
    }
  });
}

function spot(g, point, radius, rgb) {
  g.drawAt(point,q=>{
    const gfx=g.context;
    const r=radius*q.ppm,grad=gfx.createRadialGradient(q.x,q.y,0,q.x,q.y,r);
    grad.addColorStop(0,`rgba(${rgb},.24)`);
    grad.addColorStop(1,`rgba(${rgb},0)`);
    gfx.fillStyle=grad;gfx.fillRect(q.x-r,q.y-r,2*r,2*r);
  });
}
function oval(g,p,rx,ry,color,{edge,shine=0,stretch=1}={}) {
  g.drawAt(p, q=>{
    const gfx=g.context;
    if (shine) {
      const a=gfx.createLinearGradient(q.x-rx*q.ppm,q.y-ry*q.ppm,q.x+rx*q.ppm,q.y+ry*q.ppm);
      a.addColorStop(0,shade(color,1+shine));a.addColorStop(1,shade(color,.70));gfx.fillStyle=a;
    } else gfx.fillStyle=color;
    gfx.beginPath();gfx.ellipse(q.x,q.y,rx*q.ppm,ry*q.ppm,stretch-1,0,2*Math.PI);gfx.fill();
    if(edge){gfx.strokeStyle=edge;gfx.lineWidth=1;gfx.stroke();}
  });
}
function panel(g,axis,base,a,b,y,Y,color,opt={}) {
  const p=(s,h)=>axis==='x'?[base,h,s]:[s,h,base];
  g.face([p(a,y),p(b,y),p(b,Y),p(a,Y)],color,opt);
  return p;
}
function throughOpening(g, axis, distance, [a,b], height, fill) {
  const point=(v,y)=>axis==='x'?[distance,y,v]:[v,y,distance];
  const bounds=[point(a,0),point(b,0),point(b,height),point(a,height)]
    .map(p=>g.camera.point(p));
  if(bounds.some(p=>p===null))return;
  const interior=layer(g.context,g.camera);
  fill(interior);
  g.drawAt(point((a+b)/2,height/2),()=>{
    const c=g.context;
    c.save();path(c,bounds);c.clip();interior.flush();c.restore();
  });
}
function windowPanel(g,axis,base,a,b,y,Y,tag) {
  const mirror=tag==='mirror';
  const p=panel(g,axis,base,a,b,y,Y,mirror?'#798783':'#668994',{lit:mirror?'#bec3b5':'#98afb1',edge:'#423e42',alpha:.96});
  for (const t of [.08,.35,.65]) {
    const w=b-a,h=Y-y;
    g.face([p(a+w*t,y),p(a+w*(t+.07),y),p(a+w*Math.min(.99,t+.27),Y),p(a+w*(t+.22),Y)],'#d5e3e4',{alpha:.17,bias:-.009});
  }
  if(!mirror){
    const m=(a+b)/2;
    g.line(p(m,y),p(m,Y),'#54545a',.026);
    g.line(p(a,(y+Y)/2),p(b,(y+Y)/2),'#54545a',.026);
    for(const h of [y,Y])g.line(p(a,h),p(b,h),'#656869',.041);
    for(const u of [a,b])g.line(p(u,y),p(u,Y),'#747875',.041);
  }else{
    for(const h of [y,Y])g.line(p(a,h),p(b,h),'#aaa69b',.018);
    for(const u of [a,b])g.line(p(u,y),p(u,Y),'#8b8a84',.018);
  }
}
function fixture(g,q,color,top,legs=false) {
  const {rect}=q,[x,z,X,Z]=rect;
  if(legs) {
    for(const a of [x+.035,X-.075])for(const b of [z+.035,Z-.075])g.box([a,b,a+.045,b+.045],0,top-.055,shade(color,.8));
    g.box(rect,top-.074,top,color);
  } else g.box(rect,.04,top-.044,color);
  g.box([x-.016,z-.012,X+.014,Z+.013],top-.040,top,shade(color,1.2));
}
function shadow(g,[x,z,X,Z],weight=.24) {
  const centre=[(x+X)/2,.003,(z+Z)/2];
  g.drawAt(centre,p=>{
    const gfx=g.context;
    const u=(X-x)*p.ppm*.58,v=(Z-z)*p.ppm*.25;
    const grad=gfx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,`rgba(24,16,30,${weight})`);grad.addColorStop(1,'rgba(24,16,30,0)');
    gfx.save();gfx.translate(p.x,p.y);gfx.scale(u,v);gfx.fillStyle=grad;gfx.fillRect(-1,-1,2,2);gfx.restore();
  });
}
function carton(g,rect,bottom,height,col='#997256') {
  const [x,z,X,Z]=rect, middle=(x+X)/2;
  g.box(rect,bottom,bottom+height,col,{edge:'#735447'});
  g.face(floor([middle-.033,z,middle+.033,Z],bottom+height+.002),'#c7aa83',{bias:-.012});
  panel(g,'z',z-.004,middle-.033,middle+.033,bottom+height-.08,bottom+height,'#b39774',{bias:-.01});
  panel(g,'z',z-.005,x+.055,Math.min(X-.04,x+.20),bottom+height*.31,bottom+height*.54,'#d8c8a9',{bias:-.014});
}
function basin(g,q,side='front') {
  const [x,z,X,Z]=q.rect,y=q.height;
  const mx=(x+X)/2,mz=(z+Z)/2;
  oval(g,[mx,y+.045,mz],side==='front'?.23:.29,.070,'#e9dfd0',{shine:.21,edge:'#baae9f'});
  oval(g,[mx,y+.054,mz+.016],.16,.037,'#a69d93',{shine:.1});
  oval(g,[mx,y+.055,mz+.02],.027,.010,'#5d6567');
  const a=side==='front'?[mx,y,mz-.16]:[X-.12,y,mz];
  g.line(a,[a[0],y+.20,a[2]],'#9ea4a3',.032);
  g.line([a[0],y+.20,a[2]],[mx,y+.20,mz],'#e0dcd3',.027);
  g.line([mx,y+.20,mz],[mx,y+.15,mz],'#b2b7b6',.024);
  for(const shift of [-.13,.13])g.box([mx+shift-.018,mz-.19,mx+shift+.018,mz-.15],y,y+.047,'#bdc4c4');
}
function shower(g,q) {
  const [x,z,X,Z]=q.rect;
  g.box(q.rect,0,.09,'#a8b0aa');
  windowPanel(g,'z',z+.006,x,X,.09,1.97,'shower');
  for(const a of [x,X-.025])g.box([a,z,a+.025,z+.035],.09,2.0,'#839291');
  g.line([X-.17,1.06,z-.018],[X-.17,1.25,z-.018],'#c1cecb',.017);
}
function chair(g,x,z,{height=.45,color='#745d59',facing=1}={}) {
  const b=.224,depth=.39;
  const minZ=z-depth/2,maxZ=z+depth/2;
  for(const X of [x-b+.023,x+b-.049])for(const Z of [minZ+.028,maxZ-.052])g.box([X,Z,X+.022,Z+.024],.004,height,'#625b5b');
  g.box([x-b,minZ,x+b,maxZ],height-.06,height,color);
  const back=z-.17*facing;
  for(const X of [x-b+.013,x+b-.032])g.box([X,back-.009,X+.021,back+.012],height,.87,'#626367');
  g.box([x-b,back-.032,x+b,back+.032],.67,.92,shade(color,.81),{edge:shade(color,.66)});
}

function ceiling(p, rect, y, color, lamps=[]) {
  const shape=floor(rect,y);
  p.group(shape,g=>{
    g.face(shape,shade(color,.83),{lit:shade(color,1.15)});
    for(const [x,z] of lamps){
      const disc=(r,Y,col)=>g.face(Array.from({length:24},(_,i)=>{
        const angle=i*Math.PI/12;return [x+r*Math.cos(angle),Y,z+r*Math.sin(angle)];
      }),col);
      disc(.106,y-.002,shade(color,.70));
      disc(.082,y-.004,'#e3c299');
      disc(.058,y-.007,'#ffedc6');
    }
  });
}
function frameArt(g,axis,base,direction,[a,b],[y,Y],palette) {
  const p=(u,h,depth)=>axis==='x'?[base+depth*direction,h,u]:[u,h,base+depth*direction];
  const shape=(d,points)=>points.map(([u,h])=>p(u,h,d));
  const quad=(x,X,v,V)=>[[x,v],[X,v],[X,V],[x,V]];
  const outer=quad(a,b,y,Y);
  g.group(shape(.105,outer),f=>{
    f.face(shape(.104,quad(a-.016,b+.013,y-.025,Y-.01)),'#524a4f',{alpha:.29});
    f.face(shape(.128,outer),palette[0],{lit:shade(palette[0],1.31),edge:shade(palette[0],.77)});
    f.face(shape(.131,quad(a+.024,b-.024,y+.024,Y-.024)),'#decdbb');
    const A=a+.049,B=b-.049,low=y+.049,hi=Y-.049,mid=(low+hi)/2;
    f.face(shape(.132,quad(A,B,low,hi)),palette[1]);
    f.face(shape(.133,[[A,low],[B,low],[B,mid+.01],[B-.084,mid+.036],[A+.139,mid-.025],[A+.064,mid+.013],[A,mid-.015]]),palette[2]);
    f.face(shape(.134,[[A,low],[B,low],[B,mid-.065],[A+.15,mid-.094],[A+.077,mid-.038],[A,mid-.045]]),palette[3]);
  },-.01);
}
function joinery(g,axis,face,[from,to],[bottom,top],count,color,direction) {
  const p=(v,y,d)=>axis==='x'?[face+direction*d,y,v]:[v,y,face+direction*d];
  const size=(to-from)/count;
  const shape=(d,a,b,y,Y)=>[p(a,y,d),p(b,y,d),p(b,Y,d),p(a,Y,d)];
  g.group(shape(.012,from,to,bottom,top),f=>{
    for(let i=0;i<count;i++){
      const a=from+i*size+.028,b=a+size-.056,y=bottom+.029,Y=top-.033;
      f.face(shape(.012,a,b,y,Y),shade(color,.73),{lit:shade(color,.99)});
      f.face(shape(.018,a+.018,b-.018,y+.014,Y-.016),color,{lit:shade(color,1.16)});
      f.face(shape(.022,a+.045,b-.045,y+.050,Y-.051),shade(color,.86),{lit:shade(color,1.05),edge:shade(color,1.20)});
      const u=(a+b)/2;
      f.line(p(u-.040,Y-.085,.033),p(u+.040,Y-.085,.033),'#e2c29b',.013);
      f.line(p(u-.040,Y-.096,.032),p(u+.040,Y-.096,.032),'#866650',.008);
    }
  },-.034);
}

function boHome(p,g,L,view,state) {
  const B=L.BO_HOME,{hall,bathroom,closet,kitchen}=B.rooms;
  const {hallBo,bathBo,kitchen: kitchenFinish}=finishes;
  const inBath=view==='bo-bath',inKitchen=view==='bo-kitchen';
  const outsideBath=!inBath&&!inKitchen;
  const bathOpen=state.open??inBath;
  if (!inKitchen) {
    const hallShell=g=>{
      tiles(g,hall,'#805741',.17,.77);
      tiles(g,closet,'#62514d',.28);
      wall(g,'x',0,0,6.45,2.55,'#998171',[{span:[3.73,4.51],high:2.05}],hallBo);
      wall(g,'z',6.45,-1.2,3.42,2.55,'#9d7d69',[{span:[.18,1.55],high:2.15}],hallBo);
      if(g.camera.eye[2]>.14){
        wall(g,'z',0,0,1.72,2.55,'#aa8a7a',[{span:[.27,1.19],high:2.1}],hallBo);
        door(g,{axis:'z',base:0,start:.27,width:.92,height:2.1,color:'#6f534c'});
      }
      ceiling(g,hall,2.447,'#bda48e',[[.86,.92],[.86,2.71],[.86,4.80]]);
    };
    const bathShell=g=>{
      tiles(g,bathroom,'#b6a496',.31);
      wall(g,'z',1.8,1.72,4.62,2.55,'#bea797',[],bathBo);
      wall(g,'z',4.48,1.72,4.62,2.55,'#a99a91',[],bathBo);
      wall(g,'x',4.62,1.8,4.48,2.55,'#a69993',[{span:[2.42,3.34],low:1.52,high:2.22}],bathBo);
      ceiling(g,bathroom,2.447,'#d8c9b9',[[3.4,2.92]]);
    };
    if(inBath)bathShell(p);
    else hallShell(p);
    if(bathOpen)throughOpening(p,'x',1.72,[2.33,3.21],2.05,inBath?hallShell:bathShell);
    wall(p,'x',1.72,0,6.45,2.55,'#b48d7c',[{span:[2.33,3.21],high:2.05}],{'-1':hallBo,1:bathBo});
    const doorAngle=bathOpen?(state.angle??1.24):0;
    door(g,{base:1.72,start:2.33,width:.88,angle:doorAngle,slot:true});
    if (outsideBath) {
      const closetAngle=state.closetAngle??0;
      door(g,{base:0,start:3.73,width:.78,height:2.02,angle:closetAngle,color:'#ac927b'});
      if(closetAngle>.06){
        throughOpening(g,'x',0,[3.73,4.51],2.02,inside=>{
          inside.box([-.87,3.73,-.70,4.51],0,1.99,'#745b58');
          for(const level of [.47,1.03,1.56]){
            inside.box([-.84,3.75,-.12,4.48],level,level+.045,'#a68d76');
            inside.box([-.69,3.82,-.43,4.37],level+.046,level+.16,level>.95?'#a99382':'#857c80');
          }
        });
      }
      frameArt(g,'x',1.72,-1,[.82,1.38],[1.32,1.77],['#8c674e','#bd9185','#856e77','#6c555a']);
      frameArt(g,'x',0,1,[1.47,2.02],[1.45,1.94],['#8e6d57','#c8a286','#987d73','#725d65']);
      frameArt(g,'x',0,1,[2.15,2.58],[1.45,1.88],['#8e6d57','#c4a79a','#887b8b','#765e64']);
    }
  }
  if (!inBath) {
    tiles(p,kitchen,'#88634b',.20,.69);
    wall(p,'z',10.05,-1.2,3.42,2.55,'#b49178',[{span:[.61,1.93],low:1.18,high:2.08}],kitchenFinish);
    wall(p,'x',3.42,6.45,10.05,2.55,'#a7846d',[],kitchenFinish);
    wall(p,'x',-1.20,6.45,10.05,2.55,'#ad9784',[],hallBo);
    ceiling(p,kitchen,2.447,'#c1a58d',[[.20,8.24],[2.11,8.99]]);
  }
  const F=B.fixtures;
  if(view==='bo-hall'||view==='bo-door'){
    shadow(g,F.shoeBench.rect);fixture(g,F.shoeBench,'#694936',.45,true);
    g.box([.08,.29,.35,1.16],.44,.50,'#c1ab95');
    g.box([.05,1.31,.35,1.54],0,.57,'#614737');
    shadow(g,F.towelBasket.rect);g.box(F.towelBasket.rect,0,.38,'#957764');
    for(const z of [4.98,5.07,5.16,5.25])g.line([.04,.12,z],[.04,.35,z],'#b29672',.014);
    if(state.guard)chair(g,.30,2.87,{color:'#a88e78'});
  }
  const bathroomProps=objects=>{
    fixture(objects,F.bathroomVanity,'#7b533d',.86);basin(objects,F.bathroomVanity);
    joinery(objects,'z',F.bathroomVanity.rect[3],[2.04,3.32],[.09,.81],3,'#825b46',1);
    objects.box([2.40,1.906,2.82,1.963],1.953,2.047,'#9f8179');
    oval(objects,[2.61,1.966,2.005],.171,.037,'#f1d8b1',{shine:.19});
    spot(objects,[2.62,1.91,1.98],.29,'255,221,183');
    windowPanel(objects,'z',1.842,2.11,3.23,1.12,1.91,'mirror');
    windowPanel(objects,'x',4.584,2.42,3.34,1.52,2.21);
    shower(objects,F.shower);
    objects.face(floor([2.56,2.86,3.23,3.39],.01),'#6d6a72',{edge:'#8b8388'});
    objects.box([3.07,2.02,3.14,2.13],.86,.98,'#5e88a3');
    objects.line([3.1,.98,2.08],[3.1,1.08,2.09],'#a6c8df',.016);
  };
  if(view==='bo-bath')bathroomProps(g);
  else if (bathOpen && view!=='bo-kitchen')throughOpening(g,'x',1.72,[2.33,3.21],2.05,bathroomProps);
  const kitchenProps=objects=>{
    fixture(objects,F.kitchenTable,'#8d5e42',.75,true);
    for(const q of [[-.02,7.58,1],[1.66,8.14,1],[.77,8.69,-1]])chair(objects,q[0],q[1],{facing:q[2],color:'#95796c'});
    fixture(objects,F.counter,'#855e44',.90);
    joinery(objects,'x',2.78,[6.85,9.11],[.10,.85],3,'#956b50',-1);
    objects.box([2.93,7.07,3.38,8.95],1.45,2.25,'#9b7458');
    joinery(objects,'x',2.93,[7.07,8.95],[1.45,2.25],3,'#a17a5d',-1);
    objects.box([2.96,9.22,3.38,10.012],1.99,2.257,'#987356');
    for(const q of [[-1.13,9.57,.57,10.01],[1.97,9.57,2.74,10.01]]){
      objects.box(q,1.44,2.25,'#9b7458');
      joinery(objects,'z',q[1],[q[0],q[2]],[1.45,2.25],q[2]-q[0]>1?3:1,'#a78264',-1);
    }
    objects.box([-1.13,9.44,2.76,10.016],.10,.89,'#856349');
    joinery(objects,'z',9.44,[-1.13,2.76],[.13,.83],5,'#936d52',-1);
    objects.box([-1.16,9.40,2.77,10.016],.88,.94,'#c5ae91');
    objects.line([-.83,.94,9.399],[2.61,.94,9.399],'#dac5a7',.013);
    oval(objects,[1.27,.944,9.715],.35,.078,'#a4a3a1',{shine:.25,edge:'#a89b8d'});
    oval(objects,[1.27,.946,9.715],.31,.057,'#747577',{shine:.2});
    objects.line([1.29,.94,9.90],[1.29,1.13,9.90],'#9da59f',.023);
    objects.line([1.29,1.13,9.90],[1.29,1.13,9.76],'#d1d4c9',.022);
    objects.box([-.49,9.65,-.35,9.81],.94,1.09,'#a87e60');
    for(const dx of [0,.04,.08])objects.line([-.466+dx,1.08,9.718],[-.49+dx,1.24+dx,9.715],'#956c47',.016);
    for(const [x,col] of [[-.23,'#7b9274'],[-.046,'#c9b095'],[.130,'#a67654']]){
      objects.box([x,9.65,x+.12,9.80],.94,1.092,col);
      objects.box([x-.004,9.646,x+.123,9.803],1.09,1.108,shade(col,.82));
    }
    frameArt(objects,'x',-1.2,1,[7.65,8.42],[1.38,1.99],['#8d6c57','#c59379','#987476','#765853']);
    objects.box([2.84,9.13,3.37,9.92],.015,2.03,'#969ca0');
    objects.line([2.82,1.01,9.31],[2.82,1.68,9.31],'#cac9c3',.026);
    windowPanel(objects,'z',10.013,.61,1.93,1.18,2.08);
    carton(objects,[.61,7.91,1.0,8.28],.75,.065,'#c3915f');
  };
  if(view==='bo-kitchen')kitchenProps(g);
  else if(view!=='bo-bath')throughOpening(g,'z',6.45,[.18,1.55],2.15,kitchenProps);
  if(inKitchen){
    g.line([1.05,2.442,8.02],[1.05,2.244,8.02],'#947961',.02);
    oval(g,[1.05,2.24,8.02],.155,.055,'#dfba83',{shine:.3});
    spot(g,[1.05,2.22,8.02],.37,'255,213,154');
  }
  p.face(floor([1.68,2.33,1.80,3.21],.012),'#baa796',{bias:-.02});
  if(state.portal) {
    const x=1.721,a=2.33,b=3.21;
    panel(g,'x',x,a,b,0,2.05,'#78c6d8',{lit:'#d8eff7',alpha:.22});
    for(const z of [a,b])g.line([x,.02,z],[x,2.04,z],'#a1e4ef',.018);
  }
}
function cleoOld(p,g,L,view,state) {
  const C=L.CLEO_OLD,F=C.fixtures;
  const {hallCleo,bathCleo}=finishes;
  const inside=view==='cleo-bath';
  wall(p,'x',0,0,4.18,2.5,'#8c9a83',[{span:[.72,1.61],high:2.05}],{'-1':hallCleo,1:bathCleo});
  const hallShell=g=>{
    tiles(g,C.rooms.hall,'#7b5748',.18,.62);
    wall(g,'x',-1.55,0,4.18,2.5,'#96776b',[],hallCleo);
    wall(g,'z',0,-1.55,0,2.5,'#947568',[],hallCleo);
    ceiling(g,C.rooms.hall,2.447,'#c1a398',[[-.72,1.56],[-.72,3.14]]);
  };
  const bathroomShell=g=>{
    tiles(g,C.rooms.bathroom,'#7b9690',.33);
    wall(g,'z',3.30,0,2.70,2.5,'#91a39a',[],bathCleo);
    wall(g,'x',2.70,0,3.30,2.5,'#83938c',[{span:[2.65,3.12],low:1.61,high:2.19}],bathCleo);
    ceiling(g,C.rooms.bathroom,2.447,'#bccec0',[[1.4,1.85]]);
  };
  if(inside)bathroomShell(p);
  else hallShell(p);
  const open=state.open!==false;
  if(open)throughOpening(p,'x',0,[.72,1.61],2.05,inside?hallShell:bathroomShell);
  if(!inside){
    frameArt(g,'x',-1.55,1,[.82,1.31],[1.5,1.92],['#8a6755','#aaa39b','#6b8678','#60716a']);
    frameArt(g,'x',-1.55,1,[1.66,2.04],[1.5,1.85],['#866252','#bc9781','#917977','#766559']);
  }
  door(g,{base:0,start:.72,width:.89,angle:state.open===false?0:(state.angle??1.32),color:'#839583',hardware:'#c5cbca',round:true});
  const movingBoxes=(objects,q,y)=>{
    shadow(objects,q.rect);
    carton(objects,q.rect,0,y);
    const [x,z,X,Z]=q.rect;
    carton(objects,[x+.04,z+.022,X-.03,Z-.03],y,y*.95,'#a4815e');
  };
  const bathroomProps=g=>{
    windowPanel(g,'x',2.663,2.65,3.12,1.61,2.19);
    shower(g,F.shower);fixture(g,F.vanity,'#627966',.86);basin(g,F.vanity,'side');
    joinery(g,'x',F.vanity.rect[0],[1.83,2.95],[.085,.81],2,'#6b8172',-1);
    for(const [y,col] of [[1.03,'#d7cfc1'],[1.109,'#9b9e83']]){
      g.box([2.54,1.29,2.63,1.59],y-.021,y+.034,col);
      g.line([2.537,y,1.30],[2.537,y,1.54],shade(col,.83),.009);
    }
    g.line([2.586,.975,1.22],[2.586,.975,1.65],'#a3b0a8',.024);
    g.box([2.572,1.295,2.582,1.552],.735,.965,'#d6d6c6');
    windowPanel(g,'x',2.645,1.94,2.62,1.09,1.94,'mirror');
    fixture(g,F.stool,'#986b48',.44,true);
    movingBoxes(g,F.bathroomBoxes,.32);
    g.face(floor(F.duckMat.rect,.013),'#c7b08d',{edge:'#ac9679'});
    oval(g,[1.15,.023,1.11],.161,.062,'#d9ad4d',{shine:.18});
    oval(g,[1.07,.025,1.17],.063,.042,'#daad4c');
    g.box([2.43,2.59,2.51,2.69],.87,.98,'#c28c85');
    oval(g,[2.47,.982,2.64],.046,.022,'#d39b90',{shine:.16});
    oval(g,[2.47,.984,2.64],.031,.014,'#6d4c4a');
    oval(g,[2.52,.936,2.64],.029,.032,'#bf887f',{edge:'#d59d8d'});
    g.face(floor([2.30,2.70,2.48,2.82],.865),'#587796',{bias:-.02});
    oval(g,[2.43,.919,2.86],.056,.041,'#d6aa49',{shine:.25});
    oval(g,[2.40,.973,2.86],.036,.035,'#d6aa49',{shine:.28});
    oval(g,[2.37,.965,2.857],.021,.012,'#d18a46');
  };
  const hallProps=objects=>{
    fixture(objects,F.hallBench,'#866047',.44,true);
    movingBoxes(objects,F.hallBoxes,.52);
  };
  if(inside)bathroomProps(g);
  else hallProps(g);
  if(open)throughOpening(g,'x',0,[.72,1.61],2.05,inside?hallProps:bathroomProps);
  if(state.portal && inside)panel(g,'x',.002,.72,1.61,0,2.05,'#8ed4e4',{alpha:.23,lit:'#cbeaf6'});
}

function school(p,g,L,state,crowd,drawAudience) {
  const S=L.SCHOOL_FAIR,F=S.fixtures;
  tiles(p,S.room,'#4a5364',.88);
  wall(p,'z',14.6,-6.45,6.45,5.1,'#475063');
  wall(p,'x',-6.45,0,14.6,5.1,'#3a4559',[{span:[10.8,12],high:2.29}]);
  wall(p,'x',6.45,0,14.6,5.1,'#535f70',[{span:[9.10,13.90],low:2.56,high:4.05}]);
  windowPanel(g,'x',6.41,9.10,13.90,2.56,4.05);
  for(const x of [-5.6,-4.25,-2.9,-1.55,-.2,1.15,2.5,3.85,5.2]) {
    g.box([x,14.52,x+1.1,14.59],.70,4.38,'#536073',{edge:'#333e52'});
  }
  const [x,z,X,Z]=S.stage.rect;
  p.box(S.stage.rect,0,S.stage.height,'#9c6d51');
  for(let i=0;i<3;i++) {
    const y=.154*(i+1),z0=S.stage.stepsRect[1]+i*.23;
    p.box([4.28,z0,5.23,10.65],0,y,'#8b715d');
  }
  for(let a=x+.25;a<X;a+=.32)g.line([a,.463,z],[a,.463,Z],'#7b5948',.009);
  for(const a of [-.64,.64])g.line([a,.01,1.25],[a,.01,10.65],'#b99066',.023);
  const screen=panel(g,'z',13.73,-3.3,3.3,1.78,4.56,state.feed?'#c9d8dd':'#ece2d7',{lit:'#f0ebe0',edge:'#2a303e'});
  for(const a of [-3.33,3.33])g.line(screen(a,1.75),screen(a,4.59),'#5b535a',.074);
  if(state.feed)g.drawAt([0,2.98,13.72],q=>{
    const c=g.context;
    c.fillStyle='#586f7d';c.font=`600 ${.21*q.ppm}px system-ui`;c.textAlign='center';
    c.fillText(state.feed,q.x,q.y);
  });
  for(const q of [F.speakerLeft,F.speakerRight]) {
    const [a,b,A,B]=q.rect,x=(a+A)/2;
    for(const dx of [-.21,.21])g.line([x,1.33,b+.2],[x+dx,.47,b-.14],'#33323c',.038);
    g.box(q.rect,1.15,1.92,'#2e3543');
    oval(g,[x,1.40,b-.021],.15,.15,'#212935',{shine:.2,edge:'#5c5d67'});
    oval(g,[x,1.74,b-.019],.075,.075,'#232a35',{shine:.3});
  }
  fixture(g,F.avDesk,'#6f6870',.75,true);
  g.box([-4.91,9.77,-4.46,10.06],.75,.793,'#3a455b');
  g.box([-4.91,10.00,-4.46,10.026],.79,1.10,'#657381');
  g.line([-4.31,.80,10.04],[-4.22,.15,10.02],'#272c39',.04);
  g.box(F.tannerTable.rect,.46,1.21,'#50546d',{edge:'#393e57'});
  carton(g,[2.96,11.67,3.91,12.03],1.21,.20,'#a07859');
  g.box([3.07,11.72,3.82,11.98],1.41,1.427,'#d0bd9f');
  g.line([3.54,1.43,11.96],[3.54,1.80,11.96],'#d3c7a8',.075);
  g.line([3.54,1.80,11.96],[3.54,1.80,11.80],'#d3c7a8',.075);
  g.line([3.54,1.80,11.80],[3.54,1.73,11.80],'#d3c7a8',.064);
  g.line([-5.06,4.78,11.70],[5.06,4.78,11.70],'#3a3b46',.06);
  for (const a of [-3.68,-2.24,2.24,3.68]) {
    g.box([a-.17,11.63,a+.17,11.81],4.45,4.77,'#3f4251');
    oval(g,[a,4.48,11.62],.15,.065,'#eac897',{shine:.30});
    spot(g,[a,4.44,11.62],.51,'250,210,150');
  }
  for(const actor of crowd?.audienceSeats??[]) {
    const {x,z}=actor;
    shadow(g,[x-.25,z-.27,x+.25,z+.27],.24);
    chair(g,x,z,{color:'#795568'});
    if (drawAudience)g.drawAt([x,S.seatY,z],seat=>drawAudience(g.context,g.camera,actor,seat,state));
  }
}

function tree(g,x,z,height=3.2,tone='#66734c') {
  const r=height*.028;
  g.box([x-r,z-r,x+r,z+r],0,height*.75,'#71614b');
  shadow(g,[x-.52,z-.45,x+.55,z+.55],.27);
  for(const [a,b,k] of [[0,.83,.24],[-.19,.68,.24],[.18,.70,.25],[-.05,1.02,.20],[.16,.93,.21]]) {
    oval(g,[x+height*a,height*b,z],height*k,height*k*.81,shade(tone,1+b*.15),{shine:.24});
  }
}
function blockHouse(g,[x,z,X,Z],height,color) {
  g.box([x,z,X,Z],0,height,color,{edge:shade(color,.74)});
  g.box([x-.055,z-.07,X+.055,Z+.06],height-.075,height+.062,shade(color,.77));
  for(let h=.51;h<height-.42;h+=1.06) {
    for(let a=x+.29;a<X-.33;a+=.81) {
      windowPanel(g,'z',z-.012,a,Math.min(X-.10,a+.47),h,h+.53);
      g.box([a-.039,z-.058,a+.50,z+.02],h-.027,h+.025,shade(color,1.24));
    }
  }
}
function bus(g,x,z) {
  const x2=x+2.19,z2=z+5.36;
  shadow(g,[x-.10,z-.07,x2+.10,z2+.08],.36);
  g.box([x,z,x2,z2],.43,2.58,'#c5bda9',{edge:'#858080'});
  for(const a of [x-.012,x2+.012]) {
    panel(g,'x',a,z+.15,z2-.15,.74,.91,'#3b777d',{edge:'#5e8a8d'});
    for(let b=z+.70;b<z2-.72;b+=.74)windowPanel(g,'x',a,b,b+.63,1.62,2.30);
    for(const b of [z+.92,z2-.84]) {
      oval(g,[a,.43,b],.33,.35,'#242935',{edge:'#171f26'});
      oval(g,[a,.44,b-.008],.18,.18,'#748083',{shine:.25});
      oval(g,[a,.44,b-.015],.065,.066,'#aab0aa');
    }
  }
  windowPanel(g,'z',z-.018,x+.14,x2-.14,1.51,2.39);
  g.box([x-.05,z-.058,x2+.05,z+.016],.44,.57,'#665e5b');
  panel(g,'z',z-.024,x+.65,x2-.65,2.40,2.51,'#394656');
  for(const a of [x+.21,x2-.21]) {
    oval(g,[a,.80,z-.029],.105,.06,'#f1d895',{shine:.23});
    spot(g,[a,.80,z-.04],.22,'255,224,162');
  }
  g.line([x+.12,1.46,z-.025],[x+.56,2.00,z-.026],'#343d43',.028);
  g.line([x2-.16,1.47,z-.026],[x2-.54,2.00,z-.026],'#343d43',.028);
}
function outdoors(p,g,view) {
  if(view==='bus-stop') {
    tiles(p,[-7,-3.3,3.38,18],'#a89b8f',.7);
    tiles(p,[3.41,-4.1,12.3,19],'#535a68',1.4,1.5);
    p.box([3.34,-4.1,3.56,19],-.14,.03,'#afada2');
    for(let z=-3.1;z<18;z+=2.8)g.line([7.95,.005,z],[7.95,.005,z+1.52],'#b4a17a',.051);
    for(let i=0;i<6;i++) {
      const z=3+i*2.58;
      blockHouse(g,[-6.65,z,-3.63,z+2.45],2.8+i%3*.51,['#af8a7e','#b98875','#978683'][i%3]);
      tree(g,-2.20,z+.64,2.46+i%3*.31);
    }
    for(const x of [-.28,1.17])for(const z of [1.13,4.33])g.box([x,z,x+.07,z+.07],.013,2.28,'#64747a');
    g.box([-.37,1.04,1.30,4.51],2.23,2.34,'#687578',{edge:'#4c6064'});
    windowPanel(g,'x',-.278,1.22,4.33,.57,2.25);
    fixture(g,{rect:[-.20,1.43,.20,3.92]},'#a27d63',.46,true);
    tree(g,1.6,6.4,3.15,'#7e8151');
    bus(g,3.74,3.6);
    return;
  }
  if(view==='bus-interior') {
    tiles(p,[-1.25,0,1.25,10.9],'#565b63',.52);
    for(const x of [-1.25,1.25]) {
      wall(p,'x',x,0,10.9,2.30,'#b7a895',[{span:[.41,10.5],low:.86,high:1.89}]);
      for(let i=0;i<8;i++) {
        const z=.44+i*1.31;
        windowPanel(g,'x',x+Math.sign(x)*.039,z,z+1.17,.86,1.89);
        g.box([x-.035,z,x+.035,z+.052],.86,1.92,'#686a72');
      }
    }
    wall(p,'z',10.9,-1.25,1.25,2.30,'#8d817b');
    windowPanel(g,'z',10.862,-.99,.99,1.14,1.88);
    for(let i=0;i<9;i++) {
      const z=1.85+i*.8;
      for(const x of [-.78,.78]) {
        g.box([x-.32,z-.16,x+.32,z+.16],.21,.47,'#50747d',{edge:'#405864'});
        g.box([x-.32,z+.13,x+.32,z+.22],.47,1.02,'#527682',{edge:'#3c5661'});
        g.line([x-.28,.32,z+.15],[x-.28,.012,z+.15],'#7a8586',.035);
      }
    }
    for(const x of [-.49,.49]) {
      g.line([x,2.08,.24],[x,2.08,10.4],'#cabda4',.045);
      for(const z of [1.01,3.44,5.84,8.15]) {
        g.line([x,2.08,z],[x,.016,z],'#aeb1a8',.042);
        oval(g,[x,1.89,z+.40],.062,.103,'#d2ab61',{edge:'#ad8849'});
      }
    }
    return;
  }
  const indoor=view==='cleo-foyer';
  tiles(p,[-3.35,-4.4,5.41,-.68],'#b3a393',.68);
  tiles(p,[-.64,0,3.87,4.84],'#a2755d',.21,.70);
  wall(p,'z',0,-2.4,4.75,3.69,'#ba9e8c',[{span:[.48,1.43],high:2.12},{span:[2.27,3.89],low:.70,high:2.13}]);
  wall(p,'z',4.84,-.64,3.87,2.66,'#b4a399',[{span:[1.85,3.25],low:.92,high:2.08}],finishes.foyer);
  wall(p,'x',3.87,0,4.84,2.66,'#ad9388',[],finishes.foyer);
  if(indoor) {
    wall(p,'x',-.64,0,4.84,2.66,'#b6a095',[],finishes.foyer);
    ceiling(p,[-.64,0,3.87,4.84],2.447,'#d5c1ab',[[.94,1.22],[2.2,3.29]]);
    frameArt(g,'x',3.87,-1,[1.81,2.63],[1.32,1.96],['#8c7362','#b8968a','#927d80','#626d72']);
  }
  for(let k=0;k<2;k++)p.box([.28,-.72+k*.32,1.65,0],0,.15*(k+1),'#ad9384');
  door(g,{axis:'z',base:0,start:.48,width:.95,height:2.12,angle:indoor?1.23:0,color:'#4d6280'});
  windowPanel(g,'z',-.041,.48,1.43,2.16,2.47);
  windowPanel(g,'z',-.044,2.27,3.89,.70,2.13);
  windowPanel(g,'z',4.80,1.85,3.25,.92,2.08);
  g.box([1.82,-.14,2.12,-.055],1.04,1.25,'#465560');
  for(const x of [.24,1.68]) {
    g.line([x,.87,-.61],[x,1.03,-.11],'#a4aba6',.047);
    for(const z of [-.60,-.19])g.line([x,.13,z],[x,.86,z],'#909891',.041);
  }
  if(!indoor) {
    tree(g,-1.35,-.29,2.8,'#838559');tree(g,3.22,-.34,.78,'#727d50');
    shadow(g,[-.45,-.65,.04,-.18]);
    g.box([-.45,-.62,.03,-.23],0,.45,'#c28872');
    for(const [a,b] of [[-.32,-.53],[-.12,-.34],[-.22,-.43]])oval(g,[a,.57,b],.11,.135,'#777c50',{shine:.35});
  } else {
    carton(g,[1.50,.27,1.93,.68],0,.56,'#b58a66');
    oval(g,[1.70,.600,.48],.067,.042,'#e3b348',{shine:.31});
    oval(g,[1.68,.653,.48],.039,.033,'#e8b950',{shine:.31});
    const bench=[2.11,4.21,3.51,4.72], table=[2.31,2.33,3.14,2.94];
    const rug=[1.71,1.78,3.70,3.76];
    g.face(floor(rug,.007),'#a08086',{edge:'#79616a'});
    g.face(floor([1.78,1.85,3.63,3.69],.008),'#ba9c96',{edge:'#866d74'});
    for(const z of [2.02,2.23,2.44,2.65,2.86,3.07,3.28,3.49]){
      g.face([[2.73,.009,z-.061],[2.96,.009,z],[2.73,.009,z+.061],[2.5,.009,z]],'#dbb9aa',{alpha:.5});
    }
    shadow(g,bench,.32);shadow(g,table,.32);
    fixture(g,{rect:bench},'#8f6a5a',.46,true);
    g.box([2.12,4.216,3.50,4.71],.46,.53,'#c7a49e');
    g.box([2.19,4.54,2.52,4.69],.53,.74,'#a18d92');
    g.box([3.14,4.54,3.46,4.69],.53,.72,'#b38179');
    g.box([1.82,4.71,3.27,4.82],.891,.932,'#c7ae92');
    for (const [a,b] of [[1.67,1.85],[3.25,3.43]]){
      g.box([a,4.712,b,4.76],.89,2.14,'#b2948f');
      g.line([a+.035,.895,4.709],[a+.035,2.12,4.709],'#caaea3',.019);
      g.line([b-.039,.895,4.708],[b-.039,2.12,4.708],'#8e7777',.017);
    }
    g.line([1.61,2.16,4.70],[3.49,2.16,4.70],'#907b74',.028);
    fixture(g,{rect:table},'#a27b61',.55,true);
    oval(g,[2.77,.561,2.66],.117,.046,'#a88b8b',{shine:.2});
    g.box([2.71,2.61,2.82,2.73],.552,.744,'#94858a');
    for(const [a,b] of [[2.69,.855],[2.79,.926],[2.85,.871]]){
      g.line([2.775,.735,2.653],[a,b,2.655],'#7e8d65',.009);
      oval(g,[a,b,2.651],.046,.037,'#aa7c80',{shine:.24});
    }
    const lx=1.44,lz=4.43;
    shadow(g,[lx-.19,lz-.16,lx+.19,lz+.16],.32);
    oval(g,[lx,.019,lz],.14,.042,'#8f7770',{shine:.12});
    g.line([lx,.025,lz],[lx,1.48,lz],'#998679',.022);
    g.face([[lx-.147,1.36,lz],[lx+.147,1.36,lz],[lx+.12,1.57,lz],[lx-.12,1.57,lz]],'#e3c09b',{lit:'#f6dfb5',edge:'#b29b8a'});
    oval(g,[lx,1.366,lz-.011],.14,.035,'#d8b186',{shine:.18});
    spot(g,[lx,1.40,lz-.020],.25,'250,212,159');
  }
}

export function drawSet(c, layout, name, state = {}) {
  const preset=views[name];
  if(!preset)throw new Error(`Unknown set: ${name}`);
  const {width,height}=c.canvas;
  c.save();c.setTransform(1,0,0,1,0,0);
  const sky=c.createLinearGradient(0,0,0,height);
  const outdoor=['bus-stop','cleo-porch'].includes(name);
  sky.addColorStop(0,outdoor?'#cf9fa4':'#283140');
  sky.addColorStop(.59,outdoor?'#e7bb9c':'#484353');
  sky.addColorStop(1,outdoor?'#a29187':'#3b342f');
  c.fillStyle=sky;c.fillRect(0,0,width,height);
  const camera=perspective({...preset,...state.camera},width,height);
  const p=layer(c,camera),g=layer(c,camera);
  if(name.startsWith('bo-'))boHome(p,g,layout.sets,name,state);
  else if(name.startsWith('school-'))school(p,g,layout.sets,{...state,view:name},state.crowd,state.drawAudience);
  else if(name==='cleo-hall'||name==='cleo-bath')cleoOld(p,g,layout.sets,name,state);
  else outdoors(p,g,name);
  state.stage?.(g,camera);
  p.flush();g.flush();
  const falloff=c.createRadialGradient(width/2,height*.46,height*.31,width/2,height*.46,width*.62);
  falloff.addColorStop(0,'rgba(25,17,34,0)');falloff.addColorStop(1,'rgba(22,16,28,.33)');
  c.fillStyle=falloff;c.fillRect(0,0,width,height);c.restore();
  return camera;
}
