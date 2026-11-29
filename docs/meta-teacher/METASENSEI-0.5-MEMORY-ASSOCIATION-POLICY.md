# MetaSensei 0.5 — Memory Association Policy & Behavioral Findings Triage

**Status:** pedagogical policy decision approved; implementation not authorized  
**Decision:** Memory errors are association evidence, not automatic item-mastery failures  
**Repository:** `Krvzzer/quest`  
**Branch:** `feat/meta-teacher-foundation`  
**Preceding verification:** `nq-metasensei.deterministic-behavioral-verification.v0.4`

## 1. Approved decision

The Memory exercise uses **association-level error tracking**.

When a learner matches a kana card with an incorrect reading card:

- Record that the attempted association was incorrect.
- Do **not** automatically call `E.grade(..., false)` for either kana.
- Do **not** lower mastery, increment item-level `ko`, or schedule an item review solely because of that one mismatch.
- Do **not** treat one mismatch as proof that either the kana or its reading is unknown.
- Keep the mistake visible in the current Memory session, as the existing `S.mist` counter does.

A correct pair may continue to provide positive item-level evidence for the kana, subject to the existing grading contract. Its XP/session accounting must be internally consistent; Memory must not invent a separate fixed XP award that disagrees with the value returned by `E.grade`.

This decision governs the interpretation of Memory evidence. It does not authorize an immediate application-code change.

## 2. What an incorrect pair means

A mismatch establishes only that the learner failed to select the correct association in that attempt and context.

It does **not**, by itself, establish:
- lack of visual recognition of the kana;
- inability to produce or pronounce its reading;
- a stable confusion between two kana;
- forgetting or loss of previously demonstrated mastery;
- a durable learning deficit.

The learner may have misread one card, clicked too quickly, misremembered the pairing, or made an accidental selection. These explanations remain hypotheses unless further evidence distinguishes them.

## 3. Evidence model

Memory should distinguish three levels of evidence:

1. **Attempt evidence:** one incorrect kana-to-reading selection. This is local, contextual evidence.
2. **Repeated association pattern:** the same incorrect association recurs across attempts or sessions. This can justify a review hypothesis, not an automatic mastery penalty.
3. **Cross-mode corroboration:** the same underlying kana difficulty also appears in independent activities such as Quick, Read, or Combat. This provides stronger grounds for a pedagogical intervention, while still requiring context-sensitive interpretation.

A single mistake must never be promoted directly to a persistent learner weakness.

### Proposed event shape (conceptual; not implemented)

```json
{
  "type": "memory_association_attempt",
  "mode": "memory",
  "sourceItemId": "kana-id",
  "selectedReading": "reading-value",
  "expectedReading": "expected-value",
  "correct": false,
  "sessionId": "session-id"
}
```

This is a conceptual contract, not a requirement to persist raw events. Any future implementation must minimize retained data, use the existing learner-data safeguards, and define retention and aggregation before storage is introduced.

Association evidence must remain semantically separate from the engine's existing item-level grading and any confusion structure used by Combat. Do not overload `S.conf` unless its schema and consumers are explicitly redesigned and reviewed.

## 4. Implications for the 0.4 findings

### NQ-BPA-001 — Memory errors bypass item-level grading

**Interpretation after this decision:** this is not automatically a defect.

The current behavior—incrementing the session mistake counter without calling `E.grade(..., false)`—is consistent with the approved policy. The missing capability is an explicit association-level evidence record, if and when such a record is justified.

**Expected future behavior:** an incorrect pair is recorded as an association error, without reducing either item's mastery.

### NQ-BPA-003 — Session XP differs from persisted XP

**Interpretation:** this remains a consistency defect independent of the association policy.

Correct Memory pairs currently call `E.grade([c1.i], true)`, discard its return value, and separately increment `S.xp` by a fixed amount. The displayed/session reward can therefore disagree with the engine's persisted XP.

**Expected future behavior:** use the grading result as the authoritative reward value, or define and test a single shared reward contract. Never silently display a reward different from the persisted value.

### NQ-BPA-002 — Timing state leaks from Quick into Memory

**Interpretation:** this remains a measurement-integrity defect independent of the association policy.

Memory must not inherit Quick/Combat timing state or write a response time that belongs to another exercise.

**Expected future behavior:** only timed modes with a valid question start may write item response-time data. Memory timing, if ever measured, must have its own explicit semantics and lifecycle.

### NQ-BPA-004 — Survival wording overstates retention

**Interpretation:** remains a construct-validity/documentation issue.

A timed Quick-based challenge measures recognition under time pressure in that session; it does not establish delayed retention.

**Expected future behavior:** describe the activity as recognition under pressure unless a delayed assessment design demonstrates retention.

## 5. Required safeguards

- Do not infer a stable weakness from one wrong pair.
- Do not penalize both items by default.
- Do not conflate association errors with item-level incorrect answers.
- Do not merge association events into Combat confusion data without a reviewed schema.
- Do not change mastery, spaced-review dates, XP, or learner history as a side effect of merely recording an association error.
- Preserve offline operation of the educational core.
- Keep learner-specific evidence separate from the general research library.
- Any persistent event storage requires a separate data-contract, privacy, retention, and migration review.
- MetaSensei may recommend an experiment; it may not silently alter the stable teaching engine.

## 6. 0.5 triage and decision-record workflow

For each finding, MetaSensei should maintain:

- **Observation:** what the source or controlled test actually showed.
- **Evidence class:** static observation, reproduced behavior, source-confirmed behavior, or learner-study result.
- **Product intent:** whether the behavior is intended, unintended, or not yet decided.
- **Pedagogical interpretation:** what the behavior may mean, with uncertainty stated.
- **Decision:** accepted, rejected, deferred, or needs more evidence.
- **Expected contract:** what the application should do after an approved change.
- **Acceptance tests:** deterministic tests that verify the contract and guard against regressions.
- **Approval and provenance:** human decision, date, source revision, and relevant evidence.

A reproduced behavior is not automatically a defect. A pedagogical hypothesis is not a demonstrated learning outcome.

## 7. Proposed acceptance criteria before implementation

1. An incorrect Memory pair increments the session mistake count and records association-level evidence.
2. The incorrect pair does not call negative item grading or alter either item's mastery/review schedule.
3. A single mismatch does not create a persistent weakness classification.
4. A correct pair's XP shown in the session matches the authoritative XP change persisted by the engine.
5. Memory cannot modify item response-time data using stale Quick/Combat timing state.
6. Existing Quick, Read, Combat, Build, Survival, and Exam behavior remains unchanged unless separately approved.
7. Tests use synthetic learner state and do not access real progress or production storage.

These are target acceptance criteria. They have not yet been implemented or verified.

## 8. Scope and non-goals

This document records a human-approved pedagogical policy and defines the next review contract. It does not:
- modify `js/engine.js`, `js/ui.js`, `js/store.js`, or `js/data.js`;
- add persistent learner telemetry;
- change Supabase, local storage, or the progress schema;
- authorize autonomous changes by MetaSensei;
- claim that association-level tracking improves learning outcomes.

## 9. Next increment

The next step is to turn this decision record into a **Behavioral Findings Triage** specification and deterministic test plan. Implementation of application fixes should happen only after the expected contracts and regression tests are reviewed and explicitly approved.
