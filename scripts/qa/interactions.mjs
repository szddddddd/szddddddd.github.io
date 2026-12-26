// Local, deterministic browser tests. No outside sites or embedded players
// are contacted. Test the embed lifecycle against a small local response.
import assert from 'node:assert/strict';
import { launch, serve } from './server.mjs';

const site = await serve();
const browser = await launch();
const failures = new Set();
const failed = msg => failures.add(msg);
let embeds=0;
async function make(options={}) {
  const ctx=await browser.newContext({viewport:{width:1366,height:880},reducedMotion:'reduce',...options});
  await ctx.route('**/*',async route=>{
    const url=route.request().url();
    if (url.startsWith(site.url+'/')||url.startsWith('data:')) return route.continue();
    if (url.startsWith('https://www.shadertoy.com/embed/')) {
      embeds++; return route.fulfill({contentType:'text/html',body:'<title>Shader player</title>'});
    }
    failed('Unexpected request '+url.slice(0,155));
    await route.abort();
  });
  const p=await ctx.newPage();
  p.on('pageerror',e=>failed(p.url()+' '+e.message));
  p.on('response',r=>{if(r.status()>=400)failed(r.status()+' '+r.url())});
  p.setDefaultTimeout(12000);
  return p;
}
async function visit(page,path){
  await page.goto(site.url+path,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
}
const hidden = async (p,sel) => assert.equal(await p.locator(sel).isVisible(),false,sel+' was visible');
const visible = async (p,sel) => p.locator(sel).first().waitFor({state:'visible'});
const attr=(p,sel,key)=>p.locator(sel).first().getAttribute(key);
const go = async (p,sel)=>{
  const dest = await p.locator(sel).first().evaluate(a=>a.href);
  await p.locator(sel).first().click();
  await p.waitForURL(dest);
  await p.waitForLoadState('domcontentloaded');
};
async function figure(page,path){
  await visit(page,path);
  const trigger = page.locator('a[data-figure]').first();
  const href = await trigger.evaluate(a=>a.href);
  await trigger.click();
  await visible(page,'[data-viewer][open]');
  const src=()=>page.locator('[data-original]').evaluate(a=>a.href);
  assert.equal(await src(),href);
  await page.waitForFunction(()=>document.querySelector('.viewer-scroll img')?.naturalWidth);
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await src(),href);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await src(),href);
  await page.click('[data-viewer] [data-zoom]');
  await visible(page,'.viewer-scroll.actual');
  await page.keyboard.press('Escape');
  await hidden(page,'[data-viewer]');
  assert(await trigger.evaluate(el=>document.activeElement===el),'Viewer should return focus');
}

