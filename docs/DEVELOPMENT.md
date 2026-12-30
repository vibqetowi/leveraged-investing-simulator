# Development

This file owns the rules for changing leveraged-investing-simulator that aren't every repo's: those
are in Claude-Code-Setup's `development-shared.md`, which binds here too. How
to install, run, test and deploy is in the [README](../README.md); the
architecture and module contracts are in
[DataFlow.md](DataFlow.md).

## What the project is for

The user's statement (2026-12-11). It outranks every other rule in this
file. The agent quotes it and never edits, shortens or reinterprets it;
only the user changes it.

- **The hypothesis.** The whole point of the project is the hypothesis
  that leveraged DCA is probably as close to perfect as possible, and
  the question: can we test that?
- **What the simulator does.** We are hypothetically simulating a
  leverage strategy that an investor could potentially run safely.
  That's the whole point of the simulator.
- **Rule 1:** never insecure yap.
- **Rule 2:** don't get sued.

How the agent applies it, below this line (the agent's, changed only
with the user's sign-off):

- Every section and line of the copy serves the hypothesis or its test.
  "Perfect" is measured by the page's four criteria (simplicity,
  resilience, excess returns, efficiency).
- Rule 1: no line that defends, re-justifies, restates or apologises for
  the hypothesis, and no doubt the facts don't carry. The risk is shown
  by the results (ruin, sucker), and the copy doesn't argue against the
  page's own premise.
- Rule 2: the legal qualifiers ("hypothetically", "simulated",
  "according to models", "potentially", the disclaimer, opinions as
  "I", no "you" and no instruction: brandbook §5.3.4) stay. They are
  required, and they are not yap.
- The agent cuts none of the user's lines from the copy without a plan
  row the user signed off. A rewrite adds and moves; it doesn't delete
  to make room (CLAUDE.md CRAFT-10).

## Design docs lead the code

`docs/DataFlow.md` and the page's copy (`index.html`,
`scripts/copywritingHelper.js`) describe the simulator being aimed at, not
the code as it is. A feature is written first, in a commit of its own,
into DataFlow.md and the copy; the next commit makes the code true to
them. So a gap between DataFlow.md and the code is not a defect for
`/review`, and neither is rewritten to match the other until
[architecture-review.md](architecture-review.md) settles the point or a
plan commit closes it. This narrows CLAUDE.md TRUTH-1 and CRAFT-4 for
design docs here. The operational docs (the README, this file,
`build/README.md`) stay true to what the commands and files do.

An aspiration in DataFlow.md or the copy has a commit in
[docs/plan.md](plan.md) or a project in
[docs/long_term_plan.md](long_term_plan.md); one with neither is cut.

## Efficiency

The rule is Claude-Code-Setup's `development-shared.md`, Architecture
rules, rule 10 (Efficient by default); here it means:

