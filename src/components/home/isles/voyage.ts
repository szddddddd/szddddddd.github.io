import * as THREE from 'three';
import { sites, type Island, type Site, type View } from './chart';
import { World, coasts } from './world';

import { channel } from './tide';
import { starwater } from './starwhale';
import { Logbook } from './logbook';
import { MusicBox } from './music';
import { glyph } from './glyphs';
import { legends, locals, people, type Person } from './legends';

type Crew = {
  room:HTMLDialogElement; home:Island; scene:THREE.Scene; signal:AbortSignal;
  zh:boolean; compact:boolean; now:()=>number; reduced:()=>boolean;
  moving:()=>boolean; preview:(scene:THREE.Scene)=>void;
  prepare:(root:THREE.Object3D)=>void;
  warm:(object:THREE.Object3D,scene:THREE.Scene)=>Promise<void>;
  frame:(view:View,cut?:boolean)=>void; refresh:()=>void;
};

export async function createVoyage(crew:Crew) {
  const world = new World(crew.scene, crew.home, crew.prepare);
  const cancelled=()=>crew.signal.aborted || !crew.room.open;
  // Several scheduler continuations can land in one frame. Small devices
  // get a new frame per build, faster ones can start the next job sooner.
  const next=()=>!crew.compact && typeof globalThis.scheduler?.yield==='function'
    ? globalThis.scheduler.yield() : new Promise(requestAnimationFrame);
  let voyage:Voyage|undefined;
  try {
    await next();
    if(cancelled())return;
    world.add('reef');
    await next();
    if(cancelled())return;
    // Link in parallel with the remaining builds. Three polls the live
    // materials, so finish polling before disposing a cancelled voyage.
    const ready=crew.warm(world.at('reef').model.root,crew.scene);
    for(const id of ['moon','keep'] as const) {
      await next();
      if(cancelled())await ready;
      if(cancelled())return;
      world.add(id);
    }
    await ready;
    // Let the controls lay out independently of the first geometry upload.
    await new Promise(requestAnimationFrame);
    if(cancelled())return;
    voyage=new Voyage(crew,world);
    return voyage;
  } finally {
    if(!voyage)world.dispose();
  }
}

type Spot = {
  location:(v:THREE.Vector3)=>THREE.Vector3;
  label:string; radius:number; offset:number;
  trigger:()=>void; kind?:'speech'|'star'; marker?:HTMLElement;
  x?:number; y?:number;
};

export class Voyage {
  private site:Site='chart';
  private ui:Logbook;
  private music:MusicBox;
  private actors = new Map<Person, THREE.Object3D>();
  private spots:Spot[]=[];
  private point=new THREE.Vector3();
  private talking?:Person;
  private watching=false;
  private cancelPrep?:()=>void;
  private cellarReady=false;

  constructor(private crew:Crew,readonly world:World) {
    this.music=new MusicBox(crew.room,crew.zh);
    this.ui=new Logbook(crew.room,crew.zh,world,{
      visit:id=>this.visit(id), greet:id=>this.greet(id), chime:()=>this.next(),
      again:()=>this.replay(), more:()=>this.more(), dismiss:()=>this.dismiss(), whale:()=>this.whale(), rays:()=>this.rays(),
    });
    for(const id of locals) {
      const actor=crew.scene.getObjectByName('terraria-'+id);
      if(actor)this.actors.set(id,actor);
    }
    this.reset();
  }
  private get lang() { return this.crew.zh?0:1; }
  get onChart() { return this.site==='chart' && !this.watching; }
  get cellar() { return this.site==='vault'?this.world.underground:undefined; }

  private select(site:Site) {
    this.site=site;
    this.talking=undefined;
    this.watching=false;
    this.ui.select(site);
    if(site==='vault') {
      this.stopPrep();
      this.world.at('vault');
      this.cellarReady=true;
    } else if(site==='chart' && this.crew.room.open && !this.cellarReady && !this.cancelPrep) {
      this.whenResting(()=>this.prepareCellar(),320);
    }
    this.mark();
  }

  // The dungeon uses different lighting. Split the geometry, shaders
  // and first upload across idle periods. A direct visit always wins.
  private prepareCellar() {
    this.world.at('vault');
    const room=this.world.underground!;
    this.whenResting(()=>{
      let cancelled=false;
      this.cancelPrep=()=>{cancelled=true;};
      void this.crew.warm(room,room).then(()=>{
        if(cancelled)return;
        this.whenResting(()=>{
          this.crew.preview(room);
          this.cellarReady=true;
        },140);
      }).catch(()=>{
        // The normal render can initialize it on entry.
        if(!cancelled)this.cancelPrep=undefined;
      });
    },60);
  }

  private stopPrep() {
    this.cancelPrep?.();
    this.cancelPrep=undefined;
  }

