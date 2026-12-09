import { SETS, BOUNDS, chair } from '../../../bo-cong-cu/drama2d/sets.mjs';
import { label, shadow, noise, panel, glow } from '../../../bo-cong-cu/drama2d/visual.mjs';

const back = 8;
const P = (x, y, z) => [x, y, z];
const wall = (l, a, b, y, top, color, z = back, bias = 0) =>
  l.face([P(a,y,z), P(b,y,z), P(b,top,z), P(a,top,z)], color, { bias });
const floor = (l, a, b, n, f, color, y = 0) =>
  l.face([P(a,y,n), P(b,y,n), P(b,y,f), P(a,y,f)], color);
const print = (l, s, x, y, z, size, color) => l.drawAt(P(x,y,z), p=>
  label(l.context,s,p.x,p.y,Math.max(7,size*p.ppm),{color}), -.55);
const box = (l,x,z,w,d,h,c,y=0) => l.box([x-w/2,z-d/2,x+w/2,z+d/2],y,y+h,c);
const city = (l, night) => {
  for (let i = -15; i <= 15; i++) {
    const x = i * 2.25, h = 1.4 + noise(i) * 4, z = 17 + noise(i+8) * 8;
    box(l,x,z,2,1.8,h,night ? ['#253450','#334761','#4c5066'][Math.abs(i)%3] : ['#71808a','#999391','#7d9298'][Math.abs(i)%3]);
    for (let row = 0; row < Math.floor(h/.60); row++) {
      for (const dx of [-.52, 0, .52]) {
        wall(l,x+dx-.13,x+dx+.13,.30+row*.60,.53+row*.60,
          night && noise(i*13+row+dx)>.48 ? '#e1bb7e' : '#627185',z-.91,-.03);
      }
    }
  }
};
function paved(l, col, seams, near = -12, far = 8, width = 19) {
  floor(l,-width,width,near,far,col);
  for (let z=near;z<far;z+=.7) {
    l.line(P(-width,.006,z),P(width,.006,z),seams,.014);
    for (let x=-width+(Math.round(z/.7)%2)*.4;x<width;x+=1.4)
      l.line(P(x,.006,z),P(x,.006,Math.min(z+.7,far)),seams,.012);
  }
}
function room(l, wallCol, lower, timber, wide = 12) {
  const ceiling = [P(-wide,3.82,-12),P(wide,3.82,-12),P(wide,3.82,back),P(-wide,3.82,back)];
  l.face(ceiling,'#6a6065',{lit:'#45424b',bias:25});
  const sideWall = (x,z0,z1,y0,y1,col,bias) =>
    l.face([P(x,y0,z0),P(x,y0,z1),P(x,y1,z1),P(x,y1,z0)],col,{bias});
  for(const x of [-wide,wide]) {
    sideWall(x,-12,back,0,3.83,wallCol,20);
    sideWall(x,-12,back,0,1.05,lower,19.93);
    sideWall(x,-12,back,1.01,1.08,timber,19.9);
    for(let z=-10;z<back;z+=2.3)
      sideWall(x,z,z+.08,0,3.83,timber,19.86);
  }
  floor(l,-wide,wide,-10,back,timber);
  for (let i=-wide;i<=wide;i+=.33)
    l.line(P(i,.007,-10),P(i,.007,back),'rgba(39,26,30,.28)',.012);
  wall(l,-wide,wide,0,4.7,wallCol);
  wall(l,-wide,wide,0,1.05,lower,7.988,-.02);
  wall(l,-wide,wide,.94,1.05,timber,7.98,-.03);
  wall(l,-wide,wide,3.15,3.24,timber,7.98,-.03);
  for (let x=-wide;x<wide;x+=2.85) {
    wall(l,x,x+.12,0,4.7,timber,7.977,-.04);
    for (const y of [.18, .79]) wall(l,x+.13,x+2.8,y,y+.023,'rgba(255,255,255,.17)',7.974,-.05);
  }
}
function frame(l, x, y, w, h, color, edge, z = 7.83) {
  wall(l,x-w/2,x+w/2,y-h/2,y+h/2,edge,z,-.05);
  wall(l,x-w/2+.06,x+w/2-.06,y-h/2+.06,y+h/2-.06,color,z-.02,-.08);
}
function shoji(l,x,y,w,h) {
  frame(l,x,y,w,h,'#e9cea5','#4d3333');
  for (let i=1; i<6; i++) {
    const dx=x-w/2+w*i/6;
    wall(l,dx-.018,dx+.018,y-h/2,y+h/2,'#89634c',7.79,-.10);
  }
  for (let i=1;i<5;i++) {
    const dy=y-h/2+h*i/5;
    wall(l,x-w/2,x+w/2,dy-.014,dy+.014,'#a17957',7.788,-.11);
  }
}
function light(l,x,y,z,color='#ffdf9f') {
  l.line(P(x,y,z),P(x,4.35,z),'#413437',.025);
  l.drawAt(P(x,y,z),p=>{
    glow(l.context,p.x,p.y,p.ppm*.64,'rgba(255,184,104,.21)');
    panel(l.context,p.x-p.ppm*.18,p.y-p.ppm*.085,p.ppm*.36,p.ppm*.17,p.ppm*.075,color);
  },-.25);
}
function memo(l,x,y,title,bottom) {
  frame(l,x,y,1.12,.82,'#efe7d2','#644b40',7.61);
  print(l,title,x,y+.16,7.55,.104,'#774b43');
  print(l,bottom,x,y-.10,7.55,.078,'#544645');
}
function counter(l,x,z,w,h,col) {
  box(l,x,z,w-.12,.62,h-.06,col);
  box(l,x,z,w,.77,.075,'#62453d',h-.06);
}
function cup(l,x,z,y,color) {
  box(l,x,z,.112,.11,.13,color,y);
  box(l,x,z,.130,.12,.022,'#f1dfc9',y+.13);
}
function plant(l,x,z) {
  box(l,x,z,.35,.35,.42,'#916350');
  for (let j=0;j<10;j++) {
    const dx=noise(j+z)*.6-.3, h=.49+noise(j+20)*.60;
    l.line(P(x,.34,z),P(x+dx,h,z),'#496252',.024);
    l.drawAt(P(x+dx,h,z),p=>panel(l.context,p.x-p.ppm*.12,p.y-p.ppm*.05,p.ppm*.24,p.ppm*.10,14,j%2?'#355b4b':'#6a8062'));
  }
}
function register(name, shell, props, options={}) {
  SETS[name] = { shell, props, light: '#fff4da', ...options };
  BOUNDS[name] = options.bounds ?? [];
}

