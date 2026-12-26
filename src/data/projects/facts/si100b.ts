import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'si100b',
  number: '03',
  slug: 'si100b',
  sortOrder: 30,
  featured: false,
  isPublic: true,
  title: {
    en: 'Save My Linear Algebra',
    zh: '拯救我的线性代数',
  },
  type: {
    en: '2D Roguelike Game',
    zh: '2D Roguelike 游戏',
  },
  course: { en: 'SI100B · Introduction to Information Science and Technology', zh: 'SI100B 信息科学与技术导论' },
  year: '2024 Fall',
  description: {
    en: 'In this Pygame roguelike, players explore branching rooms, dodge enemies, shoot, set bombs and talk to characters before a final boss fight.',
    zh: '玩家在分岔的房间里探索，用射击和炸弹对付敌人，绕过障碍、与角色对话，一路走到最终的首领战。',
  },
  summary: {
    en: 'Our team built a room-by-room dungeon crawler in Pygame. I worked on enemy behavior, game state, animation, the interface and the project README.',
    zh: '我们用 Pygame 做了一款逐个房间探索的地牢游戏。我负责敌人行为、游戏状态管理、动画和部分场景界面，也整理了项目文档。',
  },
  categories: ['coursework'],
  displayTags: [
    { en: 'Pygame', zh: 'Pygame' },
    { en: 'Python', zh: 'Python' },
    { en: 'Roguelike', zh: 'Roguelike' },
  ],
  allTags: ['SI100B', 'Pygame', 'Python', 'Roguelike', 'Game Development', 'Course Project'],
  tags: ['SI100B', 'Pygame', 'Python', 'Roguelike', 'Game Development', 'Course Project'],
  image: '/projects/si100b/cover.png',
  cover: {
    src: '/projects/si100b/cover.png',
    alt: {
      en: 'Cropped gameplay cover showing the GURDY boss encounter.',
      zh: '裁切后的 GURDY Boss 房游戏封面图。',
    },
  },
  spatialAccent: '#d98ec8',
  links: {
    details: {
      en: '/projects/si100b/',
      zh: '/zh/projects/si100b/',
    },
    report: '/projects/si100b/report.pdf',
    code: 'https://github.com/TossACoinTAC/Team-SAVE-MY-LINEAR-ALGEBRA',
    readme: 'https://github.com/TossACoinTAC/Team-SAVE-MY-LINEAR-ALGEBRA#readme',
  },
});
