import { defineProject } from '../projectSchema';
import { tiCupAwardUrl } from '../../profile';

export default defineProject({
  id: 'ti-cup-2026',
  number: '08',
  slug: 'ti-cup-2026',
  sortOrder: 80,
  featured: false,
  isPublic: true,
  title: {
    en: 'Balancing a Ball on a Moving Car',
    zh: '行驶中的小车如何稳住钢球？',
  },
  type: {
    en: 'Competition Project / Embedded Systems / Robotics',
    zh: '竞赛项目 / 嵌入式系统 / 机器人学',
  },
  year: '2026',
  description: {
    en:
      'A two-layer electromechanical system combining line-following, machine vision, ball-on-rail control, and synchronized task execution for the 2026 TI Cup Shanghai collegiate electronic design competition.',
    zh:
      '面向 2026 年 TI 杯上海市大学生电子设计竞赛 H 题的双层机电系统，结合循迹、机器视觉、滚球摆杆控制与跨层任务同步。',
  },
  summary: {
    en:
      'While our car followed a line, a second controller kept a ball balanced on a rail. In the one-lap test it stopped within 1 cm of the target in 16.8 seconds.',
    zh:
      '小车要沿线行驶，还要同时让摆杆上的钢球保持平衡。单圈循迹测试中，小车用时 16.8 秒，停车偏差小于 1 厘米。',
  },
  role: {
    en: 'Team member · Third Prize, Shanghai',
    zh: '团队成员，获上海市三等奖。',
  },
  categories: ['embedded-systems'],
  displayTags: [
    { en: 'Embedded Systems', zh: '嵌入式系统' },
    { en: 'Computer Vision', zh: '机器视觉' },
    { en: 'Motion Control', zh: '运动控制' },
  ],
  allTags: [
    'TI Cup 2026',
    'H Problem',
    'Embedded Systems',
    'Computer Vision',
    'Line Following',
    'Ball Balancing',
    'Motion Control',
    'Robotics Competition',
  ],
  tags: [
    'TI Cup 2026',
    'H Problem',
    'Embedded Systems',
    'Computer Vision',
    'Line Following',
    'Ball Balancing',
    'Motion Control',
    'Robotics Competition',
  ],
  image: '/projects/ti-cup-2026/system-architecture.png',
  cover: {
    src: '/projects/ti-cup-2026/system-architecture.png',
    alt: {
      en: 'Dual-layer control, actuation, and power architecture for the H-problem vehicle.',
      zh: 'H 题车载系统的双层控制、执行与供电关系图。',
    },
  },
  spatialAccent: '#65d8cb',
  links: {
    details: {
      en: '/projects/ti-cup-2026/',
      zh: '/zh/projects/ti-cup-2026/',
    },
    report: '/projects/ti-cup-2026/technical-report.pdf',
    award: tiCupAwardUrl,
    preliminary: '/projects/ti-cup-2026/award-list-preliminary.pdf',
  },
});
