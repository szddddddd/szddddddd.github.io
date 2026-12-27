import { Chimes, type Island, sites } from './chart';
import { fir, plum, falls, lantern, flowers } from './plants';
import { type Joint, seed, Studio, tau } from './studio';
import { villager } from './folk';
import { skyMoth } from './moth';
import { chain } from './forge';

const jade='#286568',gold='#d99533',rim='#65aaa0',onyx='#1e324a',snow='#c9ebe1';

function orbit(p:Joint,radius:number,n:number,w:number,dye:string) {
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    p.box(Math.sin(a)*radius,Math.cos(a)*radius,0,radius*tau/n*1.023,w,w,dye,0,0,-a);
  }
}

function observatory(p:Joint,call:Chimes) {
  const tower=p.part(-4.72,5.16,-2,.48);
  // Brass armillary on a stepped octagon. The globe turns even before
  // all three rings are lined up.
  for(let i=0;i<8;i++){
    const wall=tower.part(0,0,0,i*tau/8);
    wall.box(0,1.24,1.64,1.51,2.55,.32,jade);
    wall.box(0,.24,1.75,1.57,.54,.41,onyx);
    wall.box(0,.57,1.75,1.59,.19,.42,gold);
    wall.box(0,2.12,1.64,1.68,.19,.47,rim);
    wall.box(0,2.46,1.73,1.62,.41,.56,onyx);
    wall.box(0,2.82,1.94,1.92,.24,.72,gold);
    wall.box(.68,1.46,1.73,.19,1.74,.38,rim);
    wall.box(0,1.44,1.82,.62,.964,.16,onyx);
    wall.light(0,1.38,1.908,.29,.71,.089,i%2?'#ffd474':'#91e7cd');
    wall.box(0,1.43,1.96,.075,.72,.061,onyx);
    wall.box(0,2.98,2.18,.156,.41,.43,'#e2bf62');
  }
  tower.box(0,2.74,0,3.36,.5,3.36,onyx,.38);
  tower.box(0,0,1.88,1.09,3.75,.24,'#743d3c');
  tower.box(0,2.13,1.99,1.61,.268,.69,rim);
  for(let i=0;i<4;i++){
    tower.box(0,.53-i*.187,2.09+i*.28,1.73,.21,.29,'#779397');
  }
  const globe=tower.part(0,5,0);
  globe.box(0,-1.1,0,.21,2.31,.21,gold);
  globe.light(0,0,0,.89,.91,.87,'#63e4e7',.6,.44,.63);
  globe.halo(0,0,0,4.77,'#08e5ff');
  const rings=[0,1,2].map(i=>{
    const ring=globe.part();
    const radius=1.22+.48*i;
    orbit(ring,radius,32,.11,['#54c1be','#e7ba60','#ca7634'][i]);
    const stone=ring.part(0,radius,0);
    stone.light(0,0,0,.42,.42,.42,['#53f2dc','#ffbd69','#ffa9c3'][i],.69,.38,.7);
    stone.halo(0,0,.02,1.51,'#ffbc5b');
    ring.animate(t=>{
      const f=call.has(i)?Math.min(1,(t-call.struck[i])*1.44):0;
      ring.rotation.x=(1-f)*(.34+i*.45);
      ring.rotation.y=(1-f)*(.71-i*.71);
      ring.rotation.z= (.51+Math.sin(t*.51+i)*.43+i*2.1)*(1-f);
    });
    return ring;
  });
  return rings;
}

