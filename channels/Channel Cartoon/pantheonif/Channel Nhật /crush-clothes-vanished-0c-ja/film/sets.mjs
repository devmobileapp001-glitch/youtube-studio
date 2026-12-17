import { openHand, rr } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';
import { layer, ground, sky, mountainBands, sign, shadow, glow, disk, fire, fire2, label, noise, lerp, panel, ramp, frostBurst, cyc, ease } from './visual.mjs';

const oak = '#72513d';
const pine = '#47382f';
const snowBlue = '#b8d3e5';

// The collision audit consumes these footprints. They use the same dimensions
// as the geometry and are centered on the stage floor.
export const BOUNDS = {
  station: [
    { id: 'mapBoard', rect: [-4.5, 6.55, -2.1, 7.0] },
    { id: 'checkin', rect: [2.8, 6.0, 5.3, 7.1] },
    { id: 'bench', rect: [-5.4, 4.8, -3.4, 5.3] },
  ],
  trail: [
    { id: 'trailSign', rect: [2.92, 5.57, 3.26, 5.92] },
    { id: 'bridgeRailLeft', rect: [-2.18, 4.85, -1.90, 7.85] },
    { id: 'bridgeRailRight', rect: [1.90, 4.85, 2.18, 7.85] },
  ],
  porch: [
    { id: 'frontWallLeft', rect: [-6, 6.4, -.94, 6.72] },
    { id: 'frontWallRight', rect: [.94, 6.4, 6, 6.72] },
  ],
  hearth: [
    { id: 'hearthStone', rect: [-1.55, 6.45, 1.55, 7.65] },
    { id: 'trunk', rect: [2.58, 5.4, 3.69, 6.18] },
    { id: 'woodBasket', rect: [-3.68, 6.10, -2.8, 6.8] },
    { id: 'sofa', rect: [-1.25, 4.15, 1.25, 4.85], seat: .40 },
    { id: 'coffeeTable', rect: [-.55, 5.32, .55, 5.78] },
    { id: 'packLeft', rect: [-1.88, 4.22, -1.40, 4.66], when: 'packsPresent' },
    { id: 'packRight', rect: [1.40, 4.22, 1.88, 4.66], when: 'packsPresent' },
  ],
  attic: [
    { id: 'atticChest', rect: [-.78, 5.9, .8, 6.72] },
    { id: 'atticCrate', rect: [2.36, 6.2, 3.59, 7.1] },
    { id: 'ladder', rect: [-4.2, 4.15, -3.25, 5.45] },
  ],
  kitchen: [
    { id: 'workbench', rect: [-3.72, 5.63, -.52, 6.52] },
    { id: 'kitchenChair', rect: [.82, 5.28, 1.37, 5.86] },
    { id: 'stove', rect: [2.47, 5.85, 3.82, 7.23] },
  ],
  woods: [
    { id: 'woodshed', rect: [2.55, 6.82, 5.25, 8.35] },
    { id: 'felledBranch', rect: [-2.55, 5.02, .23, 5.56], when: 'fallen' },
  ],
  balcony: [
    { id: 'balconyBench', rect: [-1.56, 5.49, 1.56, 6.19], seat: .42 },
    { id: 'balconyRail', rect: [-7, 6.9, 7, 7.06] },
  ],
  basecamp: [
    { id: 'packTable', rect: [-1.75, 6.05, .15, 6.75] },
    { id: 'checkin', rect: [2.8, 6.0, 5.3, 7.1] },
    { id: 'lodge', rect: [-7.4, 8.6, -3.2, 12.4] },
    { id: 'gateLeft', rect: [.55, 9.35, .85, 9.65] },
    { id: 'gateRight', rect: [3.35, 9.35, 3.65, 9.65] },
  ],
  slope: [
    { id: 'boulderL', rect: [-3.4, 5.2, -2.3, 6.1] },
    { id: 'boulderR', rect: [3.0, 5.5, 4.2, 6.5] },
  ],
  frontyard: [
    { id: 'frontWallLeft', rect: [-6, 6.4, -.94, 6.72] },
    { id: 'frontWallRight', rect: [.94, 6.4, 6, 6.72] },
  ],
  ranger: [
    { id: 'cocoaCounter', rect: [1.92, 5.58, 4.91, 6.38] },
    { id: 'rangerBench', rect: [-3.52, 5.52, -.84, 6.26], seat: .43 },
  ],
};

const outdoor = new Set(['station', 'trail', 'porch', 'woods', 'balcony', 'frontyard', 'basecamp', 'slope']);
export const isOutdoor = key => outdoor.has(key);
const roomLights = { hearth: '#ffc488', attic: '#b3d7f4', kitchen: '#ffe29d', ranger: '#fff0cc' };
export const setLight = (key, light) => roomLights[key] ?? (light === 'night' ? '#b6dbfa' : light === 'dawn' ? '#ffdeaf' : '#e0f1ff');

const MASSIF_TRAIL = [[-9,0.4,47],[-3,3.2,50],[-8,6.4,52],[-1,9.6,54],[-6,12.6,56],[1,15.4,58],[-2,18.2,60]];
function hexMix(a,b,u){
  const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const A=p(a),B=p(b);u=Math.max(0,Math.min(1,u));
  return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*u).toString(16).padStart(2,'0')).join('');
}
// Faceted mountain: a noisy cone mesh lit per facet, snow above a ragged
// snowline, darker rock bands below, atmospheric haze by distance.
function peakMesh(l,P,night){
  const cols=18,rows=7,LIGHT=[-.55,.62,-.56];
  const rockD=night?'#25344c':'#4d5e74', rockL=night?'#4a5d7c':'#8f a3b5'.replace(' ','');
  const snowD=night?'#8ea4c0':'#b9cde0', snowL=night?'#d4e0ee':'#ffffff';
  const haze=night?'#2b3c58':'#b8cadb';
  const pts=[];
  for(let r=0;r<=rows;r++){
    const v=r/rows,row=[];
    for(let c=0;c<=cols;c++){
      const u=c/cols, ang=Math.PI*(u), q=Math.cos(ang);           // -1..1 across
      const rad=P.w*Math.pow(1-v,1.05)*(1+.18*(noise(P.seed*31+r*7+c)-.5));
      const lift=(r>0&&r<rows)?P.h*.07*(noise(P.seed*17+r*13+c*5)-.5):0;
      row.push([P.x+q*rad, v*P.h+lift, P.z-Math.sin(ang)*rad*.55]);
    }
    pts.push(row);
  }
  const tri=(a,b,c)=>{
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const n=Math.hypot(nx,ny,nz)||1;nx/=n;ny/=n;nz/=n;
    if(nz>0){nx=-nx;ny=-ny;nz=-nz;}
    const lam=Math.max(0,nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2]);
    const yc=(a[1]+b[1]+c[1])/3, xc=(a[0]+b[0]+c[0])/3;
    const snowline=P.h*(.48+.16*noise(Math.round(xc*3)+P.seed*11));
    const snowy=yc>snowline;
    let col=snowy?hexMix(snowD,snowL,lam*1.15):hexMix(rockD,rockL,lam);
    col=hexMix(col,haze,P.haze);
    l.face([a,b,c],col);
  };
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const a=pts[r][c],b=pts[r][c+1],d=pts[r+1][c],e=pts[r+1][c+1];
    tri(a,b,e);tri(a,e,d);
  }
}
function massif(l, daylight) {
  const night = daylight === 'night';
  // far range: pale, hazy
  for(let i=0;i<9;i++) peakMesh(l,{x:-60+i*15+noise(i*7)*6,z:96+noise(i*3)*8,w:11+noise(i)*6,h:16+noise(i*5)*12,seed:40+i,haze:.55},night);
  // main peaks
  const peaks=[
    { x:-16, z:72, w:20, h:30, seed:3, haze:.18 },
    { x: 13, z:76, w:24, h:36, seed:7, haze:.22 },
    { x: -1, z:64, w:22, h:25, seed:11, haze:.08 },
    { x: 30, z:70, w:14, h:20, seed:15, haze:.25 },
    { x:-34, z:68, w:15, h:19, seed:19, haze:.25 },
  ];
  for(const P of peaks) peakMesh(l,P,night);
  // forested foothills: two staggered rows of dark spruce silhouettes with snow tips
  for(let row=0;row<2;row++)for (let i = 0; i < 52; i++) {
    const x = -48 + i*1.85 + noise(i*3+row*91)*1.4, z = 40 + row*6 + noise(i*7+row)*5;
    const h = (row?3:4.2) + 3.2*noise(i+5+row*13);
    const dark=night?'#16283a':row?'#2b4a56':'#1f3a45', lit=night?'#2f4760':row?'#4f727c':'#43666f';
    l.face([[x-h*.26,0,z],[x,h,z],[x+h*.26,0,z]], dark, { lit });
    l.face([[x-h*.13,h*.52,z-.05],[x,h,z-.05],[x+h*.13,h*.52,z-.05]], night?'#9fb3c9':'#eef5f9', { alpha: .85 });
  }
  // switchback footpath: thin, broken, snow-packed (only faintly visible)
  for (let i = 1; i < MASSIF_TRAIL.length; i++) {
    const A=MASSIF_TRAIL[i-1],B=MASSIF_TRAIL[i];
    for(let k=0;k<6;k+=2){const u0=k/6,u1=(k+1)/6;
      l.line(A.map((v,j)=>lerp(v,B[j],u0)-(j===2?.3:0)),A.map((v,j)=>lerp(v,B[j],u1)-(j===2?.3:0)),night?'#5d6f85':'#9aa9b8',.16);}
  }
}

export function climbers(l, t, count = 9) {
  const segs = []; let total = 0;
  for (let i = 1; i < MASSIF_TRAIL.length; i++) { const a = MASSIF_TRAIL[i-1], b = MASSIF_TRAIL[i]; const d = Math.hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2]); segs.push([a,b,d,total]); total += d; }
  const jackets = ['#d9553f','#3e7bd6','#e8b23b','#5aa36b','#a65ad1','#e0773a','#2f9a9a','#c9455f','#6a7be0'];
  for (let k = 0; k < count; k++) {
    const dist = ((t*.55 + k*total/count) % total + total) % total;
    const seg = segs.findLast(sg => sg[3] <= dist) ?? segs[0];
    const u = (dist - seg[3]) / seg[2];
    const pos = seg[0].map((v,i)=>v + (seg[1][i]-v)*u);
    pos[2] -= .6;
    l.drawAt(pos, p => {
      const c = l.context, m = p.ppm, bob = Math.sin(t*6+k)*m*.03;
      const hgt = 1.7*m;
      if (hgt < 3) return;
      c.save();
      disk(c, p.x, p.y, m*.35, m*.10, 'rgba(40,50,70,.25)');
      c.strokeStyle = '#2a2f3a'; c.lineWidth = Math.max(1, m*.12); c.lineCap = 'round';
      const step = Math.sin(t*6+k)*m*.12;
      c.beginPath(); c.moveTo(p.x, p.y - hgt*.45); c.lineTo(p.x - step, p.y); c.moveTo(p.x, p.y - hgt*.45); c.lineTo(p.x + step, p.y); c.stroke();
      c.fillStyle = jackets[k % jackets.length];
      c.fillRect(p.x - m*.18, p.y - hgt*.85 + bob, m*.36, hgt*.42);
      c.fillStyle = '#3b4652'; c.fillRect(p.x - m*.30, p.y - hgt*.82 + bob, m*.14, hgt*.32);
      disk(c, p.x, p.y - hgt*.93 + bob, m*.15, m*.15, k%3 ? '#25232d' : '#f1e6e0');
      c.strokeStyle = '#d9dde2'; c.lineWidth = Math.max(.8, m*.04);
      c.beginPath(); c.moveTo(p.x + m*.22, p.y - hgt*.55 + bob); c.lineTo(p.x + m*.38 - step*.5, p.y); c.stroke();
      c.restore();
    });
  }
}

