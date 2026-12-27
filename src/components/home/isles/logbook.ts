import { sites, type Site, type Lair } from './chart';
import { glyph, portrait } from './glyphs';
import { people, locals, legends, type Person, type Words } from './legends';
import { coasts, lairs, type World } from './world';
import chartStyles from './logbook.css?inline';

interface Actions {
  visit: (site:Site)=>void;
  greet: (person:Person)=>void;
  chime: ()=>void;
  again: ()=>void;
  more: ()=>void;
  dismiss: ()=>void;
  whale: ()=>void;
  rays: ()=>void;
}
const destinations = ['chart',...coasts] as const;
const navNames:Words[]=[['全景','Chart'],['风车港','Port'],['铃珊湾','Cay'],['赤炉堡','Keep'],['弦月峰','Peak']];
const cross='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none"><path stroke="currentColor" stroke-width="1.7" d="M4 4l10 10M4 14 14 4"/></svg>';

export class Logbook {
  private index:0|1;
  private elements:HTMLElement[]=[];
  private controls:HTMLElement;
  private shelf:HTMLElement;
  private opener:HTMLButtonElement;
  private speech:HTMLElement;
  private journal:HTMLDialogElement;
  private tip:HTMLElement;
  readonly marks:HTMLElement;
  private title:HTMLElement;
  private status:HTMLElement;
  private controller=new AbortController();

  constructor(private room:HTMLDialogElement,zh:boolean,private world:World,private act:Actions) {
    // A regular CSS import here would be hoisted into the page head by
    // Astro and block the initial print even when nobody opens the chart.
    const style=document.createElement('style');
    style.textContent=chartStyles;
    document.head.append(style);
    this.elements.push(style);
    this.index=zh?0:1;
    this.title=room.querySelector('#island-title')!;
    const add=<K extends keyof HTMLElementTagNameMap>(parent:Element,tag:K,name:string,html='')=>{
      const elem=document.createElement(tag);
      elem.className=name;
      elem.innerHTML=html;
      parent.append(elem);
      this.elements.push(elem);
      return elem;
    };
    this.marks=add(room,'div','chart-marks');
    this.marks.setAttribute('aria-hidden','true');
    this.tip=add(room,'div','chart-tip');
    this.tip.hidden=true;
    this.status=add(room,'div','chart-status');
    this.status.setAttribute('role','status');
    this.speech=add(room,'div','isle-voice');
    this.speech.hidden=true;
    this.speech.setAttribute('aria-live','polite');
    this.shelf=add(room.querySelector('.room-bottom')!,'nav','sea-chart',destinations.map((id,i)=>
      `<button type="button" data-port="${id}" aria-label="${id==='chart'?navNames[i][this.index]+' · ':''}${this.name(id)}" title="${this.name(id)}">${glyph(id)}<span>${navNames[i][this.index]}</span></button>`
    ).join(''));
    this.shelf.setAttribute('aria-label',zh?'群岛海图':'Island chart');
    this.controls=add(room.querySelector('.room-tools')!,'div','isle-actions');
    this.opener=add(room.querySelector('.room-top')!,'button','log-opener',
      `${glyph('book')}<span>${zh?'航海志':'Logbook'}</span>`);
    this.opener.type='button';
    this.opener.setAttribute('aria-haspopup','dialog');
    this.opener.setAttribute('aria-label',zh?'航海志':'Logbook');
    this.journal=add(room,'dialog','isle-log');
    this.journal.setAttribute('aria-label',zh?'航海志':'Logbook');
    const {signal}=this.controller;
    room.addEventListener('click',this.handle,{signal});
    this.journal.addEventListener('cancel',e=>e.stopPropagation(),{signal});
    this.journal.addEventListener('click',e=>{
      if(e.target===this.journal)this.journal.close();
    },{signal});
  }

  name(id:Site) { return sites[id][this.index?'en':'zh']; }

  private handle=(e:MouseEvent)=>{
    const b=(e.target as Element).closest('button');
    if(!b)return;
    if(b===this.opener){ this.open();return; }
    if(this.journal.contains(b))this.journal.close();
    if(b.dataset.port){
      // Restore focus before visit() replaces the active control. Doing it
      // afterwards forces a synchronous layout of the new island's UI.
      if(this.controls.contains(b))this.room.querySelector('canvas')?.focus({preventScroll:true});
      this.act.visit(b.dataset.port as Site);
    }
    if(b.dataset.greet)this.act.greet(b.dataset.greet as Person);
    switch(b.dataset.log){
      case 'chime': this.act.chime();break;
      case 'again': this.act.again();break;
      case 'more': this.act.more();break;
      case 'dismiss': this.act.dismiss();break;
      case 'whale': this.act.whale();break;
      case 'rays': this.act.rays();break;
    }
  };

