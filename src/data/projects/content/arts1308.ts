import { defineProjectContent } from '../contentSchema';

const enSource = {
    metaTitle: 'ARTS1308 Shader Art Collection — Song Zidong',
    metaDescription:
      'ARTS1308 Pixel Shading Art course project collecting GLSL fragment shader artworks created on Shadertoy by Song Zidong.',
    hero: {
      eyebrow: 'Course Project / ARTS1308 Pixel Shading Art',
      title: 'Shader Art Experiments on Shadertoy',
      subtitle:
        'A collection of GLSL fragment shader artworks exploring procedural visual generation, color, motion, and pixel-level image synthesis.',
      affiliation: 'ARTS1308 Pixel Shading Art · Course Project · ShanghaiTech University',
    },
    metadata: [
      'ARTS1308 Course Project',
      'Shader Art Collection',
      'Creative Coding',
      'Pixel Shading Art',
      'GLSL / Shadertoy',
    ],
    labels: {
      course: 'Course',
      type: 'Type',
      context: 'Context',
      account: 'Account',
      works: 'Works',
      stats: 'Views / Likes',
      openShader: 'Open on Shadertoy',
      profile: 'szd on Shadertoy',
      embed: 'Optional interactive embed',
      loadEmbed: 'View artwork',
      shaderId: 'Shader ID',
    },
    sections: {
      overview: 'Overview',
      gallery: 'The collection',
    },
    overview:
      'A fragment shader chooses a color for each point on the screen. Let that color depend on time, and the picture moves.',
    overviewBullets: [
      'All works are fragment-shader experiments published under the Shadertoy account szd.',
    ],
    galleryIntro:
      'Select a picture to browse the stills and play an animation. Each title links to its GLSL source on Shadertoy.',
  } as const;
const zhSource = {
    metaTitle: 'ARTS1308 像素着色艺术：Shadertoy 作品集 — 宋梓冬',
    metaDescription:
      '宋梓冬在 ARTS1308 像素着色艺术课程中完成的 Shadertoy GLSL fragment shader 作品集。',
    hero: {
      eyebrow: '课程项目 / ARTS1308 像素着色艺术',
      title: 'ARTS1308 像素着色艺术：Shadertoy 作品集',
      subtitle: '一个探索程序化视觉生成、色彩、运动与像素级图像合成的 GLSL fragment shader 作品集。',
      affiliation: 'ARTS1308 像素着色艺术 · 课程项目 · 上海科技大学',
    },
    metadata: [
      'ARTS1308 课程项目',
      'Shader Art 作品集',
      '创意编程',
      '像素着色艺术',
      'GLSL / Shadertoy',
    ],
    labels: {
      course: '课程',
      type: '类型',
      context: '背景',
      account: '账号',
      works: '作品数量',
      stats: '浏览 / 喜欢',
      openShader: '在 Shadertoy 打开',
      profile: 'Shadertoy · szd',
      embed: '可选交互嵌入',
      loadEmbed: '查看作品',
      shaderId: 'Shader ID',
    },
    sections: {
      overview: '项目概述',
      gallery: '画廊',
    },
    overview:
      '片元着色器为屏幕上的每个点计算颜色。让时间也参与计算，画面就动了起来。',
    overviewBullets: [
      '所有作品均发布在 Shadertoy 账号 szd 下。',
    ],
    galleryIntro:
      '点画面可以翻看静帧和播放动画，点画名可以读到那幅画的 GLSL 源码。',
  } as const;

const profileUrl = 'https://www.shadertoy.com/user/szd/sort=popular&from=0&num=8';

export default defineProjectContent({
  id: 'arts1308',
  articleClass: 'arts1308-detail',
  heroFigureClass: 'arts-hero-figure',
  heroImageClass: 'arts-hero-cover',
  heroCaption: 'heroCaption',
  heroActions: [{ type: 'external', href: profileUrl, label: 'labels.profile' }],
  documents: {
    en: {
      ...enSource,
      heroCaption: 'cross-sea bridge',
      worksLabel: `${enSource.labels.works}: 11`,
      details: [
    { label: enSource.labels.course, value: 'ARTS1308 Pixel Shading Art' }, { label: enSource.labels.type, value: 'Course Project / Creative Coding' },
    { label: enSource.labels.context, value: 'Course Project · ShanghaiTech University' }, { label: enSource.labels.account, value: 'szd / Shadertoy' },
  ],
    },
    zh: {
      ...zhSource,
      heroCaption: 'cross-sea bridge',
      worksLabel: `${zhSource.labels.works}：11`,
      details: [
    { label: zhSource.labels.course, value: 'ARTS1308 像素着色艺术' }, { label: zhSource.labels.type, value: '课程项目 / 创意编程' },
    { label: zhSource.labels.context, value: '课程项目 · 上海科技大学' }, { label: zhSource.labels.account, value: 'szd / Shadertoy' },
  ],
    },
  },
  sections: [
    { id: 'visual-gallery', title: 'sections.gallery', intro: 'galleryIntro', blocks: [{ type: 'shadertoy-gallery' }] },
  ],
});
