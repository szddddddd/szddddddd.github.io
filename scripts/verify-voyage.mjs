// Test the procedural geometry, routes and the small amount of saved state
// without opening a window or requiring a graphics driver.
import { build } from 'esbuild';

const result = await build({stdin:{contents:`
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World, lairs } from './src/components/home/isles/world';
import { makePort } from './src/components/home/isles/port';
import { sites } from './src/components/home/isles/chart';
import { locals } from './src/components/home/isles/legends';
import { tradeRoute } from './src/components/home/harborAndCave';
import { islandLayout,groundHeight } from './src/components/home/islandTerrain';

const scene=new THREE.Scene(),home=makePort();
scene.add(home.model.root);
let store='corrupt';
Object.defineProperty(globalThis,'localStorage',{value:{
  getItem(){return store;},
  setItem(k:string,v:string){assert.equal(k,'lantern-isles.v1');store=v;},
},configurable:true});
const init=()=>{
  const world=new World(scene,home,()=>{});
  for(const id of ['keep','reef','moon'] as const)world.add(id);
  return world;
};
const world=init();
assert.equal(world.underground,undefined);
assert.equal(world.visitor,undefined);
assert(!world.log.complete);
assert.equal(world.at('reef').chimes!.mask,0);
const actors=new Set<string>();
const land:THREE.Vector2[]=[];
const origin=new THREE.Vector3();
const models=[home.model,world.shoal.model];
for(const id of ['reef','keep','moon','vault','home'] as const){
  const island=world.at(id);
  if(id!=='home')models.push(island.model);
  const m=island.model;
  m.root.visible=true;
  assert.equal(m.root.parent,id==='vault'?world.underground:scene);
  for(const resident of island.residents) {
    actors.add(resident.role);
    assert(locals.includes(resident.role));
    resident.feet.point(origin);
    const x=origin.x-m.root.position.x,z=origin.z-m.root.position.z;
    const level=id==='home'?groundHeight(x,z):m.land.at(x,z);
    if(resident.role!=='diver')assert(Math.abs(origin.y-level)<.22,resident.role+' on ground at '+origin.toArray()+' vs '+level);
  }
  if(id!=='vault')for(const key of m.land.heights.keys()){
    const x=Math.round(key/4096),z=key-x*4096;
    land.push(new THREE.Vector2(m.root.position.x+x,m.root.position.z+z));
  }
}
assert.equal(actors.size,6);
assert.equal(locals.length,10);
assert(world.at('keep').doorway);
const ferry=new THREE.CatmullRomCurve3(islandLayout.shipRoute.map(p=>new THREE.Vector3(...p)),true,'centripetal');
const point=new THREE.Vector3();
const tangent=new THREE.Vector3();
let hull=Infinity;
function clearance(curve:THREE.Curve<THREE.Vector3>) {
  let gap=Infinity;
  for(let i=0;i<=1600;i++){
    curve.getPointAt(i/1600,point);
    curve.getTangentAt(i/1600,tangent);
    for(const p of land){
      const dx=point.x-p.x,dz=point.z-p.y;
      if(Math.abs(dx)>20||Math.abs(dz)>20)continue;
      gap=Math.min(gap,Math.hypot(dx,dz)-Math.SQRT1_2);
      if(curve!==tradeRoute||Math.abs(dx)>8||Math.abs(dz)>8)continue;
      // Same tapered hull as the merchant at the original jetty. Test the
      // whole keel on the curve, including the overhang at each turn.
      for(let z=-3.2;z<=3.21;z+=.4)for(const side of [-1,1]){
        const x=side*(2.45-Math.pow(Math.abs(z)/3.01,3)*1.5)/2;
        const a=dx+tangent.z*x+tangent.x*z;
        const b=dz-tangent.x*x+tangent.z*z;
        hull=Math.min(hull,Math.hypot(a,b)-Math.SQRT1_2);
      }
    }
  }
  return gap;
}
const trade=clearance(tradeRoute),fishing=clearance(ferry);
assert(trade>3.45 && hull>2,'trading clearance '+trade+', hull '+hull);
assert(fishing>3.9,'fishing route '+fishing);
for (const id of lairs) {
  const island=world.at(id);
  const c=island.chimes!;
  assert.equal(island.notes!.length,3);
  assert.equal(c.awake,false);
  c.strike(2,1,false);
  assert(c.pulse(1.5,2)>.99);
  c.strike(0,2,false);
  assert.equal(c.mask,5);
  c.strike(1,3,false);
  assert(c.awake);
  assert.equal(c.rise(3),0);
  assert.equal(c.rise(5),1);
  world.log.write(id,c.mask);
}
assert(world.log.complete);
const whale=world.visitor!;
models.push(whale.model);
whale.sing(2);
world.shoal.breach(1);
const counts:Record<string,number>={};
for(const m of models){
  m.root.visible=true;
  assert(m.root.children.length<=4,'mesh budget '+m.root.name);
  let boxes=0;
  for(const t of [0,.2,.75,1,1.41,2.05,2.7,3,3.5,4,4.21,5,7.2,19,41,48601]){
    m.update(t,.5+.5*Math.sin(t));
    for (const j of m.joints)assert(j.matrix.elements.every(Number.isFinite),m.root.name+' joint');
    m.root.traverse(o=>{
      if(o instanceof THREE.InstancedMesh){
        if(t===0)boxes+=o.count;
        const a=o.instanceMatrix.array;
        for(let i=0;i<a.length;i++)assert(Math.abs(a[i])<128,m.root.name+' invalid transform '+i+' '+a[i]);
      }
      if(t===0&&o instanceof THREE.Mesh){
        const geom=o.geometry;
        for(const attr of ['position','normal'])assert(geom.attributes[attr].array.every(Number.isFinite));
      }
    });
  }
  counts[m.root.name]=boxes;
}
const camera=new THREE.OrthographicCamera(-8,8,6,-6,.5,180);
const {x,y,z}=sites.reef;
camera.position.set(x,y+70,z+10);
camera.lookAt(x,y,z);
camera.updateMatrixWorld();
world.draw(camera,23,.3,false);
assert(world.at('reef').model.root.visible);
assert(!world.at('moon').model.root.visible);
assert(!world.at('keep').model.root.visible);
world.hide();
assert(scene.children.filter(o=>o.visible).length===1);
world.log.write('vault',0);
world.dispose();
assert.deepEqual(scene.children.map(o=>o.name),[home.model.root.name]);
const saved=init();
assert(saved.log.complete);
assert(saved.at('reef').chimes!.awake);
assert(!saved.at('vault').chimes!.awake);
assert(saved.at('moon').chimes!.awake);
const c=saved.at('vault').chimes!;
for(const i of [0,1,2])c.strike(i,0,true);
assert.equal(c.rise(0),1);
assert.equal(c.pulse(0),0);
c.reset();
assert.equal(c.mask,0);
saved.dispose();
Object.defineProperty(globalThis,'localStorage',{get(){throw new Error('storage blocked')}});
const offline=init();
offline.log.write('moon',3);
assert.equal(offline.log.read('moon'),3);
offline.dispose();
home.model.dispose();
assert.equal(scene.children.length,0);
console.log('Island models, residents, rigging, sleeping islands, wake/replay, storage and disposal passed.',{counts,trade,hull,fishing});
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,platform:'node',format:'esm',write:false});
try {
  await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
