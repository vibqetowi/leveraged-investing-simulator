import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'],
        // Under the full suite the WASM tests' workers compete for the machine, so a page load
        // (tests/helpers/loadApp.js) or a WASM run can take longer than Vitest's defaults.
        testTimeout: 60000,
        hookTimeout: 60000
    }
});
