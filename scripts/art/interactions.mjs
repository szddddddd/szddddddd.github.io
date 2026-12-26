// The pristine reconstruction and a small sample of the scattered ellipsoids
// are exported from the very same camera as the static editorial illustration.
import { chromium } from 'playwright-core';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { drawBear } from './bear.mjs';
import { drawMRI } from './slices.mjs';

const output = new URL('../../public/illustrations/motion/',import.meta.url);
await mkdir(output,{recursive:true});
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
const save = (file, data) => writeFile(new URL(file + '.webp',output), Buffer.from(data.split(',')[1], 'base64'));
try {
  const page = await browser.newPage();
  await page.setContent('<canvas width="1320" height="800"></canvas>');
  await page.addScriptTag({content: 'window.drawBear = ' + drawBear.toString()});
  await page.addScriptTag({content: 'window.drawMRI = ' + drawMRI.toString()});
  const teddy = await page.evaluate(() => {
    const canvas=document.querySelector('canvas');
    const samples=[];
    window.drawBear(canvas,null,p => samples.push(p));
    const small=document.createElement('canvas');
    small.width=858;small.height=520;
    small.getContext('2d').drawImage(canvas,0,0,858,520);
    return { base:small.toDataURL('image/webp',.91), samples };
  });
  await save('reconstructed',teddy.base);
  // Four coordinates at quarter-pixel precision, eye depth, ellipse parameters,
  // and RGBA. A fixed stride keeps the optional payload under 44 KiB.
  const sample = teddy.samples.filter((_,i)=> i%Math.ceil(teddy.samples.length/2750)===0).sort((a,b)=>a[4]-b[4]);
  const bytes = Buffer.alloc(sample.length*16);
  const byte = value => Math.max(0,Math.min(255,Math.round(value)));
  sample.forEach((p,i)=>{
    const offset=i*16;
    for(let c=0;c<4;c++) bytes.writeInt16LE(Math.round(p[c]*4),offset+c*2);
    bytes[offset+8]=byte(p[4]*95+128);
    bytes[offset+9]=byte(p[5]*6);
    bytes[offset+10]=byte(p[6]*12);
    bytes[offset+11]=byte(p[7]*40+128);
    for(let c=0;c<3;c++) bytes[offset+12+c]=byte(p[8+c]);
    bytes[offset+15]=byte(p[11]*255);
  });
  await writeFile(new URL('ellipsoids.bin',output),bytes);
  console.log(sample.length,'splats,',bytes.length,'bytes');
  const input = await readFile(new URL('../../projects/bme1312-proj2/multimodal-mri-segmentation.png',output));
  const planes = await page.evaluate(async url=>{
    const canvas=document.querySelector('canvas');
    const image = new Image();
    image.src = url;
    await image.decode();
    const layers = {};
    const reduced = document.createElement('canvas');
    reduced.width=858;reduced.height=520;
    const ctx = reduced.getContext('2d');
    window.drawMRI(canvas,image,name=>{
      ctx.clearRect(0,0,858,520);
      ctx.drawImage(canvas,0,0,858,520);
      layers[name]=reduced.toDataURL('image/webp',.94);
    });
    return layers;
  }, 'data:image/png;base64,'+input.toString('base64'));
  for (const [name,data] of Object.entries(planes)) await save(name,data);
} finally { await browser.close(); }