export function moonrise():Island {
  const {x,z}=sites.moon,m=new Studio('crescent-peak',x,z);
  const p=m.pen,land=m.land,rand=seed(279),call=new Chimes();
  // Two peaks, split by a gorge with separate vertical strata and water.
  const rocks=['#383d68','#3d567a','#36778a','#527ca4','#718ab0'];
  for(let u=-11;u<=11;u++)for(let v=-9;v<=9;v++){
    const west=Math.hypot((u+5)/5.44,(v+1)/6.68);
    const east=Math.hypot((u-5.59)/4.84,(v-.36)/6.36);
    const d=Math.min(west,east)+.118*rand();
    if(d>1.126||u===0)continue;
    let h=west<east?(west<.711?5.22:4+Math.floor(rand()*4)*.481):(east<.78?3.41:2.32+Math.floor(rand()*4)*.37);
    if(d>.873)h-=Math.floor((d-.841)*14)*.91;
    if(u>=-7&&u<=-3&&v>=-4&&v<=1)h=5.22;
    if(u>=3&&u<=8&&v>=0&&v<=4)h=3.41;
    if(v===2&&u===-2)h=4.81;
    if(v===2&&u===2)h=3.41;
    for(let a=-2.68;a<h-.38;a+=1.01)land.add(u,v,a,Math.min(a+1.01,h-.38),rocks[Math.floor(rand()*3)+(a>1?2:0)]);
    land.add(u,v,h-.38,h-.125,rand()<.5?rim:jade);
    land.add(u,v,h-.125,h,rand()<.5?snow:'#adddd9');
    if(d>.86&&h>1&&rand()<.46){
      for(let q=0;q<3;q++){
        const a=u<0?-1:1,b=v>0?1:-1;
        const length=.53+rand()*1.32;
        const crystal=p.part(u+a*.45,h-.23,v+b*.43,.35+q*2.1);
        crystal.box(.24,0,0,.21,length,.22,'#6697c5',0,0,-.4);
        crystal.light(.24+length*.19,length*.43,0,.173,.198,.18,'#94f8fe',0,0,-.4);
      }
    }
  }
  const rings=observatory(p,call);
  // Catenary bridge. Every board has the same attachment points as its ropes.
  for(let i=0;i<15;i++){
    const f=i/14, h=4.87-1.41*f-.49*Math.sin(f*Math.PI);
    p.box(-2.77+i*.38,h,2,.386,.166,1.5,i%2?'#94574b':'#b0714d');
    if(i%2===0)for(const side of [-1,1])p.box(-2.77+i*.38,h+.41,2+side*.66,.095,.93,.095,onyx);
    for(const side of [-1,1])p.box(-2.77+i*.38,h+.82,2+side*.66,.42,.102,.122,gold,0,0,-.27-.26*Math.cos(f*Math.PI));
  }
  for(const [a,b,h] of [[-8,-3,3.63],[-7,-5,3.31],[-9,-2,2.95],[-8,1,3.06],[7,-3,3.16],[8,-2,4.51],[9,0,2.82],[4,-4,2.26],[6,5,2.61]]){
    if(land.at(a,b)>0)fir(p,a,land.at(a,b),b,h,true);
  }
  plum(p,5.93,3.41,.31,.96,.51);
  plum(p,-6.29,land.at(-6,2),2,.62,2.07);
  for(const [a,b] of [[3,4],[4,4],[7,3],[8,2],[6,1],[-3,1],[-6,1],[-5,2]]){
    flowers(p,a,land.at(a,b),b,'#fb668b');
    flowers(p,a+.32,land.at(a,b),b+.29,'#d17fed',.82);
  }
  const sage=villager(p,'sage',4.61,3.41,2.67,-.39);
  for(const [a,b,y] of [[-2.66,1.31,4.85],[7.54,3.57,3.41],[2.78,2.84,3.41],[-4.7,2.67,4.32]]) {
    p.box(a,y+.87,b,.19,1.74,.19,onyx);
    p.box(a,y+1.8,b,.89,.128,.19,gold);
    lantern(p,a+.33,y+1.4,b,.52,false);
  }
  for(const [u,v] of [[-6,5],[5,6]]) {
    const level=land.at(u,v)+.05;
    falls(p,u,level,v+.63,-.83,.92,0);
  }
  // Shards of suspended rock are tethered to the ridge.
  for(const [a,b,y] of [[-9,-5,7.2],[9,2,6.5],[6,-6,7.68],[-8.93,3.73,5.36]]) {
    const isle=p.part(a,y,b);
    isle.box(0,0,0,1.8,.66,1.72,rocks[3]);
    isle.box(0,.43,0,1.83,.2,1.75,snow);
    isle.box(0,-.67,0,1.24,.7,1.11,rocks[1]);
    isle.box(0,-1.28,0,.63,.68,.62,rocks[0]);
    isle.light(0,-1.76,0,.37,.47,.37,'#6ff5ee',.43,.33,.52);
    isle.halo(0,-1.74,0,1.82,'#32d5ff');
    fir(isle,0,.53,0,1.9,true);
    chain(p,[a,y-.99,b],[a*.754,land.at(a*.754,b*.69),b*.69],9,.21);
  }
  const guardian=skyMoth(p,call);
  m.pool(2.9,10,0,11,'#41dffa',3.17);
  m.pool(-5,8,1,7,'#ff9347',2.81);
  m.pool(5,5.4,2.1,7,'#ff85b2',1.68);
  return {model:m.finish(),residents:[sage],notes:rings,chimes:call,guardian};
}
