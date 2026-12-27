// Print a single-page CV in each language and compose the social preview.
// Run with Node 22.12+ (--experimental-strip-types) and a local Chromium browser.
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
import { profile } from '../../src/data/profile.ts';
import { site } from '../../src/config/site.ts';

const publicDir = new URL('../../public/', import.meta.url);
const out = new URL('profile/', publicDir);
await mkdir(out, { recursive: true });
const data = async (path, type) =>
  'data:' + type + ';base64,' + (await readFile(new URL(path, publicDir))).toString('base64');
const fonts = `
  @font-face {font-family: Newsreader; src: url(${await data('fonts/newsreader/roman.woff2','font/woff2')}); font-weight: 200 800;}
  @font-face {font-family: Newsreader; src: url(${await data('fonts/newsreader/italic.woff2','font/woff2')}); font-style:italic; font-weight: 200 800;}
  @font-face {font-family: DM; src: url(${await data('fonts/dm-sans/roman.woff2','font/woff2')}); font-weight: 100 1000;}
  @font-face {font-family: Name; src: url(${await data('fonts/noto-serif-sc/name.woff2','font/woff2')}); font-weight: 100 900;}
`;
const lighthouse = await data('favicon.svg','image/svg+xml');
const host = new URL(site.url).host;
const gh = profile.githubUrl.replace('https://','');
const paper = '#fbfaf6', sea = '#13655f', ink = '#222a26', red = '#b84728';

const coursework = [
  {
    course: 'CS182',
    path: 'cs182/report.pdf',
    en: ['MOF3R · Object-centric 3D reconstruction',
      'Our team combined SAM2 masks with a foreground loss and geometric pruning for 3D Gaussian splatting. On selected CO3Dv2 sequences, mean foreground PSNR rose from 19.07 to 23.56 dB over standard 3DGS.'],
    zh: ['MOF3R 三维物体重建',
      '我们用 SAM2 提取前景掩码，结合前景损失和几何剪枝，去除高斯泼溅重建中多余的背景。在选取的 CO3Dv2 序列上，前景平均 PSNR 从标准 3DGS 的 19.07 dB 提升至 23.56 dB。'],
  },
  {
    course: 'BME1312',
    path: 'bme1312/bme1312-mri-reconstruction-report.pdf',
    en: ['Multi-contrast MRI reconstruction',
      'I helped implement and evaluate a pipeline to reconstruct undersampled T2 images with T1 guidance. Our unrolled model achieved 41.11 dB PSNR, compared with 37.21 dB for a single-contrast U-Net.'],
    zh: ['多对比度 MRI 重建',
      '参与实现与评估以 T1 图像为引导、从欠采样数据恢复 T2 图像的重建流程。团队的展开式网络取得 41.11 dB 的 PSNR，单对比度 U-Net 基线为 37.21 dB。'],
  },
  {
    course: 'BME1312',
    path: 'bme1312-proj2/hba-van-report.pdf',
    en: ['HBA-VAN · Glioma segmentation',
      'I analyzed segmentation results from multimodal brain MRI, helped interpret tumor subregion boundaries, and co-wrote the project report and presentation.'],
    zh: ['HBA-VAN 脑胶质瘤分割',
      '参与分析多模态脑部 MRI 的分割结果，结合分割图像解读肿瘤子区域的边界，参与撰写报告并整理答辩材料。'],
  },
  {
    course: 'SI140A',
    path: 'si140a/report.pdf',
    en: ['Modeling WeChat red envelope allocations',
      'I derived the means and variances of candidate allocation rules, coordinated an experiment with 2,250 observations, and checked Monte Carlo simulations against the data.'],
    zh: ['微信红包金额分配机制的概率建模',
      '推导候选分配机制的期望与方差，组织受控实验，获得 2,250 个金额分配观测值。参与代码实现并核对蒙特卡洛仿真结果。'],
  },
];

