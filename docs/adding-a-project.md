# Add a project and a report

A project has a fact file, a document file and public assets. Astro discovers both TypeScript files automatically. The course archive is a filtered view of the same collection.

## 1. Set the project identity

Choose a permanent lowercase slug, such as `example-project`. Create `src/data/projects/facts/example-project.ts`. The following example assumes you have supplied a real cover image and report in `public/projects/example-project/`.

```ts
import { defineProject } from '../projectSchema';

export default defineProject({
  id: 'example-project',
  slug: 'example-project',
  number: '09',
  sortOrder: 90,
  featured: false,
  isPublic: true,
  title: { en: 'Project title', zh: '项目标题' },
  course: { en: 'Course name', zh: '课程名称' },
  type: { en: 'Course project', zh: '课程项目' },
  year: '2026',
  description: { en: 'Context and method.', zh: '背景和方法。' },
  summary: { en: 'The question and a finding.', zh: '问题和发现。' },
  categories: ['3d-vision', 'coursework'],
  displayTags: [{ en: '3D vision', zh: '三维视觉' }],
  tags: ['3D vision'],
  allTags: ['3D vision'],
  image: '/projects/example-project/cover.png',
  cover: {
    src: '/projects/example-project/cover.png',
    alt: { en: 'What the figure shows', zh: '图中展示的内容' },
  },
  spatialAccent: '#287375',
  links: {
    details: { en: '/projects/example-project/', zh: '/zh/projects/example-project/' },
    report: '/projects/example-project/report.pdf',
  },
});
```

Keep `number` unique and `id` identical to `slug`. Use categories declared in [projectSchema.ts](../src/data/projects/projectSchema.ts). Include `coursework` only when the work belongs to a course. Omit unavailable resource links. Keep private material outside `public/`, even with `isPublic` set to false. That flag controls page generation and listing.

The title and summary set both the visible page opening and its search metadata. Use [selection.ts](../src/data/selection.ts) for shorter cover titles and custom artwork. Its `selected` list sets the home selection and the first entries on the projects page. The old `featured` and `spatialAccent` fields are retained in the schema for compatibility.

## 2. Write the two versions together

Create `src/data/projects/content/example-project.ts`. Section headings, captions and text paths are relative to the selected document. Keep section IDs stable for bookmarks.

```ts
import { defineProjectContent } from '../contentSchema';
import project from '../facts/example-project';

function document(lang: 'en' | 'zh') {
  const zh = lang === 'zh';
  return {
    metaTitle: project.title[lang],
    metaDescription: project.summary[lang],
    hero: {
      eyebrow: project.type[lang],
      title: project.title[lang],
      subtitle: project.summary[lang],
    },
    metadata: [project.course[lang], project.year],
    details: [
      { label: zh ? '课程' : 'Course', value: project.course[lang] },
      { label: zh ? '年份' : 'Year', value: project.year },
    ],
    sections: { results: zh ? '实验结果' : 'Results' },
    finding: zh ? '结果和局限。' : 'Results and limitations.',
    result: {
      src: '/projects/example-project/result.png',
      alt: zh ? '图中可见的差别' : 'The visible difference',
      caption: zh ? '图注。' : 'Figure caption.',
    },
  };
}

export default defineProjectContent({
  id: project.id,
  heroActions: [{ type: 'project-link', link: 'report', label: 'report' }],
  documents: { en: document('en'), zh: document('zh') },
  sections: [{
    id: 'results',
    title: 'sections.results',
    intro: 'finding',
    blocks: [{ type: 'figure', item: 'result' }],
  }],
});
```

Add the result image to the project folder. Other available blocks are listed in [contentSchema.ts](../src/data/projects/contentSchema.ts). Use the existing gallery, table, text and math components for ordinary sections. A bespoke study can have its own component in `src/components/projects/`. Every static figure should still have a coherent caption and original link.

## 3. List the report if appropriate

Add an entry to `technicalReports` in [publications.ts](../src/data/publications.ts). Use the PDF title and author order from the source. Leave out an uncredited byline. `projectId` resolves the report, course, project link and optional code and slides. A competition report can specify its own `venue`. Keep `peerReviewed` for work that has actually undergone peer review.

For page previews, set `pages` to the PDF page count and `excerpts` to two one-based page numbers with bilingual captions. Pick pages that describe methods and results without exposing personal identifiers. Run `node --experimental-strip-types scripts/art/reports.mjs` with Poppler installed. The script expects one filename ending in `report.pdf` per participating project. A report without excerpts works with the PDF link alone.

## 4. Verify

Run `npm test`, check both languages, and follow the project and PDF links from the archive. Confirm mobile wrapping, cover descriptions, captions, actual file sizes and anchor navigation. Commit the source assets and any new `public/reports/` files. The generated `public/previews/` directory stays local.
