import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { drawBear } from './bear.mjs';

const out = new URL('../../public/illustrations/', import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: {width: 1320, height: 800} });
const save = (name, data) => writeFile(new URL(name + '.webp', out), Buffer.from(data.split(',')[1], 'base64'));
const render = async (draw, source) => {
  await page.setContent('<canvas width="1320" height="800"></canvas>');
  await page.addScriptTag({content: 'window.draw = ' + draw.toString()});
  return page.evaluate(async src => {
    const canvas = document.querySelector('canvas');
    const image = new Image();
    if (src) { image.src = src; await image.decode(); }
    await window.draw(canvas, image);
    return canvas.toDataURL('image/webp', .94);
  },source);
};
try {
  if (!process.argv[2] || process.argv[2]==='bear') await save('mof3r',await render(drawBear));
  if (!process.argv[2] || process.argv[2]==='mri') {
    const {drawMRI} = await import('./slices.mjs');
    const image = await readFile(new URL('../projects/bme1312-proj2/multimodal-mri-segmentation.png',out));
    await save('hba-van',await render(drawMRI, 'data:image/png;base64,'+image.toString('base64')));
  }
} finally {
  await browser.close();
}
