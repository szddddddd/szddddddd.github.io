# Site architecture

The website is a static Astro application served from the root of `szddddddd.github.io`. A URL resolves to a complete document. Navigation, reading, linked PDFs and the first frame of each illustration work without JavaScript. Navigation uses ordinary anchors and optional cross-document View Transitions.

## Request and build paths

| Responsibility | Implementation |
| --- | --- |
| Locales, navigation, legacy coursework URL | `src/config/routes.ts` |
| Page metadata, initial preferences, fonts, skip link | `src/layouts/BaseLayout.astro` |
| Main landmarks, masthead, footer | `src/components/layout/AppShell.astro` and `src/components/navigation/Header.astro` |
| Page templates and domain components | `src/components/pages/`, `home/`, `projects/`, `publications/` and `ui/` |
| Route adapters | `src/pages/` and `src/pages/zh/` |
| Static files and source downloads | `public/` |
| Canonical sitemap, robots and generated image previews | `astro.config.mjs` and `scripts/prepare-previews.mjs` |

The masthead links to Home, Projects, Reports, Notes, Essays and About. Both `/coursework/` paths show the course project subset. Language changes preserve the current project or essay and, where relevant, the current search. Research notes have bilingual index entries and a single Chinese article URL per edition. A small redirect under `public/paper-analysis/worldmesh/` keeps older links working.

A pre-paint script reads the theme, motion preference and system reduced-motion setting. The page remains usable with storage blocked. The site shares an editorial palette, font families and spacing through `src/styles/global.css`. `navigation.css` and `motion.css` control the header and shared transitions. Page-specific rules live alongside their components or in `src/styles/pages/`.

## Editorial sources

**Projects** load through `src/data/projects.ts` and `src/data/projects/contentRegistry.ts`. Each fact file provides the slug, order, public status, categories, source links, cover and short summary. The second file supplies parallel documents in English and Chinese. A shared section list refers to fields in the chosen document. The build checks duplicate keys, missing documents and local figures. [Project workflow](docs/adding-a-project.md)

**Reports** refer to the project slug for the PDF and project URL. The report title, author order, venue and optional excerpts live in `src/data/publications.ts`. Actual PDFs remain directly accessible. The viewer groups selected pages by report and links back to the corresponding numbered PDF page.

**Research notes** are compiled from local HTML fragments. Cheerio extracts headings, preserves source details, resolves local assets and builds the table of contents. KaTeX produces math markup at build time. Highlight.js formats code. Mermaid source accompanies pre-rendered SVG diagrams. Neither the diagram editor nor a client-side math renderer ships to readers. [Note workflow](docs/adding-a-note.md)

**Essays** use `src/data/humanities.ts` for the index and `src/data/essays/` for Chinese text, sections and endnotes extracted from the original PDFs. Each reader page includes the original document link. The book covers are illustrations, with the title set in real text.

## Rendering and interaction

- `PixelTreehouse.astro` serves the original island as a transparent print. The initial miniature can rotate using 72 camera views per lighting condition. Six consecutive frames share a single sheet. This code also handles WebGL failure and context loss.
- An intersection observer defers the WebGL check until the illustration is nearby. The renderer starts after the first paint. Three.js and the scene arrive via a dynamic import. Camera orientation and keyboard focus transfer after any active drag finishes.
- `voxelHabitat.ts` owns the renderer, camera, gestures, visibility and scene clock. `coastalScene.ts` builds the village and coast. The fishery, harbor, tree, birds and lighthouse have separate modules. The expanded scene reuses the same canvas and renderer. Idle drawing stops outside the viewport or on a hidden tab.
- Wheel and two-finger zoom preserve the world point under the pointer or touch midpoint within the pan limits. The compass follows the shorter arc home. A drag can interrupt the motion at any time. Reduced motion makes these changes immediate. The browser tests verify the position of a projected landmark after each gesture.
- Cover animations are local. They use limited-duration hover, focus or touch previews. The point-cloud bear has a worker for ordering splats. MRI comparisons and mask overlays use the original report figures. The red envelope plot generates simulated amounts in whole fen. The site labels illustrative studies separately from measured results.
- `FigureViewer.astro` enhances source links with a native dialog, keyboard navigation, zoom and panning. `src/lib/gestures.ts` only intercepts predominantly horizontal gestures on participating surfaces. Vertical scroll and pinch remain available in the article.
- `scripts/prepare-previews.mjs` writes disposable, content-addressed WebPs to `public/previews/` and dimensions to `.astro/previews.json`. Original figures remain intact. [Artwork workflow](docs/art.md)

## The Lantern Isles

The home renderer adds the mill, grove, lanterns and two new villagers from `isles/port.ts`. The bounds of the original terrain, including the passage through the cliff, are unchanged. `strata.ts` builds exposed faces around the individual solid intervals of each voxel column. `troupe.ts` batches ordinary box parts of the original rigs and keeps the pivots for picking and animation.

Opening the chart loads `isles/voyage.ts`, including its control styles, bilingual dialogue and offshore models. `world.ts` schedules the separate islands and culls them against the orthographic frustum. The vault has its own scene and light rig. Only one scene renders per frame. The same clock drives the sea, lamps, flight paths and gesture transitions. The poster remains interactive on machines using software WebGL until a visitor requests the 3D view. Without WebGL the turntable stays available.

A small local integer under `lantern-isles.v1` stores three groups of three signals and one discovery bit. Completing the chart unlocks the whale for future visits, even when replaying an encounter. The world works in memory when storage is unavailable. Web Audio starts only on an explicit tap of the sound switch and closes on exit.

`scripts/verify-voyage.mjs` checks route clearance, mesh counts, rig transforms, storage and disposal. `scripts/qa/voyage.mjs` uses the actual projected world positions in the browser to test desktop and touch input at three resolutions. Both run within the regular site commands.

## Checks

From the repository root, run `npm test`. The static verifier checks case-sensitive targets, fragments, duplicate IDs, accessible ID references, source files, equations, alternates, sitemap entries and old report links. If `.workshop/original/pages.json` and `manifest.json` are present it additionally compares the baseline route and asset inventory. CI has no dependency on these private files.

The optional browser suites run against `dist/` on a temporary loopback port. Set `TEST_SITE` to test an already running copy. `npm run test:browser` uses installed Chrome by default. It checks both the rendered and fallback scenes, touch and keyboard controls, PDF excerpts, filters, figures, diagrams, simulations, article navigation and off-screen suspension. The external shader iframe has a deterministic local response in this suite.

`npm run test:layout` checks twelve widths from 320 to 1920 CSS pixels. `AXE=both` adds axe checks in light desktop and dark mobile layouts. `AXE=off` skips those scans. `WIDTHS` accepts a comma-separated list and `BROWSER_CHANNEL` selects a browser. To run the layout checks in another engine, install the matching browser for the locked Playwright version. A PowerShell example follows.

```powershell
$env:AXE = 'both'
npm run test:layout
npx playwright-core install firefox webkit
$env:AXE = 'off'
$env:BROWSER_CHANNEL = 'firefox'
npm run test:layout
$env:BROWSER_CHANNEL = 'webkit'
npm run test:layout
Remove-Item Env:BROWSER_CHANNEL, Env:AXE
```

Run the GPU and touch simulation suite in Chrome. Inspect major pages visually as well. Automated style checks cannot tell whether a line break or an illustration is pleasing.
