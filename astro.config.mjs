// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://saimangipudi.dev',
  trailingSlash: 'ignore',
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  image: { responsiveStyles: true },
  markdown: {
    shikiConfig: { theme: 'gruvbox-dark-medium', wrap: false },
  },
});
