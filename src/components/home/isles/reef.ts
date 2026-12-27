import { seed, Studio, tau, type Joint } from './studio';
import { Chimes, sites, type Island } from './chart';
import { reefLife } from './tide';
import { flag, villager } from './folk';
import { falls, flowers, lantern } from './plants';

function palm(p:Joint,x:number,y:number,z:number,size:number,lean:number) {
  const tree=p.part(x,y,z,lean);
  tree.scale.setScalar(size);
  for(let j=0;j<10;j++)tree.box(.011*j*j,.197+j*.392,0,.39-j*.012,.44,.39-j*.009,j%2?'#976142':'#714636');
  const crown=tree.part(.953,3.81,0);
  crown.animate(t=>crown.rotation.z=.054*Math.sin(t*1.28+x));
  for(let i=0;i<8;i++) {
    const leaf=crown.part(0,0,0,i*.7854);
    for(let j=0;j<5;j++){
      leaf.box(0,.22+j*.1-j*j*.061+i%2*.23,.31+j*.43,.73-j*.088,.18,.48,
        ['#147660','#1f995a','#45b755','#84c141'][i%4],0,Math.max(-.32,j*.25-.45));
    }
    if(i%3===0)leaf.box(.07,-.18,.24,.31,.45,.33,'#996131');
  }
}

function coral(p:Joint,x:number,z:number,s:number,blue:boolean) {
  const fan=p.part(x,-1.16,z,x*z);
  fan.scale.setScalar(s);
  const red=blue?'#5040a6':'#c33239',mid=blue?'#8057da':'#fc5343',tip=blue?'#ce9bf6':'#ff9970';
  fan.box(0,.66,0,.34,1.46,.34,red);
  for(const d of [-1,1]){
    const sprig=fan.part(0,d===1?.19:.46,0,d*.5);
    sprig.box(d*.34,.6,0,.78,.24,.24,mid);
    sprig.box(d*.68,.89,0,.21,.73,.21,mid);
    sprig.box(d*.83,1.25,0,.47,.19,.22,mid);
    sprig.light(d,1.46,0,.2,.26,.19,tip);
    sprig.box(d*.39,1,0,.17,.76,.19,mid);
    sprig.light(d*.39,1.41,0,.19,.21,.19,tip);
  }
  fan.light(0,1.58,0,.21,.43,.21,tip);
}

