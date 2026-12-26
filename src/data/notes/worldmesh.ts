import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'worldmesh-paper-analysis',
  publishedAt: '2026-03-24',
  order: 2,
  format: { en: 'Reading note', zh: '论文笔记' },
  title: {
    en: 'WorldMesh: A Floor Plan for a Generated World',
    zh: 'WorldMesh：先有平面图，再有房间',
  },
  summary: {
    en: 'A doorway should lead back to the same room. I follow the floor plan, mesh, and accumulated wall textures that help WorldMesh keep neighboring views consistent.',
    zh: '从门口走出去，再回头，应该还能看见同一个房间。WorldMesh 先建立平面图和网格，再把已生成的墙面纹理传给下一个视角。',
  },
  topics: {
    en: ['3D scene generation', 'Mesh conditioning', 'Image diffusion', 'Gaussian splatting'],
    zh: ['三维场景生成', '网格条件', '图像扩散', '高斯泼溅'],
  },
  versions: [
    {
      label: { en: 'Academic version', zh: '学术版' },
      href: '/paper-analysis/worldmesh/academic/',
    },
    {
      label: { en: 'Concise version', zh: '精炼版' },
      href: '/paper-analysis/worldmesh/concise/',
    },
  ],
});
