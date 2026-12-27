import * as THREE from 'three';
import { setSoftwareLighting } from './light';

// Use small buffers on software rasterizers. Only use the local result to
// choose drawing quality. Neither the renderer string nor the rate is saved.
export class FrameBudget {
  readonly software:boolean;
  readonly compact:boolean;
  readonly shadowSize:number;
  private scale=1;
  private slow=0;
  private cooldown=0;
  constructor(software:boolean) {
    this.software=software;
    const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
    this.compact=this.software || nav.connection?.saveData===true ||
      nav.hardwareConcurrency<=4 || (nav.deviceMemory??8)<=4 || matchMedia('(pointer:coarse)').matches;
    this.shadowSize=this.software?512:this.compact?1024:2048;
  }
  samples(options:number[]|null) {
    const limit=this.software?0:this.compact?2:4;
    return Math.max(0,...Array.from(options??[]).filter(n=>n<=limit));
  }
  density(w:number,h:number,expanded:boolean) {
    const pixels=this.software?(expanded?245000:180000):this.compact?1024000:2300000;
    const desired=expanded?devicePixelRatio:Math.max(1.4,devicePixelRatio);
    const cap=expanded?(this.compact?1.42:1.5):2;
    return Math.min(desired,cap,Math.sqrt(pixels/(w*h)))*this.scale;
  }
  // Look for sustained misses, not a single long task, tab switch or
  // resize. Never oscillate between sizes during an interaction.
  measure(ms:number,expanded:boolean) {
    if(this.cooldown>0){this.cooldown--;return false;}
    if(ms<1 || this.scale<.65 || this.software)return false;
    this.slow=Math.max(0,this.slow+(ms>(expanded?47:66)?1:-1));
    if(this.slow<10)return false;
    this.slow=0;
    this.cooldown=32;
    this.scale*=.82;
    return true;
  }
  prepare(scene:THREE.Object3D) {
    if(!this.software)return;
    setSoftwareLighting(scene);
  }
}
