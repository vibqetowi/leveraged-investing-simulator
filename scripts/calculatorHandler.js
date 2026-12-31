// Global state
let currentMode = 'standard';
let simulationResults = null; // Store last simulation results for slider interaction
const DEFAULT_STRATEGY_INDEX = 0;

function enableSliderScrollLock(root = document) {
    const activeLocks = new Map();
    let restoreQueued = false;

    const restoreSliderPositions = () => {
        restoreQueued = false;
        activeLocks.forEach((lock, slider) => {
            if (!slider.isConnected) {
                activeLocks.delete(slider);
                return;
            }

            const offset = slider.getBoundingClientRect().top - lock.top;
            if (offset !== 0) window.scrollBy(0, offset);
        });
    };

    const queueRestore = () => {
        if (restoreQueued || activeLocks.size === 0) return;
        restoreQueued = true;
        requestAnimationFrame(restoreSliderPositions);
    };

    const beginLock = (slider) => {
        activeLocks.set(slider, { top: slider.getBoundingClientRect().top });
    };

    const attachLock = (slider) => {
        if (slider.dataset.scrollLockEnabled === 'true') return;
        slider.dataset.scrollLockEnabled = 'true';
        slider.addEventListener('pointerdown', () => beginLock(slider));
        slider.addEventListener('touchstart', () => beginLock(slider), { passive: true });
        slider.addEventListener('focus', () => beginLock(slider));
        slider.addEventListener('input', queueRestore, true);
        ['change', 'pointerup', 'pointercancel', 'blur', 'touchend', 'touchcancel'].forEach((eventName) => {
            slider.addEventListener(eventName, () => activeLocks.delete(slider));
        });
    };

    root.querySelectorAll('input[type="range"]').forEach(attachLock);
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return;
                if (node.matches('input[type="range"]')) attachLock(node);
                node.querySelectorAll?.('input[type="range"]').forEach(attachLock);
            });
        });
        queueRestore();
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    return () => observer.disconnect();
}

if (typeof window !== 'undefined') {
    window.enableSliderScrollLock = enableSliderScrollLock;
}

function getStandardDefaults() {
    if (typeof window !== 'undefined' && window.STANDARD_MODE_DEFAULTS) {
        return window.STANDARD_MODE_DEFAULTS;
    }
    if (typeof config !== 'undefined' && config.STANDARD_MODE_DEFAULTS) {
        return config.STANDARD_MODE_DEFAULTS;
    }
    return STANDARD_MODE_DEFAULTS;
}

function setInputLocked(element, isLocked) {
    if (!element) return;
    // readOnly has no effect on <select>, so selects must lock via disabled instead.
    if (element.tagName === 'SELECT') {
        element.disabled = isLocked;
        element.classList.toggle('input-readonly', isLocked);
        return;
    }
    // Use a single lock path so all standard-mode fields look and behave the same.
    element.disabled = false;
    element.readOnly = isLocked;
    element.classList.toggle('input-readonly', isLocked);
}

/**
 * Mode Management (Standard vs Custom)
 */
function setMode(mode) {
    currentMode = mode;
    const isStandard = mode === 'standard';
    const standardModeButton = document.getElementById('standardMode');
    const customModeButton = document.getElementById('customMode');
    if (standardModeButton) standardModeButton.classList.toggle('btn--active', isStandard);
    if (customModeButton) customModeButton.classList.toggle('btn--active', !isStandard);
    
    document.getElementById('modeDescription').innerHTML = isStandard 
        ? CopywritingHelpers.getModeStandardDescription() 
        : CopywritingHelpers.getModeCustomDescription();
    
    ['growth', 'vol', 'marginCall', 'primeRate', 'spreadRate', 'inflationRate',
        'oscillatorSelect', 'tailModelSelect',
        'garchOmega', 'garchAlpha', 'garchBeta',
        'hestonKappa', 'hestonTheta', 'hestonSigmaV', 'hestonRho',
        'mertonJumpLambda', 'mertonJumpMu', 'mertonJumpSigma']
        .forEach(id => setInputLocked(document.getElementById(id), isStandard));
    
    // Show LTV input in both modes; the loan derivation stays hidden to the user
    const ltvSliderGroup = document.getElementById('ltvSliderGroup');
    if (ltvSliderGroup) ltvSliderGroup.classList.add('is-flex');
    const loanAmountGroup = document.getElementById('loanAmountGroup');
    if (loanAmountGroup) loanAmountGroup.classList.add('is-flex');
    
    // Configure LTV input and hidden loan amount based on mode
    const ltvSlider = document.getElementById('ltvSlider');
    const loanAmountInput = document.getElementById('loanAmount');
    
    const standardDefaults = getStandardDefaults();

    if (isStandard) {
        // Standard Mode: locked max purchasing LTV (40%)
        if (ltvSlider) {
            ltvSlider.max = standardDefaults.MAX_LTV;
            ltvSlider.value = standardDefaults.MAX_LTV;
            setInputLocked(ltvSlider, true);
        }
        if (loanAmountInput) {
            setInputLocked(loanAmountInput, true);
        }
        
        // Lock standard mode parameters
        document.getElementById('primeRate').value = standardDefaults.PRIME_RATE;
        document.getElementById('spreadRate').value = standardDefaults.SPREAD_RATE;
        document.getElementById('growth').value = standardDefaults.GROWTH_RATE;
        document.getElementById('vol').value = standardDefaults.VOLATILITY;
        document.getElementById('marginCall').value = standardDefaults.MARGIN_CALL_LTV;
        document.getElementById('inflationRate').value = standardDefaults.INFLATION_RATE;
        // Standard Mode always runs the GBM+Merton provider
        document.getElementById('oscillatorSelect').value = 'gbm';
        document.getElementById('tailModelSelect').value = 'merton';
        
        if (ltvSlider) {
            ltvSlider.classList.remove('strategy-slider--danger', 'strategy-slider--warning', 'strategy-slider--default');
        }
        
        // Calculate loan amount from LTV and collateral
        updateLoanFromSlider();
    } else {
        // Custom Mode: unlocked max purchasing LTV, 0 to 99% by 0.1
        if (ltvSlider) {
            ltvSlider.max = DEFAULT_INPUTS.CUSTOM_MAX_LTV;
            setInputLocked(ltvSlider, false);
        }
        if (loanAmountInput) {
            setInputLocked(loanAmountInput, false);
        }
    }
    updateMertonInputs();
    updateAmountTexts();
}

