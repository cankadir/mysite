# History

## 2026-11-30 — Rebuild on markdown content

- Recovered the original Svelte source from `build/bundle.js.map`: `App`, `Grid`,
  `ProjectPage`, `IntroText`. Content came from `raw.githubusercontent.com/PrattSAVI/WebThings`.
- Replaced the Svelte bundle with plain HTML/CSS/JS. Added `.nojekyll`, `404.html`.
- Wrote the first pass of about/CV and nine rewritten case studies from the 2021 data.
- Built the project overlay as a native `<dialog>` at 92vh/100dvh with a fixed close control
  and `?p=` deep links.
- Vendored marked 18.3.0; wrote a minimal frontmatter parser instead of adding gray-matter.
- Supabase export arrived as `content-dump/` (253 MB, 19 projects, 2026). Replaced the nine
  old projects with the 19 export projects, kept `Mapping Kadıköy` as a 20th, and rewrote
  about/CV around the current work.
- Deleted Windows `Zone.Identifier` files from the export. Converted images to 1200 px WebP
  (q74) with 600 px thumbs: 164 files, about 14 MB. Source folders total 130 MB after cleanup.
- Kept hosting on GitHub Pages. Supabase stays archive-only: free-tier pausing and Pro-only
  transforms make it a poor runtime for a low-traffic portfolio.

## 2026-11-30 — Revert the redesign

- First pass replaced the original look with a centered dialog, system font, warm paper
  background, and stacked intro. That was not asked for. Reverted.
- Restored Open Sans, `#3D3D3D` body text, `#f08080` accent, grayscale tiles with the 65% white
  overlay, two-column intro, and the inline accordion above the grid.
- Removed the eyebrow, decorative h1, and the GitHub link. Header brand is now the original
  30 px pink circle.
- Sidebar sections are collapsible `<details>` with an independent scroll area.
- Replaced the off-the-shelf carousel with a native scroll-snap strip and the original arrows.

## 2026-11-30 — Case studies section

- Added `case-studies.html` and `case-study.html?c=<slug>`.
- Content lives in `content/case-studies/<slug>.md` with one cover image; order in
  `content/case-studies.json`.
- Added `_template.md` and the Case studies nav link. Empty until the first study is added.

## 2026-11-30 — Accordion, header, and CSS pass

- Header: sticky transparent bar with only the 30 px pink circle; Work / Case studies / CV
  slide out on hover. `.site-head` is `pointer-events: none`, `.menu` is `auto`, because the
  transparent header was intercepting clicks on the project close X.
- Accordion: panel is inserted after the clicked card's row and expands downward. Scrolls to
  the panel top after the animation. Close X is the heavy `✖`, baseline-aligned with the
  title, pink with no hover change.
- Panel layout: text 68% / facts 30%, then a fixed-height carousel (24rem desktop, 18rem
  mobile). Facts reduced to Year, Team, Client / Partner, Links. `## Links` sections are
  extracted from the body into the facts column.
- Close animation: replaced panel HRs with `::before`/`::after` rules. The HR padding/box
  created a 16 px floor that stalled the close; panel now collapses smoothly to 0.
- Carousel arrows: bare thin SVG chevrons, full-height hit areas; keyboard Left/Right move
  the carousel.
- About sidebar: 70/30 intro, collapsible details, Background open on landing, 0.4rem gap,
  no padding or bottom borders.
- CSS review: removed redundant font/color declarations, duplicate rules, unused
  project-text heading/list styles, no-op padding/margins, and unused HTML classes.
- Current state: 20 projects still in the manifest; case studies scaffolded but empty; all
  changes remain uncommitted.

## 2026-12-01 — Sidebar becomes plain sections

- Removed the `<details>` accordion from the About sidebar. Each `##` in `content/about.md`
  now renders as a plain `.side-section` with an `h5` title, always expanded.
- Dropped the `.side-group` CSS (details-content animation, summary +/minus markers).

## 2026-12-01 — Selected Works heading

- Added `h2.works-title` "Selected Works" between the divider and the grid on `index.html`.
- Scoped the divider to `.works-rule`: kept the `2.5rem` top margin, cut the bottom to `1.25rem`
  so the heading does not inherit the default huge `hr` spacing.

## 2026-12-01 — Machine-readable bio

- Added `content/bio.md` (user-authored) as the canonical plain-markdown bio.
- Added `/llms.txt` in llmstxt.org format pointing crawlers to `content/bio.md`.
- Added `<link rel="alternate" type="text/markdown" href="content/bio.md">` to all five HTML
  pages. No robots.txt blocks: normal crawlers and AI agents stay allowed.

