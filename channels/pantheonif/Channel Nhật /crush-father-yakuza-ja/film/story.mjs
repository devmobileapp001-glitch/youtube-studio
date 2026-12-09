import { actor, move, extras, registerCast, ASSISTANT, PARENTS } from '../../../bo-cong-cu/drama2d/actors.mjs';
import { BO, CLEO, DAD, COMMUTER, OUTFIT_DECO, drawSkirt } from '../../../bo-cong-cu/nhan-vat-2d/char2d.js';
import { ramp, panel } from '../../../bo-cong-cu/drama2d/visual.mjs';

const jacket = (base, torso, dark, options) => ({
  ...base, torso, torsoDark: dark, sleeve: torso, cuff: dark, ...options,
});
const adult = {
  headPalette:['#eed9c8','#ccab98','#a98876'],faceInk:'#372d32',
  handStyle:{size:.20,near:'#dfc1aa',far:'#b99581',crease:'#8e6a5e'},
};
const indigo = '#334861', moss = '#60715b', wine = '#6d3041';
registerCast('ren', jacket(BO, indigo, '#263445', {
  hair:'parted',hairCol:'#1c222d',legShade:null,shoe:'#ded7c3',soleCol:'#9c8f80',pants:'#484b54',
  deco:OUTFIT_DECO.cardigan({innerCol:'#e7ddca',btnCol:'#b99165'}),
}), .495);
const cardigan = OUTFIT_DECO.cardigan({innerCol:'#e1d7c6',btnCol:'#c6b49b'});
registerCast('mio', jacket(CLEO,moss,'#405348',{
  hair:'bob',hairCol:'#252128',clipCol:'#e8d7b5',pants:wine,pantsDark:'#462b3a',pantsLight:'#9f5e70',
  shoe:'#563f3b',collar:'#e3d7c7',hat:null,
  deco(c,cx,top,hip,tw,h,f,trace,legs,opts){
    cardigan(c,cx,top,hip,tw,h,f,trace,legs,opts);
    if(!opts?.back) panel(c,cx-tw*.28,top-.37*h,h*.17,h*.042,h*.018,'#eadcc2');
    drawSkirt(c,cx,hip,tw,h,f,legs,{...opts,fill:wine,pleatCol:'#3d2534'});
  },
  backDeco(c,cx,top,hip,tw,h,f,trace,legs,opts){
    drawSkirt(c,cx,hip,tw,h,f,legs,{...opts,fill:wine,pleatCol:'#3d2534'});
  },
}), .478);
registerCast('shun', jacket(ASSISTANT,'#97775e','#674f43',{
  ...adult,hair:'parted',hairCol:'#2c2325',pants:'#57534e',shoe:'#524136',
  tw:.71,deco:OUTFIT_DECO.cardigan({innerCol:'#5e5b5a',btnCol:'#a68f73'}),
}), .49);
registerCast('seiji', jacket(DAD,'#292a31','#202126',{
  ...adult,hair:'parted',hairCol:'#514d53',hairStreak:true,tw:.86,facialHair:null,glasses:null,
  deco:OUTFIT_DECO.suit({shirtCol:'#e6dcd2',tieCol:'#542f39',pocketCol:'#9e575d'}),
}), .505);
registerCast('kuroda', jacket(ASSISTANT,'#283245','#1c2332',{
  ...adult,hair:'short',hairCol:'#26262c',glasses:'rect',glassesCol:'#b5aa9d',
  deco:OUTFIT_DECO.suit({shirtCol:'#cfcfcb',tieCol:'#535a6c'}),
}), .49);
registerCast('sota', jacket(BO,'#688991','#446370',{
  hair:'short',hairCol:'#2c2728',deco:OUTFIT_DECO.cardigan({innerCol:'#ded0ae',btnCol:'#9eadd0'}),
}), .49);
registerCast('owner', jacket(COMMUTER,'#9f7969','#6f595a',{
  ...adult,hair:'bun',hairCol:'#48393d',deco:OUTFIT_DECO.cardigan({innerCol:'#e4c29b',btnCol:'#a57954'}),
}), .47);

