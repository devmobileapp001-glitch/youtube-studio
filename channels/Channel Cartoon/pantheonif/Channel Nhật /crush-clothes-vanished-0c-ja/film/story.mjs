import { actor, guests, move, wardrobe } from './actors.mjs';
import { ease, ramp, lerp, clamp } from './visual.mjs';
import { pilotCuts as oldPilots } from './pilots.mjs';

export const DURATION = 718;
const bo = (x,z,options={}) => actor('bo',x,z,[.65,-.71],options);
const cleo = (x,z,options={}) => actor('cleo',x,z,[-.68,-.72],options);
const max = (x,z,options={}) => actor('max',x,z,[-.60,-.74],options);
const tanner = (x,z,options={}) => actor('tanner',x,z,[-.58,-.76],options);
const bWrap = { outfit:'curtain' };
const cWrap = { outfit:'curtainRose' };
const cloak = { outfit:'quiltOuter' };
const clue = (header,body,sub) => ({header,body,sub});
const fireplace = (cast,opts={}) => ({
  set:'hearth',light:'night',temp:'0°C',fire:.80,clock:'24:00:00',clockVisible:true,curtains:'gone',cast,...opts,
});
const outdoors = (set,cast,opts={}) => ({ set,light:'whiteout',temp:'0°C',snow:.93,cast,...opts });
const attic = (cast,opts={}) => ({
  set:'attic',light:'night',clockVisible:true,temp:'0°C',clock:'21:40:00',cast,...opts,
});
const kitchen = (cast,opts={}) => ({
  set:'kitchen',light:'night',clockVisible:true,temp:'−1°C',clock:'15:10:00',cast,...opts,
});
const frontyard = (cast,opts={}) => outdoors('frontyard',cast,{
  light:'dawn',snow:.24,temp:'0°C',clockVisible:true,clock:'00:00:00',...opts,
});

function coverage(from,to,cameras,scene){
  const length=to-from;
  const startTimes=cameras.map((name,i)=>[from+Math.round(i*length/cameras.length*30)/30,name]);
  return {from,to,cuts:startTimes,scene};
}
const cut=(from,to,cuts,scene)=>({from,to,cuts:cuts.map(([a,n])=>[a,n]),scene});
const shift=(sec,dt)=>({from:sec.from+dt,to:sec.to+dt,cuts:sec.cuts.map(([a,n])=>[a+dt,n]),scene:t=>sec.scene(t-dt)});
const toward=(from,to)=>{const dx=to[0]-from[0],dz=to[1]-from[1],l=Math.hypot(dx,dz)||1;return [dx/l,dz/l];};

/* ───────── HOOK: sofa, table, fire, ring, clothes vanish ───────── */
const SEAT_B=[-.48,4.66], SEAT_C=[.48,4.66];
const seatOpt={action:'sit',seat:.40};
export function hookScene(L,{replay=false}={}){
  const ring=L>=5.3&&L<8.8?L-5.3:undefined;
  const vanished=L>=7.70;
  const look=L>=6.0;
  const B={...seatOpt,outfit:vanished?'bare':'winter',seatDir:[-.18,.98]};
  const C={...seatOpt,outfit:vanished?'bare':'winter',seatDir:[-.28,.96]};
  const cast=[];
  // Bo
  if(L<13.4){
    const dirB=L<6?[-.18,.98]:L<9.3?[-.3,.95]:[1,.12];
    cast.push(actor('bo',...SEAT_B,dirB,{...B,armLock:true,seatDir:[-.18,.98],
      arm:L<5.3?'rub':L<7.7?'brace':L<9.3?'clutch':'clutch',
      expr:L<5.8?'smile':L<9.3?'shock':L<11?'worried':'shock',
      emote:L>=6&&L<7.6?'!':L>=9.4&&L<11?'sweat':undefined,
      flush:L>=9.6?2.0:undefined, nosebleed:L>=9.7?ramp(L,9.7,10.4):undefined}));
  } else {
    const keys=[[13.4,-.75,5.08],[14.2,-1.45,5.12]];
    const lookPack=L>=17.9&&L<23.4;
    const a=move('bo',L,keys,{outfit:'bare',pace:false,dir:lookPack?toward([-1.45,5.12],[-1.64,4.44]):[-1,-.12],
      arm:L<17.6?'cover':lookPack?'point':'clutch',expr:L<17.6?'grit':L<23.4?'worried':'shock',
      eyesClosed:L<17.4,emote:L<17.6?'sweat':L>=22.6&&L<23.6?'!':undefined,flush:1.6,nosebleed:L<17.4?.6:undefined});
    cast.push(a);
  }
  // Cleo
  const dirC=L<6?[-.25,.97]:L<9.3?[.3,.95]:L<17.9?[-1,.1]:L<23.4?[1,-.2]:[-1,.1];
  cast.push(actor('cleo',...SEAT_C,dirC,{...C,armLock:true,seatDir:[-.25,.97],
    arm:L<5.3?'rub':L<7.7?'brace':L<10.6?'clutch':L<17.9?'cover':L<23.4?'point':'hug',
    expr:L<5.8?'smile':L<10.6?'shock':L<13.4?'angry':L<17.9?'worried':L<23.4?'worried':'shock',
    emote:L>=6&&L<7.6?'!':L>=10.6&&L<13.6?'!!':L>=13.6&&L<17.9?'steam':undefined,
    flush:L>=8.6?(L<17.9?2.3:1.5):undefined}));
  const packAlpha=L<20.4?1:L<22.4?(Math.floor((L-20.4)*7)%2?.25:1):L<22.7?1-ramp(L,22.4,22.7):0;
  return fireplace(cast,{fire:.9,clock:L<7.7?'··:··:··':'24:00:00',clockVisible:L>=7.7&&!replay,
    curtains:'up',packs:packAlpha>0?{alpha:packAlpha,dots:L>=20.4&&L<22.4,burst:L>=22.3&&L<23.4?L-22.3:undefined}:undefined,
    packsPresent:packAlpha>0,ring,ringCenter:[0,4.62],frostClock:L>=6.5&&L<8.8?L-7.7:undefined,
    burst:L>=7.65&&L<8.6?{age:L-7.65,actors:cast}:undefined});
}
const hookCuts=[[0,'hookReverse'],[3.2,'fireClose'],[5.0,'duoReverse'],[7.4,'hookReverse'],[8.4,'boFace'],[10.6,'cleoFace'],
  [13.4,'hookReverse'],[15.6,'bo'],[17.6,'packsView'],[20.4,'packClose'],[23.4,'duoReverse'],[26.2,'clock']];
