// Audit the static output as it will be seen on the case-sensitive Pages host.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { load } from 'cheerio';

const origin = 'https://szddddddd.github.io';
const read = file => readFileSync('dist/' + file,'utf8');
const output = new Set(readdirSync('dist', {recursive:true, withFileTypes:false}).map(name => name.replaceAll('\\','/')));
const pages = new Map(), links = [], errors = new Set(), external = new Set();
const expect = (ok,msg) => { if (!ok) errors.add(msg); };
const link = (path, value) => {
  if (value?.startsWith('mailto:')) external.add(value);
  if (!value || /^(mailto:|data:|tel:|blob:)/i.test(value)) return;
  try {
    const u = new URL(value, origin+path);
    if (u.origin === origin) links.push([path, decodeURIComponent(u.pathname), decodeURIComponent(u.hash.slice(1))]);
    else {
      external.add(u.href);
      expect(u.protocol === 'https:' || u.protocol === 'http:', path+' unexpected scheme '+value);
    }
  } catch { errors.add(path + ' invalid URL ' + value); }
};
const cssLinks = (base,css) => {
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)) {
    if (!m[1].startsWith('#')) link(base,m[1]);
  }
};
let equationCount=0, paperCount=0, essayCount=0, projectCount=0, imageCount=0;
for (const file of output) {
  if (file.endsWith('.css')) cssLinks('/'+file,read(file));
  if (!file.endsWith('.html')) continue;
  const path = '/'+file.replace(/index\.html$/,'');
  const raw = read(file);
  const $ = load(raw);
  const ids = new Set();
  pages.set(path,ids);
  $('[id]').each((_,e)=>{
    const id=$(e).attr('id');
    expect(!ids.has(id),path + ' duplicate id ' + id);
    ids.add(id);
  });
  for (const attr of ['aria-controls','aria-labelledby','aria-describedby','for']) {
    $('['+attr+']').each((_,e)=>{
      for (const id of $(e).attr(attr).split(/\s+/)) expect(ids.has(id),path + ' dangling '+attr+' '+id);
    });
  }
  $('a[href],link[href],script[src],img[src],source[src],video[poster],audio[src],meta[property="og:image"],meta[property="og:url"]').each((_,e)=>{
    const a=e.attribs;
    link(path,a.href || a.src || a.poster || a.content);
  });
  $('[srcset]').each((_,e)=>{
    $(e).attr('srcset').split(',').forEach(item=>link(path,item.trim().split(/\s+/)[0]));
  });
  $('a[data-full]').each((_,e)=>link(path,e.attribs['data-full']));
  if (/\/publications\/$/.test(path)) {
    const reports=$('[data-publication-kind="technical-report"]');
    expect(reports.length>=6,path+' missing a course or competition report');
    reports.each((_,e)=>{
      const entry=$(e), pdf=entry.find('.pdf').attr('href');
      expect(pdf?.endsWith('.pdf'),path+' missing report PDF '+entry.attr('id'));
      entry.find('a[data-gallery]').each((_,a)=>{
        const file=$(a).attr('data-full')||'';
        const page=file.match(/\/(\d+)\.webp$/)?.[1];
        expect(page && $(a).attr('href')===pdf+'#page='+page && $(a).attr('data-gallery')===entry.attr('id'),
          path+' preview opens the wrong report or page '+file);
      });
    });
    expect(reports.find('a[data-gallery]').length>=12,path+' missing report selections');
  }
  $('cover-study[data-film]').each((_,e)=>link(path,'/illustrations/motion/'+e.attribs['data-film']+'.mp4'));
  if ($('.teddy-study').length) expect([...output].some(file=>/teddy\.worker.*\.js$/.test(file)),'Missing point cloud worker');
  const layers={
    scan:['aliased.webp','task3.webp'],
    slices:['background.webp',...Array.from({length:4},(_,i)=>'slice-'+i+'.webp')],
    splats:['reconstructed.webp','ellipsoids.bin'],
    birds:[],
  };
  $('cover-study[data-effect]').each((_,e)=>{
    const effect=e.attribs['data-effect'];
    expect(effect in layers,'Missing artwork audit for '+effect);
    for(const name of layers[effect]??[]) link(path,'/illustrations/motion/'+name);
  });
  $('style').each((_,e)=>cssLinks(path,$(e).text()));
  $('img[src]').each((_,e)=>{
    imageCount++;
    expect($(e).is('[alt]'),path+' missing image alternative '+$(e).attr('src'));
  });
  expect($('title').text().trim(),path+' missing title');
  expect($('html').attr('lang'),path+' missing language');
  expect($('meta[name="viewport"]').length===1,path+' missing viewport');
  if ($('meta[http-equiv="refresh"]').length) {
    link(path,$('meta[http-equiv="refresh"]').attr('content').split(/url=/i)[1]);
    continue;
  }
  expect($('h1').length===1,path+' h1 count '+$('h1').length);
  expect($('main').length===1,path+' main element count');
  if (path==='/404.html') continue;
  const isPaper = path.startsWith('/paper-analysis/');
  expect($('link[rel="canonical"]').attr('href')===origin+path,path+' canonical mismatch');
  expect($('meta[name="description"]').attr('content')?.trim(),path+' missing description');
  expect($('meta[property="og:image"]').attr('content')?.startsWith(origin+'/'),path+' missing social image');
  expect(!$('a,button').toArray().some(e=>/阅读原文|Read more|[→↗]/i.test($(e).text())),path+' unexplained link label');
  expect(!$('.katex-error').length,path+' KaTeX error');
  expect(!/\d+ tokens truncated/i.test($('main').text()),path+' truncated text');
  expect(!/localhost:\d+|127\.0\.0\.1:\d+|file:\/\/\/\w:|D:\\szddddddd\\|C:\\Users\\/i.test(raw),path+' local filesystem or server URL');
  if (!isPaper) {
    const en=path.replace(/^\/zh\//,'/');
    const alternates=$('link[rel="alternate"]');
    expect(alternates.filter('[hreflang="en"]').attr('href')===origin+en,path+' incorrect English alternate');
    expect(alternates.filter('[hreflang="zh-CN"]').attr('href')===origin+'/zh'+en,path+' incorrect Chinese alternate');
  }
  if (isPaper) {
    paperCount++;
    const count=Number($('.paper').attr('data-equations'));
    expect(Number.isInteger(count)&&count===$('.paper .katex').length,path+' missing equations');
    equationCount+=count;
  }
  if ($('.essay-reader').length) essayCount++;
  if ($('.project-detail').length) projectCount++;
}
for (const [ref,url,id] of links) {
  const path = url.replace(/index\.html$/,'');
  const file = path.slice(1) + (path.endsWith('/') ? 'index.html' : '');
  expect(output.has(file),ref+' missing target '+url);
  if (id && pages.has(path) && id!=='top') expect(pages.get(path).has(id),ref+' missing anchor '+path+'#'+id);
}
const sitemap = load(read('sitemap.xml'),{xml:true});
const listed = new Set(sitemap('loc').map((_,e)=>sitemap(e).text()).get());
for (const path of pages.keys()) {
  if (path==='/404.html' || path==='/paper-analysis/worldmesh/') continue;
  expect(listed.delete(origin+path),path+' missing from sitemap');
}
expect(!listed.size,'Non-canonical entries in sitemap '+[...listed].join(', '));
expect(output.has('404.html')&&output.has('robots.txt'),'Missing 404 or robots.txt');
for (const phase of ['day','night']) {
  for(let sheet=0; sheet<12; sheet++){
    const path='turntable/'+phase+'/'+sheet+'.webp';
    expect(output.has(path) && readFileSync('dist/'+path).length>18000,'Missing alternate island views '+path);
  }
}
expect(pages.size>=56 && paperCount>=16 && essayCount>=8 && projectCount>=16,'Lost pages or translations');
expect(equationCount>=778,'Incomplete technical notes');
// Allow sharing the old URLs even if no one links to them from the new site.
// The 002e534 inventory excludes only the retired index dialog and theme meta.
const bookmarks=JSON.parse(readFileSync('scripts/qa/bookmarks.json','utf8'));
let bookmarkCount=0;
for (const [path,ids] of Object.entries(bookmarks)) {
  expect(pages.has(path),'Historical route missing '+path);
  for (const id of ids) {
    expect(pages.get(path)?.has(id),'Historical target missing '+path+'#'+id);
    bookmarkCount++;
  }
}
console.log(Object.keys(bookmarks).length+' historical paths and '+bookmarkCount+' fragment IDs verified');
for (const lang of ['en','zh']) {
  const cv=readFileSync('dist/profile/cv-'+lang+'.pdf');
  expect(cv.subarray(0,5).toString()==='%PDF-' && cv.length>20000,'Invalid CV '+lang);
}

// When an original copy is available locally, compare every historical public
// route and the binary sources too. CI never needs or publishes this archive.
const archive='.workshop/original/';
if (existsSync(archive+'pages.json') && existsSync(archive+'manifest.json')) {
  const old=JSON.parse(readFileSync(archive+'pages.json','utf8'));
  const anchors=new Set(), outside=new Set();
  for (const [path,record] of Object.entries(old)) {
    expect(pages.has(path),'Legacy route missing '+path);
    for(const href of record.links){
      const url = new URL(href,origin+path);
      if (url.origin !== origin) {
        if (['mailto:','http:','https:'].includes(url.protocol)) outside.add(url.href);
        continue;
      }
      if (!url.hash || !pages.has(url.pathname)) continue;
      const id=decodeURIComponent(url.hash.slice(1));
      anchors.add(url.pathname+url.hash);
      expect(pages.get(url.pathname).has(id) || id==='top','Old bookmark not found '+url.pathname+url.hash);
    }
  }
  const corrected=new Map([
    ['https://www.nscscc.com/?p=943','https://sist.shanghaitech.edu.cn/2026/1010/c2858a1127936/page.htm'],
  ]);
  for(const href of outside) expect(external.has(corrected.get(href)??href),'External reference missing '+href);
  console.log(anchors.size+' historical anchors, '+outside.size+' external destinations compared');
  const original=JSON.parse(readFileSync(archive+'manifest.json','utf8'));
  const sources = original.filter(o=>/^public\/.*\.(pdf|pptx|png|webp|jpg|jpeg|otf|md|json)$/i.test(o.file));
  for (const {file,sha256} of sources) {
    const name=file.slice(7);
    expect(output.has(name) && createHash('sha256').update(readFileSync('dist/'+name)).digest('hex')===sha256,
      'Original file missing or changed '+file);
  }
  console.log(Object.keys(old).length+' original routes, '+sources.length+' original sources compared');
}
console.log({pages:pages.size, projectCount, essayCount, paperCount, equationCount, imageCount, localReferences:links.length, errors:errors.size});
if (errors.size) {
  for (const issue of errors) console.error(issue);
  process.exitCode=1;
}
