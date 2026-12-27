import type { Chimes } from './chart';
import { seed, type Joint, type Paint } from './studio';

const scale=[
  '              dd  ',
  '            ddgd  ',
  '          ddglgd  ',
  '        ddglllgd  ',
  '      ddglmmmldd  ',
  '    ddglmiitmlgd  ',
  '   dglmttvttmlgd  ',
  '  dglttavvvamld   ',
  ' dglttavggvadgd   ',
  ' dgltavigovadgd   ',
  'dglttaviivvagd    ',
  'dgltmavvvtagd     ',
  'dtlmmmggaatd      ',
  'dmtalmmtagd       ',
  'dmtaagtggd        ',
  'dgmtaggdd         ',
  'dgggdd            ',
  ' dd               ',
];
const lobe=[
  '      dddd    ',
  '    ddgglgd   ',
  '  ddgllmtgd   ',
  ' dgmlmttagd   ',
  'dglltavtald   ',
  'dgmtagovamd   ',
  ' dltavvaagd   ',
  ' dggtaatld    ',
  '  ddglmlgd    ',
  '    dgmgd     ',
  '      dgd     ',
  '       d      ',
];
const pigment:Record<string,Paint>={
  d:'#172353',g:'#ce8236',l:'#fee5a2',m:'#41d2bc',t:'#317aa1',a:'#4462b4',
  v:'#372e78',i:'#95eedf',o:'#ffd35b',
};
// Each run of colour is a solid stepped prism. The gold ribs sit above
// both surfaces so the crescents remain legible from behind the mountain.
function feather(wing:Joint,pattern:string[],d:number,step:number) {
  for(const [row,stripe] of pattern.entries()) {
    for(let i=0;i<stripe.length;) {
      let end=i+1;
      while(stripe[end]===stripe[i])end++;
      const tone=stripe[i];
      if(tone!==' '){
        const y=(pattern.length*.63-row)*step, depth=tone==='d'?.32:tone==='g'?.38:.272;
        const x=d*(i+(end-i)/2)*step;
        if(tone==='o'||tone==='i')wing.light(x,y,0,(end-i)*step+.006,step+.006,depth,pigment[tone]);
        else wing.box(x,y,0,(end-i)*step+.006,step+.006,depth,pigment[tone]);
      }
      i=end;
    }
  }
}

export function skyMoth(parent:Joint,call:Chimes) {
  const moth=parent.part(2.3,9.76,-1.92,.47),rand=seed(931);
  moth.animate(t=>{
    moth.rotation.x=-.46+.082*Math.sin(t*1.9);
    moth.rotation.y=.41+.24*Math.sin(t*.52);
    moth.rotation.z=.095*Math.sin(t*1.43);
    moth.position.x=2.75+.91*Math.sin(t*.61);
    moth.position.y=10.46+.49*Math.sin(t*2.27)+call.rise(t)*1.6+call.pulse(t,1,1.5)*1.25;
    moth.position.z=-2.05+Math.cos(t*.77)*.93+.8*call.rise(t);
  });
  for(let i=0;i<7;i++){
    const span=.9-i*.078;
    moth.box(0,.1-i*.38,.06,span,.39,span*.83,i%2?'#414988':'#283258');
    moth.light(0,.1-i*.38,span*.43,.21,.19,.049,i%2?'#ffd27b':'#72e7e2');
  }
  moth.box(0,.78,0,1.31,1.31,1.16,'#26346d');
  moth.box(0,1.38,.1,1.13,.37,.95,'#eadab1');
  moth.box(0,1.52,.48,.37,.49,.26,'#f9cf64');
  moth.box(0,1.69,0,.79,.29,.67,'#fff3cb');
  for(let i=0;i<3;i++)moth.box(0,.243-i*.18,.17,1.74-i*.34,.25,1.01,'#f2ddae');
  moth.light(0,-.18,.737,.48,.51,.24,'#5cf6ed',0,0,.77);
  moth.halo(0,-.16,.94,3.66,'#44f6ee');
  for(const d of [-1,1]){
    const eye=moth.part(d*.45,.82,.57);
    eye.box(0,0,0,.39,.58,.25,'#151931');
    eye.light(0,.08,.123,.237,.25,.094,'#ffde6c');
    eye.animate(t=>eye.scale.y=t%5.7<.13?.09:1);
    const antenna=moth.part(d*.38,1.38,.07,d*.13);
    antenna.animate(t=>antenna.rotation.z=d*.13*Math.sin(t*1.75));
    antenna.beam([0,0,0],[d*1.06,1.56,.09],.11,'#dda453');
    for(let j=0;j<5;j++)antenna.box(d*(.5+.18*j),.5+.241*j,.1,.53,.116,.12,'#ffdd83',0,0,d*.3);
    antenna.light(d*1.12,1.62,.09,.23,.24,.34,'#f8edb3');
    const wing=moth.part(d*.35,-.13,0);
    feather(wing,scale,d,.39);
    wing.animate(t=>{
      const f=call.rise(t);
      const beat=Math.sin(t*(2.92)+.3);
      wing.rotation.y=d*(.34-.29*f+beat*(.46+.21*f)+.27*call.pulse(t,d===1?2:0));
      wing.rotation.z=d*(.01+.19*f+.11*Math.cos(t*2.92));
    });
    const lower=moth.part(d*.18,-1.7,-.38);
    feather(lower,lobe,d,.36);
    lower.animate(t=>{
      lower.rotation.y=d*(.37+.36*Math.sin(t*2.92-.45));
      lower.rotation.z=d*(-.3+.17*call.rise(t)+.13*Math.sin(t*2.92-.91));
    });
    let tail=lower.part(d*2.48,-.72,-.06);
    for(let k=0;k<8;k++){
      const ribbon=tail.part(.04*d,-.45,0);
      ribbon.box(0,-.19,0,k>5?.31:.23,.55,.18,k%3?'#48c7c8':'#895ed6');
      ribbon.light(d*.14,-.19,.04,.092,.53,.086,'#f2ce74');
      ribbon.animate(t=>{
        ribbon.rotation.z=d*(.17*Math.sin(t*2.3-k*.41)-.026);
        ribbon.rotation.x=.154*Math.cos(t*2.13-k*.49);
      });
      tail=ribbon;
    }
    tail.light(0,-.62,0,.415,.42,.23,'#8afff5',0,0,.785);
    tail.halo(0,-.6,0,1.95,'#4ce8ff');
    for(let i=0;i<18;i++){
      const dust=parent.part(), offset=rand(),reach=rand();
      const tone=i%3?'#51f1ec':'#fff0a1';
      dust.light(0,0,0,.107,.11,.095,tone);
      if(i%4===0)dust.light(0,0,0,.24,.052,.072,tone);
      dust.animate(t=>{
        const f=(t*.28+offset)%1;
        dust.position.set(2.7+d*(1.4+reach*5.6+1.27*f),12-f*8.37+.5*Math.sin(t+i),-1.7+Math.sin(t*.71+i)*1.49);
        dust.rotation.z=t+i;
        dust.scale.setScalar(.012+(.5+call.rise(t))*Math.sin(f*Math.PI));
      });
    }
  }
  return moth;
}
