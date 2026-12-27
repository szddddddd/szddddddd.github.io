// Exercise both ways into each encounter. Project real 3D locations to
// viewport pixels and use pointer input, including on a small touch screen.
import assert from 'node:assert/strict';
import { launch, serve } from './server.mjs';
const site=await serve(), browser=await launch(true);
const issues=[];
async function sail(width,height,zh) {
  const phone=Math.min(width,height)<=530;
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:phone});
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||/INVALID_OPERATION/.test(m.text()))issues.push(m.text().slice(0,260));});
  const requested=[];
  p.on('request',r=>requested.push(r.url()));
  const c=sel=>p.locator(sel);
  const click=sel=>phone?c(sel).tap():c(sel).click();
  const view=c('voxel-habitat');
  const start=async()=>{
    await p.waitForSelector('voxel-habitat:is([data-ready],[data-postcard])',{timeout:45000});
    await click('[data-explore]');
    await p.waitForSelector('.island-room[data-site=chart][open]',{timeout:30000});
    await p.waitForTimeout(140);
  };
  const point=async(k,i=0)=>{
    const [x,y]=await view.evaluate((s,[k,i])=>{
      const v=s.focusPoint.clone(),cam=s.camera,world=s.voyage.world;
      if(k==='bell'||k==='seal'||k==='ring') {
        const id={bell:'reef',seal:'vault',ring:'moon'}[k];
        world.at(id).notes[i].point(v,0,k==='ring'?0:1,0);
      } else if(k==='gate')world.at('keep').doorway.point(v);
      else if(k==='rays')world.shoal.lead.point(v);
      else if(k==='whale')world.visitor.back.point(v,0,.7,0);
      else if(k==='main')v.set(-1,3.7,0);
      else if(['reef','moon','keep'].includes(k)){
        v.copy(world.at(k).model.root.position);v.y=k==='reef'?2:5;
      }else {
        const actor=s.scene.getObjectByName('terraria-'+k);
        if(actor){actor.getWorldPosition(v);v.y+=1;}
        else world.at(s.voyage.site).residents.find(r=>r.role===k).feet.point(v,0,1.12,0);
      }
      v.project(cam);
      const rect=s.canvas.getBoundingClientRect();
      return [rect.left+rect.width*(1+v.x)/2,rect.top+rect.height*(1-v.y)/2];
    },[k,i]);
    assert(x>=0&&y>=0&&x<width&&y<height,'Offscreen '+k+' at '+x+','+y);
    const top=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.tagName,[x,y]);
    assert.equal(top,'CANVAS','Blocked hit for '+k+' by '+top);
    if(phone) await p.touchscreen.tap(x,y);
    else await p.mouse.click(x,y);
  };
  const check=id=>c('.island-room[data-site='+id+'][open]').waitFor({timeout:4000});
  const go=async id=>{await click('.sea-chart [data-port='+id+']');await check(id);};
  const mask=()=>view.evaluate(s=>s.voyage.world.at(s.voyage.site).chimes.mask);
  const viewportCheck=async()=>{
    const buttons=c('.room-tools'),nav=c('.sea-chart');
    const [a,b]=await Promise.all([buttons.boundingBox(),nav.boundingBox()]);
    for(const r of [a,b])assert(r.x>=-1&&r.x+r.width<=width+1&&r.y>0&&r.y+r.height<=height+1,JSON.stringify(r));
    assert(a.y+a.height<=b.y+.5||b.x+b.width<=a.x+.5,'Chart overlaps controls');
    assert.equal(await c('.island-room').evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  };
  async function greet(id){
    await point(id);
    await c('.isle-voice:not([hidden]) [data-log=more]').waitFor({timeout:2200});
    assert.equal(await view.evaluate(s=>s.voyage.talking),id);
    const top=await c('.isle-voice').boundingBox();
    const y=await view.evaluate(s=>{
      const v=s.focusPoint.clone().project(s.camera),r=s.canvas.getBoundingClientRect();
      return r.top+r.height*(1-v.y)/2;
    });
    if(width<=530||height>640)assert(y<top.y-8,'Dialogue covers '+id+' at '+width);
    else assert(top.x+top.width<width/2-8,'Side dialogue covers '+id+' at '+width);
    const first=await c('.isle-voice p').innerText();
    await click('[data-log=more]');
    assert.notEqual(first,await c('.isle-voice p').innerText());
    if(!phone)await p.keyboard.press('Escape');
    else await click('[data-log=dismiss]');
    assert(!await c('.isle-voice').isVisible());
  }
  try{
    await p.goto(site.url+(zh?'/zh/':'/'),{waitUntil:'load'});
    await p.waitForSelector('voxel-habitat:is([data-ready],[data-postcard])',{timeout:50000});
    assert(!requested.some(n=>/\/voyage[.]/i.test(n)),'Chart requested by the homepage');
    await start();
    await viewportCheck();
    const t=await view.evaluate(s=>s.time);
    assert(await view.evaluate(s=>!s.voyage.music.context));
    if(await p.evaluate(()=>typeof window.AudioContext==='function')){
      await click('.island-sound');
      await p.waitForFunction(()=>document.querySelector('voxel-habitat').voyage.music.context?.state==='running');
    }else{
      assert.equal(await c('.island-sound').count(),0,'Unavailable audio should not leave a dead control');
    }
    await click('.log-opener');
    assert.equal(await c('[data-greet]').count(),10);
    await p.keyboard.press('Escape');
    await check('chart');
    assert(await c('.isle-log').isHidden());
    await point('main'); await check('home');
    for(const id of ['guide','miller','dryad','keeper','stylist','merchant'])await greet(id);
    await go('chart');await point('reef');await check('reef');await viewportCheck();
    await greet('diver');
    for(const [i,m] of [[2,4],[0,5],[1,7]]){
      await point('bell',i);
      assert.equal(await mask(),m,'bell '+i+' at '+width);
    }
    assert(await c('.isle-voice').isVisible());
    await click('[data-log=again]');
    assert.equal(await mask(),0);
    for(let n=0;n<3;n++)await click('[data-log=chime]');
    assert.equal(await mask(),7);
    await go('chart');await point('keep');await check('keep');
    await greet('smith');
    await point('gate');await check('vault');await viewportCheck();
    assert(await c('[data-sky]').isHidden());
    await greet('scribe');
    for(const i of [1,2,0])await point('seal',i);
    assert.equal(await mask(),7);
    assert((await view.evaluate(s=>s.voyage.cellar.userData.cellar))===true);
    await click('.isle-actions [data-port=keep]');await check('keep');
    await go('chart');await point('moon');await check('moon');
    await greet('sage');
    for(const i of [0,1,2])await point('ring',i);
    assert.equal(await mask(),7);
    await click('.isle-voice [data-log=whale]');
    assert(await view.evaluate(s=>!!s.voyage.world.visitor?.model.root.visible));
    await click('.compass');await check('chart');
    await point('whale');assert(await view.evaluate(s=>s.voyage.watching));
    await click('.compass');
    await click('.log-opener');await click('.isle-log [data-log=rays]');
    assert(await view.evaluate(s=>s.voyage.watching));
    await click('.compass');
    await point('rays');assert(await view.evaluate(s=>s.voyage.watching));
    await click('.log-opener');await click('[data-greet=scribe]');
    await check('vault');assert(await c('.isle-voice').isVisible());
    await click('[data-close]');
    await c('.island-room').waitFor({state:'hidden'});
    assert(await view.evaluate(s=>[...s.voyage.world.outer.values()].every(e=>!e.island.model.root.visible)));
    assert.equal(await view.evaluate(s=>s.time),t);
    assert(await view.evaluate(s=>!s.voyage.music.context));
    await start();await go('reef');assert.equal(await mask(),7);
    await click('[data-close]');
    if(!phone) {
      await p.reload();await start();await go('moon');assert.equal(await mask(),7);
      await click('.log-opener');assert(await c('.isle-log [data-log=whale]').isVisible());
    }
    console.log('Passed: '+width+'×'+height+' '+(zh?'Chinese':'English')+' navigation, portraits, projected hits, dungeon, replay, whale and return.');
  }finally{await p.close();}
}
try{
  await sail(1440,900,true);
  await sail(390,844,false);
  await sail(320,568,true);
  await sail(568,320,false);
  assert.deepEqual(issues.slice(0,3),[]);
}finally{await browser.close();site.close();}
