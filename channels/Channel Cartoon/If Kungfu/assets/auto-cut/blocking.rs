// 2026-12-17 • If Kungfu • staging, physical cues and lens paths • metres, seconds
use super::score;
#[derive(Default)]
pub struct Cast { pub lead:usize, pub other:usize, pub right:bool }
impl Cast {
    pub fn read(&mut self,s:&str,changed_set:bool)->usize {
        // Partner code 0 means solo. Otherwise the code is the actor index plus one.
        let mut names:Vec<_>=[" kian "," nari "," amara "," orin "].iter().enumerate()
            .filter_map(|(i,n)|s.find(n).map(|pos|(pos,i))).collect();
        names.sort();
        if changed_set || score(s,"một mình;alone;solo")>0 {self.other=0;self.right=false}
        let old=self.lead;
        if let Some(&(_,id))=names.first(){
            if self.other==id+1 {self.other=old+1;self.right=!self.right}
            else if old!=id {self.other=0;self.right=false}
            self.lead=id;
        }
        if let Some(&(_,id))=names.get(1){
            if self.other!=id+1 {self.right=false}
            self.other=id+1;
        }
        if score(s,"bên trái;on the left")>0 {self.right=false}
        if score(s,"bên phải;on the right")>0 {self.right=true}
        names.len()
    }
}
pub fn response(s:&str,m:usize)->usize {
    if score(s,"né;né tránh;tránh đòn;cúi người;dodge;dodges;ducks")>0 {2}
    else if score(s,"đỡ;chặn;gạt;block;blocks;parry")>0 {3}
    else if score(s,"trúng;giật lùi;choáng;recoils;hits")>0 {4}
    else if m==12 {3} else {1}
}
pub fn camera(s:&str,m:usize)->usize {
    if score(s,"qua vai;over the shoulder")>0 {18}
    else if score(s,"góc cao;từ trên cao;overhead")>0 {20}
    else if score(s,"toàn cảnh;wide shot;vòng cung;orbit")>0 {17}
    else if score(s,"cận mặt;cận mắt;close up")>0 {21}
    else if score(s,"cận tay;cận đòn;impact")>0 {19}
    else {match m {2|3|10=>21,12=>19,4=>4,5|6=>5,7=>18,_=>17}}
}
fn smooth(u:f32,a:f32,b:f32)->f32{
    let t=((u-a)/(b-a)).clamp(0.,1.);
    t*t*(3.-2.*t)
}
thread_local! {static FRAME:std::cell::RefCell<[f32;20]>=std::cell::RefCell::new([0.;20]);}
// [lead x, partner x, yaw sign, strike, duck, block, recoil, guard, step,
//  eye xyz, target xyz, vertical FOV, approach time, stance, clench, windup]
#[no_mangle]
pub extern "C" fn block_frame(m:u32,reaction:u32,lens:u32,right:u32,u:f32,seconds:f32,aspect:f32)->*const f32{
    let sign=if right==0 {1.} else {-1.};
    let ease=smooth(u,0.,1.);
    let beat=|a,b,c,d|smooth(u,a,b)-smooth(u,c,d);
    let attack=if m==12 {beat(0.26,0.46,0.53,0.79)} else {0.};
    let wind=if m==12 {beat(0.,0.24,0.24,0.42)}else{0.};
    let duck=if reaction==2 {beat(0.19,0.425,0.56,0.86)} else {0.};
    let block=if reaction==3 {beat(0.22,0.43,0.59,0.84)} else {0.};
    let recoil=if reaction==4 {beat(0.45,0.57,0.64,0.99)} else {0.};
    let guard=match m {7=>smooth(u,0.1,0.78),14|15=>1.-ease,0=>smooth(u,0.2,0.98),4|5|6|16|17=>0.,_=>1.};
    let step=match m {5=>ease,6=>1.-ease,_=>guard};
    let grip=if m==4 {smooth(u,0.16,0.77)}else{guard};
    let speed=match m {16=>1.392,17=>3.9456,_=>0.};
    let travel=(speed*seconds).min(3.6);
    let x=-sign*(0.77+travel*(1.-u));
    let y=0.77*sign;
    let mid=(x+y)*0.5;
    let distance=(x-y).abs();
    let tall=(1.25/aspect).max(1.);
    let (eye,target,fov)=match lens {
        18=>([x-sign*(1.2-0.18*ease),1.88,0.64],[y,1.77,0.],29.),
        19=>([mid+sign*(0.92-1.34*ease),1.32+0.34*ease,2.78-0.57*ease],
             [mid,1.65-0.09*duck,0.],39.*tall.min(2.)),
        20=>([mid+1.2-2.4*ease,4.65+distance*0.35,1.5],[mid,0.8,0.],38.*tall.min(2.)),
        21=>([x+sign*0.88,2.03,0.98-0.24*ease],[x+0.18*sign,2.09-0.15*step,0.],31.),
        _=>{
            let a=sign*(0.59-0.97*ease);
            let radius=(4.65-0.95*ease+0.62*(distance-1.54))*tall;
            ([mid+a.sin()*radius,1.94-0.99*ease,a.cos()*radius],[mid,1.2,0.],42.)
        }
    };
    FRAME.with(|buf|{
        let mut v=buf.borrow_mut();
        *v=[x,y,sign,attack,duck,block,recoil,guard,step,eye[0],eye[1],eye[2],
            target[0],target[1],target[2],fov,travel*u/speed.max(0.01),ease,grip,wind];
        v.as_ptr()
    })
}
