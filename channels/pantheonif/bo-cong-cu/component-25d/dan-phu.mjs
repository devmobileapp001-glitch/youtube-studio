import {person, setCanvas, crowdAct, legGeom, OUTFIT_DECO} from '../nhan-vat-2d/char2d.js';
import {shade} from './phoi-canh.mjs';

const seated = {face:[1.39,1.56],back:[1.30,1.45]};
const styles = {
  Mia:'cardigan', Devon:'hoodie', Nia:'coat', Eli:'vest', Sam:'puffer',
  Inez:'sweater', Omar:'cardigan', Ruby:'cardigan',
  'Aunt Rae':'cardigan', 'Uncle Ben':'coat', 'Cousin Jo':'puffer', 'Ms. Velez':'coat',
  'Mr. Okafor':'coat', Theo:'vest', Nolan:'cardigan', 'Mina Park':'coat',
  Leon:'hoodie', Cass:'coat',
};
const variants=['hoodie','cardigan','vest','puffer','sweater','coat'];
const presets = new WeakMap();

function costume(actor) {
  if(presets.has(actor))return presets.get(actor);
  const shirt=actor.torso, pants=actor.pants??'#383640', width=actor.bodyWidth??1;
  const kind=styles[actor.name]??variants[actor.seed%variants.length];
  const preset={
    torso:shirt, torsoDark:shade(shirt,.69), sleeve:actor.name==='Mia'||actor.name==='Eli'?'#e3d2b9':shirt,
    cuff:shade(shirt,.86), pants,pantsDark:shade(pants,.67),pantsLight:shade(pants,1.26),
    shoe:actor.shoe??'#c3b29d',shoeH:.145,collar:shade(shirt,.73),collarRing:false,
    sleeveW:.17,torH:1.04,legL:1.39,headScale:.88,tw:.69*width,
    hair:actor.hairRig,hairCol:actor.hairColor??'#422c29',softArm:true,
    deco:OUTFIT_DECO[kind](),ribbedCuff:kind==='hoodie'||kind==='puffer',
  };
  if(['Eli','Uncle Ben'].includes(actor.name))Object.assign(preset,{glasses:'square',glassesCol:'#c09966'});
  if(actor.name==='Sam')Object.assign(preset,{neckPhones:'#465168'});
  if(actor.name==='Theo')Object.assign(preset,{headAcc:'headphones',headAccCol:'#403c52'});
  if(actor.name==='Ruby')preset.clipCol='#f3eee3';
  if(actor.name==='Inez') {
    preset.hair='parted';preset.hairStreak='#6d4940';
    const drawTop=preset.deco;
    preset.deco=(c,x,top,hip,w,H,f,trace)=>{
      drawTop(c,x,top,hip,w,H,f,trace);
      c.save();c.fillStyle='#4e342e';
      for(let i=0;i<7;i++) {
        c.beginPath();c.ellipse(x+f*(.18+.017*i)*H,top+(.11+.109*i)*H,.072*H,.086*H,f*.22,0,Math.PI*2);c.fill();
      }
      c.fillStyle='#b89462';c.fillRect(x+f*.28*H-.038*H,top+.77*H,.076*H,.04*H);c.restore();
    };
  }
  presets.set(actor,preset);
  return preset;
}

function handProp(kind) {
  const defaults = [.39,.48,'#c1ae8b'];
  const sizes = {
    phone:[.23,.38,'#424b60'], clipboard:[.39,.49,'#b89260'],
    notebook:[.34,.41,'#536e5e'], program:[.34,.50,'#c9b78d'],
    pen:[.055,.31,'#496788'], 'pizza box':[.73,.15,'#b99773'],
    umbrella:[.10,.73,'#4a4b65'], 'paper bag':[.40,.50,'#b59569'],
    tote:[.49,.46,'#737d57'], mug:[.26,.24,'#ded1b7'],
    paperback:[.33,.43,'#7e916e'], 'grocery bag':[.40,.53,'#c0a77b'],
  };
  const [w,h,col]=sizes[kind]??defaults;
  return (c,arm,H)=>{
    const [x,y]=arm.grip;
    c.save();c.translate(x,y);c.rotate(kind==='phone'?.13:-.09);
    const a=-w*H*.60,b=-h*H*.65;
    const g=c.createLinearGradient(a,b,a+w*H,b+h*H);
    g.addColorStop(0,shade(col,1.22));g.addColorStop(1,shade(col,.77));
    c.fillStyle=g;c.beginPath();c.roundRect(a,b,w*H,h*H,.025*H);c.fill();
    c.fillStyle=shade(col,1.25);c.fillRect(a+.022*H,b+.024*H,Math.max(.009,w-.044)*H,.020*H);
    c.restore();
  };
}
const gripKinds=new Set(['phone','clipboard','notebook','program','pen','pizza box','umbrella','paper bag','tote','mug','paperback','grocery bag']);
const props=new Map();

export function drawActor(c,actor,x,y,H,t,options={}) {
  setCanvas(c.canvas.width,c.canvas.height);
  const beat=options.beat??'idle';
  const since=Math.max(0,t-(actor.turnDelaySec??0));
  const active=beat!=='idle'&&since>0;
  const f=options.f??(actor.seed%2===0?1:-1);
  const role=active?'wait':actor.role??'wait';
  const a=crowdAct(role,t+(actor.blinkPhaseSec??0),actor.seed,{f,mood:beat==='leak'?'tense':beat==='applause'?'warm':'calm'});
  const cycle=since*8+actor.seed*.7;
  const applause=active&&beat==='applause'&&actor.applause?.includes('vỗ');
  const react=active&&(beat==='leak'||beat==='applause');
  const arms=applause?{
    armNear:[.60,.60+Math.sin(cycle)*.26],
    armFar:[.45,-.34+Math.sin(cycle+.33)*.29],
  }:{};
  const canShow=gripKinds.has(actor.prop)&&!applause&&!options.back;
  if(canShow&&!props.has(actor.prop))props.set(actor.prop,handProp(actor.prop));
  return person(c,{...costume(actor),H},{
    ...a,...arms,x,y,f,
    turn:options.turn??f*.72,
    look:react?(beat==='leak'?.35:.84):a.look,
    down:react?(beat==='leak'?.09+actor.seed%4*.045:-.08):a.down,
    expr:react?(beat==='leak'?['worried','calm','amazed'][actor.seed%3]:['smile','amazed','smile'][actor.seed%3]):a.expr,
    legPose:options.legPose??a.legPose,back:options.back??false,
    prop:canShow?props.get(actor.prop):undefined,
  });
}

export function drawAudience(c,camera,actor,seat,state) {
  const foot=camera.point([actor.x,0,actor.z+.16]);
  if(!foot||seat.ppm<9||seat.x < -100||seat.x > c.canvas.width+100)return;
  const f=actor.x>0?-1:1;
  const turn=(state.view==='school-crowd'?0.67:0.88)*f;
  const rig={...costume(actor),H:1};
  const inferred=legGeom(rig,{x:0,y:0,f,turn,legPose:seated}).shift;
  const hipDistance=rig.legL+.08-inferred;
  const H=(foot.y-seat.y)/hipDistance;
  if(H<=0)return;
  drawActor(c,actor,seat.x,foot.y,Math.min(H,seat.ppm*actor.height*.41),state.t??0,{
    beat:state.beat,f,turn,legPose:seated,back:state.view==='school-stage',
  });
}
