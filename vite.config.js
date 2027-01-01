// The dev server's config (npm run dev). Vitest reads vitest.config.js instead, never this file.
import { defineConfig } from 'vite';

export default defineConfig({
    // Generated files go under temp/ (docs/DEVELOPMENT.md, Generated files).
    cacheDir: 'temp/cache/vite'
});
