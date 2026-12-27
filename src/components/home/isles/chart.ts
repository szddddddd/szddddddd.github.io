import type { Resident } from './folk';
import type { Joint, Studio } from './studio';

export const sites={
  chart:{x:4.3,y:3.95,z:.2,angle:.64,height:50,v:36,h:54,zh:'灯塔群岛',en:'Lantern Isles'},
  home:{x:-.4,y:3.6,z:-1,angle:.64,height:48,v:21.4,h:23.4,zh:'风车港',en:'Windmill Port'},
  reef:{x:-11,y:2.5,z:33,angle:.49,height:39,v:12.4,h:15.6,zh:'铃珊湾',en:'Bellflower Cay'},
  keep:{x:35,y:4.7,z:-22,angle:.48,height:38,v:13.4,h:15.2,zh:'赤炉堡',en:'Cinder Keep'},
  vault:{x:0,y:3.75,z:0,angle:.38,height:35,v:11.7,h:14.6,zh:'沉锁地牢',en:'The Sunken Vault'},
  moon:{x:-39,y:5.8,z:-3,angle:.4,height:43,v:14,h:15.7,zh:'弦月峰',en:'Crescent Peak'},
} as const;
export type View={x:number;y:number;z:number;angle:number;height:number;v:number;h:number};
// Look down the strait on a phone. Leave the whale and the rays on
// opposite sides of the port, within reach without panning.
export const portraitChart:View={ x:2.2,y:2.5,z:.85,angle:2.13,height:76,v:48,h:48.3 };
export type Site=keyof typeof sites;
export type Region=Exclude<Site,'chart'>;
export type Lair='reef'|'vault'|'moon';

// The three notes survive excursions between islands. A repeat visit can
// replay the encounter without altering the other islands.
export class Chimes {
  mask=0;
  struck=[-99,-99,-99];
  finale=-99;
  get awake() { return this.mask===7; }
  has(i:number) { return (this.mask & (1<<i))!==0; }
  strike(i:number,seconds:number,reduced:boolean) {
    this.mask|=1<<i;
    this.struck[i]=reduced?-99:seconds;
    if(this.awake)this.finale=reduced?-99:seconds;
  }
  pulse(t:number,i?:number,span=1) {
    const dt=t-(i===undefined?this.finale:this.struck[i]);
    return dt<0||dt>span?0:Math.sin(dt*Math.PI/span);
  }
  rise(t:number) {
    if(!this.awake)return 0;
    const f=Math.min(1,Math.max(0,t-this.finale)/1.3);
    return f*f*(3-2*f);
  }
  reset() { this.mask=0; this.struck.fill(-99);this.finale=-99; }
}

export interface Island {
  model:Studio;
  residents:Resident[];
  doorway?:Joint;
  guardian?:Joint;
  chimes?:Chimes;
  notes?:Joint[];
}
