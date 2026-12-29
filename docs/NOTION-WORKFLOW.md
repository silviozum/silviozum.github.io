# Fluxo de artigos: Notion → Astro

Os artigos do blog são escritos e editados no **Notion** e depois **espelhados manualmente** (pelo Claude) para
`src/content/blog/` neste repositório. O Notion é onde o texto é rascunhado; o Astro é onde ele é publicado.

> Guia visual do site (cores, componentes, layout do artigo): [FRONTEND.md](FRONTEND.md).

---

## 1. Visão geral

```
┌──────────────────┐   ┌────────────────────┐   ┌────────────────────┐   ┌──────────────┐
│ 1. Claude cria   │ → │ 2. Silvio edita    │ → │ 3. Claude converte │ → │ 4. Revisão e │
│ protótipo no     │   │ manualmente no     │   │ a página para      │   │ publicação   │
│ Notion           │   │ Notion             │   │ .md no Astro       │   │ (push)       │
└──────────────────┘   └────────────────────┘   └────────────────────┘   └──────────────┘
   status: prototipo      status: revisao          status: pronto           status: publicado
```

- **Fonte da verdade:** o Notion, até o artigo ser publicado. Depois da publicação, qualquer correção deve ser
  feita **no Notion primeiro** e reconvertida, para os dois lados não divergirem.
- **Direção única:** Notion → Astro. Não editar o `.md` direto sem refletir a mudança no Notion.
  (Exceção: os 2 artigos iniciais, que foram criados no Astro e copiados para o Notion em dezembro/26.)

---

## 2. Estrutura no Notion

```
myBlog                                   ← página raiz (privada)
├── Modelo de artigo                     ← template para novos artigos
├── dezembro/26                          ← uma página por mês: "<mês por extenso>/<aa>"
│   ├── Prompt evaluation: treat your prompts like code
│   └── Claude's Batch API: half the cost for work that can wait
└── janeiro/27
    └── …
```

| Regra | Detalhe |
|---|---|
| Nome do mês | Minúsculo, em português, ano com 2 dígitos: `dezembro/26`, `janeiro/27`, `março/27` |
| Onde o artigo vai | No mês do campo `date` do frontmatter (data de publicação) |
| Mês inexistente | Claude cria a página do mês dentro de `myBlog` antes de criar o artigo |
| Título da página | Igual ao `title` do frontmatter |
| Ícone | Um emoji que represente o tema (opcional) |

> O Notion não permite criar *workspaces* via integração; `myBlog` é uma página raiz privada que funciona como o espaço do blog.
> Para encontrá-la, o Claude busca por "myBlog" no Notion.

---

## 3. Anatomia de uma página de artigo

Toda página de artigo segue exatamente esta ordem (igual ao **Modelo de artigo**):

1. **Callout de controle** (cinza, ícone 🧭)
   `Arquivo no Astro: src/content/blog/<slug>.md · Status: <status>`
2. **Bloco de código `yaml`** com o frontmatter do Astro, incluindo as linhas `---`.
3. **Divisor** (`---`) separando metadados do conteúdo.
4. **Corpo do artigo**: parágrafo de abertura, seções `##`/`###`, código, tabelas, takeaways.

Exemplo do bloco de frontmatter:

```yaml
---
title: "Claude's Batch API: half the cost for work that can wait"
description: "When to swap synchronous calls for the Message Batches API…"
date: 2026-12-14
tags: ["AI", "Back-end", "Architecture"]
draft: true      # opcional; remova (ou false) para publicar
---
```

- `tags` só aceita valores de `TAGS` em `src/content.config.ts`:
  `Platform Engineering`, `Front-end`, `Back-end`, `Microservices`, `Architecture`, `DevOps`, `Databases`, `AI`.
  Tag nova precisa ser adicionada lá antes da conversão (senão o build falha).
- O **slug** (nome do arquivo e URL `/blog/<slug>/`) fica no callout, não no frontmatter. Use kebab-case curto em inglês.

### Status

| Status | Quem | Significado |
|---|---|---|
| `prototipo` | Claude | Rascunho inicial criado pelo Claude |
| `revisao` | Silvio | Em edição manual no Notion |
| `pronto` | Silvio | Liberado para conversão |
| `publicado` | Claude | Convertido para o Astro e no ar |

