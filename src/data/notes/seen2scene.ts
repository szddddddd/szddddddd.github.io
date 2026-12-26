import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'seen2scene-paper-analysis',
  publishedAt: '2026-03-30',
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'Seen2Scene: Learning from Incomplete 3D Scans',
    zh: 'Seen2Scene：从残缺的扫描补全场景',
  },
  summary: {
    en: 'An area the sensor never saw is different from empty space. Seen2Scene carries that distinction through representation learning and flow matching to learn scene completion from partial scans.',
    zh: '柜子背后空无一物，还是扫描仪根本没看到那里？Seen2Scene 在学习场景表示和训练流匹配模型时，都区分了这两种空白。',
  },
  topics: {
    en: ['3D scene completion', 'Flow matching', 'TSDF', 'Generative models'],
    zh: ['三维场景补全', '流匹配', 'TSDF', '生成模型'],
  },
  href: '/paper-analysis/seen2scene/',
});
