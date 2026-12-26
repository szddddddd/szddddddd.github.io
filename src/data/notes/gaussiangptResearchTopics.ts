import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'gaussiangpt-research-topics',
  publishedAt: '2026-07-17',
  format: { en: 'Research roadmap', zh: '研究路线图' },
  title: {
    en: 'GaussianGPT: 12 Directions for Scene Generation',
    zh: 'GaussianGPT：三维场景生成的 12 个研究方向',
  },
  summary: {
    en: 'What happens when the origin of a generation window moves? I compare twelve ideas against the literature and lay out a test for seams between windows. The GPU experiments are still at the planning stage.',
    zh: '移动生成窗口的坐标原点，会影响两个窗口之间的接缝吗？我对照论文和代码整理出 12 个方向，选出一个问题设计验证方案。目前尚未运行 GPU 实验。',
  },
  topics: {
    en: ['3D Gaussian Splatting', 'GaussianGPT', 'Autoregressive generation', 'Research ideas', 'Experiment planning'],
    zh: ['3D Gaussian Splatting', 'GaussianGPT', '自回归生成', '研究选题', '实验规划'],
  },
  versions: [
    {
      label: { en: 'Research ideas', zh: '选题比较' },
      href: '/paper-analysis/gaussiangpt-research-topics/report/',
    },
    {
      label: { en: 'Proposal', zh: '研究方案' },
      href: '/paper-analysis/gaussiangpt-research-topics/proposal/',
    },
    {
      label: { en: 'Experiment plan', zh: '实验计划' },
      href: '/paper-analysis/gaussiangpt-research-topics/experiment-plan/',
    },
  ],
});