const forward = [0,-1], right = [.70,-.71], left = [-.70,-.71];
const act = (name,x,z,dir=forward,opt={}) => actor(name,x,z,dir,opt);
const faces = (x, z=5.2, lead={}) => [
  act('ren',x-.61,z,right,lead.ren), act('mio',x+.61,z+.05,left,lead.mio),
];
const at = (name,dist=2.52,h=.18,ty=1.31,lens=1.08) => ({rel:true,at:name,dist,h,ty,y:1.51,lens,push:.043});
const wide = (point, dist=6.5, h=.40, ty=1.40,lens=1.05) => ({at:point,dist,h,ty,y:1.68,lens,push:.049});
export const cameras = {
  ren:at('ren',2.6,-.54), mio:at('mio',2.55,.57), shun:at('shun',3.04,.57),
  seiji:at('seiji',2.67,.51), kuroda:at('kuroda',3.0,-.54), owner:at('owner',2.9,.53),
  sota:at('sota',3.12,.55), duo:at('ren+mio',3.55,-.26,1.29),
  booth:at('ren+mio',3.36,.01,1.23), splitDuo:at('ren+mio',4.30,1.14,1.35),
  side:wide([.1,5.24],5.14,-.94), stage:wide([.05,6.30],7.1,.47,1.79),
  screen:wide([0,7.27],4.95,.03,2.15,1.10), lensBooth:at('ren+mio',2.22,.02,1.38),
  station:wide([.02,5.76],7.02,-1.01,1.62), shop:wide([.04,6.12],6.8,.22,1.52),
  cafe:wide([0,5.29],5.5,-.74,1.34), arcade:wide([-.66,6.25],6.54,-.69,1.53),
  bridge:wide([.04,5.6],6.65,.78,1.42), ryotei:wide([0,5.43],6.2,-.64,1.49),
  corridor:wide([0,5.86],5.59,-.76,1.45),
};
const place = (set,cast,options={}) => ({set,cast,...options});
const shot = (from,to,cuts,scene) => ({
  from,to,cuts:cuts.map(([time, camera, drift]) => [time,camera,drift ? {drift} : {}]),scene,
});
const seated = {seat:.45};
const placeExtras = (spots,t,seed,options={}) => extras(spots,t,{seed,...options});
const stationSpots = [
  [-5.55,3.40],[-4.73,4.49],[-4.01,6.19],[-3.37,7.02],[-1.70,7.19],
  [1.46,6.90],[3.62,4.63],[4.50,5.82],[5.12,6.58],[5.93,7.24],
];
const cafeSpots = [[-3.00,6.23,seated],[-4.55,6.16,seated],[-3.72,7.15,seated],
  [3.75,5.83],[4.82,6.57]];
const arcadeSpots = [[-4.79,4.22],[-4.30,5.70],[-3.92,6.53],[-.32,6.73],[4.55,5.21],[5.29,6.54]];
const hallSpots = [[-4.55,2.66,seated],[-3.49,3.77,seated],[-4.55,4.88,seated],
  [3.49,3.77,seated],[4.55,4.88,seated],[4.55,2.66,seated],[-3.49,5.28],[4.78,6.7]];
const grownup = PARENTS.map(character=>({...character,...adult}));
const armWhen = (t,a,b,arm) => t>=a&&t<b?arm:undefined;

