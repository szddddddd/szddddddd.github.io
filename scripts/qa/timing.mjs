// Run against a production build on the same machine for both revisions.
// Use a fresh browser per sample so the first GPU programs really are cold.
import assert from 'node:assert/strict';
import { launch, serve } from './server.mjs';

const runs=Number(process.env.PERF_RUNS??3);
assert(Number.isInteger(runs) && runs>0,'PERF_RUNS must be a positive integer');
const site=await serve();
const round=n=>Math.round(n*10)/10;
function median(values) {
  const sorted=[...values].sort((a,b)=>a-b);
  return round((sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2);
}

async function sample(phone) {
  const browser=await launch(true);
  try {
    assert.equal(browser.browserType().name(),'chromium','Use Chromium for CPU throttling');
    const page=await browser.newPage({
      viewport:phone?{width:390,height:844}:{width:1366,height:840},
      isMobile:phone,hasTouch:phone,deviceScaleFactor:phone?3:1,reducedMotion:'no-preference',
    });
    const errors=[],requests=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>requests.push(r.url()));
    if(phone){
      const cdp=await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    }
    await page.goto(site.url+'/zh/',{waitUntil:'domcontentloaded'});
    const host=page.locator('voxel-habitat');
    await page.waitForSelector('voxel-habitat:is([data-ready],[data-postcard],[data-turntable])',{timeout:60000});
    assert(await host.evaluate(s=>s.hasAttribute('data-ready')),'Timing requires hardware WebGL 2');
    await page.waitForTimeout(750);
    assert(!requests.some(url=>/\/voyage\./.test(url)),'Unexpected chart request before exploration');

    // Measure inside the page. Browser automation and the wait for a
    // clickable button are deliberately outside the interaction timeline.
    await host.evaluate(s=>{
      const reports=window.samples=[];
      let active;
      const draw=s.draw.bind(s);
      s.addEventListener('click',e=>{
        const b=e.target.closest('button');
        const id=b?.hasAttribute('data-explore')?'chart':b?.dataset.port;
        if(!id)return;
        active={id,start:performance.now(),frames:[],costs:[]};
        reports.push(active);
      },true);
      s.draw=()=>{
        const t=performance.now();
        draw();
        const visit=active;
        if(!visit || !s.room.open)return;
        visit.frames.push(t-visit.start);
        visit.costs.push(performance.now()-t);
        if(s.voyage && s.room.dataset.site===visit.id && !visit.submitted){
          visit.submitted=true;
          // First display opportunity after the requested scene was drawn.
          requestAnimationFrame(()=>visit.first=performance.now()-visit.start);
        }
      };
    });
    const visit=async(id,selector,settle)=>{
      const button=page.locator(selector);
      if(phone)await button.tap();
      else await button.click();
      await page.waitForFunction(id=>{
        const row=window.samples.at(-1);
        return row?.id===id && row.first>0;
      },id);
      await page.waitForTimeout(settle);
    };
    await visit('chart','[data-explore]',2000);
    for(const id of ['reef','moon','keep'])await visit(id,'.sea-chart [data-port='+id+']',1250);
    await visit('vault','.isle-actions [data-port=vault]',650);
    const [chart,...crossings]=await page.evaluate(()=>window.samples);
    assert.deepEqual(errors,[]);
    assert.equal(crossings.length,4);
    const gap=({frames})=>Math.max(...frames.map((t,i)=>t-(frames[i-1]??0)));
    return {
      chartMs:round(chart.first), openingGapMs:round(gap(chart)),
      crossingGapMs:round(Math.max(...crossings.map(gap))),
      vaultMs:round(crossings.at(-1).first),
      crossingDrawMs:median(crossings.slice(0,3).flatMap(r=>r.costs)),
    };
  } finally { await browser.close(); }
}

try {
  const rows=[];
  for(let i=0;i<runs;i++)for(const phone of [false,true]){
    const mode=phone?'Touch, CPU 4x':'Desktop';
    const result=await sample(phone);
    rows.push({mode,...result});
    console.log(i+1,mode,result);
  }
  console.log('Median of cold visits, in milliseconds');
  console.table([...new Set(rows.map(r=>r.mode))].map(mode=>{
    const group=rows.filter(r=>r.mode===mode);
    const result={mode};
    for(const key of Object.keys(group[0]))if(key!=='mode')result[key]=median(group.map(r=>r[key]));
    return result;
  }));
} finally { site.close(); }
