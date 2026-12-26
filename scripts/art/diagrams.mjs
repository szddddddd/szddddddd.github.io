// Optional. Run after editing a Mermaid source block in src/data/note-pages.
// Pass the path to mermaid@10/dist/mermaid.min.js. Readers do not need Mermaid.
import { chromium } from 'playwright-core';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { load } from 'cheerio';
import { createHash } from 'node:crypto';

const input = 'src/data/note-pages';
const out = 'public/paper-analysis/diagrams';
const script = process.argv[2] || 'node_modules/mermaid/dist/mermaid.min.js';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
try {
  const page=await browser.newPage({viewport:{width:2100,height:1600}});
  await page.setContent('<html lang="zh-CN"><body></body></html>');
  await page.addScriptTag({path:script});
  for (const name of (await readdir(input)).sort()) {
    if (!name.endsWith('.html')) continue;
    const $=load(await readFile(input+'/'+name,'utf8'),null,false);
    let i=0;
    for (const element of $('pre.mermaid').toArray()) {
      $(element).find('br').replaceWith('&lt;br/&gt;');
      const code=$(element).text().trim();
      const id='diagram-'+name.slice(0,-5)+'-'+(++i);
      const result=await page.evaluate(async ({id,code})=>{
        mermaid.initialize({
          startOnLoad:false,securityLevel:'strict',theme:'base',deterministicIds:true,deterministicIDSeed:id,
          fontFamily:'Arial, Microsoft YaHei, sans-serif',
          themeVariables:{
            background:'#fffefa',primaryColor:'#ebf3ed',primaryBorderColor:'#447673',
            primaryTextColor:'#163635',lineColor:'#52706a',secondaryColor:'#fae9dc',
            tertiaryColor:'#f5f0df',tertiaryBorderColor:'#91745a',clusterBkg:'#f9f5ea',
            clusterBorder:'#b4a490',edgeLabelBackground:'#fffefa',fontSize:'16px',
          },
          flowchart:{htmlLabels:false,curve:'basis',padding:14,nodeSpacing:22,rankSpacing:45,diagramPadding:14},
        });
        const paint=async source => {
          const {svg}=await mermaid.render(id,source);
          const root = new DOMParser().parseFromString(svg,'image/svg+xml').documentElement;
          if(root.nodeName!=='svg'||root.querySelector('script,foreignObject')||!root.querySelector('.node')) throw new Error(source);
          const [, , width,height] = root.getAttribute('viewBox').split(/\s+/).map(Number);
          root.setAttribute('width',String(Math.ceil(width)));
          root.setAttribute('height',String(Math.ceil(height)));
          root.setAttribute('style','background:#fffefa');
          root.removeAttribute('aria-roledescription');
          return {svg:new XMLSerializer().serializeToString(root).replaceAll('&amp;gt;', '&gt;'),width,height};
        };
        let output=await paint(code);
        if(output.width/output.height>2.9 || output.height/output.width>3) {
          const alt = await paint(code.replace(/flowchart (TB|LR)/,m=>m==='flowchart TB'?'flowchart LR':'flowchart TB'));
          const score=o=>Math.min(805/o.width, 840/o.height);
          if (score(alt)>score(output)*1.1) output=alt;
        }
        return output;
      },{id,code});
      // Invalidate old diagrams when text changes, including in local development.
      const rev=createHash('sha256').update(code).digest('hex').slice(0,12);
      await writeFile(out+'/'+id+'.svg','<!-- source '+rev+' -->\n'+result.svg+'\n');
      console.log(id, Math.round(result.width), Math.round(result.height));
    }
  }
} finally { await browser.close(); }
