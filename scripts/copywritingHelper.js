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

// The sign shown before a figure's absolute value: none at zero.
function getSign(value) {
    if (value > 0) return '+';
    return value < 0 ? '−' : '';
}

// Rounded to the dollar first, so what rounds to $0 has no sign: "+$61,100", "−$41,000", "$0".
function formatSignedMoney(value) {
    const dollars = Math.round(numberOr(value));
    return `${getSign(dollars)}${formatMoney(Math.abs(dollars))}`;
}

function formatPercentage(value) {
    return `${percentageFormatter.format(numberOr(value))}%`;
}

// The share of a standard normal at or below z, to within 1e-7: Abramowitz & Stegun, 26.2.17.
function normalShareBelow(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const series = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    const tail = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * series;
    return z < 0 ? tail : 1 - tail;
}

// The drop the page calls a big jump.
const BIG_JUMP_DROP = 0.15;

// Standard Mode's expected return per year with crashes included, in %. A month has a crash with
// probability p = 1 − e^(−λ/12), and its mean factor is then e^(μ + σ²/2); any other month's is
// (1 + growth)^(1/12). Twelve months of the average of the two make the year.
function getReturnWithCrashes() {
    const { JUMP_LAMBDA, JUMP_MU, JUMP_SIGMA } = MERTON_PARAMS_DEFAULTS;
    const crashShare = 1 - Math.exp(-JUMP_LAMBDA / 12);
    const crashFactor = Math.exp(JUMP_MU + JUMP_SIGMA ** 2 / 2);
    const ordinaryFactor = (1 + STANDARD_MODE_DEFAULTS.GROWTH_RATE / 100) ** (1 / 12);
    const monthlyFactor = crashShare * crashFactor + (1 - crashShare) * ordinaryFactor;
    return (monthlyFactor ** 12 - 1) * 100;
}

// Every text that depends on whether amounts are nominal (inflation at 0) or real (above it):
// `page` by the id of the element it fills, `outcomes` by outcome, `results` for the summary and
// the charts. getAmountTexts picks the set.
const AMOUNT_TEXTS = {
    nominal: {
        page: {
            'amounts-survival': 'Percentage of scenarios ending strictly above total deposits, shown beside plain DCA\'s. The monthly deposit stays the same for the whole period, and all amounts are nominal: not adjusted for inflation.',
            'amounts-wealth': 'Final wealth of every scenario, ruined ones included, up to the 95th percentile, against plain DCA with the same monthly budget.',
            'amounts-budget-label': 'Monthly Budget ($)',
            'amounts-budget-tooltip': 'Monthly investment budget. The simulator deposits the same amount every month.',
            'amounts-initial-deposit': 'Starting capital injected at the start.',
            'amounts-method-deposit': 'The deposit is the same amount every month.',
            'amounts-step4-heading': 'Calculate Final Wealth',
            'amounts-step4-text': 'For each scenario, final wealth is the final net worth (securities − debt), in nominal dollars.',
            'amounts-step4-formula': 'Final Wealth = Securities − Debt',
            'amounts-step4-comparison': 'Total deposits equal the initial equity plus the monthly budget multiplied by the number of months. All survival, ruin, and outperformance comparisons use final wealth against these deposits.'
        },
        outcomes: {
            ruin: 'Ended with net worth above zero but at or below total deposits (lost money).',
            sucker: 'Ended above total deposits, but at or below plain DCA in the same simulated market.',
            profit: 'Ended above total deposits and above plain DCA in the same simulated market.'
        },
        results: {
            wealth: 'wealth',
            histogramTitle: 'Final Nominal Wealth',
            histogramAxis: 'Final Nominal Wealth (Not Adjusted for Inflation)',
            depositsLine: 'Deposits',
            averagesAxis: 'Nominal value ($)'
        }
    },
    real: {
        page: {
            'amounts-survival': 'Percentage of scenarios ending strictly above total real deposits, shown beside plain DCA\'s. Deposits escalate with inflation (the monthly budget is entered in today\'s dollars), and all wealth values are expressed in today\'s purchasing power.',
            'amounts-wealth': 'Final real wealth of every scenario, ruined ones included, up to the 95th percentile, against plain DCA with the same real monthly budget.',
            'amounts-budget-label': 'Inflation-Adjusted Monthly Budget ($)',
            'amounts-budget-tooltip': 'Monthly investment budget, entered in today\'s purchasing power. The simulator automatically escalates this deposit with inflation each month, so the real monthly contribution stays constant throughout the simulation.',
            'amounts-initial-deposit': 'Starting capital injected at the start, in today\'s purchasing power.',
            'amounts-method-deposit': 'Deposits escalate with the inflation rate so that the real monthly contribution remains constant in today\'s dollars.',
            'amounts-step4-heading': 'Calculate Real Wealth (Inflation-Adjusted)',
            'amounts-step4-text': 'For each scenario, final net worth (securities − debt) converts to inflation-adjusted dollars using the specified inflation rate. All wealth values display in today\'s purchasing power.',
            'amounts-step4-formula': 'Real Wealth = Nominal Net Worth / (1 + Inflation Rate)^Years',
            'amounts-step4-comparison': 'The monthly budget input represents a constant real contribution: each month the nominal deposit scales up with inflation, and total real deposits equal the initial equity plus the monthly budget multiplied by the number of months, both measured in today\'s purchasing power. All survival, ruin, and outperformance comparisons use real wealth against these real deposits.'
        },
        outcomes: {
            ruin: 'Ended with real net worth above zero but at or below total real deposits (lost money in real terms).',
            sucker: 'Ended above total real deposits, but at or below plain DCA in the same simulated market.',
            profit: 'Ended above total real deposits and above plain DCA in the same simulated market.'
        },
        results: {
            wealth: 'real wealth',
            histogramTitle: 'Final Real Wealth',
            histogramAxis: 'Final Real Wealth (Today\'s Purchasing Power)',
            depositsLine: 'Real Deposits',
            averagesAxis: 'Real value ($)'
        }
    }
};

