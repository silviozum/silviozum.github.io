# silviozum.github.io

Personal site — about, blog and bookshelf. Built with [Astro](https://astro.build), deployed to GitHub Pages.

## Run locally

Requires Node `>=22.23.4` (`nvm use`).

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Front-end guide

Colors, typography, icons, components and page layouts are documented in [docs/FRONTEND.md](docs/FRONTEND.md).
Read it before creating a new page or component.

## Write a blog post

Posts are drafted in Notion first and mirrored here: see [docs/NOTION-WORKFLOW.md](docs/NOTION-WORKFLOW.md).

Create `src/content/blog/<slug>.md`:

```md
---
title: "Post title"
description: "Short summary shown in lists and meta tags"
date: 2026-12-11
tags: ["Architecture"]   # see TAGS in src/content.config.ts
draft: false             # drafts only show in `npm run dev`
---

Content in Markdown…
```

Allowed tags live in `TAGS` in `src/content.config.ts` — add new ones there.

## Weekly digest

Editions live in `src/content/weekly/<YYYY-MM-DD>.md`: see [docs/WEEKLY.md](docs/WEEKLY.md).

## Add a book

Edit `src/data/books.yaml`. `status` is `read`, `reading` or `to-read`.
Covers live in `src/assets/covers/<id>.jpg` and are committed to the repo.
`npm run dev` / `npm run build` (or `npm run covers`) download any missing cover from
Open Library using the `isbn`. To use your own image, save it as `src/assets/covers/<id>.jpg`.

## Deploy

Every push to `master` runs `.github/workflows/deploy.yml`.
In the repo settings → **Pages** → **Source** must be set to **GitHub Actions**.
