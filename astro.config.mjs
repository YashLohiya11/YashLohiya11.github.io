// @ts-check
import { defineConfig } from 'astro/config';

// Hosted on GitHub Pages from the repository YashLohiya11.github.io.
export default defineConfig({
  site: 'https://yashlohiya11.github.io',
  // Fetch a page in the background as soon as a link is hovered or tapped,
  // so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
