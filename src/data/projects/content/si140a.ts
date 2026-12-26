import { defineProjectContent } from '../contentSchema';

const enSource = {
    metaTitle: 'SI140A WeChat Red Envelope Probability Project — Song Zidong',
    metaDescription:
      'SI140A Probability Theory course project reverse engineering WeChat Red Envelope allocation mechanisms with controlled data collection, empirical visualization, Monte Carlo simulation, KS test, and Chi-square test.',
    hero: {
      eyebrow: 'Course Project / Probability Theory',
      title: 'Reverse Engineering the Mechanism of WeChat Red Envelope',
      subtitle:
        'A probability modeling and statistical testing project that infers candidate allocation mechanisms from controlled WeChat Red Envelope data.',
      affiliation: 'SI140A Probability Theory · Course Project · ShanghaiTech University · January 2026',
    },
    metadata: [
      'SI140A Probability Theory',
      'Course Project',
      'Probability Modeling',
      'Monte Carlo Simulation',
      'KS Test',
      'Chi-square Test',
      'January 2026',
    ],
    labels: {
      course: 'Course',
      type: 'Type',
      date: 'Date',
      topic: 'Topic',
      summary: 'Summary',
      setting: 'Setting',
      method: 'Method',
      model: 'Model',
      test: 'Statistical test',
      conclusion: 'Conclusion',
      contribution: 'Contribution',
      links: 'Links',
    },
    sections: {
      overview: 'The order of the draw',
      setting: 'Experiment design',
      methodology: 'Comparing the distributions',
      models: 'Two ways to split a gift',
      findings: 'Findings',
      contribution: 'My contribution',
      visuals: 'Amount by draw order',
      links: 'Report and derivations',
    },
    overview:
      'If fifteen people share a ¥60 red envelope, each gets ¥4 on average. What changes with the order of the draw? We recorded the amount each person received in 150 rounds, then tested two possible rules against those records.',
    overviewBullets: [
      'Each round had the same total and the same number of recipients.',
      'We plotted the pooled sample, then compared the distributions at each of the fifteen positions.',
      'Monte Carlo simulations gave us expected frequencies for each rule. We compared those with the observed counts.',
      'A sequential draw capped at twice the remaining mean came closer to the observed pattern.',
    ],
    settingCards: [
      { label: 'Amount per envelope', value: '60 RMB', note: 'fixed total allocation' },
      { label: 'Recipients', value: '15', note: 'people per red envelope' },
      { label: 'Red envelopes', value: '150', note: 'controlled experiment rounds' },
      { label: 'Samples', value: '2,250', note: 'allocation observations' },
    ],
    methodIntro:
      'Two rules can give every recipient the same expected amount and still produce very different odds of a big payout. We compared both the shape of the distribution and the counts in each interval.',
    methodCards: [
      {
        title: 'Data processing and visualization',
        items: [
          'Cleaned the allocation records into rank-wise and global samples.',
          'Examined histograms, boxplots, and scatter plots to summarize distributional behavior.',
        ],
      },
      {
        title: 'Candidate mechanism design',
        items: [
          'Formulated allocation rules with equal expected value across ranks.',
          'Derived expectation and variance properties for candidate mechanisms.',
        ],
      },
      {
        title: 'Monte Carlo simulation',
        items: [
          'Generated synthetic allocation samples under each candidate mechanism.',
          'Estimated theoretical frequency distributions for comparison with real data.',
        ],
      },
      {
        title: 'KS and Chi-square tests',
        items: [
          'Applied the Kolmogorov-Smirnov test to compare sample distributions.',
          'Applied a Chi-square test after frequency bin merging for expected-count validity.',
        ],
      },
      {
        title: 'Model comparison',
        items: [
          'Compared test statistics, p-values, and visual distributional patterns.',
          'Selected the mechanism with stronger empirical alignment and smaller deviations.',
        ],
      },
    ],
    modelsIntro:
      'We compared a Gamma–Dirichlet split with a sequential rule that caps each draw at twice the remaining mean.',
    modelCards: [
      {
        title: 'Gamma-Dirichlet Split',
        items: [
          'Samples allocation proportions through a Gamma / Dirichlet construction.',
          'Uses a concentration parameter to control variance while preserving target expectations.',
          'Provides analytic convenience, but its fitted distribution deviated significantly from the observed data.',
        ],
      },
      {
        title: 'Twice-as-the-Mean Mechanism',
        items: [
          'Sequentially allocates a random amount bounded by twice the current remaining mean.',
          'Keeps the expected value approximately balanced across recipient ranks.',
          'Naturally produces larger variance for later recipients, matching a key empirical pattern.',
        ],
      },
    ],
    findingsIntro:
      'The average amount changed little from the first draw to the last. The spread increased. Of the two models, the sequential rule came closer to reproducing both patterns.',
    resultColumns: ['Model', 'KS p-value', 'Chi-square p-value', 'Interpretation'],
    resultRows: [
      ['Gamma-Dirichlet Split', '5.23e-6', '2.75e-69', 'Significant deviation'],
      ['Twice-as-the-Mean', '0.0869', '8.75e-11', 'Better empirical alignment'],
    ],
    findingBullets: [
      'The pooled mean was ¥4, and the mean at each position was close to it.',
      'Later draws varied more and included more unusually large amounts.',
      'Both tests reject the Gamma–Dirichlet model. The table uses the KS p-value printed by the code on page 9 of the report. The accompanying paragraph gives 2.62 × 10⁻⁵. Both values lead to the same decision at the 5% level.',
      'For the twice-the-mean rule, the KS test did not reject a match at the 5% level. The chi-square test still found significant differences in the bin counts.',
      'A question for later work is whether the rule varies across users, and how a different rule might balance randomness and fairness.',
    ],
    contributionBullets: [
      'Derived and verified the expectation and variance of candidate mechanisms.',
      'Organized and coordinated the experiment.',
      'Contributed to part of the implementation.',
      'Verified simulation results and statistical conclusions.',
    ],
    galleryIntro:
      'Each box represents one position in the queue. Compare the first and last draws with the pooled histogram at the start of the report.',
    gallery: [
      {
        src: '/projects/si140a/total-histogram.png',
        alt: 'Total histogram of WeChat Red Envelope allocation samples with mean 4.00 RMB.',
        caption: 'Empirical total histogram over 2,250 allocation samples.',
      },
      {
        src: '/projects/si140a/rank-boxplots.png',
        alt: 'Boxplots of WeChat Red Envelope allocation amounts by recipient rank.',
        caption: 'The longer tails on the right show how much the last few draws can vary.',
      },
    ],
    linksIntro:
      'The course report includes the full derivations, simulation code excerpts, statistical tests, and appendices.',
    reportNote:
      'SI140A · Probability Theory · January 2026',
  } as const;
