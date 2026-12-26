import { defineProjectContent } from '../contentSchema';

const enSource = {
    metaTitle: 'HBA-VAN Glioma MRI Segmentation Project — Song Zidong',
    metaDescription:
      'BME1312 Artificial Intelligence in Medical Imaging course project on HBA-VAN, a hierarchical boundary-aware volumetric attention network for multi-modal BraTS-style glioma subregion segmentation.',
    hero: {
      eyebrow: 'Course Project / Medical Image Segmentation',
      title:
        'HBA-VAN: Hierarchical Boundary-Aware Volumetric Attention Network for Multi-Modal Glioma Subregion Segmentation',
      subtitle:
        'Boundary-aware 3D attention network for multi-modal BraTS glioma subregion segmentation.',
      affiliation: 'BME1312 Artificial Intelligence in Medical Imaging · Course Project · ShanghaiTech University · 2026',
    },
    metadata: [
      'BME1312',
      'Medical Imaging',
      'Brain Tumor Segmentation',
      '3D U-Net',
      'Attention',
      'BraTS',
      'WT / TC / ET',
    ],
    labels: {
      course: 'Course',
      type: 'Type',
      task: 'Task',
      modalities: 'Modalities',
      targetRegions: 'Target regions',
      summary: 'Summary',
      pipeline: 'Pipeline',
      result: 'Result',
      links: 'Links',
      context: 'Context',
    },
    sections: {
      overview: 'Three nested regions',
      method: 'From 2D to 3D',
      results: 'Results',
      visuals: 'Slices and error maps',
      contribution: 'My contribution',
      links: 'Report and slides',
      courseContext: 'Course Context',
    },
    overview:
      'On a single MRI scan, three boundaries fit inside one another. We trained models to trace the whole tumor (WT), its core (TC) and the enhancing part of the core (ET). A small error on the innermost boundary can make a large difference to the score.',
    overviewBullets: [
      'T1, T1ce, T2, and FLAIR provide complementary signals for tumor extent, core structure, and enhancement.',
      'A voxel inside the enhancing region also belongs to the core and the whole tumor.',
      'Relatively few voxels belong to ET, so its Dice score can vary widely from one case to the next.',
      'Tumor boundaries are ambiguous, so HD95 and error maps are important alongside overlap metrics.',
    ],
    regionCards: [
      { label: 'WT', value: 'Whole Tumor', note: 'broad abnormal tumor extent' },
      { label: 'TC', value: 'Tumor Core', note: 'compact core and boundary-sensitive region' },
      { label: 'ET', value: 'Enhancing Tumor', note: 'small contrast-dependent enhancing component' },
    ],
    methodIntro:
      'Which boundaries become clearer when a model sees adjacent slices? We kept the four input contrasts and three targets fixed, then gradually increased the depth of the input.',
    methodCards: [
      {
        title: 'Data preprocessing',
        items: [
          'Load co-registered NIfTI volumes for each patient.',
          'Stack T1, T1ce, T2, and FLAIR as four MRI input channels.',
          'Crop nonzero brain foreground to reduce redundant background.',
          'Apply per-modality z-score normalization within brain voxels.',
          'Construct WT / TC / ET multi-label masks from BraTS-style labels.',
          'Use patient-level train / validation / test splits to avoid slice leakage.',
        ],
      },
      {
        title: 'Task2 baseline',
        items: [
          'Train a 2D U-Net for slice-wise segmentation.',
          'Use one axial slice with four MRI modalities as input.',
          'Predict independent sigmoid masks for WT, TC, and ET.',
          'Use the 2D model as a strong reference rather than a weak baseline.',
        ],
      },
      {
        title: 'Task3 progression',
        items: [
          'Introduce 2.5D U-Net variants that use adjacent axial slices as local context.',
          'Evaluate whether neighboring slices help disambiguate TC and ET boundaries.',
          'Move from shallow depth context to full 3D volumetric feature learning.',
        ],
      },
      {
        title: 'Final model: HBA-VAN',
        items: [
          'Use a 3D residual encoder-decoder for volumetric reasoning.',
          'Apply attention-gated skip fusion, deep supervision, and boundary-aware auxiliary learning.',
          'Add an ET-specific refinement branch for the smallest subregion.',
          'Regularize predictions with the hierarchy ET ⊂ TC ⊂ WT.',
          'Reconstruct full-volume predictions with sliding-window inference.',
        ],
      },
    ],
    resultsIntro:
      'The final 3D HBA-VAN model improves both region overlap and boundary-sensitive evaluation. Compared with the 2D U-Net baseline, mean Dice increases from 0.8962 to 0.9167, while mean HD95 decreases from 6.6879 to 2.8165.',
    resultColumns: ['Method', 'Spatial Modeling', 'WT', 'TC', 'ET', 'Mean Dice', 'HD95'],
    resultRows: [
      ['Task2 U-Net', '2D', '0.9253', '0.9090', '0.8544', '0.8962', '6.6879'],
      ['Best 2.5D', '2.5D', '0.9381', '0.9224', '0.8667', '0.9091', '4.0447'],
      ['HBA-VAN', '3D', '0.9403', '0.9144', '0.8954', '0.9167', '2.8165'],
    ],
    resultHighlights: [
      'The enhancing region saw the largest gain in Dice, up 0.0410 from the 2D model. Across all regions, HBA-VAN also had the lowest boundary error (HD95).',
      'The tumor core was an exception. Stacking nearby slices gave a Dice score of 0.9224, higher than the 0.9144 obtained from the full volume.',
    ],
    galleryIntro:
      'These figures show how the model combines MRI modalities, where its predictions differ from the annotations, and what changes in the ablation study.',
    gallery: [
      {
        src: '/projects/bme1312-proj2/multimodal-mri-segmentation.png',
        alt: 'Multi-modal MRI visualization with T1, T1ce, T2, FLAIR, and WT, TC, ET tumor masks.',
        caption: 'Multi-modal MRI visualization and nested WT / TC / ET target masks.',
      },
      {
        src: '/projects/bme1312-proj2/task2-unet-baseline.png',
        alt: 'Task2 2D U-Net slice-wise segmentation pipeline with sigmoid WT, TC, and ET outputs.',
        caption: 'Task2 baseline: 2D U-Net for four-channel axial slice segmentation.',
      },
      {
        src: '/projects/bme1312-proj2/hba-van-architecture.png',
        alt: 'HBA-VAN architecture with 3D residual encoder-decoder, attention gates, boundary head, ET refinement, hierarchy regularization, and sliding-window reconstruction.',
        caption: 'HBA-VAN architecture: volumetric attention, boundary learning, ET refinement, and hierarchy regularization.',
      },
      {
        src: '/projects/bme1312-proj2/cross-method-comparison.png',
        alt: 'Cross-method qualitative comparison among Task2 2D U-Net, 2.5D U-Net, and HBA-VAN with prediction and error maps.',
        caption: 'Cross-method qualitative comparison showing the progression from 2D to 2.5D to 3D segmentation.',
      },
      {
        src: '/projects/bme1312-proj2/ablation-error-map.png',
        alt: 'Ablation comparison showing 3D attention boundary model, HBA-VAN, and corresponding spatial error maps.',
        caption: 'Ablation and error-map visualization for ET refinement and boundary-aware prediction.',
      },
    ],
    contributionBullets: [
      'Contributed to the final project report and presentation material organization.',
      'Participated in result interpretation and qualitative analysis.',
      'Helped summarize the model design, experimental findings, and medical-imaging motivation.',

    ],
    linksIntro:
      'The report describes the network and experiments in detail. The slides give a shorter visual walkthrough.',
    courseContext:
      'BME1312 · Artificial Intelligence in Medical Imaging · Team project',
  } as const;