// Merton's jump inputs, each with its default.
const MERTON_INPUTS = {
    mertonJumpLambda: MERTON_PARAMS_DEFAULTS.JUMP_LAMBDA,
    mertonJumpMu: MERTON_PARAMS_DEFAULTS.JUMP_MU,
    mertonJumpSigma: MERTON_PARAMS_DEFAULTS.JUMP_SIGMA
};

/**
 * Show Merton's inputs only in Custom Mode with the Merton tail model. Hidden, they go back to
 * their defaults, so a run never uses a value the page doesn't show.
 */
function updateMertonInputs() {
    const isShown = currentMode === 'custom' && document.getElementById('tailModelSelect').value === 'merton';
    Object.entries(MERTON_INPUTS).forEach(([id, defaultValue]) => {
        document.getElementById(`${id}Group`).classList.toggle('is-hidden', !isShown);
        if (!isShown) document.getElementById(id).value = defaultValue;
    });
}

/**
 * Fill the page's texts about amounts, nominal or real, from the inflation input. The results'
 * own labels follow the rate they were run at instead (loanDetails.inflationRate).
 */
function updateAmountTexts() {
    const inflationRate = parseFloat(document.getElementById('inflationRate').value);
    const setText = (id, text) => {
        const element = document.getElementById(id);
        if (element) element.textContent = text;
    };
    Object.entries(CopywritingHelpers.getAmountTexts(inflationRate).page).forEach(([id, text]) => setText(id, text));
    // Outputs defines each outcome with the same words as the result cards. 💀 isn't
    // announced there: it first appears in the results (docs/DEVELOPMENT.md, Copy).
    ['ruin', 'sucker', 'profit'].forEach((type) => {
        setText(`outcome-${type}`, CopywritingHelpers.getOutcomeDescription(type, inflationRate));
    });
}

/**
 * Update loan amount based on LTV input (all modes)
 */
function updateLoanFromSlider() {
    const ltvEl = document.getElementById('ltvSlider');
    if (!ltvEl) return;
    const ltv = parseFloat(ltvEl.value) || 0;
    const collateral = parseFloat(document.getElementById('assetValue').value) || 0;
    const loanAmount = (collateral * ltv / 100).toFixed(0);

    updateLtvDisplay(ltv);
    const loanAmountInput = document.getElementById('loanAmount');
    if (loanAmountInput) loanAmountInput.value = loanAmount;
}

/**
 * Show the max purchasing LTV with its leverage ratio beside the input
 */
function updateLtvDisplay(ltvPercent) {
    const display = document.getElementById('ltvDisplay');
    if (display) display.textContent = CopywritingHelpers.getPurchasingLtvLabel(ltvPercent);
}

/**
 * Update loan amount when user edits it directly
 */
function updateLoanFromDirectInput() {
    const loanAmount = parseFloat(document.getElementById('loanAmount').value) || 0;
    const collateral = parseFloat(document.getElementById('assetValue').value) || 1;
    const ltv = (loanAmount / collateral * 100);
    
    // Update input and display
    const ltvEl = document.getElementById('ltvSlider');
    if (ltvEl) ltvEl.value = Math.round(ltv);
    updateLtvDisplay(Math.round(ltv));
}

/**
 * Update loan amount when collateral changes
 */
function updateLoanFromCollateral() {
    const ltvEl = document.getElementById('ltvSlider');
    if (!ltvEl) return;
    const ltv = parseFloat(ltvEl.value) || 0;
    const collateral = parseFloat(document.getElementById('assetValue').value) || 0;
    const loanAmount = (collateral * ltv / 100).toFixed(0);
    
    const loanAmountInput = document.getElementById('loanAmount');
    if (loanAmountInput) loanAmountInput.value = loanAmount;
}

