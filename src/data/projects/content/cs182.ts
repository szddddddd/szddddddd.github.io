import { defineProjectContent } from '../contentSchema';

const enSource = {
    metaTitle: 'CS182 MOF3R 3D Product Reconstruction Project — Song Zidong',
    metaDescription:
      'CS182 course project on mask-guided object-centric 3D reconstruction with SAM2 foreground masks, 3D Gaussian Splatting, Mask-Guided Compound Loss, and geometry-aware Gaussian pruning.',
    hero: {
      eyebrow: 'Course Project / CS182 Machine Learning',
      title: 'MOF3R: Mask-Guided 3D Product Reconstruction',
      subtitle:
        'Mask-Guided High-Fidelity 3D Product Reconstruction via SAM2 and 3D-Consistent Gaussian Splatting Refinement',
      affiliation: 'CS182: Introduction to Machine Learning · Course Project · ShanghaiTech University · 2026',
    },
    authors: ['Zidong Song', 'Boyang Zhou', 'Zian Chen'],
    metadata: [
      'CS182',
      'Machine Learning',
      '3D Gaussian Splatting',
      'SAM2',
      'Object-Centric Reconstruction',
      '3D Reconstruction',
      'Gaussian Pruning',
      'CO3Dv2',
      'Computer Vision',
    ],
    labels: {
      course: 'Course',
      type: 'Type',
      year: 'Year',
      authors: 'Authors',
      summary: 'Summary',
      method: 'Method',
      metricChanges: 'Course project metrics',
    },
    sections: {
      overview: 'From video to 3D',
      method: 'Foreground masks and pruning',
      loss: 'Mask-Guided Compound Loss',
      pruning: 'Geometry-Aware Multi-Metric Pruning',
      experiments: 'Experiments and results',
      gallery: 'Comparing the reconstructions',
    },
    overview:
      'Film a teddy bear from several angles and the camera picks up the table and the wall, too. Fit 3D Gaussians to every pixel and pieces of that background can cling to the outline of the bear. We tackled the problem before, during and after training.',
    overviewBullets: [
      'We estimated camera poses with COLMAP and tracked the foreground with SAM2.',
      'The foreground masks determine which pixels contribute to the color loss.',
      'After training, we checked each Gaussian against several views and examined its density and shape. We removed outliers and shrank uncertain ones.',
      'We compared the resulting reconstructions with standard 3D Gaussian splatting on CO3Dv2 object sequences.',
    ],
    methodIntro:
      'A good mask in one frame can still leave stray points in 3D. We used the masks twice, first to guide the image loss and then to check where each Gaussian projects in other views.',
    methodCards: [
      {
        title: 'Preprocessing with COLMAP and SAM2',
        items: [
          'Extract frames from the input video sequence.',
          'Estimate camera intrinsics and extrinsics with COLMAP.',
          'Generate foreground masks with SAM2 using a first-frame prompt.',
        ],
      },
      {
        title: 'Mask-guided 3DGS optimization',
        items: [
          'Use SAM2 masks as foreground semantic priors.',
          'Apply mask-constrained L1 supervision to focus photometric training on the object.',
          'Use composite-image SSIM to preserve structural consistency near boundaries.',
        ],
      },
      {
        title: 'Geometry-aware pruning',
        items: [
          'Project Gaussians into visible views and vote with foreground masks.',
          'Analyze local KNN density and anisotropy to identify outlier primitives.',
          'Shrink or remove uncertain Gaussians to smooth silhouettes while preserving object detail.',
        ],
      },
    ],
    lossIntro:
      'The compound objective combines a mask-constrained L1 term with composite-image SSIM so foreground reconstruction improves without encouraging the model to fit background clutter.',
    lossCards: [
      {
        title: 'Mask-constrained L1 loss',
        tex: String.raw`\mathcal{L}_{\text{mask-L1}} = \left\| M \odot \left(I - \hat{I}\right) \right\|_1`,
        text: 'The foreground mask limits pixel-wise supervision to the target object and suppresses background fitting during optimization.',
      },
      {
        title: 'Composite-image SSIM loss',
        tex: String.raw`I_{\text{comp}} = M \odot \hat{I} + \left(1 - M\right) \odot I`,
        text: 'Rendered foreground pixels are blended with the original background before SSIM is computed, reducing boundary instability.',
      },
      {
        title: 'Compound objective',
        tex: String.raw`\mathcal{L} = \lambda_1 \mathcal{L}_{\text{mask-L1}} + \lambda_2 \mathcal{L}_{\text{mask-SSIM}}`,
        text: 'The final objective balances foreground photometric accuracy and structural consistency for cleaner object-centric 3DGS.',
      },
    ],
    lossHighlights: [
      'SAM2 foreground masks provide semantic supervision.',
      'Mask-constrained L1 focuses pixel loss on the object.',
      'Composite-image SSIM stabilizes boundary structure.',
      'The objective reduces background fitting during 3DGS optimization.',
    ],
    pruningIntro:
      'After reconstruction, MOF3R removes residual floating Gaussians and elongated boundary artifacts through a multi-metric pruning pass.',
    pruningCards: [
      {
        title: 'Multi-view mask consistency',
        items: [
          'Project each Gaussian center into visible camera views.',
          'Check whether the projections fall inside foreground masks.',
          'Remove Gaussians that consistently vote as background across valid views.',
        ],
      },
      {
        title: 'Density and anisotropy filtering',
        items: [
          'Use K-nearest-neighbor neighborhoods to estimate local density.',
          'Identify low-density outliers and excessive anisotropy.',
          'Target stretched structures and trailing artifacts near object boundaries.',
        ],
      },
      {
        title: 'Adaptive shrinkage',
        items: [
          'Avoid deleting all uncertain boundary candidates immediately.',
          'Gradually reduce scale and opacity for lower-confidence primitives.',
          'Preserve fine geometry while smoothing noisy silhouettes.',
        ],
      },
    ],
    experimentsIntro:
      'We compared MOF3R with standard 3D Gaussian splatting on selected CO3Dv2 object sequences. We measured PSNR, SSIM, and LPIPS inside each foreground mask.',
    resultColumns: ['Method', 'PSNR ↑', 'SSIM ↑', 'LPIPS ↓'],
    resultRows: [
      ['Original 3DGS', '19.07', '0.592', '0.629'],
      ['Mask-Guided', '21.03', '0.931', '0.125'],
      ['MOF3R', '23.56', '0.935', '0.120'],
    ],
    resultHighlights: [
      'Most of the gain in structural similarity came from separating the foreground. With masks alone, SSIM reached 0.931, close to the final 0.935.',
      'The second pass removed floating Gaussians. PSNR rose a further 2.53 dB, while LPIPS changed by just 0.005.',
    ],
    galleryIntro:
      'From left to right, the model gains a mask and then a pruning step. Look at the space around the teddy bear and the rim of the bowl.',
    gallery: [
      {
        src: '/projects/cs182/MOF3R_overview.png',
        alt: 'Overall pipeline of MOF3R with SAM2 masks, mask-guided 3DGS training, and pruning.',
        caption: 'Overall pipeline.',
      },
      {
        src: '/projects/cs182/comparsion.png',
        alt: 'Qualitative comparison between original 3DGS, mask-guided reconstruction, and MOF3R.',
        caption: 'Qualitative reconstruction comparison.',
      },
      {
        src: '/projects/cs182/result.png',
        alt: 'Quantitative comparison across representative CO3Dv2 sequences.',
        caption: 'Quantitative comparison.',
      },
    ],
  } as const;