const zhSource = {
    metaTitle: 'HBA-VAN 脑胶质瘤 MRI 分割课程项目 — 宋梓冬',
    metaDescription:
      'BME1312 医学影像人工智能课程项目：HBA-VAN，一种面向 BraTS 风格多模态脑胶质瘤子区域分割的层次边界感知体素注意力网络。',
    hero: {
      eyebrow: '课程项目 / 医学影像分割',
      title:
        'HBA-VAN: Hierarchical Boundary-Aware Volumetric Attention Network for Multi-Modal Glioma Subregion Segmentation',
      subtitle:
        '使用分层的边界感知三维注意力网络，在多模态 BraTS 脑部 MRI 上分割胶质瘤的子区域。',
      affiliation: 'BME1312 人工智能在医学影像中的应用 · 上海科技大学 · 2026',
    },
    metadata: [
      'BME1312',
      '医学影像',
      '脑肿瘤分割',
      '3D U-Net',
      'Attention',
      'BraTS',
      'WT / TC / ET',
    ],
    labels: {
      course: '课程',
      type: '类型',
      task: '任务',
      modalities: '模态',
      targetRegions: '目标区域',
      summary: '摘要',
      pipeline: '流程',
      result: '结果',
      links: '链接',
      context: '背景',
    },
    sections: {
      overview: '三个嵌套的区域',
      method: '从单张切片到三维影像',
      results: '核心结果',
      visuals: '切片与误差图',
      contribution: '我的参与',
      links: '报告与演示文稿',
      courseContext: '课程背景',
    },
    overview:
      '在同一组脑部 MRI 里，肿瘤可以按范围从大到小分成三个嵌套的区域。我们希望模型同时找到整个肿瘤（WT）、肿瘤核心（TC）和增强肿瘤（ET），尤其要看清最小那一层的边界。',
    overviewBullets: [
      'T1、T1ce、T2 和 FLAIR 为肿瘤范围、核心结构和增强区域提供互补信息。',
      '增强区属于核心区，核心区又属于整个肿瘤。一个体素可以同时属于多个区域。',
      '增强区通常很小，错分少量体素就会明显改变单个病例的 Dice 得分。',
      '边界往往很模糊。除了比较预测与标注的重叠程度，我们还检查轮廓距离 HD95 和误差图。',
    ],
    regionCards: [
      { label: 'WT', value: '整个肿瘤', note: '外层范围，包含肿瘤核心' },
      { label: 'TC', value: '肿瘤核心', note: '位于整个肿瘤内部，包含增强区' },
      { label: 'ET', value: '增强肿瘤', note: '核心内部的增强部分' },
    ],
    methodIntro:
      '把同一张切片放到相邻切片中看，哪些轮廓会变得更清楚？为了比较不同深度信息的作用，我们固定输入模态和三个分割目标，逐步增加模型能看到的切片范围。',
    methodCards: [
      {
        title: '准备四种模态',
        items: [
          '读取每个病例已配准的 NIfTI 体数据。',
          '将 T1、T1ce、T2 和 FLAIR 堆叠为四通道 MRI 输入。',
          '裁去脑部以外大块的黑色背景。',
          '只在脑部体素内对各模态做标准化，使其均值为零、标准差为一。',
          '将 BraTS 标注转换成 WT、TC 和 ET 三组掩码。',
          '按患者划分训练、验证和测试集，避免同一人的切片出现在不同集合中。',
        ],
      },
      {
        title: '单张切片的基线',
        items: [
          '用二维 U-Net 逐张处理切片。',
          '每张轴位切片都含有四种 MRI 对比度。',
          '通过三个独立的 sigmoid 输出分别预测 WT、TC 和 ET。',
          '保留完整的二维模型作为后续比较的基准。',
        ],
      },
      {
        title: '加入相邻切片',
        items: [
          '在 2.5D U-Net 中，把相邻的轴位切片作为额外输入。',
          '比较增加相邻切片前后，核心区和增强区的边界怎样变化。',
          '再把局部切片堆叠扩展到完整的三维特征学习。',
        ],
      },
      {
        title: '三维模型 HBA-VAN',
        items: [
          '用带有残差连接的三维编码器和解码器处理体数据。',
          '在跳跃连接中引入注意力门，结合深度监督和边界辅助任务。',
          '为最小的增强区单独设置细化分支。',
          '用层级正则项约束 ET ⊂ TC ⊂ WT 的包含关系。',
          '以滑动窗口逐块预测，再拼回完整的分割体。',
        ],
      },
    ],
    resultsIntro:
      '三维模型在平均 Dice 和 HD95 上表现最好。分区域看，核心区的最高 Dice 却出现在 2.5D 模型上。完整的三维信息对增强区帮助尤其明显。',
    resultColumns: ['Method', 'Spatial Modeling', 'WT', 'TC', 'ET', 'Mean Dice', 'HD95'],
    resultRows: [
      ['Task2 U-Net', '2D', '0.9253', '0.9090', '0.8544', '0.8962', '6.6879'],
      ['Best 2.5D', '2.5D', '0.9381', '0.9224', '0.8667', '0.9091', '4.0447'],
      ['HBA-VAN', '3D', '0.9403', '0.9144', '0.8954', '0.9167', '2.8165'],
    ],
    resultHighlights: [
      '增强区的 Dice 比二维模型高出 0.0410，在三个区域中增幅最大。整体来看，HBA-VAN 的边界误差（HD95）也最小。',
      '肿瘤核心是个例外。只看相邻几张切片，2.5D 模型的 Dice 达到 0.9224，高于使用整组三维影像的 HBA-VAN（0.9144）。',
    ],
    galleryIntro:
      '下图展示不同模态如何输入网络、分割结果与标注的差异，以及消融实验中的误差变化。',
    gallery: [
      {
        src: '/projects/bme1312-proj2/multimodal-mri-segmentation.png',
        alt: '同一位置的 T1、T1ce、T2、FLAIR 图像及三组肿瘤掩码。',
        caption: '四种模态的 MRI 输入与三个相互嵌套的分割目标。',
      },
      {
        src: '/projects/bme1312-proj2/task2-unet-baseline.png',
        alt: '逐张处理轴位切片的二维 U-Net 结构，输出 WT、TC 和 ET 的预测掩码。',
        caption: '二维基线模型如何把四通道切片转换为三个区域的预测。',
      },
      {
        src: '/projects/bme1312-proj2/hba-van-architecture.png',
        alt: 'HBA-VAN 的三维残差编码器与解码器、注意力门、边界分支及增强区细化模块。',
        caption: 'HBA-VAN 如何结合体注意力、边界监督、增强区细化和层级约束。',
      },
      {
        src: '/projects/bme1312-proj2/cross-method-comparison.png',
        alt: '二维 U-Net、2.5D U-Net 和 HBA-VAN 的分割图与误差图。',
        caption: '三种方法在同一病例上的预测结果。',
      },
      {
        src: '/projects/bme1312-proj2/ablation-error-map.png',
        alt: '比较三维注意力边界模型和 HBA-VAN 的预测及空间误差分布。',
        caption: '消融实验中，增强区细化和边界预测对误差分布的影响。',
      },
    ],
    contributionBullets: [
      '参与撰写课程报告，整理答辩材料。',
      '参与解释实验结果并分析分割图像。',
      '整理医学影像背景、模型设计和实验结论。',

    ],
    linksIntro:
      '课程报告详述模型结构与实验，演示文稿以图示呈现主要结果。',
    courseContext:
      'BME1312 · 人工智能在医学影像中的应用 · 团队项目',
  } as const;

