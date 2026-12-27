// Integration checks for the WebGL scene and the three illustrated project links.
import assert from 'node:assert/strict';
import { launch, serve } from './server.mjs';
const site=await serve();
const browser=await launch(true);
const issues=[];
const viewport={width:1366,height:850};
const surface='voxel-habitat';
async function setup(options={}) {
  const p=await browser.newPage({viewport,...options});
  p.setDefaultTimeout(20000);
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{ if(m.type()==='error') issues.push(m.text().slice(0,350)); });
  await p.goto(site.url+'/zh/',{waitUntil:'load'});
  await p.locator(surface+'[data-ready]').waitFor({timeout:45000});
  return p;
}
const scene=p=>p.locator(surface);
const pose=p=>scene(p).evaluate(s=>({
  yaw:s.angle,zoom:s.zoom,height:s.height,time:s.time,spin:s.spin,
  sky:s.sky,wide:s.room.open,ready:s.hasAttribute('data-ready'),sun:s.scene.userData.daylight,
  active:s.visible && !document.hidden,
}));
const wait=(p,fn)=>p.waitForFunction(fn);
// Measure a landmark through the actual projection matrix, without assuming
// how the controller converts a mouse wheel or a pinch into camera movement.
const landmark=(p,x,y)=>scene(p).evaluate((s,[x,y])=>{
  const r=s.canvas.getBoundingClientRect();
  return s.focusPoint.clone().set(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height,0)
    .unproject(s.camera).toArray();
},[x,y]);
async function expectAt(p,world,x,y) {
  const [u,v]=await scene(p).evaluate((s,world)=>{
    const r=s.canvas.getBoundingClientRect();
    const point=s.focusPoint.clone().fromArray(world).project(s.camera);
    return [r.left+r.width*(1+point.x)/2,r.top+r.height*(1-point.y)/2];
  },world);
  assert(Math.hypot(u-x,v-y)<.5,`anchor moved to ${u},${v} instead of ${x},${y}`);
}
const drag=async (p,x,y,dx,dy)=>{
  await p.mouse.move(x,y);
  await p.mouse.down();
  await p.mouse.move(x+dx,y+dy,{steps:8});
  await p.mouse.up();
};
async function testWater(p) {
  // Inspect the real framebuffer. No transparent or clipped stripes are
  // allowed at the edges of the expanded ocean, even when zoomed out.
  const alphas=await scene(p).evaluate(s=>{
    s.draw();
    const gl=s.renderer.getContext();
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const sample=new Uint8Array(4);
    const alpha=[];
    for (const x of [1,w/2,w-2]) for(const y of [1,h/2,h-2]) {
      gl.readPixels(x|0,y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);
      alpha.push(sample[3]);
    }
    return alpha;
  });
  assert(alphas.every(a=>a===255),'Gaps at sea '+alphas);
}

