# Plan

Goal: **backtest mode, release `v1.2.0`.** Pick a price history and a
timeframe, and the simulator walks every purchasing LTV's account through what
that market really did. It costs $0 to run: no paid data, no server, and no key
asked of the visitor.

State, checked 2026-12-31: `v1.1.0` is merged (#37), tagged (`7297050`), tested
and deployed. `dev` is at `7011119`; the merge commit is all `main` holds that
`dev` lacks. Uncommitted: this plan, `.gitignore` (it ignores `.env`) and
`.env.example`.

## Commits

No code is written. Each issue holds its items in full.

- **AR. The design and the copy of backtest mode**
  ([#38](https://github.com/vibqetowi/leveraged-investing-simulator/issues/38)):
  next. Waits for its copy, line by line, in this plan.
- **AS. The engine walks one real price history**
  ([#39](https://github.com/vibqetowi/leveraged-investing-simulator/issues/39)).
  Before its code: the first date of each prime rate and CPI series, and
  whether a page can read them.
- **AT. The page gets real prices**
  ([#40](https://github.com/vibqetowi/leveraged-investing-simulator/issues/40)).
  The issue still says each visitor brings a key: its new text is in
  `temp/gh/AT.md`, and it is updated at the next `/gh`.
- **AU. Backtest, the page's third mode**
  ([#41](https://github.com/vibqetowi/leveraged-investing-simulator/issues/41)).
  The same: its new text, without the key field, is in `temp/gh/AU.md`.
- **The pull request**, `dev` → `main`, release `v1.2.0`. `dev` is rebased onto
  `origin/main` first.

## Awaiting sign-off

Nothing.

## Your steps

### Now

- Run the ticker check given in chat: it writes `temp/av-<ticker>.csv` for the
  six funds not yet tried (AT.6).
- Commit and push the three uncommitted files: the commands are in chat.
- Close #12 (the dropped reserve) as not planned, on GitHub's web page, signed
  in as `vibqetowi`.

### Before AT's deploy

- Add the key as the repo's Actions secret `ALPHAVANTAGE_API_KEY`.

### Checks of v1.1.0, on the live page; tell me which fail

- Under the cards, both lines say "median", and the histogram's dashed line is
  at the wealth figure, its label readable and inside the chart.
- A level whose 💀 share is under 0.05% reads "<0.1%" on the 💀 card.
- Standard mode at the defaults: Ruin at 0% and at 40% LTV, against the hand
  estimates of about 8% and 14% (modelled, not simulated, margin calls left
  out), and whether a 💀 card shows at 40%, with its share (AE says why it now
  can).
- At a leveraged level, the results show the histogram and the average wealth
  values, no chart between them; each card has no average, and the line on
  leverage's impact is under the cards.
- Custom mode: the three crash inputs read 2.9 years, 6.8 and 27.1, and
  setting the dropdown to months keeps the number typed. A severe crash
  smaller than the typical one is refused with a message.
- The slider drags from 0% to 99% in Custom mode, and the text beside it
  follows ("98.0% / 50x leverage"). In Standard mode it sits at 40%, at the
  right end, and doesn't move, by mouse or keyboard; its track stays visible.
- "Leverage & The Spread", near the bottom: borrowing at 7% to invest at
  11.9%, crashes included, captures the 4.9% spread.
- Today's dollars (#33): in Standard mode, Inflation reads 3.5 and
  the results say "real"; in Custom mode, Inflation at 0 gives nominal
  wording, and Standard mode brings 3.5 back. The outcome cards are under the
  slider, and the slider doesn't jump as it moves.
- The borrowing rate (#30): under Standard Mode Assumptions, the line
  reads "Prime rate 6% plus lender spread 1% equals 7% annual cost".
- The chart width: reload, Calculate, and both charts are as wide as the
  boxes above them, before touching the slider or the window.
- The histogram (#19, #28), at the defaults, at 0% and at a leveraged
  level: the red bars add up to about the Ruin card's share (all of it
  when every Ruin run is below the 95th percentile); the grey outline
  doesn't move or change height as the slider moves; dragging the chart
  sideways shows what lies beyond it; the probability axis shows one
  decimal.
- 💀 (#16), in Custom mode with Margin Call Threshold at 95%, purchasing
  LTV at 90% and the Simulation Period at 1 year: a level with 💀 runs shows a
  fourth, black card and a black bar; a level without shows three cards.
- The run count (#21, #26): the Simulation Period goes up to 50 years
  (51 is refused with a message), and methodology Step 3 reads "runs the
  same 200,000 randomized market scenarios".
- The minimum equity (#17): the Minimum Equity to Borrow input shows
  5000 after Margin Call Threshold, editable in both modes; in Custom
  mode an Initial Deposit below it gives every level the same results
  as 0% until net worth reaches it.

### When convenient

- Download the `performance-report` artifact of `v1.1.0`'s run (53051963700,
  passed) and copy its JSON files into `tests/perf/baseline/`. They
  land with the next commit. A difference of up to about 2 times against
  them can be the machine's alone ([gap audit](gap-audit.md), 3).
- `/tests/helpers/loadApp.js` and `/CLAUDE.md` on the
  live site answer 404 (#31: `_config.yml` leaves them out).

## Signed off

| # | Item | Sign off | Recommendation & explanation | Comments |
| --- | --- | --- | --- | --- |
| AR | The design doc and the copy come before the code; each line of copy comes here, before and after. | [x] | #38. | |
| AS | One history through every level: two half-budgets a month, the real prime rate of the US or Canada plus 1%, a margin check at every price, nominal accounts, published CPI applied once at the end, dividends reinvested. | [x] | #39. A ticker steps weekly, French's file daily. | |
| AT.1 | The deploy fetches a fixed list of tickers from Alpha Vantage with the key as a GitHub secret, and publishes the prices with the site. | [x] | Your instruction: "use it as secret somehow". It replaces each visitor's own key, so a visitor chooses from the list instead of typing any ticker. | |
| AT.6 | The list is broad markets, in `config.js`: SPY, VTI, QQQ (US); VT (world); VEA (developed, without the US); VWO (emerging); XIC (Canada); XEQT and VEQT (all-equity portfolios). | [x] | Your answer: all the broad markets, "like xeqt". Nine of the key's 25 requests a day. Toronto's symbols end in `.TRT` ([documentation](https://www.alphavantage.co/documentation/), read 2026-12-31). Only SPY's data is checked. XEQT started on 2019-08-07, so its backtest is 7 years at most. | |
| AT.4 | "US market since 1926": the visitor downloads Kenneth French's daily file and opens it in the page. Nothing of it is in the repo or the site. | [x] | His server sends no permission for another site's page to read it, and his terms forbid redistributing it. | |
| AT.5 | Locally, the same fetch reads the key from `.env`, as `ALPHAVANTAGE_API_KEY`. | [x] | Your instruction. | |
| AT.2 | No paid data. | [x] | Your instruction. | |
| AU | A third button, its inputs, and one outcome per level, without odds. The timeframe starts 30 years back, or at the first price. | [x] | #41. | |

## The items in full

### AT. Where the key goes

```mermaid
flowchart TD
    K["The Alpha Vantage key"] --> P["Secret written into the page"] --> PN["No: every visitor can read it"]
    K --> V["Each visitor's own key"] --> VN["No: dropped by the user"]
    K --> R["Secret in a relay server"] --> RN["No: a server to run, and all visitors<br/>share 25 requests a day"]
    K --> D["Secret in the deploy workflow"] --> DY["Chosen: the deploy fetches the list,<br/>the site serves the prices"]
```

- **Cost:** a fixed list, and prices as recent as the last deploy, which can
  also be run by hand.
- **A failed fetch fails the deploy,** and the site already live stays up.
- **Evidence** (source check, 2026-12-31): a free key gets SPY weekly,
  dividends included, from 1999-11-12 to 2026-12-31. The fetch from GitHub's
  machines is untested; AT's first deploy shows it.
- **Risk:** Alpha Vantage's terms (section 2.a) grant personal, non-commercial
  use, and call commercial any use beyond activities "private and individual in
  nature". Publishing its prices on a public page may fall outside that.

### AE. 💀 in Standard mode (evidence for the page check)

Scope: Standard mode's defaults (`config.js`: margin call at 60% LTV, highest
purchasing LTV 40%, borrowing at 7% nominal, jumps at `MERTON_PARAMS_DEFAULTS`).

1. 💀 is final net worth at or below zero (`assembly/stats.ts`, `outcomeOf`).
2. A margin call, checked once a month (`assembly/math.ts`,
   `runAccountStep`), sells only enough to bring the LTV back to 60%,
   which leaves net worth at 40% of securities.
3. So an account at the threshold is wiped out when securities fall 40% or
   more in one month: a log move of −0.511 against a crash's mean of −0.070 and
   standard deviation of 0.192, or 2.3 of them. That is 1.1% of crashes, about
   1 month in 3,200 (modelled; my arithmetic).
4. From an LTV of 40% the fall needed is 60%: about 1 month in 7 million. So
   only accounts already near the threshold are exposed.
5. After a wipe-out, each deposit repays debt first. The run ends as Ruin once
   deposits have repaid the shortfall, and as 💀 when they haven't by the last
   month.

Its share isn't worked out: it depends on how many accounts sit near the
threshold, which only a run gives. The rule stays as it is, final month only
([DEVELOPMENT.md, Copy](DEVELOPMENT.md#copy)), so nothing here is to be built.