  private whenResting(work:()=>void,delay:number) {
    const run=()=>{
      this.cancelPrep=undefined;
      if(!this.crew.room.open || this.crew.signal.aborted || document.hidden || this.cellar)return;
      if(this.crew.moving())this.whenResting(work,150);
      else work();
    };
    const timer=window.setTimeout(()=>{
      if('requestIdleCallback' in window){
        const idle=window.requestIdleCallback(run);
        this.cancelPrep=()=>window.cancelIdleCallback(idle);
      } else run();
    },delay);
    this.cancelPrep=()=>window.clearTimeout(timer);
  }

  visit(site:Site) {
    const cut=(this.site==='vault')!==(site==='vault');
    if(site==='vault'&&cut)this.music.gate();
    this.select(site);
    this.crew.frame(sites[site],cut);
  }

  reset() {
    this.select('chart');
    if(!this.crew.room.open){
      this.stopPrep();
      this.world.hide();
      this.music.hush();
    }
  }

  private actorPoint(id:Person,v:THREE.Vector3) {
    const actor=this.actors.get(id);
    if(actor) {
      actor.getWorldPosition(v);
      v.y+=1;
      return v;
    }
    return this.world.at(people[id].island).residents.find(r=>r.role===id)!.feet.point(v,0,1.13,0);
  }

  private greet(id:Person) {
    const {island,angle}=people[id];
    const cut=(island==='vault')!==!!this.cellar;
    this.select(island);
    this.talking=id;
    const actor=this.world.at(island).residents.find(r=>r.role===id);
    if(actor && !this.crew.reduced()) actor.greeting=this.crew.now()+.16;
    const {x,y,z}=this.actorPoint(id,this.point);
    this.ui.talk(id,0);
    this.ui.marks.hidden=true;
    this.crew.frame({x,y:y-.51,z,angle,height:30,v:4.1,h:4.05},cut);
  }

  get speechTop(){return this.ui.speechTop;}

  private more() {
    if(this.talking)this.ui.talk(this.talking,1);
    this.crew.refresh();
  }

  dismiss() {
    if(!this.ui.speaking)return false;
    if(this.talking||this.watching)this.visit(this.site);
    else { this.ui.closeSpeech();this.crew.refresh(); }
    return true;
  }

  private rays() {
    const cut=!!this.cellar;
    this.select('chart');
    this.watching=true;
    this.music.splash();
    if(!this.crew.reduced())this.world.shoal.breach(this.crew.now()+.53);
    this.ui.speak(glyph('rays'),this.crew.zh?'北汊海峡':'The Narrows',this.crew.zh?
      '两只小鳐鱼跟着母亲学飞。第一只落进了水里。第二只也是。':
      'Two little rays are learning to fly. The first lands in the water. So does the second.');
    this.crew.frame(channel,cut);
  }

  private whale() {
    const cut=!!this.cellar;
    this.select('chart');
    this.watching=true;
    this.ui.speak(glyph('whale'),this.crew.zh?'渡星鲸':'Starwhale',this.crew.zh?
      '灯塔的光扫过海面。一座小岛睁开了眼睛。':
      'The beam sweeps across the water. A little island opens its eyes.');
    this.music.call();
    if(!this.crew.reduced())this.world.visitor?.sing(this.crew.now()+.62);
    this.crew.frame(starwater,cut);
  }

  private get lair() {
    if(this.site==='reef'||this.site==='vault'||this.site==='moon')return this.site;
  }

  private next() {
    const site=this.lair;
    if(!site)return;
    const chimes=this.world.at(site).chimes!;
    const i=[0,1,2].find(n=>!chimes.has(n));
    if(i===undefined){this.ui.legend(site);this.crew.refresh();}
    else this.strike(i);
  }

  private strike(i:number) {
    const site=this.lair;
    if(!site)return;
    if(this.talking)this.visit(site);
    const chimes=this.world.at(site).chimes!;
    if(chimes.has(i)) {
      if(chimes.awake){this.ui.legend(site);this.crew.refresh();}
      return;
    }
    chimes.strike(i,this.crew.now(),this.crew.reduced());
    this.music.chime(site,i,chimes.awake);
    this.world.log.write(site,chimes.mask);
    this.ui.signal(site);
    this.ui.announce(legends[site].notes[i][this.lang]);
    if(chimes.awake)this.ui.legend(site);
    this.mark();
    this.crew.refresh();
  }

  private replay() {
    const site=this.lair;
    if(!site)return;
    this.world.at(site).chimes!.reset();
    this.world.log.write(site,0);
    this.visit(site);
  }