const zhSource = {
    metaTitle: 'SI140A 微信红包概率机制逆向工程课程项目 — 宋梓冬',
    metaDescription:
      'SI140A 概率论课程项目：基于受控实验数据，使用经验可视化、蒙特卡洛仿真、KS 检验和卡方检验逆向分析微信红包金额分配机制。',
    hero: {
      eyebrow: '课程项目 / 概率论',
      title: 'Reverse Engineering the Mechanism of WeChat Red Envelope',
      subtitle:
        '同一只红包，先抢和后抢拿到的金额有什么不同？我们记录了 2,250 次分配，比较了两种候选机制。',
      affiliation: 'SI140A 概率论 · 上海科技大学 · 2026 年 1 月',
    },
    metadata: [
      'SI140A Probability Theory',
      '课程项目',
      '概率建模',
      'Monte Carlo Simulation',
      'KS Test',
      'Chi-square Test',
      '2026 年 1 月',
    ],
    labels: {
      course: '课程',
      type: '类型',
      date: '日期',
      topic: '主题',
      summary: '摘要',
      setting: '实验设置',
      method: '方法',
      model: '模型',
      test: '统计检验',
      conclusion: '结论',
      contribution: '贡献',
      links: '链接',
    },
    sections: {
      overview: '先抢，还是后抢？',
      setting: '实验设置',
      methodology: '比较金额分布',
      models: '两种分法',
      findings: '核心发现',
      contribution: '我的贡献',
      visuals: '领取顺序与金额波动',
      links: '报告与推导',
    },
    overview:
      '60 元分给 15 个人，每人平均拿 4 元。可是第一个人和最后一个人拿到大红包的机会一样吗？我们记录了 150 轮的领取顺序和金额，用这批数据检验两种可能的规则。',
    overviewBullets: [
      '每轮的总金额和领取人数相同，方便比较不同位置的结果。',
      '把所有金额画成直方图，再按顺序分成 15 组，比较箱线图和散点图。',
      '先用蒙特卡洛仿真估计各金额区间的出现频率，再用拟合优度检验与观测频率比较。',
      '按剩余人均金额的两倍设上限，模拟出的分布更接近实测结果。',
    ],
    settingCards: [
      { label: '单个红包金额', value: '60 RMB', note: '固定总金额' },
      { label: '领取人数', value: '15', note: '每个红包的接收者数量' },
      { label: '红包数量', value: '150', note: '受控实验轮数' },
      { label: '样本数量', value: '2,250', note: '金额分配观测值' },
    ],
    methodIntro:
      '即使两种规则都让每个人平均拿到 4 元，抢到大红包的机会也可能相差很远。我们既比较金额的总体分布，也比较各金额区间里实际出现的次数。',
    methodCards: [
      {
        title: '数据处理与可视化',
        items: [
          '将分配记录整理为按领取顺序划分的样本和总体样本。',
          '使用直方图、箱线图和散点图总结经验分布特征。',
        ],
      },
      {
        title: '候选机制设计',
        items: [
          '构造在不同领取顺序上具有相同期望的分配规则。',
          '推导并验证候选机制的期望与方差性质。',
        ],
      },
      {
        title: '蒙特卡洛仿真',
        items: [
          '在每个候选机制下生成合成红包分配样本。',
          '估计理论频率分布，用于与真实数据进行比较。',
        ],
      },
      {
        title: 'KS 与卡方检验',
        items: [
          '使用 Kolmogorov-Smirnov 检验比较样本分布差异。',
          '在合并低期望频数区间后使用卡方检验比较频率。',
        ],
      },
      {
        title: '模型比较',
        items: [
          '综合比较检验统计量、p-value 和可视化分布差异。',
          '选择与观测数据更一致、偏差更小的候选机制。',
        ],
      },
    ],
    modelsIntro:
      '我们比较了两种候选机制，一种用 Gamma–Dirichlet 分布确定各人的比例，另一种按领取顺序抽取金额，每次的上限是剩余人均金额的两倍。',
    modelCards: [
      {
        title: '按 Gamma–Dirichlet 比例拆分',
        items: [
          '通过 Gamma / Dirichlet 构造采样金额分配比例。',
          '使用集中参数控制方差，同时保持目标期望。',
          '解析性质较清晰，但拟合后的分布与真实数据存在显著差异。',
        ],
      },
      {
        title: '二倍均值法',
        items: [
          '按顺序分配金额，每一步的随机上界为当前剩余均值的两倍。',
          '在不同领取顺序上维持近似相同的期望金额。',
          '自然产生后续领取者方差更大的现象，与经验观察更一致。',
        ],
      },
    ],
    findingsIntro:
      '从第一个到最后一个，各位置的平均金额变化很小，波动却越来越大。两种模型中，二倍均值法更接近这个规律。',
    resultColumns: ['模型', 'KS 检验 p 值', '卡方检验 p 值', '解释'],
    resultRows: [
      ['Gamma–Dirichlet 比例拆分', '5.23e-6', '2.75e-69', '显著偏离'],
      ['二倍均值法', '0.0869', '8.75e-11', '更接近经验分布'],
    ],
    findingBullets: [
      '15 个位置的平均金额相近，全部样本的均值是 4 元。',
      '越晚领取，金额的波动通常越大，也更容易拿到大额红包。',
      '两项检验均拒绝 Gamma–Dirichlet 模型。表中的 KS 检验 p 值取自报告第 9 页的程序输出，同页正文写作 2.62 × 10⁻⁵。两者都低于 5% 的显著性水平。',
      '对二倍均值法，KS 检验在 5% 水平下没有拒绝该模型。卡方检验仍显示各金额区间的频数存在显著差异。',
      '还可以研究分配是否因用户而异，以及怎样在随机性和公平性之间取舍。',
    ],
    contributionBullets: [
      '推导并验证各候选分配机制的期望和方差。',
      '组织和协调受控实验。',
      '参与编写实验代码。',
      '核对模拟结果和统计结论。',
    ],
    galleryIntro:
      '开头的直方图把 2,250 个样本放在一起。换成按领取顺序分组的箱线图，就能看到排在后面的人拿到的金额波动更大。',
    gallery: [
      {
        src: '/projects/si140a/total-histogram.png',
        alt: '微信红包金额分配样本总体直方图，均值为 4.00 RMB。',
        caption: '基于 2,250 个金额分配样本的总体经验直方图。',
      },
      {
        src: '/projects/si140a/rank-boxplots.png',
        alt: '按照领取顺序划分的微信红包金额箱线图。',
        caption: '从左到右是领取顺序。后几个位置的高额离群点更多。',
      },
    ],
    linksIntro:
      '完整报告收录了模型推导、仿真代码片段、统计检验与附录。',
    reportNote:
      'SI140A · 概率论 · 2026 年 1 月',
  } as const;