export default defineProjectContent({
  id: 'bme1312-proj2',
  articleClass: 'bme1312-proj2-detail',
  heroCaptionFallback: 'project-title',
  heroActions: [{ type: 'email' }, { type: 'project-link', link: 'report', label: 'report' }, { type: 'project-link', link: 'slides', label: 'slides' }],
  documents: {
    en: {
      ...enSource,

      details: [
    { label: enSource.labels.course, value: 'BME1312' }, { label: enSource.labels.type, value: 'Course Project / Medical Image Segmentation' },
    { label: enSource.labels.task, value: 'BraTS-style multi-modal glioma subregion segmentation' },
    { label: enSource.labels.modalities, value: 'T1 · T1ce · T2 · FLAIR' }, { label: enSource.labels.targetRegions, value: 'WT · TC · ET' },
  ],
    },
    zh: {
      ...zhSource,

      details: [
    { label: zhSource.labels.course, value: 'BME1312' }, { label: zhSource.labels.type, value: '课程项目 / 医学影像分割' },
    { label: zhSource.labels.task, value: 'BraTS 风格多模态脑胶质瘤子区域分割' },
    { label: zhSource.labels.modalities, value: 'T1 · T1ce · T2 · FLAIR' }, { label: zhSource.labels.targetRegions, value: 'WT · TC · ET' },
  ],
    },
  },
  sections: [
    { id: 'overview', eyebrow: 'BME1312', title: 'sections.overview', intro: 'overview', blocks: [
      { type: 'mask-study', regions:'regionCards', image:'gallery.0.src' },
      { type: 'bullet-panel', items: 'overviewBullets' },
    ] },
    { id: 'method', title: 'sections.method', intro: 'methodIntro', blocks: [{ type: 'card-grid', items: 'methodCards', className: 'method-grid bme1312-proj2-method-grid' }] },
    { id: 'key-results', title: 'sections.results', intro: 'resultsIntro', blocks: [{ type: 'metric-table', columns: 'resultColumns', rows: 'resultRows', className: 'metric-row-6', ariaLabel: 'HBA-VAN glioma segmentation quantitative comparison' }, { type: 'highlight', items: 'resultHighlights' }] },
    { id: 'visuals', title: 'sections.visuals', intro: 'galleryIntro', blocks: [{ type: 'gallery', items: 'gallery', className: 'bme1312-proj2-gallery' }] },
    { id: 'contribution', title: 'sections.contribution', blocks: [{ type: 'bullet-panel', items: 'contributionBullets' }] },
    { id: 'links', title: 'sections.links', intro: 'linksIntro', blocks: [{ type: 'links', text: 'courseContext', links: ['report', 'slides'] }] },
  ],
});