function cv(lang) {
  const zh = lang === 'zh';
  const p = profile.display[lang];
  const home = site.url + (zh ? '/zh/' : '/');
  const title = p.name + (zh ? ' · 个人简历' : ' · Curriculum vitae');
  const tr = (cn, en) => zh ? cn : en;
  const prize = profile.honors.map(({ year, title, source }, i) => `<article>
    <header><h3><a href="${new URL(source,site.url).href}">${title[lang]}</a></h3><span>${year}</span></header>
    <p>${i === 0 ? tr('全国大学生计算机系统能力大赛 CPU 设计赛（龙芯杯） · GeekPie_2 队',
      'NSCSCC CPU Design Competition (Loongson Cup) · Team GeekPie_2')
      : tr('TI 杯上海市大学生电子设计竞赛 · H 题 · 车载平衡滚球运动控制系统',
      'TI Cup Shanghai Collegiate Electronic Design Competition · Problem H, ball balancing on a moving car')}</p>
  </article>`).join('');
  return `<!DOCTYPE html><html lang="${zh ? 'zh-CN' : 'en'}"><head><meta charset="utf-8"><title>${title}</title>
    <style>
      ${fonts}
      @page { size: A4; margin:0 }
      * { box-sizing:border-box; margin:0; padding:0 }
      body { width:210mm; padding:16.7mm 18.6mm 12.8mm; color:${ink};
        font:400 10.75pt/1.53 DM, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif; }
      article { break-inside:avoid; }
      a { color:${sea}; text-decoration:none; }
      .top, header { display:flex; justify-content:space-between; align-items:baseline; gap:2mm }
      .top { align-items:center; margin-bottom:5.5mm; }
      h1,h2 { font:500 36pt/1.06 Newsreader,Name,STSong,SimSun,serif; letter-spacing:-.04em }
      .top h1 {display:flex; align-items:center; gap:4mm}
      .top h1 span {font:500 14pt/1.1 Name,serif; color:${red}; letter-spacing:.06em}
      html[lang=zh-CN] .top h1 {font-size:29pt; letter-spacing:0}
      html[lang=zh-CN] .top h1 span {font:italic 440 18pt/1.1 Newsreader; letter-spacing:-.025em}
      address { font-size:10pt; line-height:1.5; font-style:normal; text-align:right }
      address a { display:block; }
      section { border-top:.6pt solid #b6bfba; padding-top:5.2mm; margin-top:6mm; }
      h2 { color:${ink}; font-size:18pt; letter-spacing:-.025em; margin-bottom:2.9mm; }
      html[lang=zh-CN] h2 { font:650 14pt/1.2 DM,"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif; letter-spacing:.05em }
      h3 { font-size:11.2pt; line-height:1.42; font-weight:650; }
      header span { font-size:9pt; line-height:1.5; color:#565e5b; letter-spacing:.015em }
      header + p { margin-top:1.15mm; }
      p { text-wrap:pretty; }
      article + article { margin-top:4.6mm; }
      .education p + p { margin-top:.9mm; }
      .honors article + article { margin-top:3.6mm; }
      .art a { font-weight:600 }
      html[lang=zh-CN] body { font-size:11.05pt; line-height:1.72 }
      html[lang=zh-CN] section { margin-top:6.8mm; padding-top:5.25mm }
      html[lang=zh-CN] article + article { margin-top:5.4mm }
      html[lang=zh-CN] h2 { margin-bottom:3.5mm }
    </style></head>
    <body>
      <div class="top">
        <h1>${p.name}<span lang="${zh ? 'en' : 'zh-CN'}">${p.alternateName}</span></h1>
        <address>
          <a href="mailto:${profile.email}">${profile.email}</a>
          <a href="${home}">${host}</a>
          <a href="${profile.githubUrl}">${gh}</a>
        </address>
      </div>
      <section class="education">
        <h2>${tr('教育背景与研究兴趣','Education & research interests')}</h2>
        <header>
          <h3>${p.university} · ${tr('信息科学与技术学院','School of Information Science and Technology')}</h3>
          <span>${tr('2024 级','2024 cohort')}</span>
        </header>
        <p>${tr('计算机科学专业本科生','Computer science undergraduate')} · ${profile.lab}</p>
        <p>${tr('三维视觉与重建、神经渲染、高斯泼溅、生成式世界模型',
          '3D vision and reconstruction, neural rendering, Gaussian splatting, generative world models')}</p>
      </section>
      <section>
        <h2>${tr('课程项目','Selected course projects')}</h2>
        ${coursework.map(item => `<article>
          <header><h3><a href="${site.url}/projects/${item.path}">${item[lang][0]}</a></h3><span>${item.course} · 2026</span></header>
          <p>${item[lang][1]}</p>
        </article>`).join('')}
      </section>
      <section class="honors">
        <h2>${tr('竞赛与荣誉','Competitions & honors')}</h2>
        ${prize}
      </section>
      <section class="art">
        <h2>${tr('创作与写作','Art & writing')}</h2>
        <p>${tr(`用 GLSL 创作了十一幅<a href="${home}projects/arts1308/">着色器作品</a>，从油画笔触到红色云海。我也写<a href="${home}notes/">三维视觉研究笔记</a>，以及关于电影、历史与哲学的<a href="${home}humanities/">随笔</a>。`,
          `I made eleven <a href="${home}projects/arts1308/">GLSL studies</a> of light and motion, from oil paint to a sea of red clouds. I also write <a href="${home}notes/">notes on 3D vision</a> and <a href="${home}humanities/">essays</a> on film, history, and philosophy.`)}</p>
      </section>
    </body></html>`;
}

const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  for (const lang of process.argv.includes('--card-only') ? [] : ['en','zh']) {
    await page.setContent(cv(lang));
    await page.evaluate(() => document.fonts.ready);
    const height = await page.evaluate(() => document.body.getBoundingClientRect().height * 25.4 / 96);
    console.log(lang, height.toFixed(1), 'mm');
    if (height > 296.5) throw Error('CV exceeds one A4 page');
    await page.pdf({
      path:fileURLToPath(new URL('cv-' + lang + '.pdf',out)), preferCSSPageSize:true,
      tagged:true, printBackground:true, outline:true,
    });
  }

  const island = await data('illustrations/island-day.webp','image/webp');
  await page.setContent(`<!DOCTYPE html><html lang="en"><meta charset="utf-8">
    <style>
      ${fonts}
      * { margin:0; box-sizing:border-box }
      body { overflow:hidden; background:${paper}; color:${ink}; padding:59px 72px; font:500 24px/1.5 DM; }
      header { display:flex; align-items:center; gap:12px; font:540 33px/1 Newsreader; letter-spacing:-.045em }
      header img { width:48px; margin-left:-5px; }
      h1 { font:485 83px/1 Newsreader; letter-spacing:-.055em; margin:84px 0 15px -3px; }
      h2 { font:500 38px/1.2 Name; letter-spacing:.04em; color:${red}; }
      p { font-size:28px; line-height:1.4; margin-top:31px; }
      footer { position:absolute; bottom:52px; color:${sea}; font-size:22px; }
      .art { position:absolute; width:686px; right:-11px; top:80px; }
    </style>
    <body><header><img src="${lighthouse}" alt="">SZD</header>
    <h1>${profile.nameEn}</h1><h2 lang="zh-CN">${profile.nameZh}</h2>
    <p>3D Vision · VRVC Lab<br>ShanghaiTech University</p>
    <img class="art" src="${island}" alt="">
    <footer>${host}</footer></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:fileURLToPath(new URL('island-card.jpg',out)),type:'jpeg',quality:93});
} finally { await browser.close(); }
