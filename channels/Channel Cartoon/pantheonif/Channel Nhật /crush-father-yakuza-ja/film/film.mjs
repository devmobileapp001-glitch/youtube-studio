import { makeFilm } from '../../../bo-cong-cu/drama2d/core.mjs';
import { W, H, panel, disk, noise, ramp } from '../../../bo-cong-cu/drama2d/visual.mjs';
import { cameras, shots } from './story.mjs';
import './sets.mjs';
import { SETS } from '../../../bo-cong-cu/drama2d/sets.mjs';

const lines = await (await fetch(new URL('./dialogue-timed.json',import.meta.url))).json();
// The shared movie engine still evaluates speech cues for mouth animation.
const dialogue = lines.filter(line=>line.by!=='vo');
const duration = 555;
const offset = 820;
function text(c,s,x,y,sz,col='#f4eee8',align='center',weight=700) {
  c.font = `${weight} ${sz}px "Hiragino Sans", "Noto Sans CJK JP", sans-serif`;
  c.fillStyle=col; c.textAlign=align; c.textBaseline='middle';
  c.fillText(s,x,y);
}
function stroke(c,x,y,X,Y,col,width) {
  c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
}
function paper(c,x,y,w,h,shade='#eae1cf') {
  c.save();c.shadowColor='#140e18aa';c.shadowBlur=34;c.shadowOffsetY=15;
  panel(c,x,y,w,h,9,shade);c.restore();
  for(let i=0;i<65;i++) disk(c,x+noise(i)*w,y+noise(i+214)*h,.8,1.2,'rgba(113,87,66,.16)');
}
function waves(c,x,y,scale=1) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.strokeStyle='#a46462';c.lineWidth=3;
  for(let i=0;i<3;i++) {
    c.beginPath();c.moveTo(-33,-12+i*11);c.bezierCurveTo(-13,-27+i*11,10,3+i*11,33,-12+i*11);c.stroke();
  }
  c.restore();
}
function face(c,x,y,r,mio,eyes) {
  const hair=mio?'#2b2630':'#27313d';
  disk(c,x,y+r*.17,r*1.04,r*1.04,hair);
  disk(c,x,y+r*.11,r*.88,r*.88,mio?'#f5e2ce':'#e6c8ad');
  c.save();c.beginPath();c.rect(x-r*1.2,y-r*1.1,r*2.4,r*.90);c.clip();
  disk(c,x,y-r*.06,r*1.04,r*.98,hair);c.restore();
  if(mio) stroke(c,x-r*.70,y-r*.36,x-r*.41,y-r*.38,'#e8d6b0',r*.11);
  for(const dx of [-.30,.30]) {
    if(eyes) stroke(c,x+dx*r-r*.12,y+r*.15,x+dx*r+r*.12,y+r*.15,'#362c33',r*.052);
    else disk(c,x+dx*r,y+r*.13,r*.080,r*.092,'#362c33');
  }
  c.beginPath();c.arc(x,y+r*.41,r*.18,.16,Math.PI-.16);c.strokeStyle='#684751';c.lineWidth=r*.055;c.stroke();
}
function tile(c,x,y,w,h,type,version=0) {
  c.save();c.beginPath();c.roundRect(x,y,w,h,5);c.clip();
  c.translate(x,y);c.scale(w/840,h/440);
  const bg=c.createLinearGradient(0,0,0,440);
  const tones=type==='bridge'?['#4d5e7a','#536879']:type==='cafe'?['#74675e','#82796d']:['#806b87','#b58fa5'];
  bg.addColorStop(0,tones[0]);bg.addColorStop(1,tones[1]);c.fillStyle=bg;c.fillRect(0,0,840,440);
  if(type==='bridge') {
    for(let i=0;i<20;i++) {
      const height=60+noise(i)*130;
      panel(c,i*43,202-height,32,height,1,'#354358');
      for(let j=0;j<6;j++) panel(c,i*43+5+(j%2)*13,188-j*12,9,3,1,j%4?'#9c918e':'#d8ae82');
    }
    for(const y of [204,255,326]) stroke(c,-5,y,850,y+9,'#a6b0ad',7);
    for(let i=0;i<7;i++) stroke(c,i*145,205,i*145,420,'#354a62',6);
    for(let i=0;i<45;i++) stroke(c,noise(i)*840,noise(i+15)*440,noise(i)*840-4,noise(i+15)*440+15,'#acc1cf77',2);
  } else if(type==='cafe') {
    for(let i=0;i<5;i++) {
      panel(c,45+i*170,-12,122,246,7,'#415e66');
      stroke(c,39+i*170,135,166+i*170,135,'#aa927d',6);
    }
    panel(c,140,294,560,30,12,'#684c43');
  } else {
    for(let i=0;i<15;i++) panel(c,i*60,0,20,440,2,'#ead0df22');
  }
  const radius=type==='booth'?72:47, base=type==='booth'?168:227;
  const middle=type==='booth'?426:404+(version-1)*36;
  const space=type==='booth'?103:68;
  for(const [index,dx] of [-space,space].entries()) {
    const px=middle+dx, mio=index===1;
    panel(c,px-radius*.60,base+radius*.67,radius*1.24,radius*1.63,radius*.24,mio?'#60715b':'#334861');
    if(type==='bridge') stroke(c,px,base+radius*1.14,middle,base+radius*1.73,mio?'#60715b':'#334861',radius*.39);
    face(c,px,base+(mio?9:0),radius,mio,version===2&&!mio);
  }
  if (type!=='booth') {
    for (const dx of [18,797]) for (const dy of [22,397]) {
      stroke(c,dx,dy,dx+25,dy,'#dfdfd288',2);stroke(c,dx,dy,dx,dy+18,'#dfdfd288',2);
    }
  } else {
    for(const [dx,dy] of [[156,75],[680,115],[195,330],[655,356]]) {
      stroke(c,dx-13,dy,dx+13,dy,'#ebd1a6',3);stroke(c,dx,dy-11,dx,dy+11,'#ebd1a6',3);
    }
  }
  c.restore();
}
const projectionTexture = new OffscreenCanvas(900,430);
const projector = projectionTexture.getContext('2d');
panel(projector,0,0,900,430,1,'#ddd8d1');
tile(projector,44,17,812,344,'bridge',2);
text(projector,'秋山家の新しい顔',450,392,41,'#433a4b');
const hallShell = SETS.jaHall.shell;
SETS.jaHall.shell = (layer, scene) => {
  hallShell(layer,scene);
  const map = (u,y) => layer.camera.point([-2.24+u*4.48,y,7.438]);
  layer.drawAt([0,2.4,7.438],()=>{
    const c=layer.context;
    const a=map(0,3.47), b=map(1,3.47), e=map(1,1.34), d=map(0,1.34);
    if(!a||!b||!e||!d) return;
    c.save();c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(e.x,e.y);c.lineTo(d.x,d.y);c.closePath();c.clip();
    c.fillStyle=scene.screen?'#ddd8d1':'#79737b';c.fill();
    if(scene.screen) {
      for(let strip=0;strip<20;strip++) {
        const u=strip/20, v=(strip+1)/20;
        const from=map(u,3.47), next=map(v,3.47), base=map(u,1.34);
        c.save();
        c.transform((next.x-from.x)/45,(next.y-from.y)/45,
          (base.x-from.x)/430,(base.y-from.y)/430,from.x,from.y);
        c.drawImage(projectionTexture,strip*45,0,45,430,-1,0,48,430);
        c.restore();
      }
    }
    c.restore();
  },-.55);
};

