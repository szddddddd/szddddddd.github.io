import { fir, flowers, lantern } from './plants';
import { flag } from './folk';
import { Studio, tau, seed, type Joint } from './studio';
import type { View } from './chart';

export const starwater:View={x:17,y:1.26,z:32,angle:.42,height:33,v:10.2,h:13.1};

const ink='#151e48',indigo='#223980',blue='#2456a0',sky='#47c0d8',snow='#ccfaf1';

function northStar(p:Joint,s:number) {
  p.light(0,0,0,.27*s,1.4*s,.25*s,'#ffb541');
  p.light(0,0,0,.25*s,.24*s,1.15*s,'#ffbd47');
  p.light(0,0,0,1.14*s,.24*s,.25*s,'#ffbd47');
  p.light(0,0,0,.52*s,.52*s,.52*s,'#fffaa4',Math.PI/4,0,.78);
  p.halo(0,0,0,3.34*s,'#ffa72f');
}

// The keeper's missing island. Her starboard lantern, the trees and the
// little boathouse all roll with the same breath as the whale.
function lights(back:Joint) {
  const isle=back.part(-.58,2.17,-.24,-.15);
  isle.box(.1,.08,.1,4.36,.46,3.41,'#635876');
  isle.box(0,.123,0,5.26,.38,2.25,'#585885');
  isle.box(0,.37,0,5.31,.28,2.24,'#48936b');
  isle.box(.1,.354,.08,4.29,.31,3.44,'#53936a');
  isle.box(.31,.49,.11,3.7,.145,2.99,'#89c655');
  for(let i=0;i<8;i++){
    const a=(i*.73)*tau;
    const tuft=isle.part(Math.cos(a)*1.9,.52,Math.sin(a)*1.4);
    flowers(tuft,0,0,0,i%2?'#ffa647':'#fffbd5',.66);
  }
  const house=isle.part(.13,.57,0,.32);
  house.box(0,.45,0,1.8,.93,1.29,'#ffdb90');
  house.box(0,.092,0,1.96,.19,1.37,'#8f422f');
  for(const i of [-1,1]){
    house.box(.663*i,.48,.68,.148,.8,.135,'#9b4539');
    house.box(0,.43,.662*i,.53,.76,.14,'#813a28');
    house.light(0,.5,.74*i,.35,.48,.052,'#ffe57a');
    house.light(.91*i,.51,0,.048,.52,.52,'#ffc054');
    house.box(.942*i,.51,0,.038,.54,.057,'#8b3c31');
    for(let h=0;h<4;h++)house.box(0,1.04+h*.21,i*(.785-.204*h),2.31,.233,.29,h===0?'#933648':'#db493a');
  }
  house.box(.67,1.65,-.34,.31,.92,.3,'#643948');
  house.box(.67,2.11,-.34,.44,.22,.4,'#f5c9a2');
  fir(isle,-1.48,.52,-.67,2.33,true);
  fir(isle,-1.98,.52,.28,1.65,true);
  fir(isle,.96,.51,-1.07,2.14);
  const mast=isle.part(-.52,.5,-.86);
  mast.box(0,1.63,0,.112,3.37,.112,'#763d2d');
  flag(mast,0,2.87,0,1.3,'#ff633c','#ffe293');
  const star=mast.part(0,3.74,0);
  northStar(star,.86);
  star.animate(t=>star.rotation.y=t*.9);
  for(const d of [-1,1]){
    isle.box(d*1.78,.87,1.37,.094,.96,.1,'#674632');
    lantern(isle,d*1.78,1.5,1.37,.58);
  }
}

function tail(root:Joint) {
  let part=root.part(-3.53,0,0);
  for(let k=0;k<5;k++) {
    const tip=part.part(k===0?0:-.74,0,0);
    const w=3.48-.516*k,h=2.5-.38*k;
    tip.box(-.4,.22,0,1.14,h*.71,w,k===4?ink:indigo);
    tip.box(-.4,h*.32+.23,0,.95,.42,w*.77,blue);
    tip.box(-.4,-h*.29,0,1.13,h*.31,w*.89,'#7ad9db');
    for(const d of [-1,1])tip.light(-.46,.32,d*w*.506,.21,.17,.06,k%2?'#63ffff':'#b1edeb');
    tip.animate(t=>tip.rotation.z=-.105-.13*Math.cos(t*1.62-.54*k));
    part=tip;
  }
  const fins=part.part(-.78,0,0);
  fins.animate(t=>fins.rotation.z=.19+.4*Math.sin(t*1.62-.5));
  for(const d of [-1,1]){
    const wing=fins.part(0,0,0,d*.34);
    for(let i=0;i<6;i++) {
      const w=.6+i*.49;
      wing.box(-.074*i,.11+.062*i,d*w,2.04-.248*i,.48-.032*i,.61,blue);
      wing.box(-1.07+.035*i,.125+.064*i,d*w,.32,.43-.032*i,.58,sky);
      wing.box(-.021*i,.21+.062*i,d*w,1.44-.18*i,.35-.033*i,.56,indigo);
      if(i%2)wing.light(-.69+.033*i,.36+.067*i,d*w,.19,.067,.21,'#98ffff');
    }
  }
}