function hall(t) {
  const scrub = t < 25 ? t : t-395;
  const risen = t>=408;
  const stageMove = t>=437;
  const positions = [
    act('ren',-1.67,4.91,right,{expr:'worried',arm:t>413&&t<420?'hand':undefined,prop:t>413&&t<420?'notebook':undefined}),
    move('mio',t,[[404,-.75,5.15],[409,-.04,5.82],[413,-.28,6.18]],{
      dir:right,expr:risen?'angry':'worried',arm:t>414&&t<434?'holdUp':null,
      prop:t>414&&t<434?'notebook':null,
    }),
    act('kuroda',1.30,6.39,left,{arm:t<414?'point':undefined,prop:'folder'}),
    move('seiji',t,[[437,2.65,6.46],[440,1.60,5.70]],{
      dir:left,expr:stageMove?'sad':'neutral',arm:stageMove?'hand':undefined,
    }),
    act('shun',3.60,6.53,left,{expr:'sad'}),
    ...placeExtras(hallSpots,t,21,{look:[0,6],pool:grownup,eventTime:t<25?4:419}),
  ];
  return place('jaHall',positions,{reveal:t<452,screen:t<452,insert:(scrub<4 || (t>=409 && t<414))?'projection':
    (t>=415&&t<420?'permission':t>=452&&t<456?'screenOff':null)});
}

