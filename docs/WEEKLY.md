# Weekly: digest agendado → Astro

A seção `/weekly/` publica as edições da tarefa agendada **Platform Engineer weekly Digest** (segundas, 7h42, São Paulo).

- **Arquivo:** `src/content/weekly/AAAA-MM-DD.md`, com a data da edição. URL: `/weekly/AAAA-MM-DD/`.
- **Schema:** coleção `weekly` em `src/content.config.ts`. Um frontmatter inválido quebra o build e nada é publicado.
- **Idioma:** o conteúdo é em português (`lang="pt-BR"`); a interface do site continua em inglês.

## Formato

```md
---
title: "Platform Engineer Weekly: 28 de dezembro de 2026"
description: "Uma frase com os destaques reais da edição."
date: 2026-12-28
---

## Notícias e artigos

- [Título](https://…) — Fonte

## Vagas

- [Cargo](https://…) — Empresa

## Vaga em destaque

…
```

## Regras

- Comece as seções em `##`; o `h1` vem do `title`.
- Só Markdown: sem HTML, scripts, iframes ou imagens externas.
- Só links `https://` encontrados na pesquisa. Nunca inventar título, fonte ou link.
- Sem dados pessoais nem comentários sobre carreira ou busca de emprego: a página é pública.
- Uma edição por data. Se o arquivo já existir, atualize-o em vez de criar outro.
- Cada publicação altera apenas o arquivo da edição.
