/**
 * The longest Simulation Period config.js allows: 50 years, or fewer when the run count's
 * runs wouldn't fit the WASM buffers (requiredBufferValues, deriveMaxSimulationYears).
 *
 * Every expected value is worked by hand from the layout: the larger header (stats', 10
 * values) plus a leveraged level's 2 recorded states × scenarios × (years × 12 + 1) and one
 * final DCA twin per scenario; the buffers hold 24,000,000 values.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadConfig } from '../helpers/loadConfig.js';

let config = null;

beforeAll(() => {
    config = loadConfig();
});

describe('config.js longest Simulation Period', () => {
    it('sizes a run by a level\'s tensor, its twins and stats\' header', () => {
        // 50 years at 10,000 runs: 10 + 2 × 10,000 × 601 + 10,000 = 12,030,010.
        expect(config.requiredBufferValues(50)).toBe(12030010);
    });

    it('is 50 years at 10,000 runs, though the buffers hold more', () => {
        // 51 years need 10 + 2 × 10,000 × 613 + 10,000 = 12,270,010 values, which fit.
        expect(config.deriveMaxSimulationYears()).toBe(50);
        expect(config.DEFAULT_INPUTS.MAX_LOAN_PERIOD).toBe(50);
    });

    it('is shorter at a run count whose 50 years don\'t fit the buffers', () => {
        // 20,000 runs: 49 years need 10 + 2 × 20,000 × 589 + 20,000 = 23,580,010 values;
        // 50 years, 10 + 2 × 20,000 × 601 + 20,000 = 24,060,010.
        expect(config.deriveMaxSimulationYears(20000)).toBe(49);
    });

    it('raises on a run count that isn\'t a positive whole number', () => {
        expect(() => config.deriveMaxSimulationYears(0))
            .toThrow('The simulation count must be a positive whole number, not 0');
    });
});