const hook=cut(0,28,hookCuts,t=>({...hookScene(t),clockVisible:t>=7.7}));

/* ───────── BASECAMP (3 hours earlier) ───────── */
// Crowd positioned strictly inside the basecamp staging yard (clear of lodge, table, check-in tent, lamps, snowmobiles, and fence)
const crowdSpots=[
  [-4.6,5.3],[-3.6,6.5],[-4.4,7.3],
  [-2.0,4.6],[.55,4.4],[2.25,4.9],
  [3.6,4.7],[4.8,5.1],[-2.5,7.6],[.25,7.8],
];
const crowdFaces=[[.7,.7],[.8,-.5],[.9,.3],[.6,.8],[-.5,.85],[-.7,.7],[-.3,.95],[-.8,.6],[.5,.85],[-.4,.9]];
function crowd(t,focus,n=10){
  return crowdSpots.slice(0,n).map(([x,z],i)=>{
    const d=focus&&i%3===0?toward([x,z],focus):crowdFaces[i];
    return actor(`guest${i}`,x,z,d,{seed:i+20,design:undefined,
      arm:['phone',undefined,'cup','point',undefined,'rub','phone',undefined,'grab','clutch'][i],
      prop:i%4===0?'phone':i%4===2?'mug':undefined,expr:['smile','talk','calm','laugh','smile','worried','calm','smile','talk','calm'][i],
      size:.88+.14*((i*37)%10)/10,backpack:i%2===0});
  });
}
// Background hikers walk straight through the center of the North Ridge gate early
const hikers=t=>[0,1].map(i=>move(`guest${20+i}`,t,[[28+i*4,1.55+i*.95,6.2],[34+i*4,1.65+i*.85,10.5],[45+i*4,1.85+i*.75,21.0]],{seed:40+i,backpack:true,dir:[0,1]}));
function basecamp(t){
  const pack=t<46;
  // Bo & Cleo walk cleanly around packTable and straight through the trail gate without turning back
  const boKeys=[[46.8,-1.2,5.68],[48.4,.65,5.68],[50.8,1.60,8.6],[54.5,1.65,11.6],[60,1.70,15.2]];
  const clKeys=[[46.4,-.3,5.65],[48.0,1.35,5.65],[50.6,2.45,8.6],[54.5,2.50,11.6],[60,2.50,15.2]];
  const b=pack?bo(-1.2,5.72,{dir:[0,1],arm:t<37?'reachLow':t<41?'cup':'clutch',prop:t<37?'cloth':undefined,expr:t<40?'smile':t<45?'worried':'calm'})
    :move('bo',t,boKeys,{backpack:true,arm:'clutch',expr:'smile',dir:[0,1]});
  const c=pack?cleo(-.3,5.70,{dir:t<35?[0,1]:[-1,.1],arm:t<35?'grab':t<41?'point':'clutch',expr:t<40?'laugh':'worried'})
    :move('cleo',t,clKeys,{backpack:true,arm:'rub',expr:'smile',dir:[0,1]});
  return outdoors('basecamp',[...crowd(t,t>=40&&t<46?[3.3,5.1]:null),...hikers(t),b,c,
    tanner(3.1,5.3,{dir:t<44?toward([3.1,5.3],[-.8,5.7]):toward([3.1,5.3],[1.8,9.5]),arm:t<44?'point':'rub',expr:'smirk',backpack:true}),
    max(-2.6,5.7,{dir:toward([-2.6,5.7],[3.1,5.3]),arm:t<43?'phone':'grab',prop:t<43?'phone':undefined,expr:'worried',backpack:true})],
    {light:'day',snow:.22,temp:'−4°C',caption:t<31.6?'３時間前':null,tablePacks:t<46,
     card:t>=49.4&&t<54.2?clue('雪見岳の山小屋','２４時間。服なし。気温０℃。','終わりを告げるのは、時計だけ。'):null});
}
const basecampSec=cut(28,64,[[28,'baseVista'],[31.6,'baseMid'],[33.8,'bo'],[36.0,'cleo'],[38.2,'duoRight'],[40.4,'tanner'],[43.0,'max'],
  [45.4,'duoLeft'],[48.0,'overRight'],[50.6,'gate'],[54.4,'wide'],[58.4,'baseVista']],basecamp);

