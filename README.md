# Can Sucuoğlu — portfolio

Static site for GitHub Pages. No build step, no framework, no server. Content is markdown,
rendered in the browser with a vendored copy of [marked](https://github.com/markedjs/marked).

## Edit content

| What | File |
| --- | --- |
| Introduction / background | `content/about.md` |
| CV | `content/cv.md` |
| Project order | `content/projects.json` |
| One project | `content/projects/<slug>.md` |

Each project is a markdown file with a small frontmatter block:

```md
---
title: Project name
slug: project-slug
year: 2021
subtitle: One line for the card
team: Names
client: Client or partner
roles: What you did
tools: Software
link: https://example.com
link_label: View project
topics: Water Quality, Public Access
types: Public Data Platforms, UX / UI Design
thumb: assets/projects/project-slug/thumb.webp
---
```

Everything below the closing `---` is the project body. Images are ordinary markdown
images and appear in order:

```md
![Description](assets/projects/project-slug/01.webp)
```

To add a project: create the markdown file, put images in `assets/projects/<slug>/`,
and add the filename to `content/projects.json`. To change order, move lines in that file.

## Preview locally

Markdown is fetched at runtime, so `file://` will not work. From the repo root:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. The GitHub Pages path (`/mysite/`) works because all
paths are relative.

## Images

Source images live in `content-dump/` (gitignored, about 130 MB). The deployed copies in
`assets/projects/` are resized to 1200 px WebP for galleries, plus 600 px thumbs for the grid. The whole site is about 15 MB.

When adding images, match that convention:

```sh
convert input.jpg -auto-orient -resize '1200x1200>' -strip -quality 74 output.webp
```

`assets/projects/<slug>/thumb.webp` is the card image.

## Deploy

Push to `main`. GitHub Pages serves the repository root. `.nojekyll` keeps Pages from
running Jekyll over the markdown source.