const CopywritingHelpers = {
    /**
     * The texts for amounts at an inflation rate: nominal at 0 (or none given), real above it
     */
    getAmountTexts(inflationRate = 0) {
        return numberOr(inflationRate) > 0 ? AMOUNT_TEXTS.real : AMOUNT_TEXTS.nominal;
    },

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
     * Get growth rate text: the return before crashes
     */
    getGrowthRateText() {
        return `${STANDARD_MODE_DEFAULTS.GROWTH_RATE}%`;
    },

    /**
     * The return with crashes included, to one decimal: "11.9%"
     */
    getReturnWithCrashesText() {
        return formatPercentage(getReturnWithCrashes());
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
     * Get the default minimum equity to borrow, in dollars: "$5,000"
     */
    getMinEquityToBorrowText() {
        return formatMoney(DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW);
    },

    /**
     * Get inflation rate text
     */
    getInflationText() {
        return `${STANDARD_MODE_DEFAULTS.INFLATION_RATE}%`;
    },

    /**
     * Merton's jumps in Standard Mode: λ, the expected jumps per year
     */
    getJumpLambdaText() {
        return `${MERTON_PARAMS_DEFAULTS.JUMP_LAMBDA}`;
    },

    /**
     * The years between two jumps on average, 1 / λ, to the nearest year: λ 0.3483 → "3"
     */
    getYearsPerJumpText() {
        return `${Math.round(1 / MERTON_PARAMS_DEFAULTS.JUMP_LAMBDA)}`;
    },

    /**
     * μ, the mean of a jump's log-return: "−0.07"
     */
    getJumpMuText() {
        return `${MERTON_PARAMS_DEFAULTS.JUMP_MU}`.replace('-', '−');
    },

    /**
     * σ, the standard deviation of a jump's log-return
     */
    getJumpSigmaText() {
        return `${MERTON_PARAMS_DEFAULTS.JUMP_SIGMA}`;
    },

    /**
     * The drop of a jump at the mean log-return, 1 − e^μ, to the nearest percent: μ −0.07 → "7%"
     */
    getTypicalJumpDropText() {
        return `${Math.round((1 - Math.exp(MERTON_PARAMS_DEFAULTS.JUMP_MU)) * 100)}%`;
    },

    /**
     * The drop the page calls a big jump: "15%"
     */
    getBigJumpDropText() {
        return `${Math.round(BIG_JUMP_DROP * 100)}%`;
    },

    /**
     * The years between two jumps that cost BIG_JUMP_DROP or more, on average, to the nearest year:
     * 1 / (λ × the share of jumps whose log-return is at or below ln(1 − BIG_JUMP_DROP))
     */
    getYearsPerBigJumpText() {
        const { JUMP_LAMBDA, JUMP_MU, JUMP_SIGMA } = MERTON_PARAMS_DEFAULTS;
        const shareOfJumps = normalShareBelow((Math.log(1 - BIG_JUMP_DROP) - JUMP_MU) / JUMP_SIGMA);
        return `${Math.round(1 / (JUMP_LAMBDA * shareOfJumps))}`;
    },

    /**
     * The severe crash's default size, as its input shows it: "27.1%"
     */
    getSevereCrashText() {
        return `${getCrashInputs(MERTON_PARAMS_DEFAULTS).severeCrash}%`;
    },

    /**
     * The years between two crashes at least that big, on average, to the nearest year
     */
    getYearsPerSevereCrashText() {
        return `${Math.round(1 / (MERTON_PARAMS_DEFAULTS.JUMP_LAMBDA * SEVERE_CRASH_SHARE))}`;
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
     * The spread between the return with crashes included and the borrowing rate, to one decimal
     */
    getSpreadText() {
        return formatPercentage(getReturnWithCrashes() - getEffectiveBorrowingRate(STANDARD_MODE_DEFAULTS.PRIME_RATE, STANDARD_MODE_DEFAULTS.SPREAD_RATE));
    },

    /**
     * Get number of simulations text
     */
    getSimulationCountText() {
        return UI_CONSTANTS.SIMULATION_COUNT.toLocaleString();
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
                        <td>Leveraged DCA (DCA with part of each purchase borrowed)</td>
                        <td class="cell-orange">Kinda</td>
                        <td class="cell-orange">Kinda</td>
                        <td class="cell-green">Yes (According to models)</td>
                        <td class="cell-orange">Kinda (Interest can be tax deductible)</td>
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

            <h3 class="section-title-center">Dollar Cost Averaging, Now With Extra Danger</h3>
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
                <p>
                Leveraged DCA keeps the same automation and changes one number: the recurring
                investment is set higher than the amount deposited each month, in a
                <strong>margin account</strong>, which lends against the securities it holds:
                borrowing to invest, or leverage.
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
                In the US, both have held for nearly a century. While they do, each borrowed dollar
                earns more than it costs on average, so according to models, the more of
                each purchase is borrowed, the higher the expected return.
            </p>
            <p>
                Second, the catch. Leverage amplifies losses more than gains: with too much
                borrowed, the first major crash could have the broker sell the portfolio to
                repay its loan.
            </p>
            <p>
                So, there is theoretically a
                level that maximises growth without flying too close to the sun. Testing
                where it potentially sits is why this simulator exists.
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
                broker's limit (the margin-call LTV), the broker makes a <strong>margin call</strong>
                and sells securities to cut the debt, at the prices the fall left, which can leave
                the investor with less than they deposited. And when the account can't fund the
                recurring investment, the broker skips it
                (<a href="https://help.wealthsimple.com/hc/en-ca/articles/9544942923547-Set-up-a-recurring-investment"
                    target="_blank">Wealthsimple</a>).
                Below a minimum net worth (securities − debt), nothing new is borrowed:
                each deposit repays debt first, and only the cash left buys.
            </p>

            <div class="box box--info" id="leverage-per-purchase">
                <h3 class="section-title-left">Why I Define Constant Leverage From the Buying Side</h3>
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
     * Format strategy summary narrative with current values. medianDifference is the median, over
     * every run, of its final wealth minus plain DCA's in the same market. Both medians are said as
     * "half above, half below": the text names no statistic.
     */
    getStrategySummaryNarrative(targetLTV = 0, medianRealWealth = 0, medianDifference = 0, totalDeposits = 0, inflationRate = 0) {
        const target = numberOr(targetLTV);
        return {
            strategy: `The selected strategy buys at a <strong>purchasing LTV of ${formatPercentage(target * 100)}</strong> while the portfolio evolves through monthly market movements and deposits.`,
            outcomes: `Across these simulated outcomes, <strong>half end above a ${this.getAmountTexts(inflationRate).results.wealth} of ${formatMoney(medianRealWealth)}, against ${formatMoney(totalDeposits)} in deposits</strong>, and half below.`,
            leverageImpact: `Against plain DCA in the same market, <strong>leverage makes a difference of more than ${formatSignedMoney(medianDifference)} in half of the simulated markets</strong>, and less in the other half.`
        };
    },

    /**
     * The label of the histogram's line at the median final wealth
     */
    getMedianLineLabel(medianWealth) {
        return `${formatMoney(medianWealth)}: half end above, half below`;
    },

    /**
     * An outcome category's name, as the result cards and Outputs show it
     */
    getOutcomeLabel(type) {
        const labels = {
            // 💀 is used by the result card only: Outputs, before the calculator, doesn't announce it.
            skull: '💀',
            ruin: 'Ruin',
            sucker: 'Sucker',
            profit: 'Profit'
        };
        return labels[type] || '';
    },

    /**
     * Get the canonical outcome definition, at the inflation rate the amounts are shown at
     */
    getOutcomeDescription(type, inflationRate = 0) {
        const descriptions = {
            // The result card's only: Outputs, before the calculator, doesn't announce 💀.
            skull: 'Ended with net worth (securities − debt) at or below zero: nothing left, or debt the securities can\'t repay.',
            ...this.getAmountTexts(inflationRate).outcomes
        };
        return descriptions[type] || '';
    },

    /**
     * An outcome's share, in %, as its card shows it: "7.3%". One above zero that would round to
     * "0.0%" is "<0.1%", so a card shown for a few runs doesn't say there are none. The "<" is
     * escaped: the card is HTML.
     */
    getOutcomeShareHtml(percent) {
        const share = numberOr(percent);
        const rounded = share.toFixed(1);
        return share > 0 && rounded === '0.0' ? '&lt;0.1%' : `${rounded}%`;
    },

    /**
     * A level's share beside plain DCA's on the same paths, both in %: "plain DCA 5.0% · +2.0 points".
     * The difference of two shares is in percentage points, never percent, and carries no verdict.
     */
    getPlainDcaComparison(levelPercent, plainDcaPercent) {
        const level = Number(numberOr(levelPercent).toFixed(1));
        const plain = Number(numberOr(plainDcaPercent).toFixed(1));
        const points = Number((level - plain).toFixed(1));
        return `plain DCA ${plain.toFixed(1)}% · ${getSign(points)}${Math.abs(points).toFixed(1)} points`;
    },

    /**
     * Plain DCA's own Ruin share and survival rate, both in %, for the 0% summary.
     */
    getPlainDcaSummary(ruinPercent, survivalRate) {
        return `Plain DCA: ${numberOr(ruinPercent).toFixed(1)}% Ruin, ${numberOr(survivalRate).toFixed(1)}% survival.`;
    },

    getResultsReadyMessage() {
        return 'All leveraged strategies have been calculated.';
    },

};

// Make available globally
if (typeof window !== 'undefined') {
    window.CopywritingHelpers = CopywritingHelpers;
}
