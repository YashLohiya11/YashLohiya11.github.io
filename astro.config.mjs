// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

// Hosted on GitHub Pages from the repository YashLohiya11.github.io.
export default defineConfig({
  site: 'https://yashlohiya11.github.io',
  // React Bits components run on Preact (compat mode): same React code,
  // a fraction of the download. They hydrate lazily as small islands.
  integrations: [preact({ compat: true })],
  // Fetch a page in the background as soon as a link is hovered or tapped,
  // so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