export default defineProjectContent({
  id: 'si140a',
  articleClass: 'si140a-detail',
  heroFigureClass: 'si140a-cover-figure',
  heroCaption: 'gallery.0.caption',
  heroActions: [{ type: 'project-link', link: 'report', label: 'report', optional: true }],
  documents: {
    en: {
      ...enSource,

      details: [
    { label: enSource.labels.course, value: 'SI140A Probability Theory' },
    { label: enSource.labels.type, value: 'Course Project / Probability Theory' },
    { label: enSource.labels.date, value: '2026' },
    { label: enSource.labels.topic, value: 'Reverse engineering WeChat Red Envelope allocation mechanisms' },
  ],
    },
    zh: {
      ...zhSource,

      details: [
    { label: zhSource.labels.course, value: 'SI140A 概率论' },
    { label: zhSource.labels.type, value: '课程项目 / 概率论' },
    { label: zhSource.labels.date, value: '2026' },
    { label: zhSource.labels.topic, value: '微信红包金额分配机制逆向分析' },
  ],
    },
  },
  sections: [
    { id: 'overview', eyebrow: 'SI140A', title: 'sections.overview', intro: 'overview', blocks: [{ type: 'group', className: 'detail-two-column', blocks: [{ type: 'bullet-panel', items: 'overviewBullets' }, { type: 'figure', item: 'gallery.0', className: 'compact-figure si140a-figure' }] }] },
    { id: 'experimental-setting', title: 'sections.setting', blocks: [{ type: 'metric-cards', items: 'settingCards', className: 'si140a-setting-cards', ariaLabel: 'sections.setting' }] },
    { id: 'methodology', title: 'sections.methodology', intro: 'methodIntro', blocks: [{ type: 'card-grid', items: 'methodCards', className: 'method-grid si140a-method-grid' }] },
    { id: 'candidate-models', title: 'sections.models', intro: 'modelsIntro', blocks: [
      { type: 'card-grid', items: 'modelCards', className: 'method-detail-grid', cardClassName: 'panel method-technical-panel' },
      { type: 'red-envelope-study' },
    ] },
    { id: 'key-findings', title: 'sections.findings', intro: 'findingsIntro', blocks: [{ type: 'metric-table', columns: 'resultColumns', rows: 'resultRows', className: 'metric-row-3', ariaLabel: 'SI140A statistical test comparison' }, { type: 'highlight', items: 'findingBullets', label: 'labels.conclusion' }] },
    { id: 'my-contribution', title: 'sections.contribution', blocks: [{ type: 'highlight', items: 'contributionBullets' }] },
    { id: 'visuals', title: 'sections.visuals', intro: 'galleryIntro', blocks: [{ type: 'gallery', items: 'gallery', start: 1, className: 'si140a-gallery-grid', figureClassName: 'si140a-figure' }] },
    { id: 'links', title: 'sections.links', intro: 'linksIntro', blocks: [{ type: 'links', text: 'reportNote', links: ['report'], className: 'si140a-links-panel' }] },
  ],
});