function pineTree(l,x,z,h) {
  const check = l.camera.point([x, 1, z]);
  if (!check || check.depth < 1.85) return;
  const seed=x*71+z*32;
  const yaw=(noise(seed)-.5)*.65;
  const point=(width,height,depth=0)=>[x+width,h*height,z+depth+yaw*width];
  l.box([x-.10,z-.1,x+.10,z+.12],0,h*.73,'#50483e');
  for(let tier=0;tier<6;tier++){
    const b=.16+tier*.132,top=b+.27,w=h*(.26-tier*.037);
    const d=(noise(seed+tier)-.5)*w*.25;
    const silhouette=[point(d,top)];
    for(let i=0;i<=12;i++){
      const q=(i-6)/6;
      const n=noise(seed+tier*21+i);
      silhouette.push(point(d+q*w,b+(.11+Math.abs(q)*.09)*Math.abs(q)+.025*n-(i%2)*.039));
    }
    l.face(silhouette,tier%2?'#244651':'#213947',{lit:'#4e6d72'});
    l.face([point(d,top,-.021),point(d+w*.72,b+.129,-.021),point(d+w*.22,b+.105,-.021),point(d-w*.14,b+.14,-.021),point(d-w*.68,b+.15,-.021)],
      '#a7bdcf',{lit:'#ecf5f9'});
    l.line(point(d,b+.128,-.034),point(d+w*.48,b+.097,-.034),'#d2e4ed',.012*h);
  }
}

function trunk(l, x, z, width, depth, height = .48) {
  shadow(l, x + width / 2, z + depth / 2, width * .63, depth * .67);
  l.box([x, z, x + width, z + depth], .04, height, '#694b37');
  l.box([x - .025, z - .025, x + width + .025, z + depth + .025], height, height + .10, '#926747');
  for (const u of [.15, .83]) l.box([x + u * width - .03, z - .031, x + u * width + .03, z], .09, height + .07, '#535461');
  l.box([x + width / 2 - .06, z - .053, x + width / 2 + .06, z - .02], height - .07, height + .02, '#c1a977');
}


// Steamer trunk: plank slats, iron corners, leather straps, brass lock, hinged
// lid with a faded lining, and folded winter clothes inside.
function clothesTrunk(l, s) {
  const x0=-.78,x1=.80,z0=5.9,z1=6.72,h=.50;
  const open=s.lidOpen??(s.openChest?1:0);
  shadow(l,(x0+x1)/2,(z0+z1)/2,(x1-x0)*.62,(z1-z0)*.66);
  l.box([x0,z0,x1,z1],.03,h,'#6b4a33');
  for(let i=1;i<8;i++){const x=lerp(x0,x1,i/8);l.line([x,.05,z0-.004],[x,h-.02,z0-.004],'#4c3423',.012);}
  for(const y of [.14,.34]) l.box([x0-.012,z0-.012,x1+.012,z0+.02],y,y+.035,'#3f2b20');
  for(const x of [x0+.22,x1-.26]){l.box([x,z0-.022,x+.09,z0+.01],.04,h+.01,'#5a3524');l.box([x+.02,z0-.03,x+.07,z0-.01],.22,.27,'#c9a45c');}
  for(const x of [x0,x1-.08])for(const y of [.03,h-.09])l.box([x-.01,z0-.02,x+.09,z0+.06],y,y+.08,'#2e2d33');
  // interior + clothes
  if(open>.05){
    l.face([[x0+.04,h-.005,z0+.04],[x1-.04,h-.005,z0+.04],[x1-.04,h-.005,z1-.04],[x0+.04,h-.005,z1-.04]],'#2a1d18');
    const items=[['#8a6c52',-.52,.20],['#5d6f84',-.10,.24],['#7a4a5c',.32,.22],['#c9b48e',-.30,.31],['#a8463d',.10,.33],['#4e6b58',.48,.30]];
    for(const [col,x,dy] of items){
      if(s.trunkTaken&&s.trunkTaken.includes(col))continue;
      l.box([x-.16,z0+.12,x+.16,z0+.52],h-.20+dy*.3,h-.12+dy*.3,col);
      l.line([x-.15,h-.12+dy*.3+.002,z0+.20],[x+.15,h-.12+dy*.3+.002,z0+.20],'rgba(255,255,255,.25)',.008);
    }
  }
  // lid: rotates about the back edge (z1) from closed to ~105°
  const a=open*1.83, hy=h, L=z1-z0;
  const fz=z1-Math.cos(a)*L, fy=hy+Math.sin(a)*L;
  const thick=.09;
  l.face([[x0-.02,hy,z1],[x1+.02,hy,z1],[x1+.02,fy,fz],[x0-.02,fy,fz]],'#7a5238',{lit:'#9a6c4a'});
  if(open>.5){
    // lining: quilted diamond fabric inside a dark wooden frame
    const P=(u,v)=>[lerp(x0-.02,x1+.02,u),lerp(hy,fy,v),lerp(z1,fz,v)-.004];
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const u0=i/8,u1=(i+1)/8,v0=.08+j*.21,v1=v0+.21;
      l.face([P((u0+u1)/2,v0),P(u1,(v0+v1)/2),P((u0+u1)/2,v1),P(u0,(v0+v1)/2)],(i+j)%2?'#b88f86':'#a77a73',{lit:(i+j)%2?'#d9b0a5':'#c99a8f'});
    }
    for(const [a1,b1,a2,b2] of [[0,0,1,0],[0,1,1,1],[0,0,0,1],[1,0,1,1]]) l.line(P(a1,b1),P(a2,b2),'#5a3a28',.035);
    l.line(P(.5,0),P(.5,1),'#5a3a28',.02);
    l.face([[x0-.02,fy,fz],[x1+.02,fy,fz],[x1+.02,fy+thick*Math.cos(a),fz+thick*Math.sin(a)],[x0-.02,fy+thick*Math.cos(a),fz+thick*Math.sin(a)]],'#6b4a33');
  } else {
    l.box([x0-.025,z0-.025,x1+.025,z1+.025],hy,hy+thick,'#916646');
    l.box([(x0+x1)/2-.06,z0-.05,(x0+x1)/2+.06,z0-.02],hy-.06,hy+.05,'#c9a45c');
  }
  if(open>.05&&s.dust!==undefined){
    for(let k=0;k<14;k++){
      const u=((s.dust*.4+k*.071)%1);
      l.drawAt([lerp(x0,x1,(k*.37)%1),h+.05+u*.8,z0+.3],p=>disk(l.context,p.x,p.y,p.ppm*.012,p.ppm*.012,`rgba(255,240,215,${.45*(1-u)})`));
    }
  }
}

function benchBack(l, x0, x1, z1, seat) {
  l.box([x0, z1 - .075, x1, z1], seat, seat + .51, '#715443');
  l.line([x0 + .04, seat + .38, z1 - .08], [x1 - .04, seat + .38, z1 - .08], '#9b7253', .018);
}

function bench(l, x0, x1, z0, z1, seat, color, showBack = true) {
  shadow(l, (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) * .58, (z1 - z0) * .88);
  for (const x of [x0 + .13, x1 - .20]) l.box([x, z0 + .07, x + .09, z1 - .06], 0, seat - .05, '#5c4031');
  l.box([x0, z0, x1, z1], seat - .078, seat, color);
  if (showBack) benchBack(l, x0, x1, z1, seat);
}

function timberRail(l, x0, x1, z, y) {
  l.box([x0, z, x1, z + .095], y - .055, y + .04, '#8a6350');
  l.box([x0, z - .015, x1, z + .13], y + .036, y + .072, '#c9b39a');
  for (let x = x0 + .11; x < x1; x += .48) l.box([x, z + .02, x + .065, z + .09], 0, y, '#694b3c');
}

function wall(l,z,left,right,y0,y1,color='#76533f') {
  if(l.camera.eye[2]>z){
    l.box([left,z,right,z+.14],y0,y1,color);
    return;
  }
  l.group([[left,y0,z],[right,y0,z],[right,y1,z],[left,y1,z]],facade=>{
    facade.face([[left,y0,z],[right,y0,z],[right,y1,z],[left,y1,z]],color,{lit:'#9b7152'});
    const stride=.245;
    for(let row=0;y0+row*stride<y1;row++){
      const y=y0+row*stride, top=Math.min(y+stride-.012,y1);
      const palette=['#684636','#81583e','#77503c','#82604a'];
      facade.face([[left,y,z-.009],[right,y,z-.009],[right,top,z-.009],[left,top,z-.009]],palette[Math.floor(noise(row+z)*4)],{lit:row%2?'#977158':'#92694e'});
      if(top-y<.07)continue;
      facade.line([left,y+.023,z-.018],[right,y+.023,z-.018],'#493126',.018);
      for(let j=0;j<Math.ceil((right-left)/.63);j++){
        const x=left+.21+j*.63+noise(j+row*11)*.19;
        if(x>right-.06)break;
        const end=Math.min(right-.035,x+.16+noise(j*5+row)*.64);
        const grain=y+.088+.098*noise(j*3+row*7);
        facade.line([x,grain,z-.022],[(x+end)*.5,grain+.013,z-.022],row%3?'#9f765a':'#634334',.0065);
        facade.line([(x+end)*.5,grain+.013,z-.022],[end,grain-.006,z-.022],row%3?'#9f765a':'#634334',.0065);
        if(j%5===0&&row%3===1)facade.drawAt([x,grain,z-.027],p=>{
          disk(facade.context,p.x,p.y,p.ppm*.081,p.ppm*.023,'#533429');
          disk(facade.context,p.x,p.y,p.ppm*.047,p.ppm*.010,'#ad7957');
        });
      }
    }
  });
}

