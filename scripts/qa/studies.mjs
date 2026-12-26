// Exercises the project illustrations and interactive studies using the
// actual production build. All touch gestures go through a browser input device.
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { launch,serve } from './server.mjs';

const site=await serve();
const browser=await launch(true);
const failures=[];
const makePage=async (options={})=>{
  const p=await browser.newPage({viewport:{width:1240,height:850},...options});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>failures.push(e.message));
  p.on('response',r=>{ if(r.status()>=400)failures.push(r.url()+' '+r.status()); });
  return p;
};
const center=async locator=>{
  await locator.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}));
  await locator.page().waitForTimeout(180);
  return locator.boundingBox();
};
const visit=async(p,path)=> {
  await p.goto(site.url+path,{waitUntil:'load'});
  await p.evaluate(()=>document.fonts.ready);
};
try {
  for (const [file,left] of [['aliased',16],['task3',2247]]) {
    const raw=await sharp('public/projects/bme1312/qualitative-comparison.png')
      .extract({left,top:49,width:554,height:554}).removeAlpha().raw().toBuffer();
    const slice=await sharp('dist/studies/mri/'+file+'.webp').removeAlpha().raw().toBuffer();
    assert(raw.equals(slice),'The '+file+' comparison is not identical to its source.');
  }
  const p=await makePage();
  await visit(p,'/projects/');
  const all=await p.locator('.work-thumb img').all();
  assert.equal(all.length,8);
  for(const img of all) {
    await center(img);
    await img.evaluate(i=>i.decode());
    assert(await img.evaluate(i=>i.naturalWidth>0));
  }
  assert.equal(await p.locator('cover-study video').count(),0,'Do not download videos before interaction');
  for(const film of ['arm','balance','envelopes']) {
    const selector='cover-study[data-film="'+film+'"]';
    const art=p.locator(selector);
    await center(art);
    await art.hover();
    const movie=art.locator('video');
    await p.waitForFunction(s=>{
      const video=document.querySelector(s+' video[data-running]');
      return video && video.currentTime>.15 && !video.paused;
    },selector);
    const data=await movie.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.muted,v.playsInline]);
    assert.deepEqual(data,[792,480,3.2,true,true]);
    await p.mouse.move(4,5);
    await p.waitForFunction(s=>document.querySelector(s+' video').paused,selector);
    assert.equal(await movie.getAttribute('data-running'),null);
  }
  const scan=p.locator('cover-study[data-effect="scan"]');
  const box=await center(scan);
  await p.mouse.move(box.x+16,box.y+45);
  await p.waitForFunction(()=>+document.querySelector('[data-effect="scan"] canvas')?.style.opacity>.95);
  await p.waitForTimeout(620);
  const pixels=()=>scan.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(290,215,2,1).data[0]);
  const a=await pixels();
  await p.mouse.move(box.x+box.width-16,box.y+45);
  await p.waitForTimeout(640);
  assert.notEqual(await pixels(),a,'The scan should follow pointer motion');
  await p.mouse.move(3,6);
  // Tab onto the title from the previous project. The artwork link is not
  // a second keyboard stop.
  const keyTarget=p.locator('#si190c h2 a');
  await center(keyTarget);
  await p.keyboard.press('Tab');
  await keyTarget.focus();
  await p.waitForSelector('#si190c video[data-running]');
  await p.keyboard.press('Tab');
  await p.waitForFunction(()=>document.querySelector('#si190c video').paused);
  console.log('Passed: all covers decode, three silent films, keyboard focus, scan gesture and exact MRI source pixels.');
  for (const slug of ['si190c','si140a','ti-cup-2026']) {
    await visit(p,'/projects/'+slug+'/');
    const film=p.locator('a.study-print.film');
    assert.equal(await film.locator('video').count(),0);
    await film.click();
    await p.waitForSelector('.film[data-playing]');
    await film.press('Space');
    await p.waitForFunction(()=>document.querySelector('.film video')?.paused);
    await film.press('Enter');
    await p.waitForSelector('.film[data-playing]');
    await p.waitForFunction(()=>document.querySelector('.film video')?.ended);
    assert.equal(await film.getAttribute('data-reel'),null);
  }
  console.log('Passed: play, pause, resume and end on all three film pages.');
  await visit(p,'/zh/projects/cs182/');
  const sculpture=p.locator('.teddy-study[data-live] canvas');
  await sculpture.waitFor();
  const stage=p.locator('.toy-stage');
  const start=await stage.screenshot();
  const slider=p.locator('.teddy-study input[type=range]');
  await slider.press('End');
  await p.waitForTimeout(100);
  const whole=await stage.screenshot();
  assert(!whole.equals(start),'Gather did not redraw the sculpture');
  const toy=await sculpture.boundingBox();
  await p.mouse.move(toy.x+toy.width/4,toy.y+toy.height/2);
  await p.mouse.down();
  await p.mouse.move(toy.x+toy.width/4+220,toy.y+toy.height/2,{steps:10});
  await p.mouse.up();
  await p.waitForTimeout(300);
  const turn=await stage.screenshot();
  assert(!turn.equals(whole),'Toy did not turn');
  await stage.locator('button').click();
  await p.mouse.move(5,5);
  await p.waitForTimeout(400);
  assert.equal(await slider.inputValue(),'61');
  assert((await stage.screenshot()).equals(start),'Reset should restore the original view');
  await sculpture.press('ArrowUp');
  assert(!(await stage.screenshot()).equals(start),'Arrow key did not tilt model');
  await sculpture.press('Home');
  console.log('Passed: WebGL point cloud composition, orbit, tilt and reset.');
  for(const mode of ['reduced','save-data']) {
    const safe=await makePage({reducedMotion:mode==='reduced'?'reduce':'no-preference'});
    if(mode==='save-data') await safe.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    const requests=[];
    safe.on('request',r=>{if(r.url().includes('/illustrations/motion/'))requests.push(r.url());});
    await visit(safe,'/zh/projects/');
    for (const item of await safe.locator('.work-thumb img').all()) await item.hover();
    await safe.waitForTimeout(200);
    assert.deepEqual(requests,[],mode);
    assert.equal(await safe.locator('cover-study video,cover-study canvas').count(),0,mode);
    await safe.close();
  }
  console.log('Passed: no motion downloads with reduced motion or Save-Data.');
  await visit(p,'/zh/projects/bme1312-proj2/');
  const stack=p.locator('.mask-study');
  await p.locator('a[href="#mri-layers"]').click();
  await center(stack);
  const intensity=stack.locator('input[type=range]');
  await intensity.press('Home');
  assert.equal(await intensity.getAttribute('aria-valuetext'),'0%');
  const sizeFix=await p.addStyleTag({content:'.mask-study{grid-template-columns:444px 1fr!important}.brain{width:444px!important;border-radius:0!important}'});
  const brainScan=stack.locator('.brain');
  // Playwright rounds the outer edges of an element screenshot outwards.
  // Align the SVG to device pixels before comparing it to the source.
  await brainScan.evaluate(node=>{
    const {x,y}=node.getBoundingClientRect();
    node.style.transform='translate('+(Math.ceil(x)-x)+'px,'+(Math.ceil(y)-y)+'px)';
  });
  const sample=async()=>sharp(await brainScan.screenshot({animations:'disabled'})).removeAlpha().raw().toBuffer();
  const original=sharp('public/projects/bme1312-proj2/multimodal-mri-segmentation.png');
  for(let i=0;i<4;i++){
    await stack.locator('.modality label').nth(i).click();
    const ref=await original.clone().extract({left:18+592*i,top:56,width:444,height:444}).removeAlpha().raw().toBuffer();
    const shown=await sample();
    assert.equal(shown.length,ref.length);
    let diff=0;
    for (let j=0;j<ref.length;j++) diff+=Math.abs(ref[j]-shown[j]);
    assert(diff/shown.length<1.5,'Misregistered MRI plane '+i+': '+diff/shown.length);
  }
  await intensity.press('End');
  const check=stack.locator('.regions label');
  for(const box of await check.all())await box.click();
  assert(await intensity.isDisabled(),'Opacity is unused without masks');
  for(let i=0;i<3;i++) {
    const box=check.nth(i);
    await box.click();
    assert(await intensity.isEnabled());
    const mask=await original.clone().extract({left:18+592*i,top:1071,width:444,height:444}).greyscale().raw().toBuffer();
    const data=await sample();
    let diff=0;
    for(let j=0;j<mask.length;j++){
      const colored=Math.abs(data[j*3]-data[j*3+2])>12;
      if (colored!==(mask[j]>120)) diff++;
    }
    assert(diff/mask.length<.01,'Misregistered reference mask '+i+': '+diff/mask.length);
    await box.click();
  }
  await sizeFix.evaluate(e=>e.remove());
  console.log('Passed: four aligned MRI panels and three independent masks against the original figure.');
  await visit(p,'/zh/projects/bme1312/');
  const range=p.locator('.slice-study input');
  await range.focus();
  await p.keyboard.press('Home');
  assert.equal(await range.inputValue(),'0');
  await p.keyboard.press('ArrowRight');
  assert.equal(await range.inputValue(),'1');
  await p.keyboard.press('End');
  assert.equal(await range.inputValue(),'100');
  assert.match(await range.getAttribute('aria-valuetext'),/欠采样输入 100%/);
  const comparison=await center(range);
  await p.mouse.move(comparison.x+comparison.width-1,comparison.y+50);
  await p.mouse.down();
  await p.mouse.move(comparison.x+comparison.width*.25,comparison.y+50,{steps:6});
  await p.mouse.up();
  assert(Math.abs(Number(await range.inputValue())-25)<2);
  await visit(p,'/zh/projects/si140a/');
  const chart=p.locator('.envelope-study');
  await center(chart);
  await chart.locator('[aria-pressed=true]').focus();
  await p.keyboard.press('End');
  assert.match(await chart.locator('output').innerText(),/第 15 位/);
  await p.keyboard.press('ArrowLeft');
  assert.match(await chart.locator('output').innerText(),/第 14 位/);
  await chart.locator('.bars button').nth(2).click();
  assert.match(await chart.locator('output').innerText(),/第 3 位/);
  const trials=await chart.evaluate(node=>{
    const samples=[];
    for(let i=0;i<2000;i++) {
      node.querySelector('.draw').click();
      const sample=Array.from(node.querySelectorAll('.bars button'),b=>
        Math.round(100*Number(b.getAttribute('aria-label').match(/(\d+\.\d+) 元/)[1])));
      if(sample.length!==15 || sample.some(n=>n<1) || sample.reduce((a,b)=>a+b)!==6000) return false;
      samples.push(sample.join(','));
    }
    return new Set(samples).size>1;
  });
  assert(trials,'Invalid simulated amount');
  const first=await chart.locator('output').innerText();
  await chart.locator('label').last().click();
  assert.match(await chart.locator('output').innerText(),/第 3 位.*平均.*标准差/);
  const checkSamples=async()=>chart.evaluate(node=>{
    const cap=Number(node.querySelector('.limit span').textContent.slice(1));
    const paths=Array.from(node.querySelectorAll('.bars path'));
    const cols=paths.map(path=>Array.from(path.getAttribute('d').matchAll(/M[\d.]+ ([\d.]+)h/g),m=>Math.round(cap*(100-Number(m[1])))));
    if (cols.length!==15 || cols.some(a=>a.length!==150)) return false;
    for(let i=0;i<150;i++){
      if(cols.some(a=>a[i]<1) || cols.reduce((s,a)=>s+a[i],0)!==6000) return false;
    }
    return cols.every((a,i)=>{
      const mean=a.reduce((s,v)=>s+v)/a.length;
      const sd=Math.sqrt(a.reduce((s,v)=>s+(v-mean)**2,0)/a.length);
      const label=node.querySelectorAll('.bars button')[i].getAttribute('aria-label');
      return label.includes((mean/100).toFixed(2)) && label.includes((sd/100).toFixed(2));
    });
  });
  assert(await checkSamples(),'Incorrect plotted samples or summary statistics');
  await chart.locator('label').first().click();
  assert.equal(await chart.locator('output').innerText(),first,'Switching views should preserve the first draw');
  await chart.locator('label').last().click();
  await chart.locator('.draw').click();
  assert(await checkSamples(),'Invalid distribution after redrawing');
  console.log('Passed: comparison keyboard and pointer input, 2,000 single rounds of ¥60 and two graphs of 2,250 simulated observations.');
  if (browser.browserType().name()==='chromium') {
    const mobile=await makePage({viewport:{width:390,height:840},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const input=await mobile.context().newCDPSession(mobile);
    const swipe=async(locator,from=.85,to=.14)=>{
      const {x,y,width,height}=await center(locator);
      const move=(type,f)=>input.send('Input.dispatchTouchEvent',{type,
        touchPoints:f===undefined?[]:[{x:x+width*f,y:y+height*.5,id:1}]});
      await move('touchStart',from);
      for(let i=1;i<7;i++)await move('touchMove',from+(to-from)*i/6);
      await move('touchEnd');
      await mobile.waitForTimeout(140);
    };
    await visit(mobile,'/projects/bme1312/');
    await swipe(mobile.locator('.slice-pair'),.50,.83);
    assert(Math.abs(Number(await mobile.locator('.slice-pair input').inputValue())-83)<3);
    await visit(mobile,'/projects/si140a/');
    await swipe(mobile.locator('.bars'),.36,.93);
    assert.match(await mobile.locator('.envelope-study output').innerText(),/No. 14/);
    // The first tap after a fast drag must work immediately.
    await mobile.locator('.envelope-study label').last().tap();
    await mobile.locator('.envelope-study[data-many]').waitFor();
    await swipe(mobile.locator('.bars'),.9,.01);
    assert.match(await mobile.locator('.envelope-study output').innerText(),/No. 1 .*Mean.*SD/);
    await visit(mobile,'/projects/arts1308/');
    await mobile.locator('[data-shader-embed][data-position="1"]').tap();
    await swipe(mobile.locator('[data-shader-viewer] .shader-frame'));
    assert.match(await mobile.locator('.counter').innerText(),/2 \/ 11/);
    await visit(mobile,'/projects/cs182/');
    await mobile.locator('[data-figure]').first().tap();
    const original=mobile.locator('[data-original]');
    const first=await original.getAttribute('href');
    await swipe(mobile.locator('.viewer-scroll'));
    const second=await original.getAttribute('href');
    assert.notEqual(second,first);
    await mobile.locator('[data-viewer] [data-zoom]').tap();
    await mobile.waitForSelector('.viewer-scroll.actual');
    const offset=await mobile.locator('.viewer-scroll').evaluate(el=>el.scrollLeft);
    await swipe(mobile.locator('.viewer-scroll'));
    assert.equal(await original.getAttribute('href'),second,'Pan, do not navigate while zoomed');
    assert(await mobile.locator('.viewer-scroll').evaluate(el=>el.scrollLeft)>offset,'Zoomed image did not pan');
    await visit(mobile,'/zh/publications/');
    await mobile.locator('#wechat-red-envelope-course-report .leaves a').first().tap();
    const pageImage=mobile.locator('.viewer-scroll img');
    await pageImage.evaluate(image=>image.decode());
    assert.match(await original.getAttribute('href'),/\.pdf#page=5$/);
    await swipe(mobile.locator('.viewer-scroll'));
    assert.match(await original.getAttribute('href'),/\.pdf#page=55$/);
    await pageImage.evaluate(image=>image.decode());
    await pageImage.tap();
    await mobile.waitForSelector('.viewer-scroll.actual');
    await swipe(mobile.locator('.viewer-scroll'));
    assert.match(await original.getAttribute('href'),/\.pdf#page=55$/);
    await mobile.locator('[data-dismiss]').tap();
    await mobile.locator('[data-viewer]').waitFor({state:'hidden'});
    console.log('Passed: touch page changes and panning the enlarged report without turning the page.');
    console.log('Passed: real mobile swipes on the MRI, red envelope, shader strip and zoomable figure viewer.');
  }
  assert.deepEqual(failures,[]);
} finally {
  await browser.close();
  site.close();
}
