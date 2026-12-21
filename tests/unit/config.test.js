/**
 * What config.js offers for a run: the longest Simulation Period, 50 years at any market count,
 * and a market count its batches divide.
 */
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../helpers/loadConfig.js';

describe('config.js run size', () => {
    const { DEFAULT_INPUTS, UI_CONSTANTS } = loadConfig();

    it('offers periods up to 50 years, the default within them', () => {
        expect(DEFAULT_INPUTS.MAX_LOAN_PERIOD).toBe(50);
        expect(DEFAULT_INPUTS.LOAN_PERIOD).toBeLessThanOrEqual(50);
    });

    it('runs 200,000 markets in 200 batches of 1,000', () => {
        expect(UI_CONSTANTS.SIMULATION_COUNT).toBe(200000);
        expect(UI_CONSTANTS.SIMULATION_COUNT / UI_CONSTANTS.MARKETS_PER_BATCH).toBe(200);
    });
});