## 2026-12-01 — CV page static, toolbar trimmed

- Rebuilt `cv.html` as a static copy of the Google Doc CV (markdown source `content/cv.md`),
  readable without JavaScript. `js/cv.js` now only sets the year, print button, and link rels.
- Removed "Back to work" from the CV toolbar; the pink home circle covers it. Print button
  stays right-aligned (`.cv-toolbar` is `justify-content: flex-end`).
- `/llms.txt` now lists the CV page.

## 2026-12-01 — CV matches the Google Doc layout

- Restyled the CV after the shared Google Doc: uppercase bold pink `h1`, 2x2 contact grid,
  date/body rows as flex instead of tables, bold pink section headings, no section rules.
- CV markdown now uses `<span class="date">` + `<span class="body">` per row; publications use
  body spans only. Regenerated the static `cv.html` article from `content/cv.md`.

## 2026-12-18 — New project: SDAT

- Reviewed `content/projects/sdat.md`: fixed typos/copy, added `subtitle`, aligned frontmatter
  order and labels; corrected image paths (were pointing at `bb-monitoring`).
- Converted `assets/projects/sdat/` PNGs to WebP q74: `cover.webp` (1200 max), `thumb.webp`
  (600 max, generated from the same cover), and carousel shots `01.webp`–`05.webp`.
  Removed the raw PNGs.
- Added `sdat.md` to the top of `content/projects.json` (manifest now 15).

## 2026-12-18 — New project: Trueblock

- Reviewed `content/projects/trueblock.md`: fixed typos, aligned frontmatter labels, added
  `subtitle`; corrected image paths (were pointing at `bb-monitoring`).
- Converted `assets/projects/trueblock/` PNGs to WebP q74: earliest screenshot used for
  `cover.webp` and `thumb.webp`; remaining five as `01.webp`–`05.webp` in time order.
  Removed raw PNGs.
- Added `trueblock.md` to `content/projects.json` (manifest now 16).

## 2026-12-20 — Connected by Water image updates

- Converted three new stacked grid map details to `05.webp`–`07.webp` (1200 px max, WebP
  q74), removed PNGs, and added them to `content/projects/connected-by-water.md`.

## 2026-12-20 — New project: Numina

- Converted the six Numina images in alphabetical order to `01.webp`–`06.webp` (1200 px max,
  WebP q74), generated `thumb.webp` (600 px), removed originals/Zone.Identifier files.
- Added frontmatter (title, slug, year, subtitle, client, roles, thumb) and the six images in
  order to `content/projects/numina.md`; already listed last in `content/projects.json`.

## 2026-12-20 — Riverkeeper image update

- Converted the new real-time monitoring screenshot to `09.webp` (1200 px WebP q74),
  removed the PNG/Zone.Identifier file, and added view 9 to `content/projects/riverkeeper.md`.

## 2026-12-20 — Flood Info NYC image updates

- Converted four new Flood Info NYC screenshots to WebP q74 (`05`–`08.webp`), shifted mobile
  wireframes to `09.webp`, removed PNGs/Zone.Identifier files, and updated the gallery list
  in `content/projects/floodnetwatch.md`.

## 2026-12-19 — Theme tweaks and CV from markdown

- Accent color switched to `#008080` (`--acolor`, `theme-color`, selection `#b2d8d8`).
- Base `p` is `1rem`/400; `.content-heading h1` 3rem with `-0.25rem` left pull for optical
  alignment; `h5` weight 400 and sidebar `h5` 1rem.
- `cv.html` no longer holds a static copy that drifted from `content/cv.md`; `js/cv.js`
  renders the markdown at runtime.
- Removed the Case studies section: pages, scripts, CSS, content manifest/template and nav
  links.
- Reverted the browser-chrome clipping pass on all project images; originals restored from
  backup.
- Removed redundant `cover.webp` files and `cover:` frontmatter; grid cards use `thumb.webp`
  only. Removed stray `assets/dxd/` duplicate folder.
- Carousel frames use each image's natural ratio; `.photo` height follows the active slide so
  images are no longer side-cropped and arrows stay aligned with the current image.
- Re-applied browser chrome/shadow cropping to project gallery images and thumbs after fixing
  carousel display; backups in `/tmp/opencode/assets-originals/`.

## 2026-12-18 — Landing tile hover readability

- Card title weight raised to 700; added Open Sans 700 to the home page font load.
- Gave `.cell-title` and `.sub-title` a soft, blurred white backdrop pill (faded edges via
  pseudo-element + blur) so titles stay readable over color hover images.