/**
 * Main Simulation Runner - Uses WebAssembly if available, falls back to JS
 */
async function runSimulation() {
    console.log('[Script] runSimulation() called');
    if (!validateInputs()) {
        console.error('[Script] Input validation failed');
        return;
    }

    try {
        console.log('[Script] Calling runSimulationWithAdapter()...');
        const results = await runSimulationWithAdapter(getSimulationInputs());
        console.log('[Script] Results received from adapter:', results);
        
        if (!results) {
            console.error('[Script] No results returned from adapter');
            return null;
        }
        
        // Store results globally for slider interaction
        simulationResults = results;
        console.log('[Script] Results stored globally, strategies count:', results.strategies.length);
        
        // Display results (histogram and strategic report)
        console.log('[Script] Calling displayResults with full results object');
        displayResults(results);
        console.log('[Script] displayResults completed');
        
        return results;
    } catch (error) {
        console.error('[Script] Simulation error:', error);
        alert(CopywritingHelpers.getSimulationErrorMessage(error.message));
        return null;
    }
}

function resolveProviderId() {
    const oscillator = document.getElementById('oscillatorSelect')?.value;
    const tailModel = document.getElementById('tailModelSelect')?.value;
    const key = `${oscillator}+${tailModel}`;

    if (!(key in PROVIDER_ID_MAP)) {
        throw new Error(`Unsupported simulation combination: ${key}`);
    }

    const providerId = PROVIDER_ID_MAP[key];
    if (providerId !== 0 && providerId !== 1) {
        throw new Error(`Simulation combination is not implemented: ${key}`);
    }

    return providerId;
}

function getSimulationInputs() {
    const initialEquity = parseFloat(document.getElementById('assetValue').value);
    const loanAmount = parseFloat(document.getElementById('loanAmount').value);
    const years = parseFloat(document.getElementById('loanPeriod').value);
    const monthlyBudget = parseFloat(document.getElementById('monthlyBudget').value);
    const primeRate = parseFloat(document.getElementById('primeRate')?.value ?? STANDARD_MODE_DEFAULTS.PRIME_RATE) / 100;
    const spreadRate = parseFloat(document.getElementById('spreadRate')?.value ?? STANDARD_MODE_DEFAULTS.SPREAD_RATE) / 100;
    const interestRate = primeRate + spreadRate;
    const growth = parseFloat(document.getElementById('growth').value) / 100;
    const volatility = parseFloat(document.getElementById('vol').value) / 100;
    const inflation = parseFloat(document.getElementById('inflationRate').value) / 100;
    const marginCallLTV = parseFloat(document.getElementById('marginCall').value) / 100;
    const minEquityToBorrow = parseFloat(document.getElementById('minEquityToBorrow').value);
    const jumpLambda = parseFloat(document.getElementById('mertonJumpLambda').value);
    const jumpMu = parseFloat(document.getElementById('mertonJumpMu').value);
    const jumpSigma = parseFloat(document.getElementById('mertonJumpSigma').value);
    const maxLTV = parseFloat(document.getElementById('ltvSlider').value) / 100;
    const months = years * 12;
    return {
        initialEquity,
        loanAmount,
        years,
        monthlyBudget,
        interestRate,
        primeRate,
        spreadRate,
        growth,
        volatility,
        inflation,
        marginCallLTV,
        minEquityToBorrow,
        jumpLambda,
        jumpMu,
        jumpSigma,
        maxLTV,
        simulationCount: UI_CONSTANTS.SIMULATION_COUNT,
        marketsPerBatch: UI_CONSTANTS.MARKETS_PER_BATCH,
        numStrategies: UI_CONSTANTS.NUM_STRATEGIES - 1,
        statsConfig: {
            retainedPercentile: UI_CONSTANTS.WEALTH_PERCENTILES.retained,
            medianPercentile: UI_CONSTANTS.WEALTH_PERCENTILES.median,
            histogramBins: UI_CONSTANTS.HISTOGRAM_BINS,
            maxHistogramBins: UI_CONSTANTS.MAX_HISTOGRAM_BINS
        },
        providerId: currentMode === 'custom' ? resolveProviderId() : STANDARD_MODE_DEFAULTS.SIMULATOR.id,
        months
    };
}


// 💀 is shown, as a card and a bar, only for a level that has 💀 outcomes
// (docs/DEVELOPMENT.md, Copy).
function hasSkullOutcomes(strategy) {
    return (strategy?.trinaryStats?.skullPercent ?? 0) > 0;
}

