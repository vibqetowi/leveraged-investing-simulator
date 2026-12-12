import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function loadOrchestrator() {
    const source = fs.readFileSync(path.join(ROOT, 'scripts/simulationOrchestrator.js'), 'utf8');
    const context = {
        WebAssembly,
        Worker: class Worker {},
        Float64Array,
        Math,
        Number,
        Promise,
        performance: { now: () => 0 },
        console,
        setTimeout,
        clearTimeout,
        UI_CONSTANTS: { NUM_STRATEGIES: 21 },
        CopywritingHelpers: { getSimulationErrorMessage: (message) => message },
        alert: () => {}
    };
    context.globalThis = context;
    vm.runInNewContext(source, context, {
        filename: path.join(ROOT, 'scripts/simulationOrchestrator.js')
    });
    return context;
}

const leverageOf = (ltvPercent) => 100 / (100 - ltvPercent);

function leverageRatios(steps) {
    return steps.slice(1).map((ltv, i) => leverageOf(ltv) / leverageOf(steps[i]));
}

describe('generateLTVSteps', () => {
    it('runs 0% to 98% (1x to 50x) in 20 steps of the same leverage ratio, 50^(1/20) = 1.21604', () => {
        const steps = loadOrchestrator().generateLTVSteps(98);
        expect(steps).toHaveLength(21);
        expect(steps[0]).toBe(0);
        expect(steps[20]).toBe(98);
        // 1 − 50^(−1/20) = 1 − 0.822340 = 17.766%
        expect(steps[1]).toBeCloseTo(17.766, 2);
        leverageRatios(steps).forEach((ratio) => expect(ratio).toBeCloseTo(1.21604, 4));
    });

    it('runs 0% to 50% (1x to 2x) in 20 steps of ratio 2^(1/20) = 1.03526', () => {
        const steps = loadOrchestrator().generateLTVSteps(50);
        expect(steps).toHaveLength(21);
        expect(steps[0]).toBe(0);
        expect(steps[20]).toBe(50);
        // 1 − 2^(−1/2) = 29.289% at the midpoint, 1.414x
        expect(steps[10]).toBeCloseTo(29.289, 2);
        leverageRatios(steps).forEach((ratio) => expect(ratio).toBeCloseTo(1.03526, 4));
    });

    it('keeps the base case alone at a 0% max', () => {
        expect(loadOrchestrator().generateLTVSteps(0)).toEqual([0]);
    });

    it('caps the max at 99% (100x)', () => {
        const steps = loadOrchestrator().generateLTVSteps(100);
        expect(steps[20]).toBe(99);
        // 100^(1/20) = 1.25893
        leverageRatios(steps).forEach((ratio) => expect(ratio).toBeCloseTo(1.25893, 4));
    });
});
