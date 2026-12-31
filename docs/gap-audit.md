# Gap audit

What the docs don't cover yet, and where they disagree with the repo
(CLAUDE.md TRUTH-3, CRAFT-4). An entry goes when the gap is closed. Gaps
between the design docs and the code are not listed: they are the
architecture review's subject ([DEVELOPMENT.md, Design docs lead the
code](DEVELOPMENT.md#design-docs-lead-the-code)).

| # | Gap | Where | Found |
| --- | --- | --- | --- |
| 1 | `index.protondoc` is tracked at the root, but nothing references it and no doc says what it is. | repo root | 2026-11-06, /review |
| 2 | DEVELOPMENT.md loosens two shared rules, which a repo may only narrow: Tests run on every push to every branch, where development-shared.md, CI 4 allows no job on a push but to the staging or production branch; and work is committed on `dev`, where How work lands says nothing is committed on a target branch. DEVELOPMENT.md's CI doesn't say whether `dev` is a staging branch, which settles the second. | `docs/DEVELOPMENT.md`, Branches and releases, CI | 2026-12-11, /review |
| 3 | The benchmark can't compare two releases as DEVELOPMENT.md, CI says it does: a stored baseline comes from another CI run, and the same code took 28 s in one run and 61 s in another ([architecture review, 8](architecture-review.md#8-time)). Timing the last release's code and the new one in the same job would compare them on one machine. | `docs/DEVELOPMENT.md`, CI; `tests/perf/pipeline.bench.js` | 2026-12-30, /review |
| 5 | DEVELOPMENT.md names each commit's message `temp/commit-message-<commit>.txt`, so that two sessions don't share one; the setup's Stop hook (`hooks/reply-check.ps1`) checks `temp/commit-message.txt`, as CLAUDE.md PROCEDURE-4 names it. The hook's name is the one used. | `docs/DEVELOPMENT.md`, Commits and messages | 2026-12-31, /review |
| 4 | Whether a GitHub project board holds this repo's issues is unchecked: `gh`'s `GH_TOKEN` for `vibqetowi` lacks the `read:project` scope. | GitHub | 2026-12-30, /review |