function updateSummary(strategyIndex) {
    if (!simulationResults) return;
    
    const strategy = simulationResults.strategies[strategyIndex];
    if (!strategy) return;
    
    const currentLtvPercent = Number((strategy.targetLTV ?? 0) * 100);
    const isBaseCase = strategyIndex === 0 || currentLtvPercent === 0;

    const summaryBox = document.getElementById('dynamicSummary');
    const medianRealWealth = strategy.medianWealth ?? 0;

    // Plain DCA in the levels' own markets (simulationOrchestrator.js readResults):
    // every level's figures are shown beside these.
    const plainDca = strategy.plainDca ?? simulationResults.plainDca;

    // Base Case (0% LTV) Summary: no self-comparison, no outcome grid
    if (isBaseCase) {
        const plainDcaLine = plainDca
            ? `<p class="plain-dca-summary">${CopywritingHelpers.getPlainDcaSummary(plainDca.ruinPercent, plainDca.survivalRate)}</p>`
            : '';
        summaryBox.innerHTML = `${plainDcaLine}<div class="box box--info" style="margin-bottom: 1rem;">
            <strong>Results Ready:</strong> ${CopywritingHelpers.getResultsReadyMessage()}
           </div>`;
        return;
    }

    // Leveraged Strategy (>0% LTV) Summary
    // Use pre-calculated trinary statistics from orchestrator results
    const trinaryStats = strategy.trinaryStats;
    const totalDeposits = strategy.totalDeposits ?? 0;
    const inflationRate = simulationResults.loanDetails.inflationRate;

    // Get narrative text from copywriting helpers
    const narrative = CopywritingHelpers.getStrategySummaryNarrative(strategy.targetLTV ?? 0, medianRealWealth, strategy.differences.mean, totalDeposits, inflationRate);

    // An outcome's average difference from plain DCA; one with no run has none.
    const averageDifference = (type) => (trinaryStats[`${type}Percent`] > 0
        ? `<div class="outcome-average">${CopywritingHelpers.getAverageDifference(strategy.differences.outcomeMeans[type])}</div>`
        : '');

    // One card per outcome, worst first; 💀's only for a level that has 💀 outcomes.
    const outcomeCard = (type, comparisonHtml = '') => `
            <div class="outcome-card outcome-card-${type}">
                <div class="outcome-percent outcome-percent-${type}">${trinaryStats[`${type}Percent`].toFixed(1)}%</div>
                ${comparisonHtml}
                ${averageDifference(type)}
                <div class="outcome-label">${CopywritingHelpers.getOutcomeLabel(type)}</div>
                <div class="outcome-description">${CopywritingHelpers.getOutcomeDescription(type, inflationRate)}</div>
            </div>`;
    const showSkull = hasSkullOutcomes(strategy);
    const ruinComparison = plainDca
        ? `<div class="outcome-comparison">${CopywritingHelpers.getPlainDcaComparison(trinaryStats.ruinPercent, plainDca.ruinPercent)}</div>`
        : '';

    // Build the summary HTML
    let summaryHTML = `
        <!-- OUTCOME ZONES GRID -->
        <div class="outcome-grid${showSkull ? ' outcome-grid--four' : ''}">
            ${showSkull ? outcomeCard('skull') : ''}
            ${outcomeCard('ruin', ruinComparison)}
            ${outcomeCard('sucker')}
            ${outcomeCard('profit')}
        </div>

        <p>${narrative.strategy}</p>
        <p>${narrative.outcomes}</p>
        <p>${narrative.leverageImpact}</p>
        
        `;

    
    summaryBox.innerHTML = summaryHTML;
   
}

function renderSecuritiesDebtChart(strategyIndex) {
    if (!simulationResults || typeof Plotly === 'undefined') return;

    const strategy = simulationResults.strategies[strategyIndex];
    // Plain DCA's average in the levels' own markets (simulationOrchestrator.js readResults).
    const plainDca = strategy?.plainDca ?? simulationResults.plainDca;
    const loanDetails = simulationResults.loanDetails;
    if (!strategy || !plainDca || !strategy.meanSecuritiesPath || !strategy.meanDebtPath || !plainDca.meanSecuritiesPath) return;

    const months = loanDetails.months ?? Math.round((loanDetails.years ?? 0) * 12);
    const timePoints = Array.from({ length: months + 1 }, (_, month) => month / 12);
    const resultTexts = CopywritingHelpers.getAmountTexts(loanDetails.inflationRate).results;
    const totalDeposits = Array.from(
        { length: months + 1 },
        (_, month) => loanDetails.initialEquity + loanDetails.monthlyBudget * month
    );
    const styles = getComputedStyle(document.documentElement);
    const traces = [
        {
            x: timePoints,
            y: strategy.meanSecuritiesPath,
            type: 'scatter',
            mode: 'lines',
            name: 'Average Securities (Leveraged)',
            line: { color: styles.getPropertyValue('--md-chart-leveraged').trim(), width: 2 }
        },
        {
            x: timePoints,
            y: plainDca.meanSecuritiesPath,
            type: 'scatter',
            mode: 'lines',
            name: 'Average Securities (Unleveraged DCA)',
            line: { color: styles.getPropertyValue('--md-chart-unleveraged').trim(), width: 2 }
        },
        {
            x: timePoints,
            y: strategy.meanDebtPath,
            type: 'scatter',
            mode: 'lines',
            name: 'Average Debt',
            line: { color: styles.getPropertyValue('--md-error').trim(), width: 2, dash: 'dash' }
        },
        {
            x: timePoints,
            y: totalDeposits,
            type: 'scatter',
            mode: 'lines',
            name: resultTexts.depositsLine,
            line: { color: styles.getPropertyValue('--md-text-muted').trim(), width: 2, dash: 'dot' }
        }
    ];

    return Plotly.react('securitiesDebtChart', traces, {
        title: 'Average Wealth Values',
        xaxis: { title: 'Years' },
        yaxis: { title: resultTexts.averagesAxis },
        hovermode: 'x unified',
        margin: { t: 48, r: 24, b: 48, l: 64 },
        autosize: true
    }, { responsive: true });
}