function windowFrame(l, x, z, bottom, top, width, { round = false } = {}) {
  if (round) {
    l.drawAt([x, (top + bottom) / 2, z], p => {
      const r = p.ppm * width / 2;
      disk(l.context, p.x, p.y, r * 1.12, r * 1.12, '#412c25');
      disk(l.context, p.x, p.y, r, r, '#98bed9');
      disk(l.context, p.x - r * .30, p.y - r * .25, r * .39, r * .30, '#c0d9eb');
    });
  } else {
    l.group([[x-width/2,bottom,z-.05],[x+width/2,bottom,z-.05],[x+width/2,top,z-.05]],win=>{
      win.box([x - width / 2, z - .025, x + width / 2, z + .06], bottom, top, '#3a2c31');
      for (const dx of [-width * .24, width * .24]) {
        win.box([x + dx - width * .22, z - .038, x + dx + width * .22, z - .018], bottom + .09, top - .08, '#87aec9');
        win.face([[x + dx - width * .20, bottom + .15, z - .04], [x + dx - width * .095, bottom + .15, z - .04], [x + dx + width * .19, top - .13, z - .04], [x + dx + width * .115, top - .13, z - .04]], '#d8eef4', { alpha: .27 });
        for(let frost=0;frost<9;frost++){
          const xx=x+dx+width*(noise(frost*17+dx)-.5)*.40;
          const y=bottom+.11,h=.035+.21*noise(frost*11+dx);
          win.line([xx,y,z-.063],[xx+.04,y+h,z-.063],'#cfe5ee',.012);
          win.line([xx+.024,y+h*.57,z-.063],[xx-.018,y+h*.75,z-.063],'#d2e7ee',.010);
        }
      }
      win.box([x-width*.48,z-.094,x+width*.48,z-.052],(bottom+top)*.5-.025,(bottom+top)*.5+.032,'#664f42');
      win.box([x - width / 2 - .08, z - .14, x + width / 2 + .08, z + .07], bottom - .06, bottom + .03, '#b19882');
    });
  }
}

function cabinFront(l) {
  for (const [min, max] of [[-6,-.94],[.94,6]]) wall(l, 6.40, min, max, .10, 3.42, '#72513e');
  wall(l, 6.41, -.94, .94, 2.41, 3.42, '#795c47');
  l.face([[-6.35, 3.44, 6.45], [0, 5.50, 6.45], [6.35, 3.44, 6.45]], '#64483f', { lit: '#7a5644' });
  l.box([-6.12,6.35,6.12,6.63],3.377,3.51,'#624431');
  for(const side of [-1,1]){
    const x=side*5.98;
    l.face([[x,.08,6.43],[x,3.43,6.43],[x,3.43,9.86],[x,.08,9.86]],'#543a2d',{lit:'#8e634a'});
    for(let row=0;row<14;row++){
      const y=.13+row*.232;
      l.line([x+side*.019,y,6.43],[x+side*.019,y,9.86],row%2?'#684837':'#977057',.019);
    }
  }
  for(let row=0;row<7;row++){
    const y=3.49+row*.25,x=(5.50-y)*3.03;
    l.line([-x,y,6.40],[x,y,6.40],row%2?'#997257':'#593b2e',.015);
  }
  for(const dir of [-1,1]){
    l.face([[0,5.59,6.25],[dir*6.53,3.48,6.17],[dir*6.53,3.48,10.2],[0,5.59,10.25]],'#374957',{lit:'#758695'});
    l.face([[0,5.68,6.19],[dir*6.53,3.58,6.12],[dir*6.53,3.58,10.2],[0,5.68,10.25]],'#b6cedf',{lit:'#e1eef4'});
    for(let row=1;row<=10;row++){
      const f=row/12, x=dir*f*6.5, y=5.68-f*2.10;
      l.line([x,y,6.16],[x,y,10.20],row%2?'#cedee7':'#9cb4c6',.026);
    }
    for(let i=0;i<17;i++){
      const f=(i+.35)/19;
      const x=dir*f*6.48,y=5.64-f*2.07;
      const len=.08+.19*noise(i+dir*22);
      l.face([[x-.045,y,6.163],[x+.043,y-.013,6.17],[x+.016,y-len,6.168]],'#9dbfcf',{lit:'#e9f4f6'});
    }
  }
  l.box([2.55,7.72,3.39,8.74],4.12,5.43,'#6f5951');
  for(let y=4.31;y<5.43;y+=.21)l.line([2.56,y,7.70],[3.38,y,7.70],'#917871',.016);
  l.box([2.39,7.61,3.53,8.85],5.42,5.57,'#514846');
  l.box([2.34,7.57,3.61,8.88],5.57,5.64,'#c4d9e5');
  for (const s of [-1, 1]) {
    l.line([0, 5.59, 6.29], [s * 6.46, 3.47, 6.24], '#d3e4ef', .19);
    windowFrame(l, s * 3.24, 6.37, 1.18, 2.62, 1.87);
    l.box([s < 0 ? -6.06 : 5.87, 6.19, s < 0 ? -5.87 : 6.06, 6.59], .02, 3.5, '#4e3732');
  }
  l.box([-1.34, 5.76, 1.34, 6.42], .01, .14, '#82644d');
  l.box([-1.47, 5.52, 1.47, 5.81], .01, .076, '#748b9a');
  l.box([-.96, 6.32, -.79, 6.55], .12, 2.44, '#a27953');
  l.box([.79, 6.32, .96, 6.55], .12, 2.44, '#a27953');
  l.box([-1.90, 8.97, 1.90, 9.18], .02, 3.65, '#553d33');
  for (let y=.31;y<3.61;y+=.26) {
    l.line([-1.39,y,8.95],[1.39,y,8.95],'#75513d',.022);
  }
  l.box([-.90,6.44,.90,9.05],.017,.064,'#74513d');
  l.drawAt([.28,1.36,8.86],p=>glow(l.context,p.x,p.y,p.ppm*1.29,'rgba(255,158,74,.35)'));
}

function mantle(l) {
  const x = 0, back = 7.55;
  l.box([-1.55,6.45,1.55,back],.01,.17,'#5a5050');
  l.box([-1.40,7.27,1.40,7.54],.16,2.26,'#332a2a');
  const stoneColors=['#69615c','#817069','#5b5151','#978174','#786a62'];
  const stone=(a,b,y,top,row,column)=>{
    const seed=row*53+column*9, z=6.80-.052*noise(seed);
    const left=a+.013,right=b-.013;
    const profile=[[left+.05,y],[right-.067,y+.008],[right,y+.06],[right-.033,top-.027],[left+.037,top],[left,y+.089]];
    l.face(profile.map(([x,h])=>[x,h,z]),stoneColors[Math.floor(noise(seed+7)*5)],{lit:'#ab9582',edge:'#544442'});
    l.face([[left+.037,top,z],[right-.033,top-.027,z],[right-.022,top-.031,z+.15],[left+.041,top-.004,z+.15]],'#7c685f',{lit:'#ac9988'});
    l.line([lerp(left,right,.23),lerp(y,top,.58),z-.011],[lerp(left,right,.72),lerp(y,top,.66),z-.011],'#9a8474',.008);
  };
  for(let row=0;row<8;row++){
    const y=.176+row*.255,top=y+.241;
    for(const side of [-1,1]){
      const inner=row<3?.76:row===3?.68:row===4?.48:0;
      const cols=row<5?2:4;
      for(let i=0;i<cols;i++){
        const a=lerp(inner,1.42,i/cols),b=lerp(inner,1.42,(i+1)/cols);
        stone(side<0?-b:a,side<0?-a:b,y,top,row,i+side*7);
      }
    }
  }
  for(const x of [-.56,.56]){
    l.box([x-.031,6.73,x+.033,7.17],.18,.35,'#423b37');
    l.box([x-.043,6.70,x+.043,6.77],.19,.40,'#52423a');
  }
  l.box([-1.66,6.72,1.66,7.61],2.22,2.39,'#825b41');
  l.line([-1.61,2.336,6.708],[1.61,2.336,6.708],'#b5855f',.019);
  l.box([-.50, 7.00, .50, 7.35], 2.39, 3.07, '#643d2e');
  l.box([-.56, 6.98, .56, 7.38], 2.40, 2.50, '#a67c53');
  l.box([-.58, 6.96, .58, 7.38], 3.04, 3.15, '#a67c53');
  l.drawAt([x, 2.78, 6.958], p => {
    disk(l.context, p.x, p.y, p.ppm * .39, p.ppm * .275, '#b3885b');
    disk(l.context, p.x, p.y, p.ppm * .343, p.ppm * .228, '#242d37');
  });
  for (const dx of [-.44, -.12, .16]) l.box([dx, 6.91, dx + .20, 7.31], .18, .27, '#5d4033');
}

function reverseInterior(l,key){
  const z=.86,height=key==='attic'?3.36:4.5;
  if(key!=='attic')for(const x of [-7,7]){
    l.group([[x,0,z],[x,0,8.03],[x,height,8.03]],side=>{
      side.face([[x,0,z],[x,0,8.03],[x,height,8.03],[x,height,z]],'#50392f',{lit:'#8d644e'});
      for(let level=.15;level<height;level+=.24){
        const xx=x*.998;
        side.line([xx,level,z],[xx,level,8.03],'#4f362c',.017);
        side.line([xx,level+.026,z],[xx,level+.026,8.03],'#946f56',.012);
      }
      side.box([x-.09,3.12,x+.09,3.29],.02,height,'#52392f');
      side.box([x-.09,5.82,x+.09,6.01],.02,height,'#52392f');
    });
  }
  l.group([[-7,0,z],[7,0,z],[7,height,z]],wall=>{
    wall.face([[-7,0,z],[7,0,z],[7,height,z],[-7,height,z]],'#5b3e33',{lit:'#9b7156'});
    for(let row=0;row<height/.24;row++){
      const y=.11+row*.24;
      wall.line([-7,y,z+.012],[7,y,z+.012],'#432c25',.017);
      wall.line([-7,y+.037,z+.021],[7,y+.033,z+.021],'#b28c6c',.009);
      for(let col=0;col<12;col++){
        const x=-6.12+col*1.03+.25*noise(row*17+col);
        const h=y+.08+.08*noise(col+row*4);
        wall.line([x,h,z+.024],[x+.25+.29*noise(row*3+col),h+.013,z+.024],'#89634e',.008);
      }
    }
    for(const x of [-4.55,.14,4.65])wall.box([x-.069,z,x+.069,z+.17],0,height,'#51372d');
    wall.box([.73,z+.051,2.40,z+.164],1.88,3.02,'#4b3831');
    wall.box([.81,z+.15,2.31,z+.182],1.96,2.93,'#aea182');
    for(let line=0;line<8;line++){
      const x=.94+line*.16,y=2.05+noise(line+3)*.26;
      wall.line([x,y,z+.194],[x+.18,y+.28+noise(line)*.31,z+.194],'#6f8b87',.020);
    }
    wall.box([-3.39,z+.031,-1.33,z+.197],1.63,1.77,'#6a4c3b');
    for(let i=0;i<6;i++) wall.box([-3.18+i*.30,z+.11,-3.12+i*.30,z+.30],1.65,1.72,'#b99876');
  });
}

