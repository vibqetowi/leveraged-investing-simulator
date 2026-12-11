# Plan

Goal, in order: **the text before the calculator, made MECE (C1 part 2)
→ CI for the release workflow (F) → Merton inputs (H) → leveraged DCA
engine (C2) → discretionary reserve (D) → copy after the calculator
keeps only planned promises (L) → DataFlow.md follows the review (I).**
The simulator models one behaviour: an investor with a monthly budget and
a margin account sets a recurring buy larger than the budget, lets the
margin account lend the difference, and meets margin calls when they
come. Every purchase is made at the same purchasing LTV, whatever the
portfolio's own LTV is. The docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-11: `dev` at `748ec7e` (C1 part 1, "Part of #5"),
4 commits ahead of `main` (`81ef2ff`), 0 behind. Uncommitted: the
setup's rewrite of `CLAUDE.md`, the deletion of
`docs/directory-structure.md` and `tools/directory_mapper.py`, a new
`.gitattributes` (`* text=auto eol=lf`), and this review's doc edits.
Open issues: #4 (bug fixes, `ac73b09`), #6 (architecture review,
`8c1ac7e`), #7 (brandbook, `20b231a`), each landed on `dev` and closed
when the release reaches `main`; #5 (C1, half done). F, H, C2, D, L and
I open their issues under their `/go`.

## Commits

- **C1 part 2. The text before the calculator, MECE** (#5; C1.49,
  C1.51 to C1.54): next; lines to be written for sign-off, then `/go C1`.
  Ends `Closes #5`; squashed into part 1 before the release.
- **F. CI for the release workflow** (F.1, F.2): signed off, waiting for
  `/go F`.
- **H. Merton inputs reach the engine** (H.1 to H.4): signed off; before
  C2 (both change `math.ts`).
- **C2. Leverage engine: leveraged DCA** (C2.1 to C2.12): signed off;
  after C1 and H. Makes the engine true to the docs.
- **D. Discretionary reserve** (D.1 to D.3): signed off; after C2.
  `v0.4.0` is released after D.
- **L. Copy after the calculator: only planned promises** (L.1, L.2):
  signed off; after D.
- **I. DataFlow.md follows the review** (I.1, I.2): after C2 and D.
  Docs only.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| — | Nothing awaits sign-off. | | | |

## Your steps

### Now

