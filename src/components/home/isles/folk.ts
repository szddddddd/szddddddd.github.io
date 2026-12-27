import type { Joint, Paint } from './studio';
import { lantern } from './plants';

const costumes={
  miller:['#e2ac49','#2d6870','#994e34','#f8ebc0'],
  keeper:['#cc4931','#223e53','#e3cfac','#ffb439'],
  diver:['#238a86','#213853','#412336','#ff9741'],
  smith:['#643046','#27213a','#30344d','#ed602f'],
  sage:['#5454a3','#22376b','#dcdaf8','#82ece1'],
  scribe:['#2e7a82','#211d36','#4c2434','#d4ae79'],
} as const;
export type Role=keyof typeof costumes;
export type Resident={role:Role; feet:Joint; greeting:number};

export function villager(p:Joint,role:Role,x:number,y:number,z:number,yaw=0) {
  const feet=p.part(x,y,z,yaw);
  const person:Resident={role,feet,greeting:-20};
  const [coat,boots,hair,trim]=costumes[role];
  const dark='#422f35', skin=role==='smith'||role==='diver'?'#b96a49':'#edb080';
  const phase=(x+z)*.58;
  const body=feet.part(0,.54,0);
  body.animate(t=>{
    const dt=t-person.greeting;
    body.rotation.y=.105*Math.sin(t*.8+phase);
    body.position.y=.54+.018*Math.sin(t*2.5+phase)+(dt>=0&&dt<.6?.13*Math.sin(dt*Math.PI/.6):0);
  });
  body.box(0,.36,0,.64,.72,.43,coat);
  body.box(0,.11,.01,.69,.13,.47,boots);
  body.box(.04,.12,.26,.13,.12,.04,'#f2b64b');
  body.box(0,.69,0,.73,.16,.5,trim);
  body.box(.15,.49,.24,.13,.36,.095,trim);
  for(let i=0;i<3;i++)body.box(-.08,.26+i*.13,.23,.057,.06,.04,'#f7cb73');
  const head=body.part(0,1.04,.02);
  head.animate(t=>{
    head.rotation.y=.32*Math.sin(t*.81+phase);
    head.rotation.x=.07+.075*Math.sin(t*1.58+phase);
  });
  head.box(0,0,0,.65,.59,.52,skin);
  head.box(0,.18,-.13,.72,.48,.45,hair);
  head.box(-.065,.261,.16,.64,.17,.29,hair);
  head.box(.11,.18,.25,.17,.18,.1,hair);
  const eyes=head.part();
  eyes.animate(t=>eyes.scale.y=(t+Math.abs(phase))%4.7<.15?.12:1);
  for(const side of [-1,1]){
    feet.box(side*.17,.35,0,.236,.42,.27,boots);
    feet.box(side*.17,.103,.057,.27,.21,.41,dark);
    head.box(side*.317,.09,-.067,.092,.36,.47,hair);
    eyes.box(side*.155,0,.27,.072,.107,.03,'#202137');
    head.box(side*.228,-.088,.268,.11,.064,.024,'#ee886a');
    const arm=body.part(side*.396,.6,0);
    arm.box(0,-.16,0,.208,.349,.304,coat);
    arm.box(0,-.365,0,.21,.11,.294,trim);
    arm.box(0,-.504,0,.17,.19,.21,skin);
    arm.animate(t=>{
      const dt=t-person.greeting;
      if(side>0){
        const wave=dt>=0&&dt<2?Math.sin(dt*Math.PI/2):0;
        arm.rotation.z=.1+wave*(2.5+.45*Math.sin(dt*14));
        arm.rotation.x=-.22+.17*Math.sin(t*2+phase);
      } else {
        arm.rotation.x=role==='smith'?-1.34+.76*Math.sin(t*3):-.88+.15*Math.sin(t*2.3);
      }
    });
    if(side<0) {
      const palm=arm.part(0,-.51,.04);
      if(role==='keeper'||role==='scribe'){
        palm.animate(()=>palm.rotation.x=-arm.rotation.x);
        palm.box(0,-.07,.04,.06,.22,.06,dark);
        lantern(palm,0,-.38,.04,.55,role==='keeper');
      }else if(role==='smith'){
        palm.box(0,0,.22,.083,.09,.95,'#85412f');
        palm.box(0,0,.68,.53,.27,.32,'#465171');
        palm.box(0,0,.68,.11,.33,.35,'#e8a13a');
      }else if(role==='miller'){
        palm.box(0,0,.28,.087,.09,1.05,'#a76733');
        for(let i=0;i<5;i++)palm.box((i%2-.5)*.12,0,.6+i*.11,.14,.14,.18,'#efb634');
      }else if(role==='sage'){
        palm.box(0,0,.27,.073,.073,1.43,'#d4a755');
        palm.light(0,0,1,.245,.24,.26,'#61fbfc',0,0,.785);
        palm.halo(0,0,1,1.2,'#4de9f4');
      }
    }
  }
  if(role==='miller'){
    head.box(0,.34,0,1.19,.11,.98,'#ffc052');
    head.box(0,.53,0,.71,.34,.64,'#efb449');
    head.box(0,.45,0,.77,.09,.7,'#c74329');
    body.box(0,.37,-.32,.51,.59,.28,'#774639');
  }else if(role==='keeper'){
    head.box(0,.362,0,.83,.22,.74,'#edaa2b');
    head.box(0,.285,.27,.93,.085,.53,'#ffbb3e');
    head.box(0,-.207,.224,.54,.195,.175,hair);
    head.box(0,-.327,.18,.35,.094,.145,hair);
  }else if(role==='diver'){
    for(const [h,w] of [[-.34,.73],[-.19,.91],[.07,1.02],[.33,.94],[.49,.69]])head.box(0,h,-.014,w,.26,w*.81,'#bd6b2c');
    head.box(0,0,.391,.78,.68,.134,'#f1b355');
    head.box(0,0,.455,.64,.56,.063,'#104361');
    head.box(-.12,.129,.49,.27,.11,.04,'#7bcbd0');
    for(const i of [-1,1]){
      head.box(i*.207,0,.501,.045,.56,.06,'#cd8032');
      body.box(i*.18,.42,-.38,.26,.86,.27,'#ba6136');
    }
  }else if(role==='sage'){
    head.box(0,.3,0,1.18,.1,.94,boots);
    for(let j=0;j<5;j++)head.box(.05*j,.438+.154*j,0,.78-.13*j,.18,.71-.11*j,coat);
    head.light(.33,1,0,.165,.18,.19,'#ffcd64');
    body.box(0,.06,-.29,.74,1.01,.15,'#313a82',0,-.16);
    for(const i of [-1,1])head.box(i*.31,-.2,.058,.139,.63,.29,hair);
  }else if(role==='smith'){
    head.box(0,.27,.134,.77,.142,.43,dark);
    for(const i of [-1,1]){
      head.box(i*.17,.27,.35,.26,.236,.16,'#c68b46');
      head.light(i*.17,.27,.443,.171,.141,.031,'#ef7640');
    }
    body.box(0,.17,.261,.52,.7,.05,'#6c3831');
  }else {
    head.box(0,.36,0,.79,.21,.71,coat);
    head.box(-.15,.527,0,.46,.15,.5,trim);
    for(const i of [-1,1])head.box(i*.155,-.025,.293,.225,.108,.027,'#89ded3');
    body.box(.06,.41,-.36,.62,.79,.32,'#8a4537');
    body.box(0,.67,-.59,.77,.2,.16,'#edd192');
  }
  return person;
}

export function flag(p:Joint,x:number,y:number,z:number,length:number,color:Paint,trim:Paint) {
  const mast=p.part(x,y,z);
  mast.box(0,0,0,.08,.58,.08,'#69443b');
  mast.box(0,.32,0,.15,.15,.15,'#f7bd4b');
  for(let i=0;i<6;i++){
    const tail=mast.part((.5+i)*length/6,0,0);
    tail.box(0,-.02,0,length/6+.02,i===5?.25:.42,.058,i===1?trim:color);
    tail.animate(t=>{
      tail.position.z=.026*i*Math.sin(t*3-i*.6);
      tail.position.y=.012*i*Math.sin(t*3-i*.6);
    });
  }
}
