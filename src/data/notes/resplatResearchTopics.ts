import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'resplat-research-topics',
  publishedAt: '2026-07-16',
  format: { en: 'Research roadmap', zh: '研究路线图' },
  title: {
    en: 'ReSplat: 10 Ideas for Recurrent Gaussian Splatting',
    zh: 'ReSplat：循环式高斯泼溅的 10 个研究设想',
  },
  summary: {
    en: 'How can a recurrent model tell which Gaussian parameters caused a rendering error? I compare ten possible extensions to ReSplat, then outline an experiment and compute budget for one of them.',
    zh: '循环更新时，模型如何判断哪些高斯参数造成了渲染误差？我对照相关文献比较了 10 种改进设想，并为其中一种列出实验路线与计算预算。',
  },
  topics: {
    en: ['3D Gaussian Splatting', 'ReSplat', 'Research ideas', 'Novelty check', 'Experiment planning'],
    zh: ['3D Gaussian Splatting', 'ReSplat', '研究选题', '论文查新', '实验规划'],
  },
  versions: [
    {
      label: { en: 'Research ideas', zh: '选题比较' },
      href: '/paper-analysis/resplat-research-topics/report/',
    },
    {
      label: { en: 'Proposal', zh: '研究方案' },
      href: '/paper-analysis/resplat-research-topics/proposal/',
    },
    {
      label: { en: 'Experiment plan', zh: '实验计划' },
      href: '/paper-analysis/resplat-research-topics/experiment-plan/',
    },
  ],
});