function interior(c, cam, key) {
  c.fillStyle = key === 'attic' ? '#252a39' : '#2c2430';
  c.fillRect(0, 0, c.canvas.width * 8, c.canvas.height * 8);
  const groundLayer = layer(c, cam);
  ground(groundLayer, -9, -6, 9, 12);
  groundLayer.flush();
  const z = key === 'attic' ? 8.55 : 8.05;
  const wallLayer = layer(c, cam);
  wall(wallLayer, z, -9, 9, .02, 4.62, key === 'ranger' ? '#997755' : '#765440');
  wallLayer.flush();
  const l = layer(c, cam);
  if(cam.toView([0,0,1])[2]<cam.toView([0,0,0])[2])reverseInterior(l,key);
  for (const x of [-6.8, -4.35, 4.35, 6.8]) l.box([x - .075, z - .10, x + .075, z + .06], .02, 4.62, '#4f382e');
  for (const x of [-6.1, -3.4, 0, 3.4, 6.1]) l.box([x - .075, 1, x + .08, z], 4.1, 4.28, '#4d362d');

  if (key === 'hearth') {
    windowFrame(l, -3.35, z - .055, 1.34, 3.28, 2.01);
    windowFrame(l, 3.37, z - .055, 1.31, 3.30, 2.13);
    // Timber shoji lattice outside the existing glazing, with the snowy view still visible.
    for (const [center, bottom, top, width] of [[-3.35,1.34,3.28,2.01],[3.37,1.31,3.30,2.13]]) {
      for (let i=1;i<6;i++) {
        const px=center-width/2+i*width/6;
        l.line([px,bottom+.09,z-.17],[px,top-.09,z-.17],'#a68769',.025);
      }
      for (let i=1;i<6;i++) {
        const y=bottom+i*(top-bottom)/6;
        l.line([center-width/2+.10,y,z-.17],[center+width/2-.10,y,z-.17],'#a68769',.025);
      }
    }

    l.box([-6.26,z-.12,-4.78,z-.018],.03,2.52,'#4a362f');
    for(let x=-6.12;x<-4.8;x+=.24)l.line([x,.05,z-.13],[x,2.49,z-.13],'#735342',.021);
    l.box([-5.19,z-.18,-4.92,z-.112],1.04,1.12,'#a98d66');
    for(const x of [-2.08,2.10]){
      l.box([x-.08,z-.22,x+.08,z-.06],1.80,2.06,'#5f4836');
      l.drawAt([x,2,z-.24],p=>glow(l.context,p.x,p.y,p.ppm*.53,'rgba(255,169,89,.27)'));
      l.drawAt([x,2,z-.26],p=>disk(l.context,p.x,p.y,p.ppm*.05,p.ppm*.074,'#ffc080'));
    }
    mantle(l);
    trunk(l, 2.58, 5.4, 1.11, .78);
    l.box([-3.68, 6.10, -2.80, 6.80], .02, .36, '#705747');
    for (let i = 0; i < 5; i++) l.line([-3.63, .07 + i * .057, 6.08], [-2.88, .07 + i * .057, 6.08], '#ad8b64', .019);
    l.face([[-2.27, .012, 4.05], [2.07, .012, 4.05], [2.07, .012, 6.35], [-2.27, .012, 6.35]], '#665068', { lit: '#8e6c70' });
    for (let i = 0; i < 5; i++) l.line([-2.19, .016, 4.16 + .28 * i], [2.0, .016, 4.16 + .28 * i], '#8d6b79', .016);
    for(let x=-1.65;x<1.72;x+=.48){
      for(let z0=4.52;z0<6.0;z0+=.46){
        l.face([[x-.17,.020,z0],[x,.020,z0+.16],[x+.17,.020,z0],[x,.020,z0-.16]],'#a38180',{alpha:.46});
      }
    }
  } else if (key === 'attic') {
    for (let i = 0; i < 6; i++) {
      const d = 1.2 + i * 1.42;
      l.line([-6.6, 2.10, d], [0, 4.75, d], '#624738', .13);
      l.line([0, 4.75, d], [6.60, 2.10, d], '#604337', .13);
    }
    windowFrame(l, .15, z - .08, 2.65, 3.9, 1.28, { round: true });
    for(let item=0;item<6;item++){
      const x=2.58+item*.48,d=7.87+.19*noise(item);
      l.box([x,d,x+.38,d+.47],.024,.32+.24*noise(item*7),'#5f523b',{edge:'#534335'});
    }
    trunk(l, 2.36, 6.2, 1.23, .90, .55);
    // sheeted furniture, crates, skis, lantern, rug, cobwebs
    l.face([[-6.4,.0,7.2],[-4.6,.0,7.2],[-4.7,1.1,7.5],[-5.5,1.35,7.6],[-6.3,1.05,7.5]],'#cfc7b8',{lit:'#ece6da'});
    l.face([[-6.3,1.05,7.5],[-5.5,1.35,7.6],[-4.7,1.1,7.5],[-5.0,1.2,8.2],[-6.1,1.15,8.2]],'#bdb5a6',{lit:'#ddd6c8'});
    for(let k=0;k<4;k++)l.line([-6.2+k*.45,.05,7.21],[-6.1+k*.42,1.0+.1*noise(k),7.46],'#a9a090',.012);
    for(const [x,z,h] of [[4.3,7.0,.55],[4.9,7.15,.45],[4.55,7.05,1.0]])l.box([x-.28,z-.25,x+.28,z+.25],h-.45,h,'#8a6a48',{edge:'#5b4330'});
    for(const x of [-2.4,-2.2]){l.box([x-.04,7.95,x+.04,8.05],.0,1.8,'#c74b3c');l.box([x-.05,7.9,x+.05,7.95],1.7,1.85,'#d9d1bd');}
    l.box([5.4,6.2,6.2,6.9],0,.48,'#6d5a48');l.box([5.38,6.18,6.22,6.92],.48,.56,'#8a7660');
    l.line([.3,3.9,5.6],[.3,3.1,5.6],'#3a2e28',.012);
    l.box([.22,5.52,.38,5.68],2.8,3.1,'#2f2a2a');l.drawAt([.3,2.95,5.6],p=>{glow(l.context,p.x,p.y,p.ppm*1.4,'rgba(255,190,110,.30)');disk(l.context,p.x,p.y,p.ppm*.06,p.ppm*.09,'#ffd38a');});
    l.face([[-1.6,.012,4.2],[1.8,.012,4.2],[1.8,.012,6.0],[-1.6,.012,6.0]],'#5d4a5a',{lit:'#7a6070',alpha:.85});
    for(let k=0;k<6;k++)l.line([-1.5,.015,4.35+k*.3],[1.7,.015,4.35+k*.3],'#8b6f7c',.012);
    for(const [x,s2] of [[-6.5,1],[6.5,-1]])for(let k=0;k<4;k++)l.line([x,2.2+k*.18,8.3],[x+s2*(.3+k*.15),2.1-k*.05,8.3],'rgba(220,220,230,.35)',.006);
    for (const x of [-4.2, -3.28]) l.line([x, 0, 4.18], [x, 2.0, 5.43], oak, .09);
    for (let j = 1; j <= 7; j++) l.line([-4.19, j * .26, 4.18 + .16 * j], [-3.28, j * .26, 4.18 + .16 * j], '#987356', .09);
  } else if (key === 'kitchen') {
    windowFrame(l, -2.2, z - .055, 1.57, 3.49, 2.66);
    for (let i = 0; i < 12; i++) {
      l.box([-4.82 + .34 * i, z - .09, -4.50 + .34 * i, z], .91, 1.46, i % 3 ? '#ae8f6a' : '#c1a47d');
    }
    for (const y of [2.26, 2.92]) {
      l.box([2.18, z - .52, 5.68, z], y, y + .08, '#a47a57');
      for (let j = 0; j < 7; j++) l.box([2.31 + j * .47, z - .38, 2.55 + j * .47, z - .13], y + .08, y + .29 + .13 * noise(j+6*y), ['#afbdac','#bd8050','#4c6263'][j % 3]);
    }
    l.box([2.47, 5.85, 3.82, 7.23], .04, .79, '#34333e');
    l.box([3.37, 6.87, 3.57, 7.13], .79, 4.11, '#3c3842');
    l.box([2.56, 5.82, 3.76, 5.87], .21, .60, '#8a564c');
    l.box([2.71, 5.78, 3.57, 5.83], .29, .53, '#50292d');
    l.box([2.42,5.77,3.90,7.28],.76,.83,'#535159',{edge:'#24252a'});
    l.box([2.63,5.753,3.59,5.78],.23,.59,'#514344',{edge:'#987666'});
    l.box([2.77,5.707,3.45,5.758],.41,.475,'#2a2228',{edge:'#68534b'});
    l.line([3.32,.57,5.738],[3.68,.57,5.738],'#b09274',.042);
  } else {
    windowFrame(l, -2.17, z - .051, 1.33, 3.46, 3.26);
    l.box([1.63, 7.72, 5.74, 7.98], 1.82, 3.52, '#3c4844');
    sign(l, '雪見岳 山岳救助隊', 3.64, 3.18, 7.70, .19, '#e8e4c5');
    l.box([.42,7.84,1.18,7.99],1.90,2.86,'#574d42',{edge:'#bda98c'});
    l.box([.49,7.82,1.11,7.87],2.18,2.68,'#202b37');
    sign(l,'外気温',.80,2.73,7.815,.091,'#e6e3cb');
    for (let j = 0; j < 4; j++) {
      l.box([2.05 + j * .81, 7.53, 2.71 + j * .81, 7.72], 2.05, 2.69, ['#798b66','#b3a472','#6d8896','#b7956a'][j]);
    }
  }
  l.flush();
}

