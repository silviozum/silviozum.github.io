// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';

export default defineConfig({
  site: 'https://silviozum.github.io',
  integrations: [sitemap(), icon()],
  markdown: {
    shikiConfig: { theme: 'github-dark' },
  },
});
