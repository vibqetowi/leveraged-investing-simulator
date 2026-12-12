import { describe, it, expect, beforeEach } from 'vitest';
import { loadApp } from '../helpers/loadApp.js';

// The page's copy describes leveraged DCA: a recurring investment above the budget,
// bought at a fixed purchasing LTV, with no target LTV held on the portfolio.
describe('leveraged DCA copy', () => {
    beforeEach(async () => {
        await loadApp();
    });

    const pageText = () => document.body.textContent;

    it('speaks of a purchasing LTV and never of a target LTV', () => {
        const preamble = window.CopywritingHelpers.getConstantPreambleHtml();
        const narrative = window.CopywritingHelpers.getStrategySummaryNarrative(0.4, 90, 64000, 60000, 4000, 50000);
        expect(preamble).toContain('purchasing LTV');
        expect(preamble).toContain('investing automation');
        expect(narrative.strategy).toContain('purchasing LTV of 40.0%');
        expect(pageText()).toContain('Max Purchasing LTV');
        for (const text of [preamble, narrative.strategy, pageText()]) {
            expect(text).not.toMatch(/target LTV|target ratio|max test LTV/i);
        }
    });

    it('never addresses the reader', () => {
        const copy = [
            pageText(),
            window.CopywritingHelpers.getConstantPreambleHtml(),
            window.CopywritingHelpers.getModeStandardDescription(),
            window.CopywritingHelpers.getModeCustomDescription()
        ];
        for (const text of copy) {
            expect(text).not.toMatch(/\byou(r|'re)?\b/i);
        }
    });

    // The framing and the table's row list name robo-advisors as products; nowhere else may the word appear.
    it('calls the tool an investing automation, never a robo-advisor', () => {
        document.getElementById('framing-problem').remove();
        document.getElementById('table-rows').remove();
        expect(pageText()).not.toMatch(/robo/i);
        expect(window.CopywritingHelpers.getConstantPreambleHtml()).toContain('investing automation');
    });

    it('lists the monthly steps in order, with the deposit before the margin check', () => {
        const steps = [...document.querySelectorAll('.methodology ol.compact-numbered > li strong')].map((s) => s.textContent);
        expect(steps).toEqual([
            'Run market movements:',
            'Interest accrual:',
            'Deposit:',
            'Check margin:',
            'Recurring investment:'
        ]);
    });

    it('defines ruin as at or below total real deposits', () => {
        expect(pageText()).toContain('at or below total real deposits');
    });

    // The sections in the order a visitor reads them: the criteria, the strategies compared, DCA,
    // its problem and leveraged DCA as the candidate, the objection, the simulator's model, the outputs.
    it('reads in order: criteria, strategies compared, DCA, its problem and a fix, the objection, the model, outputs', () => {
        const text = pageText().replace(/\s+/g, ' ');
        const markers = [
            'self-directed brokerage account',
            'following framework',
            'Common Investing Strategies Compared',
            'What Each Row Covers',
            'Investing 101: Dollar Cost Averaging',
            'Problems with DCA and a Potential Fix',
            'last decade risk',
            'a candidate for the perfect strategy',
            "Isn't This Insane? ...Kinda?",
            'Margin, Leverage, and LTV',
            'How the Simulator Models It',
            'For the Nerds: Why I Define Constant Leverage From the Buying Side',
            'Outputs',
            'The question the simulator explores',
            'no formula gives these odds',
            'Ruin:',
            'Portfolio Modeling Assumption',
            'Standard Mode Assumptions'
        ];
        const positions = markers.map((marker) => text.indexOf(marker));
        for (const [i, position] of positions.entries()) {
            expect(position, markers[i]).toBeGreaterThanOrEqual(0);
            if (i > 0) {
                expect(position, markers[i]).toBeGreaterThan(positions[i - 1]);
            }
        }
        for (const gone of ['One Fix: Leveraged DCA', 'What the Simulator Calculates', 'So how insane', 'My hypothesis']) {
            expect(text).not.toContain(gone);
        }
    });

    // The two conditions under which leverage pays on paper; "Isn't This Insane? ...Kinda?" opens on them.
    it('lists the two assumptions leverage needs to pay', () => {
        expect(document.getElementById('when-it-pays').querySelectorAll('li')).toHaveLength(2);
    });

    it('sources the skipped recurring buy', () => {
        expect(document.getElementById('how-it-breaks').innerHTML).toContain('help.wealthsimple.com/hc/en-ca/articles/9544942923547');
    });

    it('closes every div the preamble opens, and no other', () => {
        const preamble = window.CopywritingHelpers.getConstantPreambleHtml();
        expect((preamble.match(/<div\b/g) || []).length).toBe((preamble.match(/<\/div>/g) || []).length);
    });

    it('keeps the margin maths, the table rows and the leverage comparison in collapsed dropdowns', () => {
        const maths = document.getElementById('margin-maths');
        const rows = document.getElementById('table-rows');
        const perPurchase = document.getElementById('leverage-per-purchase');
        for (const box of [maths, rows, perPurchase]) {
            expect(box.classList.contains('box--info')).toBe(true);
            expect(box.classList.contains('is-collapsed')).toBe(true);
        }
        expect(maths.textContent).toContain('f² · σ²');
        expect(perPurchase.innerHTML).toContain('finra.org/rules-guidance/notices/09-31');
        for (const id of ['dca-problems', 'investor-behaviour', 'how-it-breaks', 'drag', 'when-it-pays', 'question', 'outputs']) {
            expect(document.getElementById(id).closest('.box--info')).toBeNull();
        }
    });

    // The main copy carries the page: the words the results use are defined outside any dropdown.
    it('defines the outcomes the results report outside any dropdown', () => {
        const outputs = document.getElementById('outputs');
        expect(outputs.closest('.box--info')).toBeNull();
        for (const term of ['Survival probability', 'Ruin', 'Sucker', 'Profit', 'at or below total real deposits']) {
            expect(outputs.textContent).toContain(term);
        }
    });

    it('defines every symbol the maths box uses before its formulas', () => {
        const maths = document.getElementById('margin-maths');
        const defined = [...maths.querySelectorAll('#margin-symbols strong')].map((s) => s.textContent);
        expect(defined).toEqual(['V', 'D', 'E', 'L', 'f', 'r', 'i', 'σ']);
        const symbolList = maths.querySelector('#margin-symbols');
        const firstFormula = maths.querySelector('.formula');
        expect(symbolList.compareDocumentPosition(firstFormula) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        const formulas = [...maths.querySelectorAll('.formula')].map((f) => f.textContent).join(' ');
        const used = new Set(formulas.match(/[A-Za-zσ]+/g).filter((t) => t.length === 1 || t === 'σ'));
        for (const symbol of used) {
            expect(defined).toContain(symbol);
        }
    });

    it('states the disclaimer impersonally', () => {
        expect(pageText().replace(/\s+/g, ' ')).toContain("personal project, unrelated to the author's work");
    });

    it('says leverage multiplies volatility, never that it exponentiates it', () => {
        expect(pageText()).not.toMatch(/exponent/i);
    });
});
