---
title: "Why I rebuilt this site with Astro"
description: "A small, fast, Markdown-first portfolio on GitHub Pages — and how posts like this one are written."
date: 2026-12-11
tags: ["Front-end", "Platform Engineering"]
---

This site used to be an old Jekyll theme. I rebuilt it from scratch with [Astro](https://astro.build):
static HTML, zero client-side JavaScript by default, and content written as plain Markdown files.

## How a post works

Every article is a `.md` file in `src/content/blog/` with a small frontmatter block:

```yaml
---
title: "My post title"
description: "One-line summary shown in the list"
date: 2026-12-11
tags: ["Architecture", "Microservices"]
draft: false
---
```

Tags are validated at build time, so a typo breaks the build instead of silently creating a new category.

## Deploy

A GitHub Actions workflow builds the site on every push to `master` and publishes it to GitHub Pages —
no CMS, no server, nothing to maintain.
