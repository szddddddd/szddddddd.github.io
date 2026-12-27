import { type Joint, type Paint, seed, tau } from './studio';

export function fir(p:Joint,x:number,y:number,z:number,height:number,blue=false) {
  const tree=p.part(x,y,z);
  tree.scale.setScalar(height/4);
  tree.box(0,.99,0,.34,2,.32,'#60413a');
  const leaves=blue?['#183651','#1f5462','#367681','#599892','#a8d5c4']:
    ['#1b4b43','#276854','#3e8059','#609758','#9bb962'];
  for(let j=0;j<4;j++){
    const w=1.95-j*.38,h=1.03+j*.76;
    tree.box(0,h,0,w,.38,w*.68,leaves[j]);
    tree.box(0,h+.04,0,w*.68,.41,w,leaves[j]);
    tree.box(0,h+.41,0,w*.78,.45,w*.78,leaves[j+1]);
    if(j<3)tree.box(w*.22,h+.26,w*.35,w*.34,.22,w*.29,leaves[j+1]);
  }
  tree.box(0,3.95,0,.25,.38,.25,leaves[4]);
}

export function lantern(p:Joint,x:number,y:number,z:number,size=1,warm=true) {
  const lamp=p.part(x,y,z);
  lamp.scale.setScalar(size);
  lamp.box(0,.34,0,.53,.13,.53,'#573532');
  lamp.box(0,.45,0,.26,.12,.26,'#b67737');
  lamp.box(0,-.34,0,.45,.13,.45,'#71352b');
  lamp.light(0,0,0,.41,.57,.41,warm?'#ffbc56':'#47eee4');
  lamp.light(0,0,0,.43,.18,.43,warm?'#fff3ae':'#dcffed');
  lamp.halo(0,0,0,2.9,warm?'#ff7d25':'#37f7ef');
  lamp.box(0,-.57,0,.087,.32,.087,'#a63d29');
}

export function flowers(p:Joint,x:number,y:number,z:number,dye:Paint,size=1) {
  const patch=p.part(x,y,z);
  patch.scale.setScalar(size);
  for(let i=0;i<3;i++){
    const dx=(i-1)*.235,dz=i===1?.2:0,height=.26+i*.08;
    patch.box(dx,height/2,dz,.095,height,.1,i===1?'#4a8050':'#6c933d');
    patch.box(dx+.06,.15,dz,.18,.1,.14,'#a6bd58');
    patch.box(dx,height,dz,.18,.165,.19,dye);
  }
}

export function plum(p:Joint,x:number,y:number,z:number,size:number,phase:number,autumn=false) {
  const trunk=p.part(x,y,z,phase);
  trunk.scale.setScalar(size);
  const rand=seed(Math.floor(phase*90+287));
  const petal=autumn?['#a13a24','#ca5826','#ed8731','#ffb538','#ffd968']:
    ['#a44156','#ce6173','#ef8391','#f8a5aa','#ffcfbe'];
  for(let i=0;i<5;i++)trunk.box(i>.5?-.13:0,.32+i*.53,0,.69-i*.045,.68,.63-i*.04,'#613834');
  for(let j=0;j<4;j++){
    const a=1.53*j+.25;
    const b=trunk.part(-.08,1.29+j*.42,0,a);
    const len=j<3?1.7:.55;
    b.beam([0,0,0],[len,1.57,0],.29,'#693f38');
    b.box(len,1.52,0,.34,1.02,.35,'#683935');
    b.beam([len*.8,1,0],[len+.05,1.51,.83],.2,'#543339');
    // Several offset, flat-topped clouds of blossom with lit upper edges.
    for(let k=0;k<3;k++) {
      const ox=len+(k===0?0:k===1?-.63:.63), oz=k===0?-.32:.57;
      const h=2+(k===0?.37:rand()*.18);
      b.box(ox,h-.3,oz,1.34,.43,1.36,petal[1]);
      b.box(ox,h,oz,1.62,.43,1.14,petal[2]);
      b.box(ox,h+.12,oz,1.21,.45,1.58,petal[2]);
      b.box(ox,h+.4,oz,1.29,.31,1.18,petal[3]);
      b.box(ox+.18,h+.58,oz-.18,.72,.18,.77,petal[4]);
      for(let i=0;i<4;i++){
        const angle=rand()*tau;
        b.box(ox+.72*Math.cos(angle),h+rand()*.66-.23,oz+.68*Math.sin(angle),.37,.38,.35,petal[1+Math.floor(rand()*4)]);
      }
    }
  }
  for(let i=0;i<9;i++) {
    const flake=trunk.part(), a=rand()*tau;
    flake.box(0,0,0,.14,.036,.12,petal[3+i%2]);
    flake.animate(t=>{
      const f=(t*.17+i/9)%1;
      flake.position.set(Math.cos(a)*2+Math.sin(t+a)*.37+f,3.3-3.2*f,Math.sin(a)*2+Math.cos(t+i)*.31);
      flake.rotation.set(t+i,t*.7,a+t*.82);
      flake.scale.setScalar(.02+Math.sin(f*Math.PI));
    });
  }
}

export function falls(p:Joint,x:number,y:number,z:number,bottom:number,width:number,yaw=0) {
  if (y<=bottom) return;
  const water=p.part(x,y,z,yaw),h=y-bottom;
  const n=Math.ceil(width/.32),w=width/n;
  for(let i=0;i<n;i++){
    const dx=(i+.5)*w-width/2, dz=.05*(i%3);
    water.box(dx,-h/2,dz,w+.01,h,.32,['#3899ae','#65caca','#3aa5bd','#6ed2d4'][i%4]);
    water.box(dx,-.075,dz-.35,w+.01,.18,.91,'#87e2dc');
    water.box(dx,-h+.09,.32+dz,w+.16,.23,.62+dz,'#a9f4ea');
    const stripe=water.part(dx,0,dz+.178);
    stripe.light(0,0,0,w*.73,.68,.028,i%2?'#a2eee6':'#69d6e0');
    stripe.animate(t=>{
      const f=(i*.618+t*1.76/Math.sqrt(h))%1;
      stripe.position.y=-f*f*(h-.62)-.31;
      stripe.scale.y=.05+Math.sin(f*Math.PI);
    });
    const spray=water.part(dx,0,.4);
    spray.light(0,0,0,.17,.18,.23,'#c8fff8');
    spray.animate(t=>{
      const f=(i*.81+t*1.43)%1;
      spray.position.y=-h+.51*Math.sin(f*Math.PI);
      spray.position.z=.29+f*.85;
      spray.scale.setScalar(1-f*.97);
    });
  }
}