const zhSource = {
    metaTitle: 'CS182 MOF3R 三维商品重建课程项目 — 宋梓冬',
    metaDescription:
      '用 SAM2 分离视频中的目标物体，以前景掩码约束高斯泼溅训练，再通过几何剪枝清理轮廓。',
    hero: {
      eyebrow: '课程项目 / CS182 机器学习',
      title: 'MOF3R：用前景掩码重建三维物体',
      subtitle: 'Mask-Guided High-Fidelity 3D Product Reconstruction via SAM2 and 3D-Consistent Gaussian Splatting Refinement',
      affiliation: 'CS182 机器学习导论 · 上海科技大学 · 2026',
    },
    authors: ['Zidong Song', 'Boyang Zhou', 'Zian Chen'],
    metadata: [
      'CS182',
      'Machine Learning',
      '3D Gaussian Splatting',
      'SAM2',
      'Object-Centric Reconstruction',
      '3D Reconstruction',
      'Gaussian Pruning',
      'CO3Dv2',
      'Computer Vision',
    ],
    labels: {
      course: '课程',
      type: '类型',
      year: '年份',
      authors: '作者',
      summary: '摘要',
      method: '方法',
      metricChanges: '前景重建指标',
    },
    sections: {
      overview: '从一段视频开始',
      method: '分离前景与背景',
      loss: '前景掩码与损失函数',
      pruning: '几何剪枝',
      experiments: '实验与结果',
      gallery: '重建细节对照',
    },
    overview:
      '绕着小熊拍一段视频，画面里也会出现桌面和墙壁。如果所有像素都同等参与训练，背景也会被重建出来，物体边缘还可能拖着一圈浮点。我们在训练前、训练中和训练后分别处理这个问题。',
    overviewBullets: [
      '先用 COLMAP 估计每一帧的相机参数，再用 SAM2 跟踪前景。',
      '训练时，掩码决定哪些像素参与颜色误差的计算。',
      '训练后，结合多视角掩码、局部密度和各向异性，清理或缩小轮廓附近的异常高斯。',
      '最后在 CO3Dv2 的物体序列上比较前景重建质量。',
    ],
    methodIntro:
      '掩码能告诉我们物体在图像中的位置。要找出三维空间里漂浮的高斯，还需要把不同视角的信息合起来。',
    methodCards: [
      {
        title: '相机与前景',
        items: [
          '从视频中抽取图像帧。',
          '使用 COLMAP 估计相机内参和外参。',
          '在第一帧标出物体，交给 SAM2 逐帧生成前景掩码。',
        ],
      },
      {
        title: '用掩码约束高斯泼溅',
        items: [
          '将 SAM2 的分割结果作为前景先验。',
          '只在掩码内计算 L1 颜色误差。',
          '在合成图像上计算 SSIM，约束物体边缘的结构。',
        ],
      },
      {
        title: '按几何关系剪枝',
        items: [
          '将每个高斯投影到它可见的视角，用各帧的前景掩码投票。',
          '结合近邻密度和各向异性，识别孤立或过度拉长的高斯。',
          '缩小或移除置信度低的高斯，同时保留真实的轮廓细节。',
        ],
      },
    ],
    lossIntro:
      '只约束前景像素，物体边缘仍然容易出错。我们把掩码内的 L1 损失和合成图像上的 SSIM 损失放在一起，分别约束颜色和局部结构。',
    lossCards: [
      {
        title: '掩码内的 L1 损失',
        tex: String.raw`\mathcal{L}_{\text{mask-L1}} = \left\| M \odot \left(I - \hat{I}\right) \right\|_1`,
        text: '前景 mask 将像素级监督限制在目标物体区域，从而在优化过程中抑制背景拟合。',
      },
      {
        title: '合成图像的 SSIM 损失',
        tex: String.raw`I_{\text{comp}} = M \odot \hat{I} + \left(1 - M\right) \odot I`,
        text: '渲染前景与原始背景组合后再计算 SSIM，可以降低物体边界附近的不稳定性。',
      },
      {
        title: '组合优化目标',
        tex: String.raw`\mathcal{L} = \lambda_1 \mathcal{L}_{\text{mask-L1}} + \lambda_2 \mathcal{L}_{\text{mask-SSIM}}`,
        text: '最终目标在前景光度精度和结构一致性之间取得平衡，用于更干净的物体中心 3DGS。',
      },
    ],
    lossHighlights: [
      'SAM2 的掩码提供前景监督。',
      'L1 项计算目标物体内部的逐像素误差。',
      'SSIM 项约束边缘的结构。',
      '两项结合，可以减少高斯对背景的拟合。',
    ],
    pruningIntro:
      '有些高斯在一个视角中紧贴轮廓，换个角度却悬在半空。为了区分这些浮点和真实细节，我们把可见性与邻域形状结合起来。',
    pruningCards: [
      {
        title: '多视角掩码一致性',
        items: [
          '将高斯中心投影到每个可见视角。',
          '判断投影点是否落在前景掩码内。',
          '如果多个有效视角持续将其判为背景，就将它移除。',
        ],
      },
      {
        title: '密度与各向异性过滤',
        items: [
          '根据最近的 K 个邻居估计局部密度。',
          '检查是否存在孤立点或显著拉长的高斯。',
          '重点检查物体边缘的拉伸和拖尾。',
        ],
      },
      {
        title: '自适应缩放',
        items: [
          '当不同视角的判断不一致时，先保留边界上的候选点。',
          '逐步降低低置信度高斯的尺度和不透明度。',
          '这样可以减轻轮廓噪声，也给细小结构留下余地。',
        ],
      },
    ],
    experimentsIntro:
      '我们在 CO3Dv2 的部分物体序列上比较 MOF3R 与标准 3DGS，只在前景掩码内计算 PSNR、SSIM 和 LPIPS。',
    resultColumns: ['方法', 'PSNR ↑', 'SSIM ↑', 'LPIPS ↓'],
    resultRows: [
      ['Original 3DGS', '19.07', '0.592', '0.629'],
      ['Mask-Guided', '21.03', '0.931', '0.125'],
      ['MOF3R', '23.56', '0.935', '0.120'],
    ],
    resultHighlights: [
      '结构相似度的提升主要来自分离前景。只加入掩码，SSIM 就到了 0.931，已经接近最终的 0.935。',
      '再清理悬空的高斯点，PSNR 又提高了 2.53 dB。这一步对 LPIPS 的影响很小，只降低了 0.005。',
    ],
    galleryIntro: '从原始训练、加入掩码到几何剪枝，留意玩具熊周围和碗口边缘的变化。',
    gallery: [
      {
        src: '/projects/cs182/MOF3R_overview.png',
        alt: '从 SAM2 前景掩码到高斯泼溅训练和几何剪枝的过程。',
        caption: 'MOF3R 的训练与剪枝流程。',
      },
      {
        src: '/projects/cs182/comparsion.png',
        alt: '原始 3DGS、只加入掩码监督和完整 MOF3R 的重建对照。',
        caption: '对比三种方法在物体边缘留下的伪影。',
      },
      {
        src: '/projects/cs182/result.png',
        alt: '代表性 CO3Dv2 序列上的定量结果对比。',
        caption: '各组 CO3Dv2 序列上的前景重建指标。',
      },
    ],
  } as const;

