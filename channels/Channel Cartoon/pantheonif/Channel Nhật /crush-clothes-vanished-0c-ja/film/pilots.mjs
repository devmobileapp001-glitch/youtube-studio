import { actor, move, wardrobe } from './actors.mjs';
import { ramp, ease } from './visual.mjs';

export function cabinChange(t,{pulse,coverAt,hook=false}) {
  const elapsed=t-pulse;
  const cast=['bo','cleo'].map((name,index)=>{
    const sign=index?1:-1;
    const delay=index*.24;
    const age=elapsed-delay;
    const reach=ease(ramp(t,coverAt-1.35,coverAt-.23))*(1-ease(ramp(t,coverAt+.24,coverAt+1.75)));
    const recoil=ease(ramp(age,.18,.71))*(1-ease(ramp(age,.90,1.35)));
    return actor(name,sign*(1.08+.20*reach+.11*recoil),5.30-.16*recoil,[-sign*.82,-.56],{
      ...wardrobe(t,{pulse,covered:coverAt,wrap:index?'quilt':'curtain',delay}),
      arm:age<-1.05?'rub':age<-.28?'grab':t<coverAt-1.28?'shield':t<coverAt+delay?'reachLow':'clutch',
      expr:age<-.25?'worried':t<coverAt+.75?'shock':'worried',
      lean:sign*(.16*recoil+.22*reach),flush:age>.25,
    });
  });
  return {set:'hearth',light:'night',cast,fire:hook?.82:.13+.77*ease(ramp(t,155,157.1)),
    clock:elapsed<-1.15?'··:··:··':'24:00:00', temp:'0°C',
    clockVisible:elapsed>=-1.15,frostClock:elapsed>=-1.2&&elapsed<1.1?elapsed:undefined,
    frostCloth: t<coverAt+.24?{bo:t<coverAt,cleo:t<coverAt+.24}:undefined,
    packChange: elapsed<1.8?elapsed:undefined,emptyPacks:elapsed>=.35,
    burst:elapsed>=0&&elapsed<1.15?{age:elapsed,actors:cast}:undefined};
}

export const hook=t=>cabinChange(t,{pulse:2.20,coverAt:7.18,hook:true});

const fromShed=[[399,2.04,6.48],[400.5,2.03,6.08],[402.4,1.69,5.95],[403.3,1.43,5.91]];
const fromCabin=[[415,2.14,3.32],[416.5,1.60,4.13],[419,1.12,5.23],[420.5,.84,5.93],[422.5,.40,6.23],[423.6,.37,6.29]];
const returnBo=[[426.5,1.38,5.94],[427.5,1.16,5.90],[429,1.04,4.57],[432,.84,2.95]];
const returnCleo=[[426.5,.37,6.29],[428.1,1.89,5.99],[429.6,1.94,4.73],[432,1.98,3.13]];

export function storm(t) {
  const cast=[];
  if(t<403.30){
    cast.push(move('bo',t,fromShed,{outfit:'tarp',prop:'logs',arm:'clutch',expr:'worried',dir:[-.6,-.8]}));
  } else if(t<425.9){
    const fall=ease(ramp(t,403.3,404.05));
    const rise=ease(ramp(t,424.7,425.9));
    const down=fall*(1-rise);
    cast.push(actor('bo',1.43-.05*fall,5.94,[-1,0],{
      outfit:'curtain', action:down>.58?'lie':'idle', tilt:-down*1.38,
      expr:down>.5?'grit':'worried',arm:rise>.03?'support':'shield',
    }));
  } else {
    cast.push(move('bo',t,returnBo,{outfit:'curtain',run:true,arm:'clutch',prop:'logs',expr:'worried',dir:[.60,-.8]}));
  }
  if(t>=415 && t<423.6){
    cast.push(move('cleo',t,fromCabin,{outfit:'quiltOuter',run:true,arm:'torch',prop:'torch',expr:'worried',dir:[.50,-.5]}));
  } else if(t>=423.6 && t<426.5){
    cast.push(actor('cleo',.37,6.29,[.66,-.74],{outfit:'quiltOuter',pose:'crawl',arm:'reachLow',prop:'torch',propFar:true,lean:.29,expr:'worried'}));
  } else if(t>=426.5){
    cast.push(move('cleo',t,returnCleo,{outfit:'quiltOuter',run:true,prop:'torch',
      torchAvoid:[cast[0].x,cast[0].z],expr:'grit',dir:[.4,-.6]}));
  }
  return {set:'woods',light:'night',cast,temp:'−2°C',clock:'09:45:00',clockVisible:true,
    snow:1.22,fallen:t>=401.7,wolves:t>=404.05&&t<=424.80,
    wolfOut:ease(ramp(t,422.20,424.8)), branchTime:t-401.7};
}

export function dawn(t) {
  const cast=[
    actor('bo',-.62,5.78,[.59,-.64],{outfit:'curtain',action:'sit',seat:.42,seatDir:[.48,-.877],arm:'clutch',expr:'smile',lean:.035}),
    actor('cleo',.39,5.78,[-.54,-.65],{outfit:'quilt',action:'sit',seat:.42,seatDir:[-.48,-.877],arm:t>=487?'point':'clutch',expr:t>=487?'worried':'smile',lean:-.07,flush:true}),
  ];
  return {set:'balcony',light:'dawn',cast,snow:.24,temp:'0°C',clock:'00:40:00',
    clockVisible:t>=487,sharedBlanket:true};
}

export const pilotCuts = [
  { from:0,to:15,scene:hook,cuts:[
    [0,'fire'],[.93,'clock'],[1.83,'faces'],[3.13,'frostDuo'],[4.83,'winterPacks'],[5.70,'frostFabric'],[7.32,'duoLeft'],
    [9.58,'duoRight'],[12.27,'wide'],
  ]},
  { from:399,to:432,scene:storm,cuts:[
    [399,'duoLeft'],[400.30,'ground'],[401.40,'branch'],[402.40,'bo'],[403.30,'ground'],[404.06,'bo'],
    [405.43,'wolves'],[407.36,'overRight'],[410.26,'bo'],[412.88,'wolves'],[415,'doorWide'],
    [417.54,'cleo'],[419.35,'duoRight'],[421.24,'wolves'],[423.50,'contact'],[424.66,'contact'],[425.80,'duoLeft'],
    [428.25,'rearLeft'],[430.10,'rearRight'],
  ]},
  { from:475,to:490,scene:dawn,cuts:[
    [475,'wide'],[477.52,'duoLeft'],[480.10,'rearRight'],[482.18,'bo'],[484.50,'duoRight'],[487.02,'cleo'],
  ]},
];
