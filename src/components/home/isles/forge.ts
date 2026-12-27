import { type Joint, type Paint, seed, tau } from './studio';

export const rock=['#363043','#46384e','#50435c','#514452','#594e63','#73617a'];
export const brass='#d2863d', iron='#252233',edge='#9894a3';

// A square arch built around a void, with individually stepped voussoirs.
export function arch(p:Joint,width:number,height:number,depth:number,color:Paint,stone=0.37) {
  const step=width*.098, jamb=height-step*4;
  for(const d of [-1,1]){
    p.box(d*(width*.5+stone/2),jamb*.5,0,stone,jamb,depth,color);
    p.box(d*(width*.5+stone/2),jamb,0,stone+.125,.15,depth+.14,edge);
    p.box(d*(width*.5+stone/2),stone*.61,0,stone+.15,stone*1.22,depth+.18,rock[3]);
    for(let j=0;j<4;j++){
      const x=width*.5-(j+.28)*step;
      p.box(d*x,jamb+(j+.5)*step,0,step+stone,step+.022,depth,j%2?color:rock[5]);
    }
  }
  p.box(0,height,0,width*.34,.32,depth,color);
  p.box(0,height-.082,0,stone,.6,depth+.17,brass);
}

export function chain(p:Joint,from:[number,number,number],to:[number,number,number],links:number,slack=.12) {
  const [x,y,z]=from, dx=to[0]-x, dy=to[1]-y, dz=to[2]-z;
  const length=Math.hypot(dx,dy,dz)/links;
  for(let i=0;i<links;i++){
    const t=(i+.5)/links;
    const q=p.part(x+dx*t,y+dy*t-Math.sin(t*Math.PI)*slack,z+dz*t,Math.atan2(dx,dz));
    q.rotation.x=Math.atan2(Math.hypot(dx,dz),dy-Math.PI*slack*Math.cos(t*Math.PI));
    const link=q.part(0,0,0,(i%2)*Math.PI/2);
    link.box(0,0,0,length*.54,length*1.09,length*.215,i%2?'#453540':'#262035');
    link.box(0,.22*length,0,length*.65,length*.16,length*.29,i%4===1?brass:'#9c7a65');
  }
}

export function fire(p:Joint,x:number,y:number,z:number,size:number,teal=false) {
  const bowl=p.part(x,y,z);
  bowl.scale.setScalar(size);
  bowl.box(0,-.29,0,.49,.54,.49,iron);
  bowl.box(0,-.11,0,.79,.25,.79,brass);
  bowl.box(0,.08,0,.91,.15,.91,iron);
  for(let j=0;j<5;j++) {
    const f=bowl.part(.23*Math.sin(j*2.4),.13,.23*Math.cos(j*2.4));
    f.light(0,.23,0,.26,.55,.24,teal?'#00d4dd':'#ff5416');
    f.light(0,.44,.02,.184,.42,.21,teal?'#89fff4':'#ffc144');
    f.animate(t=>{
      f.rotation.z=Math.sin(t*4+j)*.19;
      f.scale.y=1.05+.53*Math.sin(j*2.4+t*6.5+x)+.16*Math.cos(t*17+z);
    });
  }
  bowl.light(0,.33,0,.44,.42,.45,teal?'#affff9':'#ffeda6');
  bowl.halo(0,.53,0,4.9,teal?'#29e6ff':'#ff530c');
}

export function cinders(p:Joint,x:number,y:number,z:number,radius:number,count:number,blue=false) {
  const rand=seed(627+x*23);
  for(let i=0;i<count;i++){
    const ember=p.part();
    const a=i*tau*.382, speed=.17+.19*rand();
    const w=.04+rand()*.109;
    ember.light(0,0,0,w,w*1.6,w,blue?'#67fff8':i%2?'#ff7a23':'#ffda5c');
    ember.animate(t=>{
      const f=(i*.343+t*speed)%1;
      ember.position.set(x+Math.cos(a)*radius+Math.sin(a+t*2)*.29+f,y+f*(2+radius*1.41),z+Math.sin(a)*radius);
      ember.scale.setScalar(.03+Math.sin(f*Math.PI));
      ember.rotation.x=t*.5+a;
    });
  }
}
