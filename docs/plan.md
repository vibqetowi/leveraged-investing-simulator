# Plan

Goal: **release `v0.4.0`, the first version whose results keep the
page's promise.** The page asks one question: given a margin account, a
monthly budget and a horizon, how do the odds of ruin and of beating DCA
change as more of each purchase is borrowed (`index.html:61-65`)? C2
(#9) made the engine run that strategy; P (#10) measures "beating DCA"
on the same market path; L (#11) makes the copy pass its read-through
and promises what K, R and M deliver. The critical path is
**R → K → M → J → release**; D, H and I come after. The project tests
one hypothesis
([DEVELOPMENT.md, What the project is for](DEVELOPMENT.md#what-the-project-is-for));
the docs and copy lead the code
([DEVELOPMENT.md, Design docs lead the code](DEVELOPMENT.md#design-docs-lead-the-code)).

State, checked 2026-12-11: `dev` at `33f193e` (P, #10), level with
`origin/dev`; L is written and uncommitted. On `dev` and waiting for the
release: #4, #6, #7, #5 (five commits, `748ec7e` to `2a03138`), #8
(`a04566a`), #9 (`313516a`), #10 (`33f193e`). Issues: L #11, J #13,
R #14, D #12; K and M have none yet. Each commit's message ends with
`Closes #<n>`. The session "Base survival rate 94T%" in this folder
investigates the market model and writes only
`temp/survival-rate-report.md`; its findings are recorded here.

## Commits

- **L. The copy passes its read-through, and claims only what the
  simulator keeps** (L.1 to L.14), #11: landed, uncommitted. Message:
  `temp/commit-message-L.txt`. J.3's copy left out (J is on hold).
- **R. Each level's ruin and survival beside plain DCA's** (R.1 to
  R.4), #14: next, waiting for `/go R`. L wrote its copy and DataFlow.md.
- **K. The 💀 outcome in the results** (K.1 to K.3): after R, before the
  release. L wrote its copy and DataFlow.md.
- **M. No new borrowing below a minimum equity** (M.1 to M.3): after K,
  before the release (your instruction). M.1 writes its copy and
  DataFlow.md, M.2 and M.3 the code.
- **J. The market model's defaults and the jump overlay** (J.1 to
  J.3), #13: on hold, waiting for your choice of defaults (below).
  Every number on the page moves with it.
- **Release `v0.4.0`**: squash #5's parts, pull request `dev` into `main`,
  merge, tag (Your steps).
- **D. Discretionary reserve** (D.1 to D.4), #12: signed off; after the
  release. L.4 took its promise off the page; D puts it back.
- **H. Merton inputs reach the engine** (H.1 to H.5): after the release.
- **I. DataFlow.md follows the review** (I.1, I.2): after the release.

## Awaiting sign-off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| J defaults | Which growth and volatility the Standard mode uses, and what the copy says they are. | [ ] | The cited study (Hanson & Westman 2002, `index.html:492`) holds neither 12.64%/13.75% nor a "jumps ignored" fit: it fits S&P 500 price-index daily log returns, 1992–2001, dividends excluded, and its whole-process moments annualise to a 10.1% log drift and 15.8% volatility, jumps included (the other session read `temp/hanson-westman-2002.pdf`; its report, section 0). Its jumps are about 55 small ±3% moves a year, not a 15–30% crash every 8 years. The pair more likely comes from Liuren Wu, "Jumps and Dynamic Asset Allocation", Rev. Quant. Finance & Accounting 20 (2003) 207–243, Table 2, as the fit with jumps ignored (search results only; the other session is getting the PDF). If confirmed, 12.64/13.75 is a no-jump fit, the double count stands, and `:492` cites the wrong paper. J's options then: keep the pair and compensate both moments (J1), or use Wu's jump-diffusion panel for GBM and Merton together. **Q** (the other session asks you once the table is read): which. | |

## Your steps

### Now

- Check the three sources L added before you commit it: SPIVA U.S.
  Year-End 2025 says most active large-cap funds trailed the S&P 500
  over 15 years (about 90%, by secondary summaries; I couldn't open the
  report itself); Damodaran's `histretSP` gives 1928–2025 compounded
  returns of 10.02% for the S&P 500 and 6.63% for Baa bonds (search
  results quoting the spreadsheet); Cont (2001), Quantitative Finance
  1(2):223–236, names volatility clustering. Open the three links in
  `index.html` and `scripts/copywritingHelper.js` and say if a figure
  differs.
- Commit L and push. CI runs `npm test` on the push; report a failed job.

```powershell
git -C "$HOME/Dev/Other/leveraged-investing-simulator" add docs/DataFlow.md docs/long_term_plan.md docs/plan.md index.html scripts/calculatorHandler.js scripts/copywritingHelper.js tests/unit/copywritingHelpers.test.js
git -C "$HOME/Dev/Other/leveraged-investing-simulator" commit -F "$HOME/Dev/Other/leveraged-investing-simulator/temp/commit-message-L.txt"
git -C "$HOME/Dev/Other/leveraged-investing-simulator" push
```

### Release `v0.4.0`, after R, K, M and J

- Squash #5's parts 2 to 5 into part 1, so `dev` keeps one commit per
  issue. I write the rebase when you get there.
- Pull request `dev` into `main`; report a failed `performance` job (its
  first run since #8's fix). After the merge, check in Actions that "Deploy
  Jekyll …" ran after Tests on `main`, then tag `v0.4.0`.

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| R | Plain DCA's ruin and survival, on the same paths as every level, beside each level's; no verdict. | [x] | Your instruction. Same paths: a finance correction (R in full). | |
| K | 💀: final net worth (securities − debt) at or below zero, a fourth outcome, drawn in black; Ruin keeps the rest of "at or below real deposits". | [x] | Your answer, through the other session: "end because debt collectors duh just yknow dont buy if youre negativem or at a level where a broker would never take you seriously". Four exclusive outcomes, so Ruin becomes "above zero and at or below deposits"; survival doesn't change. | |
| M | No new borrowing, the initial loan included, while nominal net worth is below x; below x the deposit repays debt and buys only with cash; no forced sale for being below x. x = $5,000 nominal, the Standard mode's default, editable in both modes. | [x] | Your instruction and answers, through the other session: "some brokers dont even let you open margin without at least x in liquid assets … such that you dont get margin again until back at x so then youd be in plain sdca if you paid back until you hit x again"; "in standard mode 5k default but opejn input alweays"; "5k nom … completely arbitrary, write as mich ins the tooltip". No regulator sets it for Canada (CIRO's margin rates are percentages; the other session's search, unverified); Questrade asks $1,000 to open margin (secondary sources). | |
| Scope | The release holds C2, P, L, R, K, M and J; D, H and I come after it. | [x] | Your answers for D and M. H: its inputs carry `is-hidden` (`index.html:181-201`) and nothing in `scripts/` removes it. | |
| D.1 | The reserve input, % of the monthly budget, default 0%. | [x] | Your instruction. | |
| D.2 | The reserve is paid in at the margin call only, before anything is sold. | [x] | Your answer. | |
| D.3 | The reserve repays debt; unused, it isn't carried over. | [x] | Your answer. | |
| H.1 | Merton's jump intensity, mean and volatility reach the engine as config values. | [x] | Bug fix ([review](architecture-review.md), finding 5). | |
| H.2 | The engine draws jumps as Merton's model defines them. | [x] | The correct model (DEVELOPMENT.md, Finance and modelling questions). | |
| H.3 | Tests for H, and the page's jump copy. | [x] | Follows from H.1 and H.2. | |
| H.4 | Merton's default mean jump: `JUMP_MU` −0.258, not −0.225. | [x] | Bug fix, H in full. May change with J's defaults. | |
| H.5 | Custom mode shows each model's inputs only when that model is selected. | [x] | Your comment on the review's finding 5. | |
| I.1 | `docs/DataFlow.md` follows the review's verdicts where the code is better. | [x] | Follows from DEVELOPMENT.md, Design docs lead the code. | |
| I.2 | DataFlow.md marks each section Implemented, Planned (commit) or Long-term; the other oscillators and the stochastic prime are parked as one long-term project; the deposit-model part of the function names is cut. | [x] | Your answer: "other oscillators are parked". | |

## The items in full

### L. The copy passes its read-through (L.1 to L.14), landed, uncommitted

What changed from the text signed off with the `/go` (each a deviation
from the previous plan, with its reason):

- **L.2, L.7, L.9 sources**, written this round:
  - L.2 (`index.html`, GBM): the old line said GBM's flaw is that each
    month's return is independent of the last, "obviously completely
    false". Returns are close to uncorrelated month to month; what
    persists is the size of the swings (Cont 2001, the stylized facts).
    Now: "Its weakness here: every month's swing is drawn from the same
    volatility, independently of the last. In real markets a month's
    return says little about the next one's, but the size of the swings
    persists: large moves follow large moves, so calm and stormy periods
    alternate (volatility clustering; Cont, 2001). Falls that bunch
    together are what drive repeated margin calls, and GBM spreads them
    out."
  - L.7: "…equally valid, though most actively managed U.S. large-cap
    funds trailed the S&P 500 over the 15 years to 2025 (SPIVA) and some
    products can be expected to lose money." Scoped to what SPIVA
    measures.
  - L.9: "In the US, both have held for nearly a century: from 1928 to
    2025 the S&P 500 compounded at about 10% a year, against about 6.6%
    for Baa corporate bonds, what lower-investment-grade companies paid
    to borrow (Damodaran)." A margin loan costs more than a Baa company
    pays; the line claims only what the data shows.
- **L.11, Ruin's definition**: the planned card text ended "Shown beside
  plain DCA's ruin, with the difference in percentage points". The cards
  show the description, and until R they don't show plain DCA's ruin, so
  that sentence moved to Outputs' category intro, said once.
- **L.14, 💀** (your answer, above): Outputs lists four exclusive
  categories, 💀 first; `getOutcomeDescription('skull')` and the label
  💀. The cards and histogram get it in K. Ruin's description is now
  "above zero but at or below total real deposits".
- **J.3 left out**: `index.html:253`, `:261`, `:402`, `:443`, `:444` and
  `:492` (but L.1's cut) are unchanged, because J's premise is open.

Files: `index.html`, `scripts/copywritingHelper.js`,
`scripts/calculatorHandler.js` (fills Outputs' four definitions from the
helpers), `tests/unit/copywritingHelpers.test.js` (each definition is
filled), `docs/DataFlow.md` (one seed per Calculate; 💀; plain DCA's
figures beside each level's), `docs/long_term_plan.md` (L.5.2).

Read-through of the text before the calculator, as a visitor who opens
no dropdown reads it: Order, Category, Transitions, Referents, Terms,
Claims (each sourced or qualified), Once: pass. Outputs now promises
what R (same paths, plain DCA beside) and K (💀) deliver; both are
planned before the release.

### R. Each level's ruin and survival beside plain DCA's (R.1 to R.4)

Your instruction: 7% ruin means little alone; if plain DCA ruins 5% of
the time, the page says 7%, 2 points above plain DCA's 5%, and the reader
judges. Today plain DCA's ruin and survival appear nowhere: at 0% the
summary shows only "Results Ready" (`calculatorHandler.js:377-383`), and
the cards show only the level's shares (`:407-423`).

Which plain-DCA number to compare with is a statistics question, so it's
mine to settle (DEVELOPMENT.md, Finance and modelling questions). Each
level runs on its own random paths today: every worker answers the
WASM's `seed` import with `Math.random` (`scripts/simulationWorker.js:41`).

**Verified this round** (`temp/as-math.ts`, AssemblyScript's
`std/assembly/math.ts`, lines 391, 1418-1431): `Math.random` calls
`seed()` once per instance (`random_seeded`) and is a deterministic
xorshift128+ from it. The engine's draws depend only on the market
(`assembly/math.ts:25-26`, `:46-47`), never on the account, so one seed
gives every level the same paths, and the benchmark's first 10,000
scenarios are theirs.

**Diagram R1, which plain-DCA ruin:**

```mermaid
flowchart LR
    B["benchmark's ruin, 20,000 other paths"] --> BX["difference noise about ±0.3 points (1 SE):<br/>at low LTVs it can show leverage lowering ruin"]
    T["each level's same-path twin"] --> TX["difference exact, but plain DCA's<br/>number shifts about ±0.2 points from level to level"]
    C["one seed per run, every level on the same paths (recommended)"] --> CX["plain DCA's ruin is one number;<br/>every difference is leverage's alone"]
```

Standard errors at 5% ruin: √(0.05·0.95/10,000) ≈ 0.22 points;
against the 20,000-scenario benchmark, √(0.05·0.95/20,000 +
0.07·0.93/10,000) ≈ 0.30 points (arithmetic, on illustrative shares).

- R.1 `scripts/simulationOrchestrator.js`, `scripts/simulationWorker.js`,
  `tests/helpers/simulationWorkerNode.js`: one seed per Calculate, passed
  to every worker, which returns it from the `seed` import.
- R.2 `scripts/calculatorHandler.js`, `scripts/copywritingHelper.js`:
  the Ruin card shows "7.0% · plain DCA 5.0% · +2.0 points"; the slider
  line shows plain DCA's survival beside the level's; at 0% the summary
  shows plain DCA's own ruin and survival. A difference of two shares is
  in percentage points, never percent. Plain DCA's ruin is its 10,000
  shared paths' (the benchmark's first `scenarioCount`), so the
  difference is leverage's alone.
- R.3 No verdict, colour or label on the difference.
- R.4 Tests: `tests/integration/orchestrator-worker-wasm.test.js` (two
  workers with one seed give the same final wealth; at zero volatility
  and no jumps, every level's ruin equals plain DCA's);
  `tests/unit/` (the difference's text from hand-computed shares).
- Docs: DataFlow.md, written in L.

### K. The 💀 outcome in the results (K.1 to K.3)

- K.1 `assembly/stats.ts`: a fourth category, final net worth ≤ 0, taken
  out of Ruin; counts still sum to the scenario count; the output carries
  its share and each histogram value's category. Rebuild `build/` (your
  step). Tests: `tests/integration/orchestrator-worker-wasm.test.js`
  (a run with a forced wipe-out classifies 💀; at 0% LTV the share is 0).
- K.2 `scripts/calculatorHandler.js`, `styles.css`: a 💀 card and a black
  histogram trace, from `getSuccessCriteriaLabel('skull')` and
  `getOutcomeDescription('skull')`. Tests:
  `tests/unit/copywritingHelpers.test.js` (the card and the trace).
- K.3 `scripts/copywritingHelper.js`: `generateVerdict` carries the 💀
  share. Tests: the same file.

### M. No new borrowing below a minimum equity (M.1 to M.3)

The rule, from your answers (Signed off, M): while nominal net worth
(securities − debt) is below x, nothing new is borrowed, the initial
loan included. The deposit repays debt as today (step 4), and the
month's purchase is what cash is left, unborrowed: plain DCA once the
debt is gone. Being below x forces no sale. x is compared in nominal
dollars, not indexed. Today `recurringBuy` borrows at any net worth
(`assembly/math.ts:228-236`).

- M.1 Copy and design, before the code: `docs/DataFlow.md` (Monthly
  Step Order, step 6; the config), `index.html` (the input "Minimum
  Equity to Borrow ($)", its tooltip saying $5,000 is completely
  arbitrary, set by no broker or regulator; methodology step 5),
  `scripts/copywritingHelper.js` (`#how-it-breaks`, one sentence).
  Wording for your sign-off before the `/go` that writes it.
- M.2 `config.js`, `assembly/contracts.ts` (the next free `CONFIG_*`
  index), `scripts/simulationWorker.js`, `scripts/calculatorHandler.js`,
  `assembly/math.ts`: the input, default 5000 in both modes, editable in
  both; the rule in the template's recurring-investment step. Rebuild
  `build/` (your step).
- M.3 Tests: `tests/unit/assembly/math.test.js` (below x: no borrowing,
  cash buys; at x: borrowing resumes; no sale); `tests/unit/` (default
  and validation).

### J. The market model's defaults and the jump overlay (J.1 to J.3)

On hold. What holds today, at `33f193e`: the engine uses the growth and
volatility inputs as the GBM's own drift and volatility
(`assembly/math.ts:38`) and applies the jump factor on top
(`math.ts:44-49`). With the defaults 12.64% and 13.75% (`config.js:45-46`)
the whole model's expected return is about 10.3% and its volatility
about 16.6% (the other session's arithmetic, `temp/survival-rate-report.md`).
The copy says 12.6% is a jump-free drift (`index.html:402`, `:443`) and
also a no-jump fit (`:492`); the cited study supports neither (J
defaults, above). Plain DCA's 94% survival comes from these numbers, not
a bug.

The fix stays the same whatever the defaults: the growth and volatility
inputs are the whole model's, and with jumps on the diffusion's drift
and variance are reduced by the jumps' own, so jumps change the paths'
shape, not their mean or spread.

**Diagram J1, how GBM and Merton combine:**

```mermaid
flowchart LR
    T["today: GBM at the inputs,<br/>jumps on top"] --> TX["the inputs aren't the model's:<br/>expected return and volatility both shift"]
    C["J: diffusion drift = growth − λκ,<br/>diffusion variance = vol² − jump variance"] --> CX["the whole model keeps the inputs;<br/>jumps change the paths' shape, not their mean or spread"]
```

- J.1 `assembly/math.ts`: with jumps on, the GBM drift is
  `growthRate − λκ` (κ = E[jump factor] − 1) and its variance
  `volatility² − λ·E[J²]` (J the log jump); with no jumps, both are the
  inputs. A volatility at or below the jumps' own raises an error that
  names it, shown on the page. Rebuild `build/` (your step). Tests:
  `tests/unit/assembly/math.test.js`.
- J.2 `config.js`: the defaults, by your answer.
- J.3 Copy: `index.html:253`, `:261`, `:402`, `:443`, `:444`, `:492`
  say what the defaults are and where they come from; wording for your
  sign-off. Docs: DataFlow.md's GBM and Merton sections.

### D. Discretionary reserve (D.1 to D.4)

After the release. At a margin call the investor pays in up to a % of
the budget (10% of 500 is up to 50), which repays debt before anything
is sold. Repaying beats buying: at V = 100, D = 65, x = 5, repaying
gives 60% LTV, buying 61.9%.

- D.1 `config.js`, `index.html`, `scripts/calculatorHandler.js`: the
  "Discretionary Reserve (% of Monthly Budget)" input, default 0, with
  its tooltip; the worker marshals it into a new `CONFIG_*` index
  (`assembly/contracts.ts`; P took index 10, M takes the next). Tests:
  default and range.
- D.2 `assembly/math.ts`: before `applyMarginCall` sells, the reserve
  repays only what the call needs, up to its cap. Tests: the sale shrinks
  by the reserve; at 0% nothing changes.
- D.3 `assembly/math.ts`: the reserve is used that month only.
- D.4 `index.html` methodology step 4: its reserve clause back (L.4 cut
  it).
- Docs: DataFlow.md step 5 already describes it.

### H. Merton inputs reach the engine (H.1 to H.5)

- H.1 `assembly/contracts.ts`: `CONFIG_JUMP_LAMBDA`, `CONFIG_JUMP_MU`,
  `CONFIG_JUMP_SIGMA` (the next free indices);
  `scripts/simulationWorker.js` (`marshalInputs`) writes them;
  `scripts/calculatorHandler.js` reads the three inputs (Standard mode:
  `MERTON_PARAMS_DEFAULTS`); `scripts/simulationOrchestrator.js` passes
  them through.
- H.2 `assembly/math.ts`: `simulateMertonJumpFactor` (today a 1/96
  chance of a uniform −15% to −30% drop) takes λ (per year), μ and σ:
  each month a jump arrives with probability `1 − e^(−λ/12)`, its factor
  `exp(μ + σ·Z)`. Rebuild `build/` (your step).
- H.3 tests: `tests/unit/` (the request carries the three inputs);
  `tests/integration/orchestrator-worker-wasm.test.js` (λ = 0 matches no
  jumps). Docs: DataFlow.md, math's Configuration; the page's jump copy,
  before and after for sign-off.
- H.4 `config.js`: `JUMP_MU` −0.258. Today's mean jump factor is
  0.775; a lognormal jump has mean `exp(μ + σ²/2)`, so μ = ln(0.775) −
  0.075²/2 ≈ −0.258.
- H.5 `scripts/calculatorHandler.js`: in Custom mode, the Merton groups
  (`index.html:181-201`) lose `is-hidden` when the tail model is Merton
  and get it back otherwise; the GARCH and Heston groups stay hidden.
  Tests: `tests/unit/providerSelection.test.js`.

### I. DataFlow.md follows the review (I.1, I.2)

**I-scope, what DataFlow.md aims at, against what the simulator is for:**

```mermaid
flowchart LR
    subgraph Keep["Fits the question (keep, planned)"]
        K1["leveraged DCA step order: implemented"]
        K2["reserve: D"]
        K3["same-path DCA twin: implemented"]
        K4["Merton parameters: H"]
        K5["schedules, providers by integer: implemented"]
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
  and 7.
- I.2 `docs/DataFlow.md`: each section and table row says Implemented,
  Planned (with its commit) or Long-term; `docs/long_term_plan.md` gets
  one project for the market models (GARCH first, since volatility
  clustering is what drives clustered margin calls, then stochastic
  prime), and the rest (Heston, MS-GARCH, the deposit-model dimension)
  is cut. The page's mentions of Heston and Markov regime-switching
  (`index.html:406`, `:499-501`) follow in the same commit.
  Recommended: the simulator's question is about account mechanics, and
  every new oscillator multiplies the composites.
