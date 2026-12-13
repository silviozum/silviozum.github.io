// Downloads missing book covers from Open Library into src/assets/covers/<id>.jpg.
// Covers are committed to the repo, so the site never fetches them at request/build time.
// Runs automatically before `dev` and `build`; it only touches books without a local cover.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { parse } from 'yaml';

const DIR = new URL('../src/assets/covers/', import.meta.url);
const books = parse(await readFile(new URL('../src/data/books.yaml', import.meta.url), 'utf8')) ?? [];
const existing = new Set((await readdir(DIR)).map((f) => f.replace(/\.[^.]+$/, '')));

const missing = books.filter((b) => b.isbn && !b.cover && !existing.has(b.id));
if (missing.length === 0) process.exit(0);

await Promise.all(missing.map(async (b) => {
  const url = `https://covers.openlibrary.org/b/isbn/${b.isbn}-L.jpg?default=false`;
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new Error('empty image');
    await writeFile(new URL(`${b.id}.jpg`, DIR), buf);
    console.log(`[covers] saved ${b.id}.jpg`);
  } catch (e) {
    console.warn(`[covers] no cover for "${b.title}" (${e.message}) — the card will show a placeholder`);
  }
}));
