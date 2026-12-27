# 宋梓冬 · Song Zidong

My personal site at [szddddddd.github.io](https://szddddddd.github.io/). I study 3D vision at ShanghaiTech University and keep my projects, technical reports, reading notes and essays here.

英文版在 `/`，中文版在 `/zh/`。首页的小岛可以拖动旋转，点「探索群岛」能到海上转一转。项目、报告、笔记、人文随笔和个人介绍都是独立的静态页面，可以直接分享。

## 灯塔群岛

从风车港出发，可点海图上的岛，也可翻开航海志去找十位居民。铃珊湾的浮铃、赤炉堡地下的三道炉锁、弦月峰的星盘各有回应。留意海面上多出来的那座小岛。

拖动旋转，滚轮或双指缩放，按住 Shift 拖动平移。方向键也能调整视角。点罗盘或按 Home 回到全景。声音默认关闭，点扬声器开启。航海进度保存在当前浏览器，中英文共用。

## 本地运行

使用 Node.js 22.12 以上的 22.x 或 Node.js 24 和 npm。在仓库根目录运行

```sh
npm ci
npm run dev
```

通常可访问 [中文首页](http://localhost:4321/zh/) 和 [English home](http://localhost:4321/)。本地开发和部署都使用随仓库提供的字体、插画、影片与图片。构建无需 Python、Blender、FFmpeg、浏览器或外部 API 密钥。

## 内容维护

| 改动 | 文件与说明 |
| --- | --- |
| 姓名、邮箱、实验室、奖项 | [profile.ts](src/data/profile.ts) 和 [site.ts](src/config/site.ts) |
| 中英自述与研究方向 | [HomePage.astro](src/components/pages/HomePage.astro) 和 [AboutPage.astro](src/components/pages/AboutPage.astro) |
| 海岛、航海志和中英文对白 | [群岛场景](src/components/home/isles/)、[对白](src/components/home/isles/legends.ts) 和 [插画维护说明](docs/art.md) |
| 首页三项精选及项目封面 | [selection.ts](src/data/selection.ts) 的 `selected` 与 `covers` |
| 项目、课程作品、附件 | [项目维护说明](docs/adding-a-project.md) |
| 技术报告、作者顺序、预览选页 | [publications.ts](src/data/publications.ts) |
| 论文笔记与研究设想 | [笔记维护说明](docs/adding-a-note.md) |
| 随笔和原版 PDF | [humanities.ts](src/data/humanities.ts)、[reading.ts](src/data/reading.ts)、[essays](src/data/essays/) 和 [public/humanities](public/humanities/) |
| 着色器作品 | [shadertoy.ts](src/data/shadertoy.ts) |
| 导航、界面文案 | [routes.ts](src/config/routes.ts)、[中文](src/i18n/zh.ts)、[English](src/i18n/en.ts) |
| 简历、分享图、插画和字体 | [素材制作说明](docs/art.md) |

更新个人经历后，单独检查 `scripts/art/profile.mjs` 里的双语简历文案并重新生成 PDF。报告列表区分课程与竞赛背景。正式发表的论文有独立的数据入口。笔记索引提供双语标题与摘要，正文保留原作语言。

## 验证

```sh
npm test
npm run preview
```

`npm test` 依次运行类型检查、静态构建、站内链接检查和场景测试。`dist/` 是可以挂在站点根路径的静态目录。请用 HTTP 预览，直接双击 HTML 无法解析根路径资源。

装有 Chrome 时，还可以在构建后执行

```sh
npm run test:browser
npm run test:layout
```

浏览器测试会在回环地址临时启动服务。前者测试交互和图形渲染，后者检查不同屏宽的排版与可访问性。详见 [架构与测试](ARCHITECTURE.md)。

## 发布与资料边界

[GitHub Actions](.github/workflows/deploy.yml) 在推送到 `main` 或手动触发时构建、检查并将 `dist/` 部署到 GitHub Pages。`public/` 的每个文件都可能被直接下载。草稿、未公开报告、可编辑源稿和本机备份请放在忽略的 `.local-archive/` 或 `.workshop/` 下，避免混入发布内容。

页面不需要登录。仅在访客选择运行外部 Shadertoy 作品时才加载嵌入播放器。第三方站点不可用时，作品的本地静帧和说明仍可访问。

版本变动记在 [CHANGELOG.md](CHANGELOG.md)。旧版空间界面的历史记录保留在 [refactor-audit.md](docs/refactor-audit.md)。
