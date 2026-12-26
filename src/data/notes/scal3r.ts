import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'scal3r-paper-analysis',
  publishedAt: '2026-04-09',
  order: 1,
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'Scal3R: Keeping Track of Long Camera Paths',
    zh: 'Scal3R：长序列重建中的场景记忆',
  },
  summary: {
    en: 'On a kilometre-long camera path, the same corner can appear in several clips. I look at what Scal3R remembers between clips and how it lines up their overlapping regions.',
    zh: '把几公里的拍摄路线拆成短片段之后，同一个街角可能出现在几个片段里。我关心 Scal3R 在片段之间保留了什么，又如何把重叠区域对齐。',
  },
  topics: {
    en: ['3D reconstruction', 'Test-time training', 'Global context', 'Visual computing'],
    zh: ['三维重建', '测试时训练', '全局上下文', '视觉计算'],
  },
  href: '/paper-analysis/scal3r/',
});
