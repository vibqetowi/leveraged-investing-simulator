/**
 * What the repo's tools generate goes under temp/ (docs/DEVELOPMENT.md, Generated files): each
 * tool's cache is set there, and nothing is left at the places the tools write to by default.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import viteConfig from '../../vite.config.js';
import vitestConfig from '../../vitest.config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

describe('generated files', () => {
    it('keeps the caches of Vite and Vitest under temp/cache/, apart', () => {
        expect(viteConfig.cacheDir).toBe('temp/cache/vite');
        expect(vitestConfig.cacheDir).toBe('temp/cache/vitest');
    });

    it.each([
        'node_modules/.vite',
        'vitest-report.json',
        'vitest-summary.json',
        'coverage'
    ])('leaves no %s outside temp/', (location) => {
        expect(fs.existsSync(path.join(ROOT, location))).toBe(false);
    });
});
