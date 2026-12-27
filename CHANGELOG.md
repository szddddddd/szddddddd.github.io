# Changelog

## Unreleased

### Island rendering · 2026-12-27

- Honour taps while the island is still starting up. Keep the draggable print available during initialization and ignore a late chart load after dismissal.
- Share more draw calls across the pier, fire and crystal effects. Compute flat terrain normals as the faces are built and reuse the scene transforms.
- Start linking offshore materials during the first opening on capable devices. Prepare the vault in idle periods between camera moves.
- Add cold-visit timings and browser checks for early entry, cancellation and reopening.

### Lantern Isles · 2026-12-27

- Grew the original harbour into a navigable archipelago with a coral cove, a fortified island, a cutaway dungeon, a snowy observatory and an offshore migration.
- Added six villagers, ten bilingual conversations, three guardian encounters, a returning starwhale, a logbook and optional synthesized sounds.
- Reduced work on the homepage by building exposed terrain faces, batching animated parts, moving glints to the GPU and deferring offshore art until the chart opens. Refreshed the illustrated fallback views.
- Added route, rendering, persistence and interaction checks for the new islands.

### Academic homepage and portfolio · 2026-12-27

- Rebuilt the portfolio as bilingual static pages, with direct contact links, two single-page CVs and an illustrated homepage. Retained the original English root, Chinese root, coursework views and note URLs.
- Kept the original Three.js village, residents, fishery, dragon, harbor and life tree. Added a lighthouse, seabirds, a day and night print, an expanded sea view, touch and keyboard navigation and a draggable fallback for slow or unavailable WebGL.
- Reworked eight projects. The new studies include a Gaussian point cloud, two MRI comparisons, mask overlays, a red envelope simulation and three original Blender animations. All eleven shader works retain their original links and locally hosted stills.
- Added the TI Cup technical report to the five course reports. Each entry has two selected pages from its original PDF. Course reports and research plans remain distinct from peer-reviewed work.
- Converted four essays into reading editions with linked endnotes. The underlying PDFs remain available.
- Migrated sixteen editions of nine notes to the common page layout. Equations, code and diagrams render locally. Kept the original source records and the WorldMesh redirect.
- Added static redirects and anchor checks, bilingual links, a sitemap, a 404 page and browser tests for mobile, keyboard, light and dark themes, motion preferences, graphics and text-only reading.

#### Editorial corrections

- Replaced the unavailable CPU competition link with the [school announcement](https://sist.shanghaitech.edu.cn/2026/1010/c2858a1127936/page.htm). The TI Cup entry now cites the [final announcement](https://nuedc-sh.sjtu.edu.cn/post_detail.php?id=61) and [official list, page 6](https://nuedc-sh.sjtu.edu.cn/storage/seiee/project/nuedc/article/2026/08/ce2354245d98aeee08168ecff672fba0.pdf#page=6). The preliminary document remains available in the project.
- Aligned the BME1312 project year with its course metadata. Preserved both different KS values printed on page 9 of the SI140A report, explaining which one appears in the table.
- An existing truncation marker in the long WorldMesh note replaced part of the loss discussion. The edited version labels a short reconstruction based on the other edition and [Equation 1 of the paper](https://arxiv.org/html/2603.22972v3). The missing text could not be recovered verbatim.

## Earlier versions

### Manifest-driven project content

- Split project facts and bilingual long-form content into one auto-discovered module per project.
- Added build-time validation for duplicate project IDs/numbers, bilingual content metadata, and local project figure paths.
- Replaced seven bespoke detail components and fourteen locale wrappers with one data-driven renderer and two dynamic locale routes.
- Reduced the shared i18n modules to interface copy and removed project-specific metadata/page exceptions.
- Removed legacy RSUI style remnants and consolidated architecture and project-authoring documentation.

### Repository cleanup

- Moved non-public editable sources and raw paper workspaces into the ignored local `.local-archive/` directory without deleting local data.
- Kept only build sources, maintenance documentation, and browser-facing `public/` assets in version control.

### Spatial Research Atlas visual upgrade

- Fixed the Spatial Ribbon's fixed positioning, added a global reading-progress line, compact progress, desktop 64px-to-52px compression, anchor clearance, and mobile safe-area handling.
- Exposed the existing single spatial field behind subpages and added route-specific identity, scan/media, archive, and knowledge-network motifs without runtime shader recompilation.
- Rebuilt Home as four distinct semantic research-entry links with shared-transition names and spatial hover/focus/click previews.
- Reworked Projects into a 4/12 sticky Research Index Rail plus 8/12 alternating media index; factual category counts, live status, category descriptions, cover previews, short filter motion, and spatial category previews now update together.
- Reframed About as a coordinate/relationship atlas, Publications as a gold archive that preserves the real peer-reviewed `00` state, and Notes as a rose knowledge network that preserves its real `0 entries` state.
- Added mobile field-density/glow scaling, manual Motion Off transition reduction, light-theme accent contrast, and mobile horizontal-overflow protection.

### Spatial Research Atlas refactor

- Replaced the old pill navigation and custom router with the responsive Spatial Ribbon, native index dialog, Mobile Dock, and Astro `ClientRouter`.
- Added one persisted `SpatialEngine` under `src/spatial/` with one renderer, canvas, RAF loop, typed events, route-state presets, tween.js route transitions, resource ownership, adaptive DPR, motion-off rendering, and CSS/WebGL context-loss fallback.
- Consolidated route metadata in `src/config/routes.ts`; project details and legacy Coursework routes now resolve to Projects without duplicating content.
- Rebuilt Home, About, Projects, Publications, and Notes as shared bilingual page components.
- Converted Projects to indexed alternating rows with filters, meaningful cover alt text, and preserved public report/code/slides/Shadertoy links.
- Added factual Technical Reports while keeping peer-reviewed publications empty and Research Notebook entries at zero.
- Removed obsolete RSUI, custom history/router, old renderer/shader trees, unused visual components, old Navbar, unused project card, and empty scaffold directories.
- Updated architecture, maintenance, audit, build, and deployment documentation.