- **Where the work runs.** The more that can be done in WASM, is:
  `sim.wasm` and `stats.wasm` compute every number the page shows,
  chart-ready; JS reads inputs, marshals, orchestrates and renders, and
  doesn't compute, bin or classify results again. The module contracts
  that apply it are in [DataFlow.md](DataFlow.md#module-contracts).
- **Every market can be rebuilt.** One seed gives every market exactly,
  and each worker goes through every month of every market at every level,
  so maths still to come is computed there. The months aren't stored once
  read.
- **A chart already drawn is updated in place** (`Plotly.react`), not
  rebuilt.

## Finance and modelling questions

A question with a financially or statistically correct answer (which
statistic to compare, how a margin call or a loan works, what a model
computes) is the agent's to settle: it decides by what is correct, says
why in plain words, and pre-ticks the row like a bug fix. A product
choice (what the page offers, what is modelled) is the user's, asked with
the finance needed to choose.

## Copy

The page's copy and the README's opening are in the user's voice, by
`temp/brandbook.md`, sampled from `temp/associated-linkedin-posts.md`.
Both stay untracked: this repo is public. A tracked file, an issue or a
commit message cites a brandbook clause by its number (`§3.1.2`), never
by its name or a paraphrase (brandbook §0.2). The design docs stay
technical.

- Before planning or writing copy, the agent reads the brandbook, the
  posts and the user's latest edits (`git diff -- index.html
  scripts/copywritingHelper.js`) in full. The plan holds each line before
  and after, with brandbook §1.3.1 to §1.3.6, before the `/go` that
  writes it. `/m1` (write) and `/m2` (audit) in `.claude/commands/`
  enter the brandbook's copy modes; neither releases writes.
- **The page is a product page about finance** (brandbook §5.3). The
  reader has a brokerage app, knows an ETF and DCA, and has a
  robo-advisor.
- **The main copy carries the page.** A reader who opens no dropdown
  follows every claim and can read the results; a dropdown only deepens
  (the maths, a row's scope, the reasoning behind a design choice).
- **The text before the calculator is MECE.** Each idea (the problem,
  the mechanics, the risk, the open question, the outputs) is said once,
  in the section that owns it; another section refers to it, never
  restates it.
- **The thesis** is [What the project is for](#what-the-project-is-for).
  Excess returns are claimed only "according to models".
- **Brandbook §5.3.8:** the page shows the odds and the reader judges;
  an opinion is said as "I" (§5.3.4).
- **💀 is a surprise, by the author's choice.** Outputs, before the
  calculator, defines Ruin, Sucker and Profit and doesn't announce 💀
  (net worth at or below zero at the end of the period; an earlier
  wipe-out that deposits repay doesn't count), nor give the number of categories. 💀
  first appears in the results, defined on its own card, shown only for
  a level that has 💀 outcomes.

- **The copy is read, never tested.** No test asserts its wording, its
  terms or the order of its sections: a test can't tell whether a text
  reads right, and wording isn't compared (development-shared.md,
  Tests). The read-through below is the check. Tests cover only what the
  markup does: every div closed, every dropdown starting collapsed.

### The read-through, before any copy is shown

A change to the copy is shown to the user as the whole text in the
order a visitor reads it, never as a diff alone: lines that pass one by
one can still break what is around them. Before it is shown, the agent
reads it from the top, as a visitor who opens no dropdown, and checks
every sentence, the user's and the unchanged ones included:

1. **Order.** Each section answers what the one before leaves the
   visitor asking. A question is never answered by another question: a
   section doesn't end on a question that the next heading or line
   answers with a question, and a sentence asks at most one.
2. **Category.** The subject is the kind of thing the verb can be said
   of: a setup is not an investor, a margin call is not the sale it
   forces, an investor sets an amount, not a ratio.
3. **Transitions.** Each move says what it is: a definition, an example
   ("For example", after the general statement it instances), a
   consequence. A colon or "thusly" introduces only what directly
   follows.
4. **Referents.** Every "it", "this", "both", "these", "the …" points to
   something already said, close enough to read without looking back a
   section.
5. **Terms.** Each is defined before or where it is first used
   (brandbook §5.3.5).
6. **Claims and Rule 2.** Every claim holds as stated or carries its
   qualifier ("according to models", "simulated", "could"); no "you",
   no instruction, nothing that reads as a recommendation of the
   strategy (§5.3.4, [What the project is for](#what-the-project-is-for)).
7. **Once.** No idea is said twice.

What fails is fixed before the text is shown, and each change to a line
of the user's is named with its reason.

## Commits and messages

Two agent sessions may work on different commits of the plan at once, so
each commit's message is `temp/commit-message-<commit>.txt`, and its
commit steps name its paths in `git add`, never `-A`. Two open commits
that change one file land one after the other.

**Only clean work reaches git.** The user's notes (a draft line, a
comment to the agent, left in a tracked file such as the copy) never
reach a commit: the commit that touches that file replaces them, or they
wait in the working tree for it, and no commit steps are given while a
file they name still holds one. Before giving commit steps, the agent
reads the diff of every file they add for such notes.

**A tiny UI fix gets no commit of its own** (a heading's level or class,
an alignment, a spacing): it has no issue, no plan commit and no commit
message. It stays uncommitted and lands with the next commit the user
commits; that commit's `git add` names its file, and its message says
what it changed in one line.

## Never clean

Besides `temp/` (CLAUDE.md CONSENT-9): `build/`, generated but committed
on purpose ([build/README.md](../build/README.md)).

## Read

Besides the table of CLAUDE.md's section 3:

| Read | When |
| --- | --- |
| [DataFlow.md](DataFlow.md) | Before changing `scripts/`, `assembly/` or `config.js` |
| `temp/brandbook.md` | Before planning or writing copy (Copy, above) |
| [build/README.md](../build/README.md) | Before changing `asconfig.json`, the `asbuild:*` scripts or what the worker loads |

## Checks

What a round runs before it ends (CLAUDE.md PROCEDURE-4):

| Check | Command | What it covers |
| --- | --- | --- |
| Test suite | `npm test` (`vitest run`) | `tests/unit/**/*.test.js` and `tests/integration/**/*.test.js` (`vitest.config.js`), against the committed `build/*.wasm` |
| WASM build | `npm run asbuild` | that `assembly/` compiles; only when `assembly/` changed |

There is no linter or formatter. The benchmark (`npm run perf`, [README](../README.md#testing)) is not a
check: it is slow and its numbers depend on the machine.

The agent runs the suite only under a `/test`, which runs what
`.claude/agent-profile.json` lists as `checks`. It lists none yet, so the
suite runs in CI and locally by the user. `npm run asbuild` stays out of
it, because it rewrites the committed `build/` files: after an
`assembly/` change it is a step for the user.

## Branches and releases

`main` stays a history of small, logical releases, even though this is a
personal project.

- **`dev` is where work lands, each commit for one GitHub issue.** Its
  message ends with `Closes #<n>`. CI runs the tests on every push to any
  branch.
- **`main` holds only releases.** When `dev` is worth a release, a pull
  request merges `dev` into `main`, and the merge is tagged `vX.Y.Z` on
  `main`. The push to `main` runs the tests, and the Pages site is built
  and deployed when they pass (CI, below). GitHub
  closes the issues the release's commits name when they reach `main`, the
  default branch.
- Before its pull request, `dev` is rebased onto `origin/main` when `main`
  holds commits `dev` lacks; the pull request is then merged with a merge
  commit, never squashed, so `dev` and `main` never diverge and every
  commit stays on `main` as it landed.
- `main` is not protected, by choice: the rule holds by convention.

```mermaid
flowchart LR
    I["issue #n"] --> C["commits on dev<br/>Closes #n"]
    C --> T["CI: tests"]
    C --> R{"worth a release?"}
    R -- no --> I
    R -- yes --> P["PR dev → main<br/>CI: tests, benchmark"] --> M["merge, tag vX.Y.Z"] --> MT["CI: tests on main"]
    MT -- pass --> D["Pages build and deploy"]
```

## Change workflow

1. Read [DataFlow.md](DataFlow.md) before
   changing `scripts/` or `assembly/`. It is the design aimed at, not a
   description of the code ([Design docs lead the code](#design-docs-lead-the-code)).
2. A change to `assembly/`: rebuild with `npm run asbuild`, and commit the
   rebuilt `build/` files with the source. The tests and CI's test job
   load the committed files; only the Pages deploy rebuilds them.
3. A new oscillator or tail model: follow DataFlow.md, Future Extensibility
   (a composite function in `assembly/math.ts`, its `PROVIDERS` entry, its
   `PROVIDER_ID_MAP` entry in `config.js`, the dropdown option in
   `index.html`).
4. Tests: a unit test in `tests/unit/` for UI and JS logic, an integration
   test in `tests/integration/` for the orchestrator, worker and WASM
   pipeline. Run `npm test`.
5. Docs: update the README, DataFlow.md, or `build/README.md`, whichever owns
   what changed.

## Environments

- **Language:** JavaScript (ES modules, `"type": "module"` in `package.json`)
  in the browser and Node; AssemblyScript 0.27 (`assembly/`, compiled by
  `asc` with `asconfig.json`) for the WASM modules.
- **Node:** the minimum is in the README's Requirements, set by jsdom 31.
  Both workflows pin Node 26. Node and npm are installed on this machine
  (`C:\Program Files\nodejs`): Node v26.13.0 (2026-11-09); npm's version is
  unchecked.
- **Dependencies:** dev-only: `assemblyscript`, `vite` (dev server),
  `vitest` and `jsdom` (tests). `package.json` pins each at its exact
  version, and `package-lock.json` pins every package they bring in, with
  no `overrides`. `.npmrc` (`save-exact`) keeps a later `npm install
  <package>` exact. A version moves only in a commit that changes both
  files, after `npm test` and `npm audit`. Plotly and Font Awesome are loaded from CDNs by `index.html`.
- **Browser:** any with WebAssembly and Web Worker support.
- **Agent profile:** `.claude/agent-profile.json` ([Checks](#checks)).

## Generated files

Everything leveraged-investing-simulator's tools and tests generate goes under `temp/`, which
`.gitignore` ignores and the agent may read (development-shared.md, Generated files).
Each location is set in the tool's own config file, never with a flag on the
command line. The one exception is `build/`: the compiled WASM is the
deployed product, committed on purpose.

What each tool writes today, and where it should go. Rows marked
**pending** are moved under `temp/` by
[docs/long_term_plan.md](long_term_plan.md), project 1.

| Kind | Tool | Location today | Target | Configured in |
| --- | --- | --- | --- | --- |
| Compiled WASM and bindings | AssemblyScript `asc` | `build/` (committed) | `build/`, by design | `asconfig.json` targets; `package.json` `asbuild:*` scripts |
| Test runner's cache | Vitest | `node_modules/.vite/vitest/` (Vitest default) | `temp/cache/vitest/` | **pending**: `vitest.config.js` `cacheDir` |
| Dev server's dependency cache | Vite | `node_modules/.vite/` (Vite default) | `temp/cache/vite/` | **pending**: no `vite.config.js` yet |
| Test results | Vitest JSON reporter | `vitest-report.json`, `vitest-summary.json` at the root, committed; nothing in the repo's config writes them | `temp/test-results/` | **pending**: `vitest.config.js` `outputFile` |
| Benchmark times | Vitest `bench` (`npm run perf`) | `temp/test-results/benchmark/<configuration>.json` | the same | `RESULTS_DIR` in `tests/perf/pipeline.bench.js` (Vitest takes the path per benchmark); the upload path in `.github/workflows/test.yml` |

No coverage is configured, and the code writes no logs to disk.

## CI

Both workflows are in `.github/workflows/`:

- **Tests** (`test.yml`), on every push to any branch and every pull
  request, as Branches and releases asks: `npm ci` and `npm test` on
  Node 26. On a pull request into `main` (a release) only, the
  `performance` job then runs `npm run perf` and uploads its times as the
  `performance-report` artifact. After each release the user copies that
  artifact's JSON files into `tests/perf/baseline/`, and the next
  release's times are printed beside them; a baseline never comes from
  another machine. No time fails the job: the user reads the report.
  Neither job rebuilds the WASM, so they test the committed `build/`
  files.
- **Deploy to GitHub Pages** (`jekyll-gh-pages.yml`), when Tests
  completes on `main` (a release merge) and succeeded, and by hand, on
  Node 26: it checks out the commit Tests ran on, then `npm ci`,
  `npm run asbuild`, a Jekyll build with `_config.yml` (which excludes
  `docs/` and the sources), a check that the site has `index.html`,
  `config.js`, `styles.css` and `build/sim.wasm`, then the deploy. A
  failed Tests run deploys nothing. GitHub runs a `workflow_run` trigger
  only from the workflow file on the default branch, `main`, so the
  change takes effect at the release that brings it.

The repo is public, on the personal account `vibqetowi`. `main` has no
branch protection or required checks, by choice (Branches and releases).

## GitHub accounts

- **git** pushes as `vibqetowi`, the owner, through the SSH host alias
  `github-personal` in `origin`'s URL.
- **`gh`** acts as whichever account its session gives it: `gh auth
  status` names it, and `gh repo view --json viewerPermission` says what
  it may do. The agent reads both before a write.
  - As `vibqetowi`, through `GH_TOKEN`, it has ADMIN and edits any issue
    or pull request. That token can't read project boards.
  - As the work account `minh-granitemfo` it has READ: it comments, and
    edits the issues it opened (#4 to #29). What needs more, such as a
    pull request's text, the agent writes to `temp/gh/`, and the user
    pastes it on GitHub's web page, signed in as `vibqetowi`.

The agent never gives a `gh auth switch`: the user doesn't switch
accounts by hand.
