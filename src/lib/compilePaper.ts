import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'cheerio';
import katex from 'katex';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import shell from 'highlight.js/lib/languages/bash';
import yaml from 'highlight.js/lib/languages/yaml';

hljs.registerLanguage('python',python);
hljs.registerLanguage('bash',shell);
hljs.registerLanguage('yaml',yaml);

export function noteFile(route: string) {
  return route.replace(/^\/paper-analysis\//,'').replace(/\/(index\.html)?$/,'').replaceAll('/','--');
}

// The original documents used several different notations. Split text nodes
// only, never URLs, code snippets, or HTML tags. Trust stays disabled in KaTeX.
const math = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g;
const escapeText = (value:string) => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// Lead with the research question. Keep the original title, dates, file names
// and review metadata with the underlying research record.
const roadmaps: Record<string,[string,string]> = {
  'gaussiangpt-research-topics--report': [
    'GaussianGPT 的十二个研究方向',
    '把场景拆成相邻的生成窗口以后，两边的接缝从哪里来？这里整理了十二个候选问题，以及我选择窗口坐标系作为切入点的理由。',
  ],
  'gaussiangpt-research-topics--proposal': [
    'GaussianGPT 的窗口原点与场景接缝',
    '保持三维场景和已有观测不变，只移动窗口的局部坐标原点，比较同一位置上模型预测的条件分布。',
  ],
  'gaussiangpt-research-topics--experiment-plan': [
    '如何检验生成窗口之间的一致性',
    '先测试原点平移会不会改变预测，再决定是否投入完整训练。这里列出各阶段要测量的量、停止条件和计算预算。',
  ],
  'resplat-research-topics--report': [
    '围绕 ReSplat 的十个研究设想',
    '当一片像素的颜色不对时，模型该调整哪个高斯的哪个参数？这里比较了十种可能的做法，并整理了相关文献。',
  ],
  'resplat-research-topics--proposal': [
    '把渲染误差传回高斯参数',
    'Renderer Score Tokens 的想法是把渲染残差按参数类型组织起来，供三维高斯的下一次循环更新使用。',
  ],
  'resplat-research-topics--experiment-plan': [
    'Renderer Score Tokens 实验计划',
    '怎样判断参数级的反馈确实改善了重建？这里把每个猜想对应到一项验证，列出对照组、计算预算和停止条件。',
  ],
};

export function compilePaper(source: string, route: string, front: {title: string; summary: string}) {
  const name=noteFile(route);
  const $=load(source,null,false);
  if ($('script, style, iframe, form, object, embed').length) throw new Error('Expected an article fragment in '+name);
  const headline=$('header h1').first();
  let title=headline.text().trim();
  if (!title) throw new Error('Missing note title in '+name);

  // Supply a common version selector and a single automatically generated TOC.
  $('nav.quick-nav, nav.version-switch, nav.toc, i[data-lucide]').remove();
  const header=headline.closest('header');
  const attribution=header.find('.kicker,.eyebrow').remove();
  $('header h1 + p[style]').removeAttr('style').addClass('subtitle');
  $('header .meta').removeClass('meta').addClass('paper-meta');
  $('h1').slice(1).each((_i,el)=>{
    const h=$(el);
    const alt=h.text().replace(/\s+/g,' ').trim();
    if (h.attr('id')) headline.attr('id',h.attr('id')!);
    if (alt !== title) $('header').append($('<p class="source-title"></p>').text(alt));
    h.remove();
  });
  const roadmap=roadmaps[name];
  const record=$('<details class="research-record"></details>');
  record.append($('<summary></summary>').text(roadmap ? '设想来源与原稿' : '论文信息与原稿'));
  record.append(header.find('.paper-meta,.meta-line'));
  record.append($('<p class="source-title"></p>').text(title));
  record.append(header.find('.subtitle,.lede,.source-title').removeClass('subtitle lede').addClass('source-title'));
  record.append(attribution);
  const [heading,intro] = roadmap ?? [front.title,front.summary];
  headline.text(heading).after($('<p class="subtitle"></p>').text(intro));
  // Keep short Chinese phrases intact even when the Latin paper name is long.
  const parts=heading.split(/(三维场景|先有平面图，|再有房间|稀疏点云|三维表面|长序列|场景记忆|从残缺的|扫描|补全场景|第一视角|观看者|所见世界|渲染误差|高斯参数|生成顺序|窗口原点|场景接缝|生成窗口|研究方向|研究设想|实验计划)/);
  if (parts.length>1) {
    headline.empty();
    parts.forEach((part,index)=>{
      if (part) headline.append($('<span></span>').toggleClass('phrase',index%2===1).text(part));
    });
  }
  title=heading;
  if (roadmap) {
    header.append('<p class="status-line">研究设想 · 尚未运行实验</p>');
    // The reports start with a list of tools, local filenames and run notes.
    // Keep this material together with the original document metadata.
    if (name.endsWith('--report')) record.append(header.nextUntil('h2').filter('p,ul'));
  } else {
    // Some older editions put the primary sources in a paragraph or at the end.
    const line=header.children('p').has('a').not('.subtitle');
    if (line.length) line.replaceWith($('<div class="source-links"></div>').append(line.find('a')));
    header.find('.source-links a').each((_,el)=>{
      if (/^(方法解析|逐节精读)$/.test($(el).text().trim())) $(el).remove();
    });
    if (name.startsWith('worldmesh--')) {
      const links=$('.links a,.source-links a').slice(0,4).clone();
      header.append($('<div class="source-links"></div>').append(links));
    }
  }
  header.append(record);
  const contents: { id:string; title:string }[]=[];
  $('h2').each((i,element)=>{
    const heading=$(element);
    const parent=heading.parent();
    const owner=heading.attr('id') ? heading : parent.is('section[id]') ? parent : heading;
    const id=owner.attr('id') || 'part-'+(i+1);
    owner.attr('id',id);
    if (!heading.attr('id') && parent.is('section[id]')) heading.attr('id',id+'-heading');
    contents.push({id,title:heading.text().trim()});
  });

  let diagram=0;
  $('pre.mermaid').each((_i,element)=>{
    const el=$(element);
    el.find('br').replaceWith('&lt;br/&gt;');
    const code=el.text().trim();
    const url='/paper-analysis/diagrams/diagram-'+name+'-'+(++diagram)+'.svg';
    const sha=createHash('sha256').update(code).digest('hex').slice(0,12);
    const svg=readFileSync(resolve('public',url.slice(1)),'utf8');
    if (!svg.startsWith('<!-- source '+sha+' -->')) {
      throw new Error('Regenerate the diagram for '+name+' with scripts/art/diagrams.mjs');
    }
    const desc=el.prevAll('h2,h3,h4').first().text().trim() || title;
    const figure=$('<figure class="flowchart"></figure>');
    figure.append($('<img>').attr({src:url,alt:desc+'流程图'}));
    const source=$('<details><summary>流程图源码</summary></details>');
    source.append($('<pre class="flow-source"></pre>').text(code));
    figure.append(source);
    el.replaceWith(figure);
  });

  let equations=0;
  const nodes=$.root().find('*').not('code,pre,script,style,svg,math').contents()
    .filter((_i,n)=>n.type==='text' && !$(n).parents('pre,code,svg,math').length).toArray();
  for(const node of nodes) {
    const text=$(node).text();
    if(!/[\\$]/.test(text)) continue;
    let previous=0, output='';
    for(const match of text.matchAll(math)) {
      const tex=(match[1]??match[2]??match[3]??match[4]).trim();
      const displayMode=!!(match[1] || match[2]);
      const result=katex.renderToString(tex, {displayMode,throwOnError:true,strict:false,trust:false});
      output+=escapeText(text.slice(previous,match.index))+result;
      previous=match.index!+match[0].length;
      equations++;
    }
    if(previous) $(node).replaceWith(output+escapeText(text.slice(previous)));
  }

  $('pre:not(.flow-source)').each((_i,el)=>{
    const pre=$(el);
    const code=pre.text();
    pre.attr({tabindex:'0',role:'region','aria-label':'代码示例'});
    if (pre.find('code.language-text').length) return;
    const highlighted=hljs.highlightAuto(code,['python','yaml','bash']);
    pre.html('<code class="hljs">'+highlighted.value+'</code>');
  });
  $('table').each((_i,el)=>{
    const table=$(el);
    if (!table.parent().is('.table-wrap,.scroll-table')) table.wrap('<div class="table-wrap"></div>');
    table.parent().attr({tabindex:'0',role:'region','aria-label':'数据表，可横向滚动'});
    table.find('thead th').attr('scope','col');
  });
  $('img').each((i,el)=>{
    const img=$(el);
    const src=img.attr('src');
    if (!src) throw new Error('Missing diagram in '+name);
    const href = new URL(src, 'https://notes.local'+route).pathname;
    img.attr({src:href,loading:i?'lazy':'eager',decoding:'async'});
    if (!img.attr('alt')) img.attr('alt',title+' · 图 '+(i+1));
    if (!img.parents('a').length) img.wrap($('<a data-figure="" target="_blank" rel="noopener"></a>').attr('href',href));
  });
  $('a[target=_blank]').attr('rel','noopener noreferrer');

  return { body: $.html(), contents, title, equations, diagram };
}
