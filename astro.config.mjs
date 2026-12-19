// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://matsulskaya.ru',
  output: 'static',
  // 'preserve' keeps src/pages/privacy.astro -> /privacy.html (an existing indexed URL)
  // and src/pages/<slug>/index.astro -> /<slug>/ for future pages.
  build: {
    format: 'preserve',
  },
  integrations: [
    sitemap({
      // privacy.html is noindex and must not be advertised;
      // /pishchevoe-povedenie/ is an unapproved draft — remove when approved.
      filter: (page) => !page.includes('/privacy') && !page.includes('/pishchevoe-povedenie'),
      // With build.format 'preserve' page URLs come without a trailing slash,
      // but pages live at /slug/ — normalize (files like .html are left alone).
      serialize(item) {
        if (!item.url.endsWith('/') && !/\.\w+$/.test(item.url)) item.url += '/';
        return item;
      },
    }),
  ],
});
