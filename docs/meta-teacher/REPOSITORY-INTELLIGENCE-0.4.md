# MetaSensei Repository Intelligence 0.4 — Deterministic Behavioral Verification

**Status:** implementation added; local syntax check and execution pending  
**Entry point:** `tools/meta-teacher/verify-behavior.mjs`  
**Schema:** `nq-metasensei.deterministic-behavioral-verification.v0.4`

## Purpose

Increment 0.4 follows the static findings from 0.3 with deterministic, isolated runtime checks. It verifies the current Memory and grading source paths using synthetic kana, an in-memory store, a controlled clock, and a minimal fake DOM.

## Safety boundary

- Executes a temporary copy of `js/engine.js`, not the production module graph.
- Supplies synthetic curriculum data and a stub store.
- Extracts and executes only the `memory()` handler in a VM sandbox with a minimal fake DOM.
- Never imports the production `js/store.js` or the production UI module.
- Does not read localStorage, learner progress, Supabase, secrets, or external sources.
- Does not make network requests or call an AI provider.
- Does not modify application files.
- Temporary test files are created under the operating system temp directory and removed in a `finally` block.

This is controlled execution of isolated source, not static-only analysis. Reports must preserve that distinction.

## Tests

- **NQ-BPA-001:** trigger an incorrect Memory pair and verify that the local mistake counter changes without an item-level negative grade.
- **NQ-BPA-002:** start a Quick question at a deterministic timestamp, then grade a Memory pair and check whether the previous Quick timing state leaks into item response-time data.
- **NQ-BPA-003:** compare the engine's persisted synthetic XP delta with Memory's session-local XP counter.
- **NQ-BPA-004:** confirm the current Survival-to-Quick route and countdown behavior. This remains a source-confirmed construct-validity observation; the harness does not measure delayed retention.

Statuses distinguish reproduced runtime behavior from source-only observations. A reproduced finding is not automatically a defect and is not permission to change the app.

## Run

From the repository root:

```powershell
node --check .\tools\meta-teacher\verify-behavior.mjs
node .\tools\meta-teacher\verify-behavior.mjs --out reports\metasensei-verification-0.4.json
```

## Acceptance criteria

- The script passes `node --check`.
- The report uses the `nq-metasensei.deterministic-behavioral-verification.v0.4` schema.
- BPA-001, BPA-002, and BPA-003 either reproduce with explicit evidence or fail loudly if the relevant source behavior has changed.
- BPA-004 is reported as source-confirmed only, never as a measured retention result.
- The report records the isolated execution boundary and synthetic-data use.
- The temporary directory is removed even when a test fails.
- No application module, learner record, localStorage, or Supabase connection is used.

## Interpretation policy

MetaSensei must separate:
1. source observation;
2. reproducible runtime behavior;
3. product-intent decision;
4. pedagogical hypothesis;
5. demonstrated learning outcome.

Only the first two are addressed by this increment. Product and pedagogy decisions remain subject to human review. No fixes are applied by this harness.

## Next step

Run the syntax check and harness locally, then review the generated JSON. If any test fails, treat it as evidence that the implementation or the original finding needs review—not as a reason to bypass the assertion.
