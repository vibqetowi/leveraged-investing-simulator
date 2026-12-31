import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

// A leveraged level's differences from plain DCA, in stats' shape: two bins, one on each side of $0.
const buildDifferences = (overrides = {}) => ({
    mean: 0, outcomeMeans: { ruin: 0, sucker: 0, profit: 0, skull: 0 },
    numBins: 2, binStart: -10, binWidth: 10, viewStart: -10, viewEnd: 10,
    shares: { ruin: [0, 0], sucker: [1, 0], profit: [0, 0], skull: [0, 0] },
    ...overrides
});

describe('CopywritingHelpers', () => {
    beforeEach(async () => {
        await loadApp();
    });

    it('returns distinct, non-empty copy for standard vs custom mode descriptions', () => {
        const standard = window.CopywritingHelpers.getModeStandardDescription();
        const custom = window.CopywritingHelpers.getModeCustomDescription();
        expect(standard.trim()).not.toBe('');
        expect(custom.trim()).not.toBe('');
        expect(standard).not.toBe(custom);
    });

    it('returns distinct preamble markup for constant vs lifecycle strategies', () => {
        const constant = window.CopywritingHelpers.getConstantPreambleHtml();
        const lifecycle = window.CopywritingHelpers.getLifecyclePreambleHtml();
        expect(constant.trim()).not.toBe('');
        expect(lifecycle.trim()).not.toBe('');
        expect(constant).not.toBe(lifecycle);
    });

    // An unclosed div would swallow the rest of the page into the preamble.
    it('closes every div the preamble opens, and no other', () => {
        const preamble = window.CopywritingHelpers.getConstantPreambleHtml();
        expect((preamble.match(/<div\b/g) || []).length).toBe((preamble.match(/<\/div>/g) || []).length);
    });

    it('starts every dropdown collapsed', () => {
        const boxes = [...document.querySelectorAll('.box--info')];
        expect(boxes.length).toBeGreaterThan(0);
        for (const box of boxes) {
            expect(box.classList.contains('is-collapsed')).toBe(true);
            expect(box.getAttribute('aria-expanded')).toBe('false');
        }
    });

    // getElementById fills only the first element of an id: a second one would stay blank.
    it('uses every id once', () => {
        const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
        expect(ids.length).toBeGreaterThan(0);
        expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    });

    // Standard Mode borrows at prime 6% plus a 1% spread: 7%.
    it.each([
        ['prime-rate', '6%'],
        ['spread-rate', '1%'],
        ['interest-rate', '7%']
    ])('fills in the %s in its tooltip and in the Standard Mode assumptions', (name, text) => {
        expect(document.getElementById(`${name}-tooltip`).textContent).toBe(text);
        expect(document.getElementById(`${name}-assumptions`).textContent).toBe(text);
    });

    // Standard Mode's market: 12.64% and 13.75%. Its jumps: λ 0.2029 a year is one every
    // 1 / 0.2029 = 4.9 years; μ −0.056 is a drop of 1 − e^−0.056 = 5.4%; σ 0.0886. A drop of 15% or
    // more is a log-return at or below ln 0.85 = −0.1625, (−0.1625 + 0.056) / 0.0886 = −1.202
    // standard deviations: 11.46% of jumps, one every 1 / (0.2029 × 0.1146) = 43 years.
    it.each([
        ['jump-lambda-method', '0.2029'],
        ['jump-years-method', '5'],
        ['jump-mu-method', '−0.056'],
        ['jump-sigma-method', '0.0886'],
        ['jump-drop-method', '5%'],
        ['jump-big-drop-method', '15%'],
        ['jump-big-years-method', '43'],
        ['jump-lambda-assumptions', '0.2029'],
        ['jump-drop-assumptions', '5%'],
        ['jump-years-assumptions', '5'],
        ['growth-reference-2', '12.64%'],
        ['volatility-reference-1', '13.75%']
    ])('fills in the market figure %s', (id, text) => {
        expect(document.getElementById(id).textContent).toBe(text);
    });

    // 💀 first appears in the results: Outputs has no line for it.
    it('leaves 💀 out of Outputs', () => {
        expect(document.getElementById('outcome-label-skull')).toBeNull();
        expect(document.getElementById('outcome-definitions').children).toHaveLength(3);
    });

    // Outputs and the result cards share one definition per outcome (getOutcomeDescription). The
    // page opens in Standard mode, at 3.5% inflation.
    it.each(['ruin', 'sucker', 'profit'])('fills Outputs\' %s definition from the outcome helpers', (type) => {
        const description = window.CopywritingHelpers.getOutcomeDescription(type, 3.5);
        expect(document.getElementById(`outcome-label-${type}`).textContent)
            .toBe(`${window.CopywritingHelpers.getOutcomeLabel(type)}:`);
        expect(document.getElementById(`outcome-${type}`).textContent).toBe(description);
        expect(description).not.toBe('');
    });

    it('includes the raw error message in the simulation error copy', () => {
        expect(window.CopywritingHelpers.getSimulationErrorMessage('worker crashed')).toBe('Simulation failed: worker crashed');
    });

    it('reflects STANDARD_MODE_DEFAULTS values in label text', () => {
        expect(window.CopywritingHelpers.getGrowthRateText()).toBe(`${window.STANDARD_MODE_DEFAULTS.GROWTH_RATE}%`);
        expect(window.CopywritingHelpers.getVolatilityText()).toBe(`${window.STANDARD_MODE_DEFAULTS.VOLATILITY}%`);
        expect(window.CopywritingHelpers.getMarginCallText()).toBe(`${window.STANDARD_MODE_DEFAULTS.MARGIN_CALL_LTV}%`);
        expect(window.CopywritingHelpers.getMaxLTVText()).toBe(`${window.STANDARD_MODE_DEFAULTS.MAX_LTV}%`);
    });

    it.each([
        [98, '98.0% / 50x leverage'],
        [99, '99.0% / 100x leverage'],
        [50, '50.0% / 2x leverage'],
        [40, '40.0% / 1.7x leverage'],
        [0, '0.0% / 1x leverage']
    ])('labels a %s% purchasing LTV with its leverage 1 / (1 − LTV)', (ltvPercent, label) => {
        expect(window.CopywritingHelpers.getPurchasingLtvLabel(ltvPercent)).toBe(label);
    });

    // A difference of two shares, in percentage points, each share rounded to 0.1 first.
    it.each([
        [7, 5, '5.0%', '+2.0 points'],
        [3.04, 5, '5.0%', '−2.0 points'],
        [4.96, 5.04, '5.0%', '0.0 points'],
        [12.34, 0, '0.0%', '+12.3 points']
    ])('shows a %s% share beside plain DCA\'s %s%', (level, plain, plainText, pointsText) => {
        const comparison = window.CopywritingHelpers.getPlainDcaComparison(level, plain);
        expect(comparison).toContain(plainText);
        expect(comparison.endsWith(pointsText)).toBe(true);
    });

    it('puts the median, deposits and the leverage impact into the strategy narrative', () => {
        const gain = window.CopywritingHelpers.getStrategySummaryNarrative(0.1, 64000, 4000, 50000);
        expect(gain.outcomes).toContain('$64,000 against $50,000 in deposits');
        expect(gain.leverageImpact).toContain('+$4,000');
        const loss = window.CopywritingHelpers.getStrategySummaryNarrative(0.1, 64000, -4000, 50000);
        expect(loss.leverageImpact).toContain('−$4,000');
    });

    // Rounded to the dollar before the sign: what rounds to $0 has none.
    it.each([
        [96000.4, '+$96,000'],
        [-41000, '−$41,000'],
        [0.6, '+$1'],
        [0.4, '$0'],
        [0, '$0'],
        [-0.4, '$0']
    ])('gives an average difference of %s as %s', (difference, text) => {
        expect(window.CopywritingHelpers.getAverageDifference(difference).split(' ')).toContain(text);
    });

    it('keeps the results layout ordered with the slider ahead of the charts', () => {
        const order = Array.from(document.getElementById('results').children).map((node) => node.className || node.id);
        expect(order.indexOf('summary-box')).toBeLessThan(order.indexOf('slider-container'));
        // The outcome cards are under the slider, so moving it shows them change.
        expect(order.indexOf('slider-container')).toBeLessThan(order.indexOf('strategy-summary'));
        expect(order.indexOf('strategy-summary')).toBeLessThan(order.indexOf('chart-container'));
    });

    // Every element and result text the inflation rate decides, in both sets.
    it('has the same texts for nominal and for real amounts, each with its element on the page', () => {
        const nominal = window.CopywritingHelpers.getAmountTexts(0);
        const real = window.CopywritingHelpers.getAmountTexts(0.035);
        expect(nominal).not.toBe(real);
        ['page', 'outcomes', 'results'].forEach((group) => {
            expect(Object.keys(nominal[group])).toEqual(Object.keys(real[group]));
        });
        Object.keys(nominal.page).forEach((id) => expect(document.getElementById(id), id).not.toBeNull());
    });

    // Nominal at exactly 0, and when the input is blank (NaN) or missing; real just above 0.
    it.each([
        [0, false],
        [NaN, false],
        [undefined, false],
        [0.001, true],
        [0.035, true]
    ])('at an inflation rate of %s, amounts are real: %s', (rate, isReal) => {
        const { getAmountTexts } = window.CopywritingHelpers;
        expect(getAmountTexts(rate)).toBe(isReal ? getAmountTexts(1) : getAmountTexts(0));
    });

    it('fills the page\'s texts about amounts from the inflation input, real in Standard mode', () => {
        const { getAmountTexts, getOutcomeLabel } = window.CopywritingHelpers;
        const input = document.getElementById('inflationRate');
        const expectTexts = (rate) => {
            const texts = getAmountTexts(rate);
            Object.entries(texts.page).forEach(([id, text]) => {
                expect(document.getElementById(id).textContent, id).toBe(text);
            });
            Object.entries(texts.outcomes).forEach(([type, text]) => {
                expect(document.getElementById(`outcome-${type}`).textContent, getOutcomeLabel(type)).toBe(text);
            });
        };
        expect(input.value).toBe('3.5');
        expectTexts(0.035);

        document.getElementById('customMode').click();
        expectTexts(0.035);
        input.value = '0';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expectTexts(0);

        document.getElementById('standardMode').click();
        expect(input.value).toBe('3.5');
        expectTexts(0.035);
    });

    // The run's own rate decides, whatever the input says since.
    it.each([
        ['nominal', 0, '3.5'],
        ['real', 0.035, '0']
    ])('labels %s results by the rate they were run at', async (_, inflationRate, typedAfter) => {
        const { window: appWindow, document: appDocument } = await loadApp();
        const react = vi.fn();
        appWindow.Plotly = { react };
        const level = (targetLTV) => ({
            targetLTV,
            histogram: {
                numBins: 1, binStart: 0, binWidth: 100, viewEnd: 100, tallestShare: 1, dcaShares: [1],
                shares: { ruin: [1], sucker: [0], profit: [0], skull: [0] }
            },
            medianWealth: 90,
            survivalRate: 0,
            totalDeposits: 100,
            trinaryStats: { ruinPercent: 100, suckerPercent: 0, profitPercent: 0, skullPercent: 0 },
            meanSecuritiesPath: [50, 90],
            meanDebtPath: [0, 0],
            differences: buildDifferences()
        });
        const benchmark = level(0);
        appWindow.displayResults({
            benchmark,
            plainDca: { survivalRate: 0, ruinPercent: 100, meanSecuritiesPath: [50, 90] },
            strategies: [benchmark, level(0.2)],
            loanDetails: { initialEquity: 50, monthlyBudget: 50, inflationRate, years: 1, months: 1 }
        });

        const input = appDocument.getElementById('inflationRate');
        input.value = typedAfter;
        input.dispatchEvent(new appWindow.Event('input', { bubbles: true }));
        const slider = appDocument.getElementById('strategySlider');
        slider.value = '1';
        slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));

        const texts = appWindow.CopywritingHelpers.getAmountTexts(inflationRate);
        const summary = appDocument.getElementById('dynamicSummary');
        ['ruin', 'sucker', 'profit'].forEach((type) => {
            expect(summary.querySelector(`.outcome-card-${type} .outcome-description`).textContent).toBe(texts.outcomes[type]);
        });
        expect(summary.textContent).toContain(`${texts.results.medianWealth} of $90`);
        const lastCall = (chart) => react.mock.calls.filter(([target]) => target === chart).at(-1);
        const [, , histogramLayout] = lastCall('histogramChart');
        expect(histogramLayout.title).toContain(texts.results.histogramTitle);
        expect(histogramLayout.xaxis.title).toContain(texts.results.histogramAxis);
        const [, , differenceLayout] = lastCall('differenceChart');
        expect(differenceLayout.xaxis.title).toContain(texts.results.differenceAxis);
        const [, averageTraces, averagesLayout] = lastCall('securitiesDebtChart');
        expect(averageTraces.at(-1).name).toBe(texts.results.depositsLine);
        expect(averagesLayout.yaxis.title).toBe(texts.results.averagesAxis);
    });

    it('keeps an active range slider at its viewport position through DOM changes', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        const slider = appDocument.getElementById('strategySlider');
        let sliderTop = 300;
        const scrollBy = vi.fn((_, offset) => {
            sliderTop -= offset;
        });
        appWindow.scrollBy = scrollBy;
        slider.getBoundingClientRect = () => ({ top: sliderTop });

        slider.dispatchEvent(new appWindow.Event('pointerdown', { bubbles: true }));
        sliderTop = 240;
        appDocument.body.prepend(appDocument.createElement('div'));
        slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));
        await new Promise((resolve) => appWindow.requestAnimationFrame(resolve));

        expect(scrollBy).toHaveBeenCalledWith(0, -60);
        expect(sliderTop).toBe(300);
    });

    it('renders baseline summary without 3-zone outcome grid for base case (0% LTV) and renders outcome grid for leveraged strategy', () => {
        const plainDca = { survivalRate: 92, ruinPercent: 2, meanSecuritiesPath: [0, 1, 2], scenarios: 10000 };
        const benchmark = {
            targetLTV: 0,
            medianWealth: 50000,
            survivalRate: 92,
            totalDeposits: 190000,
            trinaryStats: { ruinPercent: 2, suckerPercent: 28, profitPercent: 70 },
            meanSecuritiesPath: [0, 1, 2],
            debtPath: [0, 0, 0],
            months: 12
        };

        const strategy = {
            targetLTV: 0.2,
            medianWealth: 75000,
            survivalRate: 88,
            totalDeposits: 190000,
            trinaryStats: { ruinPercent: 3, suckerPercent: 20, profitPercent: 77 },
            differences: buildDifferences({ mean: 20000 }),
            meanSecuritiesPath: [0, 2, 4],
            debtPath: [0, 1, 2],
            months: 12
        };

        window.displayResults({
            benchmark,
            plainDca,
            strategies: [benchmark, strategy],
            loanDetails: {
                initialEquity: 10000,
                monthlyBudget: 500,
                inflationRate: 0.035,
                years: 30
            }
        });

        // Strategy index 0 is base case (0% LTV): no outcome grid
        const dynamicSummary = document.getElementById('dynamicSummary');
        expect(dynamicSummary.querySelector('.outcome-grid')).toBeNull();

        // Moving the strategy slider (docs/bugs.md 2: its listener must be attached) re-renders
        // the summary for strategy index 1 (20% LTV), with the outcome grid.
        const slider = document.getElementById('strategySlider');
        slider.value = '1';
        slider.dispatchEvent(new Event('input', { bubbles: true }));

        expect(document.getElementById('selectedLtv').textContent).toBe('20.0%');
        expect(dynamicSummary.querySelector('.outcome-grid')).not.toBeNull();
        // The page compares each level with plain DCA and judges none: no verdict box.
        expect(dynamicSummary.querySelector('.result-verdict')).toBeNull();
        expect(dynamicSummary.textContent).not.toContain('Simulation results');
        // The impact line gives stats' average of the differences, 20,000, not the difference of the
        // medians: 75,000 − 50,000 = 25,000.
        expect(dynamicSummary.innerHTML).toContain('+$20,000');
        expect(dynamicSummary.innerHTML).not.toContain('$25,000');
    });

    it('shows plain DCA\'s ruin and survival on the shared paths at 0% and beside each level', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        // Plain DCA's survival (94%) differs from the 0% level's (93%), to show which is read.
        const plainDca = { survivalRate: 94, ruinPercent: 6, scenarios: 10000 };
        const benchmark = {
            targetLTV: 0,
            medianWealth: 50000,
            survivalRate: 93,
            totalDeposits: 190000,
            trinaryStats: { ruinPercent: 7, suckerPercent: 93, profitPercent: 0 },
            meanSecuritiesPath: [0, 1],
            meanDebtPath: [0, 0],
            months: 1,
            plainDca
        };
        const strategy = {
            targetLTV: 0.2,
            medianWealth: 75000,
            survivalRate: 91,
            totalDeposits: 190000,
            trinaryStats: { ruinPercent: 9, suckerPercent: 20, profitPercent: 71 },
            differences: buildDifferences(),
            meanSecuritiesPath: [0, 2],
            meanDebtPath: [0, 1],
            months: 1,
            plainDca
        };

        appWindow.displayResults({
            benchmark,
            plainDca,
            strategies: [benchmark, strategy],
            loanDetails: { initialEquity: 10000, monthlyBudget: 500, inflationRate: 0.035, years: 1, months: 1 }
        });

        // At 0% the level is plain DCA: the page shows plain DCA's figures, not the level's.
        const summary = appDocument.getElementById('dynamicSummary');
        expect(summary.querySelector('.plain-dca-summary').textContent).toContain('6.0%');
        expect(summary.querySelector('.plain-dca-summary').textContent).toContain('94.0%');
        expect(appDocument.getElementById('survivalRate').textContent).toBe('94');
        expect(appDocument.getElementById('dcaSurvivalComparison').hidden).toBe(true);

        const slider = appDocument.getElementById('strategySlider');
        slider.value = '1';
        slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));

        // At 20%: Ruin 9.0% beside plain DCA's 6.0%, +3.0 points; survival 91% beside 94%.
        const comparison = summary.querySelector('.outcome-card-ruin .outcome-comparison').textContent;
        expect(comparison).toContain('6.0%');
        expect(comparison).toContain('+3.0 points');
        expect(summary.querySelectorAll('.outcome-comparison')).toHaveLength(1);
        expect(appDocument.getElementById('survivalRate').textContent).toBe('91');
        expect(appDocument.getElementById('dcaSurvivalComparison').hidden).toBe(false);
        expect(appDocument.getElementById('dcaSurvivalRate').textContent).toBe('94');
    });

    it('puts each outcome\'s average difference on its card, and none on a card with no run', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        const level = (targetLTV, percents, outcomeMeans) => ({
            targetLTV,
            medianWealth: 100,
            survivalRate: 80,
            totalDeposits: 50,
            trinaryStats: percents,
            differences: buildDifferences({ mean: 61100, outcomeMeans }),
            meanSecuritiesPath: [0, 1],
            meanDebtPath: [0, 0]
        });
        const benchmark = level(0, { ruinPercent: 20, suckerPercent: 80, profitPercent: 0, skullPercent: 0 }, {});
        // The second level has no Sucker run; its Ruin share, one run in 200,000, reads 0.0% but
        // has a run to average.
        appWindow.displayResults({
            benchmark,
            strategies: [
                benchmark,
                level(0.1, { ruinPercent: 7, suckerPercent: 21, profitPercent: 71, skullPercent: 1 },
                    { ruin: -41000, sucker: -18000, profit: 96000, skull: -52000 }),
                level(0.2, { ruinPercent: 0.0005, suckerPercent: 0, profitPercent: 99.9995, skullPercent: 0 },
                    { ruin: 300, sucker: 0, profit: 96000, skull: 0 })
            ],
            loanDetails: { initialEquity: 10000, monthlyBudget: 500, inflationRate: 0.035, years: 1, months: 1 }
        });
        const slider = appDocument.getElementById('strategySlider');
        const summary = appDocument.getElementById('dynamicSummary');
        const averages = (index) => {
            slider.value = String(index);
            slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));
            return Object.fromEntries(['skull', 'ruin', 'sucker', 'profit'].map((type) => {
                const line = summary.querySelector(`.outcome-card-${type} .outcome-average`);
                return [type, line && line.textContent.match(/[+−]?\$[\d,]+/)[0]];
            }));
        };

        expect(averages(1)).toEqual({ skull: '−$52,000', ruin: '−$41,000', sucker: '−$18,000', profit: '+$96,000' });
        expect(averages(2)).toEqual({ skull: null, ruin: '+$300', sucker: null, profit: '+$96,000' });
        // At the 0% level, plain DCA itself, there is nothing to compare.
        expect(averages(0)).toEqual({ skull: null, ruin: null, sucker: null, profit: null });
    });

    it('draws stats\' shares unchanged: stacked outcomes, and plain DCA as an outline at a leveraged level', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        // The charts update in place: this Plotly has react and no newPlot.
        const react = vi.fn();
        appWindow.Plotly = { react };
        const css = (name) => appWindow.getComputedStyle(appDocument.documentElement).getPropertyValue(name).trim();
        // Four bins from 80 to 160, 20 wide: centres 90, 110, 130 and 150. Plain DCA's retained
        // runs end in the third, and the tallest bar of any level is 0.4: one set for both levels.
        const binCentres = [90, 110, 130, 150];
        const bins = { numBins: 4, binStart: 80, binWidth: 20, viewEnd: 140, tallestShare: 0.4, dcaShares: [0.3, 0.2, 0.25, 0.2] };
        // Plain DCA can't beat itself: stats calls its survivors Sucker, plotted as above deposits.
        const benchmark = {
            targetLTV: 0,
            histogram: {
                ...bins,
                shares: { ruin: [0.3, 0.2, 0, 0], sucker: [0, 0, 0.25, 0.2], profit: [0, 0, 0, 0] }
            },
            medianWealth: 110,
            survivalRate: 50,
            totalDeposits: 100,
            trinaryStats: { ruinPercent: 50, suckerPercent: 25, profitPercent: 25 },
            meanSecuritiesPath: [0, 1],
            meanDebtPath: [0, 0],
            months: 1
        };
        const strategy = {
            targetLTV: 0.1,
            histogram: {
                ...bins,
                shares: { ruin: [0, 0.1, 0, 0], sucker: [0, 0, 0.1, 0.2], profit: [0, 0, 0.2, 0.2] }
            },
            differences: buildDifferences(),
            medianWealth: 110,
            survivalRate: 50,
            totalDeposits: 100,
            trinaryStats: { ruinPercent: 50, suckerPercent: 25, profitPercent: 25 },
            meanSecuritiesPath: [0, 1],
            meanDebtPath: [0, 0],
            months: 1
        };

        appWindow.displayResults({
            benchmark,
            strategies: [benchmark, strategy],
            loanDetails: { initialEquity: 10000, monthlyBudget: 500, inflationRate: 0.035, years: 1, months: 1 }
        });

        const histogramCalls = () => react.mock.calls.filter(([target]) => target === 'histogramChart');
        const [, baselineTraces, baselineLayout] = histogramCalls()[0];
        expect(baselineLayout.barmode).toBe('stack');
        // Plotly measures the div again on a redraw only when the layout asks for it.
        expect(baselineLayout.autosize).toBe(true);
        expect(baselineTraces.map((trace) => trace.name)).toEqual(['DCA below deposits', 'DCA above deposits']);
        baselineTraces.forEach((trace) => expect(trace).toMatchObject({ type: 'bar', x: binCentres, width: 20 }));
        expect(baselineTraces[0].y).toBe(benchmark.histogram.shares.ruin);
        expect(baselineTraces[1].y).toBe(benchmark.histogram.shares.sucker);
        expect(baselineTraces[0].marker.color).toBe(css('--md-error'));
        expect(baselineTraces[1].marker.color).toBe(css('--md-chart-dca-survival'));

        const slider = appDocument.getElementById('strategySlider');
        slider.value = '1';
        slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));

        expect(histogramCalls()).toHaveLength(2);
        const [, leveragedTraces, leveragedLayout] = histogramCalls().at(-1);
        // One view and one scale at both levels, so plain DCA's outline doesn't move: from the
        // lowest bin to plain DCA's last retained one, and up to 0.4 × 1.05. Dragging scrolls
        // sideways, never up or down, and the probability shows one decimal.
        [baselineLayout, leveragedLayout].forEach((layout) => {
            expect(layout.dragmode).toBe('pan');
            expect(layout.xaxis.range).toEqual([80, 140]);
            expect(layout.yaxis.range[0]).toBe(0);
            expect(layout.yaxis.range[1]).toBeCloseTo(0.42, 12);
            expect(layout.yaxis.fixedrange).toBe(true);
            expect(layout.yaxis.tickformat).toBe('.1%');
        });
        expect(leveragedTraces.map((trace) => trace.name)).toEqual(['Ruin', 'Sucker', 'Profit', 'DCA Benchmark']);
        leveragedTraces.slice(0, 3).forEach((trace) => expect(trace).toMatchObject({ type: 'bar', x: binCentres, width: 20 }));
        expect(leveragedTraces[0].y).toBe(strategy.histogram.shares.ruin);
        expect(leveragedTraces[1].y).toBe(strategy.histogram.shares.sucker);
        expect(leveragedTraces[2].y).toBe(strategy.histogram.shares.profit);
        expect(leveragedTraces[0].marker.color).toBe(css('--md-error'));
        expect(leveragedTraces[1].marker.color).toBe(css('--md-warning-border'));
        expect(leveragedTraces[2].marker.color).toBe(css('--md-success'));
        expect(leveragedTraces[3]).toMatchObject({
            type: 'scatter',
            mode: 'lines',
            x: binCentres,
            line: { shape: 'hvh', color: css('--md-chart-dca-overlay') }
        });
        expect(leveragedTraces[3].y).toBe(strategy.histogram.dcaShares);
    });

    it('draws stats\' differences from plain DCA with $0 marked, and no such chart at 0%', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        const chart = appDocument.getElementById('differenceChart');
        // Plotly measures the div: whether it was hidden when drawn is recorded with each call.
        const drawnHidden = [];
        const react = vi.fn((target) => {
            if (target === 'differenceChart') drawnHidden.push(chart.hidden);
        });
        appWindow.Plotly = { react };
        const histogram = {
            numBins: 1, binStart: 0, binWidth: 100, viewEnd: 100, tallestShare: 1, dcaShares: [1],
            shares: { ruin: [0], sucker: [1], profit: [0], skull: [0] }
        };
        const level = (targetLTV, skullPercent, differences) => ({
            targetLTV,
            histogram,
            differences,
            medianWealth: 100,
            survivalRate: 80,
            totalDeposits: 50,
            trinaryStats: { ruinPercent: 20 - skullPercent, suckerPercent: 40, profitPercent: 40, skullPercent },
            meanSecuritiesPath: [0, 1],
            meanDebtPath: [0, 0]
        });
        // Three bins, 20 wide, from -40: centres -30, -10 and 10. The view leaves the first out.
        const differences = buildDifferences({
            numBins: 3, binStart: -40, binWidth: 20, viewStart: -20, viewEnd: 20,
            shares: { ruin: [0.1, 0.1, 0], sucker: [0, 0.4, 0], profit: [0, 0, 0.4], skull: [0.05, 0, 0] }
        });
        const benchmark = level(0, 0, buildDifferences());
        appWindow.displayResults({
            benchmark,
            strategies: [benchmark, level(0.1, 0, differences), level(0.5, 5, differences)],
            loanDetails: { initialEquity: 10000, monthlyBudget: 500, inflationRate: 0.035, years: 1, months: 1 }
        });
        const slider = appDocument.getElementById('strategySlider');
        const select = (index) => {
            slider.value = String(index);
            slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));
        };
        const calls = () => react.mock.calls.filter(([target]) => target === 'differenceChart');

        expect(chart.hidden).toBe(true);
        expect(calls()).toHaveLength(0);

        select(1);
        expect(chart.hidden).toBe(false);
        const [, traces, layout] = calls().at(-1);
        expect(traces.map((trace) => trace.name)).toEqual(['Ruin', 'Sucker', 'Profit']);
        traces.forEach((trace) => expect(trace).toMatchObject({ type: 'bar', x: [-30, -10, 10], width: 20 }));
        ['ruin', 'sucker', 'profit'].forEach((name, index) => expect(traces[index].y).toBe(differences.shares[name]));
        expect(layout.barmode).toBe('stack');
        expect(layout.xaxis.range).toEqual([-20, 20]);
        expect(layout.autosize).toBe(true);
        expect(layout.shapes).toHaveLength(1);
        expect(layout.shapes[0]).toMatchObject({ type: 'line', x0: 0, x1: 0, yref: 'paper', y0: 0, y1: 1 });

        // 💀 is drawn only for a level that has it.
        select(2);
        expect(calls().at(-1)[1].map((trace) => trace.name)).toEqual(['💀', 'Ruin', 'Sucker', 'Profit']);
        expect(drawnHidden).toEqual([false, false]);

        select(0);
        expect(chart.hidden).toBe(true);
        expect(calls()).toHaveLength(2);
    });

    it('shows 💀 as a fourth card and a black bar only for a level that has 💀 outcomes', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        const react = vi.fn();
        appWindow.Plotly = { react };
        const css = (name) => appWindow.getComputedStyle(appDocument.documentElement).getPropertyValue(name).trim();
        const histogram = (skull) => ({
            numBins: 2,
            binStart: 0,
            binWidth: 50,
            viewEnd: 100,
            tallestShare: 0.8,
            shares: { ruin: [0.1, 0], sucker: [0, 0.4], profit: [0, 0.4], skull },
            dcaShares: [0.5, 0.5]
        });
        const level = (targetLTV, skullPercent, skullShares) => ({
            targetLTV,
            histogram: histogram(skullShares),
            differences: buildDifferences(),
            medianWealth: 100,
            survivalRate: 80,
            totalDeposits: 50,
            trinaryStats: { ruinPercent: 20 - skullPercent, suckerPercent: 40, profitPercent: 40, skullPercent },
            meanSecuritiesPath: [0, 1],
            meanDebtPath: [0, 0],
            months: 1
        });
        const benchmark = level(0, 0, [0, 0]);
        // 10% has no 💀 run; 50% has 5% of its runs at or below zero, all in the first bin.
        const none = level(0.1, 0, [0, 0]);
        const some = level(0.5, 5, [0.05, 0]);

        appWindow.displayResults({
            benchmark,
            strategies: [benchmark, none, some],
            loanDetails: { initialEquity: 10000, monthlyBudget: 500, inflationRate: 0.035, years: 1, months: 1 }
        });
        const slider = appDocument.getElementById('strategySlider');
        const select = (index) => {
            slider.value = String(index);
            slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));
        };
        const summary = appDocument.getElementById('dynamicSummary');
        const lastTraces = () => react.mock.calls.filter(([target]) => target === 'histogramChart').at(-1)[1];

        select(1);
        expect(summary.querySelector('.outcome-card-skull')).toBeNull();
        expect(summary.querySelector('.outcome-grid').classList.contains('outcome-grid--four')).toBe(false);
        expect(summary.querySelectorAll('.outcome-card')).toHaveLength(3);
        expect(lastTraces().map((trace) => trace.name)).toEqual(['Ruin', 'Sucker', 'Profit', 'DCA Benchmark']);

        select(2);
        const card = summary.querySelector('.outcome-card-skull');
        expect(card.querySelector('.outcome-percent').textContent).toBe('5.0%');
        expect(card.querySelector('.outcome-label').textContent).toBe('💀');
        expect(card.querySelector('.outcome-description').textContent)
            .toBe(appWindow.CopywritingHelpers.getOutcomeDescription('skull'));
        expect(summary.querySelector('.outcome-grid').classList.contains('outcome-grid--four')).toBe(true);
        expect(summary.querySelectorAll('.outcome-card')).toHaveLength(4);
        const traces = lastTraces();
        expect(traces.map((trace) => trace.name)).toEqual(['💀', 'Ruin', 'Sucker', 'Profit', 'DCA Benchmark']);
        expect(traces[0]).toMatchObject({ type: 'bar', x: [25, 75], width: 50, opacity: 1 });
        expect(traces[0].y).toBe(some.histogram.shares.skull);
        expect(traces[0].marker.color).toBe(css('--md-chart-skull'));
    });

    it('shows baseline survival without DCA comparison and plots all average wealth values together', async () => {
        const { window: appWindow, document: appDocument } = await loadApp();
        // The charts update in place: this Plotly has react and no newPlot.
        const react = vi.fn();
        appWindow.Plotly = { react };
        // Plain DCA's average securities differ from the 0% level's, to show which are read.
        const plainDca = { survivalRate: 50, ruinPercent: 50, meanSecuritiesPath: [10000, 10400], scenarios: 10000 };
        const benchmark = {
            targetLTV: 0,
            medianWealth: 11000,
            survivalRate: 50,
            totalDeposits: 10500,
            trinaryStats: { ruinPercent: 50, suckerPercent: 0, profitPercent: 50 },
            meanSecuritiesPath: [10000, 10500],
            meanDebtPath: [0, 0],
            months: 1
        };
        const strategy = {
            targetLTV: 0.1,
            medianWealth: 13000,
            survivalRate: 50,
            totalDeposits: 10500,
            trinaryStats: { ruinPercent: 50, suckerPercent: 0, profitPercent: 50 },
            differences: buildDifferences(),
            meanSecuritiesPath: [11000, 13000],
            meanDebtPath: [1000, 1050],
            months: 1
        };

        appWindow.displayResults({
            benchmark,
            plainDca,
            strategies: [benchmark, strategy],
            loanDetails: { initialEquity: 10000, monthlyBudget: 500, inflationRate: 0.035, years: 1, months: 1 }
        });

        expect(appDocument.getElementById('dcaMeanComparison').hidden).toBe(true);
        expect(appDocument.getElementById('depositsLineChart')).toBeNull();

        const slider = appDocument.getElementById('strategySlider');
        slider.value = '1';
        slider.dispatchEvent(new appWindow.Event('input', { bubbles: true }));

        expect(appDocument.getElementById('dcaMeanComparison').hidden).toBe(false);
        const [, wealthTraces, wealthLayout] = react.mock.calls.filter(([target]) => target === 'securitiesDebtChart').at(-1);
        // Plotly measures the div again on a redraw only when the layout asks for it.
        expect(wealthLayout.autosize).toBe(true);
        expect(wealthTraces.map((trace) => trace.name)).toEqual([
            'Average Securities (Leveraged)',
            'Average Securities (Unleveraged DCA)',
            'Average Debt',
            'Real Deposits'
        ]);
        // Plain DCA's line is plain DCA's average, not the 0% level's.
        expect(wealthTraces[1].y).toEqual([10000, 10400]);
        // Real deposits: 10,000, then 10,000 + 500 after one month.
        expect(wealthTraces[3].y).toEqual([10000, 10500]);
    });
});