O Claude só converte artigos com status `pronto` (ou quando pedido explicitamente).

---

## 4. Etapa 1 — Claude cria o protótipo no Notion

Pedido típico: *"crie um protótipo de artigo sobre X no myBlog"*.

O Claude:

1. Localiza `myBlog` e a página do mês corrente (cria se não existir).
2. Cria a página do artigo seguindo a [anatomia](#3-anatomia-de-uma-página-de-artigo), com status `prototipo` e `draft: true`.
3. Escreve no tom dos artigos existentes: inglês, primeira pessoa, parágrafos curtos, exemplos práticos,
   tabelas para comparações, seção final **Takeaways** ou uma pergunta-guia.
4. Devolve o link da página.

## 5. Etapa 2 — Edição manual no Notion

Livre, respeitando os [blocos suportados](#7-blocos-suportados-e-mapeamento). Ao terminar, mude o status para `pronto`.

Dicas:

- Para quebrar linha sem novo parágrafo: `Shift + Enter`.
- Para código, sempre use o bloco **Code** (`/code`) e **selecione a linguagem** no canto do bloco.
- Links para outros artigos do blog: use a URL completa (`https://silviozum.github.io/blog/<slug>/`).
- Evite blocos sem equivalente no Markdown (ver [§7.3](#73-blocos-a-evitar)).

## 6. Etapa 3 — Claude converte para o Astro

Pedido típico: *"passe o artigo <título> do Notion para o Astro"*.

Passo a passo que o Claude executa:

1. **Buscar** a página no Notion (`notion-fetch`) e conferir status `pronto`.
2. **Frontmatter:** copiar o conteúdo do bloco `yaml` como topo do arquivo. Remover `draft: true` se for publicar.
3. **Slug:** ler do callout → criar/atualizar `src/content/blog/<slug>.md`.
4. **Descartar** o callout de controle e o primeiro divisor (são só do Notion).
5. **Converter o corpo** seguindo a tabela do [§7](#7-blocos-suportados-e-mapeamento).
6. **Links internos:** `https://silviozum.github.io/blog/<slug>/` → `/blog/<slug>/`.
7. **Formatar o Markdown:** quebrar parágrafos longos em ~100 colunas (como nos arquivos atuais), uma linha em branco entre blocos.
8. **Validar:** `npm run build` (schema do frontmatter, tags válidas) e abrir `/blog/<slug>/` no `npm run dev` para checar código, tabelas e links.
9. **Atualizar o Notion:** status → `publicado` (e `draft` removido do bloco yaml, se for o caso).
10. Commit/push só quando o Silvio pedir.

---

## 7. Blocos suportados e mapeamento

O MCP do Notion devolve o conteúdo em *Notion-flavored Markdown*, que usa algumas tags HTML. A conversão para o
Markdown do Astro é:

### 7.1 Texto e estrutura

| No Notion (como chega no fetch) | No `.md` do Astro |
|---|---|
| Heading 2 / 3 (`##`, `###`) | `##`, `###` — **nunca** `#` (o `h1` vem do `title`) |
| `<b>texto</b>` | `**texto**` |
| `<i>texto</i>` | `*texto*` |
| `<s>texto</s>` | `~~texto~~` |
| `<code>x</code>` / `` `x` `` | `` `x` `` |
| `<br />` (Shift+Enter) | quebra de linha simples (nova linha no mesmo parágrafo) |
| Listas `-` e `1.` | iguais |
| Tabela (pipe) | igual; tabelas `<table>` coloridas → converter para pipe |
| Quote | `> texto` (vira blockquote com borda `--color-secondary`) |
| Divisor `---` (no corpo) | `---` (vira `<hr>`) |
| Link externo `[t](url)` | igual |
| Link para artigo do blog | caminho relativo `/blog/<slug>/` |
| Imagem | baixar para `public/img/blog/<slug>/` e referenciar `/img/blog/<slug>/arquivo.png` (URLs do Notion expiram) |
| Callout no corpo | `> **Nota:** texto` (não existe componente de callout no blog) |
| Emojis | mantidos |

### 7.2 Código — `pre.astro-code` no Astro × bloco Code no Notion

Trechos de código e de Markdown são parte central dos artigos.

**No Astro**, todo bloco cercado (fenced) com linguagem é renderizado no build pelo **Shiki** como
`<pre class="astro-code github-dark">` com highlight embutido (tema `github-dark`, configurado em `astro.config.mjs`).
O estilo do container (borda, raio, padding, fonte `.85rem`) vem do seletor `pre` em `global.css`.
Não escreva `<pre>` em HTML no `.md`: use sempre cercas Markdown.

**No Notion** não existe Astro nem Shiki: o equivalente é o **bloco Code** (`/code`) com a linguagem selecionada.
O Notion faz seu próprio highlight; a linguagem escolhida é o que permite a conversão fiel.

| Notion (bloco Code) | Fetch retorna | Astro (`.md`) | Resultado |
|---|---|---|---|
| Python | ` ```py ` | ` ```python ` | `pre.astro-code` com highlight Python |
| JavaScript / TypeScript | ` ```js ` / ` ```ts ` | ` ```js ` / ` ```ts ` | idem |
| Shell / Bash | ` ```bash ` / ` ```shell ` | ` ```bash ` | idem |
| JSON / YAML | ` ```json ` / ` ```yaml ` | iguais | idem |
| Markdown | ` ```markdown ` | ` ```md ` (com cerca de **4 crases** se o conteúdo tiver ` ``` `) | idem |
| Astro / HTML / CSS | ` ```html ` / ` ```css ` | ` ```astro ` (se for componente Astro), `html`, `css` | idem |
| Plain text | ` ```plain text ` ou sem linguagem | ` ```text ` | sem highlight |

Regras:

1. **Sempre selecionar a linguagem** no Notion. Bloco sem linguagem vira `text` (sem cor).
2. **Conteúdo é copiado byte a byte**: indentação, linhas em branco e tags como `<rubric>` ou `<thinking>`
   dentro do código ficam literais (Shiki escapa o HTML).
3. **Markdown dentro de código** (ex.: exemplo de frontmatter, README): no Notion é só um bloco Code `Markdown`.
   No Astro a cerca externa precisa ter **mais crases que a maior sequência interna**:

   `````md
   ````md
   ---
   title: "Post"
   ---

   ```python
   print("hi")
   ```
   ````
   `````

4. **Código inline** (`` `custom_id` ``) continua inline nos dois lados; no Astro vira `code` com fundo
   `--primary-soft` e cor `--color-light`.
5. Diff, comandos de terminal e saída de logs: use `diff`, `bash` e `text` respectivamente.
6. Comentários explicativos ficam **dentro** do código (`# …`) ou em parágrafo logo antes; não use legenda de bloco
   (o Notion permite caption em bloco Code, mas ela é descartada na conversão).

### 7.3 Blocos a evitar

Não têm equivalente no blog e serão descartados ou achatados na conversão:

- Toggles (o conteúdo vira texto normal), colunas, abas
- Databases, embeds, bookmarks, PDFs, arquivos
- Menções a pessoas/páginas do Notion e datas como menção (`@hoje`)
- Cores de texto/fundo e sublinhado
- Equações (`$…$`) — o blog não tem KaTeX configurado
- Headings `#` (Heading 1) e toggle headings

---

## 8. Checklist de conversão

- [ ] Status no Notion é `pronto`.
- [ ] Frontmatter válido: `title`, `description`, `date` (YYYY-MM-DD), `tags` ⊂ `TAGS`, `draft` ajustado.
- [ ] Arquivo `src/content/blog/<slug>.md` com o slug do callout.
- [ ] Callout de controle e divisor inicial removidos.
- [ ] `<b>`, `<i>`, `<br />`, `<code>` convertidos para Markdown.
- [ ] Blocos de código com linguagem correta (`py` → `python`, etc.) e cercas com crases suficientes.
- [ ] Links internos relativos (`/blog/<slug>/`).
- [ ] Imagens baixadas para `public/img/blog/<slug>/`.
- [ ] Sem `#` (h1) no corpo.
- [ ] `npm run build` sem erros; página conferida no `npm run dev`.
- [ ] Status no Notion atualizado para `publicado`.