try {
  const page=await make();
  await visit(page,'/');
  const checkStill=async p=>{
    await p.waitForFunction(()=>document.querySelector('.day-print')?.naturalWidth);
    await visible(p,'.day-print');
    await hidden(p,'voxel-habitat canvas');
    await hidden(p,'[data-explore]');
    assert.equal(await p.locator('.desk-book').count(),4);
    assert.equal(await p.locator('.project-preview').count(),3);
  };
  if (browser.browserType().name()==='chromium') {
    await checkStill(page);
    await visible(page,'[data-turntable] .turntable');
    const table=page.locator('.turntable');
    const loaded=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name));
    assert(!loaded.some(name=>/three-core|three-renderer|turntable\//.test(name)),'Avoid WebGL and view sheets on initial load');
    await table.focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForSelector('voxel-habitat[data-turned]');
    assert.equal(await table.getAttribute('aria-valuenow'),'5');
    await page.click('[data-theme-switch]');
    await page.waitForFunction(()=>document.querySelector('.turntable').style.backgroundImage.includes('night/0.webp'));
    await page.click('[data-theme-switch]');
    const box=await table.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width/2-100,box.y+box.height/2,{steps:8});
    await page.mouse.up();
    assert.equal(await table.getAttribute('aria-valuenow'),'55');
    await page.waitForFunction(()=>document.querySelector('.turntable').style.backgroundImage.includes('day/2.webp'));
    await table.press('Home');
    await page.waitForFunction(()=>!document.querySelector('voxel-habitat').hasAttribute('data-turned'));
    console.log('Passed: non-WebGL illustration, loading on demand, drag, keyboard and night view.');
  }
  assert.equal(await page.locator('cover-study canvas').count(),0);
  await page.click('[data-theme-switch]');
  assert.equal(await attr(page,'html','data-theme'),'dark');
  await go(page,'.locale');
  assert.equal(new URL(page.url()).pathname,'/zh/');
  assert.equal(await attr(page,'html','data-theme'),'dark');
  await page.click('[data-theme-switch]');
  await go(page,'.desk-book .desk-label >> xpath=..');
  await visible(page,'.essay-reader');
  await go(page,'.locale');
  await visible(page,'.essay-reader');
  const getSize=p=>p.locator('.reading-text').evaluate(node=>parseFloat(getComputedStyle(node).fontSize));
  const initialSize=await getSize(page);
  await page.click('[data-resize="1"]');
  assert(await getSize(page)>initialSize);
  await page.reload();
  assert(await getSize(page)>initialSize);
  await page.click('[data-resize="-1"]');
  assert.equal(await getSize(page),initialSize);
  for (const slug of ['global-knowledge','steel-piano','city-of-sadness']) {
    await visit(page,'/zh/humanities/'+slug+'/');
    const id=await attr(page,'.reading-text sup a','id');
    const dest=await attr(page,'.reading-text sup a','href');
    assert(dest);
    await page.locator('.reading-text sup a').first().hover();
    await visible(page,'.margin-note');
    assert.equal((await page.locator('.margin-note').textContent()).trim(),(await page.locator(dest).textContent()).trim());
    await page.keyboard.press('Escape');
    await hidden(page,'.margin-note');
    await page.locator('.reading-text sup a').first().click();
    await page.waitForURL(u=>u.hash===dest);
    await page.locator(dest+' a').first().click();
    await page.waitForURL(u=>u.hash==='#'+id);
  }
  console.log('Passed: languages, themes, reading size, footnotes and return links.');

  await visit(page,'/projects/');
  for(const item of await page.locator('button[data-filter]').all()) {
    const filter=await item.getAttribute('data-filter');
    await item.click();
    const expected=Number(await item.locator('span').innerText());
    assert.equal(await page.locator('#project-index-list [data-categories]:visible').count(),expected,filter);
    assert.equal(new URL(page.url()).searchParams.get('filter'),filter==='all'?null:filter);
    assert.equal(await item.getAttribute('aria-pressed'),'true');
  }
  await page.click('[data-filter="medical-imaging"]');
  await go(page,'.locale');
  assert.equal(await attr(page,'[data-filter="medical-imaging"]','aria-pressed'),'true');
  assert.equal(await page.locator('[data-categories]:visible').count(),2);
  await visit(page,'/zh/notes/');
  const input=page.locator('input[type=search]');
  await input.fill('GaussianGPT');
  assert.equal(await page.locator('#notebook .note:visible').count(),2);
  await page.click('[data-filter="roadmaps"]');
  assert.equal(await page.locator('#notebook .note:visible').count(),1);
  await page.reload();
  assert.equal(await input.inputValue(),'GaussianGPT');
  assert.equal(await page.locator('#notebook .note:visible').count(),1);
  await input.fill('no-matches-please');
  await visible(page,'.empty-filter');
  await page.click('[data-clear]');
  assert.equal(await page.locator('#notebook .note:visible').count(),9);
  assert.equal(new URL(page.url()).search,'');
  await go(page,'#notebook h2 a');
  await visible(page,'.paper');
  await go(page,'.locale');
  assert(new URL(page.url()).hash.startsWith('#note-'));
  await visit(page,'/paper-analysis/worldmesh/');
  await page.waitForURL('**/worldmesh/concise/');
  await go(page,'.reading-ribbon nav a:not([aria-current])');
  assert(new URL(page.url()).pathname.endsWith('/academic/'));
  assert.equal(await page.locator('section#code').count(),1);
  console.log('Passed: project filters, bilingual search, version switching and historical redirect.');

  await figure(page,'/zh/projects/cs182/');
  await figure(page,'/paper-analysis/reviv/');
  await visit(page,'/zh/publications/');
  const reports=page.locator('.publication-item:has(.leaves)');
  assert(await reports.count()>=6);
  assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\.pdf$|\/reports\/.*\/\d+\.webp$/.test(r.name))));
  for(const entry of await reports.all()) {
    const items=entry.locator('.leaves a');
    const names=await items.evaluateAll(links=>links.map(link=>[link.href,link.dataset.full,link.dataset.pageLabel]));
    const trigger=items.first();
    await trigger.click();
    await visible(page,'[data-viewer][open]');
    for(const [url,file,label] of names) {
      await page.waitForFunction(path=>{
        const image=document.querySelector('.viewer-scroll img');
        return image?.getAttribute('src')===path && image.complete && image.naturalHeight>1900;
      },file);
      assert.equal(await page.locator('[data-original]').evaluate(a=>a.href),url);
      assert.equal(await page.locator('[data-original]').innerText(),label);
      await page.keyboard.press('ArrowRight');
    }
    assert.equal(await page.locator('[data-original]').evaluate(a=>a.href),names[0][0]);
    if (names[0][0].endsWith('/cs182/report.pdf#page=2')) {
      const scan=page.locator('.viewer-scroll img');
      await scan.evaluate(img=>img.decode());
      const before=await scan.boundingBox();
      const y=before.y+before.height*.68, x=before.x+before.width*.48;
      await page.mouse.click(x,y);
      await visible(page,'.viewer-scroll.actual');
      const after=await scan.boundingBox();
      assert(after.width>before.width*1.3 && Math.abs((y-after.y)/after.height-.68)<.01,'Magnification lost the selected detail');
      const scroll=()=>page.locator('.viewer-scroll').evaluate(el=>el.scrollTop);
      const initial=await scroll();
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x,y+94,{steps:7});
      await page.mouse.up();
      assert(Math.abs(initial-94-await scroll())<2,'Dragging a report should pan it');
      await visible(page,'.viewer-scroll.actual');
      await page.mouse.click(x,y);
      await hidden(page,'.viewer-scroll.actual');
    }
    await page.keyboard.press('Escape');
    assert(await trigger.evaluate(el=>document.activeElement===el),'Report preview lost focus');
  }
  console.log('Passed: on-demand report previews, page-level PDF links and keyboard navigation in each pair.');
  await visit(page,'/zh/projects/arts1308/');
  assert.equal(embeds,0);
  const works=page.locator('a[data-shader-embed]');
  assert.equal(await works.count(),11);
  for(const ix of [0,10]){
    const item=page.locator('[data-shader-embed][data-position="'+(ix+1)+'"]');
    const href=await item.evaluate(a=>a.href);
    await item.click();
    await visible(page,'[data-shader-viewer][open] .still');
    await page.waitForFunction(()=>document.querySelector('.shader-frame img').naturalWidth>0);
    assert.equal(await page.locator('[data-shader-viewer] iframe').count(),0);
    assert.equal(await attr(page,'.shader-frame img','alt'),await item.getAttribute('data-shader-title'));
    await page.keyboard.press('ArrowRight');
    assert.equal(await attr(page,'.shader-frame img','alt'),await page.locator('[data-shader-embed][data-position="'+((ix+1)%11+1)+'"]').getAttribute('data-shader-title'));
    await page.keyboard.press('ArrowLeft');
    await page.click('[data-play]');
    await visible(page,'[data-shader-viewer][open] iframe');
    assert.equal(await page.locator('.shader-footer a').evaluate(a=>a.href),href);
    await page.frameLocator('[data-shader-viewer] iframe').locator('body').waitFor({state:'attached'});
    if (ix===0) {
      await page.click('[data-play]');
      await visible(page,'[data-shader-viewer][open] .still');
      assert.equal(await page.locator('[data-shader-viewer] iframe').count(),0);
    }
    await page.click('.shader-heading button');
    await page.locator('[data-shader-viewer] iframe').waitFor({state:'detached'});
  }
  assert.equal(embeds,2);
  console.log('Passed: figure navigation, zoom, keyboard focus and on-demand shader embeds.');

  await page.setViewportSize({width:375,height:778});
  await visit(page,'/zh/');
  await hidden(page,'.primary-nav');
  await page.click('.menu-trigger');
  assert.equal(await attr(page,'.menu-trigger','aria-expanded'),'true');
  await visible(page,'.primary-nav');
  await page.keyboard.press('Escape');
  await hidden(page,'.primary-nav');
  assert(await page.locator('.menu-trigger').evaluate(el=>el===document.activeElement));
  await page.click('.menu-trigger');
  await go(page,'.primary-nav a[href="/zh/notes/"]');
  await hidden(page,'.primary-nav');
  await visit(page,'/paper-analysis/reviv/easyreading/');
  const expression=page.locator('.katex-display[tabindex="0"]').first();
  await expression.waitFor();
  await expression.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('.katex-display[tabindex="0"]')?.scrollLeft>0);
  await visit(page,'/zh/projects/si140a/');
  await go(page,'.locale');
  assert.equal(new URL(page.url()).pathname,'/projects/si140a/');
  console.log('Passed: mobile navigation, keyboard formula scrolling and translated detail links.');

  const still=await make({javaScriptEnabled:false,viewport:{width:360,height:800}});
  await still.goto(site.url+'/zh/');
  await visible(still,'.primary-nav a');
  await visible(still,'.day-print');
  await hidden(still,'.theme-toggle');
  await hidden(still,'.island-caption');
  await go(still,'.primary-nav a[href="/zh/projects/"]');
  assert.equal(await still.locator('[data-categories]:visible').count(),8);
  await hidden(still,'.filters');
  await still.goto(site.url+'/paper-analysis/worldmesh/academic/');
  await visible(still,'.paper .katex-display');
  assert((await still.locator('.paper img').count())>2);
  console.log('Passed: readable, navigable static fallback without JavaScript.');
  assert.deepEqual([...failures],[]);
} finally { await browser.close(); site.close(); }
