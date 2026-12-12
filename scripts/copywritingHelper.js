/**
 * Copywriting Helpers - Dynamic Text Generation
 * Generates all copywriting text dynamically from config values
 */

/**
 * Get config value formatters and text generators
 */
const moneyFormatter = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0
});

const percentageFormatter = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
});

function numberOr(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
}

function formatMoney(value) {
    return moneyFormatter.format(numberOr(value));
}

function formatPercentage(value) {
    return `${percentageFormatter.format(numberOr(value))}%`;
}

const CopywritingHelpers = {
    /**
     * Get effective borrowing rate description
     */
    getInterestRateText() {
        return `${getEffectiveBorrowingRate(STANDARD_MODE_DEFAULTS.PRIME_RATE, STANDARD_MODE_DEFAULTS.SPREAD_RATE)}%`;
    },

    /**
     * Get prime rate text
     */
    getPrimeRateText() {
        return `${STANDARD_MODE_DEFAULTS.PRIME_RATE}%`;
    },

    /**
     * Get spread text
     */
    getSpreadRateText() {
        return `${STANDARD_MODE_DEFAULTS.SPREAD_RATE}%`;
    },

    /**
     * Get growth rate text
     */
    getGrowthRateText() {
        return `${STANDARD_MODE_DEFAULTS.GROWTH_RATE}%`;
    },

    /**
     * Get volatility text
     */
    getVolatilityText() {
        return `${STANDARD_MODE_DEFAULTS.VOLATILITY}%`;
    },

    /**
     * Get margin call threshold text
     */
    getMarginCallText() {
        return `${STANDARD_MODE_DEFAULTS.MARGIN_CALL_LTV}%`;
    },

    /**
     * Get inflation rate text
     */
    getInflationText() {
        return `${STANDARD_MODE_DEFAULTS.INFLATION_RATE}%`;
    },

    /**
     * Get max LTV text
     */
    getMaxLTVText() {
        return `${STANDARD_MODE_DEFAULTS.MAX_LTV}%`;
    },

    /**
     * Label of a purchasing LTV with its leverage ratio, 1 / (1 − LTV):
     * 98 → "98.0% / 50x leverage", 40 → "40.0% / 1.7x leverage"
     */
    getPurchasingLtvLabel(ltvPercent) {
        const ltv = Number.isFinite(ltvPercent) ? Math.min(Math.max(ltvPercent, 0), 99) : 0;
        const leverage = Number((100 / (100 - ltv)).toFixed(1));
        return `${ltv.toFixed(1)}% / ${leverage}x leverage`;
    },

    /**
     * Calculate spread between growth and effective borrowing rate
     */
    getSpreadText() {
        return `${STANDARD_MODE_DEFAULTS.GROWTH_RATE - getEffectiveBorrowingRate(STANDARD_MODE_DEFAULTS.PRIME_RATE, STANDARD_MODE_DEFAULTS.SPREAD_RATE)}%`;
    },

    /**
     * Get number of simulations text
     */
    getSimulationCountText() {
        return UI_CONSTANTS.SIMULATION_COUNT.toLocaleString();
    },

    /**
     * Get base case simulations text
     */
    getBaseCaseSimulationsText() {
        return UI_CONSTANTS.BASE_CASE_SIMULATIONS.toLocaleString();
    },

    /**
     * Get mode description for Standard Mode
     */
    getModeStandardDescription() {
        return `<p><strong>Standard Mode:</strong> The simulator starts from a research-backed baseline for the monthly-deposit and max-purchasing-LTV framework; Custom Mode allows adjustment of additional parameters.</p>`;
    },

    /**
     * Get mode description for Custom Mode
     */
    getModeCustomDescription() {
        return `<p><strong>Custom Mode:</strong> All key inputs are unlocked for testing different monthly budgets, borrowing costs, expected returns, volatility assumptions, liquidation thresholds, and max purchasing LTV without changing the core logic for deposits and the 0% to max-LTV strategy spectrum.</p>`;
    },

    /**
     * Get the constant leverage preamble markup
     */
    getConstantPreambleHtml() {
        return `
            <h3 class="section-title-center">Common Investing Strategies Compared</h3>
            <table class="comparison-table">
                <thead>
                    <tr class="comparison-table-header">
                        <th class="comparison-table-header"></th>
                        <th class="comparison-table-header">Simple</th>
                        <th class="comparison-table-header">Resilient</th>
                        <th class="comparison-table-header">Excess Returns</th>
                        <th class="comparison-table-header">Efficient</th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="comparison-table-row">
                        <td>Market Index DCA</td>
                        <td class="cell-green">Yes</td>
                        <td class="cell-green">Yes</td>
                        <td class="cell-neutral">N/a (Baseline)</td>
                        <td class="cell-green">Yes</td>
                    </tr>
                    <tr class="comparison-table-row">
                        <td>Managed Portfolios</td>
                        <td class="cell-green">Yes</td>
                        <td class="cell-green">Yes (Usually)</td>
                        <td class="cell-red">No (Statistically)</td>
                        <td class="cell-red">No (Fees)</td>
                    </tr>
                    <tr class="comparison-table-row">
                        <td>Day Trading</td>
                        <td class="cell-red">No</td>
                        <td class="cell-red">No</td>
                        <td class="cell-red">No (Usually)</td>
                        <td class="cell-red">No</td>
                    </tr>
                    <tr class="comparison-table-row">
                        <td>Wealth Management</td>
                        <td class="cell-orange">Kinda (Barriers to entry and exit)</td>
                        <td class="cell-orange">It depends</td>
                        <td class="cell-red">No (Usually)</td>
                        <td class="cell-orange">Kinda (Fees, but benefits beyond returns)</td>
                    </tr>
                    <tr class="comparison-table-row">
                        <td>Leveraged DCA</td>
                        <td class="cell-orange">Kinda</td>
                        <td class="cell-orange">Kinda</td>
                        <td class="cell-green">Yes (According to models)</td>
                        <td class="cell-orange">Kinda (Interest is tax deductible)</td>
                    </tr>
                    <tr class="comparison-table-row">
                        <td>US Congress</td>
                        <td class="cell-red">No</td>
                        <td class="cell-green">Yes</td>
                        <td class="cell-green">Yes</td>
                        <td class="cell-green">Yes</td>
                    </tr>
                </tbody>
            </table>

            <div class="box box--info" id="table-rows">
                <h3 class="section-title-left">What Each Row Covers</h3>
                <div class="info-box-content">
                    <ul class="compact-list">
                        <li><strong>Market Index DCA:</strong> Some Indices are better than others. For simplicity, I'm ignoring that.</li>
                        <li><strong>Managed Portfolios:</strong> Anything where someone else makes the investment decisions: robo-advisors, mutual funds, private equity, private credit. The line is blurry: funds like XEQT, VBAL or CAGE rebalance by fixed rules, but can be sold anytime. I don't count them.</li>
                        <li><strong>Day Trading:</strong> Any active trading: options, bots, whatever.</li>
                        <li><strong>Wealth Management:</strong> Financial advisors, family offices generally don't promise excess returns after fees. Clients come for personalized solutions and benefits beyond returns.</li>
                    </ul>
                </div>
            </div>

            <h3 class="section-title-center">Investing 101: Dollar Cost Averaging</h3>
            <p>
                <strong>Dollar Cost Averaging (DCA)</strong> involves investing a fixed
                amount at regular intervals into a security, most commonly a broad market index
                fund (e.g. a $20 market buy of XEQT every day). The amount is fixed thus
                when prices are low, the same $20 buys more shares; when they're high, fewer.
            </p>
            <p>
                DCA is relatively straightforward and safe, and app-based
                investing automations and ETFs have made it trivial: a few taps, once,
                and it runs for decades.
            </p>

            <h3 class="section-title-center">Problems with DCA and a Potential Fix</h3>
            <p id="dca-problems">
                DCA contains a structural inefficiency: late crashes can dominate outcomes
                because dollar-weighted exposure concentrates at the end of the timeline,
                when the most money has been deposited.
            </p>
            <p>
                An investor putting $500 a month into DCA has $6,000 invested after one year
                and $180,000 after thirty, before any growth. The same 40% crash costs $2,400
                in year one and $72,000 in year thirty.
            </p>
            <p>
                <strong>This is colloquially known as "last decade risk."</strong>
            </p>
            <p>
                The fix for last decade risk is early exposure: getting money into the
                market asap. The problem, of course: with what money?
                Borrowing to invest (leverage) is one answer.
            </p>
            <p id="investor-behaviour">
                Leveraged DCA keeps the same automation and changes one number: the recurring
                investment is set higher than the amount deposited each month, in a
                <strong>margin account</strong>, which lends against the securities it holds.
            </p>
            <p>
                On paper, that makes leveraged DCA a candidate for the perfect strategy:
                according to models, it beats DCA.
            </p>

            <h3 class="section-title-center">Isn't This Insane?</h3>
            <div id="when-it-pays">
                <p>Well.... kinda? </p>
                <p>First, two base assumptions:</p>
                <ul class="compact-list">
                    <li>Broad market indexes trend upward over multi-decade periods.</li>
                    <li>Their returns exceed the cost of borrowing.</li>
                </ul>
            </div>
            <p id="drag">
                Both have held for nearly a century. While they do, each borrowed dollar
                earns more than it costs on average, so according to models, the more of
                each purchase is borrowed, the higher the returns.
            </p>
            <p>
                Second, leverage amplifies losses more than gains: with too much borrowed,
                the first major crash could have the broker sell the portfolio to repay
                its loan.
            </p>
            <p>
                So between too little borrowed and too much, there is theoretically a
                level that maximises returns without flying too close to the sun. Finding
                it is why this simulator exists.
            </p>

            <div class="box box--info" id="margin-maths">
                <h3 class="section-title-left">Margin, Leverage, and LTV</h3>
                <div class="info-box-content">
                    <p>
                        Every formula below uses the same symbols:
                    </p>
                    <ul class="compact-list" id="margin-symbols">
                        <li><strong>V</strong>: portfolio value, what the securities are worth.</li>
                        <li><strong>D</strong>: debt owed to the lender.</li>
                        <li><strong>E</strong>: equity, what's left if everything is sold and the debt repaid: E = V − D.</li>
                        <li><strong>L</strong>: loan-to-value (LTV), the share of the portfolio that is borrowed.</li>
                        <li><strong>f</strong>: leverage ratio, dollars of market exposure per dollar of equity.</li>
                        <li><strong>r</strong>: the market's annual return. <strong>i</strong>: the annual interest rate on the debt.</li>
                        <li><strong>σ</strong>: volatility, how far a typical year's return lands from its average (the standard deviation of r).</li>
                    </ul>
                    <p>
                        <strong>Loan-to-Value (LTV)</strong> is debt as a percentage of total portfolio value. $40K equity, $60K borrowed, $100K portfolio: 60% LTV.
                    </p>
                    <div class="formula">
                        L = D ÷ V
                    </div>
                    <p>
                        <strong>Leverage ratio</strong> expresses the same position differently: total position divided by equity. A 60% LTV equals a 2.5x leverage ratio ($100K ÷ $40K).
                    </p>
                    <div class="formula">
                        f = V ÷ E = 1 ÷ (1 − L)
                    </div>
                    <p>
                        <strong>Leverage amplifies losses more than gains.</strong> Each year, equity earns the market's return on all of V and pays interest on D:
                    </p>
                    <div class="formula">
                        Return on equity ≈ f · r − (f − 1) · i<br>
                        Volatility of equity = f · σ, so its variance is f² · σ²<br>
                        Compounded growth of equity ≈ f · r − (f − 1) · i − f² · σ² / 2
                    </div>
                    <p>
                        The last term is the drag: swings cost compounded growth, because a 50% loss takes a 100% gain to undo. It grows with the square of leverage: at 2x the swings double and the drag quadruples. Past some leverage, the drag eats the extra return.
                    </p>
                </div>
            </div>

            <h3 class="section-title-center">How the Simulator Models It</h3>
            <p>
                The simulator hypothetically runs leveraged DCA in simulated markets to explore
                whether an investor could potentially run it safely.
            </p>
            <p>
                Each simulated investor sets it up as a real investor could. For example, one
                with a $1,000 monthly budget would:
            </p>
            <ol class="compact-numbered">
                <li>open a margin account;</li>
                <li>set a recurring deposit of $1,000 a month;</li>
                <li>set a recurring investment of $2,000 a month into a broad market index fund.</li>
            </ol>
            <p>
                The deposit pays for half of each purchase and the broker lends the other half:
                a <strong>purchasing LTV</strong> (loan-to-value) of 50%, or 2x leverage.
            </p>
            <p>
                Then the investor goes back to their life: no monitoring, no selling, no rebalancing.
            </p>
            <p id="how-it-breaks">
                The purchasing LTV is fixed, but the portfolio's LTV isn't: a fall shrinks
                the portfolio while the debt stays, and interest adds to the debt every month. When the portfolio's LTV passes the
                broker's limit (the margin-call LTV), the broker makes a <strong>margin call</strong>:
                it sells securities to cut the debt, at the prices the fall left, which can leave
                the investor with less than they deposited. And when the account can't fund the
                recurring investment, the broker skips it
                (<a href="https://help.wealthsimple.com/hc/en-ca/articles/9544942923547-Set-up-a-recurring-investment"
                    target="_blank">Wealthsimple</a>).
            </p>

            <div class="box box--info" id="leverage-per-purchase">
                <h3 class="section-title-left">For the Nerds: Why I Define Constant Leverage From the Buying Side</h3>
                <div class="info-box-content">
                    <p>
                        <strong>Holding constant leverage on the whole portfolio
                         means trading with the market's last move: buy high, sell low.</strong> After a rise the
                        portfolio's LTV falls, so holding it constant means borrowing to buy more at
                        the higher price; after a fall it rises, so holding it means selling at the
                        lower price.
                    </p>
                    <p>
                        In my opinion, few investors would keep that up for 30 years, so the
                        simulator holds constant what an investor sets once: the size of each
                        purchase against the deposit, its purchasing LTV.
                    </p>
                    <p>
                        As an aside, leveraged ETFs do the same every day: they get their leverage
                        through derivatives (contracts such as swaps, which aren't free) and reset it
                        daily, so over longer periods their return can differ significantly from the
                        multiple
                        (<a href="https://www.finra.org/rules-guidance/notices/09-31"
                            target="_blank">FINRA</a>). Leveraged DCA at a 67% purchasing
                        LTV is not 3x SPY.
                    </p>
                </div>
            </div>
        `;
    },  
    
    /**
     * Get the lifecycle preamble markup
     */
    getLifecyclePreambleHtml() {
        return `
            <div class="box box--normal box--tight">
                <strong>Placeholder:</strong> This section is a placeholder. Lifecycle investing is not implemented.
            </div>
        `;
    },

    /**
     * Get simulation error message
     */
    getSimulationErrorMessage(message) {
        return `Simulation failed: ${message}`;
    },

    /**
     * Format strategy summary narrative with current values
     */
    getStrategySummaryNarrative(targetLTV = 0, survivalRate = 0, medianRealWealth = 0, benchmarkMean = 0, delta = 0, totalDeposits = 0) {
        const target = numberOr(targetLTV);
        const median = numberOr(medianRealWealth);
        const benchmark = numberOr(benchmarkMean, median);
        const difference = numberOr(delta, median - benchmark);
        const differencePrefix = difference >= 0 ? '+' : '-';
        return {
            strategy: `The selected strategy buys at a <strong>purchasing LTV of ${formatPercentage(target * 100)}</strong> while the portfolio evolves through monthly market movements and deposits.`,
            outcomes: `Across these simulated outcomes, this allocation has a <strong>median real wealth of ${formatMoney(median)} against ${formatMoney(totalDeposits)} in deposits</strong>.`,
            leverageImpact: `<strong>The median wealth impact of leverage is ${differencePrefix}${formatMoney(Math.abs(difference))} </strong> compared to the non leveraged scenario of median of ${formatMoney(benchmark)}`
        };
    },

    /**
     * Generate the verdict fields from trinary statistics
     */
    generateVerdict(trinaryStats) {
        if (!trinaryStats) return null;
        const spread = trinaryStats.profitPercent - trinaryStats.suckerPercent;
        return {
            status: 'RESULTS_AVAILABLE',
            color: '#333333',
            icon: '',
            title: 'Simulation results',
            message: '',
            ruinPercent: trinaryStats.ruinPercent,
            suckerPercent: trinaryStats.suckerPercent,
            profitPercent: trinaryStats.profitPercent,
            spread,
            fixSuggestion: []
        };
    },

    /**
     * Get success criteria table headers
     */
    getSuccessCriteriaHeaders() {
        return { outcome: 'Outcome', goal: 'Target Goal', current: 'Current Result', status: 'Status' };
    },

    /**
     * Get success criteria labels
     */
    getSuccessCriteriaLabel(type) {
        const labels = {
            ruin: 'Ruin',
            sucker: 'Sucker',
            profit: 'Profit'
        };
        return labels[type] || '';
    },

    /**
     * Get the canonical outcome definition
     */
    getOutcomeDescription(type) {
        const descriptions = {
            ruin: 'Ended with real net worth at or below total real deposits (did not preserve contributions).',
            sucker: 'Ended above total real deposits, but at or below plain DCA in the same simulated market.',
            profit: 'Ended above total real deposits and above plain DCA in the same simulated market.'
        };
        return descriptions[type] || '';
    },

    /**
     * Get success criteria thresholds text
     */
    getSuccessCriteriaThreshold(type) {
        const thresholds = {
            ruin: '≤ 2%',
            sucker: 'Lower is Better',
            profit: '≥ 20% Spread*'
        };
        return thresholds[type] || '';
    },

    /**
     * Get success criteria note
     */
    getSuccessCriteriaNoteText() {
        return '*Spread = Profit % minus Sucker %. A 51/49 split is a coin flip; a 60/40 split is a strategy.';
    },

    /**
     * Get baseline calculation progress message
     */
    getBaselineProgressMessage() {
        return 'DCA baseline calculated. Simulating remaining leveraged strategies in the background...';
    },

    getResultsReadyMessage() {
        return 'All leveraged strategies have been calculated.';
    },

};

// Make available globally
if (typeof window !== 'undefined') {
    window.CopywritingHelpers = CopywritingHelpers;
}