/* ───────── SLOPE (64–90s): continuous uphill hike, natural hand assist, seamless 180° cuts ───────── */
function slope(t){
  const bKeys=[[64,-.42,2.0],[73.5,-.32,5.4],[76.8,-.24,6.05],[84.0,-.28,7.45],[90.0,-.36,9.4]];
  const cKeys=[[64,.46,1.8],[73.5,.52,5.15],[76.8,.48,5.85],[84.0,.38,7.35],[90.0,.42,9.3]];
  const steady=t>=75.0&&t<84.2;
  const slip=t>=73.5&&t<76.8;
  const b=move('bo',t,bKeys,{pace:false,backpack:true,
    arm:steady?'hand':t<73.5?'clutch':'rub',armLock:steady,
    expr:t<73.5?'smile':t<80.5?'smile':'laugh',
    flush:t>=83.0?1.2:undefined,touch:steady?'cleo':undefined});
  const c=move('cleo',t,cKeys,{pace:false,backpack:true,
    arm:slip?'brace':steady?'hand':'rub',armLock:steady||slip,
    lean:slip?-.10:0,
    expr:t<71.5?'smile':t<81.5?'worried':'smile',
    flush:t>=82.5?1.5:undefined,touch:steady?'bo':undefined});
  return outdoors('slope',[b,c],{light:'day',snow:.35+.25*ramp(t,64,100),temp:'−3°C'});
}
// Front-facing reverse cameras during hand-assist so expressions read clearly without breaking continuity
const slopeSec=cut(64,90,[[64,'slopeVista'],[68.0,'duoLeft'],[72.5,'duoRight'],[75.5,'duoReverse'],[80.8,'boFace'],[83.8,'duoReverse'],[86.6,'slopeVista']],slope);

/* ───────── BRIDGE (90–100s) -> STORM (100–122s): single continuous forward path, no jump back ───────── */
const bridgeFloor=z=>.126*ramp(z,4.63,4.78)*(1-ramp(z,7.92,8.07));
function bridge(t){
  return outdoors('trail',[
    move('bo',t,[[90,-.42,2.2],[95,-.42,5.0],[100,-.55,7.2]],{pace:false,backpack:true,expr:'smile',floor:bridgeFloor,arm:'clutch'}),
    move('cleo',t,[[90,.42,2.0],[95,.42,4.8],[100,.45,7.0]],{pace:false,backpack:true,expr:t<95?'smile':'worried',floor:bridgeFloor,arm:'rub'}),
  ],{light:'day',snow:.45+.55*ramp(t,93,100),temp:'−3°C'});
}
const bridgeSec=cut(90,100,[[90,'bridgeWide'],[93.4,'duoLeft'],[96.8,'duoRight']],bridge);
function storm1(t){
  // Continues seamlessly from (bo: -0.55, 7.2 / cleo: 0.45, 7.0) off the far end of the bridge into the whiteout trail
  return outdoors('trail',[
    move('bo',t,[[100,-.55,7.2],[104,-.62,8.5],[111,-.68,10.2],[117,-.60,11.6],[122,-.52,12.8]],{pace:false,floor:bridgeFloor,backpack:true,prop:t>=104?'phone':undefined,arm:t>=104?'phone':'brace',armLock:t>=104,expr:'worried'}),
    move('cleo',t,[[100,.45,7.0],[104,.42,8.3],[111,.38,10.0],[117,.42,11.4],[122,.44,12.6]],{pace:false,floor:bridgeFloor,backpack:true,arm:t>=107&&t<114?'point':'rub',armLock:t>=107&&t<114,expr:'worried',shiver:.8}),
  ],{snow:1.33,buriedSign:true,card:t>=110.6&&t<114.6?clue('圏外','北尾根','来た道が雪に埋もれていく。'):null});
}
const stormSec=cut(100,122,[[100,'duoRight'],[103.6,'phone'],[107.2,'duoReverse'],[110.8,'boFace'],[114.4,'wide'],[118.2,'duoLeft']],storm1);

/* ───────── PORCH (old 105–136 shifted) ───────── */
const arrivalBo=[[113,-.43,3.53],[116.5,-.43,5.11],[119,-.43,5.93]];
const arrivalCleo=[[113,1.07,3.30],[117.8,.60,5.10],[119,.38,5.78]];
const enterBo=[[130,-.43,5.93],[132,-.43,6.85],[134,-.43,7.78]];
const enterCleo=[[130.3,.38,5.76],[133.0,.38,6.83],[135.1,.38,7.70]];
const porchOld=[
  coverage(105,121,['cabinVista','rearRight','doorWide','duoLeft','ground','faces'],t=>outdoors('porch',[
    move('bo',t,arrivalBo,{backpack:true,expr:'worried',dir:[.58,.72],arm:'brace'}),
    move('cleo',t,arrivalCleo,{backpack:true,expr:'worried',dir:[-.44,.72],arm:'rub',shiver:.6}),
  ],{snow:1.04,door:0})),
  coverage(121,136,['bo','doorHandle','cleo','contact','overRight','rearLeft'],t=>outdoors('porch',[
    move('bo',t,enterBo,{backpack:true,expr:'worried',dir:[.30,.93],arm:t<129?'grab':'brace'}),
    move('cleo',t,enterCleo,{backpack:true,expr:'worried',dir:[-.30,.93],arm:'clutch'}),
  ],{snow:1.02,door:ease(ramp(t,128.4,131.0))})),
].map(s=>shift(s,17)).map(s=>s.to>150.5?{...s,to:150.5,cuts:s.cuts.filter(([a])=>a<150.5)}:s);