/**
 * Display Results and Initialize Interactive Elements
 * @param {Object} results - Full results object from adapter {strategies, loanDetails, benchmark}
 */
function displayResults(results) {
    console.log('[DisplayResults] Called with results:', results);
    simulationResults = results;

    const data = results.strategies;
    const loanDetails = results.loanDetails;
    const presentValue = loanDetails.initialEquity;
    
    const summary = document.getElementById('summary');
    const targetIndex = DEFAULT_STRATEGY_INDEX;
    const currentStrategy = data[targetIndex] ?? results.benchmark ?? { targetLTV: 0 };
    const currentLtvPercent = Number((currentStrategy.targetLTV ?? 0) * 100);

    const slider = document.getElementById('strategySlider');
    if (slider) {
        slider.min = 0;
        slider.max = Math.max(0, data.length - 1);
        slider.value = targetIndex;
    }

    updateSliderPills(targetIndex);
    updateSummary(targetIndex);
    
    // Show results div FIRST so Plotly can calculate proper dimensions
    document.getElementById('results').classList.add('is-visible');
    
    // Then render histogram with proper sizing
    console.log('[DisplayResults] Rendering histogram for strategy index:', targetIndex);
    renderHistogram(targetIndex);
    renderDifferenceChart(targetIndex);
    renderSecuritiesDebtChart(targetIndex);
}

/**
 * Handle Slider Input Event
 */
function handleSliderChange(event) {
    const strategyIndex = parseInt(event.target.value);
    updateSliderPills(strategyIndex);
    renderHistogram(strategyIndex);
    renderDifferenceChart(strategyIndex);
    renderSecuritiesDebtChart(strategyIndex);
    updateSummary(strategyIndex);
}

/**
 * Handle Calculate button with loading state
 */
async function handleCalculate() {
    const button = document.getElementById('calculateBtn');
    if (!button) {
        await runSimulation();
        return;
    }

    button.disabled = true;
    button.classList.add('loading');
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Calculating...';

    // Use setTimeout to allow the UI to update with the loading state
    setTimeout(async () => {
        try {
            await runSimulation();
        } finally {
            button.innerHTML = 'Calculate';
            button.classList.remove('loading');
            button.disabled = false;
        }
    }, 0);
}

/**
 * Update Slider Pill States and Percentages
 */
function updateSliderPills(activeIndex) {
    if (!simulationResults) return;
    
    const selectedStrategy = simulationResults.strategies[activeIndex];
    
    if (!selectedStrategy) return;
    
    // Update selected strategy statistics
    const selectedLtvSpan = document.getElementById('selectedLtv');
    const survivalRateSpan = document.getElementById('survivalRate');
    const outperformanceRateSpan = document.getElementById('outperformanceRate');
    const dcaMeanComparison = document.getElementById('dcaMeanComparison');
    const dcaSurvivalComparison = document.getElementById('dcaSurvivalComparison');
    const dcaSurvivalRateSpan = document.getElementById('dcaSurvivalRate');

    if (selectedLtvSpan && survivalRateSpan && outperformanceRateSpan) {
        selectedLtvSpan.textContent = (selectedStrategy.targetLTV * 100).toFixed(1) + "%";

        const plainDca = selectedStrategy.plainDca ?? simulationResults.plainDca;
        const isBaseline = activeIndex === 0 || Number(selectedStrategy.targetLTV ?? 0) === 0;
        // At 0% the level is plain DCA: its survival is plain DCA's on the levels' paths,
        // the one number every other level is shown beside.
        const survivalRate = isBaseline && plainDca ? plainDca.survivalRate : selectedStrategy.survivalRate;
        const outperformanceRate = selectedStrategy.trinaryStats?.profitPercent || 0;

        survivalRateSpan.textContent = Math.round(survivalRate);
        outperformanceRateSpan.textContent = Math.round(outperformanceRate);
        dcaMeanComparison.hidden = isBaseline;
        if (dcaSurvivalComparison && dcaSurvivalRateSpan) {
            dcaSurvivalComparison.hidden = isBaseline || !plainDca;
            dcaSurvivalRateSpan.textContent = plainDca ? Math.round(plainDca.survivalRate) : '--';
        }
    }
}

/**
 * Input Validation
 */