function exterior(c, cam, key, daylight) {
  sky(c, daylight);
  mountainBands(c, daylight, cam);
  const bigView = key === 'basecamp' || key === 'slope' || key === 'trail';
  if (bigView) { const far = layer(c, cam); massif(far, daylight); far.flush(); }
  const base = layer(c, cam);
  if (key === 'balcony') ground(base, -7.4, 1.85, 7.4, 7.07);
  else ground(base, -30, -6, 30, bigView ? 40 : 24, { surface:daylight==='night'?'nightSnow':'snow' });
  if (key === 'trail') {
    base.face([[-30,.004,5.15],[30,.004,5.15],[30,.004,7.45],[-30,.004,7.45]],'#2d3c4c',{lit:'#3f5468'});
    base.face([[-30,.006,5.95],[30,.006,5.95],[30,.006,6.6],[-30,.006,6.6]],'#7fb3cf',{lit:'#cbe7f3',alpha:.85});
    for(let k=0;k<14;k++){const x=-12+k*1.9;base.line([x,.008,6.1+.3*noise(k)],[x+.9,.008,6.15+.3*noise(k)],'#e8f6fb',.03);}
    base.face([[-30,.005,5.0],[30,.005,5.0],[30,.005,5.2],[-30,.005,5.2]],'#e4eef4',{alpha:.9});
    base.face([[-30,.005,7.4],[30,.005,7.4],[30,.005,7.62],[-30,.005,7.62]],'#e4eef4',{alpha:.9});
  }
  if (key === 'basecamp') {
    base.face([[-1.2,.004,-6],[1.6,.004,-6],[2.6,.004,40],[1.4,.004,40]],'#9fb0bd',{lit:'#c8d5de',alpha:.7});
    for(let z=0;z<30;z+=.9)base.line([-.4+z*.03,.006,z],[.9+z*.035,.006,z+.25],'#8696a3',.03);
  }
  base.flush();
  const l = layer(c, cam);
  if (key !== 'balcony') {
    for (let i = 0; i < 29; i++) {
      const x = noise(i + 27) * 32 - 16, z = 9 + noise(i + 13) * 15;
      const clearing=key==='trail'||key==='porch'||key==='frontyard';
      if(clearing&&Math.abs(x)<3.6)continue;
      pineTree(l, x, z, 2.5 + noise(i * 5.2) * 4.2);
    }
    for(let i=0;i<38;i++){
      const x=noise(i*71+3)*22-11,z=2.1+noise(i*18+7)*15;
      if(Math.abs(x)<(key==='porch'||key==='frontyard'?6.8:3.1))continue;
      const w=.15+.48*noise(i+90);
      l.face([[x-w,0.009,z],[x-w*.3,.036,z-.12],[x+w*.54,.027,z-.15],[x+w,.01,z+.07],[x+w*.14,.01,z+.25],[x-w*.27,.01,z+.22]],
        daylight==='night'?'#7292aa':'#adc4d5',{lit:daylight==='night'?'#89a6bc':'#ebf2f5',alpha:.69});
    }
  }
  if (key === 'porch' || key === 'frontyard') cabinFront(l);
  if (key === 'station') {
    l.box([-4.5, 6.55, -2.10, 6.96], .23, 2.38, '#7b5940');
    l.box([-4.35, 6.48, -2.25, 6.57], .67, 2.23, '#d8cda9');
    sign(l, '雪見岳', -3.31, 1.98, 6.46, .235, '#273c48');
    sign(l, '登山口・受付', -3.31, 1.54, 6.46, .109, '#324759');
    for (let k = 0; k < 4; k++) l.line([-4.12, .96 + k * .122, 6.45], [-2.62 + .12 * noise(k), .98 + k * .121, 6.45], '#6b8a88', .032);
    l.box([2.80, 6, 5.30, 7.10], 0, .90, pine);
    l.box([2.72, 5.94, 5.39, 7.16], .88, 1.00, oak);
    for (const x of [2.84, 5.18]) l.box([x, 6.1, x+.11, 6.28], .98, 2.75, oak);
    l.box([2.47, 5.86, 5.57, 7.27], 2.66, 2.82, '#51656e');
    bench(l, -5.4, -3.4, 4.8, 5.3, .43, '#855c45');
  } else if (key === 'trail') {
    l.box([-2.12, 4.70, 2.12, 8.02], .015, .105, '#7a655c');
    for (let z = 4.78; z < 8.0; z += .25) {
      l.box([-2, z, 2, z + .237], .104, .124, '#a7b4bd');
    }
    for (const x of [-2.06, 2.06]) {
      for (const z of [4.87, 5.68, 6.51, 7.68]) l.box([x-.06, z, x+.06, z+.13], .07, 1.04, '#755c4e');
      l.box([x-.071, 4.81, x+.071, 7.86], .92, 1.10, '#b4c5d1');
    }
    l.box([3.01, 5.65, 3.17, 5.84], .0, 2.12, oak);
    l.box([2.37, 5.62, 3.80, 5.72], 1.58, 2.01, '#98624a');
    sign(l, '北尾根', 3.05, 1.82, 5.608, .143);
  } else if (key === 'woods') {
    if(cam.toView([0,0,1])[2]<cam.toView([0,0,0])[2]){
      for(let index=0;index<15;index++){
        const x=(index%2?1:-1)*(2.8+noise(index*19)*6.2);
        const z=-2.45+noise(index*17+3)*4.7;
        pineTree(l,x,z,1.7+noise(index*23)*2.9);
      }
    }
    wall(l, 8.35, 2.55, 5.25, 0, 2.72, '#594137');
    for (const x of [2.55, 5.12]) l.box([x, 6.82, x + .135, 8.42], 0, 2.77, '#7b5842');
    l.box([2.31, 6.64, 5.54, 8.6], 2.68, 2.95, '#b9cbd7');
    for (let i = 0; i < 18; i++) {
      const x = 2.81 + (i % 6) * .33;
      const y = .04 + Math.floor(i / 6) * .24;
      l.box([x, 7.10, x + .28, 8.01], y, y + .21, '#99775a');
    }
    pineTree(l, -2.25, 6.15, 5.2);
  } else if (key === 'basecamp') {
    basecampSet(l, daylight);
  } else if (key === 'slope') {
    slopeSet(l, daylight);
  } else if (key === 'balcony') {
    timberRail(l, -7.0, 7, 6.9, .96);
    for (const x of [-4.6, 4.8]) l.box([x-.12, 5.07, x+.12, 5.31], 0, 3.30, '#715047');
  }
  l.flush();
}

function sofa(l){
  const x0=-1.25,x1=1.25,z0=4.15,z1=4.85;
  const cam=l.camera, support=layer(l.context,cam);
  // Camera on the seat side: the whole back sits behind the sitters, so it
  // goes in the support pass drawn before any actor. From behind the sofa the
  // back stays in the sorted layer, sliced, so it covers the sitters' backs.
  const rear=cam.eye[2]>z1;
  const B=rear?support:l;
  shadow(support,0,4.5,1.45,.45,.3);
  for(const x of [x0+.06,x1-.12])for(const z of [z0+.05,z1-.10]){support.box([x,z,x+.06,z+.06],0,.09,'#2c1f1a');}
  support.box([x0,z0+.12,x1,z1],.09,.30,'#6c3a2f');
  support.line([x0+.02,.12,z1+.002],[x1-.02,.12,z1+.002],'#4a2620',.012);
  for(const [a,b] of [[x0+.17,-.015],[.015,x1-.17]]){
    support.box([a,z0+.17,b,z1+.02],.30,.40,'#9a5543');
    support.box([a+.015,z0+.18,b-.015,z1+.01],.40,.425,'#a96050');
    support.line([a+.04,.428,z1-.03],[b-.04,.428,z1-.03],'#c27a66',.014);
    support.line([a+.04,.40,z1+.022],[b-.04,.40,z1+.022],'#6e372c',.010);
  }
  const n=10;
  for(let i=0;i<n;i++){
    const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n);
    B.box([a,z0,b,z0+.19],.30,.92,'#7d4335');
    B.box([a,z0-.01,b,z0+.21],.90,.98,'#91503f');
    if(a>=x0+.17-1e-6&&b<=x1-.17+1e-6)B.box([a,z0+.19,b,z0+.31],.42,.88,'#a55d4a');
  }
  for(const xm of [-.58,.58]){
    for(const dx of [-.28,0,.28])B.drawAt([xm+dx,.70,z0+.315],p=>{disk(B.context,p.x,p.y,p.ppm*.022,p.ppm*.018,'#6e352a');disk(B.context,p.x-p.ppm*.006,p.y-p.ppm*.006,p.ppm*.009,p.ppm*.008,'#c78470');});
    B.drawAt([xm,.66,z0+.316],p=>{const c=B.context;c.strokeStyle='rgba(90,40,30,.55)';c.lineWidth=p.ppm*.012;c.beginPath();c.moveTo(p.x-p.ppm*.5,p.y-p.ppm*.2);c.quadraticCurveTo(p.x,p.y-p.ppm*.25,p.x+p.ppm*.5,p.y-p.ppm*.2);c.stroke();});
  }
  for(const x of [x0,x1-.17]){
    l.box([x,z0,x+.17,z1+.02],.30,.62,'#82463a');
    l.box([x-.012,z0,x+.182,z1+.045],.60,.68,'#9a5543');
    l.line([x+.085,.64,z1+.05],[x+.085,.33,z1+.03],'#5c2e25',.010);
  }
  // throw pillows leaning on the arms
  for(const [px,col,stripe] of [[x0+.30,'#d9b25a','#8a5a3a'],[x1-.30,'#5f7f86','#c9d6c8']]){
    B.drawAt([px,.62,z0+.38],p=>{const c=B.context,m=p.ppm;c.save();c.translate(p.x,p.y);c.rotate(px<0?-.18:.18);
      rr(c,-m*.17,-m*.15,m*.34,m*.30,m*.08);c.fillStyle=col;c.fill();
      c.strokeStyle=stripe;c.lineWidth=m*.018;for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(-m*.15,k*m*.07);c.lineTo(m*.15,k*m*.07);c.stroke();}
      c.restore();});
  }
  if(rear)support.flush();
  else support.flush();
  return rear;
}

function coffeeTable(l,s,t){
  const x0=-.55,x1=.55,z0=5.32,z1=5.78;
  shadow(l,0,5.55,.62,.3,.22,.006);
  for(const x of [x0+.04,x1-.10])for(const z of [z0+.04,z1-.10])l.box([x,z,x+.06,z+.06],0,.40,'#4a3024');
  l.box([x0+.05,z0+.05,x1-.05,z1-.05],.10,.13,'#5a3a2b');
  for(let i=0;i<4;i++)l.box([lerp(x0,x1,i/4),z0,lerp(x0,x1,(i+1)/4),z1],.40,.45,'#8c5f3e');
  l.line([x0+.05,.452,z0+.12],[x1-.05,.452,z0+.12],'#a77650',.012);
  l.line([x0+.05,.452,z1-.12],[x1-.05,.452,z1-.12],'#6e4a30',.012);
  for(const [mx,col] of [[-.30,'#d9cbb5'],[.26,'#c96f6f']]){
    l.box([mx-.045,5.46,mx+.045,5.55],.45,.56,col);
    l.box([mx-.038,5.465,mx+.038,5.545],.555,.562,'#4a2c22');
    if(s.fire>.3)l.drawAt([mx,.66,5.5],p=>{const c=l.context;for(let i=0;i<3;i++){const ph=cyc(t*.7+i/3,1);c.globalAlpha=(1-ph)*.25;disk(c,p.x+Math.sin(t*2+i)*p.ppm*.02,p.y-ph*p.ppm*.22,p.ppm*.03,p.ppm*.04,'#f2ece6');}c.globalAlpha=1;});
  }
  l.box([-.05,5.52,.05,5.62],.45,.50,'#3c3a3c');
  l.box([-.04,5.53,.04,5.61],.50,.66,'#d8c79a',{alpha:.65});
  l.drawAt([0,.58,5.57],p=>glow(l.context,p.x,p.y,p.ppm*.16,'rgba(255,200,120,.45)'));
}

export function pack(l,x,z,col,alpha,dots,t,y0=0){
  if(alpha<=0)return;
  shadow(l,x,z,.30,.22,.25*alpha,.007+y0);
  l.drawAt([x,y0,z],p=>{
    const c=l.context,m=p.ppm,w=.46*m,h=.66*m,bx=p.x-w/2,by=p.y-h;
    c.save();c.globalAlpha=alpha;
    const g=c.createLinearGradient(bx,by,bx+w,by+h);g.addColorStop(0,'#ffffff33');g.addColorStop(.4,col);g.addColorStop(1,'#00000055');
    rr(c,bx,by+h*.08,w,h*.92,w*.22);c.fillStyle=col;c.fill();c.fillStyle=g;c.fill();
    rr(c,bx-w*.02,by,w*1.04,h*.34,w*.24);c.fillStyle='#00000030';c.fill();
    rr(c,bx+w*.04,by+h*.02,w*.92,h*.30,w*.2);c.fillStyle=col;c.fill();
    rr(c,bx+w*.18,by+h*.50,w*.64,h*.34,w*.12);c.fillStyle='#00000028';c.fill();
    c.strokeStyle='#e9d9b0';c.lineWidth=m*.012;c.beginPath();c.moveTo(bx+w*.22,by+h*.56);c.lineTo(bx+w*.78,by+h*.56);c.stroke();
    for(const sx of [.26,.74]){c.strokeStyle='#2b2f36';c.lineWidth=m*.035;c.beginPath();c.moveTo(bx+w*sx,by+h*.06);c.lineTo(bx+w*sx,by+h*.42);c.stroke();disk(c,bx+w*sx,by+h*.44,m*.02,m*.02,'#c9b98d');}
    c.fillStyle='#d9733b';c.save();c.translate(bx+w*.5,by+h*.36);c.rotate(.2);rr(c,-w*.38,-m*.035,w*.76,m*.07,m*.03);c.fill();c.restore();
    c.restore();
  });
  if(dots)l.drawAt([x,1.05+y0,z],p=>{
    const c=l.context;
    for(let i=0;i<3;i++){const on=cyc(t*3-i*.33,1)<.6;disk(c,p.x+(i-1)*p.ppm*.10,p.y,p.ppm*.03,p.ppm*.03,on?'#ffffff':'rgba(255,255,255,.35)');}
  });
}