  // Derive the pointers from the same rig as the illustration. In
  // particular, the bobbing buoys and the moth are moving targets.
  private mark() {
    const spots:Spot[]=this.spots=[];
    const layer=this.ui.marks;
    layer.hidden=false;
    layer.replaceChildren();
    if(this.site==='chart')return;
    const island=this.world.at(this.site);
    for(const id of locals)if(people[id].island===this.site) {
      spots.push({location:v=>this.actorPoint(id,v), label:people[id].name[this.lang],
        radius:1.21,offset:1.65,kind:'speech',trigger:()=>this.greet(id)});
    }
    if(island.doorway)spots.push({
      location:v=>island.doorway!.point(v),label:this.crew.zh?'进入地牢':'Enter vault',
      radius:2,offset:2.35,kind:'star',trigger:()=>this.visit('vault'),
    });
    const site=this.lair;
    if(site) {
      const moon=site==='moon',tale=legends[site],call=island.chimes!;
      island.notes!.forEach((note,i)=>{
        if(moon && i!==0)return;
        const next=moon?[0,1,2].find(n=>!call.has(n)):i;
        if(next===undefined || call.has(next))return;
        spots.push({location:v=>note.point(v,0,moon?0:1,0),label:tale.notes[next][this.lang],
          radius:moon?2.77:1.12,offset:moon?2.72:1.32,kind:'star',trigger:()=>this.strike(next)});
      });
      const y=site==='reef'?-.56:site==='vault'?.84:0;
      spots.push({location:v=>island.guardian!.point(v,0,y,0),label:tale.title[this.lang],
        radius:site==='moon'?4.68:3.02,offset:0,trigger:()=>this.next()});
    }
    for(const spot of spots)if(spot.kind) {
      const el=spot.marker=document.createElement('span');
      el.innerHTML=glyph(spot.kind);
      if(spot.kind==='star')el.className='spark';
      layer.append(el);
    }
  }

  clearHint() { this.ui.hint(''); }

  pick(e:MouseEvent,camera:THREE.OrthographicCamera,go:boolean) {
    const r=(e.currentTarget as HTMLElement).getBoundingClientRect();
    const x=e.clientX-r.left, y=e.clientY-r.top;
    const px=r.height*camera.zoom/(camera.top*2);
    const activate=(text:string,trigger:()=>void)=>{
      if(go){this.clearHint();trigger();}
      else this.ui.hint(text,THREE.MathUtils.clamp(x,70,r.width-70),y<60?y+68:y);
      return true;
    };
    if(!this.talking)for(const spot of this.spots) {
      const v=spot.location(this.point).project(camera);
      const dx=x-r.width*(1+v.x)/2,dy=y-r.height*(1-v.y)/2;
      if(Math.hypot(dx,dy)<Math.max(20,spot.radius*px) ||
        (spot.marker&&!spot.marker.hidden&&Math.hypot(x-spot.x!,y-spot.y!+10)<20))return activate(spot.label,spot.trigger);
    }
    if(this.cellar)return false;
    const shoal=this.point.set(channel.x,channel.y,channel.z).project(camera);
    if(Math.hypot(x-r.width*(1+shoal.x)/2,(y-r.height*(1-shoal.y)/2)*1.22)<px*9.8)
      return activate(this.crew.zh?'北汊海峡':'The Narrows',()=>this.rays());
    if(this.world.visitor) {
      const p=this.world.visitor.back.point(this.point,0,.71,0).project(camera);
      if(Math.hypot(x-r.width*(1+p.x)/2,(y-r.height*(1-p.y)/2)*1.62)<px*9)
        return activate(this.crew.zh?'渡星鲸':'Starwhale',()=>this.whale());
    }
    for(const id of coasts) {
      if(id===this.site&&!this.talking)continue;
      const s=sites[id];
      const vec=this.point.set(s.x,s.y,s.z).project(camera);
      const dx=x-r.width*(1+vec.x)/2,dy=y-r.height*(1-vec.y)/2;
      if(Math.hypot(dx,dy*1.22)<(id==='home'?19:10.55)*px)
        return activate(this.ui.name(id),()=>this.visit(id));
    }
    return false;
  }

  update(camera:THREE.OrthographicCamera,t:number,night:number,width:number,height:number) {
    this.world.draw(camera,t,night,!!this.cellar);
    if(!this.spots.length || this.talking)return;
    for(const spot of this.spots){
      const el=spot.marker;
      if(!el)continue;
      const v=spot.location(this.point);
      v.y+=spot.offset;
      v.project(camera);
      const x=Math.round(width*(1+v.x)/2), y=Math.round(height*(1-v.y)/2);
      if(spot.x===x&&spot.y===y)continue;
      spot.x=x;spot.y=y;
      el.hidden=x<10||x>width-10||y<35||y>height-61;
      el.style.transform=`translate3d(${x}px,${y}px,0)`;
    }
  }

  dispose() {
    this.stopPrep();
    this.music.dispose();
    this.ui.dispose();
    this.world.dispose();
  }
}