/* ───────── INSIDE: logs, fire, sofa (153–174) ───────── */
function inside(t){
  let b,c;
  if(t<170){
    b=move('bo',t,[[153,-5.3,7.55],[155,-3.0,7.25],[156.5,-1.95,6.95],[157.0,-1.95,6.15],[157.8,-1.0,6.2],[162.4,-1.0,6.2],[163.4,-.98,5.2],[164.2,-.75,5.07]],
      {backpack:t<164.6,dir:t<162.4?[.55,.83]:[.6,-.6],arm:t<157.6?'clutch':t<161?'reachLow':'clutch',prop:t<160.6?'logs':undefined,expr:t<161?'worried':'smile'});
    c=move('cleo',t,[[154.4,-6.1,7.25],[155.8,-4.1,5.75],[157.8,-2.45,5.75],[158.8,-2.3,5.6],[166.0,-2.3,5.6],[167.2,-1.0,6.1],[168.6,.9,6.1],[169.6,.95,5.1]],
      {backpack:t<168.8,dir:t<166?[.7,.7]:[1,0],arm:t<163?'rub':'clutch',expr:t<163?'worried':'smile',shiver:t<163?.7:0});
  } else {
    b=actor('bo',...SEAT_B,[-.18,.98],{...seatOpt,backpack:false,arm:'rub',expr:'smile',seatDir:[-.18,.98]});
    c=actor('cleo',...SEAT_C,[-.28,.96],{...seatOpt,arm:'rub',expr:t<172?'smile':'laugh',seatDir:[-.28,.96]});
  }
  return fireplace([b,c],{fire:t<160.8?.0:.08+.82*ease(ramp(t,160.8,164.5)),clockVisible:false,clock:'··:··:··',
    curtains:'up',packs:t>=168.8?{alpha:1}:undefined,packsPresent:t>=168.8,latched:t>154});
}
// starts as they cross the threshold (the porch set has no interior to look into)
const insideSec=cut(150.5,174,[[150.5,'roomScan'],[153.4,'duoLeft'],[155.4,'bo'],[157.4,'fire'],[159.0,'fireClose'],[161.6,'cleo'],
  [163.6,'roomScan'],[166.4,'wide'],[168,'sofaBack'],[170,'hookReverse'],[172,'duoReverse']],t=>inside(Math.min(t+2,176)));

/* ───────── replay of the hook (174–200.2) ───────── */
const replay=cut(174,200.2,hookCuts.filter(([a])=>a<26.2).map(([a,n])=>[a+174,n]),t=>hookScene(t-174,{replay:true}));

/* ───────── curtains (200.2–228) ───────── */
function curtainsScene(t){
  let b;
  const C_SIT=[.48,4.66];
  if(t<208.6) b=bo(-1.45,5.12,{outfit:'bare',dir:t<203?[-1,-.12]:Math.sin(t*2.4)>0?[-.6,.8]:[-.9,-.4],arm:t<207?'clutch':'point',
    expr:t<207?'worried':'smile',emote:t<207?'sweat':'!',flush:1.4});
  else if(t<214.6) b=move('bo',t,[[208.6,-1.45,5.12],[209.2,-2.40,5.85],[209.8,-2.45,7.05],[210.3,-3.15,7.60]],
    {outfit:'bare',run:true,arm:t<212.3?(t<210.6?'clutch':'climb'):'clutch',prop:t>=213.3?'curtains':undefined,expr:'grit',dir:[-.1,1]});
  else if(t<217.6) b=move('bo',t,[[214.6,-3.15,7.60],[215.3,-2.45,7.0],[216.3,-2.35,5.6],[217.2,-.98,5.12]],
    {outfit:'bare',arm:t<216.8?'clutch':'hand',prop:t<216.8?'curtains':'curtainOne',expr:'grit',eyesClosed:t>=216.4,dir:[1,.1]});
  else if(t<225) b=bo(-.98,5.12,{outfit:t<223.0?'bare':'curtain',dir:t<222.4?[1,.1]:[-1,-.1],arm:t<219.6?'hand':'clutch',
    prop:t<219.6?'curtainOne':undefined,expr:t<222.4?'grit':'smile',eyesClosed:t<222.4,flush:1.5,
    frost:t>=222.6&&t<223.6?{age:t-223.0,veil:1,settle:ramp(t,223,223.6)}:undefined});
  else b=actor('bo',-.62,4.66,[.22,.97],{...seatOpt,...bWrap,seatDir:[.22,.97],arm:'clutch',expr:'smile',flush:1.3});
  const c=actor('cleo',...(t<225?C_SIT:[.62,4.66]),t<217.6?[-.6,.8]:[-.5,.85],{...seatOpt,seatDir:t<225?[-.25,.97]:[-.22,.97],
    outfit:t<219.4?'bare':'curtainRose',arm:t<217.6?'hug':t<219.4?'grab':'clutch',expr:t<219.6?'worried':'smile',flush:t<219.6?2.0:1.6,
    frost:t>=219.0&&t<220.0?{age:t-219.4,veil:1,settle:ramp(t,219.4,220)}:undefined});
  const pull=t<212.3?0:t<213.4?ease(ramp(t,212.3,213.4)):1;
  return fireplace([b,c],{fire:.88,clock:'24:00:00',curtains:pull===0?'up':pull<1?{pull}:'gone'});
}
const curtainSec=cut(200.2,228,[[200.2,'bo'],[203.0,'roomScan'],[205.4,'window'],[207.0,'bo'],[208.6,'wide'],[211.8,'window'],
  [214.4,'duoLeft'],[217.6,'contact'],[219.6,'cleoFace2'],[222.4,'bo'],[225,'hookReverse']],curtainsScene);

