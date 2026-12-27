import * as THREE from 'three';
import { Chimes, type Island } from './chart';
import { fire, cinders, arch, chain, brass, iron, rock } from './forge';
import { type Joint, Studio, tau, seed } from './studio';
import { villager } from './folk';
import { lantern } from './plants';

const coal='#312333',bronze='#9b5538',gold='#ed9b3c',flame='#ff5717';

function warden(parent:Joint,call:Chimes){
  const giant=parent.part(.24,1.83,-1.16,.18);
  const torso=giant.part(0,2.68,0);
  torso.animate(t=>{
    const f=call.rise(t);
    torso.position.y=2.16+f*.68+Math.sin(2*t)*.09+call.pulse(t,1)*.27;
    torso.rotation.x=.27-f*.32+.041*Math.sin(t*1.9);
  });
  // Two immense riveted greaves, with meniscus-shaped iron toes.
  for(const d of [-1,1]){
    const foot=giant.part(d*1.04,0,0,d*.19);
    foot.box(0,1.47,0,1.27,2.83,1.51,iron);
    foot.box(0,.46,.31,1.62,.91,2.19,rock[2]);
    foot.box(0,.61,1.07,1.69,.2,.78,bronze);
    foot.box(0,.19,.32,1.76,.26,2.29,coal);
    for(let k=0;k<3;k++)foot.box((k-1)*.51,.33,1.36,.43,.49,.43,rock[4]);
    foot.box(0,1.36,.34,1.56,.91,1.36,rock[3]);
    foot.box(0,1.58,1.07,1.37,.19,.24,brass);
    foot.light(0,1.34,1.05,.66,.165,.13,flame);
    foot.box(0,1.92,0,1.31,.2,1.55,bronze);
  }
  torso.box(0,1.18,0,3.91,2.84,2.55,iron);
  torso.box(0,.5,0,3.54,1.35,2.71,rock[1]);
  torso.box(0,2.16,0,4.32,1.21,2.76,rock[3]);
  for(const d of [-1,1]) {
    for(let j=0;j<4;j++){
      torso.box(d*(1.45+j*.142),.38+j*.51,1.33,.62,.49,.37,rock[2+j]);
      torso.box(d*(1.56+j*.142),.38+j*.51,1.54,.178,.131,.17,brass);
    }
    const chimney=torso.part(d*1.46,2.84,-.93);
    chimney.rotation.z=-d*.19;
    chimney.box(0,.39,0,.76,2.34,.78,bronze);
    for(let i=0;i<4;i++)chimney.box(0,.12+i*.47,0,.88,.23,.88,iron);
    chimney.light(0,1.63,0,.55,.15,.57,flame);
    cinders(chimney,0,1.67,0,.29,7);
    // Arms are hung on the two upper chains. Each unlocked shackle
    // retracts independently, and the hands come down out of phase.
    const arm=torso.part(d*2.38,1.93,.18);
    arm.animate(t=>{
      const strike=call.pulse(t,d>0?2:0,1.23);
      arm.rotation.x=-.13-.26*Math.sin(1.87*t+d)-strike*.94-call.rise(t)*.39;
      arm.rotation.z=d*(.18+strike*.47+call.pulse(t,undefined,2.36)*.48);
    });
    arm.box(0,0,0,1.7,1.66,2.12,bronze);
    arm.box(0,.333,0,1.88,1.13,2.33,rock[4]);
    arm.box(0,.956,0,1.35,.21,1.64,brass);
    arm.box(0,.22,1.23,1.21,.44,.27,iron);
    for(let i=0;i<3;i++)arm.light((i-1)*.29,.245,1.39,.145,.239,.11,flame);
    arm.box(0,-1.17,0,.96,1.36,1.33,iron);
    arm.light(0,-1.19,0,1.03,.21,1.41,flame);
    const fist=arm.part(0,-1.74,.15);
    fist.rotation.x=-.45;
    fist.box(0,-.24,0,1.81,1.41,1.91,rock[2]);
    fist.box(0,.18,0,1.93,.355,2.07,brass);
    fist.box(0,.22,0,2.02,.16,2.11,coal);
    for(let j=0;j<3;j++) {
      fist.box((j-1)*.588,-.96,.18,.511,.89,1.64,rock[4]);
      fist.box((j-1)*.588,-.91,.99,.476,.16,.185,bronze);
    }
    fist.box(-d*.91,-.47,.768,.54,.74,.65,rock[3]);
  }
  // Hinged furnace doors, with an incandescent crucible inside.
  torso.box(0,1.22,1.49,2.48,2.18,.32,bronze);
  torso.box(0,1.22,1.66,2.22,1.97,.16,coal);
  torso.light(0,1.17,1.75,1.94,1.74,.12,'#e43212');
  torso.light(0,1.19,1.831,1.12,1.12,.071,'#ffbc41',0,0,.7854);
  torso.light(0,1.19,1.89,.57,.57,.07,'#fff5a0',0,0,.7854);
  for(const d of [-1,1]){
    const hatch=torso.part(d*1.06,1.18,1.96);
    hatch.animate(t=>hatch.rotation.y=d*(.074+call.rise(t)*1.21+call.pulse(t,1)*.25));
    for(let k=0;k<3;k++)hatch.box(-d*(.14+k*.34),0,0,.164,1.88,.18,iron);
    for(const j of [-1,1])hatch.box(-d*.51,j*.84,.02,1.11,.21,.215,bronze);
  }
  torso.halo(0,1.19,2.09,4.95,'#ff3b0b');
  const head=torso.part(0,3.21,.55);
  head.animate(t=>{
    head.rotation.y=.22*Math.sin(t*.92);
    head.rotation.x=.26-.37*call.rise(t);
  });
  head.box(0,.23,0,2.55,1.63,1.93,iron);
  head.box(0,.886,0,2.68,.56,2.13,rock[3]);
  head.box(0,1.31,0,1.78,.34,1.83,rock[4]);
  head.box(0,-.35,.68,2.03,.48,.96,bronze);
  head.light(0,.29,1.021,2.15,.295,.19,'#ff8a13');
  head.box(0,.62,1.04,2.83,.23,.42,brass);
  head.box(0,.26,1.22,.27,1.19,.28,rock[5]);
  for(let j=-2;j<=2;j++)head.box(.31*j,-.31,1.19,.17,.48,.24,iron);
  for(const d of [-1,1]) {
    head.box(d*1.22,.29,.88,.39,1.42,.63,rock[3]);
    for(let k=0;k<4;k++)head.box(d*(1.35+k*.24),.85+k*.32,.09,.64-k*.115,.61,.69-k*.1,k===3?gold:brass);
    head.light(d*.68,.27,1.115,.47,.23,.14,'#fff590');
  }
  return torso;
}