export default defineProjectContent({
  id: 'cs182',
  articleClass: 'cs182-detail',
  heroCaptionFallback: 'project-title',
  heroActions: [{ type: 'email' }, { type: 'project-link', link: 'report', label: 'report' }, { type: 'project-link', link: 'code', label: 'code' }],
  documents: {
    en: {
      ...enSource,
      details: [
    { label: enSource.labels.course, value: 'CS182: Introduction to Machine Learning' }, { label: enSource.labels.type, value: 'Course Project / Machine Learning' },
    { label: enSource.labels.year, value: '2026' }, { label: enSource.labels.authors, value: enSource.authors.join(' · ') },
  ],
    },
    zh: {
      ...zhSource,
      details: [
    { label: zhSource.labels.course, value: 'CS182 机器学习导论' }, { label: zhSource.labels.type, value: '课程项目 / 机器学习' },
    { label: zhSource.labels.year, value: '2026' }, { label: zhSource.labels.authors, value: zhSource.authors.join(' · ') },
  ],
    },
  },
  sections: [
    { id: 'overview', eyebrow: 'CS182', title: 'sections.overview', intro: 'overview', blocks: [{ type: 'bullet-panel', items: 'overviewBullets' }, { type: 'figure', item: 'gallery.0' }] },
    { id: 'method', title: 'sections.method', intro: 'methodIntro', blocks: [{ type: 'card-grid', items: 'methodCards' }, { type: 'group', className: 'method-detail-grid', blocks: [{ type: 'math-panel', formula: 'lossCards.2.tex', intro: 'lossIntro', highlights: 'lossHighlights', label: 'sections.loss' }, { type: 'card-grid', items: 'pruningCards', label: 'sections.pruning', className: 'method-detail-grid', cardClassName: 'panel method-technical-panel' }] }] },
    { id: 'experiments-results', title: 'sections.experiments', intro: 'experimentsIntro', blocks: [{ type: 'metric-table', columns: 'resultColumns', rows: 'resultRows', className: 'metric-row-3', ariaLabel: 'CS182 MOF3R quantitative comparison' }, { type: 'highlight', items: 'resultHighlights' }] },
    { id: 'visual-results', title: 'sections.gallery', intro: 'galleryIntro', blocks: [{ type: 'gallery', items: 'gallery', start: 1, className: 'cs182-visual-grid' }] },
  ],
});
