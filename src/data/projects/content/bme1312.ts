import { defineProjectContent } from '../contentSchema';

const enSource = {
    metaTitle: 'BME1312 MRI Reconstruction Project — Song Zidong',
    metaDescription:
      'BME1312 course project on accelerated multi-contrast MRI reconstruction from undersampled k-space data with U-Net baselines, multi-modal unrolled reconstruction, data consistency, wavelet loss, and perceptual objectives.',
    hero: {
      eyebrow: 'Course Project / Medical Imaging',
      title: 'Multi-contrast MRI Reconstruction from Undersampled Data',
      subtitle:
        'A BME1312 course project on accelerated MRI reconstruction with multi-modal guidance and unrolled deep reconstruction.',
      affiliation: 'Course project at ShanghaiTech University',
    },
    metadata: ['BME1312', 'Course Project', 'Medical Imaging', 'MRI Reconstruction', 'Deep Learning', '2026'],
    labels: {
      course: 'Course',
      type: 'Type',
      year: 'Year',
      context: 'Context',
      summary: 'Summary',
      method: 'Method',
      highlights: 'Highlights',
      metricChanges: 'Key metric changes',
    },
    sections: {
      overview: 'Recovering missing detail',
      method: 'From U-Net to T1 guidance',
      results: 'Results',
      gallery: 'Slices and error maps',
      contribution: 'My contribution',
      courseContext: 'Course context',
      future: 'What to try next',
    },
    overview:
      'When we keep only a fraction of the T2 measurements, copies of structures appear where they do not belong. Can a fully sampled T1 image help recover the missing detail? We built two models and compared their reconstructions of the same slices.',
    overviewBullets: [
      'A complete MRI scan takes time. Acquiring fewer measurements can shorten it.',
      'Undersampling in k-space introduces aliasing in the reconstructed image.',
      'We simulated undersampling on BraTS data and kept the full T2 images as a reference.',
      'We started with a U-Net that sees T2 alone. Our second model combines T1 and T2 features and checks each iteration against the recorded measurements.',
    ],
    methodCards: [
      {
        title: 'U-Net Baseline',
        items: [
          'Single-modal T2 reconstruction from undersampled inputs.',
          'Encoder-decoder architecture with skip connections.',
          'L2 / MSE objective as the initial reconstruction baseline.',
        ],
      },
      {
        title: 'Multi-modal Unrolled Reconstruction',
        items: [
          'Uses fully sampled T1 images as anatomical guidance.',
          'Reconstructs undersampled T2 images with feature fusion.',
          'Iterative refinement with k-space data consistency layers.',
        ],
      },
      {
        title: 'Perceptual and Frequency-aware Objectives',
        items: [
          'Wavelet loss encourages high-frequency structure recovery.',
          'Perceptual loss improves feature-level reconstruction fidelity.',
          'DISTS and LPIPS complement PSNR and SSIM during evaluation.',
        ],
      },
    ],
    highlights: [
      'Simulated accelerated MRI reconstruction from undersampled k-space data.',
      'Implemented a U-Net baseline for single-modal T2 reconstruction.',
      'Built a multi-modal unrolled reconstruction network using fully sampled T1 guidance for undersampled T2 reconstruction.',
      'Added data consistency layers to enforce k-space fidelity during iterative reconstruction.',
      'Explored wavelet loss and perceptual loss to reduce over-smoothing and improve high-frequency detail recovery.',
      'Evaluated reconstruction quality using PSNR, SSIM, LPIPS, and DISTS.',
      'Analyzed the limitation of PSNR through a pixel-shift experiment.',
    ],
    resultsIntro:
      'All four scores improved with T1 guidance and data consistency. Yet a separate test showed how sensitive PSNR is to alignment. Shifting the reference image by just 1% left the anatomy almost unchanged to the eye but drove PSNR down to 20.9 dB.',
    galleryIntro:
      'The first pair of diagrams compares the two architectures. The next two figures show the reconstructions and the effect of misalignment.',
    resultColumns: ['Model', 'DISTS ↓', 'LPIPS ↓', 'PSNR ↑', 'SSIM ↑'],
    resultRows: [
      ['Task 2 U-Net', '0.1558', '0.0205', '37.21', '0.885'],
      ['Task 3 Proposed', '0.0936', '0.0090', '41.11', '0.954'],
    ],
    gallery: [
      {
        src: '/projects/bme1312/data-processing.png',
        alt: 'Data processing and k-space undersampling simulation pipeline.',
        caption: 'Data processing and variable-density k-space undersampling simulation.',
      },
      {
        src: '/projects/bme1312/unet-baseline.png',
        alt: 'U-Net baseline reconstruction pipeline.',
        caption: 'Task 2 U-Net baseline for single-modal T2 reconstruction.',
      },
      {
        src: '/projects/bme1312/unrolled-reconstruction.png',
        alt: 'Multi-modal unrolled reconstruction pipeline.',
        caption: 'Task 3 multi-modal unrolled reconstruction with T1 guidance and data consistency.',
      },
      {
        src: '/projects/bme1312/qualitative-comparison.png',
        alt: 'Qualitative comparison between aliased input, ground truth, Task 2, and Task 3 reconstruction.',
        caption: 'Qualitative comparison between baseline and proposed reconstruction outputs.',
      },
      {
        src: '/projects/bme1312/psnr-analysis.png',
        alt: 'Pixel-shift experiment analyzing PSNR sensitivity.',
        caption: 'Pixel-shift experiment illustrating the limitation of purely pixel-aligned metrics such as PSNR.',
      },
    ],
    contribution:
      'I implemented and tested the reconstruction models, compared their scores across four metrics and prepared figures and analysis for our report.',
    courseContext:
      'A team project for BME1312, Applications of Artificial Intelligence in Medical Imaging, at ShanghaiTech University.',
    future: [
      'Better edge-aware constraints.',
      'More robust multi-modal registration.',
      'Stronger frequency-domain modeling.',
      'Validation on broader clinical datasets.',
    ],
  } as const;
