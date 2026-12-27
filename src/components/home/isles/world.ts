import * as THREE from 'three';
import { sites, type Island, type Lair, type Region } from './chart';
import { channel, migration } from './tide';
import { coralCay } from './reef';
import { cinderKeep } from './keep';
import { makeVault, vaultRoom } from './vault';
import { moonrise } from './moon';
import { starwhale, starwater } from './starwhale';

const makers = {reef:coralCay, keep:cinderKeep, moon:moonrise};
export type Outpost = keyof typeof makers;
export const coasts = ['home', 'reef', 'keep', 'moon'] as const;
export const lairs: Lair[] = ['reef','vault','moon'];
const key = 'lantern-isles.v1';

// Each bit is a buoy, a seal or a ring. Keep a valid local copy if the
// visitor has turned off storage. These are the only saved game data.
class SignalStore {
  private entry = 0;
  constructor() {
    try {
      const n = Number(localStorage.getItem(key));
      if (Number.isInteger(n) && n >= 0 && n < 1024) this.entry = n;
    } catch {}
  }
  read(id: Lair) { return (this.entry >> (lairs.indexOf(id)*3)) & 7; }
  write(id: Lair, mask: number) {
    const shift = lairs.indexOf(id)*3;
    this.entry = (this.entry & ~(7<<shift)) | (mask<<shift);
    if ((this.entry & 511) === 511) this.entry |= 512;
    try { localStorage.setItem(key,String(this.entry)); } catch {}
  }
  get complete() { return !!(this.entry & 512); }
}

export class World {
  readonly log = new SignalStore();
  private outer = new Map<Outpost,{ island:Island; bounds:THREE.Sphere }>();
  private crypt?: { island:Island } & ReturnType<typeof vaultRoom>;
  readonly shoal=migration();
  private channel=new THREE.Sphere(new THREE.Vector3(channel.x,channel.y,channel.z),15);
  private whale?:ReturnType<typeof starwhale>;
  private route=new THREE.Sphere(new THREE.Vector3(starwater.x,starwater.y,starwater.z),14);
  private screen = new THREE.Frustum();
  private matrix = new THREE.Matrix4();

  constructor(private scene:THREE.Scene, readonly home:Island, private prepare:(root:THREE.Object3D)=>void) {
    this.shoal.model.root.visible=false;
    prepare(this.shoal.model.root);
    scene.add(this.shoal.model.root);
  }

  add(id:Outpost) {
    const island = makers[id]();
    const view = sites[id];
    if (id !== 'keep') island.chimes!.mask = this.log.read(id);
    const bounds = new THREE.Sphere(new THREE.Vector3(view.x,view.y,view.z),16);
    this.outer.set(id,{island,bounds});
    island.model.root.visible = false;
    this.prepare(island.model.root);
    this.scene.add(island.model.root);
  }

  at(id:Region) {
    if (id === 'home') return this.home;
    if (id !== 'vault') return this.outer.get(id)!.island;
    if (!this.crypt) {
      const island = makeVault();
      island.chimes!.mask = this.log.read('vault');
      this.prepare(island.model.root);
      this.crypt = {island,...vaultRoom(island.model)};
    }
    return this.crypt.island;
  }

  get visitor() {
    if (!this.whale && this.log.complete) {
      this.whale=starwhale();
      this.prepare(this.whale.model.root);
      this.scene.add(this.whale.model.root);
    }
    return this.whale;
  }

  get underground() { return this.crypt?.scene; }

  draw(camera:THREE.OrthographicCamera,t:number,night:number,underground:boolean) {
    if (underground) {
      this.crypt!.island.model.update(t,1);
      return;
    }
    this.screen.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const shoal=this.shoal.model;
    shoal.root.visible=this.screen.intersectsSphere(this.channel);
    if(shoal.root.visible)shoal.update(t,night);
    const whale=this.visitor;
    if(whale) {
      whale.model.root.visible=this.screen.intersectsSphere(this.route);
      if(whale.model.root.visible)whale.model.update(t,night);
    }
    for (const {island, bounds} of this.outer.values()) {
      island.model.root.visible = this.screen.intersectsSphere(bounds);
      if (island.model.root.visible) island.model.update(t,night);
    }
  }

  hide() {
    this.shoal.model.root.visible=false;
    if(this.whale)this.whale.model.root.visible=false;
    for (const {island} of this.outer.values()) island.model.root.visible = false;
  }

  dispose() {
    for (const {island} of this.outer.values()) island.model.dispose();
    this.outer.clear();
    this.shoal.model.dispose();
    this.whale?.model.dispose();
    this.crypt?.dispose();
    this.crypt = undefined;
  }
}
