import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import rehypeSanitize from 'rehype-sanitize';

const site = process.env.PAGES_SITE_URL;
const base = (process.env.PAGES_BASE_PATH ?? '').replace(/\/$/, '') || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  markdown: {
    processor: unified({ rehypePlugins: [rehypeSanitize] }),
  },
});
