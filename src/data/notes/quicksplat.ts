import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'quicksplat-paper-analysis',
  publishedAt: '2025-05-08',
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'QuickSplat: Learning Where to Place Gaussians',
    zh: 'QuickSplat：从稀疏点云到三维表面',
  },
  summary: {
    en: 'A plain wall is a surprisingly hard surface to reconstruct. I follow QuickSplat from a sparse set of camera matches to a denser surface, with a closer look at how rendering gradients guide new Gaussians.',
    zh: '一面没有花纹的白墙，重建出来却可能是弯的。我从稀疏点云看起，梳理 QuickSplat 怎样利用渲染梯度判断哪里需要补充高斯。',
  },
  topics: {
    en: ['3D reconstruction', 'Gaussian splatting', 'Learned optimization', 'Computer vision'],
    zh: ['三维重建', '高斯泼溅', '学习式优化', '计算机视觉'],
  },
  href: '/paper-analysis/quicksplat/',
});