const act1=[hook,basecampSec,slopeSec,bridgeSec,stormSec,...porchOld,insideSec,replay,curtainSec];
const kitchenEntryBo=[[281,-2.8,3.67],[283,-1.92,4.74],[286,-1.30,5.17]];
const kitchenEntryCleo=[[281,2.06,3.58],[283,.33,3.91],[286,.28,4.79]];
const climbBo=[[215,-2.95,4.40],[219,-2.50,5.0],[222,-1.38,5.39]];
const climbCleo=[[216.4,-1.30,3.55],[220,-.60,4.27],[223,.52,5.32]];
const act2=[
  coverage(215,229,['wide','rearLeft','duoLeft','ground','contact','cleo'],t=>attic([
    move('bo',t,climbBo,{...bWrap,arm:'clutch',expr:'worried',dir:[.61,.74]}),
    move('cleo',t,climbCleo,{...cWrap,arm:'clutch',expr:'worried',dir:[-.61,.74]}),
  ])),
  cut(229,246,[[229,'wide'],[230.2,'trunkFront'],[232.0,'boRev'],[233.4,'trunkFront'],[234.5,'boRev'],[236.0,'cleoRev'],[238.2,'trunkFront'],
      [239.6,'cleoRev'],[241.9,'cleoRev'],[243.3,'trunkFront'],[244.6,'boRev']],t=>{
    // Bo opens the lid, digs, lifts a sweater (it freezes away in his hands);
    // Cleo digs, lifts a coat (same); then Bo finds the journal at the bottom.
    const dig=(t0,t1)=>t>=t0&&t<t1?(Math.floor((t-t0)/.55)%2?'grab':'reachLow'):null;
    const boArm=t<230.2?undefined:t<231.2?'support':dig(231.2,233.4)??(t<235.9?'holdUp':t<238.2?'rub':t<243.6?'point':dig(243.6,245.2)??'phone');
    const boProp=t>=233.4&&t<235.9?'sweater':t>=245.2?'journal':undefined;
    const clArm=t<231.2?undefined:t<233.4?'point':t<236?'rub':dig(236,238.6)??(t<243.3?'holdUp':t<245?'rub':undefined);
    const clProp=t>=238.6&&t<243.3?'coat':undefined;
    const cast=[
      move('bo',t,[[229,-1.38,5.39],[230.4,-1.08,6.25]],{...bWrap,dir:t<230.4?[.3,.95]:t<236?[.88,-.45]:t<243.6?[.95,-.3]:[.88,-.45],
        arm:boArm,prop:boProp,propFade:boProp==='sweater'?ramp(t,234.7,235.8):0,
        expr:t<233.4?'worried':t<234.6?'smile':t<236.4?'shock':t<243.6?'worried':t<245.2?'calm':'shock',
        emote:t>=234.6&&t<235.8?'!':undefined}),
      move('cleo',t,[[229,.52,5.32],[229.6,1.15,5.55],[231.0,1.10,6.25]],{...cWrap,dir:t<231?[.3,.95]:[-.88,-.45],
        arm:clArm,prop:clProp,propFade:clProp==='coat'?ramp(t,242.1,243.2):0,
        expr:t<234.6?'smile':t<236?'shock':t<238.6?'worried':t<242?'smile':t<243.6?'shock':'worried',
        emote:t>=242&&t<243.2?'!':undefined}),
    ];
    const first=t>=234.6&&t<235.8, second=t>=242&&t<243.2;
    return attic(cast,{openChest:t>230.4,lidOpen:ease(ramp(t,230.4,231.3)),dust:t-230.4,
      trunkTaken:[...(t>=233.4?['#8a6c52']:[]),...(t>=238.6?['#7a4a5c']:[])],
      atChestBurst:first?t-234.6:second?t-242:null,burstAt:first?[-.75,1.40,6.1]:[.78,1.35,6.1]});
  }),
  coverage(246,266,['trunkFront','boRev','journal','cleoRev','trunkFront','journal','boRev','cleoRev'],t=>attic([
    bo(-1.08,6.25,{...bWrap,dir:[.9,-.4],arm:Math.floor(t/3.1)%2?'holdUp':'cup',prop:'journal',expr:t<258.5?'worried':'shock'}),
    cleo(1.10,6.25,{...cWrap,dir:[-.9,-.4],arm:t<252?undefined:t<258?'point':'rub',expr:'worried',lean:-.08}),
  ],{openChest:true,card:t>=258.5&&t<261.0?clue('氷の時計のルール','幕、毛布、帆布は消えない。','火を絶やすと、時計も凍る。'):null})),
  coverage(266,280,['wide','cleo','bo','rearLeft','duoRight'],t=>attic([
    move('bo',t,[[266,-1.08,6.25],[268,-1.2,5.5],[270,-1.32,5.11],[275,-2.67,4.30],[280,-2.87,3.71]],{...bWrap,prop:'journal',arm:'clutch',dir:[-.66,-.75],expr:'worried'}),
    move('cleo',t,[[266,1.10,6.25],[268,1.0,5.4],[272,.59,4.72],[277,-1.34,4.39],[280,-2.20,3.83]],{...cWrap,arm:'clutch',dir:[-.64,-.75],expr:'worried'}),
  ],{openChest:true})),
  coverage(280,299,['wide','rearRight','duoRight','stove','contact','bo','cleo','duoLeft'],t=>kitchen([
    move('bo',t,kitchenEntryBo,{...bWrap,arm:'reachLow',expr:'calm',dir:[.65,.72]}),
    move('cleo',t,kitchenEntryCleo,{...cWrap,arm:'grab',expr:'smile',dir:[-.67,.72]}),
  ],{soup:t>288})),
  coverage(299,321,['stove','contact','ground','cleo','duoRight','contact','bo','faces','duoLeft'],t=>kitchen([
    move('bo',t,[[299,-.87,4.86],[305,-.47,4.64],[310,.14,4.72],[312,.25,4.72],[321,-.05,4.78]],{...bWrap,arm:t>=305&&t<313?'support':'clutch',expr:'worried',dir:[.86,-.44]}),
    move('cleo',t,[[299,.30,4.68],[304,.68,4.80],[307,.65,4.86],[310,.52,4.82],[317,1.40,4.78],[321,1.56,4.91]],{...cWrap,arm:t<316?'grab':'shield',expr:t>=305&&t<312?'shock':'worried',dir:[-.75,-.62]}),
  ],{soup:true,snag:t>=304&&t<=307})),
  coverage(321,350,['stove','contact','bo','cleo','duoLeft','faces','cleo','bo','duoRight','contact','wide'],t=>kitchen([
    bo(.03,4.69,{...bWrap,arm:t<331?'support':'clutch',prop:t<325?'cloth':undefined,expr:t>334?'smile':'worried',flush:t>326}),
    cleo(.96,4.82,{...cWrap,arm:t<333?'grab':'clutch',expr:t<328?'worried':t<338?'smile':'laugh',flush:t>327}),
  ],{soup:true})),
  cut(350,373,[[350,'fireClose'],[352.6,'clock'],[355,'hookReverse'],[357.6,'boFace'],[360.2,'cleoFace2'],[362.4,'fire'],
    [364,'duoReverse'],[366.6,'bo'],[369.2,'cleoFace2'],[371.2,'clock']],t=>fireplace([
    t<364?bo(-.62,4.66,{...bWrap,action:'sit',seat:.40,seatDir:[.22,.97],arm:t<360?'hug':'rub',expr:'worried',shiver:.7})
      :bo(-1.62,5.0,{outfit:'tarp',dir:t<368?[.9,-.3]:[-.2,-1],arm:t<367?'reachLow':'clutch',expr:t<368?'worried':'grit'}),
    cleo(.62,4.66,{...cWrap,action:'sit',seat:.40,seatDir:[-.22,.97],arm:t<364?'hug':'point',expr:t<364?'worried':'shock',shiver:.8,
      dir:t<364?[-.22,.97]:[-.95,.3]}),
  ],{temp:'−2°C',fire:1-.84*ease(ramp(t,350,361)),clock:'09:45:00',frozen:t>=354,tarpTie:t>=361})),
  coverage(373,388,['duoReverse','cleoFace2','bo','hookReverse','wide','doorWide'],t=>{
    const chars=[
      move('bo',t,[[378,-1.62,5.0],[381,-1.75,4.15],[384,-1.92,3.47]],{outfit:'tarp',arm:'clutch',expr:'worried',dir:[-.55,-.78]}),
      cleo(.62,4.66,{...cWrap,action:'sit',seat:.40,seatDir:[-.22,.97],dir:[-.9,-.3],arm:'grab',expr:'worried',shiver:.8}),
    ];
    return fireplace(chars,{temp:'−2°C',fire:.16,clock:'09:45:00',frozen:true});
  }),
  coverage(388,399,['wide','duoLeft','ground','overRight','duoRight'],t=>outdoors('woods',[
    move('bo',t,[[388,-.45,3.14],[391,.12,3.71],[394,1.22,5.16],[398,2.04,6.48]],{outfit:'tarp',run:true,arm:'clutch',expr:'worried',dir:[.62,.71]}),
  ],{light:'night',snow:1.24,temp:'−2°C',clock:'09:45:00',clockVisible:true})),
  oldPilots[1],
  cut(432,452,[[432,'wide'],[434.6,'sofaBack'],[437.2,'duoReverse'],[440,'fire'],[442.4,'cleoFace2'],[444.8,'boFace'],[447.2,'fireClose'],[449.2,'wide']],t=>{
    const lead=move('bo',t,[[432,-1.64,3.60],[436,-1.66,5.05],[438,-1.0,6.15],[444,-.95,5.40]],
      {...bWrap,arm:t<438?'reachLow':'clutch',prop:t<438?'logs':undefined,expr:t<442?'worried':'smile',dir:[.46,-.76]});
    const follow=move('cleo',t,[[432,1.42,3.54],[437,1.62,5.12],[440,.95,5.15]],
      {...cloak,arm:t<437?'torch':'clutch',prop:t<437?'torch':undefined,
        torchAvoid:t<437?[lead.x,lead.z]:undefined,expr:'worried',dir:[-.61,-.73]});
    return fireplace([lead,follow],{temp:'−2°C',fire:.12+.75*ease(ramp(t,437.5,440.5)),clock:'09:45:00',frozen:true});
  }),
  coverage(452,470,['fireClose','clock','boFace','cleoFace2','hookReverse','duoReverse','fire'],t=>fireplace([
    bo(-.62,4.66,{...bWrap,action:'sit',seat:.40,seatDir:[.22,.97],arm:'rub',expr:'smile',shiver:.4}),
    cleo(.62,4.66,{...cWrap,action:'sit',seat:.40,seatDir:[-.22,.97],arm:'rub',expr:'smile',shiver:.4}),
  ],{fire:.93,temp:'−1°C',clock:'08:17:00',frozen:true})),
];

