import { defineProjectContent } from '../contentSchema';

const enSource = {
  metaTitle: 'TI Cup 2026 H Problem: Balancing Ball Motion Control — Song Zidong',
  metaDescription:
    'Song Zidong\'s 2026 TI Cup Shanghai H-problem project: a two-layer vehicle combining line following, machine vision, and ball-on-rail motion control.',
  hero: {
    eyebrow: 'Competition Project / Embedded Systems',
    title: 'TI Cup 2026 H Problem: Car-Borne Balancing Ball Motion Control System',
    subtitle:
      'A two-layer electromechanical platform combining line following, machine vision, and closed-loop ball balancing.',
    affiliation: '2026 TI Cup Shanghai Collegiate Electronic Design Competition · H Problem · ShanghaiTech University',
  },
  metadata: [
    'TI Cup 2026',
    'H Problem',
    'Embedded Systems',
    'Computer Vision',
    'Motion Control',
    'Third Prize, Shanghai',
  ],
  labels: {
    system: 'System Summary',
    architecture: 'Architecture',
    metrics: 'Acceptance Metrics',
    acceptance: 'Physical Acceptance',
    team: 'Official Team Record',
    scope: 'Source Note',
    report: 'Open Technical Report',
    award: 'Final award list',
  },
  sections: {
    overview: 'Two control problems',
    architecture: 'Inside the vehicle',
    results: 'Test runs',
    award: 'Competition result',
    note: 'Team and sources',
  },
  overview:
    'Our four-wheeled car has two jobs. It follows a line on the floor while keeping a steel ball balanced on a rail. The lower deck reads the infrared sensors, steers, times each run and detects point A. On the upper deck a MaixCAM2 tracks the ball, and two nested loops control the angle of the PPR rail.',
  overviewBullets: [
    'The lower controller uses a six-channel infrared array, weighted line-position error, discrete PD correction, segmented speed control, lost-line recovery, and task timing.',
    'The upper controller combines MaixCAM2 circle detection with an MSPM0G3507 controller, D36A stepper driver, MS42C stepper motor, and a linkage-driven rail.',
    'A two-wire pulse-level interface synchronizes task selection, execution, query, and running-state feedback between the two controllers.',
    'The vehicle is designed within the 35 cm × 25 cm size constraint and supports six physical task procedures.',
  ],
  architectureIntro:
    'The car and the rail need corrections at different rates. We let the controllers run independently and exchange short pulses to start a task or report its state.',
  architectureCards: [
    {
      title: 'Lower Layer / Chassis',
      items: [
        'Six-channel infrared line sensor and LP-MSPM0G3507 controller.',
        'Two TB6612 dual H-bridge drivers and four MG513 geared motors.',
        'Weighted line error, discrete PD differential drive, speed scheduling, and A-point recognition.',
      ],
    },
    {
      title: 'Upper Layer / Ball Control',
      items: [
        'MaixCAM2 ROI circle detection and UART2 ball-position frames.',
        'Ball-position outer loop with QEI position inner loop.',
        'D36A / MS42C stepper actuation for the longitudinal PPR rail.',
      ],
    },
    {
      title: 'Task Synchronization',
      items: [
        'Pulse-width commands encode task selection, execution, and query operations.',
        'The lower layer reports task state and keeps the OLED timing display updated.',
        'Tasks 1–6 combine chassis motion, ball control, timing, and stopping conditions.',
      ],
    },
  ],
  resultsIntro:
    'The car passed all six physical tests. In the timed lap it crossed the course in 16.8 seconds and stopped less than 1 cm from the target.',
  metrics: [
    { label: 'Physical tasks accepted', value: '6 / 6', note: 'H-R1 through H-R6 passed' },
    { label: 'Task 2 lap time', value: '16.8 s', note: '3.2 s below the 20 s limit' },
    { label: 'Task 2 stopping deviation', value: '< 1 cm', note: 'official criterion: ≤ 2 cm' },
    { label: 'Vehicle envelope', value: '35 × 25 cm', note: 'competition size constraint' },
  ],
  resultHighlights: [
    'H-R1 external display and complete recording: passed.',
    'H-R2 one-lap line following and stop: 16.8 s, stopping deviation below 1 cm.',
    'H-R3 fixed-point ball motion, H-R4 A-to-B traversal, H-R5 fixed-point lap, and H-R6 selected-position lap: passed.',
  ],
  awardIntro:
    'Our team received Third Prize for Problem H. The final award list was published on 22 August 2026.',
  awardSummary: [
    'Problem: H — Car-Borne Balancing Ball Motion Control System.',
    'School: ShanghaiTech University.',
    'Team members: Song Zidong, Ning Zidong, and Shao Zhengran.',
  ],
  sourcesIntro:
    'Our entry appears on page 6 of the final results.',
  note:
    'The design report is anonymous. The results above describe the work of the whole team.',
} as const;

