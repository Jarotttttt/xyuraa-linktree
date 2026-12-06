import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { seoFallback } from './plugins/seoFallback';

export default defineConfig(({ mode }) => {
  // SITE_URL (mis. https://xyuraa.dev) dipakai untuk og:image, canonical, dan sitemap.
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), seoFallback(env.SITE_URL ?? '')],
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  };
});