const zhSource = {
    metaTitle: 'BME1312 MRI 重建课程项目 — 宋梓冬',
    metaDescription:
      '用完整采样的 T1 图像引导欠采样 T2 图像重建，并比较像素误差、结构相似性和感知指标。',
    hero: {
      eyebrow: '课程项目 / 医学影像',
      title: '基于欠采样数据的多对比度 MRI 重建',
      subtitle: 'T2 采样不完整时，同一位置的 T1 图像能帮助恢复多少结构细节？',
      affiliation: '上海科技大学课程项目',
    },
    metadata: ['BME1312', '课程项目', '医学影像', 'MRI 重建', '深度学习', '2026'],
    labels: {
      course: '课程',
      type: '类型',
      year: '年份',
      context: '背景',
      summary: '摘要',
      method: '方法',
      highlights: '实验设计',
      metricChanges: '核心指标变化',
    },
    sections: {
      overview: '从欠采样图像恢复细节',
      method: '从 U-Net 到 T1 引导',
      results: '实验结果',
      gallery: '图像与误差',
      contribution: '我的工作',
      courseContext: '课程背景',
      future: '接下来想试的方向',
    },
    overview:
      '同一个位置的 T1 和 T2 图像亮度不同，却保留了相似的解剖结构。我们先用单独的 T2 数据训练 U-Net，再引入完整采样的 T1 图像，把去噪和数据一致性约束交替放进网络中。',
    overviewBullets: [
      'MRI 采集用时较长，减少采样可以缩短扫描时间。',
      '在频域（k 空间）少采一部分数据，重建图像里就会出现混叠伪影。',
      '我们用 BraTS 数据模拟欠采样，保留完整 T2 图像作为比较基准。',
      '两组实验分别考察单模态 U-Net 和 T1 引导的多模态展开式网络。',
    ],
    methodCards: [
      {
        title: '单模态 U-Net',
        items: [
          '只输入欠采样的 T2 图像。',
          '通过跳跃连接，把编码器提取的不同尺度的特征传给解码器。',
          '以均方误差作为基线模型的训练目标。',
        ],
      },
      {
        title: '多模态展开式重建',
        items: [
          '用完整采样的 T1 图像提供解剖结构先验。',
          '融合两种模态的特征，重建 T2 图像。',
          '每次迭代都在 k 空间中校正已经采到的数据。',
        ],
      },
      {
        title: '纹理与高频细节',
        items: [
          '用小波损失约束高频结构。',
          '加入感知损失，比较两幅图像在特征空间中的差异。',
          '除 PSNR 和 SSIM 外，也计算 DISTS 和 LPIPS。',
        ],
      },
    ],
    highlights: [
      '从完整图像出发，模拟 k 空间欠采样。',
      '以 T2 单模态 U-Net 作为比较基准。',
      '在展开式重建网络中引入完整的 T1 图像。',
      '用数据一致性层约束每一步的频域重建。',
      '测试小波损失和感知损失能否缓解过度平滑。',
      '记录 PSNR、SSIM、LPIPS 和 DISTS。',
      '平移图像中的像素，观察 PSNR 对错位有多敏感。',
    ],
    resultsIntro:
      '加入 T1 引导和数据一致性约束后，四项指标都有改善。另一次实验里，我们只把参考图像平移了 1%。肉眼看细节几乎没变，PSNR 却降到了 20.9 dB。',
    galleryIntro: '前两张图对照单模态和多模态网络，后两张图展示重建结果与图像错位带来的误差。',
    resultColumns: ['模型', 'DISTS ↓', 'LPIPS ↓', 'PSNR ↑', 'SSIM ↑'],
    resultRows: [
      ['Task 2 U-Net', '0.1558', '0.0205', '37.21', '0.885'],
      ['Task 3 Proposed', '0.0936', '0.0090', '41.11', '0.954'],
    ],
    gallery: [
      {
        src: '/projects/bme1312/data-processing.png',
        alt: '图像预处理与 k 空间欠采样模拟流程。',
        caption: '在 k 空间中模拟变密度欠采样。',
      },
      {
        src: '/projects/bme1312/unet-baseline.png',
        alt: 'U-Net 单模态重建流程。',
        caption: '任务二只使用 T2 图像进行重建。',
      },
      {
        src: '/projects/bme1312/unrolled-reconstruction.png',
        alt: '多模态展开式网络结构。',
        caption: '任务三引入 T1 图像和数据一致性约束。',
      },
      {
        src: '/projects/bme1312/qualitative-comparison.png',
        alt: '混叠输入、真实图像与两种重建结果的对照。',
        caption: '同一切片的输入、真实图像、重建结果和误差图。',
      },
      {
        src: '/projects/bme1312/psnr-analysis.png',
        alt: '逐步平移图像，比较 PSNR 随位移的变化。',
        caption: '当两幅图像没有逐像素对齐时，PSNR 会受到明显影响。',
      },
    ],
    contribution:
      '我参与实现和分析重建流程，比较了两种模型在四项指标上的表现，也参与整理报告中的实验数据和可视化结果。',
    courseContext:
      '上海科技大学 BME1312「人工智能在医学影像中的应用」团队课程项目。',
    future: [
      '加强对图像边缘的约束。',
      '减少多模态图像之间的配准偏差。',
      '改进对频域信息的建模。',
      '在更广泛的临床数据集上进行验证。',
    ],
  } as const;

