# Add a reading note

The bilingual index and the Chinese reading edition are separate. A manifest drives routing, search, the home selection, page titles, the introduction and optional version switching. The article fragment contains the body and the original source record.

## 1. Add the index entry

Create `src/data/notes/example.ts` using [noteSchema.ts](../src/data/noteSchema.ts).

```ts
import { defineNote } from '../noteSchema';

export default defineNote({
  id: 'example',
  publishedAt: '2026-10-01',
  format: { en: 'Reading note', zh: '论文笔记' },
  title: { en: 'A question about depth', zh: '一个关于深度的问题' },
  summary: {
    en: 'What changes when the viewpoint moves?',
    zh: '移动相机后，画面里的深度关系如何变化？',
  },
  topics: { en: ['3D vision'], zh: ['三维视觉'] },
  href: '/paper-analysis/example/',
});
```

For reading notes use the paper date. For the existing research plans the date belongs to the plan. The index orders by date and uses optional numeric `order` to break ties. The four newest entries appear on the homepage.

For several editions, replace `href` with `versions`, an array of at least two distinct `{ label: { en, zh }, href }` records. The first version opens from the homepage. Preserve URLs previously shared with readers.

## 2. Add the article

| URL | Fragment under `src/data/note-pages/` |
| --- | --- |
| `/paper-analysis/example/` | `example.html` |
| `/paper-analysis/example/notes/` | `example--notes.html` |

Use a trusted HTML fragment. Keep interface scripts, inline event handlers, styles, embedded players and document wrappers out of it.

```html
<header>
  <h1>原文标题</h1>
  <p class="subtitle">原稿的副标题</p>
  <div class="meta"><span>作者与发表信息</span></div>
  <div class="source-links"><a href="https://example.org/">论文</a></div>
</header>
<h2 id="camera">相机与深度</h2>
<p>固定焦距，比较两个视角下同一点的投影。</p>
```

`src/lib/compilePaper.ts` uses the manifest title and summary for the visible opening. The original heading, subtitle and metadata remain available in a disclosure. Use meaningful, unique IDs on section headings. Images belong in `public/paper-analysis/<slug>/assets/`. Supply a local path, descriptive `alt` text and a figure caption. Relative URLs resolve against the edition URL, so nested editions can use `../assets/` or an absolute site path.

Inline and block mathematics use KaTeX. Keep each expression in a single text node. Use `\(…\)` or `$…$` inline and `\[…\]` or `$$…$$` for display. Encode literal angle brackets where necessary. Code inside `pre` or `code` is left out of equation parsing.

For Mermaid diagrams keep the source in `<pre class="mermaid">`. Regenerate the local SVGs with the command in [art.md](art.md) after changing that source. The build checks for matching SVG output.

Research plans use `format.en = 'Research roadmap'` in the index. For each plan edition, add its Chinese title and lead to `roadmaps` in [compilePaper.ts](../src/lib/compilePaper.ts). This gives the plan a visible research-status line. Update the status when experiments have actually been run.

## 3. Verify

Run `npm test`. Open both notes indexes, switch editions, follow the table of contents and try a long equation on a narrow display. Confirm links to the original authors' paper, code and data. Keep local copies of public figures in the repository with their attribution.
