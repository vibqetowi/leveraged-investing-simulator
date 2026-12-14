/**
 * The longest Simulation Period config.js derives from the run count and the WASM buffers
 * (requiredBufferValues, deriveMaxSimulationYears). config.js is a classic browser script,
 * so it runs here in a vm context, where its function declarations become globals.
 *
 * Every expected value is worked by hand from the layout: the larger header (stats', 10
 * values) plus a leveraged level's 2 recorded states × scenarios × (years × 12 + 1) and one
 * final DCA twin per scenario; the buffers hold 24,000,000 values.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

let config = null;

beforeAll(() => {
    config = {};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8'), config);
});

describe('config.js longest Simulation Period', () => {
    it('sizes a run by a level\'s tensor, its twins and stats\' header', () => {
        // 99 years at 10,000 runs: 10 + 2 × 10,000 × 1,189 + 10,000 = 23,790,010.
        expect(config.requiredBufferValues(99)).toBe(23790010);
    });

    it('is 99 years at 10,000 runs', () => {
        // 99 years need 23,790,010 values; 100 years, 10 + 2 × 10,000 × 1,201 + 10,000 = 24,030,010.
        expect(config.deriveMaxSimulationYears()).toBe(99);
        expect(config.DEFAULT_INPUTS.MAX_LOAN_PERIOD).toBe(99);
    });

    it('follows the run count', () => {
        // 20,000 runs: 49 years need 10 + 2 × 20,000 × 589 + 20,000 = 23,580,010 values;
        // 50 years, 10 + 2 × 20,000 × 601 + 20,000 = 24,060,010.
        expect(config.deriveMaxSimulationYears(20000)).toBe(49);
    });

    it('raises on a run count that isn\'t a positive whole number', () => {
        expect(() => config.deriveMaxSimulationYears(0))
            .toThrow('The simulation count must be a positive whole number, not 0');
    });
});
