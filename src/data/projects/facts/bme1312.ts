import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'bme1312',
  number: '05',
  slug: 'bme1312',
  sortOrder: 50,
  featured: true,
  isPublic: true,
  title: {
    en: 'Reconstructing MRI with a Second Contrast',
    zh: '多对比度 MRI 重建',
  },
  type: {
    en: 'Course Project',
    zh: '课程项目',
  },
  course: { en: 'BME1312 · Applications of Artificial Intelligence in Medical Imaging', zh: 'BME1312 人工智能在医学影像中的应用' },
  year: '2026',
  description: {
    en: 'We started with a U-Net that sees only T2. Our second model combines T1 and T2 features and checks the reconstruction against the measured data at each step. We also tested wavelet and perceptual losses.',
    zh: '基线模型只用 T2 数据训练 U-Net。第二个模型融合 T1 和 T2 的特征，每轮迭代都用实际采集的数据校正重建结果。我们还试了小波域损失和感知损失。',
  },
  summary: {
    en: 'A T1 scan gives us a map of the same anatomy. We used it to reconstruct detail in an undersampled T2 scan, then tested how much a small shift changes the score.',
    zh: 'T2 扫描只采集了部分数据，同一位置的 T1 图像能帮上多少忙？我们还把参考图像平移了 1%，观察评分对错位有多敏感。',
  },
  categories: ['medical-imaging', 'coursework'],
  displayTags: [
    { en: 'Medical Imaging', zh: '医学影像' },
    { en: 'MRI Reconstruction', zh: 'MRI 重建' },
    { en: 'Deep Learning', zh: '深度学习' },
  ],
  allTags: [
    'Medical Imaging',
    'MRI Reconstruction',
    'Deep Learning',
    'U-Net',
    'Unrolled Network',
    'Data Consistency',
  ],
  tags: [
    'Medical Imaging',
    'MRI Reconstruction',
    'Deep Learning',
    'U-Net',
    'Unrolled Network',
    'Data Consistency',
  ],
  image: '/projects/bme1312/qualitative-comparison.png',
  cover: {
    src: '/projects/bme1312/qualitative-comparison.png',
    alt: {
      en: 'Qualitative comparison between aliased input, ground truth, baseline, and proposed MRI reconstruction.',
      zh: '欠采样输入、真实图像、基线与改进 MRI 重建结果的定性对比。',
    },
  },
  spatialAccent: '#e7c46a',
  links: {
    details: {
      en: '/projects/bme1312/',
      zh: '/zh/projects/bme1312/',
    },
    report: '/projects/bme1312/bme1312-mri-reconstruction-report.pdf',
  },
});
