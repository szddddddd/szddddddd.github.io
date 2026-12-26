// Run with the development server open. The fallback is a real transparent
// frame from the homepage illustration, including its lighting, tint and birds.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const out = new URL('../../public/illustrations/', import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 970 }, deviceScaleFactor: 2, reducedMotion: 'reduce',
  });
  page.on('pageerror', e => console.error(e));
  await page.goto(process.env.TEST_SITE || 'http://127.0.0.1:4321/', {waitUntil: 'domcontentloaded'});
  await page.waitForSelector('voxel-habitat[data-ready]', {timeout: 45000});
  await page.addStyleTag({ content: '.island-paper {width:740px!important;height:500px!important;}' });
  for (const theme of ['light','dark']) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
    const data = await page.evaluate(() => {
      const canvas = document.querySelector('voxel-habitat canvas');
      // The reset action draws synchronously, before the WebGL back buffer clears.
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key:'Home' }));
      if (canvas.width !== 1480 || canvas.height !== 1000) throw Error('Unexpected print size');
      return canvas.toDataURL('image/webp', .94);
    });
    if (data.length < 10000) throw Error('Empty WebGL frame');
    await writeFile(new URL(theme==='light'?'island-day.webp':'island-night.webp',out),Buffer.from(data.split(',')[1],'base64'));
  }
} finally { await browser.close(); }
