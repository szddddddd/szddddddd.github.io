import { type Joint, Studio, seed, tau } from './studio';
import type { View } from './chart';

export const channel:View={x:6,y:.25,z:-40,angle:.71,height:54,v:9.4,h:14};

function ray(parent:Joint,x:number,z:number,size:number,phase:number,visit:{time:number}) {
  const manta=parent.part(x,-.72,z);
  const dark='#122c50',blue='#174779',wings='#208baa',white='#aff8f6';
  manta.scale.setScalar(size);
  manta.animate(t=>{
    const a=.34*t+phase*.32;
    const f=t-visit.time-phase*.32;
    const rise=f>=0&&f<2.6?Math.sin(f*Math.PI/2.6):0;
    manta.position.set(x+3.39*Math.sin(a),-.69+.28*Math.sin(1.87*t+phase)+rise*2.16,z+2.17*Math.sin(2*a));
    manta.rotation.set(.094*Math.sin(t*1.7)+.28*rise,Math.atan2(3.39*Math.cos(a),4.34*Math.cos(2*a)),.09*Math.sin(2*a)+rise*.64);
  });
  // Paired cephalic fins, pale underside and a trail of articulated vertebrae.
  manta.box(0,0,0,2.11,.64,3.22,dark);
  manta.box(0,.32,.22,1.42,.23,2.36,blue);
  manta.box(0,-.32,.27,1.59,.24,2.81,white);
  manta.box(0,-.05,-1.64,1.2,.36,.85,dark);
  manta.light(0,.455,.44,.44,.07,.42,'#77e6ef',.78);
  manta.light(0,.45,-.23,.25,.06,.24,'#fff8bf',.78);
  for(const d of [-1,1]){
    manta.box(d*.77,.064,1.86,.55,.4,.79,blue,d*.31);
    manta.box(d*.96,.18,2.22,.28,.32,.27,wings,d*.31);
    manta.box(d*.78,.323,1.19,.44,.24,.44,dark);
    manta.light(d*.84,.328,1.37,.19,.13,.16,'#fdec77');
    let pivot=manta.part(.86*d,0,.13);
    for(let i=0;i<6;i++){
      const wing=pivot.part(i===0?0:.53*d,0,-.27);
      const length=3.04-.418*i;
      wing.box(.287*d,0,0,.65,.63-.083*i,length,blue);
      wing.box(.263*d,.272-.037*i,.16,.594,.181,length*.61,i%3?blue:wings);
      wing.box(.32*d,-.22+.043*i,.064,.58,.133,length*.78,white);
      wing.light(.28*d,.381-.037*i,length*.25,.19,.067,.24,i%2?'#a4fffc':'#ffe48b');
      wing.animate(t=>wing.rotation.z=d*(.035+.187*Math.sin(t*2.97+phase-i*.53)));
      pivot=wing;
    }
  }
  let tail=manta.part(0,.065,-1.9);
  for(let k=0;k<9;k++){
    const seg=tail.part(0,0,k===0?0:-.45);
    seg.box(0,0,-.23,.275-k*.017,.185-k*.009,.48,k===0?blue:dark);
    seg.animate(t=>{
      seg.rotation.y=.106*Math.sin(t*2.82-k*.45+phase);
      seg.rotation.x=.045*Math.sin(t*2-k*.41);
    });
    if(k===8)seg.light(0,0,-.54,.171,.14,.357,'#81e6fa');
    tail=seg;
  }
  return manta;
}

