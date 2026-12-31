import { describe, it, expect, beforeEach } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

function fillValidInputs() {
    document.getElementById('customMode').click();
    document.getElementById('loanPeriod').value = '30';
    document.getElementById('assetValue').value = '10000';
    document.getElementById('monthlyBudget').value = '500';
    document.getElementById('primeRate').value = '6';
    document.getElementById('spreadRate').value = '1';
    document.getElementById('growth').value = '10';
    document.getElementById('vol').value = '16.5';
    document.getElementById('marginCall').value = '60';
    document.getElementById('inflationRate').value = '3.5';
}

async function runAndReadInputs(app) {
    document.getElementById('calculateBtn').click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return app.runSimulationWithAdapter.mock.calls[0]?.[0];
}

describe('Custom Mode provider selection', () => {
    let app;

    beforeEach(async () => {
        app = await loadApp();
        fillValidInputs();
    });

    it('resolves GBM with no jumps to provider 0', async () => {
        document.getElementById('tailModelSelect').value = 'none';

        const inputs = await runAndReadInputs(app);

        expect(inputs.providerId).toBe(0);
    });

    it('resolves GBM with Merton jumps to provider 1', async () => {
        document.getElementById('tailModelSelect').value = 'merton';

        const inputs = await runAndReadInputs(app);

        expect(inputs.providerId).toBe(1);
    });

    it('rejects an uncompiled oscillator before calling the adapter', async () => {
        document.getElementById('oscillatorSelect').value = 'garch';

        await runAndReadInputs(app);

        expect(app.runSimulationWithAdapter).not.toHaveBeenCalled();
        expect(app.alertSpy).toHaveBeenCalledTimes(1);
    });
});

describe('The crash inputs', () => {
    const IDS = ['crashFrequency', 'typicalCrash', 'severeCrash'];
    // config.js, MERTON_PARAMS_DEFAULTS.
    const DEFAULTS = { jumpLambda: 0.3483, jumpMu: -0.07, jumpSigma: 0.1924 };
    let app;

    const expectJumps = (inputs, { jumpLambda, jumpMu, jumpSigma }) => {
        expect(inputs.jumpLambda).toBeCloseTo(jumpLambda, 4);
        expect(inputs.jumpMu).toBeCloseTo(jumpMu, 4);
        expect(inputs.jumpSigma).toBeCloseTo(jumpSigma, 4);
    };

    beforeEach(async () => {
        app = await loadApp();
    });

    const isShown = (id) => !document.getElementById(`${id}Group`).classList.contains('is-hidden');
    const type = (values) => IDS.forEach((id, index) => { document.getElementById(id).value = values[index]; });
    const selectTailModel = (value) => {
        const select = document.getElementById('tailModelSelect');
        select.value = value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
    };

    it('are hidden in Standard Mode, which runs at the defaults', async () => {
        expect(IDS.map(isShown)).toEqual([false, false, false]);
        expect(await runAndReadInputs(app)).toMatchObject({ providerId: 1, ...DEFAULTS });
    });

    it('are shown, editable and sent to the run in Custom Mode', async () => {
        fillValidInputs();
        IDS.forEach((id) => {
            expect(isShown(id), id).toBe(true);
            expect(document.getElementById(id).readOnly, id).toBe(false);
        });
        expect(document.getElementById('crashFrequencyUnit').disabled).toBe(false);
        // Worked out in crashInputs.test.js.
        type(['2', '20', '50']);
        expectJumps(await runAndReadInputs(app), { jumpLambda: 0.5, jumpMu: -0.223144, jumpSigma: 0.366746 });
    });

    // 1 / 2.9 = 0.3448; ln(1 − 0.068) = −0.0704; (−0.0704 − ln(1 − 0.271)) / 1.2816 = 0.1917.
    it('open in Custom Mode at 2.9 years, 6.8% and 27.1%, and run at those', async () => {
        fillValidInputs();
        expect(IDS.map((id) => document.getElementById(id).value)).toEqual(['2.9', '6.8', '27.1']);
        expect(document.getElementById('crashFrequencyUnit').value).toBe('years');
        expectJumps(await runAndReadInputs(app), { jumpLambda: 0.34483, jumpMu: -0.07042, jumpSigma: 0.19169 });
    });

    // Once every 6 months is twice a year.
    it('keep the number typed when the unit becomes months, and run at it', async () => {
        fillValidInputs();
        type(['6', '20', '50']);
        const unit = document.getElementById('crashFrequencyUnit');
        unit.value = 'months';
        unit.dispatchEvent(new Event('change', { bubbles: true }));
        expect(document.getElementById('crashFrequency').value).toBe('6');
        expectJumps(await runAndReadInputs(app), { jumpLambda: 2, jumpMu: -0.223144, jumpSigma: 0.366746 });
    });

    it('go back to the defaults in Standard Mode after a visit to Custom Mode', async () => {
        fillValidInputs();
        type(['2', '20', '50']);
        document.getElementById('crashFrequencyUnit').value = 'months';
        document.getElementById('standardMode').click();
        expect(document.getElementById('crashFrequencyUnit').value).toBe('years');
        expect(IDS.map(isShown)).toEqual([false, false, false]);
        expect(await runAndReadInputs(app)).toMatchObject(DEFAULTS);
    });

    it('are hidden without the Merton tail model, where a value left blank blocks nothing', async () => {
        fillValidInputs();
        type(['', '', '']);
        selectTailModel('none');
        expect(IDS.map(isShown)).toEqual([false, false, false]);
        expect(await runAndReadInputs(app)).toMatchObject({ providerId: 0, ...DEFAULTS });
        expect(app.alertSpy).not.toHaveBeenCalled();

        selectTailModel('merton');
        expect(IDS.map(isShown)).toEqual([true, true, true]);
    });

    it('never shows the inputs of the models not built yet', () => {
        fillValidInputs();
        ['garchOmega', 'garchAlpha', 'garchBeta', 'hestonKappa', 'hestonTheta', 'hestonSigmaV', 'hestonRho']
            .forEach((id) => expect(isShown(id), id).toBe(false));
    });
});