register('jaStation', l=>{
  city(l,false);
  paved(l,'#808b90','#677982',-8,9);
  floor(l,-16,16,7.10,7.55,'#e2ac4d',.012);
  for(let x=-12;x<12;x+=.14) l.line(P(x,.02,7.12),P(x,.02,7.52),'#b78a4e',.017);
  wall(l,-13,13,.23,2.76,'#8a9ca3',9);
  for(let x=-12;x<12;x+=2.4) {
    frame(l,x,1.65,2.0,1.3,'#425b6b','#62747e',8.9);
    wall(l,x-.03,x+.025,1,2.3,'#9bacad',8.85,-.12);
  }
  wall(l,-13,13,.6,.79,'#2b8a85',8.88,-.14);
  box(l,0,7.9,25,2.00,.20,'#596a71',3.25);
  for(const x of [-5.7,4.0,9]) box(l,x,7.38,.17,.17,3.25,'#576771');
  frame(l,.5,2.79,3.15,.52,'#efe7d9','#254b55',7.66);
  print(l,'桜が丘駅　　Sakuragaoka',.5,2.79,7.58,.21,'#294953');
},l=>{
  box(l,-2.55,6.82,1.1,.52,1.85,'#3c7f79');
  frame(l,-2.55,1.38,.81,.43,'#9ad4cc','#274a51',6.52);
  print(l,'きっぷ',-2.55,1.38,6.48,.13,'#244953');
  for(const x of [-2.82,-2.52,-2.22]) box(l,x,6.53,.13,.08,.075,'#e1bd73',.95);
  box(l,2.2,7.0,1.55,.36,.10,'#705648',.51);
  for(const x of [1.55,2.85]) box(l,x,7.02,.075,.08,.51,'#414e50');
}, {outdoor:true, bounds:[{id:'ticket machine',rect:[-3.1,6.56,-2,7.08]}]});

