import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

export const TAGS = [
  'Platform Engineering',
  'Front-end',
  'Back-end',
  'Microservices',
  'Architecture',
  'DevOps',
  'Databases',
  'AI',
] as const;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.enum(TAGS)).min(1),
    draft: z.boolean().default(false),
  }),
});

// Editions of the "Platform Engineer weekly Digest" (see docs/WEEKLY.md). File name = edition date.
const weekly = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/weekly' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const books = defineCollection({
  loader: file('./src/data/books.yaml'),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    publisher: z.string(),
    year: z.number().optional(),
    isbn: z.string().optional(),
    cover: z.string().optional(),
    status: z.enum(['read', 'reading', 'to-read']),
    note: z.string().optional(),
    link: z.string().url().optional(),
  }),
});

export const collections = { blog, weekly, books };