const balconyCast=(t,point=false)=>[
  bo(-.62,5.78,{...bWrap,action:'sit',seat:.42,seatDir:[.48,-.877],arm:'clutch',expr:'smile',lean:.035}),
  cleo(.39,5.78,{...cWrap,action:'sit',seat:.42,seatDir:[-.48,-.877],arm:point?'point':'clutch',expr:point?'worried':'smile',flush:true,lean:-.055}),
];
const balcony=(t,opts={})=>outdoors('balcony',balconyCast(t,opts.point),{
  light:'dawn',snow:.24,sharedBlanket:true,clock:'00:40:00',...opts,
});
const elapsedDisplay=t => t>=574.8?'00:00:00':t>=573.8?'00:00:01':t>=572.8?'00:00:02':
  t>=571.8?'00:00:03':t>=568.8?'00:04:18':t>=565.2?'00:17:12':'00:39:48';

const act3=[
  coverage(470,475,['wide','duoRight'],t=>balcony(t)),
  oldPilots[2],
  coverage(490,503,['duoLeft','overRight','contact','cleo','duoRight'],t=>balcony(t,{point:true,clockVisible:true})),
  coverage(503,511,['wide','phone','tanner','max'],t=>frontyard([
    ...guests(8,t,2),
    move('tanner',t,[[503,.31,3.71],[510,.46,4.65]],{prop:'live',arm:'phone',expr:'smirk',backpack:true}),
    move('max',t,[[503,-.52,3.34],[510,-.63,4.61]],{prop:'phone',arm:'phone',expr:'worried',backpack:true}),
  ],{clock:'00:40:00',door:0})),
  coverage(511,525,['clock','bo','duoRight','cleo','overRight'],t=>fireplace([
    move('bo',t,[[511,-2.83,4.71],[512.2,-2.83,4.71],[514,-1.2,5.2],[517.8,-1.2,5.2],[519,-.78,6.07]],{pace:false,...bWrap,dir:[.55,.78],arm:'point',expr:'shock'}),
    move('cleo',t,[[511,-3.37,4.08],[512.4,-3.6,4.9],[514,-2.6,5.6],[517,-.9,6.05],[519,.64,6.05]],{...cWrap,dir:[-.62,.76],arm:'clutch',expr:'worried'}),
  ],{fire:.77,clock:'00:40:00',frozen:true,latched:true})),
  coverage(525,535,['journal','clock','contact','bo','cleo'],t=>fireplace([
    bo(-.62,6.07,{...bWrap,prop:'journal',arm:'phone',expr:'worried',dir:[.49,.87]}),
    cleo(.80,6.07,{...cWrap,arm:'grab',expr:'worried',dir:[-.53,.85]}),
  ],{clock:'00:39:48',frozen:true,latched:true,
    card:t>=527&&t<530.8?clue('氷の時計のルール','火を絶やすな','さもないと、時計も凍る。'):null})),
  coverage(535,546,['tanner','doorHandle','max','contact','duoRight'],t=>frontyard([
    tanner(.42,5.71,{arm:t<539?'phone':'brace',prop:'live',dir:[-.43,.9],expr:'smirk'}),
    max(-.47,5.45,{arm:t<540?'phone':'grab',dir:[.58,-.78],expr:'worried'}),
    ...guests(8,t,2),
  ],{clock:'00:39:48',door:0,latched:true,knock:t>536})),
  cut(546,560,[[546,'duoLeft'],[549.5,'bo'],[553.0,'cleo'],[556.5,'duoRight']],t=>fireplace([
    bo(-.65,6.05,{...bWrap,arm:t<551?'point':'brace',expr:'worried',dir:[.54,.82]}),
    move('cleo',t,[[546,1.38,5.95],[549,1.24,6.06],[554,.75,6.07]],{...cWrap,dir:[-.54,.83],arm:'grab',prop:t>=551?'poker':undefined,expr:'worried'}),
  ],{clock:'00:39:48',frozen:true,latched:true})),
  cut(560,569,[[560,'duoLeft'],[562.4,'clock']],t=>fireplace([
    bo(-.50,6.26,{...bWrap,arm:'warmClock',armLock:true,dir:[.76,.65],expr:'worried',floor:t>=561.5?1.08:0,contact:'hearthStone'}),
    cleo(.52,6.26,{...cWrap,arm:'warmClock',armLock:true,dir:[-.76,.65],expr:'worried',floor:t>=561.5?1.08:0,contact:'hearthStone'}),
  ],{clock:elapsedDisplay(t),frozen:true,clockMelt:ramp(t,562,569),stool:true})),
  cut(569,571.8,[[569,'duoRight']],t=>frontyard([
    tanner(-.15,5.65,{arm:'brace',prop:'live',dir:[.65,.76],expr:'grit',action:'kick'}),
    max(-1.15,5.35,{arm:'grab',expr:'shock',dir:[.75,.65]}),...guests(8,t,2),
  ],{clock:elapsedDisplay(t),door:0,latched:true,knock:true,doorKick:true})),
  cut(571.8,575,[[571.8,'clock']],t=>fireplace([
    bo(-.50,6.26,{...bWrap,arm:'warmClock',armLock:true,dir:[.76,.65],expr:'shock',floor:1.08,contact:'hearthStone'}),
    cleo(.52,6.26,{...cWrap,arm:'warmClock',armLock:true,dir:[-.76,.65],expr:'shock',floor:1.08,contact:'hearthStone'}),
  ],{clock:elapsedDisplay(t),frozen:t<574.7,clockMelt:1})),
];

