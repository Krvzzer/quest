# MetaSensei 0.5 — Behavioral Findings Triage & Research Communication

**Status:** specification proposed for implementation review  
**Autonomy:** supervised; no autonomous application changes  
**Branch:** `feat/meta-teacher-foundation`  
**Prerequisite:** `METASENSEI-0.5-MEMORY-ASSOCIATION-POLICY.md`

## 1. Purpose

MetaSensei 0.5 turns repository and controlled-test findings into traceable, prioritized review items. It also defines how MetaSensei communicates discoveries, hypotheses, improvement ideas, experiments, and unresolved questions to the human operator.

The increment is an internal research-and-decision workflow. It is not a learner-facing feature, autonomous code agent, or proof that a proposed teaching change improves learning.

## 2. Core principles

1. **Evidence before recommendation.** Every finding must link to source locations, test reports, or explicitly identified external research.
2. **Observation is not interpretation.** Keep observed behavior, product intent, pedagogical interpretation, and learning outcome as separate fields.
3. **Uncertainty is explicit.** Confidence describes support for a claim, not how persuasive the prose sounds.
4. **No silent promotion.** Hypotheses and discovered sources remain pending until reviewed; they never become verified knowledge automatically.
5. **Supervised autonomy.** MetaSensei may inspect, compare, investigate, prioritize, propose, and design tests. It may not edit stable application files, run migrations, publish, or change learner progress.
6. **Traceability.** Preserve provenance, repository revision, timestamps, evidence references, decision history, and supersession links.
7. **Privacy by design.** Use synthetic data for repository verification. Learner-level evidence is out of scope for this increment.

## 3. Logical components

These are logical responsibilities, not necessarily separate services or autonomous agents. Initially they may run in one deterministic pipeline coordinated by one model.

### 3.1 FindingRegistry

Stores structured findings and their history.

Required fields:
- `findingId`: stable identifier, e.g. `NQ-BPA-001`.
- `title`, `summary`.
- `category`: correctness, measurement, pedagogy, content, security, privacy, reliability, or documentation.
- `status`: new, triaged, needs_evidence, accepted, rejected, deferred, in_progress, resolved, or superseded.
- `severity`: critical, high, medium, low, or informational.
- `evidenceClass`: static_observation, reproduced_behavior, source_confirmed, external_research, learner_study, or mixed.
- `repositoryRevision` and affected file/line references when applicable.
- `createdAt`, `updatedAt`, and `history`.

The registry must not overwrite prior decisions; changes append a history event.

### 3.2 EvidenceEvaluator

Checks whether each claim is supported and identifies gaps.

It must:
- distinguish direct evidence from inference;
- verify that cited files, revisions, and test artifacts exist;
- record contradictory evidence;
- flag stale evidence when the repository revision changes;
- refuse to upgrade a claim beyond its evidence class;
- identify when a learner study would be needed.

It must not fabricate citations, test outcomes, sample sizes, or confidence values.

### 3.3 TriageEngine

Prioritizes findings using explicit, explainable factors:
- user/learner impact (known or unknown);
- scope and frequency (measured or unknown);
- reproducibility;
- data integrity and safety implications;
- confidence in the underlying observation;
- cost and risk of investigation or correction.

Severity and confidence are separate. A high-impact possibility with weak evidence can be high priority to investigate while remaining low confidence.

Every priority must include a short rationale and missing information. Do not use an opaque numeric score as the sole explanation.

### 3.4 DecisionRecords

Captures human decisions:
- accepted;
- rejected;
- deferred;
- needs more evidence.

Each decision records who approved it, when, the rationale, the policy/version applied, and what scope is authorized. Acceptance of a finding is not approval to modify application code. Implementation authorization must be a distinct explicit decision.

### 3.5 AcceptanceCriteria

Converts an approved direction into verifiable conditions:
- expected behavior;
- positive tests;
- negative tests and invariants;
- regression scope;
- synthetic test data requirements;
- prohibited side effects;
- evidence required to mark the work resolved.

For pedagogical claims, deterministic software tests can verify implementation contracts but cannot establish durable learning gains. Those require an appropriately designed learner study.

### 3.6 ResearchCommunicator

Produces concise, actionable reports for the human operator. It may generate:
- **Discovery report:** what was found and where.
- **Investigation brief:** evidence, contradictions, unknowns, and next checks.
- **Improvement proposal:** problem, hypothesis, proposed intervention, risks, and alternatives.
- **Experiment proposal:** research question, baseline, intervention, outcome measures, delayed check, and stopping criteria.
- **Decision request:** exact approval being requested and what remains unauthorized.
- **Periodic digest:** new findings, changed priorities, blocked work, and decisions needed.

