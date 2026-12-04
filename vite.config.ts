import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

// El Worker (worker/index.js, ver wrangler.jsonc) se ejecuta en workerd también en desarrollo:
// `npm run dev` sirve la app con Próximamente, /access, /api y los metadatos SEO igual que en producción.
export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
});
