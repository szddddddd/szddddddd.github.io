import { createServer } from 'node:http';
import { createReadStream, readdirSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { chromium, firefox, webkit } from 'playwright-core';

const contentTypes = {
  html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', json:'application/json',
  jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', svg:'image/svg+xml', webp:'image/webp',
  css:'text/css', woff:'font/woff', woff2:'font/woff2', ttf:'font/ttf',
  pdf:'application/pdf', xml:'application/xml', txt:'text/plain', mp4:'video/mp4',
};
const files = new Set(readdirSync('dist',{recursive:true}).map(name => name.replaceAll('\\','/')));
export const routes = [...files].filter(name=>name.endsWith('.html') && name!=='paper-analysis/worldmesh/index.html')
  .map(name=>'/'+name.replace(/index\.html$/,'')).sort();
export async function serve() {
  if (process.env.TEST_SITE) return { url:process.env.TEST_SITE.replace(/\/$/,''), close:()=>{} };
  const root = resolve('dist')+sep;
  const server = createServer((req,res)=>{
    let name;
    try { name=decodeURIComponent(new URL(req.url,'http://localhost/').pathname.slice(1)); }
    catch { res.writeHead(400).end(); return; }
    if (name.endsWith('/')||!name) name+='index.html';
    if (!files.has(name)||!resolve(root,name).startsWith(root)) {
      name='404.html';
      res.statusCode=404;
    }
    res.setHeader('content-type',contentTypes[name.split('.').pop()]||'application/octet-stream');
    createReadStream(resolve(root,name)).on('error',()=>res.end()).pipe(res);
  });
  await new Promise((done,reject)=>server.once('error',reject).listen(0,'127.0.0.1',done));
  return { url:'http://127.0.0.1:'+server.address().port, close:()=>server.close() };
}
export async function launch(webgl=false) {
  if (process.env.BROWSER_CHANNEL==='firefox') return firefox.launch();
  if (process.env.BROWSER_CHANNEL==='webkit') return webkit.launch();
  return chromium.launch({
    channel:process.env.BROWSER_CHANNEL || 'chrome',
    args:webgl ? ['--enable-unsafe-swiftshader'] : ['--disable-webgl'],
  });
}
