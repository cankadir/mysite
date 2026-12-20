# Portfolio site — project context

Personal portfolio for Can Sucuoğlu, rebuilt from a 2021 Svelte SPA whose content came from
the external `PrattSAVI/WebThings` repository. The old components were recovered from
`build/bundle.js.map` before removal.

**Current state:** the full rebuild is in the working tree, uncommitted. GitHub Pages still
serves the old `build/` bundle until this is committed and pushed.

## Stack

- **No build step.** Plain HTML, CSS, and native ES modules.
- Markdown is fetched at runtime and rendered with vendored `marked` 18.3.0
  (`js/vendor/marked.esm.js`, MIT).
- Flat `key: value` frontmatter is parsed by `js/frontmatter.js`; no YAML library.
- Hosted on GitHub Pages from the repo root. `.nojekyll` disables Jekyll.
- Preferred local preview: `python3 -m http.server 8000`.

## File map

```
index.html             Home: intro, project accordion, Selected Works grid
cv.html                CV, prints to PDF
.nojekyll              Disables Jekyll; files served raw
llms.txt               llmstxt.org entry point; points crawlers at content/bio.md
404.html
css/site.css
js/app.js              Home, project cards and accordion
js/cv.js
js/content.js          loadMarkdown, renderMarkdown, enhanceContent
js/frontmatter.js
js/vendor/marked.esm.js
content/about.md
content/bio.md                 Plain-markdown bio for bots/AI (canonical source)
content/cv.md
content/projects.json          Ordered list of project filenames
content/projects/*.md          One file per project
assets/projects/<slug>/        thumb.webp, 01.webp…
content-dump/                  Supabase export, gitignored, ~130 MB
```

## Content model

### Projects

`content/projects.json` is an ordered array of filenames. Currently 16.

Frontmatter keys:

```md
title, card_title (optional), slug, year, subtitle, team, client,
roles, tools, link, link_label, topics, types, thumb
```

`card_title` is the shorter label used on the grid when the full title is long. The accordion
always uses `title`.

Only `year`, `team`, `client`, and links appear in the accordion facts. `roles`, `tools`,
`topics`, and `types` are still in the files but currently unused by the renderer.

The body is markdown. Images are pulled out of the body and become the carousel. A
`## Links` section is removed from the body and its links move into the facts column, merged
with the main `link`/`link_label`.

### About

`content/about.md` is copied into the left column until the first `##`. Each following `##`
becomes a plain titled section in the right column (no accordion, always expanded).
Sections are separated by a `0.4rem` gap. `_template`-style TODO comments mark missing
current-role copy.

### Bio for bots and AI

`content/bio.md` is the canonical machine-readable bio: plain markdown, no frontmatter, live
links. `/llms.txt` points crawlers to it (llmstxt.org format). Every page also carries
`<link rel="alternate" type="text/markdown" href="content/bio.md">` in its head. Crawlers are
not blocked; the HTML pages stay crawlable for normal search engines.

### CV

`content/cv.md` is the single source. `js/cv.js` fetches and renders it into `<article id="cv">`
at runtime with vendored `marked`, then sets the footer year, wires the print button, and calls
`enhanceContent` for external link rels. No static copy in the HTML (only a loading notice and
`noscript` link to the md). A print stylesheet produces a clean PDF.

The layout follows the Google Doc CV: bold pink `h1`, a two-column `.cv-contact` grid, and
date/content rows built with flex. Each list item in `cv.md` carries
`<span class="date">…</span><span class="body">…</span>`; the publications list has body
spans only. The date column is `6rem`, muted; the body takes the rest. Keep the raw HTML in
the markdown, marked passes it through.

## Page behaviour

### Header

- Sticky, transparent, 30 px `#008080` circle. The circle is the home link and scrolls to top
  on the home page.
- Nav is hidden inside the circle: Work / CV and Bio. Slides out on hover or keyboard
  focus; always visible on touch.
- `.site-head` has `pointer-events: none`; `.menu` re-enables it. This is required so the
  transparent header does not swallow clicks on the project close X.
