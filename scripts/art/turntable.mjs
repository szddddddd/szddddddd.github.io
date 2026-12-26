// Six neighboring angles share one transparent sheet. Captured directly
// from the Three.js camera, with the characters and the clock paused.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const out = new URL('../../public/turntable/', import.meta.url);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page=await browser.newPage({
    viewport:{width:1420,height:960}, deviceScaleFactor:2, reducedMotion:'reduce',
  });
  page.on('pageerror', e=>console.error(e));
  await page.goto(process.env.TEST_SITE || 'http://127.0.0.1:4321/',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('voxel-habitat[data-ready]',{timeout:60000});
  await page.addStyleTag({content: '.island-paper {width:592px!important;height:400px!important;}'});
  const total=72, step=6;
  const start=await page.evaluate(()=>document.querySelector('voxel-habitat').angle);
  for(const phase of ['day','night']){
    await mkdir(new URL(phase+'/',out),{recursive:true});
    await page.evaluate(async phase=>{
      document.documentElement.dataset.theme=phase==='day'?'light':'dark';
      await new Promise(requestAnimationFrame);
      document.querySelector('voxel-habitat').fit();
    },phase);
    for(let sheet=0;sheet<total/step;sheet++){
      const data=await page.evaluate(({start,sheet,total,step})=>{
        const scene=document.querySelector('voxel-habitat');
        const atlas=document.createElement('canvas');
        atlas.width=1776;
        atlas.height=800;
        const pen=atlas.getContext('2d');
        pen.imageSmoothingQuality='high';
        if (scene.canvas.width!==1184 || scene.canvas.height!==800) throw Error('Unexpected scene resolution');
        for (let tile=0;tile<step;tile++){
          scene.angle=start+2*Math.PI*(sheet*step+tile-3)/total;
          scene.draw();
          pen.drawImage(scene.canvas,592*(tile%3),400*Math.floor(tile/3),592,400);
        }
        return atlas.toDataURL('image/webp',.83);
      },{start,sheet,total,step});
      const result=Buffer.from(data.split(',')[1],'base64');
      if(result.length<18000)throw Error('No rendered frames');
      await writeFile(new URL(phase+'/'+sheet+'.webp',out),result);
      console.log(phase,sheet,result.length);
    }
  }
} finally {await browser.close();}
