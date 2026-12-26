import { getProject, type Project, type LinkValue } from './projects';
import type { Locale } from '../config/routes';

type Translation = Record<Locale, string>;

export const shortFilms: Record<string,string> = {
  si190c: 'arm',
  'ti-cup-2026': 'balance',
  si140a: 'envelopes',
};

interface Cover {
  title: Translation;
  caption: Translation;
  media?: string;
  subject?: Translation;
  course: string;
}

// The short titles and illustrations belong to the index only. The full records
// (including result figures and attribution) live in the project documents.
export const covers: Record<string, Cover> = {
  cs182: {
    title: { en: 'MOF3R', zh: 'MOF3R 三维物体重建' },
    caption: { en: 'Reconstructing objects from video with SAM2 masks and 3D Gaussian splatting.', zh: '用 SAM2 前景掩码和高斯泼溅，从视频中重建单个物体。' },
    media: '/illustrations/mof3r.webp',
    subject: { en: 'Point cloud illustration of a teddy bear, inspired by the reconstruction study', zh: '以重建实验中的小熊为灵感绘制的点云插画' },
    course: 'CS182',
  },
  'bme1312-proj2': {
    title: { en: 'HBA-VAN', zh: 'HBA-VAN 脑胶质瘤分割' },
    caption: { en: 'Finding the boundaries of glioma subregions in multimodal 3D MRI scans.', zh: '在多模态三维 MRI 中辨认脑胶质瘤各子区域的边界。' },
    media: '/illustrations/hba-van.webp',
    subject: { en: 'An illustration of layered MRI slices and their nested masks', zh: '多层 MRI 切片和嵌套区域示意图' },
    course: 'BME1312',
  },
  arts1308: {
    title: { en: 'Pixel Shading Art', zh: '像素着色艺术' },
    caption: { en: 'Eleven sketches in GLSL, from an oil painting simulation to a sea of red clouds.', zh: '从油画模拟到红色云海，用 GLSL 写成的十一幅小画。' },
    media: '/projects/arts1308/shader-08.jpg',
    subject: { en: 'Red Cloud Sea, a layered landscape drawn with a fragment shader', zh: 'Red Cloud Sea，用片元着色器绘制的层叠云海' },
    course: 'ARTS1308',
  },
  bme1312: {
    title: { en: 'Multi-contrast MRI Reconstruction', zh: '多对比度 MRI 重建' },
    caption: { en: 'Recovering detail in an undersampled T2 scan with guidance from a T1 image.', zh: '借助完整的 T1 图像，恢复欠采样 T2 扫描中的结构细节。' },
    media: '/illustrations/t2.webp',
    subject: { en: 'A two-tone study of the same T2 slice before and after reconstruction', zh: '同一张 T2 切片在重建前后的双色插画' },
    course: 'BME1312',
  },
  si190c: {
    title: { en: 'Six-axis Robot Arm', zh: '六自由度机械臂' },
    caption: { en: 'Building a gripper, calibrating the arm and planning collision-free movements.', zh: '从设计夹爪、标定机械臂到规划避障轨迹的系统实践。' },
    media: '/illustrations/arm.webp',
    subject: { en: 'A model of the six-axis arm reaching for a red block', zh: '六轴机械臂伸向红色方块的三维插画' },
    course: 'SI190C',
  },
  si140a: {
    title: { en: 'WeChat Red Envelopes', zh: '微信红包分配机制' },
    caption: { en: 'Testing two models of how WeChat splits a gift across 2,250 observations.', zh: '用 2,250 个受控样本检验微信红包的两种候选分配模型。' },
    media: '/illustrations/envelopes.webp',
    subject: { en: 'Red paper envelopes and sixty brass counters in fifteen stacks', zh: '三只红纸信封和分成十五摞的六十枚铜钱' },
    course: 'SI140A',
  },
  'ti-cup-2026': {
    title: { en: 'Balancing a Ball in Motion', zh: '车载平衡滚球系统' },
    caption: { en: 'A line-following vehicle that keeps a steel ball balanced on a moving rail.', zh: '让小车沿指定路线行驶，同时控制摆杆上的钢球保持平衡。' },
    media: '/illustrations/balance.webp',
    subject: { en: 'An illustrated line-following car with a steel ball on a tilting rail', zh: '循迹小车、可倾斜的摆杆和钢球的三维插画' },
    course: 'TI Cup',
  },
  si100b: {
    title: { en: 'Save My Linear Algebra', zh: '拯救我的线性代数' },
    caption: { en: 'A Pygame roguelike with branching rooms, character dialogue and a final boss.', zh: '用 Pygame 实现房间探索、角色对话和首领战的团队课程作品。' },
    course: 'SI100B',
  },
};
export const selected = ['cs182', 'bme1312-proj2', 'arts1308'].map(getProject);

export function valueOf(value: LinkValue | undefined, lang: Locale) {
  return typeof value === 'string' ? value : value?.[lang] ?? '';
}

export function projectYear(project: Project) {
  return project.year.match(/\b20\d{2}\b/)?.[0];
}

export function projectCover(project: Project, lang: Locale) {
  const cover = covers[project.id];
  return {
    src: cover?.media ?? project.cover.src,
    alt: cover?.subject?.[lang] ?? project.cover.alt[lang],
    caption: cover?.caption[lang] ?? project.summary[lang],
    title: cover?.title[lang] ?? project.title[lang],
    course: cover?.course ?? valueOf(project.course, lang),
    category: project.displayTags[0]?.[lang] ?? project.type?.[lang],
    year: projectYear(project),
    href: valueOf(project.links.details, lang),
  };
}