function validateInputs() {
    const inputs = ['loanPeriod', 'assetValue', 'monthlyBudget', 'primeRate', 'spreadRate', 'growth', 'vol', 'marginCall', 'minEquityToBorrow', 'inflationRate',
        'mertonJumpLambda', 'mertonJumpMu', 'mertonJumpSigma'];

    for (const id of inputs) {
        const element = document.getElementById(id);
        if (element && !element.disabled) {
            const value = parseFloat(element.value);
            // A jump's mean log-return: a crash's is below zero.
            const canBeNegative = id === 'mertonJumpMu';
            if (isNaN(value) || (value < 0 && !canBeNegative)) {
                const label = element.closest('.input-group')?.querySelector('label');
                const labelText = label ? label.textContent : id;
                alert(`Please enter a valid ${canBeNegative ? '' : 'non-negative '}number for ${labelText}`);
                return false;
            }
        }
    }

    const years = parseFloat(document.getElementById('loanPeriod')?.value);
    if (years > DEFAULT_INPUTS.MAX_LOAN_PERIOD) {
        alert(`The Simulation Period can be at most ${DEFAULT_INPUTS.MAX_LOAN_PERIOD} years.`);
        return false;
    }

    return true;
}

/**
 * Initialize Application
 */
document.addEventListener('DOMContentLoaded', () => {
    enableSliderScrollLock();
    const setText = (id, text) => {
        const element = document.getElementById(id);
        if (element) element.textContent = text;
    };

    const copy = {
        'growth-tooltip': CopywritingHelpers.getGrowthRateText(),
        'volatility-tooltip': CopywritingHelpers.getVolatilityText(),
        'prime-rate-tooltip': CopywritingHelpers.getPrimeRateText(),
        'spread-rate-tooltip': CopywritingHelpers.getSpreadRateText(),
        'interest-rate-tooltip': CopywritingHelpers.getInterestRateText(),
        'margin-call-tooltip': CopywritingHelpers.getMarginCallText(),
        'min-equity-to-borrow-tooltip': CopywritingHelpers.getMinEquityToBorrowText(),
        'max-ltv-tooltip': CopywritingHelpers.getMaxLTVText(),
        'interest-reference-1': CopywritingHelpers.getInterestRateText(),
        'growth-reference-1': CopywritingHelpers.getGrowthRateText(),
        'spread-reference-1': CopywritingHelpers.getSpreadText(),
        'interest-reference-1b': CopywritingHelpers.getInterestRateText(),
        'margin-reference-4': CopywritingHelpers.getMarginCallText(),
        'prime-rate-assumptions': CopywritingHelpers.getPrimeRateText(),
        'spread-rate-assumptions': CopywritingHelpers.getSpreadRateText(),
        'interest-rate-assumptions': CopywritingHelpers.getInterestRateText(),
        'growth-assumptions': CopywritingHelpers.getGrowthRateText(),
        'volatility-assumptions': CopywritingHelpers.getVolatilityText(),
        'margin-assumptions': CopywritingHelpers.getMarginCallText(),
        'inflation-assumptions': CopywritingHelpers.getInflationText(),
        'jump-lambda-method': CopywritingHelpers.getJumpLambdaText(),
        'jump-years-method': CopywritingHelpers.getYearsPerJumpText(),
        'jump-mu-method': CopywritingHelpers.getJumpMuText(),
        'jump-sigma-method': CopywritingHelpers.getJumpSigmaText(),
        'jump-drop-method': CopywritingHelpers.getTypicalJumpDropText(),
        'jump-big-drop-method': CopywritingHelpers.getBigJumpDropText(),
        'jump-big-years-method': CopywritingHelpers.getYearsPerBigJumpText(),
        'growth-reference-2': CopywritingHelpers.getGrowthRateText(),
        'volatility-reference-1': CopywritingHelpers.getVolatilityText(),
        'jump-lambda-assumptions': CopywritingHelpers.getJumpLambdaText(),
        'jump-drop-assumptions': CopywritingHelpers.getTypicalJumpDropText(),
        'jump-years-assumptions': CopywritingHelpers.getYearsPerJumpText(),
        'sim-count-method': CopywritingHelpers.getSimulationCountText(),
        'sim-count-step3-2': CopywritingHelpers.getSimulationCountText(),
        'loan-period-assumptions': DEFAULT_INPUTS.LOAN_PERIOD
    };
    Object.entries(copy).forEach(([id, text]) => setText(id, text));

    // The definitions beside these labels depend on the inflation rate: updateAmountTexts.
    ['ruin', 'sucker', 'profit'].forEach((type) => {
        setText(`outcome-label-${type}`, `${CopywritingHelpers.getOutcomeLabel(type)}:`);
    });

    const constantPreamble = document.getElementById('constant-leverage-dca-copy');
    const lifecyclePreamble = document.getElementById('lifecycle-investing-copy');

    if (constantPreamble) {
        constantPreamble.innerHTML = CopywritingHelpers.getConstantPreambleHtml();
    }
    if (lifecyclePreamble) {
        lifecyclePreamble.innerHTML = CopywritingHelpers.getLifecyclePreambleHtml();
    }

    document.querySelectorAll('.box--info').forEach((box) => {
        box.classList.add('is-collapsed');
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'button');
        box.setAttribute('aria-expanded', 'false');

        const toggleBox = () => {
            const isCollapsed = box.classList.toggle('is-collapsed');
            box.setAttribute('aria-expanded', String(!isCollapsed));
        };

        box.addEventListener('click', toggleBox);
        box.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleBox();
            }
        });
    });

    const switchPreamble = (mode) => {
        const panels = {
            constant: document.getElementById('constant-leverage-dca-copy'),
            lifecycle: document.getElementById('lifecycle-investing-copy')
        };

        Object.entries(panels).forEach(([key, panel]) => {
            if (!panel) return;
            const show = key === mode;
            panel.hidden = !show;
        });

        document.querySelectorAll('.nav-tab').forEach(button => {
            const isActive = button.dataset.preamble === mode;
            button.classList.toggle('active', isActive);
        });
    };

    document.querySelectorAll('.nav-tab').forEach(button => {
        button.addEventListener('click', () => switchPreamble(button.dataset.preamble));
    });
    switchPreamble(document.querySelector('.nav-tab.active')?.dataset.preamble || 'constant');

    document.getElementById('jumpToCalculator')?.addEventListener('click', () => {
        document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('standardMode')?.addEventListener('click', () => setMode('standard'));
    document.getElementById('customMode')?.addEventListener('click', () => setMode('custom'));
    document.getElementById('calculateBtn')?.addEventListener('click', handleCalculate);
    document.getElementById('assetValue')?.addEventListener('input', updateLoanFromCollateral);
    document.getElementById('ltvSlider')?.addEventListener('input', updateLoanFromSlider);
    document.getElementById('loanAmount')?.addEventListener('input', updateLoanFromDirectInput);
    document.getElementById('inflationRate')?.addEventListener('input', updateAmountTexts);
    document.getElementById('tailModelSelect')?.addEventListener('change', updateMertonInputs);

    // Initialize input values from config
    document.getElementById('loanPeriod').value = DEFAULT_INPUTS.LOAN_PERIOD;
    document.getElementById('loanPeriod').max = DEFAULT_INPUTS.MAX_LOAN_PERIOD;
    document.getElementById('monthlyBudget').value = DEFAULT_INPUTS.MONTHLY_BUDGET;
    document.getElementById('assetValue').value = DEFAULT_INPUTS.STARTING_DEPOSIT;
    // Editable in both modes, so setMode never resets it.
    document.getElementById('minEquityToBorrow').value = DEFAULT_INPUTS.MIN_EQUITY_TO_BORROW;

    // Initialize LTV input with correct starting value
    const ltvEl = document.getElementById('ltvSlider');
    if (ltvEl) {
        ltvEl.value = DEFAULT_INPUTS.STARTING_LTV;
    }
    updateLtvDisplay(DEFAULT_INPUTS.STARTING_LTV);
    
    // Calculate and set initial loan amount
    const initialLoanAmount = (DEFAULT_INPUTS.STARTING_DEPOSIT * DEFAULT_INPUTS.STARTING_LTV / 100).toFixed(0);
    document.getElementById('loanAmount').value = initialLoanAmount;

    // Pre-fill future mechanism parameter inputs; they remain hidden until their simulators are compiled.
    document.getElementById('garchOmega').value = GARCH_PARAMS_DEFAULTS.OMEGA;
    document.getElementById('garchAlpha').value = GARCH_PARAMS_DEFAULTS.ALPHA;
    document.getElementById('garchBeta').value = GARCH_PARAMS_DEFAULTS.BETA;
    document.getElementById('hestonKappa').value = HESTON_PARAMS_DEFAULTS.KAPPA;
    document.getElementById('hestonTheta').value = HESTON_PARAMS_DEFAULTS.THETA;
    document.getElementById('hestonSigmaV').value = HESTON_PARAMS_DEFAULTS.SIGMA_V;
    document.getElementById('hestonRho').value = HESTON_PARAMS_DEFAULTS.RHO;

    // Set initial mode to standard
    setMode('standard');
    
    // Attach strategy slider event listener
    const slider = document.getElementById('strategySlider');
    if (slider) {
        slider.addEventListener('input', handleSliderChange);
    }
});

