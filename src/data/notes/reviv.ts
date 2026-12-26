import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'reviv-paper-analysis',
  publishedAt: '2026-07-20',
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'ReViV: Reconstructing the Viewer and the View in 4D',
    zh: 'ReViV：从第一视角视频重建观看者与所见世界',
  },
  summary: {
    en: 'A head-mounted camera rarely sees the whole person wearing it. ReViV uses the motion of the camera, hands, and surroundings to infer body pose, gaze, and depth together. I compare the paper with its released code.',
    zh: '头戴相机很少能拍到佩戴者的全身。ReViV 把相机、双手和周围场景放到一起建模，同时推断身体姿态、视线与深度。文中也对照了作者公开的实现。',
  },
  topics: {
    en: ['Egocentric vision', '4D reconstruction', 'Human motion', 'Multimodal transformers'],
    zh: ['第一视角视觉', '4D 重建', '人体运动', '多模态 Transformer'],
  },
  versions: [
    {
      label: { en: 'Technical analysis', zh: '方法解析' },
      href: '/paper-analysis/reviv/',
    },
    {
      label: { en: 'Section by section', zh: '逐节精读' },
      href: '/paper-analysis/reviv/easyreading/',
    },
  ],
});
