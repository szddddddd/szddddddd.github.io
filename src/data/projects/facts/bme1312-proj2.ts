import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'bme1312-proj2',
  number: '07',
  slug: 'bme1312-proj2',
  sortOrder: 70,
  featured: true,
  isPublic: true,
  title: {
    en: 'HBA-VAN for Glioma Segmentation',
    zh: 'HBA-VAN 脑胶质瘤分割',
  },
  type: {
    en: 'Course Project / Medical Image Segmentation / Deep Learning',
    zh: '课程项目 / 医学影像分割 / 深度学习',
  },
  course: { en: 'BME1312 · Applications of Artificial Intelligence in Medical Imaging', zh: 'BME1312 人工智能在医学影像中的应用' },
  year: '2026',
  description: {
    en: 'HBA-VAN uses 3D attention to trace the boundaries of three nested glioma regions in multimodal MRI.',
    zh: 'HBA-VAN 用三维注意力机制，在多模态 MRI 中勾画出脑胶质瘤三个嵌套区域的边界。',
  },
  summary: {
    en: 'How much does a neighboring MRI slice tell us about the edge of a tumor? We compared models that see one slice, a stack of nearby slices or the full volume.',
    zh: '看清肿瘤边界，需要多少张切片？我们依次让模型看一张切片、相邻的几张切片和整组三维影像，比较它们勾画出的三个区域。',
  },
  role: {
    en: 'I wrote the report, analyzed the results and assembled the final presentation.',
    zh: '我负责撰写报告、分析实验结果和整合展示材料。',
  },
  categories: ['medical-imaging', 'coursework'],
  displayTags: [
    { en: 'Medical Imaging', zh: '医学影像' },
    { en: '3D U-Net', zh: '3D U-Net' },
    { en: 'Attention', zh: '注意力机制' },
  ],
  allTags: ['Medical Imaging', 'Brain Tumor Segmentation', '3D U-Net', 'Attention', 'BraTS'],
  tags: ['Medical Imaging', 'Brain Tumor Segmentation', '3D U-Net', 'Attention', 'BraTS'],
  image: '/projects/bme1312-proj2/hba-van-architecture.png',
  cover: {
    src: '/projects/bme1312-proj2/hba-van-architecture.png',
    alt: {
      en: 'HBA-VAN architecture for multi-modal glioma MRI segmentation.',
      zh: '用于多模态脑胶质瘤 MRI 分割的 HBA-VAN 网络结构。',
    },
  },
  spatialAccent: '#e7c46a',
  links: {
    details: {
      en: '/projects/bme1312-proj2/',
      zh: '/zh/projects/bme1312-proj2/',
    },
    report: '/projects/bme1312-proj2/hba-van-report.pdf',
    slides: '/projects/bme1312-proj2/hba-van-slides.pptx',
  },
});
