import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'si140a',
  number: '06',
  slug: 'si140a',
  sortOrder: 60,
  featured: false,
  isPublic: true,
  title: {
    en: 'How Does WeChat Split a Red Envelope?',
    zh: '一个微信红包是怎么分的？',
  },
  type: {
    en: 'Course Project / Probability Modeling / Statistical Testing',
    zh: '课程项目 / 概率建模 / 统计检验',
  },
  course: { en: 'SI140A · Probability Theory', zh: 'SI140A 概率论' },
  year: 'January 2026',
  description: {
    en: 'We used Monte Carlo simulations and goodness-of-fit tests to compare two proposed mechanisms with observed WeChat gifts.',
    zh: '我们在相同的实验条件下收集红包分配记录，用蒙特卡洛模拟和拟合优度检验比较两种候选机制。',
  },
  summary: {
    en: 'Does it matter who opens a group gift first? We collected 2,250 observations and tested two ways of splitting the same sum of money.',
    zh: '同一只红包，先抢和后抢拿到的金额有什么不同？我们记录了 2,250 次分配，用两种概率模型模拟发红包，再与实际分布比较。',
  },
  role: {
    en: 'I worked on the derivations, organized the experiments and helped implement and check the simulations.',
    zh: '我负责数学推导、组织实验，并参与编写代码和验证仿真结果。',
  },
  categories: ['coursework'],
  displayTags: [
    { en: 'Probability Theory', zh: '概率论' },
    { en: 'Monte Carlo', zh: '蒙特卡洛' },
    { en: 'Statistical Testing', zh: '统计检验' },
  ],
  allTags: ['Probability Theory', 'Monte Carlo Simulation', 'Statistical Testing', 'Data Analysis'],
  tags: ['Probability Theory', 'Monte Carlo Simulation', 'Statistical Testing', 'Data Analysis'],
  image: '/projects/si140a/cover.png',
  cover: {
    src: '/projects/si140a/cover.png',
    alt: {
      en: 'WeChat Red Envelope allocation analysis visualization.',
      zh: '微信红包金额分配机制分析可视化。',
    },
  },
  spatialAccent: '#77e0f5',
  links: {
    details: {
      en: '/projects/si140a/',
      zh: '/zh/projects/si140a/',
    },
    report: '/projects/si140a/report.pdf',
  },
});