register('jaCafe',l=>{
  room(l,'#c4a27f','#52736b','#6c4b3b');
  for(const x of [-3.9,-.9]) {
    frame(l,x,1.98,2.24,1.87,'#678c8f','#574842');
    for(const dx of [-.44,.44]) wall(l,x+dx-.025,x+dx+.025,1.08,2.90,'#bfa587',7.78,-.15);
    wall(l,x-1.04,x+1.04,1.57,1.62,'#bfa587',7.77,-.17);
  }
  frame(l,2.55,2.64,2.6,.41,'#55413d','#967254');
  print(l,'喫茶こもれび',2.55,2.64,7.76,.21,'#f5d59f');
  for (const x of [1.77,2.47,3.17]) memo(l,x,1.82,'珈琲','自家製');
},l=>{
  counter(l,3.55,7.01,2.85,1.03,'#466963');
  for(const x of [2.6,3.35,3.62,4.0]) cup(l,x,7.01,1.05,'#ba9472');
  for (const x of [-2.68,0,2.57]) light(l,x,2.63,5.9);
  for(const [x,z] of [[0,5], [2.4,6.09], [-3.77,6.19]]) {
    shadow(l,x,z,.61,.43);
    box(l,x,z,.15,.15,.70,'#535153');
    box(l,x,z,1.32,.72,.085,'#8b614e',.68);
    cup(l,x-.29,z-.10,.77,'#e7d0b6');
    cup(l,x+.30,z+.085,.77,'#d8b89d');
    chair(l,x-.81,z+.04,-1,'#466361'); chair(l,x+.81,z+.04,-1,'#466361');
  }
  chair(l,-3.72,7.15,-1,'#466361');
  chair(l,2.40,6.67,-1,'#466361');
});

function machines(l) {
  const colors=['#4d777e','#765883','#735475','#40737f'];
  for(let j=0;j<4;j++) {
    const x=-4.2+j*1.3, z=7.15;
    box(l,x,z,1.09,.68,2.19,colors[j]);
    frame(l,x,1.54,.87,.78,j===1?'#d2ab92':'#637d97','#2b3247',z-.37);
    frame(l,x,2.02,.86,.24,j%2?'#d3a2bc':'#8acfc5','#2b3247',z-.38);
    print(l,j===1?'景品':'ゲーム',x,2.02,z-.43,.105,'#313144');
    for(let i=0;i<9;i++) {
      l.drawAt(P(x+(noise(i+1)-.5)*.73,1.22+noise(i+31)*.26,z-.44),p=>{
        panel(l.context,p.x-p.ppm*.075,p.y-p.ppm*.04,p.ppm*.16,p.ppm*.092,12,j%2?'#d97f65':'#c5a4cd');
      },-.17);
    }
    box(l,x,z-.39,1.09,.27,.15,colors[j],.99);
  }
}
function machineRoom(l) {
  room(l,'#56546a','#40465b','#42374d');
  for (let i=-8;i<8;i++) {
    wall(l,i,i+.63,2.98,3.03,i%2?'#ce82a7':'#76d1bf',7.95,-.13);
    floor(l,i,i+.40,-3,7.6,i%2?'#4d4257':'#4c5262',.008);
  }
}
register('jaArcade',l=>{
  machineRoom(l);
  machines(l);
  frame(l,2.60,1.45,2.21,2.80,'#a989ab','#4d3e66',7.65);
  for(let i=0;i<17;i++) {
    const x=1.63+i*.125;
    wall(l,x,x+.045,.18,2.60,i%2?'#775c89':'#c49cbe',7.57,-.14);
  }
  frame(l,2.60,2.76,2.24,.44,'#a575a4','#461f51',7.47);
  print(l,'プリントシール',2.60,2.76,7.40,.195,'#ffecd1');
},l=>{ light(l,2.62,3.14,6.85,'#ffc0dc'); });
register('jaBooth',l=>{
  room(l,'#797194','#625673','#5b4f6c',7);
  frame(l,0,1.90,5.7,3.38,'#c6a9ba','#4d425f');
  for(let i=0;i<17;i++) {
    const x=-2.8+i*.33;
    wall(l,x,x+.075,.34,3.40,i%2?'#ad91af':'#d9b7c3',7.77,-.11);
  }
  frame(l,0,2.91,2.53,.48,'#e9cae1','#8a769c',7.67);
  print(l,'撮影ブース',0,2.91,7.60,.24,'#654d7a');
  frame(l,-3.72,1.41,.79,1.32,'#6ea8a9','#a49abe',7.65);
  print(l,'プリント',-3.72,1.42,7.59,.12,'#e6f5ec');
},l=>{ light(l,-1.66,2.84,6.77,'#f7d9e5'); light(l,1.65,2.84,6.77,'#eed7ff'); });

