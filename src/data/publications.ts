import type { LocalizedText, ProjectSlug } from './projects';

export type PublicationKind = 'peer-reviewed' | 'technical-report';

export type PublicationRecord = {
  id: string;
  kind: PublicationKind;
  projectId?: ProjectSlug;
  title?: LocalizedText;
  authors?: LocalizedText;
  venue?: LocalizedText;
  year?: string;
  excerpts?: { page: number; caption: LocalizedText }[];
  pages?: number;
  type: LocalizedText;
  status: LocalizedText;
};

export const peerReviewed: PublicationRecord[] = [];

export const technicalReports: PublicationRecord[] = [
  {
    id: 'mof3r-course-report',
    kind: 'technical-report',
    projectId: 'cs182',
    pages: 9,
    excerpts: [
      { page: 2, caption: { en: 'MOF3R · From video frames to a 3D object', zh: 'MOF3R · 从视频帧到三维物体' } },
      { page: 6, caption: { en: 'MOF3R · Comparing the reconstructed objects', zh: 'MOF3R · 重建效果对比' } },
    ],
    title: {
      en: 'Mask-Guided High-Fidelity 3D Product Reconstruction via SAM2 and 3D-Consistent Gaussian Splatting Refinement',
      zh: 'MOF3R 基于前景掩码与三维一致性优化的高保真商品重建',
    },
    authors: {
      en: 'Zidong Song, Boyang Zhou, Zian Chen',
      zh: 'Zidong Song、Boyang Zhou、Zian Chen',
    },
    type: { en: 'Course Project Report', zh: '课程项目报告' },
    status: { en: 'Coursework', zh: '课程项目' },
  },
  {
    id: 'mri-reconstruction-course-report',
    kind: 'technical-report',
    projectId: 'bme1312',
    pages: 8,
    excerpts: [
      { page: 4, caption: { en: 'MRI · The multi-modal unrolled network', zh: 'MRI 重建 · 多模态展开网络' } },
      { page: 6, caption: { en: 'MRI · Where the reconstruction fails', zh: 'MRI 重建 · 误差最大的五个样本' } },
    ],
    title: {
      en: 'Multi-contrast MRI Reconstruction from Undersampled Data',
      zh: '基于欠采样数据的多对比度 MRI 重建',
    },
    type: { en: 'Course Project Report', zh: '课程项目报告' },
    status: { en: 'Coursework', zh: '课程项目' },
  },
  {
    id: 'hba-van-course-report',
    kind: 'technical-report',
    projectId: 'bme1312-proj2',
    pages: 13,
    excerpts: [
      { page: 5, caption: { en: 'HBA-VAN · Inside the network', zh: 'HBA-VAN · 网络结构' } },
      { page: 9, caption: { en: 'HBA-VAN · Comparing segmentation masks', zh: 'HBA-VAN · 分割掩码对比' } },
    ],
    title: {
      en: 'HBA-VAN: Hierarchical Boundary-Aware Volumetric Attention Network for Multi-Modal Glioma Subregion Segmentation',
      zh: 'HBA-VAN 面向多模态脑胶质瘤子区域分割的分层边界感知三维注意力网络',
    },
    authors: {
      en: 'Jingxuan Zhang, Yatu Zhang, Yiwen Cai, Zidong Song',
      zh: 'Jingxuan Zhang、Yatu Zhang、Yiwen Cai、Zidong Song',
    },
    type: { en: 'Course Project Report', zh: '课程项目报告' },
    status: { en: 'Coursework', zh: '课程项目' },
  },
  {
    id: 'ti-cup-2026-report',
    kind: 'technical-report',
    projectId: 'ti-cup-2026',
    pages: 9,
    excerpts: [
      { page: 2, caption: { en: 'TI Cup · System design and control loops', zh: 'TI 杯 · 总体方案与控制回路' } },
      { page: 5, caption: { en: 'TI Cup · Chassis, circuits and mechanical assembly', zh: 'TI 杯 · 车体结构、电路与接口' } },
    ],
    title: {
      en: 'Problem H · Motion Control for a Ball Balancing on a Moving Vehicle',
      zh: 'H 题　车载平衡滚球运动控制系统',
    },
    venue: {
      en: 'TI Cup · Shanghai Collegiate Electronic Design Competition',
      zh: 'TI 杯上海市大学生电子设计竞赛',
    },
    type: { en: 'Competition Report', zh: '竞赛技术报告' },
    status: { en: 'Competition', zh: '竞赛项目' },
  },
  {
    id: 'wechat-red-envelope-course-report',
    kind: 'technical-report',
    projectId: 'si140a',
    pages: 55,
    excerpts: [
      { page: 5, caption: { en: 'WeChat · Observed distribution of red envelope amounts', zh: '微信红包 · 实测金额分布' } },
      { page: 55, caption: { en: 'WeChat · The twice-the-mean simulation', zh: '微信红包 · 二倍均值法的模拟分布' } },
    ],
    title: {
      en: 'Reverse Engineering the Mechanism of WeChat Red Envelope',
      zh: '微信红包分配机制的逆向分析',
    },
    authors: {
      en: 'Boyang Zhou, Zian Chen, Zidong Song',
      zh: 'Boyang Zhou、Zian Chen、Zidong Song',
    },
    type: { en: 'Course Project Report', zh: '课程项目报告' },
    status: { en: 'Coursework', zh: '课程项目' },
  },
  {
    id: 'save-my-linear-algebra-course-report',
    kind: 'technical-report',
    projectId: 'si100b',
    pages: 9,
    excerpts: [
      { page: 2, caption: { en: 'SI100B · Different room layouts', zh: 'SI100B · 房间的类型与布局' } },
      { page: 6, caption: { en: 'SI100B · Character dialogue and the language model', zh: 'SI100B · 角色对话与语言模型' } },
    ],
    title: {
      en: 'Save My Linear Algebra · SI100B Project Final Report',
      zh: '《拯救我的线性代数》期末项目报告',
    },
    authors: {
      en: '潘佑邦, 宋梓冬, 吴俊阳',
      zh: '潘佑邦、宋梓冬、吴俊阳',
    },
    type: { en: 'Course Project Report', zh: '课程项目报告' },
    status: { en: 'Coursework', zh: '课程项目' },
  },
];