const zhSource = {
  metaTitle: '2026 TI 杯 H 题：车载平衡滚球运动控制系统 — 宋梓冬',
  metaDescription:
    '宋梓冬参与的 2026 年 TI 杯上海赛区 H 题项目：结合循迹、机器视觉与滚球摆杆运动控制的双层车载系统。',
  hero: {
    eyebrow: '竞赛项目 / 嵌入式系统',
    title: '2026 TI 杯 H 题：车载平衡滚球运动控制系统',
    subtitle: '一个结合循迹、机器视觉与闭环滚球控制的双层机电平台。',
    affiliation: '2026 年 TI 杯上海市大学生电子设计竞赛 · H 题 · 上海科技大学',
  },
  metadata: [
    '2026 TI 杯',
    'H 题',
    '嵌入式系统',
    '机器视觉',
    '运动控制',
    '上海市三等奖',
  ],
  labels: {
    system: '系统摘要',
    architecture: '系统架构',
    metrics: '验收指标',
    acceptance: '实物验收',
    team: '官方队伍记录',
    scope: '来源说明',
    report: '打开技术报告',
    award: '正式获奖名单',
  },
  sections: {
    overview: '循迹和滚球',
    architecture: '上下两层如何配合',
    results: '测试与结果',
    award: '获奖记录',
    note: '团队与资料来源',
  },
  overview:
    '小车沿地上的线转弯时，车顶摆杆上的钢球也在滚动。我们把这两件事分给上下两层控制器。下层读取红外信号，用四轮差速调整方向，同时计时、识别 A 点。上层用 MaixCAM2 跟踪钢球，通过球位外环和 QEI 位置内环调整纵向 PPR 摆杆。',
  overviewBullets: [
    '下层控制器使用六路红外阵列、加权线位误差、离散 PD 差速校正、分段调速、丢线恢复与任务计时。',
    '上层控制器结合 MaixCAM2 圆检测、MSPM0G3507 主控、D36A 步进驱动、MS42C 步进电机和连杆摆杆。',
    '两块主控通过双线脉宽接口同步任务选择、执行、查询与运行状态回复。',
    '整车在 35 cm × 25 cm 尺寸约束内完成六项实物任务。',
  ],
  architectureIntro:
    '车轮和摆杆需要调整的频率不同。两个控制器各自运行，通过短脉冲约定何时启动、执行哪项任务、怎样回报状态。',
  architectureCards: [
    {
      title: '下层 / 底盘循迹',
      items: [
        '六路红外巡线传感器与 LP-MSPM0G3507 主控。',
        '两块 TB6612 双路驱动和四台 MG513 减速电机。',
        '加权线位误差、离散 PD 四轮差速、分段调速与 A 点识别。',
      ],
    },
    {
      title: '上层 / 滚球控制',
      items: [
        'MaixCAM2 ROI 圆检测与 UART2 球位文本帧。',
        '球位外环与 QEI 位置内环串级控制。',
        'D36A / MS42C 步进执行机构驱动纵向 PPR 摆杆。',
      ],
    },
    {
      title: '任务同步',
      items: [
        '使用脉宽编码任务选择、执行与查询命令。',
        '下层回复任务状态并维护 OLED 计时显示。',
        '任务 1–6 组合底盘运动、滚球控制、计时和停车判据。',
      ],
    },
  ],
  resultsIntro:
    '六项实物测试全部通过。第二项要求小车在 20 秒内跑完一圈并停在指定位置。我们用了 16.8 秒，停车偏差小于 1 厘米。',
  metrics: [
    { label: '实物任务验收', value: '6 / 6', note: 'H-R1 至 H-R6 全部通过' },
    { label: '任务 2 一圈用时', value: '16.8 s', note: '低于 20 s 判据 3.2 s' },
    { label: '任务 2 停车偏差', value: '< 1 cm', note: '官方判据为 ≤ 2 cm' },
    { label: '整车尺寸约束', value: '35 × 25 cm', note: '竞赛题目要求' },
  ],
  resultHighlights: [
    'H-R1 外部显示与完整录像：通过。',
    'H-R2 一圈循迹与停车：16.8 秒，停车偏差小于 1 厘米。',
    'H-R3 定点滚球、H-R4 A 到 B、H-R5 定点一圈与 H-R6 指定球位一圈：通过。',
  ],
  awardIntro:
    '我们凭 H 题获得上海市三等奖，正式名单于 2026 年 8 月 22 日公布。',
  awardSummary: [
    '题号：H — 车载平衡滚球运动控制系统。',
    '参赛学校：上海科技大学。',
    '队员：宋梓冬、宁梓栋、邵钲然。',
  ],
  sourcesIntro: '队伍信息见正式获奖名单第 6 页。',
  note: '设计报告采用匿名评审，上述成果由团队共同完成。',
} as const;