register('jaBridge',l=>{
  city(l,true);
  floor(l,-24,24,8.20,28,'#334f66',-.24);
  for(let i=0;i<75;i++) {
    const x=(noise(i*2)-.5)*40,z=8.5+noise(i+17)*18,w=.16+noise(i+4)*.85;
    l.line(P(x,-.23,z),P(x+w,-.23,z),i%3?'#557386':'#b28a71',.033);
  }
  paved(l,'#576471','#444f5d',-9,8,17);
  wall(l,-16,16,.26,.97,'#476f81',7.7);
  for(let x=-16;x<=16;x+=1.4) {
    box(l,x,7.53,.073,.10,1.13,'#293c4e');
    l.line(P(x,.28,7.50),P(x+1.19,.89,7.50),'#698494',.016);
  }
  box(l,0,7.57,32,.12,.098,'#a6b4b2',1.04);
  for(const x of [-5,4.2,10]) {
    box(l,x,7.04,.078,.078,2.98,'#34424f');
    light(l,x,2.76,7.01);
  }
},undefined, {outdoor:true, sky:'dawn'});

register('jaShop',l=>{
  city(l,true);
  paved(l,'#646976','#51575e',-12,8);
  wall(l,-12,12,.01,3.58,'#846d64');
  wall(l,-12,12,3.37,3.62,'#5c4948',7.87,-.08);
  for(let x=-9;x<=9;x+=.58) wall(l,x,x+.11,.07,3.47,'#5e4d4b',7.94,-.04);
  shoji(l,-2.5,1.39,2.05,2.42);
  shoji(l,.1,1.38,2.33,2.49);
  const cloth=['#405c6b','#4d6874','#496470'];
  for(let i=0;i<3;i++) wall(l,-1.19+i*.86,-.37+i*.86,1.65,2.64,cloth[i],7.56,-.13);
  print(l,'おかえり',.08,2.20,7.49,.27,'#f7dfbb');
  memo(l,2.16,1.53,'継承発表','午後九時');
  frame(l,-4.21,1.43,.61,.75,'#c39b80','#5b4745',7.62);
  print(l,'営業案内',-4.21,1.43,7.53,.10,'#503f45');
  box(l,0,7.65,11,.93,.17,'#494753',3.12);
},l=>{
  light(l,-3.32,2.56,7.22); light(l,2.7,2.56,7.20);
  plant(l,3.41,6.96); plant(l,-4.11,6.97);
}, {outdoor:true, sky:'night'});

register('jaRyotei',l=>{
  room(l,'#a7987d','#6b6c56','#675245');
  floor(l,-8,8,1,7.99,'#8b8a69',.014);
  for(let x=-8;x<8;x+=1.02)
    l.line(P(x,.019,1),P(x,.019,7.98),'#5d695b',.032);
  for(const x of [-4.1,-1.37,1.37,4.1]) shoji(l,x,1.72,2.54,2.53);
},l=>{
  shadow(l,0,5.5,2.25,.68);
  box(l,0,5.5,3.68,1.17,.115,'#5b4240',.68);
  for(const x of [-1.58,1.58]) box(l,x,5.5,.13,.77,.68,'#4c3835');
  for(const x of [-1.28,1.30]) cup(l,x,5.85,.80,'#bdc2ad');
  light(l,0,2.77,5.75);
});

register('jaHall',l=>{
  room(l,'#8d797f','#76656a','#514046',14);
  box(l,0,7.42,12,1.15,.16,'#76574f');
  for(let i=0;i<10;i++) {
    const x=3.5+i*.22;
    for(const side of [-1,1]) wall(l,side*x-.069,side*x+.08,.17,4.15,i%2?'#593748':'#6f4153',7.70,-.09);
  }
  frame(l,0,2.40,4.75,2.29,'#e9e2d8','#4d414d',7.49);
  frame(l,4.20,2.64,.55,.54,'#dbcbbb','#534452',7.61);
  print(l,'20:59',4.20,2.65,7.55,.13,'#433948');
},(l,s)=>{
  chair(l,.58,6.62,-1,'#544755'); chair(l,-.57,6.62,-1,'#544755');
  light(l,-4.35,3.27,6.85); light(l,4.35,3.27,6.85);
  for (const x of [-4.55,-3.49,3.49,4.55])
    for(const z of [2.66,3.77,4.88]) chair(l,x,z,-1,'#655561');
  if(s.reveal) print(l,'澪',.58,1.13,6.55,.16,'#f6dfac');
});
register('jaBack',l=>{
  room(l,'#87959b','#63797c','#4d6269');
  frame(l,-.45,1.30,1.92,2.60,'#405465','#33414d');
  frame(l,-.45,2.76,.86,.28,'#a3ceb9','#344348');
  print(l,'非常口',-.45,2.76,7.78,.13,'#2c5549');
  memo(l,2.22,1.66,'町内会館','受付');
},l=>{ light(l,-.45,2.93,6.9,'#d9eee0'); });