function tideback(p:Joint,call:Chimes) {
  const crab=p.part(5,0,.62,.32);
  const red='#db4227',shade='#922a33',light='#f57a2d',cream='#ffdf97';
  const shell=crab.part(0,2.79,-.71);
  crab.animate(t=>{
    const wake=call.rise(t),jump=call.pulse(t,undefined,2.4);
    crab.position.y=-.45+Math.sin(t*1.93)*.087+.68*wake+jump*1.31;
    crab.rotation.y=.32+.137*Math.sin(t*.84)+jump*.28;
    crab.rotation.z=.033*Math.sin(t*1.95);
  });
  // A coil of enamel tiles on both sides of the shell. It carries a
  // little uninhabited garden, complete with a lantern among the coral.
  shell.rotation.y=-.32;
  const blue=['#17576b','#177f87','#24a3a8','#41cabb','#87e4cc'];
  for(let y=-6;y<=6;y++){
    const width=Math.round(Math.sqrt(45-y*y))*2-1;
    const center=.015*y;
    shell.box(center,y*.39,0,width*.39,.402,1.75,blue[Math.round((y+6)/3)]);
    shell.box(center,y*.39,0,width*.33,.414,2.43,blue[Math.min(4,1+Math.floor((y+6)/3))]);
    shell.box(center,y*.39,0,width*.258,.411,2.97,blue[Math.round((y+6)/3)]);
  }
  for(const d of [-1,1]){
    for(let i=0;i<52;i++){
      const a=i*.21,r=.18+.0365*i;
      const x=Math.sin(a)*r*d,y=Math.cos(a)*r;
      const depth=1.54-Math.max(0,Math.abs(x)-1.38)*.65;
      shell.box(x,y,depth*d,.19+.006*i,.19+.006*i,.24,i%5===0?'#ffb945':cream);
    }
    for(let j=0;j<9;j++){
      const a=j*tau/9;
      shell.box(Math.sin(a)*2.25,Math.cos(a)*2.32,d*.89,.48,.53,.33,'#117177');
      shell.light(Math.sin(a)*2.25,Math.cos(a)*2.32,d*1.08,.21,.25,.13,'#94ffdc');
    }
  }
  shell.box(0,2.51,0,2.12,.31,1.42,'#43a994');
  coral(shell.part(0,3.64,0),-.52,.18,.77,false);
  const fan=shell.part(.65,3.02,-.21);
  fan.box(0,-.02,0,.11,1.44,.11,'#84613b');
  lantern(fan,0,1,0,.73);
  for(let i=0;i<4;i++)shell.box(-.81+i*.46,2.7,-.27,.43,.43+.16*(i%2),.48,'#81d25d');
  // Belly, eye stalks, jointed walking legs, and two independently
  // opening pincers. The larger claw leads the sound of the bell.
  crab.box(0,1.04,.66,3.64,1.44,2.95,shade);
  crab.box(0,1.46,.92,3.41,1.12,2.91,red);
  crab.box(0,1.37,2.39,2.94,.65,.34,light);
  crab.box(0,.95,2.3,2.55,.38,.54,cream);
  for(const d of [-1,1]){
    for(let i=0;i<3;i++){
      const leg=crab.part(d*1.31,.9,.89-i*.92,d*(.67+i*.42));
      leg.beam([0,0,0],[0,.54,1.45],.38,red);
      leg.box(0,.53,1.44,.46,.48,.51,light);
      leg.beam([0,.61,1.41],[0,-.96,2.21],.295,shade);
      leg.box(0,-.96,2.21,.28,.45,.29,cream);
      leg.animate(t=>leg.rotation.x=.087*Math.sin(t*3+d+i*2.3)+call.pulse(t,undefined,2.1)*.39);
    }
    crab.box(d*.89,1.96,2.02,.27,.96,.34,light);
    const eye=crab.part(d*.89,2.47,2.06);
    eye.box(0,0,0,.62,.72,.61,'#492840');
    eye.light(-.07,.097,.321,.23,.23,.063,'#fffbe1');
    eye.animate(t=>eye.scale.y=.21+.79*(.5+.5*Math.cos(.58*t+d))**.21+call.rise(t)*.12);
    for(let j=0;j<2;j++)crab.box(d*(.34+j*.36),1.25,2.6,.29,.12,.16,'#573037');
    const arm=crab.part(d*1.65,1.39,1.35,d*.76);
    arm.beam([0,0,0],[0,.03,1.84],.53,shade);
    arm.box(0,.02,1.07,.64,.62,.57,light);
    const claw=arm.part(0,.16,1.93,-d*.49);
    claw.scale.setScalar(d>0?1.14:.88);
    claw.box(0,0,0,1.41,1.17,1.04,red);
    claw.box(0,.13,.45,1.18,.98,.39,light);
    claw.box(d*.48,.71,.04,.56,.89,.79,red);
    claw.box(d*.37,1.24,.03,.43,.48,.57,cream);
    const knuckle=claw.part(-d*.43,.52,.075);
    knuckle.box(0,.28,0,.47,.71,.66,red);
    knuckle.box(d*.09,.74,0,.37,.38,.46,cream);
    knuckle.animate(t=>knuckle.rotation.z=d*(.42+.3*Math.sin(t*3+d)-.57*call.pulse(t,1)));
    arm.animate(t=>{
      arm.rotation.x=.11*Math.sin(t*1.79+d)-.93*call.pulse(t,d>0?2:0)-.75*call.pulse(t,undefined,2.7);
      arm.rotation.z=d*(.2+.14*Math.cos(t*1.55));
    });
  }
  return shell;
}