export default defineProjectContent({
  id: 'ti-cup-2026',
  heroCaption: 'heroCaption',
  heroActions: [
    { type: 'project-link', link: 'report', label: 'report' },
    { type: 'project-link', link: 'award', label: 'award' },
  ],
  documents: {
    en: {
      ...enSource,
      heroCaption: 'Dual-layer control, actuation, and power architecture for the H-problem vehicle.',
      details: [
        { label: 'Competition', value: '2026 TI Cup Shanghai Collegiate Electronic Design Competition' },
        { label: 'Problem', value: 'H — Car-Borne Balancing Ball Motion Control System' },
        { label: 'Award', value: 'Third Prize, Shanghai' },
        { label: 'Team', value: 'Song Zidong · Ning Zidong · Shao Zhengran' },
      ],
    },
    zh: {
      ...zhSource,
      heroCaption: 'H 题车载系统的双层控制、执行与供电关系图。',
      details: [
        { label: '竞赛', value: '2026 年 TI 杯上海市大学生电子设计竞赛' },
        { label: '题目', value: 'H — 车载平衡滚球运动控制系统' },
        { label: '奖项', value: '上海市三等奖' },
        { label: '队伍', value: '宋梓冬 · 宁梓栋 · 邵钲然' },
      ],
    },
  },
  sections: [
    {
      id: 'overview',
      eyebrow: 'H / 2026',
      title: 'sections.overview',
      intro: 'overview',
      blocks: [
        {
          type: 'group',
          className: 'detail-two-column',
          blocks: [
            { type: 'bullet-panel', items: 'overviewBullets' },
            {
              type: 'figure',
              src: '/projects/ti-cup-2026/system-architecture.png',
              alt: 'heroCaption',
              caption: 'heroCaption',
              className: 'compact-figure',
            },
          ],
        },
      ],
    },
    {
      id: 'architecture',
      title: 'sections.architecture',
      intro: 'architectureIntro',
      blocks: [{ type: 'card-grid', items: 'architectureCards', className: 'method-detail-grid', cardClassName: 'panel method-technical-panel' }],
    },
    {
      id: 'results',
      title: 'sections.results',
      intro: 'resultsIntro',
      blocks: [
        { type: 'metric-cards', items: 'metrics', ariaLabel: 'labels.metrics' },
        { type: 'highlight', items: 'resultHighlights', label: 'labels.acceptance' },
      ],
    },
    {
      id: 'award',
      title: 'sections.award',
      intro: 'awardIntro',
      blocks: [
        { type: 'highlight', items: 'awardSummary', label: 'labels.team' },
        { type: 'links', text: 'sourcesIntro', links: ['report', 'award', 'preliminary'] },
      ],
    },
    {
      id: 'source-note',
      title: 'sections.note',
      blocks: [{ type: 'narrative', text: 'note', label: 'labels.scope' }],
    },
  ],
});
