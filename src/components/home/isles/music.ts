import type { Lair } from './chart';

// A short melodic phrase shared by the buoy bells, the iron seals and
// the orrery. Nothing runs, downloads or makes sound before a deliberate tap.
const figures={
  reef:[0,4,7], vault:[-12,-5,0], moon:[7,11,14],
};
const speaker=`<svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">
  <path d="M2 7h3l4-4v14l-4-4H2Z"/>
  <path class="quiet" d="m13 8 4 4m0-4-4 4"/>
  <path class="ringing" d="M12.5 7.3a4.2 4.2 0 0 1 0 5.4M15 4a8.4 8.4 0 0 1 0 12"/>
</svg>`;

export class MusicBox {
  private context?:AudioContext;
  private level?:GainNode;
  private button=document.createElement('button');
  constructor(room:HTMLDialogElement,zh:boolean) {
    if(!window.AudioContext)return;
    const button=this.button;
    button.type='button';
    button.className='icon-button island-sound';
    button.innerHTML=speaker;
    button.setAttribute('aria-pressed','false');
    button.title=zh?'岛上的声音':'Island sounds';
    button.setAttribute('aria-label',button.title);
    button.onclick=()=>{
      if(this.context){this.hush();return;}
      try {
        const ctx=this.context=new AudioContext({latencyHint:'interactive'});
        this.level=ctx.createGain();
        this.level.gain.value=.28;
        this.level.connect(ctx.destination);
        void ctx.resume().catch(()=>this.hush());
        this.tone(4,0,.62);
        this.tone(11,.13,.84);
        button.setAttribute('aria-pressed','true');
      } catch {this.hush();button.hidden=true;}
    };
    room.querySelector('.room-options')!.append(button);
  }

  private tone(note:number,delay:number,duration:number,partial=2.01,weight=.5) {
    const ctx=this.context,level=this.level;
    if(!ctx||!level)return;
    const at=ctx.currentTime+delay;
    const hz=329.628*2**(note/12);
    for(const h of [1,partial]) {
      const voice=ctx.createOscillator(),env=ctx.createGain();
      voice.type='sine';
      voice.frequency.setValueAtTime(hz*h*1.007,at);
      voice.frequency.exponentialRampToValueAtTime(hz*h,at+.064);
      env.gain.setValueAtTime(.0001,at);
      env.gain.exponentialRampToValueAtTime(h===1?weight:.21*weight,at+.017);
      env.gain.exponentialRampToValueAtTime(.0001,at+(h===1?duration:duration*.61));
      voice.connect(env).connect(level);
      voice.start(at);
      voice.stop(at+duration+.015);
    }
  }

  chime(site:Lair,n:number,complete:boolean) {
    if(!this.context)return;
    const metal=site==='vault';
    this.tone(figures[site][n],0,metal?1.65:1.28,metal?2.73:2.015);
    if(complete){
      figures[site].forEach((pitch,i)=>this.tone(pitch,.28+i*.15,1.85,2,.24));
      this.tone(site==='moon'?19:12,.76,2.15,2.01,.22);
    }
  }

  gate() {
    this.tone(-17,0,1.38,3.16);
    this.tone(-12,.15,1.13,1.91);
  }
  splash() {
    [7,14,11].forEach((pitch,i)=>this.tone(pitch,.32+i*.24,.83,2.43,.21));
  }
  call() {
    const ctx=this.context,level=this.level;
    if(!ctx||!level)return;
    for(const h of [1,2.006]) {
      const voice=ctx.createOscillator(),env=ctx.createGain(),at=ctx.currentTime+.32;
      voice.frequency.setValueAtTime(119*h,at);
      voice.frequency.exponentialRampToValueAtTime(242*h,at+.89);
      voice.frequency.exponentialRampToValueAtTime(154*h,at+2.7);
      env.gain.setValueAtTime(.001,at);
      env.gain.linearRampToValueAtTime(.35/h,at+.69);
      env.gain.exponentialRampToValueAtTime(.001,at+2.77);
      voice.connect(env).connect(level);
      voice.start(at);
      voice.stop(at+2.8);
    }
    [0,4,7,11,14,19].forEach((n,i)=>this.tone(n,.72+i*.25,1.83,2.008,.175));
  }

  hush() {
    this.button.setAttribute('aria-pressed','false');
    const ctx=this.context;
    if(ctx) {
      this.level?.gain.setTargetAtTime(0,ctx.currentTime,.012);
      window.setTimeout(()=>void ctx.close().catch(()=>{}),72);
    }
    this.level=this.context=undefined;
  }
  dispose() { this.hush();this.button.remove(); }
}