// The stylesheet's properties each outcome is drawn with, in stacking order, worst first.
const OUTCOME_BARS = {
    skull: { color: '--md-chart-skull' },
    ruin: { color: '--md-error', opacity: '--md-chart-ruin-opacity' },
    sucker: { color: '--md-warning-border', opacity: '--md-chart-outcome-opacity' },
    profit: { color: '--md-success', opacity: '--md-chart-outcome-opacity' }
};

function getStyleProperty(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function getBinCentres({ numBins, binStart, binWidth }) {
    return Array.from({ length: numBins }, (_, bin) => binStart + (bin + 0.5) * binWidth);
}

// One outcome's shares as bars over stats.wasm's bins ({ numBins, binStart, binWidth, shares }).
function getOutcomeBar(bins, outcome, name = CopywritingHelpers.getOutcomeLabel(outcome), color = OUTCOME_BARS[outcome].color) {
    const { opacity } = OUTCOME_BARS[outcome];
    return {
        x: getBinCentres(bins),
        y: bins.shares[outcome],
        type: 'bar',
        name,
        opacity: opacity ? Number(getStyleProperty(opacity)) : 1,
        marker: { color: getStyleProperty(color) },
        width: bins.binWidth
    };
}

// A leveraged level's outcomes, stacked; 💀, in black, only for a level that has 💀 outcomes.
function getOutcomeBars(strategy, bins) {
    return Object.keys(OUTCOME_BARS)
        .filter((outcome) => outcome !== 'skull' || hasSkullOutcomes(strategy))
        .map((outcome) => getOutcomeBar(bins, outcome));
}

// stats.wasm bins and classifies (strategy.histogram: each outcome's share of all runs per
// bin, and plain DCA's, on one set of bins for every level); the chart draws its arrays as they are.
function renderHistogram(strategyIndex) {
    if (!simulationResults || typeof Plotly === 'undefined') return;
    const strategy = simulationResults.strategies[strategyIndex];
    if (!strategy?.histogram) return;

    const isBaseline = strategyIndex === 0 || Number(strategy.targetLTV ?? 0) === 0;
    const { histogram } = strategy;
    const { binStart, viewEnd, tallestShare, dcaShares } = histogram;

    const traces = isBaseline
        // Plain DCA can't beat itself: stats calls its survivors Sucker, shown as above deposits.
        ? [
            getOutcomeBar(histogram, 'ruin', 'DCA below deposits'),
            getOutcomeBar(histogram, 'sucker', 'DCA above deposits', '--md-chart-dca-survival')
        ]
        : [
            ...getOutcomeBars(strategy, histogram),
            // Plain DCA on the same paths, an outline over the stacked bars.
            {
                x: getBinCentres(histogram),
                y: dcaShares,
                type: 'scatter',
                mode: 'lines',
                name: 'DCA Benchmark',
                line: { shape: 'hvh', color: getStyleProperty('--md-chart-dca-overlay'), width: 2 }
            }
        ];

    const resultTexts = CopywritingHelpers.getAmountTexts(simulationResults.loanDetails.inflationRate).results;
    return Plotly.react('histogramChart', traces, {
        title: `${resultTexts.histogramTitle} (Strategy ${strategyIndex + 1})`,
        barmode: 'stack',
        bargap: 0,
        // The same view and scale at every level, so plain DCA's outline never moves: dragging
        // sideways scrolls to the bins beyond it. 5% of headroom above the tallest bar.
        dragmode: 'pan',
        xaxis: {
            title: `${resultTexts.histogramAxis}, drag sideways to scroll`,
            tickformat: '$,.0f',
            range: [binStart, viewEnd]
        },
        yaxis: { title: 'Probability', tickformat: '.1%', range: [0, tallestShare * 1.05], fixedrange: true },
        margin: { t: 64, b: 72, l: 72, r: 24 },
        autosize: true
    }, { responsive: true, displaylogo: false });
}

// Each run's final wealth minus plain DCA's in the same market (strategy.differences, binned by
// stats.wasm with an edge at $0). Plain DCA has none: the chart is absent at 0%.
function renderDifferenceChart(strategyIndex) {
    if (!simulationResults || typeof Plotly === 'undefined') return;
    const strategy = simulationResults.strategies[strategyIndex];
    if (!strategy) return;

    const isBaseline = strategyIndex === 0 || Number(strategy.targetLTV ?? 0) === 0;
    // Shown before it is drawn: Plotly measures the div.
    document.getElementById('differenceChart').hidden = isBaseline;
    if (isBaseline) return;

    const { differences } = strategy;
    const resultTexts = CopywritingHelpers.getAmountTexts(simulationResults.loanDetails.inflationRate).results;
    return Plotly.react('differenceChart', getOutcomeBars(strategy, differences), {
        title: CopywritingHelpers.getDifferenceChartTitle(),
        barmode: 'stack',
        bargap: 0,
        // The differences spread with leverage, so each level has its own bins, view and scale.
        dragmode: 'pan',
        xaxis: {
            title: `${resultTexts.differenceAxis}, drag sideways to scroll`,
            tickformat: '$,.0f',
            range: [differences.viewStart, differences.viewEnd]
        },
        yaxis: { title: 'Probability', tickformat: '.1%', fixedrange: true },
        // $0, over the bars: leverage added wealth to its right and cost wealth to its left.
        shapes: [{
            type: 'line',
            x0: 0,
            x1: 0,
            yref: 'paper',
            y0: 0,
            y1: 1,
            line: { color: getStyleProperty('--md-text-primary'), width: 2, dash: 'dash' }
        }],
        margin: { t: 64, b: 72, l: 72, r: 24 },
        autosize: true
    }, { responsive: true, displaylogo: false });
}