- Commit what is uncommitted (the setup's `CLAUDE.md`, the deleted mapper
  files, `.gitattributes`, this review's docs). `.gitattributes`
  renormalises line endings: git warned it will rewrite CRLF to LF in 46
  tracked files the next time it touches them. Commands at the end of
  the review reply.
- `git branch -D backup/pre-rewrite`, once you no longer need the
  pre-rewrite history.

### Before the next release

- Squash C1 part 2 into part 1, so `dev` keeps one commit per issue. I
  write the rebase when part 2 is committed.

### After commits H, C2 and D

- `npm run asbuild`, then commit the rebuilt `build/` with the source
  (DEVELOPMENT.md, Change workflow 2).
- After C2: `npm run dev`, Custom Mode: the max purchasing LTV slider
  reaches 98.0% / 50x and 99.0% / 100x; the strategies are spread out in
  leverage (C2.9).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| C1.53 | The text before the calculator says each idea once, in the section that owns it. | [x] | Your instruction (2026-12-11): it says "leverage pays" five times. Map in [C1 part 2](#c1-part-2-the-text-before-the-calculator-mece). Takes in C1.44 (where it breaks) and C1.47 (median vs mean). | |
| C1.54 | Read Ayres and Nalebuff's strategy before writing the thesis lines. | [x] | Follows from TRANSPARENCY-7; [gap-audit](gap-audit.md) 3. | |
| C1.49 | The judgement audit: K1, K5, K6 and K8 as [C1-judgements](#c1-judgements-what-reads-as-a-verdict-brandbook-538-534) words them, and K2 sourced before commit. | [x] | Your answer (2026-12-11). K3 and K7 stay as they are. | |
| L.1 | Cut the "future backtest mode … eliminating calibration disputes entirely" promise (`index.html:444`, `:467`). | [x] | Your answer: cut both. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators (GARCH, MS-GARCH, Heston) and the stochastic prime are parked as one long-term project; the saga IDs and the deposit-model part of the function names are cut. | [x] | Your answer: "other oscillators are parked". The rest takes my recommendation ([I in full](#i-dataflowmd-follows-the-review-i1-i2)). | |
| C1.51 | The preamble's stray closing `</div>` (`copywritingHelper.js:384`) goes. | [x] | Bug fix: it closes nothing the preamble opens. | |
| C1.52 | The code comments that cite `documentation/DataFlow.md` cite `docs/DataFlow.md`; `_config.yml` excludes `docs/DataFlow.md`. | [x] | Follows from the move: `assembly/index.ts:17`, `assembly/stats.ts:15`, `config.js:55`, `scripts/simulationOrchestrator.js:143`; `_config.yml:10`. | |
| F.1 | Deploy Pages only after Tests pass on `main`. | [x] | Your answer. | |
| F.2 | Run the benchmark only on release pull requests. | [x] | You ticked it. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.4 | Merton's default mean jump: `JUMP_MU` −0.258, not −0.225. | [x] | Bug fix, H in full. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| C2.1 | Each month buys `budget / (1 − LTV)` and borrows the difference. | [x] | Your answer. | |
| C2.2 | Interest stays capitalized. | [x] | Your answer; `math.ts:180-182`. | |
| C2.3 | The deposit repays debt first; the recurring buy is drawn wholly on margin. | [x] | Your step order (C2.11). | |
| C2.4 | No borrowing to bring the LTV back to target. | [x] | Your instruction. | |
| C2.6 | The max purchasing LTV slider, "98.0% / 50x leverage": Custom 0 to 99% by 0.1, Standard locked at 40%. | [x] | Your instructions. | |
| C2.7 | The "max test LTV" comments and the "DCA Ruin" / "DCA Survived" chart labels. | [x] | In C2's files. | |
| C2.9 | Space the strategies evenly in leverage. | [x] | Bug fix. | |
| C2.10 | The recurring buy is skipped when buying power is below the purchase. | [x] | Model fix: Wealthsimple skips it ([help centre](https://help.wealthsimple.com/hc/en-ca/articles/9544942923547-Set-up-a-recurring-investment)). | |
| C2.11 | The monthly step: market, interest, deposit repays debt, margin check, recurring buy if fundable. | [x] | Your proposal, with C2-step's funding test. | |
| C2.12 | The Lifecycle Investing link points to NBER w14094, not w5793 (`index.html:487`). | [x] | Bug fix: w5793 is an unrelated paper. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| L.2 | The GBM line "assumes each month's return is independent … obviously completely false" (`index.html:370`) names the weakness GBM has for this page. | [x] | Finance correction, mine to settle once sourced: [L in full](#l-copy-after-the-calculator-only-planned-promises-l1-to-l3). | |

## The items in full

### C1 part 2. The text before the calculator, MECE

Everything from the disclaimer (`index.html:23`) to the calculator
(`index.html:80`), with the preamble from
`scripts/copywritingHelper.js:129-387`, checked at `748ec7e`.

**C1-map, each idea and where it is said today:**

| Idea | Said today | Owner after |
| --- | --- | --- |
| Borrowing could beat DCA ("leverage pays") | table cell "Yes (According to models)" (`copywritingHelper.js:175`); "could also potentially unlock excess returns" (`:232-233`); "returns could potentially exceed the cost of borrowing" (`:321-322`); "On paper, leverage pays" (`:363`); "more leverage means higher average returns" (`:381`) | 5: the thesis, once; the table keeps its cell |
| Leverage amplifies both ways, and the drag | maths box (`:305-313`); "amplifies every market move" (`:320`); "a loss takes a larger gain to undo, and leverage magnifies both" (`:366-367`) | 4: one sentence in the main copy; the maths box keeps the formulas |
| Margin call, forced sale | "the lender forces liquidation" (`:325-327`); "Too high and liquidation happens in the first major crash" (`:378`) | 4 |
| Purchasing LTV, per purchase | Leveraged DCA (`:262-266`); Nerds box "sets a purchasing LTV and sticks to it" (`:346-347`) | 3; the Nerds box gives only the why |
| The spectrum tested, 0% to the max | `:378` and again `:381` | 5, once |
| Single asset, fixed allocation | modelling box between DCA and leveraged DCA (`:236-245`) | after the calculator, with Standard Mode Assumptions: it is a model assumption, not a step of the argument |
| The portfolio's LTV drifts; skipped buys | only the Nerds box and DataFlow.md (C1.44 never landed) | 4 |
| Median vs mean | maths box only (C1.47 never landed) | 5 |

**C1-outline, one question per section, in the reader's order:**

```mermaid
flowchart TB
    S1["1 What would the perfect strategy look like?<br/>criteria, table, rows box"] --> S2["2 Investing 101, Problems with DCA<br/>last decade risk; ends: with what money?"]
    S2 --> S3["3 Leveraged DCA<br/>the mechanics, purchasing LTV, 2x<br/>dropdown: Nerds box (why per purchase)"]
    S3 --> S4["4 Isn't This Insane?<br/>amplification, the LTV drifts, margin call, skipped buy<br/>dropdown: maths box (formulas, drag)"]
    S4 --> S5["5 What the Simulator Calculates<br/>models say it pays, the drag (refers to 4), the question,<br/>the spectrum once, median vs mean"]
    S5 --> S6["6 Outputs"]
```

- C1.53 `scripts/copywritingHelper.js`, `index.html`: the lines of each
  section, before and after, written into this plan for sign-off
  (CRAFT-10, DEVELOPMENT.md Copy), keeping your sentences and cutting
  only the repeats. The next round, after reading the brandbook, the
  posts and your edits. Tests: `tests/unit/leveragedDcaCopy.test.js`,
  the section order and a test that each owned phrase appears once.
- C1.54 gap-audit 3: read NBER w14094 (or you tell me what their
  strategy is) before the thesis lines.
- C1.49, C1.51, C1.52: above.

#### C1-judgements, what reads as a verdict (brandbook §5.3.8, §5.3.4)

The page shows facts and odds, the reader judges (§5.3.8); an opinion
is said as "I" (§5.3.4). This finds advice-shaped lines; it is not legal
review.

| K | Line | Why it reads as a verdict | Fix | Recommend |
| --- | --- | --- | --- | --- |
| K1 | "It's easy to get sucked into products that aren't built to serve the long-term interests of the investor" (`index.html:36-37`) | a claim about products' purpose, as fact | "In my experience, it's easy …" | yes |
| K2 | "two statistically underperforming … one with negative expected value" (`index.html:39-41`) | factual claims with no source on the page | sources before commit, or "in my view" | sources; your call |
| K3 | Table: Wealth Management "No (Usually)"; US Congress "Excess Returns: Yes" | a verdict on your own industry; the Congress row implies trading on inside information | your framework, scored as your opinion | your call |
| K5 | "Leverage sounds (and is) dangerous which is why most investors are taught to avoid it." (`copywritingHelper.js:328`) | "dangerous" is a judgement; "most investors are taught" is unsourced | "Leverage sounds (and is) risky." | yes |
| K6 | Heading "As Close to Ideal as Possible: Leveraged DCA" (`:248`) | an endorsement of borrowing | "One Fix: Leveraged DCA" | yes |
| K7 | "Sucker", an outcome label | labels the investor | leave: renaming touches the calculator | leave |
| K8 | "No savings are needed" (`:263`) | reads as encouragement to borrow | "The loan needs no cash up front: …" | yes |

**C1-PoW, the claims the lines rest on:**

| # | Claim | Level and source |
| - | --- | --- |
| 1 | Recurring buys run in a margin account, paid from available margin; skipped when it can't fund them. | Verified: [Wealthsimple, Set up a recurring investment](https://help.wealthsimple.com/hc/en-ca/articles/9544942923547-Set-up-a-recurring-investment) (2026-11-10). |
| 2 | During a margin call the account can only close positions. | **Unverified**: [Understanding margin calls](https://help.wealthsimple.com/hc/en-ca/articles/33647420196379-Understanding-margin-calls) returns 403. Not written until read. |
| 3 | Wealthsimple's 60% margin call threshold (`index.html:420`, "This is what Wealthsimple uses"). | **Unverified**: Wealthsimple sets a requirement per security (C2.10). |
| 4 | Holding constant leverage means selling after falls and buying after rises. | 1-D: after a fall, equity shrinks faster than the position. |
| 5 | Daily-reset leveraged ETFs return other than the multiple over longer periods, through swaps and other derivatives. | FINRA [Regulatory Notice 09-31](https://www.finra.org/rules-guidance/notices/09-31) (2009). |

**C1.8 note, why the median falls.** Leverage raises the mean outcome
whenever the market's expected return beats the loan rate. The median
grows at roughly `r + f(μ − r) − f²σ²/2` at leverage `f`, which peaks at
`f* = (μ − r) / σ²`. With Standard mode's defaults, `f*` ≈ 1.1x, about a
10% LTV (an estimate: annual, nominal, for constant leverage rebalanced
continuously, which leveraged DCA only approximates).

### F. CI for the release workflow (F.1, F.2)

- F.1 `.github/workflows/jekyll-gh-pages.yml`: trigger on `workflow_run`
  of Tests (completed, branch `main`), deploy only when it succeeded,
  keep `workflow_dispatch`, drop the `push` trigger. Docs:
  DEVELOPMENT.md, CI; README, Production.
- F.2 `.github/workflows/test.yml`, `performance` job: run only on
  `pull_request` into `main`. Docs: DEVELOPMENT.md, CI.

### H. Merton inputs reach the engine (H.1 to H.4)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (indices 10 to 12); `scripts/simulationWorker.js`
  (`marshalInputs`) writes them; `scripts/calculatorHandler.js` reads
  the three inputs (Standard mode: `MERTON_PARAMS_DEFAULTS`);
  `scripts/simulationOrchestrator.js` passes them through.
- H.2 `assembly/math.ts`: `simulateMertonJumpFactor` (`math.ts:44-49`,
  today a 1/96 chance of a uniform −15% to −30% drop) takes λ (per
  year), μ and σ: each month a jump arrives with probability
  `1 − e^(−λ/12)`, its factor `exp(μ + σ·Z)`. Rebuild `build/` (your
  step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy
  (`index.html:378-379`, `:422`), before and after for sign-off.
- H.4 `config.js:72`: `JUMP_MU` −0.258. Today's mean jump factor is
  0.775; a lognormal jump has mean `exp(μ + σ²/2)`, so μ = ln(0.775) −
  0.075²/2 ≈ −0.258.

### C2. Leverage engine: leveraged DCA (C2.1 to C2.12)

The initial deposit (month 0) is bought at the purchasing LTV, as today
(`initializeLeveragedDCAState`).

**C2-step, the monthly step, today and after C2:**

```mermaid
flowchart TB
    subgraph Now["Today: hold the portfolio at target LTV"]
        N0["market move, interest added"] --> N1["margin call check"] --> N2["budget repays debt first"] --> N3["borrow to restore target LTV"]
    end
    subgraph New["After C2"]
        M0["1 market move"] --> M1["2 interest added to debt"] --> M2["3 deposit B repays debt"]
        M2 --> M3["4 available margin A = m·S − D"]
        M3 --> M4{"A < 0?"}
        M4 -->|yes| M5["margin call: reserve repays debt (D), lender sells the rest to m"]
        M4 -->|no| M6{"buying power A / (1 − m) ≥ purchase C?"}
        M5 --> M8["buy skipped"]
        M6 -->|yes| M7["5 buy C = B / (1 − L), all on margin"]
        M6 -->|no| M8
    end
```

`m` is the margin-call LTV, `S` securities, `D` debt, `B` the deposit,
`L` the purchasing LTV. The funding test is buying power against the
whole purchase: the deposit has already gone to the debt, and each
dollar bought adds `m` of borrowing room, so `A` funds `A / (1 − m)`.
Example: `m` = 60%, `S` = 100, `L` = 20%, `B` = 10 (`C` = 12.5), `D` = 57
after the deposit, `A` = 3: buying power 7.5 < 12.5, skip (testing `A`
against the borrowed 2.5 would buy into a 61.8% LTV).

- C2.1 `assembly/math.ts`: replace `purchaseToRestoreTargetLTV`
  (`math.ts:204-211`) with `recurringBuy(state, budget, L, m)`. Tests: at
  0% interest in a flat market the LTV stays at L; with interest it
  rises; the worked example skips. Also the integration test.
- C2.2 interest: unchanged (`accrueDebtInterest`).
- C2.3 `deposit` (`math.ts:197-202`) moves before the margin check.
- C2.11 the composite step in C2-step's order. Tests: a month with a
  call buys nothing; a deposit that cures the call avoids the sale.
- C2.4 no top-up borrowing; 0% stays plain DCA.
- C2.6.1 `index.html` `#ltvSlider`: `min="0"`, `max="99"`, `step="0.1"`;
  `calculatorHandler.js` `setMode`. Tests: `modeToggle.test.js`.
- C2.6.2 the label "98.0% / 50x leverage". Tests: 98 → 50x, 50 → 2x,
  40 → 1.7x, 0 → 1x.
- C2.6.3 `clampTargetLTV` unchanged at 0.99. Test: 0.995 → 0.99.
- C2.7.1 `config.js:66-67` comments say "max purchasing LTV".
- C2.7.2 `calculatorHandler.js:783-784`: "DCA below deposits" / "DCA
  above deposits".
- C2.9 `simulationOrchestrator.js` `generateLTVSteps`: ~20 steps evenly
  in log(leverage) from 1x to `1 / (1 − max)`, 0% first. Tests: constant
  ratio; ends at 50x for 98%.
- C2.10 the skip is C2.1's test; a wiped-out account recovers.
- C2.12 `index.html:487`: `https://www.nber.org/papers/w14094`.

### D. Discretionary reserve (D.1 to D.3)

At a margin call the investor pays in up to a % of the budget (10% of
500 is up to 50), which repays debt before anything is sold. Repaying
beats buying: at V = 100, D = 65, x = 5, repaying gives 60% LTV, buying
61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip. Tests: default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
  repays only what the call needs, up to its cap. Tests: the sale shrinks
  by the reserve; at 0% nothing changes.
- D.3 `assembly/math.ts`: the reserve is used that month only.

### L. Copy after the calculator: only planned promises (L.1, L.2)

The page promises readers things no plan holds. Under DEVELOPMENT.md,
Design docs lead the code, an aspiration has a commit or a long-term
project, or it goes.

- L.1 `index.html:444` ("A future backtest mode will replay realized
  historical monthly sequences directly, eliminating parameter-calibration
  disputes entirely") and `:467` (the same sentence). The page's results
  are odds over 30-year paths; a century of monthly data holds about three
  non-overlapping 30-year paths (arithmetic: 100 / 30), and overlapping
  windows share most of their months, so a backtest can check the model
  against history but can't estimate those odds, and settles no
  calibration dispute. Recommended: cut both, or say "a check against
  history" if you want to keep the idea as long-term project 5.
- L.2 `index.html:370`: GBM's weakness for this page is that volatility
  clusters (calm and stormy periods, crashes close together), which is
  what drives repeated margin calls; month-to-month return dependence is
  not the issue the line says it is. The new line is written with a
  source before sign-off of its wording; it also justifies GARCH as the
  one next oscillator.
- The hidden Lifecycle Investing tab stays: you parked it as
  [long-term project 4](long_term_plan.md).

### I. DataFlow.md follows the review (I.1, I.2)

**I-scope, what DataFlow.md aims at, against what the simulator is for:**

```mermaid
flowchart LR
    subgraph Keep["Fits the question (keep, planned)"]
        K1["leveraged DCA step order: C2"]
        K2["reserve: D"]
        K3["Merton parameters: H"]
        K4["schedules, providers by integer: implemented"]
    end
    subgraph Wish["Wishes with no commit (I.2: mark or move)"]
        W1["saga request IDs, state machine: the review says not needed"]
        W2["Heston, MS-GARCH regime state and config"]
        W3["stochastic prime, variable inflation"]
        W4["4-part names sim_osc_tail_deposit_ltv: one function per combination of four"]
        W5["lifecycle LTV schedule: long-term project 4"]
    end
```

- I.1 `docs/DataFlow.md`: the review's verdicts of sections 1 to 4, 6
  and 7. After C2 and D.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. Recommended: the simulator's question is about account
  mechanics, and every new oscillator multiplies the composites.
