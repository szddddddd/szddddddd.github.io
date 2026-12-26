import { routes, serve, launch } from './server.mjs';
import { AxeBuilder } from '@axe-core/playwright';

const pages = process.argv.length>2 ? process.argv.slice(2) : routes;
const site=await serve();
const browser=await launch();
const issues=new Map();
function flag(msg){
  if (!issues.has(msg)) console.error(msg);
  issues.set(msg,(issues.get(msg)||0)+1);
}
const widths = process.env.WIDTHS?.split(',').map(Number) || [320,360,390,600,768,781,820,960,1024,1280,1440,1920];
let count=0,audits=0;
try {
  const context=await browser.newContext({reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror',e=>flag('page error '+page.url()+' '+e.message.slice(0,180)));
  page.on('response',r=>{ if (r.status()>=400) flag('HTTP '+r.status()+' '+r.url().slice(0,140)); });
  for (const path of pages) {
    await page.goto(site.url+path,{waitUntil:'load'});
    await page.evaluate(()=>document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({width,height:width<600?800:960});
      const errors=await page.evaluate(async ()=>{
        await document.fonts.ready;
        const issues=[];
        if (document.documentElement.scrollWidth>innerWidth+1) {
          issues.push('viewport scrolls '+(document.documentElement.scrollWidth-innerWidth)+'px');
        }
        const names=new Set();
        for (const node of document.querySelectorAll('h1,h2,h3,h4,p,a,img,button,input,summary,ul,nav,figure,article,[style*=view-transition-name]')) {
          if (!node.getClientRects().length || node.closest('svg,math,.katex,.skip-link,[hidden],.visually-hidden')) continue;
          const box=node.getBoundingClientRect();
          const transition=node.style.viewTransitionName;
          if (transition && transition!=='none') {
            if (names.has(transition)) issues.push('duplicate shared transition '+transition);
            names.add(transition);
          }
          if (box.right<=innerWidth+2 && box.left>=-2) continue;
          let clipped=false;
          for(let p=node.parentElement;p && p!==document.body;p=p.parentElement) {
            if (getComputedStyle(p).overflowX!=='visible') {clipped=true;break}
          }
          if (!clipped) issues.push('outside viewport '+node.tagName+'.'+node.className+' '+Math.round(box.left)+'..'+Math.round(box.right)+' '+node.textContent.trim().slice(0,31));
        }
        for(const img of document.querySelectorAll('img[src]')){
          if (img.complete && img.naturalWidth===0 && img.getClientRects().length) issues.push('broken image '+img.src);
        }
        for (const link of document.querySelectorAll(':is(.work-description,.publication-copy,.note) h2 > a')) {
          if (link.getClientRects().length>1) issues.push('gaps in wrapped title link '+link.href);
        }
        return issues.slice(0,5);
      });
      errors.forEach(e=>flag(path+' '+width+' '+e));
      count++;
    }
    if(process.env.AXE==='off')continue;
    const variants=process.env.AXE==='both'?['light','dark']:[process.env.AXE==='dark'?'dark':'light'];
    for (const theme of variants) {
      const width=theme==='dark'?390:1280;
      await page.setViewportSize({width,height:880});
      await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
      const report=await new AxeBuilder({page})
        .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      for (const v of report.violations) {
        const node=v.nodes[0];
        flag('a11y '+path+' '+theme+' '+v.id+' ('+v.nodes.length+') '+String(node.target).slice(0,120)+' '+node.failureSummary.replace(/\s+/g,' ').slice(0,220));
      }
      audits++;
    }
  }
  console.log('Tested '+pages.length+' pages, '+count+' viewport layouts, '+audits+' accessibility scans. Issues: '+issues.size);
  if (issues.size) process.exitCode=1;
} finally { await browser.close(); site.close(); }
