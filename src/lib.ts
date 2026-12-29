import { getCollection } from 'astro:content';

export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getWeeklies() {
  const editions = await getCollection('weekly', ({ data }) => import.meta.env.DEV || !data.draft);
  return editions.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
