/**
 * The longest Simulation Period config.js derives from the run counts and the WASM buffers
 * (requiredBufferValues, deriveMaxSimulationYears). config.js is a classic browser script,
 * so it runs here in a vm context, where its function declarations become globals.
 *
 * Every expected value is worked by hand from the layout: the larger header (stats', 11
 * values) plus 2 recorded states × scenarios × (years × 12 + 1), and for a leveraged
 * strategy one final DCA twin per scenario; the buffers hold 24,000,000 values.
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
    it('sizes a run by its larger tensor and stats\' header', () => {
        // 49 years: the benchmark's 2 × 20,000 × 589 = 23,560,000 beats a level's
        // 2 × 10,000 × 589 + 10,000 = 11,790,000; plus 11.
        expect(config.requiredBufferValues(49)).toBe(23560011);
    });

    it('is 49 years at 20,000 and 10,000 runs', () => {
        // 49 years need 23,560,011 values; 50 years, 11 + 2 × 20,000 × 601 = 24,040,011.
        expect(config.deriveMaxSimulationYears()).toBe(49);
        expect(config.DEFAULT_INPUTS.MAX_LOAN_PERIOD).toBe(49);
    });

    it('halves when the benchmark\'s count doubles', () => {
        // 24 years: 11 + 2 × 40,000 × 289 = 23,120,011 fit; 25 years: 11 + 2 × 40,000 × 301 =
        // 24,080,011 don't.
        expect(config.deriveMaxSimulationYears({ BASE_CASE_SIMULATIONS: 40000, SIMULATION_COUNT: 10000 })).toBe(24);
    });

    it('follows the levels\' count when it is the larger', () => {
        // 1,000 benchmark runs and 20,000 per level: 49 years need 11 + 2 × 20,000 × 589 + 20,000
        // = 23,580,011 values; 50 years, 11 + 2 × 20,000 × 601 + 20,000 = 24,060,011.
        expect(config.deriveMaxSimulationYears({ BASE_CASE_SIMULATIONS: 1000, SIMULATION_COUNT: 20000 })).toBe(49);
    });

    it('raises on a run count that isn\'t a positive whole number', () => {
        expect(() => config.deriveMaxSimulationYears({ BASE_CASE_SIMULATIONS: 0, SIMULATION_COUNT: 10000 }))
            .toThrow('A simulation count must be a positive whole number, not 0');
    });
});