export function coralCay():Island {
  const {x,z}=sites.reef,model=new Studio('bellflower-cay',x,z),p=model.pen,land=model.land;
  const call=new Chimes(),rand=seed(217);
  // Shallow sandbar with a tide pool in the notch of the crescent.
  for(let u=-12;u<=10;u++)for(let v=-10;v<=9;v++){
    const outer=Math.hypot((u+2.8)/8.1,(v+.52)/7.77)+.08*Math.sin(v*1.31+u);
    const notch=Math.hypot((u-2)/7.2,(v-1)/5.4);
    const spur=Math.hypot((u+5.8)/3.72,(v+3.25)/3.85)+Math.sin(u*v)*.1;
    if(outer>1.23)continue;
    const beach=outer<1&&notch>.92;
    const top=beach?(notch>1.08&&outer<.88?.42:0):-1.46-Math.min(1,Math.max(0,outer-.32))*.92;
    land.add(u,v,-2.58,top-.27,'#c3956c');
    land.add(u,v,top-.27,top,rand()<.25?'#e0b982':'#f5d691');
    if(spur<1.01 && !(u>=-3 && (v===-3||v===-4))){
      const h=spur>.85?1.67:spur>.66?2.28:4.5;
      for(let k=top;k<h-.24;k+=.89)land.add(u,v,k,Math.min(h-.24,k+.89),['#975743','#ac7352','#c38151'][Math.floor(rand()*3)]);
      land.add(u,v,h-.24,h,rand()<.5?'#689644':'#86a945');
    }
  }
  for(const [a,b,h,r] of [[-7,-4,1.12,3.5],[-5,-4,.94,1.38],[-9,1,.89,.21],[-7,4.8,.76,-.97],[-2,-6,.75,-.3]]){
    palm(p,a,land.at(a,b),b,h,r);
  }
  // A spring running down the seaward face.
  p.box(-4.55,4.46,-3.44,1.92,.22,1.86,'#36adae');
  falls(p,-3.39,4.57,-3.47,-.84,1.76,Math.PI/2);
  for(const [u,v,s] of [[-9,6,1.6],[-8,7,1.2],[-10,5,.96],[7.8,6.5,1.4],[7,6,.86],[6,-5,1.36],[7,-5,1.89],[7,-6,1.06],[9,3,1.4],[-11,-1,1.32]]){
    coral(p,u,v,s,rand()<.54);
    p.box(u,-1.17,v,1.28,.59,1.29,'#b3937e');
  }
  for(let i=0;i<154;i++){
    const u=Math.floor(rand()*17)-11, v=Math.floor(rand()*17)-9;
    const h=land.at(u,v),a=u+.7*rand()-.35,b=v+.7*rand()-.35;
    if(h>1.5) {
      if(i%5===0)flowers(p,a,h,b,'#ff6237',.86);
      else for(let k=0;k<3;k++)p.box(a+k*.14-.14,h+.15,b,.127,.26+rand()*.45,.14,
        ['#206345','#379043','#89be40'][k],0,0,.55-k*.55);
    }else if(h>=0){
      p.box(a,h+.043,b,.14+rand()*.18,.102,.127,i%3?'#f8e2b8':'#d89763');
      if(i%7===0)for(let j=0;j<5;j++){
        const q=j*tau/5;
        p.box(a+.21*Math.sin(q),h+.047,b+.21*Math.cos(q),.123,.082,.36,'#e95927',q);
      }
    }
  }
  for(let i=0;i<13;i++) {
    const bubble=p.part();
    bubble.light(0,0,0,.087,.09,.09,'#c8fff4');
    bubble.animate(t=>{
      const f=(t*.44+i*.497)%1;
      bubble.position.set(-2.35+Math.sin(t+i*3.14)*.65,-.74+f*1.81,-3.32+Math.cos(i*2.13+t)*.64);
      bubble.scale.setScalar(.12+Math.sin(Math.PI*f));
    });
  }
  const hut=p.part(-4.55,1.12,2.52,.32);
  const wood='#804734';
  for(const a of [-1,1])for(const b of [-1,1]){
    hut.box(a*1.75,-.44,b*1.29,.22,3.65,.22,wood);
    hut.box(a*1.34,1.24,b*.97,.16,2.53,.16,wood);
  }
  for(let i=0;i<12;i++)hut.box(0,0,-1.75+i*.308,4.16,.17,.295,i%2?'#ba7d49':'#b17348');
  hut.box(0,1.18,-.93,2.6,2.1,.11,'#327276');
  hut.box(-1.27,1.12,0,.11,2.06,1.94,'#38989a');
  for(let j=0;j<10;j++)hut.box(-1.77+j*.396,2.5,0,.393,.18,2.94,j%2?'#da4b2d':'#faca8d',0,.21);
  hut.box(0,.61,.57,2.71,1.03,.53,'#894431');
  hut.box(0,1.17,.57,2.9,.11,.84,'#da9650');
  for(let j=0;j<5;j++) {
    hut.box(.26+j*.21,1.43,.5,.16,.39,.16,j%2?'#38b6be':'#87d9be');
    hut.box(.26+j*.21,1.68,.5,.09,.15,.09,'#cb9753');
  }
  hut.box(-1.28,2.79,-.93,.097,2.62,.1,wood);
  flag(hut,-1.28,4.02,-.93,1.31,'#ff5133','#fff4ce');
  lantern(hut,1.34,1.89,1.15,.75);
  const diver=villager(hut,'diver',-.31,.09,1.33,.23);
  for(let i=0;i<6;i++)hut.box(-.44,-.14-i*.145,1.96+i*.33,1.1,.16,.35,wood);
  const notes=[[-2.8,9.41],[1.23,8.21],[5.26,7.58]].map(([a,b],i)=>{
    const buoy=p.part(a,-.84,b),dye=['#f4672d','#00ad9f','#ffc038'][i];
    buoy.box(0,.06,0,1.28,.33,1.28,'#5a3432');
    buoy.box(0,.27,0,1.18,.21,1.18,dye);
    buoy.box(0,.63,0,.24,.92,.24,'#96593d');
    buoy.box(0,1.18,0,.61,.84,.61,dye);
    buoy.box(0,.82,0,.86,.18,.86,'#e38c34');
    buoy.light(0,1.05,0,.62,.137,.62,'#fff0af');
    const pearl=buoy.part(0,1.9,0);
    pearl.light(0,0,0,.42,.42,.42,'#fff795',0,.62,.71);
    pearl.halo(0,0,0,3.42,'#ffaf38');
    pearl.animate(t=>{pearl.scale.setScalar(call.has(i)?1+call.pulse(t,i):.001);pearl.rotation.y=t;});
    buoy.animate(t=>{buoy.position.y=-.83+.111*Math.sin(2*t+i)-.33*call.pulse(t,i);buoy.rotation.z=.09*Math.cos(t*1.8+i)+.61*call.pulse(t,i);});
    return buoy;
  });
  const guardian=tideback(p,call);
  reefLife(p);
  model.pool(-3,3.2,3,6,'#ff9a39',4.3);
  model.pool(-3,3,-3.75,6,'#20ecea',2.6);
  model.pool(4.64,2.5,2.92,6,'#57f1ff',2.6);
  // Expanding rings at the waterline when a bell is touched.
  for(const [i,note] of notes.entries()) {
    const ring=p.part(note.position.x,-.647,note.position.z);
    for(let j=0;j<19;j++){
      const a=j*tau/19;
      ring.light(Math.cos(a),0,Math.sin(a),.062,.032,.19,'#aafff2',-a);
    }
    ring.animate(t=>{
      const u=t-call.struck[i];
      ring.scale.setScalar(u>=0&&u<=1.5?.49+1.57*u:.001);
      ring.position.y=-.647+.05*Math.sin(u*Math.PI/1.5);
    });
  }
  return {model:model.finish(),residents:[diver],guardian,chimes:call,notes};
}