const frontGroup=t=>[
  tanner(1.36,5.60,{arm:'phone',prop:t<599.2?'live':'phone',dir:[-.58,-.75],expr:t<582?'shock':t<596?'worried':'grit'}),
  max(-2.06,5.07,{arm:t>=603?'support':'grab',dir:[.66,-.71],expr:t>=601?'smile':'worried'}),
  move('bo',t,[[579,-.43,7.55],[581,-.43,6.70],[584,-.43,5.40],[589,-1.05,4.80]],{dir:[.61,-.72],expr:'smile',arm:'clutch'}),
  move('cleo',t,[[579,.37,7.60],[582,.37,6.67],[585,.35,5.28],[589,.80,4.71]],{dir:[-.60,-.70],expr:'smile',arm:t>=587?'point':'clutch'}),
  ...guests(8,t,2),
];
const ranger=(cast,opts={})=>({set:'ranger',light:'day',cast,snow:0,temp:'0°C',...opts});
const rangerCouple=t=>[
  bo(-2.69,5.83,{action:'sit',seat:.43,seatDir:[.40,-.917],arm:'cup',prop:'mug',expr:'smile',lean:.065}),
  cleo(-1.69,5.83,{action:'sit',seat:.43,seatDir:[-.68,-.73],arm:'cup',prop:'mug',expr:t>=642?'smirk':'smile',lean:-.090,flush:true}),
];

