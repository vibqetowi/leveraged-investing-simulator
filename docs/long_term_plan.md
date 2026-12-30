# Long-term plan

What the user is considering but hasn't scheduled, or has put out of scope
(CLAUDE.md TRUTH-3). When a project is picked up, its items move to
`docs/plan.md` and are deleted here. A parked project is never raised.

| # | Project | Depends on | State |
| --- | --- | --- | --- |
| 1 | Generated files under `temp/`: Vitest `cacheDir`, a `vite.config.js` with `cacheDir`, delete the committed `vitest-report.json` and `vitest-summary.json`, and a test that guards it. What each tool writes today is in `docs/DEVELOPMENT.md`, Generated files. | the reserve (plan, commit D) | Not scheduled: off the critical path. |
| 4 | Lifecycle strategy: the purchasing LTV starts at a chosen x and deleverages to 0 over the horizon, as a second LTV schedule (`docs/DataFlow.md`, Schedule Optimization: one LTV per month). Its tab is hidden today (`index.html:17`, `:58`; placeholder `getLifecyclePreambleHtml`, `scripts/copywritingHelper.js`). Its copy starts from the last-decade-risk argument, which only Lifecycle's early borrowing answers, so the leveraged DCA page doesn't carry it. Its four paragraphs, word for word: "DCA contains a structural inefficiency: late crashes can dominate outcomes because dollar-weighted exposure concentrates at the end of the timeline, when the most money has been deposited." / "An investor putting $500 a month into DCA has $6,000 invested after one year and $180,000 after thirty, before any growth. The same 40% crash costs $2,400 in year one and $72,000 in year thirty." / "**This is colloquially known as "last decade risk."**" / "The fix for last decade risk is early exposure: getting money into the market asap. The problem, of course: with what money? Borrowing to invest (leverage) is one answer." | the reserve (plan, D) | Parked by the user. |