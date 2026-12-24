// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';

// Hosted on GitHub Pages from the repository YashLohiya11.github.io.
export default defineConfig({
  site: 'https://yashlohiya11.github.io',
  // MDX lets the project pages include figures. React Bits components run on
  // Preact (compat mode): same React code, a fraction of the download.
  integrations: [mdx(), preact({ compat: true })],
  // Code colours come from the --astro-code-* variables in base.css.
  markdown: { shikiConfig: { theme: 'css-variables' } },
  // Fetch a page in the background as soon as a link is hovered or tapped,
  // so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
