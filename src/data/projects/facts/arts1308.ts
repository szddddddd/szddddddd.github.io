import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'arts1308',
  number: '02',
  slug: 'arts1308',
  sortOrder: 20,
  featured: false,
  isPublic: true,
  title: {
    en: 'Eleven Sketches in GLSL',
    zh: '用 GLSL 画的十一幅小画',
  },
  type: {
    en: 'Creative Coding / Shader Art',
    zh: '创意编程 / 着色器艺术',
  },
  course: {
    en: 'ARTS1308 Pixel Shading Art · Course Project',
    zh: 'ARTS1308 像素着色艺术 · 课程项目',
  },
  year: 'ARTS1308',
  description: {
    en: 'I drew these eleven studies of light, texture and motion with GLSL fragment shaders on Shadertoy.',
    zh: '我在 Shadertoy 上用 GLSL 写了十一幅小画，试着用代码表现光线、质感和运动。',
  },
  summary: {
    en: 'In one sketch, clouds pile up in shades of red. In another, pixels gather into brushstrokes. I wrote these eleven fragment shaders for my Pixel Shading Art class.',
    zh: '一幅画里，红色的云层叠到天际。另一幅里，像素聚成了油画笔触。这十一幅小画都是我在「像素着色艺术」课上用片元着色器写的。',
  },
  categories: ['creative-coding', 'coursework'],
  displayTags: [
    { en: 'Creative Coding', zh: '创意编程' },
    { en: 'GLSL', zh: 'GLSL' },
    { en: 'Shadertoy', zh: 'Shadertoy' },
  ],
  allTags: [
    'ARTS1308',
    'Shadertoy',
    'GLSL',
    'Shader Art',
    'Creative Coding',
    'Procedural Visuals',
    'Pixel Shading',
  ],
  tags: [
    'ARTS1308',
    'Shadertoy',
    'GLSL',
    'Shader Art',
    'Creative Coding',
    'Procedural Visuals',
    'Pixel Shading',
  ],
  image: '/projects/arts1308/shader-06.jpg',
  cover: {
    src: '/projects/arts1308/shader-06.jpg',
    alt: {
      en: 'cross-sea bridge Shadertoy thumbnail.',
      zh: 'cross-sea bridge Shadertoy 作品缩略图。',
    },
  },
  spatialAccent: '#d98ec8',
  links: {
    details: {
      en: '/projects/arts1308/',
      zh: '/zh/projects/arts1308/',
    },
    shadertoy: 'https://www.shadertoy.com/user/szd/sort=popular&from=0&num=8',
  },
});
