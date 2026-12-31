/**
 * The conversion between the page's crash inputs and Merton's λ, μ and σ (scripts/crashInputs.js).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

describe('crash inputs and Merton\'s parameters', () => {
    beforeAll(async () => {
        await loadApp();
    });

    // λ = 1 / 2 = 0.5. μ = ln 0.8 = −0.223144. σ = (ln 0.8 − ln 0.5) / 1.281552
    // = 0.470004 / 1.281552 = 0.366746.
    it('turns a crash every 2 years, 20% typical and 50% severe, into λ, μ and σ', () => {
        const params = window.getMertonParams({
            crashFrequency: 2, crashFrequencyUnit: 'years', typicalCrash: 20, severeCrash: 50
        });
        expect(params.jumpLambda).toBe(0.5);
        expect(params.jumpMu).toBeCloseTo(-0.223144, 5);
        expect(params.jumpSigma).toBeCloseTo(0.366746, 5);
    });

    // Once every 6 months is 12 / 6 = 2 a year; every 6 years, 1 / 6.
    it.each([
        ['months', 2],
        ['years', 1 / 6]
    ])('reads a frequency of 6 in %s', (crashFrequencyUnit, jumpLambda) => {
        const params = window.getMertonParams({
            crashFrequency: 6, crashFrequencyUnit, typicalCrash: 20, severeCrash: 50
        });
        expect(params.jumpLambda).toBeCloseTo(jumpLambda, 12);
    });

    it('gives crashes no spread when the severe one is the typical one', () => {
        const params = window.getMertonParams({
            crashFrequency: 2, crashFrequencyUnit: 'years', typicalCrash: 20, severeCrash: 20
        });
        expect(params.jumpSigma).toBe(0);
    });

    // Standard Mode's fit: 1 / 0.3483 = 2.87 years; 1 − e^−0.07 = 6.76%;
    // 1 − e^(−0.07 − 1.281552 × 0.1924) = 27.14%.
    it('gives the defaults to one decimal: 2.9 years, 6.8% and 27.1%', () => {
        expect(window.getCrashInputs({ JUMP_LAMBDA: 0.3483, JUMP_MU: -0.07, JUMP_SIGMA: 0.1924 })).toEqual({
            crashFrequency: 2.9, crashFrequencyUnit: 'years', typicalCrash: 6.8, severeCrash: 27.1
        });
    });
});