const doc = (c, heading, body, footer, {stamp=true}={}) => {
  paper(c,446,128,1028,660);
  text(c,heading,960,240,56,'#514145');
  stroke(c,557,305,1363,305,'#b9a080',2);
  body.forEach((line,i)=>text(c,line,577,376+i*73,37,'#584e4d','left',600));
  if(footer) {
    text(c,footer,579,643,29,'#766363','left');
    panel(c,801,614,444,73,4,'#d6c9b8');
    panel(c,804,617,438,67,3,'#eee4d3');
  }
  if(stamp) waves(c,1334,672,1.0);
};
function inserts(c,name,t) {
  c.fillStyle='#11192588';c.fillRect(0,0,W,H);
  if(name==='projection') {
    paper(c,446,99,1028,663,'#d9d8d4');
    tile(c,486,128,948,498,'bridge',2);
    text(c,'秋山家の新しい顔',960,687,53,'#2d3547');
  } else if(name==='screenOff') {
    paper(c,485,135,950,614,'#77727a');
    panel(c,493,143,934,590,2,'#373442');
  } else if(name==='permission') {
    doc(c,'店の引き継ぎについて',['名前・写真の使用は','本人の承諾が必要です。'],'署名欄',{stamp:false});
  } else if(name==='notice') {
    doc(c,'継承発表',['本日　21:00','秋山家よりお知らせ'],'');
  } else if(name==='receipt') {
    doc(c,'喫茶こもれび',['秋山 様','お支払い済み'],'');
  } else if(name==='ticket') {
    doc(c,'予約票',['21:00　町内会館','店の引き継ぎについて'],'署名欄',{stamp:false});
  } else if(name==='report') {
    doc(c,'行動記録',['店に来た日　・　大学へ行った日','よく会う人　・　鍵を受け取った日'],'');
    text(c,'秋山 誠司',1107,646,35,'#665951');
    c.strokeStyle='#995457';c.lineWidth=4;c.beginPath();c.ellipse(1107,646,153,47,-.06,0,Math.PI*2);c.stroke();
  } else if(name==='photos'||name==='dateProof') {
    if(name==='dateProof') {
      const types=['cafe','booth','bridge'];
      types.forEach((type,i)=>{
        c.save();c.translate(566+i*394,433);c.rotate((i-1)*.11);
        paper(c,-235,-154,470,326);tile(c,-220,-140,440,242,type==='booth'?'cafe':type,i);
        text(c,['16:43','17:21','18:02'][i],169,136,22,'#544e58');c.restore();
      });
    } else {
      for(let j=0;j<2;j++) {
        c.save();c.translate(778+j*364,431);c.rotate((j?1:-1)*.14);
        paper(c,-158,-315,316,630,'#e9dce3');
        for(let i=0;i<3;i++) tile(c,-140,-298+i*199,280,175,'booth',(i+j)%3);
        c.restore();
      }
    }
  } else if(name==='message') {
    paper(c,584,58,752,770,'#161d2a');
    panel(c,604,79,712,724,25,'#e6e3e4');
    panel(c,605,80,710,96,24,'#43586a');
    text(c,'お父さん',960,132,35);
    panel(c,644,255,594,165,27,'#f9f5ed');
    text(c,'明日、お客として',672,305,40,'#333642','left');
    text(c,'行ってもいいか？',672,367,40,'#333642','left');
    if(t>546) {
      const draft = '店に来るなら、一人で。';
      const shown = draft.slice(0,Math.ceil(draft.length*ramp(t,546,551)));
      panel(c,642,639,630,96,31,'#f7f2e9');
      text(c,shown,676,688,38,'#333642','left',600);
      disk(c,1223,687,29,29,'#678686');
      text(c,'↑',1223,686,32);
    }
  } else {
    c.save();c.translate(960,440);
    if(name==='umbrella'||name==='reflection') {
      const reflection = name==='reflection';
      if(reflection) c.scale(1,-1);
      c.beginPath();c.moveTo(-300,48);c.bezierCurveTo(-270,-174,270,-174,300,48);
      c.bezierCurveTo(170,0,113,20,94,48);c.bezierCurveTo(45,3,-50,4,-93,48);
      c.bezierCurveTo(-175,6,-238,10,-300,48);
      c.fillStyle='#365978';c.fill();
      stroke(c,0,9,0,224,'#b6bdc1',9);
      c.beginPath();c.arc(-28,224,28,0,Math.PI);c.strokeStyle='#b8b0a5';c.lineWidth=9;c.stroke();
      if(reflection) for(let k=0;k<20;k++){
        const y=-235+k*17;stroke(c,-430,y,430,y+6,'#9eabb26a',1+noise(k)*5);
      }
    } else if(name==='paperBird') {
      const parts=[[[0,20],[-244,-54],[-114,68]],[[0,20],[-114,68],[-31,164]],[[0,20],[181,-90],[103,79]],[[103,79],[220,18],[183,-61]],[[0,20],[103,79],[-31,164]]];
      parts.forEach((part,i)=>{
        c.beginPath();part.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
        c.fillStyle=['#eee4d0','#cfbda9','#e9dcc9','#ded1c0','#bca78f'][i];c.fill();
      });
    } else if(name==='ring'||name==='key') {
      c.strokeStyle='#dcb879';c.lineWidth=24;
      c.beginPath();c.ellipse(name==='key'?-86:0,-36,84,42,-.22,0,Math.PI*2);c.stroke();
      c.strokeStyle='#987953';c.lineWidth=4;c.stroke();
      if(name==='key') {
        stroke(c,-15,1,141,121,'#c8af7b',23);stroke(c,102,92,121,65,'#d0b888',16);
        disk(c,-123,132,70,33,'#b86856');
        disk(c,-166,123,8,8,'#392e39');
        c.beginPath();c.moveTo(-75,132);c.lineTo(-20,94);c.lineTo(-23,158);c.fillStyle='#b86856';c.fill();
      }
    } else if(name==='cake') {
      disk(c,0,88,319,145,'#dde1de');
      disk(c,0,88,265,108,'#bacac8');
      for(const x of [-144,35]) for(let i=0;i<3;i++){
        panel(c,x,-26+i*34,154,42,9,i%2?'#d29868':'#f2ce90');
      }
      disk(c,-54,-48,26,35,'#c65c5c');
      disk(c,-53,-74,23,9,'#64836c');
    } else if(name==='hands') {
      stroke(c,-360,6,-60,62,'#334861',92);stroke(c,365,-17,44,59,'#60715b',84);
      disk(c,-34,62,65,35,'#dbc2ad');disk(c,25,59,65,35,'#f2d6bf');
      stroke(c,-21,43,39,69,'#ceac9c',8);
    } else if(name==='claw') {
      panel(c,-355,-236,710,452,25,'#4b697b');
      for(let i=0;i<11;i++) {
        const x=-293+i*56,y=93+noise(i+8)*61;
        disk(c,x,y,49,26,i%3?'#dc917c':'#edc77f');disk(c,x-23,y-7,4,4,'#51414a');
      }
      const drop=30*Math.sin(t*4);
      stroke(c,0,-236,0,-56+drop,'#b8c8d0',12);
      stroke(c,0,-56+drop,-60,14+drop,'#c2cdd1',11);
      stroke(c,0,-56+drop,60,14+drop,'#c2cdd1',11);
    }
    c.restore();
  }
}
function subtitle(c,t) {
  const cue=lines.find(({at,end})=>at<=t&&t<end);
  if(!cue) return;
  const letters=[...cue.text];
  const linesOut = [];
  while(letters.length>34) {
    const early=letters.slice(22,34).findLastIndex(letter=>'、。！？」'.includes(letter));
    linesOut.push(letters.splice(0,early<0?34:23+early).join(''));
  }
  if(letters.length) linesOut.push(letters.join(''));
  const top=H-54-linesOut.length*53;
  c.font='700 39px "Hiragino Sans", sans-serif';
  const width=Math.max(...linesOut.map(line=>c.measureText(line).width))+76;
  panel(c,(W-width)/2,top,width,linesOut.length*53+21,17,'#141824e9');
  for(let i=0;i<linesOut.length;i++) text(c,linesOut[i],W/2,top+36+i*53,39);
}
function extraOverlay(c,t,s) {
  if(s.slug) {
    panel(c,76,77,420,70,12,'#151d2ee8');
    text(c,s.slug,100,113,31,'#f6ebda','left');
  }
  if(s.insert) inserts(c,s.insert,t);
  if(s.titleJa) {
    c.fillStyle='#1418239b';c.fillRect(0,0,W,offset);
    text(c,'好きな人の父親が',960,407,65,'#fcf4eb');
    text(c,'ヤクザだったら？',960,503,71,'#fcf4eb');
  }
  subtitle(c,t);
}
// Disable the shared English-oriented subtitle layout while retaining cue-driven lips.
const base = makeFilm({shots,cameras,dialogue,duration,extraOverlay,showSubtitles:false});
export const { draw, audit } = base;