Every report must label facts, hypotheses, recommendations, and unsupported questions distinctly. Reports must link to their underlying finding IDs and evidence artifacts.

## 4. Communication model

### Initial delivery (0.5)

No new dashboard, notification service, or learner-facing UI is introduced. The first delivery is a versioned Markdown report plus machine-readable JSON artifacts under the repository's internal MetaSensei reports/documentation area. The operator reviews them in the development workflow.

Reports should be event-driven when a new high-priority finding or decision request is produced, and otherwise grouped into a digest to avoid noise. No unsolicited external messages are sent.

### Future delivery (not part of 0.5)

A private administrative console or approved development notification channel may later display:
- pending proposals;
- evidence and source links;
- confidence and priority;
- decision history;
- approval controls;
- experiment status.

This requires a separate privacy, authentication, access-control, and product-scope review. MetaSensei remains invisible to the student.

## 5. Standard proposal format

Each improvement proposal must contain:

1. **Title and finding IDs**
2. **Observed behavior** — directly supported facts only
3. **Why it matters** — technical impact and/or pedagogical relevance
4. **Hypothesis** — clearly marked as unproven
5. **Evidence** — source revision, test report, references, and contradictions
6. **Confidence** — high, moderate, low, or insufficient, with rationale
7. **Alternatives** — including no change / gather more evidence
8. **Recommendation** — smallest safe next step
9. **Experiment or acceptance tests** — how the claim will be checked
10. **Risks and non-goals**
11. **Approval requested** — exact action and scope
12. **Current authorization** — explicitly state what MetaSensei is not allowed to do

A proposal must never imply that an experiment succeeded before results exist.

## 6. Lifecycle

`observed → registered → evidence_reviewed → triaged → decision_pending → accepted/rejected/deferred/needs_evidence → (if separately authorized) implementation → verification → resolved/superseded`

Transitions must be recorded. A finding can return to evidence review if new contradictory information appears. A resolved finding retains its history and verification references.

## 7. Initial triage of the 0.4 findings

| Finding | 0.5 interpretation | Initial next action |
|---|---|---|
| NQ-BPA-001 | Current omission of negative item grading is consistent with the approved association policy; explicit association evidence is a possible future capability. | Keep the policy; specify association event semantics only if implementation is later authorized. |
| NQ-BPA-002 | Measurement-integrity issue: Memory can inherit stale Quick/Combat timing state. | Define and test the invariant that untimed Memory grading cannot write stale item response time. |
| NQ-BPA-003 | XP consistency issue: session-local reward can differ from persisted engine reward. | Define one authoritative reward contract and deterministic regression tests. |
| NQ-BPA-004 | Construct-validity/documentation issue: timed Quick recognition does not demonstrate delayed retention. | Correct wording if approved; do not claim retention without delayed assessment. |

These are triage interpretations, not application fixes or measured learner-impact rankings. Priority may change after product-intent review and further evidence.

## 8. Acceptance criteria for the 0.5 foundation

1. A finding can be represented in a versioned, machine-readable schema.
2. Every finding has an evidence class, provenance, status, and history.
3. Evidence and interpretation are stored separately.
4. Conflicting or stale evidence is surfaced rather than silently discarded.
5. Triage rationale is human-readable; severity is not conflated with confidence.
6. Decision records distinguish accepting a finding from authorizing implementation.
7. Proposals use the standard format and identify uncertainty, alternatives, risks, and requested approval.
8. Reports can be rendered as Markdown for review and JSON for deterministic tooling.
9. Tests use synthetic fixtures and do not access real learner progress.
10. The pipeline does not modify application files, learner data, production storage, Supabase, or deployment state.
11. No external notification or student-facing UI is introduced.
12. Every report identifies the source revision and links back to evidence artifacts.

## 9. Non-goals

This increment does not:
- train or fine-tune a neural network;
- autonomously rewrite teaching methods or curriculum;
- autonomously change `engine.js`, `ui.js`, `store.js`, or `data.js`;
- collect persistent learner telemetry;
- modify Supabase schemas, RLS, or storage;
- publish reports publicly or send external notifications;
- claim improved learning outcomes from code-level tests.

## 10. Implementation sequence

1. Define and validate the JSON schema and example fixtures.
2. Implement a read-only triage script that consumes explicit finding/evidence artifacts.
3. Generate Markdown review reports and JSON outputs from the same validated records.
4. Add deterministic tests for status transitions, provenance, evidence classes, stale revisions, and approval boundaries.
5. Run locally and inspect the generated reports.
6. Review the 0.5 output before authorizing any application-code changes.

**Implementation gate:** this document specifies the design. It does not itself authorize modifications to the Nippon Quest application or persistent learner-data systems.