function shoal(p:Joint,x:number,z:number,rx:number,rz:number,phase:number,count:number) {
  for(let k=0;k<count;k++){
    const fish=p.part();
    const gold=k%3===0;
    fish.box(0,0,0,.18,.34,.73,gold?'#ef7931':'#058a97');
    fish.light(0,.056,.028,.19,.29,.12,gold?'#ffd465':'#3ecde7');
    fish.box(0,.16,0,.15,.145,.34,'#1d465b');
    const tail=fish.part(0,0,-.33);
    tail.box(0,0,-.093,.099,.3,.21,gold?'#ec452a':'#1e5267');
    tail.animate(t=>tail.rotation.y=.64*Math.sin(10*t+k));
    fish.animate(t=>{
      const a=.394*t+phase+k*.167,dx=rx+.63*(k%3),dz=rz+.46*(k%4);
      const hop=k%3===1?Math.max(0,Math.cos(t*1.9+phase-k*.55))**8:0;
      fish.position.set(x+dx*Math.cos(a),-1.22-.09*(k%2)+1.06*hop,z+dz*Math.sin(a));
      fish.rotation.y=Math.atan2(-dx*Math.sin(a),dz*Math.cos(a));
      fish.rotation.x=hop*Math.sin(t*1.9+phase-k*.55)*2.78;
      fish.scale.setScalar(.64+.14*(k%4));
    });
  }
}

function jelly(p:Joint,x:number,z:number,s:number,phase:number) {
  const body=p.part(x,-.69,z);
  const tone=phase>3?'#9b5ff0':'#fc68a0',edge=phase>3?'#c0b5ff':'#ffbc98';
  body.box(0,.26,0,1.01,.56,.79,tone);
  body.box(0,.26,0,.79,.52,1.01,tone);
  body.light(0,.59,0,.68,.21,.63,edge);
  body.light(-.13,.7,.061,.19,.06,.21,'#f3fffc');
  for(let k=0;k<7;k++) {
    const a=k*tau/7;
    const tendril=body.part(Math.cos(a)*.4,.06,Math.sin(a)*.4,-a);
    tendril.light(0,0,0,.27,.13,.38,edge);
    tendril.light(0,-.41,0,.094,.8,.111,tone);
    tendril.animate(t=>tendril.rotation.z=.22+.29*Math.sin(t*2.53+phase));
  }
  body.halo(0,.33,0,2.6,tone);
  body.animate(t=>{
    const f=t*2.53+phase;
    const pulse=.092*Math.sin(f);
    body.position.set(x+.52*Math.sin(.53*t+phase),-.98+.119*Math.cos(f),z+.55*Math.cos(.51*t+phase));
    body.scale.set(s*(1+pulse),s*(1-1.98*pulse),s*(1+pulse));
  });
}

export function reefLife(p:Joint) {
  shoal(p,0,0,10.8,10.37,2.37,9);
  shoal(p,0,0,11.57,10.94,-.91,6);
  for(const [x,z,s,phase] of [[-9,7,.83,3.6],[-11,5,1.1,2.7],[-11.8,7,.7,1],[9,5,.77,.45],[10.64,4,.87,4.5]])
    jelly(p,x,z,s,phase);
}

export function migration() {
  const model=new Studio('manta-channel',channel.x,channel.z);
  const p=model.pen,random=seed(884),visit={time:-99};
  const lead=ray(p,0,0,1,0,visit);
  ray(p,-5.7,-3.1,.51,1.16,visit);
  ray(p,4.64,-5,.45,2.27,visit);
  shoal(p,0,0,7.1,5.7,.04,11);
  for(let k=0;k<32;k++) {
    const a=k*2.4,r=3.71+random()*5.8,glint=p.part(Math.cos(a)*r,-.71,Math.sin(a)*r);
    glint.light(0,0,0,.35,.061,.135,k%2?'#8cfff3':'#81c8ea');
    glint.animate((t,n)=>{
      const f=(t*.41+k*.618)%1;
      glint.scale.setScalar(.001+(.39+.84*n)*Math.sin(f*Math.PI));
      glint.position.y=-.72+Math.sin(f*Math.PI)*n*.45;
    });
  }
  model.pool(0,1,0,10,'#418efb',2.56);
  model.finish();
  model.root.children.forEach(o=>o.castShadow=false);
  return {model,lead,breach(t:number){visit.time=t;}};
}
