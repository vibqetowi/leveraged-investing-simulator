import { describe, it, expect, beforeEach } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

const LOCKED_INPUT_IDS = ['growth', 'vol', 'marginCall', 'primeRate', 'spreadRate', 'inflationRate'];
const LOCKED_SELECT_IDS = ['oscillatorSelect', 'tailModelSelect'];

describe('Standard vs Custom mode field locking', () => {
    beforeEach(async () => {
        await loadApp();
    });

    it('locks standard-mode inputs as readOnly and selects as disabled by default', () => {
        for (const id of LOCKED_INPUT_IDS) {
            const el = document.getElementById(id);
            expect(el.readOnly, `${id} should be readOnly in standard mode`).toBe(true);
            expect(el.disabled, `${id} should not be disabled in standard mode`).toBe(false);
        }
        for (const id of LOCKED_SELECT_IDS) {
            expect(document.getElementById(id).disabled, `${id} should be disabled in standard mode`).toBe(true);
        }
        expect(document.getElementById('loanAmount').readOnly).toBe(true);
    });

    it('unlocks all fields when switching to Custom Mode', () => {
        document.getElementById('customMode').click();

        for (const id of LOCKED_INPUT_IDS) {
            expect(document.getElementById(id).readOnly, `${id} should be editable in custom mode`).toBe(false);
        }
        for (const id of LOCKED_SELECT_IDS) {
            expect(document.getElementById(id).disabled, `${id} should be enabled in custom mode`).toBe(false);
        }
        expect(document.getElementById('loanAmount').readOnly).toBe(false);
    });

    it('re-locks fields and restores standard defaults when switching back to Standard Mode', () => {
        document.getElementById('customMode').click();
        document.getElementById('growth').value = '99';
        document.getElementById('standardMode').click();

        expect(document.getElementById('growth').readOnly).toBe(true);
        expect(document.getElementById('growth').value).toBe(String(window.STANDARD_MODE_DEFAULTS.GROWTH_RATE));
        expect(document.getElementById('vol').value).toBe(String(window.STANDARD_MODE_DEFAULTS.VOLATILITY));
        expect(document.getElementById('marginCall').value).toBe(String(window.STANDARD_MODE_DEFAULTS.MARGIN_CALL_LTV));
        expect(document.getElementById('primeRate').value).toBe(String(window.STANDARD_MODE_DEFAULTS.PRIME_RATE));
        expect(document.getElementById('spreadRate').value).toBe(String(window.STANDARD_MODE_DEFAULTS.SPREAD_RATE));
        expect(document.getElementById('inflationRate').value).toBe(String(window.STANDARD_MODE_DEFAULTS.INFLATION_RATE));
        expect(document.getElementById('oscillatorSelect').value).toBe('gbm');
        expect(document.getElementById('tailModelSelect').value).toBe('merton');
    });

    // readOnly doesn't stop a slider from moving: only disabled locks it.
    it('has a slider for the max purchasing LTV: locked at 40% in standard mode, 0 to 99% by 0.1 in custom mode', () => {
        const ltvSlider = document.getElementById('ltvSlider');
        expect(ltvSlider.type).toBe('range');
        expect(Number(ltvSlider.max)).toBe(40);
        expect(Number(ltvSlider.value)).toBe(40);
        expect(ltvSlider.disabled).toBe(true);
        document.getElementById('customMode').click();
        expect(Number(ltvSlider.min)).toBe(0);
        expect(Number(ltvSlider.max)).toBe(99);
        expect(ltvSlider.step).toBe('0.1');
        expect(ltvSlider.disabled).toBe(false);
        document.getElementById('standardMode').click();
        expect(ltvSlider.disabled).toBe(true);
    });

    it('labels the max purchasing LTV with its leverage', () => {
        const display = document.getElementById('ltvDisplay');
        expect(display.textContent).toBe('40.0% / 1.7x leverage');
        document.getElementById('customMode').click();
        const ltvSlider = document.getElementById('ltvSlider');
        ltvSlider.value = '98';
        ltvSlider.dispatchEvent(new Event('input', { bubbles: true }));
        expect(display.textContent).toBe('98.0% / 50x leverage');
    });

    it('clamps the LTV slider down to the standard-mode max when switching back from a higher custom value', () => {
        document.getElementById('customMode').click();
        const ltvSlider = document.getElementById('ltvSlider');
        ltvSlider.value = '60';
        ltvSlider.dispatchEvent(new Event('input', { bubbles: true }));

        document.getElementById('standardMode').click();

        expect(Number(ltvSlider.value)).toBe(window.STANDARD_MODE_DEFAULTS.MAX_LTV);
    });

    it('opens the minimum equity to borrow at $5,000, editable in both modes and kept across a switch', () => {
        const input = document.getElementById('minEquityToBorrow');
        expect(input.value).toBe('5000');
        expect(input.readOnly).toBe(false);
        expect(document.getElementById('min-equity-to-borrow-tooltip').textContent).toBe('$5,000');
        input.value = '2000';
        document.getElementById('customMode').click();
        expect(input.readOnly).toBe(false);
        document.getElementById('standardMode').click();
        expect(input.readOnly).toBe(false);
        expect(input.value).toBe('2000');
    });

});
