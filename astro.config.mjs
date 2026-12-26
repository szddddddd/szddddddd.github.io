import { defineConfig } from 'astro/config';
import { writeFile } from 'node:fs/promises';
import { preparePreviews } from './scripts/prepare-previews.mjs';
import { site } from './src/config/site.ts';

export default defineConfig({
  site: site.url,
  output: 'static',
  devToolbar: { enabled: false },
  vite: {
    build: {
      rollupOptions: {
        output: {
          onlyExplicitManualChunks: true,
          manualChunks(id) {
            // The home illustration is a dynamic import. Cache the engine
            // independently so changes to the village only reload the art.
            if (id.endsWith('/three/build/three.core.js')) return 'three-core';
            if (id.endsWith('/three/build/three.module.js')) return 'three-renderer';
          },
        },
      },
    },
  },
  integrations: [{
    name: 'research-figure-previews',
    hooks: {
      'astro:config:setup': async ({ command }) => {
        if (command === 'build' || command === 'dev') await preparePreviews();
      },
    },
  }, {
    name: 'canonical-sitemap',
    hooks: {
      'astro:build:done': async ({ pages, dir }) => {
        const urls = pages
          .map(({ pathname }) => pathname.replace(/^\/+|\/+$/g,''))
          .filter(path => !/^404(\.html)?$/.test(path))
          .map(path => new URL(path ? '/' + path + '/' : '/', site.url).href)
          .sort();
        const items = urls.map(url => '  <url><loc>' + url.replaceAll('&','&amp;') + '</loc></url>');
        const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...items, '</urlset>', ''].join('\n');
        await writeFile(new URL('sitemap.xml',dir),sitemap);
        await writeFile(new URL('robots.txt',dir),'User-agent: *\nAllow: /\n\nSitemap: ' + site.url + '/sitemap.xml\n');
      },
    },
  }],
});