export function starwhale() {
  const model=new Studio('starwhale',starwater.x,starwater.z);
  const sea=model.pen,back=sea.part(),random=seed(341);
  let song=-102.8;
  back.animate(t=>{
    const a=t*.26;
    const leap=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-song)/2.4)));
    back.position.set(1.75*Math.sin(a),.05+.26*Math.sin(t*1.62)+leap*.73,1.37*Math.cos(a));
    back.rotation.set(.045*Math.sin(a*4),-.085+.33*Math.cos(a),.041*Math.sin(t*1.62-.6)+leap*.078,'YXZ');
  });
  // A stepped, rounded forehead, a dark lip, and a deeply pleated throat.
  for(const [h,y,len,z,cx,c] of [
    [ .54,-1.68,6.9,3.3,.6,'#79c3dc'],
    [ .63,-1.22,8.31,4.7,.89,snow],
    [ .58,-.78,9.13,5.27,1.09,'#a1e3de'],
    [ .46,-.38,9.77,5.86,1.27,snow],
    [ .24,-.1,10.04,5.98,1.36,ink],
    [ .74,.32,10.2,6.14,1.26,indigo],
    [ .65,.94,9.83,5.96,1.14,blue],
    [ .65,1.48,9.12,5.41,1,indigo],
    [ .48,1.96,8.3,4.48,.9,'#30569c'],
    [ .32,2.23,6.91,3.41,.52,blue],
  ] as const) {
    back.box(cx,y,0,len-1.17,h,z,c);
    back.box(cx+.15,y,0,len-.61,h+.016,z-.59,c);
    back.box(cx+.05,y,0,len,h+.026,z-1.5,c);
  }
  for(const d of [-1,1]) {
    for(let i=0;i<7;i++)back.box(1.11+i*.62,-.59,d*(2.81-(i>5?.35:0)),.088,1,.24,'#73bfc8',0,.34*d,.2);
    const eye=back.part(3.64,.78,d*3.05);
    eye.box(0,.015,0,1.028,1.08,.235,ink);
    eye.box(.01,.06,.13*d,.835,.845,.124,'#010e2f');
    eye.light(.17,.237,d*.194,.32,.35,.055,'#fffcd5');
    eye.light(-.23,-.18,d*.195,.165,.148,.05,'#84ecff');
    eye.animate(t=>eye.scale.y=1-.94*Math.max(0,1-Math.abs((t+2.19)%6.31-.17)/.17));
    back.box(3.64,1.57,d*2.8,.78,.13,.16,sky,0,0,-.18);
    for(let k=0;k<3;k++)back.light(2.27+k*.21,.53,d*3.102,.12,.137,.05,'#ffaf87',0,0,-.25);
    const paddle=back.part(.46,.4,2.92*d,d*-.31);
    paddle.animate(t=>paddle.rotation.x=d*(.2+.28*Math.sin(1.93*t)));
    for(let j=0;j<6;j++) {
      paddle.box(-.44*j,.15-.078*j,d*(.29+j*.455),2.16-.25*j,.56-.045*j,.53,j===5?sky:indigo);
      paddle.box(.93-.54*j,.14-.08*j,d*(.31+j*.45),.31,.41-.052*j,.52,j>3?snow:sky);
      if(j%2)paddle.light(.3-.423*j,.395-.095*j,d*(.29+j*.451),.21,.083,.23,'#82e7fd');
    }
    for(let i=0;i<9;i++){
      const x=-2.67+i*.54,y=.81+.81*random();
      const mark=back.part(x,y,d*(y>1.25?2.72:3));
      if(i%4===0)northStar(mark,.47);
      else mark.light(0,0,0,.2,.19,.13,'#58d4fe');
    }
  }
  tail(back);
  lights(back);

  // A blowhole with a fan of gold droplets. Each bead is launched along a
  // parabola and extinguishes before the next pulse.
  const jet=back.part(3.69,2.27,0);
  jet.box(0,0,0,.64,.23,.66,ink);
  for(let i=0;i<36;i++){
    const a=i*2.4,delay=random()*.94,span=.54+random()*.97;
    const bead=jet.part();
    if(i%5===0)northStar(bead,.33);
    else bead.light(0,0,0,.114,.182,.121,i%3?'#7dfcf5':'#ffe87d');
    bead.animate(t=>{
      const age=(t-song+1.2)%5.14-delay;
      const f=Math.max(0,Math.min(1,age/2.21));
      const r=span*f*3.24;
      bead.position.set(r*Math.cos(a)+f,.12+f*(15+span*2-18*f),Math.sin(a)*r);
      bead.scale.setScalar(.001+Math.sin(f*Math.PI));
      bead.rotation.y=t+a;
    });
  }
  for(let i=0;i<39;i++){
    const a=i*tau/39,dot=sea.part();
    dot.light(0,0,0,random()*.88+.37,.063,.169,i%3?'#7fffe9':'#f7ffdf');
    dot.animate(t=>{
      const f=(t*.56+i*.232)%1,k=.86+.29*f;
      dot.position.set(back.position.x+Math.cos(a)*7.46*k,-.68+.05*Math.sin(i+t*1.7),back.position.z+Math.sin(a)*4.86*k);
      dot.rotation.y=a-Math.PI/2;
      dot.scale.setScalar(.001+Math.sin(f*Math.PI));
    });
  }
  model.pool(0,4,0,7.6,'#fab049',2.77);
  model.pool(2,2,4,8.8,'#48f2ff',2.62);
  model.pool(-5,1,-2,9,'#7287ff',2.69);
  return {model:model.finish(),back,sing(t:number){song=t+1.2;}};
}
