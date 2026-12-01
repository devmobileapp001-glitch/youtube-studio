import { shade } from './phoi-canh.mjs';

const range = (start, end, low, high) => [Math.max(start, low), Math.min(end, high)];

export const finishes = {
  hallBo: { kind:'panel', paint:'#bd9481', base:'#8e7269', trim:'#cfac8a', panelTop:.93 },
  hallCleo: { kind:'panel', paint:'#ac8b81', base:'#7d635d', trim:'#c7a396', panelTop:1.03 },
  foyer: { kind:'panel', paint:'#c1aa9f', base:'#97978f', trim:'#d6bfab', panelTop:.94 },
  bathBo: { kind:'tile', paint:'#cab8a9', base:'#c4aa91', trim:'#b39b8a', panelTop:1.52, width:.29, height:.245 },
  bathCleo: { kind:'tile', paint:'#aabcb1', base:'#7d9e90', trim:'#6f8b80', panelTop:1.72, width:.27, height:.245 },
  kitchen: { kind:'tile', paint:'#c6a28d', base:'#bf9a80', trim:'#b89778', panelTop:1.48, width:.23, height:.138 },
};

// Finishes are expressed in wall coordinates. Door and window reveals remain in the solid behind them.
export function finishWall(g, axis, centre, side, bounds, section, material) {
  const {from, to, bottom, top}=section;
  const {kind,paint,base,trim,panelTop}=material;
  const point=(d,u,y)=>axis==='x'?[centre+side*d,y,u]:[u,y,centre+side*d];
  const face=(s,e,y,Y,col,{depth=.072,lit,edge,alpha}={})=>{
    if (e-s<.001 || Y-y<.001) return;
    g.face([point(depth,s,y),point(depth,e,y),point(depth,e,Y),point(depth,s,Y)],col,{lit,edge,alpha});
  };
  const strip=(a,b,color,depth=.083) => face(from,to,...range(bottom,top,a,b),color,{depth,lit:shade(color,1.13)});
  const upper=[Math.max(bottom,panelTop),top];
  face(from,to,...upper,shade(paint,side<0?.80:.87),{lit:shade(paint,side<0?1.12:1.19)});
  // A touch of plaster variation stays fixed in world space when the camera moves.
  for(let i=0;i<29;i++){
    const u=bounds[0]+((i*17)%29+.4)/29*(bounds[1]-bounds[0]);
    const y=panelTop+.12+((i*7)%15)*.087;
    const [a,b]=range(from,to,u,u+.035+(i%4)*.021);
    const [h,Y]=range(upper[0],upper[1],y,y+.008);
    face(a,b,h,Y,shade(paint,i%2?.73:1.17),{alpha:.18,depth:.073});
  }
  const low=range(bottom,top,0,panelTop);
  face(from,to,...low,shade(base,.86),{lit:shade(base,1.12)});
  if(kind==='tile'){
    const {width,height}=material;
    for(let y=0,j=0;y<panelTop-.001;y+=height,j++){
      for(let x=bounds[0],i=0;x<bounds[1]-.001;x+=width,i++){
        const [a,b]=range(from,to,x+.004,Math.min(bounds[1],x+width-.004));
        const [v,V]=range(low[0],low[1],y+.004,y+height-.004);
        const t=.965+((i*13+j*7)%8)*.012;
        face(a,b,v,V,shade(base,t*.92),{lit:shade(base,t*1.10),edge:shade(trim,.91),depth:.075});
        face(a+.006,b-.006,Math.max(v,V-.013),V-.002,shade(base,t*1.27),{alpha:.24,depth:.077});
      }
    }
  } else {
    const step=.69;
    for(let x=bounds[0]+.075;x<bounds[1]-.19;x+=step){
      const [a,b]=range(from,to,x,Math.min(bounds[1]-.055,x+step-.12));
      const [y,Y]=range(low[0],low[1],.18,panelTop-.095);
      if(b-a<.13 || Y-y<.14)continue;
      face(a,b,y,Y,shade(base,.72),{depth:.077,lit:shade(base,.89)});
      face(a+.013,b-.012,y+.02,Y-.017,base,{depth:.080,lit:shade(base,1.15),edge:shade(base,1.19)});
      face(a+.034,b-.034,y+.04,Y-.040,shade(base,.91),{depth:.082,lit:shade(base,1.03)});
    }
  }
  strip(panelTop-.014,panelTop+.020,shade(trim,.75),.084);
  strip(panelTop+.020,panelTop+.044,trim,.089);
  strip(.006,.095,shade(trim,.76),.096);
  strip(.095,.121,shade(trim,1.16),.103);
  strip(2.365,2.410,shade(trim,.88),.088);
  strip(2.410,2.448,shade(paint,1.17),.104);
}
