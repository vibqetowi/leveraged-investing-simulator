/**
 * What config.js offers for a run: the longest Simulation Period, 50 years at any market count,
 * a market count its batches divide, and the market models by provider ID (assembly/math.ts,
 * PROVIDERS).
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

describe('config.js market models', () => {
    const { PROVIDER_ID_MAP, STANDARD_MODE_DEFAULTS } = loadConfig();

    it('maps each pair of dropdown values to its model\'s place in PROVIDERS', () => {
        expect({ ...PROVIDER_ID_MAP }).toEqual({ 'gbm+none': 0, 'gbm+merton': 1 });
    });

    it('runs Standard Mode on the model its own pair maps to', () => {
        const { id, oscillator, tailModel } = STANDARD_MODE_DEFAULTS.SIMULATOR;
        expect(id).toBe(1);
        expect(PROVIDER_ID_MAP[`${oscillator}+${tailModel}`]).toBe(id);
    });
});
