import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'cs182',
  number: '04',
  slug: 'cs182',
  sortOrder: 40,
  featured: true,
  isPublic: true,
  title: {
    en: 'MOF3R for 3D Object Reconstruction',
    zh: 'MOF3R 三维物体重建',
  },
  type: {
    en: 'Course Project',
    zh: '课程项目',
  },
  course: { en: 'CS182 · Introduction to Machine Learning', zh: 'CS182 机器学习导论' },
  year: '2026',
  description: {
    en: 'We isolated each object with SAM2, trained a Gaussian splatting model on the masked views and used geometry to remove outlying Gaussians.',
    zh: '我们用 SAM2 标记视频中的物体，在前景掩码的引导下训练三维高斯泼溅模型，再根据几何关系去掉离群的高斯点。',
  },
  summary: {
    en: 'As the camera moves around a toy bear, stray points appear in the space around it. We used SAM2 masks and pruned the 3D Gaussians to keep the bear in focus.',
    zh: '镜头绕着玩具熊转一圈，重建结果里却多了许多悬空的点。我们先用 SAM2 把小熊从背景里分出来，再从三维空间里剔除多余的高斯点。',
  },
  categories: ['3d-vision', 'coursework'],
  displayTags: [
    { en: '3D Vision', zh: '三维视觉' },
    { en: 'Gaussian Splatting', zh: '高斯泼溅' },
    { en: 'SAM2', zh: 'SAM2' },
  ],
  allTags: ['CS182', '3DGS', 'SAM2', 'Object-Centric Reconstruction', 'CO3Dv2'],
  tags: ['CS182', '3DGS', 'SAM2', 'Object-Centric Reconstruction', 'CO3Dv2'],
  image: '/projects/cs182/MOF3R_overview.png',
  cover: {
    src: '/projects/cs182/MOF3R_overview.png',
    alt: {
      en: 'MOF3R pipeline showing SAM2 masks, mask-guided Gaussian Splatting, and geometry-aware pruning.',
      zh: 'MOF3R 流程图，包含 SAM2 掩码、掩码引导的高斯泼溅训练与几何剪枝。',
    },
  },
  spatialAccent: '#8b7cff',
  links: {
    details: {
      en: '/projects/cs182/',
      zh: '/zh/projects/cs182/',
    },
    report: '/projects/cs182/report.pdf',
  },
});
