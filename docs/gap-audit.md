# Gap audit

What the docs don't cover yet, and where they disagree with the repo
(CLAUDE.md TRUTH-3, CRAFT-4). An entry goes when the gap is closed. Gaps
between the design docs and the code are not listed: they are the
architecture review's subject ([DEVELOPMENT.md, Design docs lead the
code](DEVELOPMENT.md#design-docs-lead-the-code)).

| # | Gap | Where | Found |
| --- | --- | --- | --- |
| 1 | `index.protondoc` is tracked at the root, but nothing references it and no doc says what it is. | repo root | 2026-11-06, /review |
| 3 | The page's thesis cites Ayres and Nalebuff (NBER w14094), but no doc records what their strategy is. If it holds leverage on the whole portfolio, the Nerds box ("whole-portfolio constant leverage is buy high, sell low") argues against the research the thesis cites. Read before C1 part 2's thesis lines. | `scripts/copywritingHelper.js` `#thesis`, `#leverage-per-purchase` | 2026-12-11, /review |
