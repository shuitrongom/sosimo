import {defineConfig} from 'astro/config'
import sitemap from '@astrojs/sitemap'

// Sitio 100 % estático: se genera una vez y se sirve desde la red global de Cloudflare.
// Cada vez que el cliente publica un cambio en el panel, se vuelve a generar automáticamente.
export default defineConfig({
  site: process.env.SITE_URL || 'https://www.sosimosm.com',
  output: 'static',
  integrations: [sitemap()],
  build: {inlineStylesheets: 'auto'},
  vite: {build: {chunkSizeWarningLimit: 1200}},
})
