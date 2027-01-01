import { defineConfig } from 'vitest/config';

export default defineConfig({
    // Generated files go under temp/ (docs/DEVELOPMENT.md, Generated files).
    cacheDir: 'temp/cache/vitest',
    test: {
        environment: 'node',
        include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'],
        // Under the full suite the WASM tests' workers compete for the machine, so a page load
        // (tests/helpers/loadApp.js) or a WASM run can take longer than Vitest's defaults.
        testTimeout: 60000,
        hookTimeout: 60000
    }
});
