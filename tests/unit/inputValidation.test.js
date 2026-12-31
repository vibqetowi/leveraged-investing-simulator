import { describe, it, expect, beforeEach } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

const VALIDATED_FIELD_IDS = ['loanPeriod', 'assetValue', 'monthlyBudget', 'primeRate', 'spreadRate', 'growth', 'vol', 'marginCall', 'minEquityToBorrow', 'inflationRate', 'mertonJumpLambda', 'mertonJumpSigma'];

describe('Calculate input validation', () => {
    let app;

    beforeEach(async () => {
        app = await loadApp();
        document.getElementById('customMode').click();
    });

    it.each(VALIDATED_FIELD_IDS)('blocks calculation when %s is negative', async (id) => {
        document.getElementById(id).value = '-1';
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.alertSpy).toHaveBeenCalledTimes(1);
        expect(app.alertSpy.mock.calls[0][0]).toContain('valid non-negative number');
        expect(app.runSimulationWithAdapter).not.toHaveBeenCalled();
    });

    it.each(VALIDATED_FIELD_IDS)('blocks calculation when %s is not a number', async (id) => {
        document.getElementById(id).value = 'abc';
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.alertSpy).toHaveBeenCalledTimes(1);
        expect(app.runSimulationWithAdapter).not.toHaveBeenCalled();
    });

    // A jump's mean log-return is negative for a crash: only a value that isn't a number is refused.
    it.each([
        ['-0.5', true],
        ['0.5', true],
        ['', false]
    ])('with a mean jump size of "%s", lets the run through: %s', async (value, runs) => {
        document.getElementById('mertonJumpMu').value = value;
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.runSimulationWithAdapter).toHaveBeenCalledTimes(runs ? 1 : 0);
        expect(app.alertSpy).toHaveBeenCalledTimes(runs ? 0 : 1);
    });

    // The longest period is 50 years (config.js SIMULATION_YEARS_LIMIT).
    it('blocks a Simulation Period above 50 years, and says so', async () => {
        for (const id of VALIDATED_FIELD_IDS) {
            document.getElementById(id).value = '10';
        }
        document.getElementById('loanPeriod').value = '51';
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.alertSpy).toHaveBeenCalledTimes(1);
        expect(app.alertSpy.mock.calls[0][0]).toContain('at most 50 years');
        expect(app.runSimulationWithAdapter).not.toHaveBeenCalled();
    });

    it('allows a Simulation Period of exactly 50 years', async () => {
        for (const id of VALIDATED_FIELD_IDS) {
            document.getElementById(id).value = '10';
        }
        document.getElementById('loanPeriod').value = '50';
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.alertSpy).not.toHaveBeenCalled();
        expect(app.runSimulationWithAdapter).toHaveBeenCalledTimes(1);
    });

    it('sets the Simulation Period input\'s max to 50', () => {
        expect(document.getElementById('loanPeriod').max).toBe('50');
    });

    it('allows calculation to proceed when all validated fields are valid', async () => {
        for (const id of VALIDATED_FIELD_IDS) {
            document.getElementById(id).value = '10';
        }
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.alertSpy).not.toHaveBeenCalled();
        expect(app.runSimulationWithAdapter).toHaveBeenCalledTimes(1);
    });
});