export function makeVault():Island {
  const m=new Studio('sunken-vault'),p=m.pen,land=m.land,call=new Chimes();
  const rand=seed(213);
  // Cross section of an excavated hall. Broken perimeter bricks give
  // the slice an irregular silhouette when seen against the abyss.
  for(let x=-11;x<=11;x++)for(let z=-8;z<=8;z++){
    const d=Math.max(Math.abs(x)/11,Math.abs(z)/8)+rand()*.113;
    if(d>1.047||Math.abs(x)+Math.abs(z)>16)continue;
    const trench=Math.abs(x)===5&&z<=3;
    const top=trench?-.61:d>.96?.18-Math.floor(rand()*3)*.42:Math.abs(x)<=4&&z<=2&&z>=-4?1.8: .72;
    const base=-2.09-Math.floor(rand()*4)*.47;
    for(let k=base;k<top-.18;k+=.66)land.add(x,z,k,Math.min(k+.66,top-.18),rock[Math.floor(rand()*3)]);
    land.add(x,z,top-.18,top,rock[2+Math.floor(rand()*3)]);
    if(trench)p.light(x,top+.09,z,.99,.13,.99,z%2?'#fc4415':'#ff6717');
    if(d>.92 && rand()<.27)p.box(x,base-.33,z,.73,.91,.75,rock[0]);
  }
  for(let i=0;i<7;i++){
    p.box(0,1.58-i*.151,2.68+i*.36,5.11,.255,.37,rock[3]);
    p.box(0,1.72-i*.151,2.68+i*.36,5.14,.077,.366,rock[5]);
  }
  for(let j=-1;j<=1;j++){
    const alcove=p.part(j*5.24,.71,-5.33);
    arch(alcove,4.29,7.24,1.04,rock[4],.73);
    alcove.box(0,7.75,0,5.21,.89,1.31,rock[2]);
    alcove.box(0,8.21,0,5.23,.21,1.45,rock[5]);
    for(const d of [-1,1]){
      for(let k=0;k<7;k++){
        alcove.box(d*2.55,.61+k*.78,0,.94,.73,1.22,rock[k%3+2]);
        alcove.box(d*2.55,.63+k*.78,.631,.41,.17,.095,k%2?brass:iron);
      }
      alcove.box(d*2.56,5.3,0,1.27,.21,1.55,brass);
    }
    if(j===0)continue;
    for(let k=0;k<7;k++)alcove.box((k-3)*.544,3.16,0,.155,6.47,.17,iron);
    for(let k=1;k<4;k++)alcove.box(0,k*1.5,0,4.3,.155,.16,iron);
    const hanging=alcove.part(-j*.47,6.7,.69);
    hanging.animate(t=>hanging.rotation.z=.087*Math.sin(t*1.66+j));
    chain(hanging,[0,0,0],[0,-2,0],7,0);
    lantern(hanging,0,-2.48,0,1.29,false);
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const pier=p.part(d*8.9,.71,-4+j*3.67);
      const count=7-j*2;
      for(let i=0;i<count;i++)pier.box(0,i*.86+.42,0,1.17,.83,1.22,rock[3+i%2],i%2*.11);
      pier.box(0,count*.86,0,1.53,.23,1.55,rock[5]);
      fire(pier,0,count*.86+.43,0,1.17,j!==1);
    }
    const hanging=p.part(d*5.44,8.92,-5.12);
    chain(hanging,[0,0,0],[-d*2.64,-4.77,4.94],17,.5);
    hanging.animate(t=>{
      const i=d>0?2:0;
      const f=call.has(i)?Math.min(1,(t-call.struck[i])*1.44):0;
      hanging.rotation.x=.58*f+.015*Math.sin(t);
      hanging.scale.setScalar(1-.91*f);
    });
    fire(p,d*3.72,2.22,1.76,.86);
    cinders(p,d*5,.11,.7,1.12,16);
    for(let k=0;k<18;k++){
      const x=d*(6+Math.floor(rand()*3)),z=rand()*8-4;
      const h=.32+rand()*.74;
      p.box(x,.69+h*.5,z,.36,h,.38,'#307393',0,0,rand()-.5);
      p.light(x,.69+h,z,.234,.35,.29,'#46eee4');
    }
  }
  // A prison ledger and the last unburned books.
  const desk=p.part(-6.48,.72,3.6,.68);
  desk.box(0,.44,0,1.63,.78,.67,bronze);
  desk.box(0,.91,0,2.04,.15,.97,'#ad6843');
  for(let j=0;j<6;j++){
    desk.box(-.64,1+j*.12,0,.51,.112,.66,j%2?'#7f2321':'#246982',j*.09);
  }
  desk.box(.26,1.071,.1,.74,.12,.59,'#f4c894',-.29);
  const scribe=villager(p,'scribe',-7.26,land.at(-7,3),2.82,.79);
  const guardian=warden(p,call);
  const notes=[-1,0,1].map((d,i)=>{
    const altar=p.part(3.79*d,.72,5.84-.93*Math.abs(d));
    altar.box(0,.21,0,1.7,.41,1.61,iron);
    altar.box(0,.52,0,1.31,.34,1.23,rock[5]);
    altar.box(0,.74,0,1.58,.15,1.55,brass);
    const gem=altar.part(0,.97,0);
    gem.box(0,.16,0,.87,.86,.87,coal,.79);
    gem.light(0,.15,0,.91,.22,.91,flame,.79);
    gem.light(0,.64,0,.56,.56,.56,'#ff9121',.386,.61,.785);
    gem.halo(0,.64,0,2.66,flame);
    gem.animate(t=>{
      gem.rotation.y=t*.83+i;
      gem.position.y=.96-(call.has(i)?.87:0)+.34*call.pulse(t,i);
    });
    const sigil=altar.part(0,.84,0);
    sigil.light(0,0,0,1.27,.13,1.24,'#ffcc58');
    sigil.animate(()=>sigil.scale.setScalar(call.has(i)?1:.001));
    return altar;
  });
  // A shockwave travels outwards across the dais as the last lock opens.
  for(let i=0;i<28;i++){
    const a=tau*i/28,shard=p.part();
    shard.light(0,0,0,.17,.33,.18,i%2?'#ffdc4c':flame);
    shard.animate(t=>{
      const f=Math.min(1,Math.max(0,(t-call.finale)*.56));
      const r=1+f*7.6;
      shard.position.set(Math.cos(a)*r,1.76+2.46*Math.sin(f*Math.PI),Math.sin(a)*r);
      shard.scale.setScalar(f>=0&&f<1?.1+Math.sin(f*Math.PI):.001);
      shard.rotation.z=f*5+a;
    });
  }
  m.pool(1,4.7,1.13,8,'#ff500e',4.3);
  m.pool(-6.3,3.2,1.5,8,'#30e8d3',2.66);
  m.pool(5.71,4.2,-1.6,7.7,'#168cff',3.8);
  return {model:m.finish(),guardian,notes,residents:[scribe],chimes:call};
}

export function vaultRoom(model: Studio) {
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#101322');
  scene.userData.daylight=0;
  scene.userData.cellar=true;
  const light=new THREE.DirectionalLight('#9ebbef',2.38);
  light.position.set(-7,17,-4);
  light.castShadow=true;
  light.shadow.mapSize.set(1024,1024);
  light.shadow.normalBias=.019;
  Object.assign(light.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.2,far:53});
  light.shadow.camera.updateProjectionMatrix();
  scene.add(new THREE.HemisphereLight('#bcbaf2','#ff623c',.78),light,model.root);
  return {scene,dispose(){light.shadow.dispose();model.dispose();}};
}