// Hold both downloads independently. A very early tap should be honoured,
// and a late module must not reopen a dialog the visitor already dismissed.
async function testEarlyVisit() {
  const p=await browser.newPage({viewport,reducedMotion:'reduce'});
  p.on('pageerror',error=>issues.push(error.message));
  const engine=Promise.withResolvers(), chart=Promise.withResolvers();
  try {
    await p.route(/voxelHabitat\.[^/]+\.js$/,async route=>{await engine.promise;await route.continue();});
    await p.route(/voyage\.[^/]+\.js$/,async route=>{await chart.promise;await route.continue();});
    await p.goto(site.url+'/zh/',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('voxel-habitat:is([data-booting],[data-postcard])');
    await p.click('.turntable');
    await p.waitForSelector('[data-explore][aria-busy=true]');
    engine.resolve();
    await p.waitForSelector('.island-room[open]',{timeout:45000});
    assert.equal(await p.locator('[data-explore][aria-busy]').count(),0);
    await p.keyboard.press('Escape');
    await p.waitForSelector('.island-room',{state:'hidden'});
    chart.resolve();
    await wait(p,()=>!document.querySelector('voxel-habitat').charting);
    assert(await scene(p).evaluate(s=>!s.room.open && !s.voyage && s.graphics.contains(s.canvas)));

    await p.click('[data-explore]');
    await p.waitForSelector('.island-room[data-site=chart][open]');
    await p.click('.sea-chart [data-port=keep]');
    await p.click('.isle-actions [data-port=vault]');
    await p.waitForSelector('.island-room[data-site=vault]');
    await p.keyboard.press('Escape');
    await p.click('[data-explore]');
    await p.waitForSelector('.island-room[data-site=chart][open]');
    assert.equal(await p.locator('.island-room canvas').count(),1);
    assert.equal(await p.locator('.sea-chart').count(),1);
    console.log('Passed: early tap, cancelled chart download, direct vault visit and single chart on reopen.');
  } finally {engine.resolve();chart.resolve();await p.close();}
}

async function testLoading(startAngle) {
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  page.on('pageerror',error=>issues.push(error.message));
  const gate=Promise.withResolvers();
  try {
    await page.route(/voxelHabitat\.[^/]+\.js$/, async route=>{
      await gate.promise;
      await route.continue();
    });
    await page.goto(site.url+'/zh/',{waitUntil:'domcontentloaded'});
    const control=page.locator('.turntable');
    await control.waitFor();
    await control.focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForSelector('voxel-habitat[data-turned]');
    const rect=await control.boundingBox();
    const x=rect.x+rect.width/2, y=rect.y+rect.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x-90,y,{steps:4});
    gate.resolve();
    await wait(page,()=>!!document.querySelector('voxel-habitat').volume);
    await page.waitForTimeout(250);
    assert(await control.isVisible(),'Loading must not interrupt an active gesture');
    await page.mouse.move(x-120,y);
    const degrees=Number(await control.getAttribute('aria-valuenow'));
    assert.equal(degrees,65);
    await page.mouse.up();
    await page.waitForSelector('voxel-habitat[data-ready]');
    assert(await control.isHidden());
    assert(Math.abs((await pose(page)).yaw-startAngle-degrees*Math.PI/180)<.0001);
    assert.equal(await page.evaluate(()=>document.activeElement.tagName),'CANVAS');
    const supported=await scene(page).evaluate(s=>{
      window.loss=s.renderer.getContext().getExtension('WEBGL_lose_context');
      window.loss?.loseContext();
      return !!window.loss;
    });
    if (supported) {
      await page.waitForSelector('voxel-habitat[data-turntable]');
      await control.press('ArrowRight');
      assert.equal(await control.getAttribute('aria-valuenow'),'70');
      await page.waitForTimeout(250);
      await page.evaluate(()=>window.loss.restoreContext());
      await page.waitForSelector('voxel-habitat[data-ready]');
      assert(Math.abs((await pose(page)).yaw-startAngle-70*Math.PI/180)<.0001);
      assert.equal(await page.evaluate(()=>document.activeElement.tagName),'CANVAS');
    }
    console.log('Passed: turning the island while loading, transferring focus, preserving the camera on GPU reset.');
  } finally { gate.resolve(); await page.close(); }
}
try {
  const p=await setup();
  const box=await p.locator('voxel-habitat canvas').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await wait(p,()=>document.querySelector('voxel-habitat').time>.1);
  const start=await pose(p);
  await drag(p,x,y,110,0);
  const release=await pose(p);
  assert(!release.wide && release.yaw<start.yaw-.8);
  await wait(p,()=>document.querySelector('voxel-habitat').spin===0);
  const end=await pose(p);
  assert(end.yaw<=release.yaw && Math.abs(end.yaw-release.yaw)<.46);
  await p.click('[data-explore]');
  await p.locator('.island-room[open]').waitFor();
  assert(Math.abs((await pose(p)).yaw-end.yaw)<.001);
  await p.click('.compass');
  await wait(p,()=>!document.querySelector('voxel-habitat').returning);
  assert.equal((await pose(p)).yaw,start.yaw);
  await drag(p,570,430,-95,120);
  assert((await pose(p)).height>60);
  await wait(p,()=>document.querySelector('voxel-habitat').spin===0);
  const target=await landmark(p,475,550);
  await p.mouse.wheel(0,-300);
  await wait(p,()=>document.querySelector('voxel-habitat').zoom>1.3);
  await expectAt(p,target,475,550);
  await wait(p,()=>{const s=document.querySelector('voxel-habitat');return s.zoom===s.targetZoom;});
  await expectAt(p,target,475,550);
  await p.click('.compass');
  await wait(p,()=>!document.querySelector('voxel-habitat').returning);
  const centered=await pose(p);
  assert.equal(centered.yaw,start.yaw);
  assert.equal(centered.zoom,1.07);
  assert.equal(centered.height,50);
  assert.equal(await p.evaluate(()=>scrollY),0);
  await p.click('[data-sky]');
  await p.click('[data-sky]');
  await wait(p,()=>document.querySelector('voxel-habitat').scene.userData.daylight<.06);
  assert.equal((await pose(p)).sky,'night');
  await p.click('[data-fishery=sail]');
  await p.waitForSelector('[data-fishery=sail]:disabled');
  await p.click('.island-room [data-motion-toggle]');
  await p.waitForSelector('[data-fishery=collect]:enabled');
  await p.click('[data-fishery=collect]');
  assert.match(await p.locator('.voyage-note').innerText(),/5/);
  await p.click('[data-fishery=sail]');
  await p.click('[data-fishery=collect]');
  assert.match(await p.locator('.voyage-note').innerText(),/10/);
  const paused=await pose(p);
  await p.keyboard.press('Escape');
  await p.waitForSelector('.island-room',{state:'hidden'});
  await p.waitForTimeout(260);
  const back=await pose(p);
  assert.equal(back.time,paused.time);
  assert.equal(back.yaw,paused.yaw);
  await p.locator('voxel-habitat canvas').focus();
  await p.keyboard.press('Home');
  await p.keyboard.press('ArrowRight');
  assert(Math.abs((await pose(p)).yaw-start.yaw-.16)<.0001);
  await p.keyboard.press('Enter');
  await p.waitForSelector('.island-room[open]');
  await p.click('[data-close]');
  await p.click('.island-paper [data-motion-toggle]');
  await wait(p,()=>document.documentElement.dataset.motion==='enabled');
  await p.click('[data-theme-switch]');
  await wait(p,()=>document.querySelector('voxel-habitat').scene.userData.daylight<.05);
  await p.click('[data-theme-switch]');
  await wait(p,()=>document.querySelector('voxel-habitat').scene.userData.daylight>.95);
  console.log('Passed: rotation, inertia, modal, compass, tilt, cursor-centered zoom, day and night, fishing and keyboard controls.');

  await p.evaluate(()=>scrollTo({top:document.querySelector('.home-selected').offsetTop,behavior:'instant'}));
  await wait(p,()=>!document.querySelector('voxel-habitat').visible);
  const sleepTime=(await pose(p)).time;
  await p.waitForTimeout(320);
  assert.equal((await pose(p)).time,sleepTime);
  for (const effect of ['splats','slices','birds']) {
    const art=p.locator('cover-study[data-effect="'+effect+'"]');
    await art.hover();
    await p.waitForFunction(name=>{
      const c=document.querySelector('cover-study[data-effect="'+name+'"] canvas');
      return c && Number(c.style.opacity)>.4;
    },effect);
    await p.mouse.move(5,20);
    await p.waitForFunction(name=>Number(document.querySelector('cover-study[data-effect="'+name+'"] canvas').style.opacity)===0,effect);
  }
  const book=p.locator('.desk-book').nth(1);
  const print=book.locator('.print');
  const initial=await print.evaluate(el=>getComputedStyle(el).transform);
  await book.locator('.desk-label').hover();
  await p.waitForTimeout(420);
  assert.notEqual(await print.evaluate(el=>getComputedStyle(el).transform),initial);
  assert.equal((await pose(p)).active,false);
  await p.click('.back-to-port');
  await wait(p,()=>scrollY===0 && document.querySelector('voxel-habitat').visible);
  await p.waitForTimeout(300);
  assert((await pose(p)).time>sleepTime);
  console.log('Passed: hover studies, book covers and suspending rendering below the fold.');

  await p.click('[data-explore]');
  await p.click('.island-room [data-motion-toggle]');
  await p.click('[data-sky]');
  await p.click('[data-sky]');
  await p.click('[data-zoom=reset]');
  for (let i=0;i<3;i++) await p.click('[data-zoom=out]');
  for(const [width,height] of [[390,844],[320,915],[915,390],[1560,800]]) {
    await p.setViewportSize({width,height});
    await p.waitForTimeout(140);
    await testWater(p);
    const bounds=await p.locator('.room-tools').boundingBox();
    assert(bounds.x>=0 && bounds.x+bounds.width<=width && bounds.y+bounds.height<=height);
  }
  await p.setViewportSize(viewport);
  await p.waitForTimeout(180);
  await p.click('[data-close]');
  await p.waitForSelector('.island-room',{state:'hidden'});
  await p.close();
  console.log('Passed: landscape and portrait sea coverage at minimum zoom.');

  const mobile=await setup({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  await mobile.locator('[data-explore]').tap();
  const canvas=mobile.locator('.island-room canvas');
  await canvas.waitFor();
  const first=await pose(mobile);
  if(browser.browserType().name()==='chromium') {
    const input=await mobile.context().newCDPSession(mobile);
    const points=(x1,x2,y)=>[{x:x1,y,id:4},{x:x2,y,id:5}];
    const send=(type,touchPoints)=>input.send('Input.dispatchTouchEvent',{type,touchPoints});
    const shore=await landmark(mobile,135,310);
    await send('touchStart',points(95,175,310));
    await send('touchMove',points(70,254,365));
    await send('touchEnd',[]);
    const pinch=await pose(mobile);
    assert(pinch.zoom>first.zoom*1.5);
    assert.equal(pinch.time,first.time);
    await expectAt(mobile,shore,162,365);
    await mobile.locator('[data-zoom=reset]').tap();
    assert.equal((await pose(mobile)).zoom,first.zoom);
  }
  await mobile.locator('[data-close]').tap();
  assert.equal(await mobile.locator('cover-study canvas').count(),0);
  await mobile.close();
  console.log('Passed: pinch zoom with a moving midpoint, touch gestures and reduced-motion mode.');
  await testLoading(start.yaw);
  await testEarlyVisit();
  assert.deepEqual(issues,[]);
} finally { await browser.close(); site.close(); }