export default defineProjectContent({
  id: 'bme1312',
  heroCaption: 'gallery.3.caption',
  heroActions: [{ type: 'email' }, { type: 'project-link', link: 'report', label: 'report' }, { type: 'project-link', link: 'code', label: 'code' }],
  documents: {
    en: {
      ...enSource,

      details: [
    { label: enSource.labels.course, value: 'BME1312' },
    { label: enSource.labels.type, value: 'Course Project / Medical Imaging' },
    { label: enSource.labels.year, value: '2026' },
    { label: enSource.labels.context, value: enSource.hero.affiliation },
  ],
    },
    zh: {
      ...zhSource,

      details: [
    { label: zhSource.labels.course, value: 'BME1312' },
    { label: zhSource.labels.type, value: '课程项目 / 医学影像' },
    { label: zhSource.labels.year, value: '2026' },
    { label: zhSource.labels.context, value: zhSource.hero.affiliation },
  ],
    },
  },
  sections: [
    { title: 'sections.overview', eyebrow: 'BME1312', intro: 'overview', blocks: [{ type: 'group', className: 'detail-two-column', blocks: [{ type: 'bullet-panel', items: 'overviewBullets' }, { type: 'figure', item: 'gallery.0', className: 'compact-figure' }] }] },
    { title: 'sections.method', introSource: 'project-description', blocks: [{ type: 'card-grid', items: 'methodCards' }, { type: 'highlight', items: 'highlights', label: 'labels.highlights' }] },
    { title: 'sections.results', intro: 'resultsIntro', blocks: [
      { type: 'slice-comparison' },
      { type: 'metric-table', columns: 'resultColumns', rows: 'resultRows', ariaLabel: 'MRI reconstruction quantitative comparison' },
    ] },
    { title: 'sections.gallery', intro: 'galleryIntro', blocks: [{ type: 'gallery', items: 'gallery', start: 1 }] },
    { title: 'sections.contribution', blocks: [{ type: 'narrative', text: 'contribution' }] },
    { title: 'sections.courseContext', blocks: [{ type: 'narrative', text: 'courseContext' }] },
    { title: 'sections.future', blocks: [{ type: 'future-grid', items: 'future' }] },
  ],
});
