import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'gaussiangpt-paper-analysis',
  publishedAt: '2026-03-27',
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'GaussianGPT and the Order of a Scene',
    zh: 'GaussianGPT：三维场景的生成顺序',
  },
  summary: {
    en: 'A language model knows which word comes next. A cloud of 3D Gaussians has no such obvious order. These notes trace how GaussianGPT encodes positions and features, then fills in a scene one token at a time.',
    zh: '句子里有前后相邻的词，三维高斯却没有天然的先后顺序。这篇笔记追踪 GaussianGPT 如何编码位置和特征，再逐个生成场景中的元素。',
  },
  topics: {
    en: ['3D Gaussian Splatting', 'Autoregressive generation', 'Scene synthesis', 'Transformers'],
    zh: ['3D Gaussian Splatting', '自回归生成', '场景合成', 'Transformer'],
  },
  versions: [
    {
      label: { en: 'Method notes', zh: '方法解析' },
      href: '/paper-analysis/gaussiangpt/',
    },
    {
      label: { en: 'Section by section', zh: '逐节精读' },
      href: '/paper-analysis/gaussiangpt/easyreading/',
    },
  ],
});
