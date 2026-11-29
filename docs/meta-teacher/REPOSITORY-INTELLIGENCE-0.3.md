# Repository Intelligence 0.3 — Behavioral & Pedagogical Audit

**Status:** implementation added; local execution and report review pending  
**Entry point:** `tools/meta-teacher/behavioral-audit.mjs`  
**Schema:** `nq-meta-teacher.behavioral-pedagogical-audit.v0.3`

## Purpose

Increment 0.3 moves from repository structure and static callsite mapping to a targeted audit of exercise behavior and learning-signal coverage. It maps the eight student-facing modes and inspects how answers reach item-level grading, response-time tracking, confusion tracking, session summaries, and XP reporting.

## Safety and autonomy boundary

This is read-only static analysis. It does not execute Nippon Quest modules, read localStorage or learner progress, contact Supabase, make network requests, call an AI provider, or modify application files. Findings are source-based observations or hypotheses; they are not permission to change the learning engine.

## Inspected files

- `js/data.js`: curriculum item shapes and world catalogue.
- `js/engine.js`: question generation, grading, mastery, timing, confusion, XP, and session history.
- `js/ui.js`: mode routing, answer handling, Memory, Survival, Exam, and session display.
- `js/store.js`: persisted learner-state shape.

The analyzer does not print Supabase configuration or learner data.

## Run

From the repository root:

```powershell
node --check .\tools\meta-teacher\behavioral-audit.mjs
node .\tools\meta-teacher\behavioral-audit.mjs --out reports\meta-teacher-behavioral-audit-0.3.json
```

## What the report contains

- `behaviorMap.uiModes` and `generatorModes`: modes offered by the UI versus engine-generated question types.
- `behaviorMap.modeRoutes`: source-guided description of each mode.
- `behaviorMap.modeAvailability`: world restrictions and special-mode routing.
- `behaviorMap.commonAnswerPath`: common UI-to-engine grading path.
- `behaviorMap.engineSignals`: item, global, confusion, timing, and session signals.
- `findings`: evidence-linked source observations, severity, impact, alternative explanations, confidence, and recommended review.
- `limitations`: explicit boundaries of static analysis.

## Initial audit rules

The first rules check for:
1. Memory incorrect-match signal coverage.
2. Potential stale response-time contamination when Memory calls engine grading without creating a timed question.
3. A mismatch between persisted engine XP and Memory's session-local XP display.
4. Whether Survival's “retention” description is supported by the implemented within-session timed-recognition task.

These rules intentionally distinguish code facts from product-intent questions. The human reviewer decides whether an observed mismatch is a defect, a deliberate design choice, or a question requiring a controlled test.

## Acceptance criteria

A local run is ready for review when it:
- passes `node --check` on the supported Node runtime;
- reports the eight UI modes and five engine-generated question types;
- identifies the common answer-to-grade path;
- emits evidence with file and line references;
- detects the Memory-related source patterns when present;
- emits the read-only scope flags;
- produces valid JSON inside the repository when `--out` is supplied;
- does not execute application code or read learner data.

## Interpretation policy

- Severity describes potential impact, not certainty that a learner was harmed.
- Confidence describes confidence in the source observation, not confidence in pedagogical effectiveness.
- Alternative explanations must remain visible.
- Recommendations are proposals only; no application code is changed by this analyzer.
- A future dynamic test harness may validate runtime behavior, but it must use synthetic data in isolation and remain separate from real learner progress.

## Next step

Run the audit locally, inspect each finding against the cited source lines, and classify it as confirmed defect, intentional behavior, or unresolved question. Only after that review should a fix proposal or 0.4 research question be drafted.
