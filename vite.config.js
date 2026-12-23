import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
export default defineConfig({
  appType: 'mpa',
  preview: { host: true, port: 5199, strictPort: true }, // open to phones and laptops on the same WiFi
  build: { target: 'es2022', chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', 'gallery.html', 'about.html', '404.html', ...readdirSync('work').filter((f) => f.endsWith('.html')).map((f) => 'work/' + f)] } },
});