function curtains(l,s){
  const z=7.93;
  const panel=(x0,x1,top,bottom,col,stripe,drop=0,alpha=1)=>{
    if(alpha<=0)return;
    const fall=drop*(top-bottom);
    const pts=[[x0,top-fall,z],[x1,top-fall,z],[x1+.02,bottom,z-.03],[x0-.02,bottom,z-.03]];
    l.face(pts,col,{lit:stripe,alpha});
    for(let k=1;k<6;k++){
      const x=lerp(x0,x1,k/6);
      l.line([x,top-fall-.02,z-.01],[x+.015,bottom+.02,z-.035],k%2?'rgba(0,0,0,.22)':stripe,.018);
    }
    l.line([x0,lerp(top-fall,bottom,.55),z-.04],[x1,lerp(top-fall,bottom,.55),z-.04],'#d9c08c',.025);
  };
  const left=s.curtains??'gone';
  const pull=typeof left==='object'?left.pull:left==='up'?0:1;
  const lx=-3.35, w=2.01;
  l.line([lx-w/2-.25,3.46,z+.02],[lx+w/2+.25,3.46,z+.02],'#2d221e',.04);
  if(pull<1){
    panel(lx-w/2-.22,lx-w/2+.38,3.42,1.05,'#566b7c','#8aa0b0',pull,1-ramp(pull,.7,1));
    panel(lx+w/2-.38,lx+w/2+.22,3.42,1.05,'#b06a7f','#d99aac',pull,1-ramp(pull,.7,1));
  }
  const rx=3.37, rw=2.13;
  l.line([rx-rw/2-.25,3.48,z+.02],[rx+rw/2+.25,3.48,z+.02],'#2d221e',.04);
  panel(rx-rw/2-.22,rx-rw/2+.36,3.44,1.05,'#c9b48c','#e5d6b3');
  panel(rx+rw/2-.36,rx+rw/2+.22,3.44,1.05,'#c9b48c','#e5d6b3');
}

function sofaBlanket(l,u){
  if(!u){
    l.box([1.02,4.30,1.24,4.75],.68,.78,'#c9a24a');
    for(let k=0;k<4;k++)l.line([1.03,.70+k*.022,4.29],[1.23,.70+k*.022,4.29],'#8a5a3a',.008);
    return;
  }
  // Draped cleanly in front of sitters at z=4.66 (z=4.78..5.12) so limbs/torsos never clip through
  const N=12, xAt=i=>lerp(-.92,.78,i/N);
  const chest=i=>.78+.04*Math.sin(i*.9)+.025*Math.sin(i*2.3);
  const knee=i=>.53+.025*Math.sin(i*1.4);
  const tip=i=>.20+.035*Math.abs(Math.sin(i*.8));
  for(let i=0;i<N;i++){
    const a=xAt(i),b=xAt(i+1),fold=i%2;
    l.face([[a,chest(i),4.78],[b,chest(i+1),4.78],[b,knee(i+1),5.02],[a,knee(i),5.02]],fold?'#c9783f':'#d68a4b',{lit:fold?'#e09a5c':'#eaa86a',alpha:u});
    l.face([[a,knee(i),5.02],[b,knee(i+1),5.02],[b,tip(i+1),5.12],[a,tip(i),5.12]],fold?'#b2652f':'#c0733a',{lit:'#d58848',alpha:u});
  }
  for(let k=1;k<6;k++){const f=k/6;l.line([xAt(0),lerp(.78,.53,f),lerp(4.785,5.025,f)],[xAt(N),lerp(.78,.53,f),lerp(4.785,5.025,f)],k%2?'rgba(120,40,30,.45)':'rgba(255,230,190,.45)',.012);}
  for(let k=1;k<9;k++){const x=lerp(-.92,.78,k/9);l.line([x,.78,4.785],[x,.53,5.025],k%2?'rgba(120,40,30,.40)':'rgba(255,230,190,.40)',.012);l.line([x,.53,5.025],[x,.21,5.125],'rgba(120,40,30,.35)',.010);}
  for(let k=0;k<14;k++){const x=lerp(-.90,.76,k/13);l.line([x,.20,5.125],[x,.12,5.13],'#e8c79a',.008);}
}

function hearthFurniture(l,s,t){
  sofa(l);
  sofaBlanket(l,s.sofaBlanket??0);
  coffeeTable(l,s,t);
  curtains(l,s);
  if(s.packs){
    const {alpha=1,dots=false}=s.packs;
    pack(l,-1.64,4.44,'#3d6a7a',alpha,dots,t);
    pack(l,1.64,4.44,'#9a4f6a',alpha,dots,t);
    if(s.packs.burst!==undefined)for(const x of [-1.64,1.64])l.drawAt([x,.4,4.3],p=>frostBurst(l.context,p.x,p.y,p.ppm*.35,s.packs.burst,{tail:1.1}));
  }
}

function lodge(l){
  const x0=-7.4,x1=-3.2,z0=8.6,z1=12.4;
  l.box([x0,z0,x1,z1],.0,2.9,'#6f4c39',{edge:'#4a3125'});
  for(let y=.2;y<2.9;y+=.24)l.line([x0,y,z0-.01],[x1,y,z0-.01],y%0.48<.24?'#5a3c2d':'#8d6448',.02);
  l.face([[x0-.4,2.85,z0-.5],[x1+.4,2.85,z0-.5],[x1+.4,4.2,(z0+z1)/2],[x0-.4,4.2,(z0+z1)/2]],'#4a3a35',{lit:'#6b5248'});
  l.face([[x0-.45,2.95,z0-.55],[x1+.45,2.95,z0-.55],[x1+.45,4.3,(z0+z1)/2],[x0-.45,4.3,(z0+z1)/2]],'#d5e3ec',{lit:'#ffffff'});
  for(let i=0;i<14;i++){const x=lerp(x0-.4,x1+.4,(i+.5)/14);const len=.1+.25*noise(i+4);l.face([[x-.04,2.93,z0-.56],[x+.04,2.93,z0-.56],[x,2.93-len,z0-.56]],'#cfe6f1',{lit:'#ffffff'});}
  for(const x of [-6.6,-4.2]){l.box([x-.45,z0-.06,x+.45,z0-.01],1.0,2.1,'#2e2a2a');l.box([x-.40,z0-.08,x+.40,z0-.06],1.05,2.05,'#f6c777',{alpha:.9});l.line([x,1.05,z0-.09],[x,2.05,z0-.09],'#3a2a22',.03);}
  l.box([-5.75,z0-.08,-4.95,z0-.01],.0,2.2,'#4b3427');
  l.box([-6.9,z0-.35,-3.7,z0-.15],2.25,2.65,'#2b3a46');
  sign(l,'雪見岳 登山口',-5.3,2.45,z0-.36,.2,'#f4e8c8');
  l.box([-3.8,z1-1,-3.4,z1-.6],2.9,4.6,'#5a524e');
  l.drawAt([-3.6,4.9,z1-.8],p=>{const c=l.context;for(let i=0;i<4;i++)disk(c,p.x+i*p.ppm*.15,p.y-i*p.ppm*.3,p.ppm*(.15+i*.08),p.ppm*(.12+i*.06),`rgba(225,228,235,${.35-i*.07})`);});
}

function snowmobile(l,x,z,col){
  l.box([x-.25,z-.55,x+.25,z+.55],.05,.12,'#2a2d33');
  l.box([x-.30,z-.45,x+.30,z+.45],.12,.48,col,{edge:'#2a2a2a'});
  l.box([x-.24,z-.05,x+.24,z+.35],.48,.62,'#1e1f24');
  l.box([x-.28,z-.6,x+.28,z-.4],.30,.66,'#9fd4f0',{alpha:.6});
}

