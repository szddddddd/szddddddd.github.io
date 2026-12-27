import { sites, type Island } from './chart';
import { brass, iron, edge, rock, arch, chain, fire, cinders } from './forge';
import { Studio, type Joint, seed, tau } from './studio';
import { flag, villager } from './folk';
import { fir } from './plants';

const red='#b92729', ochre='#ffbd60';

function tower(p:Joint,x:number,y:number,z:number,w:number,h:number,roof:boolean) {
  const shaft=p.part(x,y,z);
  shaft.box(0,h*.5,0,w,h,w,rock[2]);
  shaft.box(0,h*.46,0,w+.14,h*.91,w-.76,rock[3]);
  shaft.box(0,h*.46,0,w-.76,h*.91,w+.14,rock[3]);
  for(let i=0;i<4;i++) {
    const wall=shaft.part(0,0,0,i*Math.PI/2);
    wall.box(w/2-.22,h/2,w/2-.22,.62,h,.62,rock[4]);
    for(let j=0;j<6;j++)wall.box(w/2-.21,.32+h*j/6,w/2-.21,.69,.31,.69,rock[5]);
    for(let j=0;j<(h>5.3?2:1);j++) {
      const level=h-1.66-j*2.93;
      wall.box(0,level,w/2+.116,.65,1.56,.16,iron);
      wall.box(0,level+.83,w/2+.116,.37,.22,.16,iron);
      wall.light(0,level+.035,w/2+.216,.21,1.05,.079,j%2?'#f76f24':'#ffb44b');
      wall.box(0,level-.72,w/2+.19,.96,.18,.29,edge);
    }
    for(let j=0;j<3;j++)wall.box((j-1)*(w/2-.04),h-.12,w/2+.087,.32,.66,.45,rock[5]);
    if(!roof){
      for(let j=0;j<3;j++)wall.box((j-1)*(w/2-.13),h+.77,w/2,.59,.82,.57,rock[j+3]);
    }
  }
  shaft.box(0,.49,0,w+.45,.9,w+.45,rock[1]);
  shaft.box(0,h-.05,0,w+.34,.22,w+.34,iron);
  shaft.box(0,h+.19,0,w+.7,.38,w+.7,rock[5]);
  shaft.box(0,h+.42,0,w+.26,.15,w+.26,iron);
  if(roof) {
    for(let j=0;j<8;j++) {
      const span=w*(1.17-j*.14);
      shaft.box(0,h+.58+j*w*.153,0,span,w*.17,span,j%2?'#563045':'#75344b');
      if(j===0||j===5)shaft.box(0,h+.5+j*w*.153,0,span+.09,.115,span+.09,brass);
    }
    shaft.box(0,h+.78+w*1.21,0,.129,1.5,.129,iron);
    flag(shaft,0,h+1.29+w*1.21,0,1.64,red,'#eead54');
  } else fire(shaft,0,h+.75,0,.94);
}

function drape(p:Joint,x:number,y:number,z:number) {
  const cloth=p.part(x,y,z);
  cloth.box(0,0,0,1.37,.1,.12,brass);
  for(let i=0;i<8;i++) {
    const w=i<6?1.06:(8-i)*.41;
    const hem=cloth.part(0,-.16-i*.307,.059);
    hem.box(0,0,0,w,.322,.073,i%2?'#bd282a':'#a32133');
    for(const d of [-1,1])hem.box(d*(w/2-.05),0,.04,.06,.31,.031,ochre);
    if(i>1&&i<5)hem.box(0,0,.04,i===3?.38:.16,.31,.031,ochre);
    hem.animate(t=>hem.position.z=.091+.023*i*(1+.74*Math.sin(t*3-.5*i)));
  }
}

