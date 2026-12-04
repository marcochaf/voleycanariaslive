import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { VitePWA } from 'vite-plugin-pwa';

// El Worker (worker/index.js, ver wrangler.jsonc) se ejecuta en workerd también en desarrollo:
// `npm run dev` sirve la app con Próximamente, /access, /api y los metadatos SEO igual que en producción.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare(),
    // Service worker propio (src/sw.ts) con la lista de ficheros de la compilación. El manifiesto
    // lo sirve el Worker con la marca de cada federación (worker/lib/branding.js); el registro, src/main.tsx
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      manifest: false,
      injectRegister: false,
      injectManifest: { globPatterns: ['index.html', 'assets/*.{js,css}', 'icons/*.{svg,png}'] },
    }),
  ],
});
