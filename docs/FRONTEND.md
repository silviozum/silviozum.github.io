# Front-end — guia de design e implementação

Referência para criar novas telas e componentes em **silviozum.github.io** mantendo a identidade visual atual.
Tudo aqui foi extraído do código; quando o código mudar, atualize este arquivo.

> **Stack:** [Astro 7](https://astro.build) (site estático) · CSS puro com custom properties (sem Tailwind / CSS-in-JS) ·
> [`astro-icon`](https://www.astroicon.dev) com Iconify (Lucide + Simple Icons) · fonte Plus Jakarta Sans via Fontsource ·
> deploy no GitHub Pages.

---

## Sumário

1. [Princípios](#1-princípios)
2. [Estrutura de pastas](#2-estrutura-de-pastas)
3. [Cores](#3-cores)
4. [Tipografia](#4-tipografia)
5. [Ícones](#5-ícones)
6. [Espaçamento, raios, sombras e larguras](#6-espaçamento-raios-sombras-e-larguras)
7. [Classes utilitárias globais](#7-classes-utilitárias-globais)
8. [Layout base (`Base.astro`)](#8-layout-base-baseastro)
9. [Componentes](#9-componentes)
10. [Como criar um novo componente](#10-como-criar-um-novo-componente)
11. [Layout do blog e dos artigos](#11-layout-do-blog-e-dos-artigos)
12. [Outras páginas (Home, Books, 404)](#12-outras-páginas-home-books-404)
13. [Animação e movimento](#13-animação-e-movimento)
14. [Responsividade](#14-responsividade)
15. [Acessibilidade](#15-acessibilidade)
16. [Conteúdo e dados](#16-conteúdo-e-dados)
17. [Checklist para uma nova tela](#17-checklist-para-uma-nova-tela)

---

## 1. Princípios

- **Tema escuro único.** Não existe modo claro (`color-scheme: dark` no `:root`). Toda cor nova precisa funcionar sobre `--bg` e `--surface`.
- **Tokens, nunca hex solto.** Use sempre as variáveis de `src/styles/global.css`. Variações de cor são feitas com `color-mix()` a partir dos tokens.
- **Leitura primeiro.** Conteúdo textual fica em coluna estreita (`46rem`); só a Home e Books usam a largura larga.
- **Zero JS por padrão.** Astro renderiza HTML estático. JS só quando necessário (carrossel, scroll reveal) e sempre com fallback sem JS.
- **Movimento opcional.** Toda animação respeita `prefers-reduced-motion`.
- **Estilos com escopo.** Cada `.astro` tem seu `<style>` (escopado pelo Astro). Global só o que está em `global.css`.
- **Idioma do site:** inglês (`<html lang="en">`, datas em `en-US`). Textos de UI novos devem seguir em inglês.

---

## 2. Estrutura de pastas

```
src/
├── styles/global.css        # tokens (cores, fontes, larguras) + reset + utilitários globais
├── layouts/Article.astro    # layout de artigo (blog e weekly)
├── layouts/Base.astro       # <head>, header, footer, scroll reveal — toda página usa
├── components/              # componentes reutilizáveis
│   ├── NeonCard.astro       # card com borda neon
│   ├── GlassCard.astro      # card de superfície com ícone tintado
│   ├── BookCard.astro       # card de livro (capa + metadados)
│   ├── SkillTag.astro       # pílula "liquid glass"
│   ├── PostList.astro       # lista de posts (normal e compacta)
│   └── Carousel.astro       # carrossel acessível
├── pages/                   # rotas (file-based routing)
│   ├── index.astro          # Home / About
│   ├── books.astro
│   ├── 404.astro
│   ├── rss.xml.ts
│   ├── weekly/              # listagem e edição do digest semanal
│   └── blog/
│       ├── index.astro      # listagem
│       ├── [...slug].astro  # artigo
│       └── tag/[tag].astro  # listagem filtrada por tag
├── content/blog/*.md        # posts
├── content/weekly/*.md      # edições do digest (ver WEEKLY.md)
├── data/books.yaml          # livros
├── content.config.ts        # schemas das coleções + lista de TAGS
├── consts.ts                # SITE, NAV, LINKS, slugify, formatDate
├── lib.ts                   # getPosts(), getWeeklies()
└── assets/                  # imagens otimizadas no build (avatar, capas)
public/                      # arquivos servidos como estão (favicon, /img/blush.gif)
```

---

## 3. Cores

Definidas em `:root` em `src/styles/global.css`.

### 3.1 Paleta da marca

| Token | Hex | Papel | Pode ser usado em texto? |
|---|---|---|---|
| `--color-primary` | `#4D59D1` | Fundos sólidos: botão primário, tag ativa, hover de tag. **Sempre com texto branco** (`--on-primary`). | ❌ como texto (2.7:1 no `--bg`) · ✅ como fundo com branco (5.7:1) |
| `--color-secondary` | `#41AFB1` | Links, foco, acentos interativos, dot ativo do carrossel, borda de blockquote, hover de botão. | ✅ (6.0:1) |
| `--color-light` | `#BCE8FA` | Texto de destaque sobre escuro: texto de `.tag`, `code` inline, item de nav ativo. | ✅ (12.0:1) |
| `--color-accent` | `#9d53a6` | Decorativo: ícones de seção, sublinhado do nav ativo, brilho, bordas. | ❌ em texto pequeno (3.2:1) → use `--accent-text` |

### 3.2 Neutros

| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#22222d` | Fundo da página |
| `--surface` | `#2a2a37` | Fundo de cards, sidebar, botões secundários |
| `--text` | `#ececf1` | Texto principal (13.4:1) |
| `--muted` | `#a3a3b3` | Texto secundário, descrições, metadados (6.3:1) |
| `--border` | `#383847` | Bordas, divisores, dots inativos |

### 3.3 Tokens semânticos (derivados)

| Token | Valor | Uso |
|---|---|---|
| `--link` | `var(--color-secondary)` | Cor de `<a>` |
| `--focus` | `var(--color-secondary)` | Outline de `:focus-visible` |
| `--primary-soft` | `color-mix(primary 22%, bg)` | Fundo de `.tag`, `code` inline, caixa de ícone do card de highlight, gradiente fallback de capa |
| `--on-primary` | `#ffffff` | Texto sobre `--color-primary` |
| `--accent-text` | `color-mix(accent 65%, #fff)` | Versão legível do accent para texto (usada no `.eyebrow`) |

### 3.4 Regras de uso

- **Hierarquia de texto:** `--text` → `--muted` → (nunca mais claro que isso para texto real).
- **Interação:** links e hovers usam `--color-secondary`; ação principal usa fundo `--color-primary`.
- **Variações:** derive com `color-mix(in srgb, var(--token) N%, <outro>)`. Ex.: brilho neon = `color-mix(in srgb, var(--neon) 45%, transparent)`.
- **Gradiente da marca** (avatar, borda dos cards de highlight):
  `primary → secondary → light → accent` (conic) ou `secondary → primary 50% → accent` (linear 135°).
- **Prop `tone`:** componentes que aceitam cor expõem `tone: 'primary' | 'secondary' | 'accent' | 'light'` e mapeiam para uma variável local (`--neon`, `--tint`). Siga esse padrão — veja [§10](#10-como-criar-um-novo-componente).
- Brancos/pretos translúcidos (`rgb(255 255 255 / .08)`, `rgb(0 0 0 / .45)`) são aceitos apenas para efeitos de vidro/sombra.

---

## 4. Tipografia

### 4.1 Famílias

| Token | Valor |
|---|---|
| `--font` | **Plus Jakarta Sans Variable** (importada em `Base.astro` via `@fontsource-variable/plus-jakarta-sans`), fallback system-ui |
| `--mono` | `ui-monospace, 'SF Mono', Menlo, Consolas, monospace` |

Corpo: `17px / 1.7`, `font-feature-settings: 'lnum'` (algarismos alinhados), antialiasing ligado.

### 4.2 Escala

| Elemento | Tamanho | Peso | Observações |
|---|---|---|---|
| `h1` (hero da Home) | `clamp(2.2rem, 6vw, 3rem)` | 700 | só na Home |
| `h1` | `2.1rem` | 700 | `margin: 0 0 .5rem` |
| `h2` | `clamp(1.4rem, 1rem + 2vw, 1.75rem)` | 700 | `margin: 3rem 0 1.15rem` |
| `h3` | `1.05rem` | 700 | `margin: 0` |
| Lead (Home / artigo) | `1.2rem` / `1.1rem` | 400 | cor `--muted` |
| Corpo | `17px` (1rem) | 400 | `line-height 1.7` |
| Texto de card | `.92rem – .97rem` | 400 | |
| Nav / botões | `.9rem – .92rem` | 500 | |
| Metadados pequenos | `.78rem – .86rem` | 400–600 | |
| `.eyebrow` | `.78rem` | 600 | UPPERCASE, `letter-spacing .08em`, cor `--accent-text` |
| `.tag` | `.75rem` | 500 | |
| `code` | `.88em` | — | inline: fundo `--primary-soft`, cor `--color-light` |

Headings: `line-height: 1.25`, `letter-spacing: -0.015em`.
Use `<strong>` para ênfase no texto; não há itálico na identidade.

### 4.3 Padrão de cabeçalho de página

Toda página de conteúdo começa assim:

```astro
<p class="eyebrow">Section</p>
<h1>Page title</h1>
<p class="muted">One-line description.</p>
```

---

## 5. Ícones

- **Biblioteca:** `astro-icon` (Iconify), renderiza SVG inline no build — sem JS, sem requisições.
- **Coleções instaladas:**
  - `lucide:*` — ícones de interface (padrão). Catálogo: <https://lucide.dev/icons>
  - `simple-icons:*` — logos de marcas (GitHub etc.). Catálogo: <https://simpleicons.org>
- Para usar outra coleção, instale `@iconify-json/<nome>`.

### 5.1 Uso

```astro
---
import { Icon } from 'astro-icon/components';
---
<a class="with-icon" href="/blog/">
  <Icon name="lucide:pen-line" size={16} aria-hidden="true" />Blog
</a>
```

- Ícones decorativos **sempre** com `aria-hidden="true"`; o texto ao lado dá o significado.
- Ícone + texto: envolva em `.with-icon` (inline-flex, `gap .4em`, alinhado ao centro).
- Ícones herdam `currentColor`; para colorir, aplique `color` numa classe (ex.: `.sec-icon { color: var(--color-accent) }`).

### 5.2 Tamanhos usados

| Contexto | `size` |
|---|---|
| Metadados (data, tempo de leitura) | 13 |
| Eyebrow | 14 |
| Footer | 15 |
| Nav, botões, links "voltar"/"ver todos" | 15–16 |
| Título de GlassCard / h2 pequeno | 18 |
| Card de highlight | 20 |
| h2 de seção (Books) | 22 |

### 5.3 Ícones em uso (referência)

| Ícone | Onde |
|---|---|
| `lucide:user`, `lucide:library`, `lucide:pen-line`, `lucide:newspaper` | Navegação (About, Books, Blog, Weekly) |
| `simple-icons:github`, `lucide:mail` | Links sociais |
| `lucide:calendar`, `lucide:clock` | Data e tempo de leitura |
| `lucide:arrow-left`, `lucide:arrow-right` | Voltar / ver todos |
| `lucide:map-pin`, `lucide:newspaper` | Eyebrows da Home |
| `lucide:layout-template`, `lucide:server`, `lucide:database`, `lucide:cloud` | Grupos de skills |
| `lucide:search`, `lucide:layers`, `lucide:rocket` | Highlights |
| `lucide:book-open`, `lucide:book-open-check`, `lucide:bookmark` | Seções de Books |

Em telas ≤ 480px os ícones do nav são escondidos e o texto e o espaçamento diminuem.

---

## 6. Espaçamento, raios, sombras e larguras

### 6.1 Larguras

| Token / valor | Uso |
|---|---|
| `--max: 46rem` | Coluna de leitura (blog, artigo, 404, coluna principal da Home) |
| `--max-wide: 70rem` | Header, footer, Home, Books |
| `19rem` | Sidebar da Home |
| `21rem` | Coluna "Reading now" em Books |
| Padding lateral do container | `1.25rem` |

### 6.2 Espaçamento

Não há escala formal de spacing; os valores recorrentes em `rem` são:

- **Micro:** `.3rem`, `.4rem`, `.5rem`, `.6rem` — gaps entre tags, ícone e texto.
- **Componente:** `1rem`, `1.25rem` — gap de grids de cards, padding de cards.
- **Seção:** `1.75rem`, `2.5rem`, `2.75rem`, `3rem` — entre blocos. `h2` já traz `3rem` de margem superior.
- **Página:** `main { padding: 3.5rem 1.25rem 4rem }`.

Prefira reutilizar esses valores a inventar novos.

### 6.3 Raios

| Valor | Uso |
|---|---|
| `5px` | `code` inline |
| `8px` | Capa de livro, caixa de ícone do highlight |
| `--radius` (`10px`) | `pre`, imagens no artigo, sidebar, caixa de ícone do GlassCard |
| `16px` | Card de highlight |
| `18px` | BookCard |
| `22px` | NeonCard |
| `24px` | GlassCard |
| `999px` | Pílulas: `.tag`, `.btn`, `SkillTag`, dots |
| `50%` | Avatar |

Regra geral: **elementos pequenos → raio pequeno; cards grandes → 16–24px; controles e chips → pílula.**

### 6.4 Sombras e efeitos

- **Brilho neon:** `0 0 14px -4px color-mix(in srgb, var(--neon) 45%, transparent)`.
- **Brilho duplo (highlight):** secondary 55% + accent 60%, blur 16–22px, spread negativo.
- **Elevação de capa/pílula:** `0 6px 14px -8px rgb(0 0 0 / .6)` / `0 4px 12px -6px rgb(0 0 0 / .45)`.
- **Vidro:** `backdrop-filter: blur(12px) saturate(180%)` + `inset 0 1px 0 rgb(255 255 255 / .35)` (borda de luz).
- **Header:** `backdrop-filter: saturate(180%) blur(12px)` sobre `color-mix(bg 82%, transparent)`.

---

## 7. Classes utilitárias globais

Disponíveis em qualquer página (de `global.css`):

| Classe | Efeito |
|---|---|
| `.container` | Centraliza com `max-width: var(--max)` e padding lateral |
| `.container.wide` | Mesma coisa com `--max-wide` |
| `.muted` | Cor `--muted` |
| `.eyebrow` | Rótulo pequeno uppercase em `--accent-text` |
| `.tag` | Chip pílula (`--primary-soft` / `--color-light`); hover vira primary sólido |
| `.tags` | Wrapper flex com wrap, `gap .4rem` |
| `.with-icon` | `inline-flex` para ícone + texto |
| `.sr-only` | Visível só para leitores de tela |
| `[data-reveal]` | Fade-in ao entrar no viewport (ver [§13](#13-animação-e-movimento)) |

Estados de tag: tag ativa (filtro atual) usa `.tag.active` com `background: var(--color-primary); color: var(--on-primary)` — hoje definido localmente nas páginas de blog.

---

## 8. Layout base (`Base.astro`)

Toda página deve ser envolvida por `Base`:

```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="Page" description="Meta description" wide={false} type="website">
  …
</Base>
```

| Prop | Default | Efeito |
|---|---|---|
| `title` | — | `<title>` vira `"{title} · Silvio Freitas"`; sem título, `"Silvio Freitas — {role}"` |
| `description` | `SITE.description` | meta description + OG |
| `type` | `'website'` | `'article'` para posts (OG) |
| `wide` | `false` | `main` usa `--max-wide` em vez de `--max` |

O que `Base` entrega:

- `<head>` completo: charset, viewport, canonical, favicon, sitemap, RSS, Open Graph, Twitter card.
- Link "Skip to content" (`.sr-only`) → `#main`.
- **Header sticky** (3.75rem de altura): marca `silvio.freitas` (".freitas" em `--color-secondary`) à esquerda; nav à direita gerado de `NAV` em `consts.ts`. Item ativo: cor `--color-light` + sublinhado de 2px `--color-accent` (`aria-current="page"`).
- **`<main id="main">`** com padding `3.5rem 1.25rem 4rem` e `min-height` para empurrar o footer.
- **Footer:** GIF pixelado + © ano à esquerda, links de `LINKS` à direita, borda superior.
- Script de scroll reveal.

Para adicionar um item de menu, edite `NAV` em `src/consts.ts` (label, href com barra final, ícone).

```
┌──────────────────────────── header (sticky, wide) ────────────────────────────┐
│ silvio.freitas                                        👤 About  📚 Books  ✏ Blog │
├────────────────────────────────────────────────────────────────────────────────┤
│                         main (.container ou .container.wide)                    │
│                                    <slot />                                     │
├──────────────────────────────── footer (wide) ─────────────────────────────────┤
│ [gif] © 2026 Silvio Freitas                                  GitHub   Email     │
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Componentes

Todos os componentes aceitam `class` para estilização externa e usam `class:list`.

### 9.1 Famílias de card — quando usar cada um

| Card | Visual | Use para |
|---|---|---|
| **NeonCard** | Superfície + borda 1px colorida + brilho suave, raio 22px | Blocos de texto em destaque (resumo, "o que estudo"), slides de carrossel |
| **GlassCard** | Superfície + borda neutra, título com ícone em caixa de vidro tintada, raio 24px | Agrupar itens (skills, listas de chips) |
| **Card de highlight** (`.card`, local da Home) | Superfície + borda em gradiente da marca + brilho duplo, raio 16px | Grid de destaques/conquistas com ícone, título e texto curto |
| **BookCard** | Grid capa 88px + metadados, raio 18px; variante `plain` sem moldura | Itens com imagem + metadados (livros, futuramente projetos, cursos…) |
| **Sidebar box** (`.sidebar-inner`, local da Home) | Superfície + borda neutra, raio `--radius` | Painéis laterais |

Base comum a todos: `background: var(--surface)` + `border: 1px solid` (neutra ou colorida).

### 9.2 `NeonCard`

```astro
<NeonCard title="Summary" tone="secondary" level={2}>
  <p>…</p>
  <img slot="corner" src="/img/blush.gif" alt="" width="48" height="48" />  <!-- opcional -->
</NeonCard>
```

| Prop | Tipo | Default |
|---|---|---|
| `title` | `string?` | — |
| `tone` | `'primary' \| 'secondary' \| 'accent' \| 'light'` | `'secondary'` |
| `level` | `2 \| 3` (heading do título) | `2` |
| `class` | `string?` | — |

- Padding `1.6rem 1.75rem 1.5rem`; título `1.2rem`; parágrafos `.97rem`, último sem margem.
- Slot `corner`: elemento flutuando no canto superior direito com animação `float` (desligada em reduced motion), `pointer-events: none`.
- Dentro de um `Carousel` o container já tem folga para o brilho e o elemento do canto.

### 9.3 `GlassCard`

```astro
<GlassCard title="Front-end" icon="lucide:layout-template" tone="secondary" level={3}>
  <ul class="skill-tags">…</ul>
</GlassCard>
```

| Prop | Tipo | Default |
|---|---|---|
| `title` | `string?` | — |
| `icon` | nome Iconify | — |
| `tone` | `'primary' \| 'secondary' \| 'accent' \| 'light'` | `'secondary'` |
| `level` | `2 \| 3` | `3` |

- O `tone` tinge **só o ícone** (`color-mix(tint 55%, #fff)`) dentro de uma caixa 2rem com fundo branco 8% e borda de luz interna.
- Na Home fica sobre um `.glass-backdrop` com "blobs" coloridos desfocados (secondary, primary, accent) para dar profundidade aos `SkillTag` de vidro.

### 9.4 `SkillTag`

```astro
<ul class="skill-tags">
  <SkillTag>Vue.js</SkillTag>
  <SkillTag>Docker</SkillTag>
</ul>
```

- Pílula "liquid glass": blur + saturate no backdrop, borda de luz interna, sombra, `.82rem / 500`, `white-space: nowrap`.
- Renderiza `<li>` por padrão (lista semântica); use `as="span"` fora de listas.
- O efeito só aparece bem sobre fundo com variação de cor (blobs ou imagem). Sobre fundo liso, prefira `.tag`.
- O wrapper (`.skill-tags` / `.study-topics`) é definido localmente: `display:flex; flex-wrap:wrap; gap:.5rem; list-style:none; padding:0; margin:0`.

**`.tag` vs `SkillTag`:** `.tag` é link/filtro (clicável, tem hover). `SkillTag` é rótulo estático decorativo.

### 9.5 `BookCard`

```astro
<BookCard book={entry.data} cover={importedImage} />
<BookCard book={entry.data} cover="/covers/x.jpg" plain />
```

| Prop | Tipo | Notas |
|---|---|---|
| `book` | `{ title, author, publisher, year?, note?, link? }` | `link` transforma o título em link |
| `cover` | `ImageMetadata \| string` | Import local → otimizado (`<Image>` webp, 1x/2x); string → `<img>` comum |
| `plain` | `boolean` | Remove fundo, borda e padding (usado em "Reading now") |

- Grid `88px | 1fr`, `gap 1rem`, padding `1rem`.
- Capa proporção 2:3, raio 8px, sombra. Enquanto a imagem não carrega (ou se não houver), aparece o título como fallback sobre gradiente `--primary-soft → --bg`.
- Capas quase quadradas (largura/altura > 0.8) usam `object-fit: contain` sobre fundo branco.
- Tipografia: título `.98rem`, autor `.86rem`, editora/ano `.78rem muted`, nota `.82rem muted`.

### 9.6 `PostList`

```astro
<PostList posts={posts} />           <!-- listagem completa, com tags -->
<PostList posts={latest} compact />  <!-- sidebar: sem tags, menor -->
```

Cada item: eyebrow com ícone de calendário + data → `h3` com link → descrição `muted` → tags (não compacto).
Itens separados por `border-bottom: 1px solid var(--border)`. Lista vazia mostra "No posts yet.".

### 9.7 `Carousel`

```astro
<Carousel label="About me" autoplay interval={7000}>
  <NeonCard …/>
  <NeonCard …/>
</Carousel>
```

| Prop | Default | |
|---|---|---|
| `label` | — (obrigatório) | `aria-label` |
| `autoplay` | `false` | Pausa em hover/foco, aba oculta e reduced motion |
| `interval` | `7000` ms | |

- Cada filho direto é um slide; todos ocupam a mesma célula de grid → altura = maior slide, sem "pulo".
- Navegação: dots (ativo vira barra de 1.6rem em `--color-secondary`), setas ← → do teclado, swipe.
- Slides inativos recebem `inert` + `aria-hidden`.
- Sem JS: slides empilhados e controles ocultos. Com 1 slide: controles removidos.

### 9.8 Padrões locais (ainda não extraídos)

Estão declarados dentro de `src/pages/index.astro`. **Se forem usados numa segunda página, extraia para um componente** (`Button.astro`, `HighlightCard.astro`) ou para `global.css`.

**Botão (`.btn`)**

```css
.btn { border: 1px solid var(--border); background: var(--surface); color: var(--text);
       padding: .5rem .95rem; border-radius: 999px; font-size: .9rem; font-weight: 500; }
.btn:hover { border-color: var(--color-secondary); color: var(--color-secondary); }
/* primário (hoje = .btn:first-child) */
background: var(--color-primary); border-color: var(--color-primary); color: var(--on-primary);
hover: filter: brightness(1.12);
```

Ao extrair, troque o `:first-child` por uma variante explícita (`variant="primary"`).

**Card de highlight (`.card`)** — borda em gradiente feita com `::before` + máscara:

```css
.card::before {
  content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px;
  background: linear-gradient(135deg, var(--color-secondary), var(--color-primary) 50%, var(--color-accent));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
```

Ícone em caixa `2.25rem`, raio 8px, fundo `--primary-soft`, cor `--color-secondary`.

**Avatar** — anel `conic-gradient` com as 4 cores da marca, padding 4px, borda interna de 3px na cor `--bg`.

---

## 10. Como criar um novo componente

### 10.1 Template

```astro
---
/**
 * Uma linha dizendo o que é e quando usar.
 *
 * <MyCard title="…" tone="accent">…</MyCard>
 */
import { Icon } from 'astro-icon/components';

interface Props {
  title?: string;
  /** Palette color used for … */
  tone?: 'primary' | 'secondary' | 'accent' | 'light';
  /** Heading level for the title. */
  level?: 2 | 3;
  class?: string;
}
const { title, tone = 'secondary', level = 3, class: className } = Astro.props;
const Heading = `h${level}` as 'h2' | 'h3';
---
<article class:list={['my-card', `tone-${tone}`, className]}>
  {title && <Heading class="title">{title}</Heading>}
  <div class="body"><slot /></div>
</article>

<style>
  .my-card {
    --tint: var(--color-secondary);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 1.25rem 1.35rem;
  }
  .tone-primary   { --tint: var(--color-primary); }
  .tone-secondary { --tint: var(--color-secondary); }
  .tone-accent    { --tint: var(--color-accent); }
  .tone-light     { --tint: var(--color-light); }

  .title { margin: 0 0 .85rem; font-size: 1rem; }
  .body :global(p:last-child) { margin-bottom: 0; }
</style>
```

### 10.2 Convenções

1. **Arquivo:** `src/components/PascalCase.astro`. Classe raiz em `kebab-case` igual ao nome (`NeonCard` → `.neon-card`).
2. **Comentário de cabeçalho** com descrição e exemplo de uso (todos os componentes atuais seguem isso).
3. **Props tipadas** com `interface Props`; documente cada prop não óbvia com JSDoc.
4. **Sempre aceite `class`** e aplique via `class:list`.
5. **Cor via `tone`** mapeada para uma variável local (`--tint`, `--neon`…). Nunca receba hex como prop.
6. **Nível de heading configurável** (`level`) — o componente não decide a hierarquia da página.
7. **Elemento semântico:** `article` para cards independentes, `section` com `aria-label(ledby)` para regiões, `ul/li` para coleções.
8. **Estilo escopado** no `<style>` do componente. Para estilizar conteúdo do slot use `:global()` limitado ao wrapper (`.body :global(p)`).
9. **Somente tokens** de `global.css`; variações com `color-mix()`.
10. **Base visual:** `background: var(--surface)` + borda 1px. Escolha o raio na escala do [§6.3](#63-raios).
11. **Imagens locais** via `astro:assets` `<Image>` com `width`, `densities={[1, 2]}`, `format="webp"`, `loading="lazy"` e `alt` descritivo (vazio se decorativa).
12. **JS** em `<script>` do próprio componente, inicializado por `data-*` (`[data-carousel]`), suportando várias instâncias na página e com fallback sem JS.
13. **Movimento** sempre desligável com `@media (prefers-reduced-motion: reduce)`.
14. **Promoção:** um padrão que aparece em 2+ páginas deve virar componente (ou utilitário em `global.css` se for só uma classe).

---

## 11. Layout do blog e dos artigos

### 11.1 Listagem — `/blog/` (`pages/blog/index.astro`)

Coluna estreita (`--max`, sem `wide`).

```
eyebrow: BLOG
h1:      Study notes & articles
p.muted: descrição
[All] [AI] [Architecture] [Back-end] …     ← .tags.filter (margin 1.75rem 0 1.25rem)
───────────────────────────────────────
📅 DEC 14, 2026                             ← .eyebrow.with-icon
Título do post (h3, 1.15rem, link --text)
Descrição (.muted, .95rem)
[tag] [tag]
───────────────────────────────────────
…
```

- Filtro: "All" é `.tag.active` (primary sólido); demais tags levam a `/blog/tag/<slug>/`. Só aparecem tags usadas em algum post.
- Posts ordenados do mais recente para o mais antigo por `getPosts()` (drafts só em dev).

### 11.2 Listagem por tag — `/blog/tag/[tag]/`

Mesma estrutura; eyebrow `BLOG · TAG`, `h1` com o nome da tag, "All" vira link e a tag atual vira `.tag.active`.

### 11.3 Artigo — `/blog/<slug>/` (`pages/blog/[...slug].astro`)

Coluna estreita, `type="article"`. Layout e estilos em `layouts/Article.astro`.

```
← Blog                                          (.back, .9rem, muted)

📅 DEC 14, 2026   🕒 6 MIN READ   [DRAFT]       (.eyebrow.meta)
Título (h1 2.1rem)
Descrição (.muted .lead 1.1rem)
[tag] [tag]
──────────────────────────────────────────────  (header: margin 1.5rem 0 2.5rem, padding-bottom 1.75rem, border-bottom)

.prose  ← conteúdo Markdown renderizado
```

- **Tempo de leitura:** palavras ÷ 220, mínimo 1.
- **Estilos de `.prose`:**

| Elemento | Estilo |
|---|---|
| `h2` | escala global, `margin-top: 2.5rem` |
| `h3` | `1.1rem`, `margin: 2rem 0 .75rem` |
| `ul/ol` | `padding-left 1.3rem`, `li` com `.3rem` vertical |
| `blockquote` | borda esquerda 3px `--color-secondary`, texto `muted` |
| `table` | 100%, `.92rem`, linhas com `border-bottom --border` |
| `img` | `border-radius: var(--radius)` |
| `hr` | linha `--border`, `margin 2.5rem 0` |
| `pre` | Shiki tema **github-dark** (configurado em `astro.config.mjs`), borda `--border`, raio `--radius`, `.85rem` |
| `code` inline | fundo `--primary-soft`, cor `--color-light` |

- Não use `h1` dentro do Markdown — o título vem do frontmatter. Comece as seções em `##`.

### 11.4 Weekly — `/weekly/` e `/weekly/<data>/`

Mesma estrutura do blog, sem tags nem filtro. Listagem com `PostList` e edição com `layouts/Article.astro` (compartilhado com o blog), ambos com `lang="pt-BR"`. Formato do conteúdo em [WEEKLY.md](WEEKLY.md).

### 11.5 Card de post na Home (sidebar)

`PostList compact` dentro de `.sidebar-inner` (sticky em `top: 5.5rem`), com eyebrow "From the blog", `h2` "Latest writing" (1.15rem) e link "All posts →".

---

## 12. Outras páginas (Home, Books, 404)

### Home — `/` (`wide`)

Grid `1fr | 19rem` com `gap 4rem`; coluna principal limitada a `46rem`.

1. **Hero:** eyebrow com local → avatar (140px, anel gradiente) + `h1` → lead `1.2rem muted` → botões (`.btn`, o primeiro é primário).
2. **Carrossel** de `NeonCard` (Summary / What I study now).
3. **Skills:** grid 2 colunas de `GlassCard` com `SkillTag`, sobre backdrop de blobs.
4. **Highlights:** grid `auto-fit, minmax(13rem, 1fr)` de cards de highlight.
5. **Sidebar** sticky com últimos posts.

Cada bloco tem `data-reveal`; a sidebar usa `--reveal-delay: .15s`.

### Books — `/books/` (`wide`)

- Topo em grid `1fr | 21rem`: cabeçalho de página à esquerda, "Reading now" (BookCards `plain`, empilhados) à direita.
- Seções "Read & recommended" e "On my list": `h2.with-icon` com ícone `--color-accent` (`.sec-icon`) + contador `.count` (.85rem muted), e grid `auto-fill, minmax(19rem, 1fr)` de `BookCard`.

### 404

Apenas o cabeçalho de página padrão (eyebrow "404", h1, texto muted com link para home).

---

## 13. Animação e movimento

| Efeito | Onde | Detalhe |
|---|---|---|
| Scroll reveal | qualquer elemento com `data-reveal` | `opacity 0 → 1`, `translateY(24px) → 0`, `.7s cubic-bezier(.22,.8,.25,1)`; atraso via `style="--reveal-delay: .15s"` |
| Slide do carrossel | `Carousel` | `.6s`, mesma curva |
| Float | slot `corner` do `NeonCard` | `3.2s ease-in-out infinite`, ±7px e leve rotação |
| Dots | `Carousel` | largura e cor em `.3s` |

- Curva padrão da marca: **`cubic-bezier(.22, .8, .25, 1)`** (ease-out suave). Reutilize.
- O reveal só é ativado quando há `IntersectionObserver` **e** não há reduced motion (classe `.reveal-ready` no `<html>` antes do primeiro paint). Sem isso, tudo fica visível.
- Novas animações: adicione o bloco `@media (prefers-reduced-motion: reduce)` desligando-as.

---

## 14. Responsividade

Mobile-first não é estrito; layouts são definidos para desktop e colapsam com `max-width`:

| Breakpoint | Mudança |
|---|---|
| `960px` | Home: sidebar desce para baixo do conteúdo e deixa de ser sticky |
| `860px` | Books: topo vira uma coluna |
| `520px` | Skills: 1 coluna |
| `480px` | Avatar 96px |
| `480px` | Ícones do nav somem; texto e gap do nav menores |

- Grids de cards preferem `repeat(auto-fit|auto-fill, minmax(Xrem, 1fr))` — dispensam breakpoints.
- Use `minmax(0, 1fr)` em colunas de grid com texto para evitar overflow.
- Tamanhos fluidos com `clamp()` (veja `h2` e hero `h1`).

---

## 15. Acessibilidade

- Link "Skip to content" e `<main id="main">` já fornecidos por `Base`.
- `:focus-visible` global: outline 2px `--focus`, offset 2px. Não remova outlines.
- Nav ativo marcado com `aria-current="page"`.
- Ícones decorativos com `aria-hidden="true"`; imagens decorativas com `alt=""`.
- Seções nomeadas: `aria-labelledby` apontando para o `h2` (ver Books e sidebar da Home).
- Uma única `h1` por página; use `level` nos cards para manter a hierarquia.
- Contraste: texto sempre em `--text`, `--muted`, `--color-light`, `--color-secondary` ou `--accent-text`. **Nunca** `--color-primary` ou `--color-accent` como cor de texto pequeno.
- Datas em `<time datetime="ISO">`.
- Componentes interativos com teclado (o carrossel aceita ← →) e `aria-roledescription` adequados.

---

## 16. Conteúdo e dados

- **Posts:** `src/content/blog/<slug>.md` com frontmatter `title`, `description`, `date`, `tags` (≥1, valores de `TAGS` em `src/content.config.ts`), `draft`. URL = `/blog/<slug>/`.
- **Tags:** lista fechada em `TAGS`; URL da tag gerada por `slugify()` em `consts.ts`.
- **Livros:** `src/data/books.yaml` (`status: read | reading | to-read`). Capas em `src/assets/covers/<id>.jpg`, baixadas por `npm run covers`.
- **Dados do site:** `SITE`, `NAV`, `LINKS` em `src/consts.ts`. Nunca escreva nome, links sociais ou itens de menu "hard-coded" numa página.
- **Datas:** formate com `formatDate()` (`en-US`, UTC, ex. "Dec 14, 2026").
- **Nova coleção** (ex.: projetos): defina em `content.config.ts` com schema Zod, e crie um helper em `lib.ts` se precisar de filtro/ordenação.

---

## 17. Checklist para uma nova tela

- [ ] Arquivo em `src/pages/` envolvido por `<Base title description [wide]>`.
- [ ] Largura correta: leitura → padrão; grids/dashboards → `wide`.
- [ ] Cabeçalho padrão: `.eyebrow` + `h1` + `p.muted`.
- [ ] Se for seção principal, adicionada ao `NAV` em `consts.ts` com ícone `lucide:*`.
- [ ] Reaproveita componentes existentes (`NeonCard`, `GlassCard`, `BookCard`, `PostList`, `Carousel`, `.tag`) antes de criar um novo.
- [ ] Cores apenas por tokens; variações com `color-mix()`.
- [ ] Raios, tamanhos de fonte e espaçamentos da escala deste documento.
- [ ] Ícones com `astro-icon`, `aria-hidden`, dentro de `.with-icon`.
- [ ] Grids com `auto-fit/auto-fill + minmax` ou breakpoints da tabela do [§14](#14-responsividade).
- [ ] `data-reveal` nos blocos principais (opcional, consistente com a Home).
- [ ] Animações novas com fallback de reduced motion; JS com fallback sem JS.
- [ ] Imagens via `astro:assets` com `alt`.
- [ ] Testado em `npm run dev` em desktop e ≤ 420px; `npm run build` sem erros.