export function cinderKeep():Island {
  const {x,z}=sites.keep,m=new Studio('cinder-keep',x,z),land=m.land,p=m.pen;
  const rand=seed(223);
  for(let u=-10;u<=10;u++)for(let v=-10;v<=9;v++){
    const r=Math.hypot(u/9.5,(v+.38)/8.79)-rand()*.13;
    if(r>1.07 || u< -8)continue;
    const ridge=u>=-6&&u<=5&&v>=-5&&v<=2;
    const lava=u>=5&&u<=6&&v>=1;
    const h=lane(u,v)?1.55:lava?-.29+Math.max(0,6-v)*.44:ridge?2.7:r<.82?2.16+Math.floor(rand()*3)*.55:r<.95?1.3:.21;
    for(let j=-2.57;j<h-.16;j+=.76)land.add(u,v,j,Math.min(j+.76,h-.16),rock[Math.floor(rand()*4)]);
    land.add(u,v,h-.16,h,ridge?rock[4]:lava?'#bb3529':lane(u,v)?'#745364':rock[Math.floor(rand()*4)+1]);
  }
  function lane(u:number,v:number) {return v>=3&&Math.abs(u)<3 || (u<=-2&&u>=-6&&v>=3&&v<=5);}
  // A black basalt cascade, broken into steps with bands of glowing slag.
  for(let v=1;v<=7;v++){
    for(let k=0;k<4;k++) {
      const x=4.78+k*.43+.17*Math.cos(v*1.1);
      const h=-.14+Math.max(0,6-v)*.44;
      p.light(x,h-.3,v,.45,.64,1.04,k%2?'#e83512':'#ff5b14');
      const spark=p.part(x,h+.041,v);
      spark.light(0,0,0,.37,.055,.5,'#ffad20');
      spark.animate(t=>{spark.position.z=v+((t*.71+k*.3+v*.28)%1)-.5; spark.scale.z=.47+.5*Math.sin(v+k+t*3)**2;});
    }
  }
  for(const [u,v] of [[7,-2],[8,0],[7,-5],[4,-6],[-6,-5],[-7,-4],[1,-7],[-3,-6]]){
    const h=rand()*3.22+1.5;
    p.box(u,h*.5+.29,v,1.24,h+2,1.22,rock[1]);
    p.box(u,h+1.3,v,1.14,.24,1.08,rock[4]);
    p.light(u-.15,h*.5+1,v+.615,.07,h*.94,.05,'#ff5312');
  }
  for(const [u,v] of [[-7,1],[-7,3],[-6,-2],[-4,-7],[3,-6]])fir(p,u,land.at(u,v),v,2.4+rand()*1.5,true);
  tower(p,-3.56,2.6,-3.7,3.62,7.98,true);
  tower(p,1.62,2.6,-3.85,3.15,5.69,true);
  tower(p,-4.34,2.42,.81,3.11,4.86,false);
  tower(p,4.1,2.42,.71,2.97,4.86,false);
  p.box(0,4.67,-1.89,8.38,4.05,2,rock[3]);
  p.box(0,6.91,-1.89,8.6,.45,2.33,rock[5]);
  for(let i=-4;i<=4;i++)p.box(i,7.46,-1.1,.55,.79,.53,rock[4]);
  // Recessed portcullis and two iron chains supporting the drawbridge.
  const door=p.part(0,2.62,2.196);
  door.box(0,2,-.94,6.45,4.35,1.82,rock[3]);
  door.box(0,1.35,0,2.57,2.84,.08,'#1d1529');
  door.box(0,2.86,0,1.71,.63,.084,'#1d1529');
  for(let k=-3;k<=3;k++)door.box(k*.352,1.5,.085,.125,2.86,.09,'#593435');
  for(let k=0;k<3;k++)door.box(0,.46+k*.9,.127,2.47,.12,.12,iron);
  arch(door,2.46,3.34,.56,rock[5]);
  door.box(0,4.02,-.71,6.67,.29,2.1,'#34233c');
  door.box(0,4.29,-.72,6.72,.32,2.2,rock[5]);
  for(let j=-3;j<=3;j++)door.box(j,4.83,-.016,.62,.79,.55,rock[3]);
  for(const d of [-1,1]){
    drape(door,d*2.23,3.82,.11);
    chain(door,[d*1.36,2.3,.22],[d*1.36,-.68,3.99],15,.33);
    fire(door,d*1.94,.34,.35,.77);
    fire(p,d*1.88,2.17,6.98,.76);
    p.box(d*1.88,1.84,6.98,.67,.83,.7,rock[1]);
  }
  for(let k=0;k<12;k++){
    const y=-.094-k*.072;
    door.box(0,y,.56+k*.333,2.81,.17,.32,k%2?'#864936':'#734237');
    for(const d of [-1,1])door.box(d*1.11,y+.09,.56+k*.333,.11,.05,.32,brass);
  }
  const rune=door.part(0,1.69,.24);
  rune.animate(t=>rune.position.y=1.66+.089*Math.sin(2*t));
  rune.box(0,0,0,.84,.84,.14,iron,0,0,.7854);
  rune.light(0,0,.095,.52,.52,.12,'#ff8038',0,0,.7854);
  rune.light(0,0,.17,.18,.42,.051,'#fff2a2');
  rune.halo(0,0,.22,4,'#ff421a');
  // The dock was built over an older circular landing. Only the inlaid
  // sun and a few rows of basalt pavers remain in the courtyard.
  for(let i=-4;i<=4;i++)for(let j=0;j<4;j++){
    const x=i*.52,z=6.64+j*.63;
    if(Math.abs(land.at(x,z)-1.55)>.02)continue;
    p.box(x,1.557,z,.49,.037,.6,['#594353','#6e5261','#7c5b66'][(3+i*i+j)%3]);
  }
  const medal=p.part(0,1.599,7.48,.785);
  medal.box(0,0,0,1.18,.068,1.18,iron);
  medal.box(0,.043,0,.94,.042,.94,brass);
  medal.box(0,.086,0,.76,.045,.76,rock[3]);
  medal.light(0,.126,0,.42,.053,.42,'#ff9837');
  for(const d of [-1,1]){
    medal.box(d*.83,.022,0,.39,.05,.15,brass);
    medal.box(0,.022,d*.83,.15,.05,.39,brass);
  }
  const smith=villager(p,'smith',-3.47,1.55,4.28,.27);
  p.box(-3.82,1.84,5.13,.52,.63,.57,iron);
  p.box(-3.82,2.17,5.13,1.15,.22,.59,'#44394f');
  p.light(-3.83,2.316,5.13,.59,.089,.23,'#ff6020');
  cinders(p,5.86,.09,4.04,1.02,19);
  cinders(p,-4.36,3.19,.88,1.33,14);
  for(let i=0;i<32;i++){
    const a=i*tau/32, r=9.4+rand()*1.3;
    const u=r*Math.cos(a),v=r*Math.sin(a)*.93;
    if(u< -8.4)continue;
    const h=rand()*1.15;
    p.box(u,-1.11+h*.5,v,.79,h+.72,.76,rock[i%3]);
    if(i%3===0)p.light(u,-.77+h,v,.54,.042,.47,'#fc5621');
  }
  m.pool(0,4.44,4,7,'#ff6e27',4.5);
  m.pool(5.61,3,3.72,6.3,'#ff360e',6);
  m.pool(-4.54,7.6,.5,8,'#ff6a25',4.8);
  return {model:m.finish(),doorway:rune,residents:[smith]};
}