  private open() {
    const i=this.index,zh=!i;
    const story=zh
      ? '守灯人说，冬至那天，一头鲸游进了星空。他每晚留下三盏灯，等它认出回家的航路。'
      : 'One midwinter night a whale swam up into the stars. The keeper leaves three lamps burning to help it find its way home.';
    const log=this.world.log;
    const where:Words[]=[['敲响三只浮铃','Ring the three buoys'],['解开炉前的锁','Open the three seals'],['校准山顶星盘','Align the star rings']];
    this.journal.innerHTML=`<article>
      <button type="button" class="log-close" aria-label="${zh?'合上航海志':'Close logbook'}">${cross}</button>
      <section>
        <h3>${glyph('book')}${zh?'航海志':'Logbook'}</h3>
        <p>${story}</p>
        <div class="log-lamps">${lairs.map((id,n)=>{
          const mask=log.read(id),stars=this.stars(mask);
          return `<button type="button" data-port="${id}">
            ${glyph(id==='vault'?'keep':id)}<span><b>${this.name(id)}</b><small>${mask===7?legends[id].title[i]+(zh?'已醒来':' is awake'):where[n][i]}</small></span>${stars}</button>`;
        }).join('')}</div>
        <button type="button" data-log="rays">${glyph('rays')}${zh?'北汊海峡的鳐鱼':'Rays of the Narrows'}</button>
        ${log.complete?`<button type="button" class="log-whale" data-log="whale">${glyph('whale')}${zh?'去看渡星鲸':'Find the Starwhale'}</button>`:''}
        <small class="log-pilot">${zh?'拖动旋转，双指或滚轮缩放，按住 Shift 拖动平移。点罗盘回到群岛全景。':'Drag to turn, pinch or scroll to zoom, Shift-drag to pan. Use the compass to return to the chart.'}</small>
      </section>
      <section>
        <h3>${zh?'岛上人家':'Island folk'}</h3>
        <div class="log-folk">${locals.map(id=>`<button type="button" data-greet="${id}">
          ${portrait(id)}<span><b>${people[id].name[i]}</b><small>${this.name(people[id].island)}</small></span>
        </button>`).join('')}</div>
      </section>
    </article>`;
    this.journal.showModal();
    this.journal.scrollTop=0;
  }

  private stars(mask:number) {
    const total=(mask&1)+((mask>>1)&1)+(mask>>2);
    return `<span class="log-stars" role="img" aria-label="${total} / 3">${[1,2,4].map(bit=>`<i class="${mask&bit?'lit':''}"></i>`).join('')}</span>`;
  }

  select(site:Site) {
    if(this.journal.open)this.journal.close();
    this.closeSpeech();
    this.hint('');
    this.room.dataset.site=site;
    this.title.textContent=this.name(site);
    const keys=this.index?'Arrow keys turn and tilt. Zoom with + or −. Home returns to the chart. Find people and places in the logbook.':'用方向键旋转和俯仰，加减键缩放，Home 返回全景。打开航海志可以访问各地和居民。';
    this.room.querySelector('canvas')?.setAttribute('aria-label',this.name(site)+' · '+keys);
    this.shelf.querySelectorAll('button').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.port===(site==='vault'?'keep':site)));
    });
    this.controls.innerHTML='';
    if(site==='keep')this.controls.innerHTML=`<button type="button" data-port="vault">${glyph('keep')}${this.index?'Enter vault':'进入地牢'}</button>`;
    if(site==='reef'||site==='moon'||site==='vault')this.signal(site);
    this.opener.toggleAttribute('data-lit',this.world.log.complete);
    this.status.textContent=this.name(site);
  }

  signal(site:Lair) {
    const tale=legends[site],mask=this.world.log.read(site);
    const action=mask===7?'again':'chime';
    const text=mask===7?(this.index?'Replay':'再来一次'):tale.action[this.index];
    const previous=this.controls.querySelector<HTMLButtonElement>('[data-log]');
    const b=previous||document.createElement('button');
    b.type='button';
    b.dataset.log=action;
    b.innerHTML=`<span>${text}</span>${this.stars(mask)}`;
    if(!previous) {
      this.controls.append(b);
      if(site==='vault')this.controls.insertAdjacentHTML('beforeend',`<button type="button" data-port="keep">${this.index?'Exit':'出地牢'}</button>`);
    }
    this.opener.toggleAttribute('data-lit',this.world.log.complete);
  }

  announce(text:string) { this.status.textContent=text; }

  speak(art:string,name:string,line:string,more?:'more'|'whale') {
    const i=this.index;
    const carry=this.speech.contains(document.activeElement);
    this.speech.innerHTML=`${art}<div><b>${name}</b><p>${line}</p>
      ${more?`<button type="button" data-log="${more}">${more==='whale'?(i?'Find the Starwhale':'去看渡星鲸'):(i?'Go on':'再聊一句')}</button>`:''}
      </div><button type="button" data-log="dismiss" aria-label="${i?'Close':'收起'}">${cross}</button>`;
    this.speech.hidden=false;
    if(carry)this.speech.querySelector('button')?.focus({preventScroll:true});
  }

  talk(id:Person,n:number) {
    const {name,lines}=people[id];
    this.speak(portrait(id),name[this.index],lines[n][this.index],n===0?'more':undefined);
  }
  legend(site:Lair) {
    const t=legends[site];
    this.speak(glyph('star'),t.title[this.index],t.answer[this.index],this.world.log.complete?'whale':undefined);
  }

  get speechTop() { return this.speech.hidden?undefined:this.speech.offsetTop; }
  get speaking() { return !this.speech.hidden; }
  closeSpeech() {
    const restore=this.speech.contains(document.activeElement);
    this.speech.hidden=true;
    this.speech.replaceChildren();
    if(restore)this.room.querySelector('canvas')?.focus({preventScroll:true});
  }
  hint(text:string,x=0,y=0) {
    if(!text){ if(!this.tip.hidden)this.tip.hidden=true; return; }
    if(this.tip.textContent!==text)this.tip.textContent=text;
    this.tip.hidden=false;
    this.tip.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
  }

  dispose() {
    this.controller.abort();
    this.journal.close();
    this.elements.forEach(e=>e.remove());
    delete this.room.dataset.site;
  }
}
