import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'resplat-paper-analysis',
  publishedAt: '2025-10-09',
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'ReSplat: Refining a Scene One Render at a Time',
    zh: 'ReSplat：用渲染误差逐轮修正三维场景',
  },
  summary: {
    en: 'ReSplat renders its first estimate back into the input cameras. The gap between those renders and the photographs guides the next round of updates. I look at what improves with each pass.',
    zh: 'ReSplat 把初步重建的场景放回原相机视角，将渲染图与照片逐一比对。两者的差异如何传给下一轮更新，是这篇笔记的主线。',
  },
  topics: {
    en: ['3D Gaussian Splatting', 'Feed-forward reconstruction', 'Recurrent refinement', 'Novel view synthesis'],
    zh: ['3D Gaussian Splatting', '前馈式三维重建', '循环优化', '新视图合成'],
  },
  href: '/paper-analysis/resplat/',
});
