import { Studio, seed, tau } from './studio';
import { villager } from './folk';
import { falls, fir, plum, flowers, lantern } from './plants';
import { groundHeight as ground, isLand, terrainCells } from '../islandTerrain';

export function makePort() {
  const port=new Studio('orchard-coast');
  const p=port.pen;
  const rand=seed(620);
  // Hillside mill. The canvas on the sails is always on the trailing edge.
  const mill=p.part(-17.92,1.98,-4.94,.53);
  const wood='#6b402d',plaster='#f4deb0';
  mill.box(0,.2,0,2.45,.5,2.38,'#897667');
  for(let i=0;i<5;i++) {
    const w=2.22-i*.17;
    mill.box(0,.77+i*.743,0,w,.75,w,plaster);
    mill.box(0,1.12+i*.743,0,w+.06,.075,w+.06,i%2?wood:'#c7945a');
  }
  mill.box(0,1,1.04,.74,1.64,.21,wood);
  mill.box(0,1,1.151,.52,1.41,.04,'#bd6034');
  mill.box(0,3.72,0,2.085,.16,2.085,wood);
  for(let i=0;i<6;i++)mill.box(0,3.97+i*.25,0,2.27-.349*i,.262,2.27-.349*i,i%2?'#b74025':'#ca522b');
  for(let i=0;i<4;i++){
    const face=mill.part(0,0,0,i*Math.PI/2);
    face.box(-.39,1.7,1,.35,.56,.13,wood);
    face.light(-.39,1.7,1.075,.173,.36,.046,'#ffcd6d');
    face.box(.015,3,.877,.32,.46,.13,wood);
    face.light(.015,3,.949,.17,.34,.06,'#ffcc68');
  }
  const sails=mill.part(0,3.47,1.38);
  sails.animate(t=>sails.rotation.z=.56+t*.56);
  sails.box(0,0,0,.52,.52,1,wood);
  sails.box(0,0,.52,.31,.31,.06,'#e5ab46');
  for(let i=0;i<4;i++) {
    const vane=sails.part();
    vane.rotation.z=i*Math.PI/2;
    vane.box(0,1.49,0,.128,3,.145,wood);
    vane.box(-.36,1.923,.04,.636,2.026,.081,'#fff6d5');
    vane.box(-.7,1.92,.03,.076,2.1,.11,wood);
    for(let k=0;k<5;k++)vane.box(-.344,.91+k*.502,.07,.735,.06,.124,'#a05c33');
    vane.box(-.34,2.663,.09,.54,.228,.07,'#dc6132');
  }
  for(let i=0;i<4;i++) {
    mill.box(0,.16-i*.037,1.2+i*.237,1.02,.34-i*.065,.29,'#b4996e');
  }
  const miller=villager(p,'miller',-18.25,ground(-18,-1),-1.28,.96);
  const keeper=villager(p,'keeper',11.94,ground(12,-11),-10.91,.54);
  // A tin telescope, folding tripod and a sea chart.
  const telescope=p.part(10.8,ground(11,-11),-11.06,1.18);
  for(let j=0;j<3;j++){
    const a=j*tau/3;
    telescope.beam([.4*Math.cos(a),0,.4*Math.sin(a)],[0,1.18,0],.084,'#714030');
  }
  telescope.box(0,1.35,0,.29,.29,1.21,'#af7438',0,-.24);
  telescope.box(0,1.48,.56,.37,.37,.21,'#c8a254',0,-.24);
  telescope.box(0,1.509,.682,.29,.29,.054,'#368090',0,-.24);
  // Grove and springs behind the farm. Ground samples prevent floating roots.
  plum(p,-13.2,ground(-13,-13),-13,.98,1.7);
  plum(p,8.6,ground(9,-14),-13.92,.83,2.6,true);
  for (const [x,z,size] of [[-16,-11,4.7],[-15,-12,3.6],[-17,-10,3.2],[-11,-14,4.7],
    [13,-16,3.5],[12,-15,4.24],[14,-14,3.1],[16,-13,1.9],[6,-13,2.7],[6,-12,3.58],[-19,1,2.9],[-18,3,2.2]]) {
    if(isLand(x,z))fir(p,x,ground(x,z),z,size);
  }
  // The stream goes over the rim of the north cliff.
  const pool=ground(-6,-17)+.23;
  falls(p,-6.02,pool,-17.64,-.79,1.87,Math.PI);
  p.box(-6,pool-.18,-16.37,2.07,.34,2.18,'#37a5ad');
  p.box(-6,pool,-16.58,1.82,.037,1.46,'#63cfc5');
  for(let i=0;i<16;i++){
    const a=i*.3;
    p.box(-6+Math.cos(a-.75)*1.25,pool-.225,-16.3+Math.sin(a-.75)*1.18,.49,.35+rand()*.46,.47,i%3?'#597170':'#788960');
  }
  for(const [x,z] of [[-13,-12],[8,-13],[15,-11],[-15,-10],[-11,5],[-8,7],[-3,3],[6,1],[-17,4],[-16,4],[-15,4],[13,-10],[-18,-3],[-19,0]]){
    for(let i=0;i<3;i++){
      const a=x+rand()*.82-.4,b=z+rand()*.82-.4;
      flowers(p,a,ground(a,b),b,['#e45c35','#fff3ce','#ffd540'][i],.83+rand()*.48);
    }
  }
  for(const {x,z,height} of terrainCells) {
    if(height<.7)continue;
    const low=ground(x,z+1);
    if(height-low<1.1||rand()<.33||z> -8||x>=12)continue;
    for(let k=0;k<3;k++){
      const len=1+Math.floor(rand()*Math.min(7,(height-low)/.31));
      for(let i=0;i<len;i++) {
        p.box(x-.31+k*.32,height+.02-i*.29,z+.52,.29,.32,.21,['#397164','#549051','#7fa444'][Math.floor(rand()*3)]);
      }
    }
  }
  // High-contrast door lights and a little string of paper lanterns.
  for(const [x,y,z] of [[-17.92,4.14,-3.45],[13,5.7,-11.24],[-4,7.65,-9.86]]) {
    p.halo(x,y,z,2.7,'#ff9739');
  }
  for(const [x,z] of [[-7.1,4.2],[1.88,1.8],[8,1.63]]) {
    const y=ground(x,z);
    p.box(x,y+1,z,.108,2.12,.108,wood);
    p.box(x+.21,y+2.02,z,.74,.099,.14,wood);
    lantern(p,x+.434,y+1.716,z,.55);
  }
  // Salt grass at the low water mark, driftwood and offshore rocks.
  for(const [x,z,size] of [[-16,9,1.52],[-14,9,.96],[-8,14,.55],[4,13,.62],[4.5,14,.38],[10,-18,.69],[-22,-3,1.32],[-21,-2,1.06],[19,-10,.8]]){
    for(let j=0;j<5;j++){
      const a=j*2.46,h=(.75+rand()*.83)*size;
      p.box(x+.71*Math.cos(a),-1.56+h*.39,z+.66*Math.sin(a),.62+size*.21,h,.81,['#736967','#767872','#91887a'][j%3]);
    }
  }
  for(let i=0;i<19;i++){
    const x=-6.2+i*.36,z=14.5+Math.sin(i*.51)*.38;
    if(!isLand(x,z))continue;
    p.box(x,ground(x,z)+.12,z,.12,.2+rand()*.3,.13,rand()<.5?'#bdd049':'#69a058');
  }
  // Three old jetty posts carry the alternating lights that lead boats in.
  for(const x of [8,11.4,14.8]){
    p.box(x,2.09,6.05,.115,2.02,.115,wood);
    p.box(x,3.03,6.05,.293,.117,.277,'#d49748');
  }
  for(const x of [8,11.4]){
    const drop=(u:number)=>2.97-.49*Math.sin(Math.PI*u);
    for(let i=0;i<8;i++)p.beam([x+.425*i,drop(i/8),6.05],[x+.425*(i+1),drop((i+1)/8),6.05],.054,wood);
    for(let j=0;j<3;j++){
      const u=(j+1)*.25;
      const shade=p.part(x+3.4*u,drop(u),6.05);
      shade.animate(t=>shade.rotation.z=.125*Math.sin(t*1.83+x+j*.63));
      lantern(shade,0,-.276,0,.58,j!==1);
    }
  }
  // A seam of wet sand and tiny starfish. Leave the target range clear.
  for(const {x,z,height,kind} of terrainCells) {
    if(kind!=='sand'||z<7||height>.3||isLand(x,z+1))continue;
    p.box(x,-.392,z+.514,.966,.2,.058,'#bd9469');
    if(rand()>.76){
      const star=p.part(x+.2,height+.048,z+.14,x*.7);
      for(let i=0;i<5;i++){
        const arm=star.part(0,0,0,i*tau/5);
        arm.box(.12,0,0,.28,.057,.092,'#ed6d32',0,0,.046);
      }
      star.box(0,.021,0,.16,.063,.15,'#ffad55');
    }else if(rand()>.36){
      p.box(x-.17,height+.042,z+.02,.24,.096,.12,'#e9d0a9',rand()*2.5);
      p.box(x+.23,height+.037,z+.15,.16,.083,.13,'#fff5cf');
    }
  }
  for(let i=0;i<18;i++){
    const g=p.part(), a=rand()*tau;
    const [x,z,h]=[[-13,-12,6.5],[8,-14,6.5],[-7,3,2.4]][i%3];
    g.light(0,0,0,.089,.097,.095,'#fff580');
    g.halo(0,0,0,.89,'#e3ff57');
    g.animate((t,n)=>{
      const u=a+t*.42, r=1.17+i%4*.367;
      g.position.set(x+r*Math.cos(u),h+1.36*Math.sin(t*.73+i),z+r*Math.sin(u));
      g.scale.setScalar(.001+n*(.23+.92*Math.sin(a+t*1.56)**2));
    });
  }
  return {model:port.finish(),residents:[miller,keeper]};
}