- GitHub links were removed from the UI.

### Project accordion

- Clicking a card inserts the panel after the last card in that row and expands downward.
  No jump: the card keeps its position.
- After 380 ms, the page scrolls to the top of `.project-panel`. URL becomes `?p=<slug>`;
  Back closes.
- Open/close animation is `grid-template-rows: 0fr ↔ 1fr` over 320 ms, plus opacity. The
  close hides after 380 ms. There is no fixed panel height; it grows with content.
- Top and bottom pink rules are `::before`/`::after` on `.project-panel`, not `<hr>` elements.
  HRs created a 16 px floor that visibly stalled the close animation.
- Layout: title row, then text 68% / facts 30% side by side, then the carousel.
  Text is `0.8rem`; paragraphs have `margin-bottom: 0.8rem` except the last.
- Facts: Year, Collaborator, Client / Partner, Links. Labels are bold paragraphs, not headings.
- Close control is the heavy multiplication X (`✖`), pink, no hover change, baseline-aligned
  with the title.
- Carousel height is fixed: `24rem` desktop, `18rem` mobile. `.project-inner` has
  `margin-bottom: 2rem`.
- Arrows are bare thin SVG chevrons with full-height hit areas; no circles or shadows.
  Keyboard Left/Right move the carousel while a project is open.

### Grid

- `Selected Works` is an `h2.works-title` between the divider (`hr.works-rule`) and the grid.
  The rule keeps a `2.5rem` top margin but only `1.25rem` below, so the title sits tight
  instead of inheriting the default `2.5rem` on both sides.
- Fixed 3-column CSS grid (2 at ≤900 px, 1 at ≤520 px).
- Last row does not stretch; all cards keep the same width.
- Grayscale image layer under an always-on 65% white overlay. Title/subtitle fade in on
  hover/focus; visible on touch.
- `card_title` is used when present.

## Visual system

- Root `16px`. Dimensions in rem. Hairlines `0.0625rem`.
- Background `#f7f7f7`; body text `#444`; accent `#008080`; selection `#b2d8d8`.
- `p` is `1rem`, weight 400.
- Font: Open Sans from Google Fonts, weights 300 / 400 / 600.
- h3 is `1.25rem`, weight 600, accent.
- Intro is 70 / 30; sidebar capped at `34rem` with its own scroll.
- Do not change the visual system without asking. It was explicitly reverted to match the
  2021 site after an unrequested redesign.

## Images

- Project images: 1200 px WebP, q74; thumbs 600 px; total `assets/` ~15 MB, 164 files.
- Browser-window screenshots are cropped to page content only: no chrome, shadow, rounded
  frame, or transparent border. Thumbs match their cropped source.
- Conversion command:
  `convert input.jpg -auto-orient -resize '1200x1200>' -strip -quality 74 output.webp`
- Supabase is archive-only. Free projects pause after 7 days of inactivity and image
  transforms are Pro-only, so the deployed site never reads from Supabase.

## Known gaps / open work

- `content/projects.json` still lists 20 projects. Confirm which projects should be removed;
  the user mentioned deleting some but the manifest still has all 20.
- `content/about.md` and `content/cv.md` still need current role, education, contact details,
  awards/talks/publications.
- `content-dump/.../bus-speeds/` has images but no row in the content CSV. Confirm whether it
  is a separate project or an older version of `tpa`.
- HEP, Mohenjo-daro, and WABA have no main `link`; HEP and Mohenjo-daro carry links in the body.
- Decide whether to add a portrait or a custom domain.
- No test suite. Verify with the local server and Chromium; Playwright is available.

## Verification

```sh
cd /home/cank/projects/mysite
python3 -m http.server 8000
```

Check in Chromium:

- Home: 3-column grid, last row not stretched.
- Open a project: card stays put, panel expands, page scrolls to panel top.
- Close X: pink, aligned with title, closes despite the transparent header.
- Carousel: fixed height, full-height arrow hit areas, keyboard Left/Right.
- About sidebar: Work Experience shown as a plain title with the list, no collapse.
- `cv.html` prints cleanly.