const act4=[
  cut(575,579,[[575,'duoRight'],[577.2,'faces']],t=>{
    const flash=t<576.20;
    const cast=[
      bo(-1.05,5.34,{...(!flash?{}:bWrap),blur:flash,arm:'clutch',expr:'shock'}),
      cleo(1.12,5.32,{...(!flash?{}:cWrap),blur:flash,arm:'shield',expr:'shock'}),
    ];
    return fireplace(cast,{clock:'00:00:00',fire:.92,burst:flash?{age:t-575,actors:cast}:undefined,iceShard:true});
  }),
  cut(579,591,[[579,'wide'],[582.5,'duoLeft'],[586.5,'overRight'],[589.0,'cleo']],t=>frontyard(frontGroup(t),{
    door:ease(ramp(t,579,580.18)),iceShard:t>=585&&t<588,
  })),
  cut(591,615,[[591,'tanner'],[594.5,'cleo'],[598.2,'duoRight'],[602.0,'max'],[605.8,'bo'],[609.5,'duoLeft'],[612.5,'wide']],t=>frontyard(frontGroup(t),{
    door:1,liveOff:t>=599.2,
  })),
  cut(615,637,[[615,'wide'],[618.5,'duoLeft'],[622.2,'bo'],[625.8,'cleo'],[629.5,'duoRight'],[633.2,'tanner']],t=>ranger([
    ...rangerCouple(t),
    tanner(2.52,6.64,{arm:'clutch',expr:'worried',prop:'mug',dir:[-.46,-.86]}),
    max(-.60,4.82,{arm:'cup',prop:'mug',expr:'smile'}),
    ...guests(8,t,3),
  ],{iceShard:t>=632,cocoa:true})),
  {from:637,to:649,cuts:[[637,'wide'],[639.0,'tanner'],[642.5,'cleo'],[645.5,'duoRight']],scene:t=>{
    const effect=t>=639.04&&t<640.19;
    const cast=[
      ...rangerCouple(t),
      tanner(2.52,6.64,{...wardrobe(t,{pulse:639.04,covered:642.03,wrap:'duck'}),
        arm:t<639.04?'cup':t<641.26?'shield':t<642.03?'reachLow':'clutch',
        dir:[-.46,-.86],expr:t>=639.04?'shock':'worried',lean:t>=641.22&&t<642.05?.14:0}),
      max(-.60,4.82,{arm:'cup',prop:'mug',expr:t>=641.1?'laugh':'smile'}),
      ...guests(8,t,3),
    ];
    return ranger(cast,{iceShard:true,cocoa:true,counterCloth:t<642.03,freezeGauge:t>=638.12,
      burst:effect?{age:t-639.04,actors:[cast[2]]}:undefined});
  }},
  cut(649,660,[[649,'duoLeft'],[652.5,'faces'],[656.8,'end']],t=>ranger(rangerCouple(t),{
    cocoa:true,freezeGauge:true,counterCloth:false,end:t>=656.9,
  })),
];


/* ───────── cuddle: closer → hug → asleep (483–528) ───────── */
function cuddle(t){
  const cx=t<493.5?.62:t<494.6?lerp(.62,.34,ease(ramp(t,493.5,494.6))):t<506?.34:lerp(.34,.20,ease(ramp(t,506,507.5)));
  const bx=t<506?-.44:lerp(-.44,-.30,ease(ramp(t,506,507.5)));
  const asleep=t>=523;
  const b=actor('bo',bx,4.66,[.22,.97],{...seatOpt,...bWrap,seatDir:t<506?[.22,.97]:[.28,.96],arm:t<500?'hug':'clutch',
    expr:asleep?'smile':t<494.6?'worried':t<506?'shock':t<511?'shock':'smile',eyesClosed:asleep,shiver:t<500?.9:0,
    flush:t>=494.6&&!asleep?(t<512?2.0:1.4):undefined,nosebleed:t>=508.4&&t<511.2?ramp(t,508.4,509):undefined,
    emote:asleep?'zzz':t>=508.4&&t<510?'!':undefined,lean:t>=512?.06:0});
  const c=actor('cleo',cx,4.66,[-.22,.97],{...seatOpt,...cWrap,seatDir:t<506?[-.22,.97]:[-.32,.95],arm:t<500?'hug':t<502?'grab':'clutch',
    expr:asleep?'smile':t<492?'worried':t<506?'smile':'smile',eyesClosed:asleep||(t>=512&&t<516),shiver:t<500?.9:0,
    flush:t>=492&&!asleep?1.6:undefined,lean:t>=506?-.17*ease(ramp(t,506,507.5)):0,emote:t>=513&&t<516?'heart':asleep?'zzz':undefined});
  return fireplace([b,c],{temp:'−2°C',fire:asleep?.55:.85,clock:asleep?'04:10:00':'06:40:00',frozen:false,
    sofaBlanket:t<500.5?0:ease(ramp(t,500.5,501.6))});
}
const cuddleSec=cut(483,528,[[483,'cuddleWide'],[486.2,'boFace'],[488.8,'cleoFace'],[492.2,'cuddleWide'],[495.0,'boFace'],
  [497.6,'cleoFace'],[500.2,'cuddleWide'],[503.0,'cuddle'],[506.2,'cleoFace'],[508.4,'boFace'],[511.2,'cuddle'],
  [514.4,'cleoFace'],[517.2,'boFace'],[520.2,'cuddle'],[523,'cuddleWide'],[525.6,'cuddle']],cuddle);

export const shots=[...act1,...act2.map(s=>shift(s,13)),cuddleSec,...act3.map(s=>shift(s,58)),...act4.map(s=>shift(s,58))];
for(let i=0;i<shots.length;i++){
  if(Math.abs(shots[i].from-(shots[i-1]?.to??0))>1e-6||shots[i].to<=shots[i].from) throw new Error(`Gap or overlap before section ${i+1} (${shots[i].from})`);
}
if(Math.abs(shots.at(-1).to-DURATION)>1e-6) throw new Error('Story must finish at '+DURATION);