export const shots = [
  shot(0,25,[[0,'screen'],[4,'stage'],[8,'shun'],[11,'mio'],[14,'screen'],[20,'seiji']],t=>{
    const s=hall(t);
    s.insert=t<4 || (t>=14&&t<20)?'projection':null;
    s.fade=ramp(t,24.45,25);
    if(t>=20&&t<24.45) s.titleJa=true;
    return s;
  }),
  shot(25,72,[[25,'station'],[29,'duo'],[34,'ren'],[39,'mio'],[44,'station'],[49,'duo'],[55,'mio'],[61,'splitDuo'],[66,'shun']],t=>{
    const ren = move('ren',t,[[25,-1.83,5.3],[29,-.62,5.29]],{dir:right,arm:'cup',prop:'cup'});
    return place('jaStation',[ren,act('mio',.63,5.30,left,{
      arm:t<48?'cup':'holdUp',prop:t<48?'cup':'notebook',expr:t<49?'happy':'neutral',
    }),move('shun',t,[[56,4.8,7.07],[60,2.90,6.32]],{dir:left,prop:'umbrella',arm:'umbrella'}),
    ...placeExtras(stationSpots,t,9),
    move('sota',t,[[27,7.20,4.22],[34,5.53,3.89]],{dir:left,silent:true})],{
      slug:t<29?'桜が丘駅　16:10':null,
      insert:t>=47&&t<49?'ticket':null,
    });
  }),
  shot(72,122,[[72,'cafe'],[77,'duo'],[82,'ren'],[89,'shun'],[94,'owner'],[100,'mio'],[106,'duo'],[112,'ren'],[116,'cafe']],t=>
    place('jaCafe',[
      act('ren',-.79,5.02,right,{seat:.45,arm:armWhen(t,74,80,'reachLow')??armWhen(t,109,113,'hand'),expr:'happy'}),
      act('mio',.78,5.05,left,{seat:.45,arm:armWhen(t,73,84,'reachLow')??armWhen(t,101,105,'hand'),expr:t<94?'happy':'neutral'}),
      act('shun',2.4,6.67,forward,{seat:.45,expr:'neutral'}),
      move('owner',t,[[90,2.86,6.3],[94,1.7,5.88]],{dir:left,arm:t<107?'holdUp':undefined,prop:t<107?'notebook':undefined}),
      ...placeExtras(cafeSpots,t,7,{pool:grownup}),
    ],{slug:t<76?'喫茶こもれび':null,insert:t>=74&&t<77?'cake':t>=96&&t<100?'receipt':t>=116&&t<119?'paperBird':null})),
  shot(122,175,[[122,'arcade'],[126,'ren'],[131,'mio'],[138,'booth'],[143,'lensBooth'],[148,'mio'],[154,'booth'],[160,'shun'],[166,'duo'],[171,'splitDuo']],t=>{
    if (t<138) return place('jaArcade',[
      act('ren',-2.70,6.12,[.28,.96],{arm:'reachUp',expr:'worried'}),
      move('mio',t,[[130,-1.44,6.10],[133,-.53,5.51]],{dir:left,arm:'point',expr:'happy'}),
      act('shun',3.87,6.25,left,{arm:'umbrella',prop:'umbrella'}),
      ...placeExtras(arcadeSpots,t,13),
    ],{insert:t>=123&&t<126?'claw':null});
    if (t<160) return place('jaBooth',faces(0,6.35,{
      ren:{dir:[-.12,-1],expr:'happy',arm:t>=151?'holdUp':undefined,prop:t>=151?'notebook':undefined,eyesClosed:t>=145.05&&t<146},
      mio:{dir:[.12,-1],expr:'happy',arm:t<146?'reachUp':'point'},
    }),{flash:1-ramp(t,145.05,145.37),insert:t>=151&&t<154?'photos':null,
      ...(t<145.05?{flash:0}:{})});
    return place('jaArcade',[
      ...faces(.1,5.24,{ren:{dir:right,expr:'worried'},mio:{dir:right,arm:'holdUp',prop:'notebook'}}),
      move('shun',t,[[163,2.88,6.55],[166,3.80,6.3]],{dir:left,prop:t<163?'umbrella':'folder',arm:t<163?'umbrella':'holdUp'}),
      ...placeExtras(arcadeSpots,t,13),
    ],{insert:t<164?'umbrella':null});
  }),
  shot(175,228,[[175,'bridge'],[180,'splitDuo'],[184,'mio'],[188,'shun'],[192,'mio'],[197,'shun'],[201,'mio'],[206,'bridge'],[210,'ren'],[214,'mio'],[220,'duo'],[225,'shun']],t=>
    place('jaBridge',[
      move('ren',t,[[175,-2.62,5.17],[180,-.66,5.19]],{dir:right,expr:'worried',arm:armWhen(t,205,212,'hand'),touch:'mio'}),
      move('mio',t,[[175,-1.71,5.79],[181,.52,5.28],[203,.22,5.28]],{
        dir:t<203?right:left,expr:t<203?'angry':'sad',arm:armWhen(t,184,190,'point')??armWhen(t,200,203,'hand')??armWhen(t,206,211,'hand'),touch:'ren',
      }),
      move('shun',t,[[175,3.72,6.93],[185,2.27,6.01]],{
        dir:left,arm:t<187?'umbrella':t>222?'phone':undefined,prop:t<187?'umbrella':t>222?'phone':undefined,expr:'sad',
      }),
      ...placeExtras([[-6.35,7.09],[6.4,7.12],[7.22,6.43]],t,17),
    ],{rain:.57,sky:'sunset',insert:t>=176&&t<180?'reflection':t>=206&&t<210?'hands':null})),
  shot(228,282,[[228,'shop'],[235,'duo'],[243,'mio'],[248,'ren'],[253,'mio'],[258,'shop'],[262,'mio'],[269,'side'],[272,'shop']],t=>
    place('jaShop',[
      move('ren',t,[[228,-2.1,4.4],[234,-.83,5.6]],{dir:right,arm:t>=242?'holdUp':undefined,prop:t>=242?'notebook':undefined}),
      move('mio',t,[[228,-.72,4.72],[234,.53,5.89]],{dir:t<245?left:[.67,.74],expr:'worried',arm:armWhen(t,245,253,'phone'),prop:t>=245&&t<253?'phone':undefined}),
    ],{rain:.30,slug:t<233?'おかえり':null,insert:t>=239&&t<243?'key':t>=256&&t<262?'notice':t>=269&&t<278?'permission':null})),
  shot(282,336,[[282,'ryotei'],[289,'kuroda'],[296,'shun'],[300,'side'],[304,'seiji'],[308,'mio'],[312,'seiji'],[318,'ren'],[323,'kuroda'],[330,'mio']],t=>
    place('jaRyotei',[
      move('ren',t,[[283,-3.09,4.39],[288,-1.89,4.74]],{dir:right,expr:'worried'}),
      move('mio',t,[[283,-3.72,5.68],[288,-1.12,5.52]],{dir:right,expr:'angry'}),
      act('shun',1.38,6.40,left,{arm:'holdUp',prop:t<289?'folder':null,expr:'sad'}),
      act('kuroda',.21,6.50,forward,{arm:'point',prop:'folder'}),
      move('seiji',t,[[299,3.75,6.33],[303,2.05,5.48]],{dir:left,expr:'neutral',arm:t>298&&t<307?'rub':undefined}),
      ...placeExtras([[-4.10,6.48],[4.43,6.78]],t,11,{pool:grownup,look:[2,5.5],eventTime:302}),
    ],{insert:t>=285&&t<289?'dateProof':t>=300&&t<304?'ring':t>=321&&t<323?'projection':null})),
  shot(336,395,[[336,'arcade'],[343,'shun'],[349,'mio'],[353,'shun'],[359,'ren'],[365,'mio'],[370,'shun'],[374,'mio'],[379,'corridor'],[384,'sota'],[389,'mio']],t=>{
    if(t<379) return place('jaArcade',[
      ...faces(.03,5.61,{mio:{dir:right,arm:armWhen(t,345,356,'holdUp'),prop:t>345&&t<356?'notebook':null,expr:'sad'},ren:{dir:right,expr:'worried'}}),
      act('shun',1.81,6.04,left,{arm:armWhen(t,343,349,'holdUp')??armWhen(t,365,369,'reachLow'),prop:t<349?'folder':null,expr:'sad'}),
    ],{insert:t>=348&&t<353 || t>=365&&t<370?'report':t>=372&&t<374?'umbrella':null});
    return place('jaBack',[
      move('ren',t,[[379,-2.22,4.81],[383,-.84,5.31]],{dir:right,expr:'worried'}),
      move('mio',t,[[379,-1.23,4.48],[383,.35,5.69]],{dir:right,expr:'neutral'}),
      act('sota',1.58,6.06,left,{arm:'hand'}),
    ],{slug:t<383?'町内会館':null});
  }),
  shot(395,469,[[395,'screen'],[400,'kuroda'],[405,'mio'],[409,'screen'],[414,'duo'],[420,'mio'],[426,'kuroda'],[433,'mio'],[437,'stage'],[441,'seiji'],[447,'kuroda'],[452,'screen'],[456,'seiji'],[460,'mio'],[466,'stage']],hall),
  shot(469,513,[[469,'shop'],[475,'seiji'],[481,'mio'],[486,'seiji'],[491,'duo'],[496,'mio'],[503,'ren'],[508,'shop']],t=>
    place('jaShop',[
      move('ren',t,[[469,-1.97,4.85],[474,-.82,5.91]],{dir:right,arm:t>490&&t<497?'hand':undefined}),
      move('mio',t,[[469,-.69,5.40],[474,.48,6.15],[512,.48,6.15]],{dir:right,arm:t>=491?'reachLow':undefined,expr:t>504?'happy':'sad'}),
      act('seiji',1.95,5.0,left,{expr:'sad',arm:t<488?'clutch':undefined}),
    ],{insert:t>=471&&t<475?'paperBird':t>=493&&t<496?'key':null})),
  shot(513,555,[[513,'booth'],[520,'lensBooth'],[525,'lensBooth'],[531,'mio'],[536,'ren'],[541,'booth'],[546,'duo'],[550,'booth']],t=>
    place('jaBooth',faces(0,6.35,{
      ren:{dir:[-.12,-1],expr:t>524?'happy':'neutral',arm:armWhen(t,521,525,'support'),eyesClosed:t>=524.85&&t<525.3},
      mio:{dir:[.12,-1],expr:'happy',arm:t>541?'phone':armWhen(t,523,526,'reachUp'),prop:t>541?'phone':null},
    }),{
      slug:t<518?'一週間後':null,flash:t>=524.9?1-ramp(t,524.9,525.25):0,
      insert:t>=519&&t<522?'photos':t>=541&&t<554.4?'message':null,fade:ramp(t,553.9,555),
    })),
];