function basecampSet(l,daylight){
  lodge(l);
  // pack table (picnic)
  const tx0=-1.75,tx1=.15,tz0=6.05,tz1=6.75;
  for(const x of [tx0+.1,tx1-.16])for(const z of [tz0+.05,tz1-.11])l.box([x,z,x+.06,z+.06],0,.72,'#5d4030');
  l.box([tx0,tz0,tx1,tz1],.72,.78,'#8f6a4c',{edge:'#5a402e'});
  for(let k=1;k<5;k++)l.line([tx0+.02,.782,lerp(tz0,tz1,k/5)],[tx1-.02,.782,lerp(tz0,tz1,k/5)],'#6e4f38',.012);
  l.face([[tx0+.2,.79,tz0+.05],[tx1-.2,.79,tz0+.05],[tx1-.2,.79,tz1-.05],[tx0+.2,.79,tz1-.05]],'#e7eef3',{alpha:.35});
  // gear on table: rope coil, thermos, map, helmet
  l.drawAt([-1.35,.80,6.35],p=>{const c=l.context,m=p.ppm;c.strokeStyle='#d9733b';c.lineWidth=m*.03;for(let r=0;r<3;r++){c.beginPath();c.ellipse(p.x,p.y-m*.03,m*(.12-r*.025),m*(.05-r*.01),0,0,Math.PI*2);c.stroke();}});
  l.box([-.45,6.25,-.35,6.35],.78,1.02,'#3e6f8f');
  l.box([-.9,6.2,-.55,6.45],.781,.79,'#e9dfc0');
  l.drawAt([-.73,.80,6.32],p=>{const c=l.context;c.strokeStyle='#7a9a6a';c.lineWidth=p.ppm*.01;c.beginPath();c.moveTo(p.x-p.ppm*.12,p.y);c.lineTo(p.x+p.ppm*.1,p.y-p.ppm*.02);c.stroke();});
  // check-in tent
  l.box([2.80,6,5.30,7.10],0,.90,'#47382f');
  l.box([2.72,5.94,5.39,7.16],.88,1.00,'#72513d');
  for(const x of [2.84,5.18])l.box([x,6.1,x+.11,6.28],.98,2.75,'#72513d');
  l.face([[2.4,2.7,5.8],[5.7,2.7,5.8],[5.2,3.3,6.6],[2.9,3.3,6.6]],'#c74b3c',{lit:'#e0705d'});
  for(let k=0;k<7;k++){const x=lerp(2.45,5.6,k/6);l.face([[x-.2,2.7,5.79],[x+.2,2.7,5.79],[x,2.52,5.79]],k%2?'#f2e6d0':'#c74b3c');}
  sign(l,'登山届 受付',4.05,2.35,5.93,.16,'#f4e8c8');
  for(let k=0;k<5;k++)l.box([3.0+k*.42,6.2,3.25+k*.42,6.45],1.0,1.18+.08*noise(k),['#d9d1bd','#bcd0db','#e0b36a'][k%3]);
  // trail gate
  for(const x of [.7,3.5]){l.box([x-.15,9.35,x+.15,9.65],0,3.2,'#6a4a36');l.box([x-.18,9.32,x+.18,9.68],3.2,3.32,'#e6eff5');}
  l.box([.4,9.4,3.8,9.6],2.7,3.1,'#7c573f',{edge:'#4a3125'});
  sign(l,'北尾根 ▲',2.1,2.9,9.38,.17,'#f4e8c8');
  l.box([.4,9.38,3.8,9.62],3.1,3.18,'#eaf3f8');
  // Vertical Japanese trail flags on existing sides of the gate.
  for (const [x, glyphs] of [[-.28,'登山口'],[4.08,'冬山注意']]) {
    const z=9.62;
    l.line([x,0,z],[x,2.58,z],'#54463b',.032);
    l.line([x,2.53,z],[x+.40,2.53,z],'#54463b',.023);
    l.face([[x+.022,2.48,z],[x+.39,2.48,z],[x+.35,1.57,z],[x+.022,1.55,z]],'#982f40');
    Array.from(glyphs).forEach((glyph,i)=>sign(l,glyph,x+.19,2.31-i*.184,z-.025,.123,'#fff1dc'));
  }
  // fence + posts, snowmobiles, lamp posts, piles
  for(let x=-14;x<14;x+=1.2){if(x>-.8&&x<4.2)continue;l.box([x-.05,11.5,x+.05,11.6],0,1.0,'#5c4232');l.box([x-.05,11.5,x+1.15,11.56],.75,.82,'#6e5040');l.box([x-.06,11.48,x+.06,11.62],1.0,1.06,'#eef5f9');}
  snowmobile(l,6.2,8.2,'#c43d3d');snowmobile(l,7.3,8.6,'#2f6fb0');
  for(const [x,z] of [[-2.6,4.3],[5.9,5.0]]){l.box([x-.04,z-.04,x+.04,z+.04],0,2.6,'#2d2f36');l.box([x-.14,z-.14,x+.14,z+.14],2.6,2.85,'#3b3e46');l.drawAt([x,2.7,z],p=>glow(l.context,p.x,p.y,p.ppm*.4,'rgba(255,215,150,.35)'));}
  for(let i=0;i<8;i++){const x=-11+noise(i)*22,z=3+noise(i+9)*7;if(Math.abs(x-1)<3)continue;const r=.3+.5*noise(i+4);l.face([[x-r,0,z],[x-r*.4,r*.55,z],[x+r*.5,r*.45,z],[x+r,0,z]],'#d7e5ee',{lit:'#ffffff'});}
  for(let i=0;i<22;i++){const x=(i%2?1:-1)*(7+noise(i*5)*12),z=6+noise(i*3)*20;pineTree(l,x,z,3+noise(i)*4.5);}
}

function lowRock(l,x,z,r,h,seed,snowy=true){
  const n=7,ring=[],top=[];
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2+noise(seed+i)*.5,k=.8+.35*noise(seed*3+i);
    ring.push([x+Math.cos(a)*r*k,0,z+Math.sin(a)*r*k*.8]);
    top.push([x+Math.cos(a)*r*k*.62,h*(.82+.25*noise(seed+i*7)),z+Math.sin(a)*r*k*.5]);
  }
  const tones=['#5b6270','#6d7482','#4c525e','#7a8290'];
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    l.face([ring[i],ring[j],top[j],top[i]],tones[(i+seed)%4],{lit:'#8e96a3'});
  }
  l.face(top,snowy?'#e3edf3':'#7a8290',{lit:'#ffffff'});
}

function ledge(l,x0,x1,z0,z1,y,seed){
  // a stepped outcrop: irregular rock blocks, crevices, snow cornice, icicles
  const cols=7;
  for(let i=0;i<cols;i++){
    const a=lerp(x0,x1,i/cols),b=lerp(x0,x1,(i+1)/cols)-.015;
    const hy=y*(.94+.12*noise(seed+i)),front=z0+.06*noise(seed*5+i);
    l.box([a,front,b,z1],0,hy,['#626a77','#717988','#5a616d','#6b7280'][i%4]);
    l.line([b+.008,.03,front-.005],[b+.008,hy-.03,front-.005],'#3a3f49',.02);
    for(let k=0;k<2;k++){const yy=hy*(.3+.35*k+.1*noise(i+k));l.line([a+.05,yy,front-.006],[b-.05,yy+.04*(noise(i*k)-.5),front-.006],'#4b515c',.012);}
  }
  const edge=[];
  for(let i=0;i<=14;i++){const x=lerp(x0-.05,x1+.05,i/14);edge.push([x,y+.03+.03*noise(seed+i*2),z0-.04-.07*noise(seed+i)]);}
  l.face([...edge,[x1+.05,y+.02,z1],[x0-.05,y+.02,z1]],'#e1ebf2',{lit:'#ffffff'});
  for(let i=0;i<12;i++){const x=lerp(x0+.1,x1-.1,noise(seed+i*9)),len=.08+.18*noise(seed+i*4);
    l.face([[x-.03,y,z0-.05],[x+.03,y,z0-.05],[x,y-len,z0-.05]],'#cfe8f3',{lit:'#ffffff'});}
}

function slopeSet(l,daylight){
  // Open snowy mountain trail flanked by rocky snow outcrops, trail rope and pines
  ledge(l,-5.4,-2.5,7.0,11.5,.75,3);
  ledge(l,2.8,5.8,7.4,12.0,.85,9);
  lowRock(l,-2.85,5.65,.62,.75,2);lowRock(l,3.6,6.0,.66,.9,5);lowRock(l,-4.8,8.5,1.0,1.4,8);lowRock(l,5.5,9.8,1.1,1.6,13);
  lowRock(l,-3.6,4.2,.35,.35,17);lowRock(l,2.9,3.6,.3,.3,21);lowRock(l,4.6,4.8,.45,.5,23);
  for(const z of [4.8,6.6,8.4,10.2]){l.box([2.25,z,2.35,z+.1],0,1.05,'#6a4a36');l.box([2.22,z-.03,2.38,z+.13],1.05,1.12,'#eef5f9');}
  l.line([2.3,.92,4.85],[2.3,.92,6.65],'#d9733b',.022);l.line([2.3,.92,6.65],[2.3,.92,8.45],'#d9733b',.022);l.line([2.3,.92,8.45],[2.3,.92,10.25],'#d9733b',.022);
  l.box([-2.2,6.8,-2.1,6.9],0,1.55,'#6a4a36');l.box([-2.55,6.78,-1.75,6.92],1.2,1.5,'#c74b3c');sign(l,'尾根 ▲',-2.15,1.35,6.76,.12,'#f4e8c8');
  for(let i=0;i<34;i++){const x=(i%2?1:-1)*(4.2+noise(i*5)*13),z=3+noise(i*3)*24;pineTree(l,x,z,2.6+noise(i)*5);}
}

const plateCache = new Map();
export function drawSet(c, cam, cacheKey, key, daylight) {
  const id = `${key}/${daylight}/${cacheKey}/${c.canvas.width}`;
  let plate = plateCache.get(id);
  if (!plate) {
    plate = new OffscreenCanvas(c.canvas.width, c.canvas.height);
    const g = plate.getContext('2d');
    const q = plate.width / 1920;
    g.scale(q, q);
    if (isOutdoor(key)) exterior(g, cam, key, daylight);
    else interior(g, cam, key);
    plateCache.set(id, plate);
    if (plateCache.size > 18) plateCache.delete(plateCache.keys().next().value);
  }
  c.drawImage(plate, 0, 0, 1920, 1080);
}

