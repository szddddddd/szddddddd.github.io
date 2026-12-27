# Producing the artwork

The ordinary build uses the finished images, clips, diagrams, PDFs and font files in `public/`. Run these tools at the repository root only when revising the corresponding material. Review the generated changes in Git before publishing. Some generators replace existing files.

## Island and typography

For an updated island, open the dev server with `npm run dev`. Use Chrome with hardware-accelerated WebGL 2 in a second terminal.

```sh
node scripts/art/island.mjs
node scripts/art/turntable.mjs
node --experimental-strip-types scripts/art/profile.mjs --card-only
```

Set `TEST_SITE` to a running home URL if the server is on another port. The two transparent prints and the alternate views use the scene's own camera. The 24 sheets cover 72 orientations for each of two lighting conditions. Regenerate both sets after changing the island's camera or composition.

The last command refreshes the social preview independently of the two CVs. Changes limited to the expanded sea can be tested without regenerating the home prints.

### Editing the islands

The drawings are TypeScript in `src/components/home/isles/`. `Studio` collects voxel marks under small joints. Create any pivots, attach animation callbacks, then call `finish()` once. Static matrices stay at the start of each instance buffer. Only the moving range gets uploaded again. The same joint matrices provide the input targets. Place landmarks in `chart.ts` so the camera and the painted shoals agree.

The island modules are `port.ts`, `reef.ts`, `keep.ts`, `vault.ts` and `moon.ts`. The moth, rays and whale have their own rigs. Tiny navigation stamps and portraits come from `glyphs.ts`. Text in `legends.ts` pairs Chinese with English. When moving a resident, check both the wide view and the portrait camera at the smallest phone width.

### Measuring a first visit

After `npm run build`, run `npm run test:perf` with hardware WebGL 2 available in Chrome. Use `TEST_SITE` to check a deployed site. The test opens a fresh browser for every sample. It prints the median of three runs per profile by default. Set `PERF_RUNS` to change the count.

The desktop profile uses a 1366 × 840 viewport. The touch profile uses 390 × 844 at 3× pixel density and fourfold CPU throttling. It still uses the computer's GPU. Compare revisions on the same machine and under similar load.

| Metric | Measurement |
| --- | --- |
| `chartMs` | From the Explore click to the first animation callback after drawing the whole chart. The homepage renderer is already ready when the test clicks. |
| `openingGapMs` | Longest interval between starts of scene draws during opening and the next two seconds, including the wait for the first draw. |
| `crossingGapMs` | Largest such gap while visiting the cay, peak, keep and vault in order. |
| `vaultMs` | From clicking Enter vault to the first animation callback after its first draw. |
| `crossingDrawMs` | Median CPU time spent submitting a draw over the three above-water visits. |

The animation callback is an estimate of when a frame can be displayed. The GPU can still have work queued. The test also checks that an ordinary visit to the homepage leaves the chart module unloaded. Timing instrumentation lives in the test browser only.

### Typeface subsets

DM Sans, Newsreader and Noto Serif SC are hosted locally. Their SIL Open Font Licenses accompany the files. The original Linux Biolinum resources remain available for compatibility. The optional Chinese subsetting tool uses Python, `fonttools[woff]` and a local copy of the [Noto Serif SC variable font](https://github.com/google/fonts/tree/main/ofl/notoserifsc). It reads heading text from a completed build and essay text from the repository. Supply the path to the variable TTF.

```sh
npm run build
python scripts/fonts.py "NotoSerifSC[wght].ttf"
npm run build
```

For changes that affect only headings, use `--only headings` followed by `--only technical`. The latter excludes characters covered by the former. Check that the generator reports no missing characters. System fonts provide the rest of the interface text.

## Project illustrations

Install the development dependencies and use Chrome. The bear and exploded MRI view share drawing code between the stills and the short hover studies. The image comparison tool also emits the lossless T2 pair checked in `scripts/qa/studies.mjs`.

```sh
node scripts/art/render.mjs
node scripts/art/interactions.mjs
node scripts/art/reconstruction.mjs
node scripts/art/essays.mjs
```

The MRI artwork is based on specific panels of the original projects. When replacing a source, review the panel coordinates used by the scripts and `MaskStudy.astro` against the new image. Keep the original figures with their captions. The bear is an illustrative point cloud, and the envelopes are a simulation.

## Blender and film

`scripts/art/instruments.py` builds the arm, the moving ball-balancing car and the red envelopes from geometry and materials. It uses a standalone Python interpreter with Blender's `bpy` module. The original renders used Python 3.13, bpy 5.2.1 and Cycles on CPU. Run the script in a separate process. It starts with an empty scene.

To create just the three editable files, use this PowerShell loop. Each animation has 96 keyed frames at 30 fps. Opening a file shows the camera view. Rendering from Blender writes to a `renders` folder next to that file.

```powershell
foreach ($model in @('arm', 'balance', 'envelopes')) {
  python scripts/art/instruments.py $model --blend-only --frames 96 --width 1320 --samples 56 --directory .workshop/studio/models
}
```

To reproduce the web stills and 792 × 480 clips, ensure `ffmpeg` with libx264 is on PATH. CPU rendering can take considerable time. The arm and paper studies follow the same path back, so the encoder mirrors their first halves without duplicating endpoints. The car uses 96 distinct frames.

```powershell
foreach ($model in @('arm', 'balance', 'envelopes')) {
  python scripts/art/instruments.py $model --width 1320 --samples 56
}
python scripts/art/instruments.py arm --width 792 --samples 24 --frames 96 --end 49 --directory .workshop/studio/sequence
python scripts/art/instruments.py envelopes --width 792 --samples 26 --frames 96 --end 49 --directory .workshop/studio/sequence
python scripts/art/instruments.py balance --width 792 --samples 20 --frames 96 --directory .workshop/studio/sequence
node scripts/art/films.mjs
```

Use `--start` and `--end` to render a range of frames. Indices are zero-based and the end is exclusive. To encode just one study, pass its model name to `films.mjs`.

## Reading materials and CV

| Tool | Inputs and result |
| --- | --- |
| `node --experimental-strip-types scripts/art/reports.mjs` | Poppler's `pdfinfo` and `pdftoppm` render the selected PDF pages at two sizes. Update the count and selections in `src/data/publications.ts` first. |
| `node scripts/art/diagrams.mjs /path/to/mermaid/dist/mermaid.min.js` | Use Mermaid 10 and Chrome. Generates local SVG diagrams from the original code fragments. |
| `python scripts/essays.py` | Python with PyMuPDF. Converts the four existing source PDFs to JSON. The script depends on their exact layout and verifies each source. Preserve any hand edits before re-running. |
| `node --experimental-strip-types scripts/art/profile.mjs` | Chrome prints both A4 CVs and captures the 1200 × 630 social image. Review the text and selected work in this script after editing `src/data/profile.ts`. |
| `python scripts/art/portfolio.py` | After a build, Chrome, Playwright for Python and PyMuPDF combine the homepage, biography and report list into a three-page PDF per language. Output goes to `.workshop/delivery/` unless you set `--out`. All material is read locally and links keep the canonical site address. |

When revising a CV, check the physical page count, links and font rendering in a PDF viewer. Embedded links use the configured public host. They become live when that version of the site is deployed.
