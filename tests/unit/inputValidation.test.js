import { describe, it, expect, beforeEach } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

const VALIDATED_FIELD_IDS = ['loanPeriod', 'assetValue', 'monthlyBudget', 'primeRate', 'spreadRate', 'growth', 'vol', 'marginCall', 'minEquityToBorrow', 'inflationRate', 'crashFrequency', 'typicalCrash', 'severeCrash'];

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

    // One crash a month at most (1 / 12 = 0.0833 years), each below 100%, and the severe one no
    // smaller than the typical one. A refusal names the input at fault.
    it.each([
        ['0', 'years', '5', '15', 'once a month'],
        ['0.08', 'years', '5', '15', 'once a month'],
        ['0.09', 'years', '5', '15', null],
        ['0.9', 'months', '5', '15', 'once a month'],
        ['1', 'months', '5', '15', null],
        ['5', 'years', '99.9', '99.9', null],
        ['5', 'years', '5', '100', 'smaller than 100%'],
        ['5', 'years', '100', '100', 'smaller than 100%'],
        ['5', 'years', '15', '14.9', 'Severe Crash Size'],
        ['5', 'years', '15', '15', null],
        ['5', 'years', '15', '15.1', null],
        ['5', 'years', '0', '15', null]
    ])('with a crash every %s %s, %s% typical and %s% severe, refuses with: %s', async (frequency, unit, typical, severe, refusal) => {
        document.getElementById('crashFrequency').value = frequency;
        document.getElementById('crashFrequencyUnit').value = unit;
        document.getElementById('typicalCrash').value = typical;
        document.getElementById('severeCrash').value = severe;
        document.getElementById('calculateBtn').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(app.runSimulationWithAdapter).toHaveBeenCalledTimes(refusal ? 0 : 1);
        expect(app.alertSpy).toHaveBeenCalledTimes(refusal ? 1 : 0);
        if (refusal) expect(app.alertSpy.mock.calls[0][0]).toContain(refusal);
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