export function drawPractical(l, key, s, t) {
  if (key === 'basecamp' && s.tablePacks) { pack(l,-1.30,6.42,'#3d6a7a',1,false,t,.78); pack(l,-.45,6.40,'#9a4f6a',1,false,t,.78); }
  if (key === 'basecamp' || key === 'slope' || key === 'trail') climbers(l, t, key === 'trail' ? 5 : 9);
  if (key === 'hearth') {
    const power = s.fire ?? .8;
    l.drawAt([0,.29,6.70],p=>{
      const c=l.context;
      const coords=[[-.75,.17],[-.75,.94],[-.64,1.14],[-.46,1.38],[.46,1.38],[.64,1.14],[.75,.94],[.75,.17]];
      const points=coords.map(([x,y])=>l.camera.point([x,y,6.71]));
      if(points.some(q=>!q))return;
      c.save();
      c.beginPath();points.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.closePath();c.clip();
      const top=Math.min(...points.map(q=>q.y)),bottom=Math.max(...points.map(q=>q.y));
      const back=c.createLinearGradient(0,top,0,bottom);
      back.addColorStop(0,'#120c0b');back.addColorStop(.55,'#2a1712');back.addColorStop(1,`rgba(${110+120*power|0},${40+40*power|0},20,1)`);
      c.fillStyle=back;c.fillRect(points[0].x-50,top-10,points[7].x-points[0].x+100,bottom-top+20);
      c.strokeStyle='rgba(70,40,32,.8)';c.lineWidth=Math.max(1,p.ppm*.012);
      for(let row=0;row<9;row++){
        const y=top+(bottom-top)*row/9;
        c.beginPath();c.moveTo(points[0].x,y);c.lineTo(points[7].x,y);c.stroke();
        for(let k=0;k<8;k++){const bx=points[0].x+(points[7].x-points[0].x)*(k+(row%2)*.5)/8;c.beginPath();c.moveTo(bx,y);c.lineTo(bx,y+(bottom-top)/9);c.stroke();}
      }
      const soot=c.createRadialGradient(p.x,top,0,p.x,top,(bottom-top)*.9);
      soot.addColorStop(0,'rgba(5,3,3,.9)');soot.addColorStop(1,'rgba(5,3,3,0)');c.fillStyle=soot;c.fillRect(points[0].x,top,points[7].x-points[0].x,bottom-top);
      const flick=.82+.18*Math.sin(t*9.3)*Math.sin(t*5.1+1);
      glow(c,p.x,p.y-p.ppm*.25,p.ppm*.9,`rgba(255,120,40,${.35*power*flick})`);
      fire2(c,p.x,p.y-p.ppm*.02,p.ppm*.62,t,power);
      c.strokeStyle='#1c1a1c';c.lineWidth=p.ppm*.035;c.lineCap='round';
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(p.x+side*p.ppm*.42,p.y+p.ppm*.06);c.lineTo(p.x+side*p.ppm*.42,p.y-p.ppm*.14);c.lineTo(p.x+side*p.ppm*.30,p.y-p.ppm*.16);c.stroke();
        disk(c,p.x+side*p.ppm*.42,p.y-p.ppm*.17,p.ppm*.035,p.ppm*.035,'#3a3434');
      }
      c.beginPath();c.moveTo(p.x-p.ppm*.48,p.y+p.ppm*.03);c.lineTo(p.x+p.ppm*.48,p.y+p.ppm*.03);c.stroke();
      c.restore();
    });
    const flick=.8+.2*Math.sin(t*8.7)*Math.sin(t*3.9+2);
    l.drawAt([0, .52, 6.76], p => glow(l.context,p.x,p.y,p.ppm*1.67,`rgba(255,130,54,${.13*power*flick})`));
    l.drawAt([0, .02, 5.4], p => { const c=l.context; c.save(); c.globalCompositeOperation='lighter';
      const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.ppm*2.6); g.addColorStop(0,`rgba(255,140,60,${.16*power*flick})`); g.addColorStop(1,'rgba(255,120,40,0)');
      disk(c,p.x,p.y,p.ppm*2.6,p.ppm*1.0,g); c.restore(); });
    hearthFurniture(l, s, t);
    l.drawAt([0, 2.79, 6.945], p => {
      if (s.clock) label(l.context, s.clock, p.x, p.y, p.ppm * .112, { color: '#b9f4ff' });
      if(s.frostClock!==undefined){
        const strength=.2+.35*Math.sin(ramp(s.frostClock,-1.2,1.1)*Math.PI);
        glow(l.context,p.x,p.y,p.ppm*.62,`rgba(109,227,255,${strength})`);
      }
      if (s.frozen) {
        const q=p.ppm, fade=1-.65*(s.clockMelt??0);
        glow(l.context, p.x, p.y, q * .29, `rgba(95,211,255,${.51*fade})`);
        const c=l.context;
        c.strokeStyle=`rgba(192,241,255,${.81*fade})`;
        c.lineWidth=q*.012;
        for(let i=0;i<9;i++){
          const a=i*Math.PI*2/9, r=q*(.10+.04*noise(i));
          c.beginPath();c.moveTo(p.x,q*.035+p.y);
          c.lineTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);
          c.lineTo(p.x+Math.cos(a+.15)*r*1.44,p.y+Math.sin(a+.15)*r*1.44);c.stroke();
        }
      }
    });
    if(s.clockMelt!==undefined&&s.clockMelt>.15)l.drawAt([0,2.78,6.89],p=>{
      glow(l.context,p.x,p.y,p.ppm*.46,`rgba(255,190,118,${.28*ease(s.clockMelt)})`);
    });
    if (s.latched) l.box([-5.23,7.82,-4.85,7.90],1.13,1.21,'#d2ba80');
    if (s.stool) {
      l.box([-.94,5.79,-.35,6.39],.14,.19,'#84604a');
      for(const x of [-.88,-.46])l.box([x,5.86,x+.07,6.33],0,.15,'#775443');
    }
    if (false) {
      for(const x of [-1.81,1.75]){
        l.box([x-.30,5.74,x+.27,6.16],.03,.29,'#465967');
        l.box([x-.275,5.76,x+.245,5.96],.277,.30,'#202631');
        l.box([x-.27,6.11,x+.24,6.18],.27,.43,'#78868e');
        l.line([x-.26,.304,5.74],[x+.23,.304,5.74],'#acb4aa',.024);
        const alpha=1-ramp(s.packChange??4,.15,1.38);
        if(alpha>0)l.box([x-.20,5.80,x+.17,6.105],.29,.345,'#af745e',{alpha});
        if(s.packChange>0&&s.packChange<1.4)l.drawAt([x,.32,5.83],p=>frostBurst(l.context,p.x,p.y,p.ppm*.24,s.packChange,{tail:1.4}));
      }
    }
    if(s.frostCloth&&s.detail!=='frostFabric'){
      for(const [name,x,color] of [['bo',-1.56,'#697e8e'],['cleo',1.66,'#a96d85']]){
        if(!s.frostCloth[name])continue;
        l.box([x-.30,5.44,x+.27,5.74],.021,.113,color,{edge:'#694e5d'});
        for(let i=0;i<4;i++)l.line([x-.22,.118,5.48+i*.061],[x+.21,.118,5.50+i*.061],'#cbadb2',.011);
      }
    }
  } else if (key === 'porch' || key === 'frontyard') {
    const open = s.door ?? 0;
    const kp = s.doorKick ? (((t % 1.25) + 1.25) % 1.25) / 1.25 : 0;
    const hit = s.doorKick && kp >= .28 && kp <= .56 ? Math.sin(((kp - .28) / .28) * Math.PI) : 0;
    const shake = hit * .055 * Math.sin(t * 78);
    const hinge = [-.80, 6.35 + shake];
    const angle = open * Math.PI * .48;
    const end = [hinge[0] + 1.57 * Math.cos(angle), hinge[1] + 1.57 * Math.sin(angle)];
    l.face([[hinge[0],.14,hinge[1]], [end[0],.14,end[1]], [end[0],2.38,end[1]], [hinge[0],2.38,hinge[1]]], '#7b533d', { lit: '#a27a53' });
    for (const f of [.13,.28,.43,.58,.73,.88]) {
      const x = lerp(hinge[0], end[0], f), z = lerp(hinge[1], end[1], f) - .01;
      l.line([x,.16,z], [x,2.36,z], '#593d31', .023);
    }
    l.drawAt([lerp(hinge[0],end[0],.86), 1.08, lerp(hinge[1],end[1],.86)-.022], p => disk(l.context, p.x, p.y, p.ppm*.045, p.ppm*.039, '#ded29e'));
    if (hit > .02) {
      l.drawAt([.06, .92, 6.26], p => {
        const c = l.context, q = p.ppm, r = q * (.10 + .28 * (1 - hit * .4));
        c.save();
        glow(c, p.x, p.y, q * .28, `rgba(255,214,120,${.62 * hit})`);
        c.strokeStyle = `rgba(255,244,205,${.92 * hit})`;
        c.lineWidth = Math.max(2, q * .022);
        c.beginPath(); c.arc(p.x, p.y, r * .62, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = `rgba(255,196,95,${.72 * hit})`;
        c.lineWidth = Math.max(1.5, q * .014);
        c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.stroke();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + .2;
          c.beginPath();
          c.moveTo(p.x + Math.cos(a) * r * .55, p.y + Math.sin(a) * r * .55);
          c.lineTo(p.x + Math.cos(a) * r * 1.45, p.y + Math.sin(a) * r * 1.45);
          c.stroke();
        }
        c.restore();
      });
    }
  } else if (key === 'attic') {
    clothesTrunk(l, s);
  } else if (key === 'kitchen') {
    for (const x of [-3.63,-.69]) l.box([x, 5.68, x+.12, 6.47], 0,.74, oak);
    l.box([-3.72, 5.63, -.52, 6.52], .70,.80, '#956b47');
    bench(l, .82, 1.37, 5.28, 5.86, .43, '#8a6451');
    if(s.soup)l.drawAt([3.09,.91,6.06],p=>{
      const c=l.context,q=p.ppm;
      panel(c,p.x-.21*q,p.y-.19*q,.42*q,.28*q,.047*q,'#444451');
      disk(c,p.x,p.y-.19*q,.21*q,.054*q,'#bd754a');
      for(let i=0;i<3;i++){
        const rise=(t*.88+i*.35)%1;
        glow(c,p.x+Math.sin(t*3+i)*q*.07,p.y-q*(.29+rise*.25),q*.083,`rgba(238,220,188,${.18*(1-rise)})`);
      }
    });
  } else if (key === 'woods' && s.fallen) {
    shadow(l, -1.16, 5.28, 1.65, .35, .29);
    l.line([-2.55,.15,5.17], [.23,.26,5.43], '#6a5548', .24);
    for (let i = 0; i < 8; i++) l.line([-2.35 + i * .33,.18,5.22], [-2.41 + i*.34,.15+.065*(i%2),5.26+.33*(i%2?1:-1)], '#9eb8bf', .085);
  } else if (key === 'balcony' || key === 'ranger') {
    // Bench is a support behind its occupants. Flush it in its own pass so the
    // front face cannot sort ahead of the forward-projecting lower legs.
    const support = layer(l.context, l.camera);
    const balcony = key === 'balcony';
    const metrics = balcony ? [-1.56,1.56,5.49,6.19,.42,'#8f6e55']
      : [-3.52,-.84,5.52,6.26,.43,'#9c765a'];
    const rear = l.camera.eye[2] > metrics[3];
    bench(support, ...metrics, !rear);
    support.flush();
    if (rear) benchBack(l,metrics[0],metrics[1],metrics[3],metrics[4]);
    if (balcony && s.sharedBlanket) {
      const xAt = i => -.94+i*.23;
      const tipAt = i => .30+Math.abs(i-4)*.016+Math.sin(i*1.1)*.036;
      const kneeAt = i => .51+Math.sin(i*.87)*.033;
      const backAt = i => .67+Math.sin(i*.89)*.05;
      for(let i=0;i<8;i++){
        const a=xAt(i),b=xAt(i+1);
        l.face([[a,backAt(i),5.60],[b,backAt(i+1),5.60],[b,kneeAt(i+1),5.32],[a,kneeAt(i),5.32]],
          i%2?'#a4697f':'#aa7489',{lit:'#c38b9d'});
        l.face([[a,kneeAt(i),5.32],[b,kneeAt(i+1),5.32],[b,tipAt(i+1),5.22],[a,tipAt(i),5.22]],
          i%2?'#975a73':'#a1667d',{lit:'#b1768d'});
        l.line([a,tipAt(i),5.212],[b,tipAt(i+1),5.212],'#cf96a6',.022);
      }
    }
    if (key === 'ranger') {
      l.box([1.92, 5.58, 4.91, 6.38], .02,.93, '#705449');
      l.box([1.85, 5.49, 4.99, 6.43], .91,1.02, '#ad8c66');
      for (let x = 2.05; x < 4.91; x += .25) l.line([x,.05,5.563], [x,.91,5.563], '#a27a59', .018);
      if(s.cocoa){
        for(const x of [2.09,2.48,2.87,3.26,3.69]){
          l.box([x,5.95,x+.19,6.11],1.02,1.27,'#ddba95');
          l.box([x+.01,5.95,x+.18,6.10],1.26,1.289,'#74544d');
        }
        if(s.detail!=='rangerCloth'&&s.counterCloth!==false){
          l.face([[2.51,1.024,6.12],[3.17,1.024,6.12],[3.17,1.024,6.38],[2.51,1.024,6.38]],'#bf7796',{lit:'#e2a4be'});
          l.line([2.62,1.028,6.22],[3.03,1.028,6.22],'#efc094',.029);
        }
      }
      sign(l,s.freezeGauge?'0°C':'1°C',.80,2.43,7.805,.24,s.freezeGauge?'#9ff3ff':'#dfecdc');
    }
  }
  if(s.iceShard&&['frontyard','ranger'].includes(key)){
    const x=key==='ranger'?1.48:.25,z=key==='ranger'?5.28:6.27;
    l.face([[x-.095,.014,z],[x+.065,.16,z],[x+.10,.013,z+.06],[x-.04,.019,z+.12]],'#87d8f2',{lit:'#d4f3ff'});
    l.drawAt([x,.07,z-.07],p=>glow(l.context,p.x,p.y,p.ppm*.23,'rgba(98,192,236,.41)'));
  }
}
