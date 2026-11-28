# NQ Meta-Teacher — Architecture Foundation

**Status:** design baseline for MVP 0.1  
**Autonomy:** supervised  
**Knowledge policy:** verified sources as the trusted base; autonomous discovery; discoveries remain pending until human approval.

## 1. Purpose

NQ Meta-Teacher is an internal pedagogical observability and self-audit subsystem for Nippon Quest. It analyses the educational content, the learning engine, available learning signals, and documented teaching methods. It produces evidence-linked findings, hypotheses, and improvement proposals.

It is not a chatbot attached to the UI, does not teach the learner directly in MVP 0.1, and does not modify the production learning engine. Nippon Quest must remain usable if Meta-Teacher or its AI provider is unavailable.

## 2. Current application baseline (verified from main)

The current app is a lightweight PWA built with browser-native JavaScript ES modules and HTML/CSS; no framework or build manifest was found in the inspected root files.

Relevant modules:
- `js/main.js`: bootstraps local store, engine, UI, radio, and Supabase sync.
- `js/data.js`: educational catalogue (kana, words, phrases/dialogues, particles and related content).
- `js/engine.js`: exercise generation, adaptive selection, mastery, review scheduling, confusion tracking, XP and related learning logic.
- `js/store.js`: localStorage-backed learner state and progress merge/export primitives.
- `js/sync.js`: Supabase Auth and remote progress synchronization.
- `js/ui.js`: renders application screens and handles UI actions.
- `sw.js`: PWA caching and offline behavior.

Current learning signals include per-item mastery/attempt counts, aggregate correct/incorrect totals, confusion pairs, time-related fields, review scheduling, and a bounded session history. These signals are useful but do not, by themselves, prove long-term retention or transfer to spontaneous language production.

The current Supabase integration authenticates users and synchronizes a `user_progress` record through the `save_my_progress` RPC. This is not yet a Meta-Teacher knowledge backend.

## 3. MVP 0.1 scope

Meta-Teacher may:
1. Read and inventory the educational catalogue.
2. Inspect a versioned snapshot of relevant source files and map module responsibilities/dependencies.
3. Analyse available, appropriately minimised learning signals.
4. Identify potential pedagogical gaps and state uncertainty explicitly.
5. Retrieve evidence from an initial curated source library.
6. Discover candidate sources and register them as pending review.
7. Produce self-audit reports, hypotheses, and improvement proposals.
8. Persist its research history and decisions in a private backend in a later increment; the first repository inventory is generated locally.

Meta-Teacher must not:
- Write to or alter `engine.js`, `data.js`, `store.js`, or production learner state.
- Publish an unreviewed source as trusted knowledge.
- Treat a model-generated claim as verified evidence.
- Infer a stable learner weakness from one isolated mistake.
- use XP, speed, or multiple-choice accuracy alone as proof of language proficiency.
- require a network connection for the core learning experience.

## 4. Logical components

### 4.1 Repository and curriculum inventory
Creates a versioned snapshot of catalogue items, exercise modes, learning rules, modules, imports, and known limitations. Every finding should identify the source file/version or catalogue item it refers to.

### 4.2 Learning-signal adapter
Reads only signals needed for analysis. Prefer aggregate or pseudonymous metrics for cross-session research. Personal learner data must remain separated from the general knowledge library.

### 4.3 Knowledge repository
Separates:
- trusted sources and approved documents;
- candidate sources awaiting review;
- rejected/quarantined sources;
- extracted claims;
- evidence links, conflicts, versions, and provenance.

### 4.4 Analysis and self-audit
Produces structured findings with: problem statement, supporting observations, alternative explanations, confidence, evidence references, limitations, and recommended next step.

### 4.5 Validation lab
MVP 0.1 may design evaluations and report missing evidence. Actual learner-facing experiments and treatment changes are later stages and require explicit approval.

### 4.6 Internal review and reporting
Meta-Teacher has no student-facing panel and no dashboard embedded in the PWA. MVP 0.1 exposes reports through local JSON artifacts, structured logs, and developer-only review workflows. A separate private administrative interface may be considered later, but it is not part of the current scope.

## 5. Knowledge trust model

Source states:
- `candidate`: discovered but not yet assessed.
- `pending_review`: metadata and relevance checks completed; awaiting human approval.
- `verified`: approved for use as trusted evidence, within its declared scope.
- `rejected`: not accepted; retain rejection reason and provenance.
- `superseded`: replaced by a newer version or stronger reference.

A source record should include canonical URL or identifier, title, authors/institution, publication date, retrieval date, language, source type, licence/usage notes, version/hash, review state, and reviewer decision.

A claim is not a source. Store extracted claims separately and link each claim to supporting or contradicting evidence. Preserve disagreements; do not silently collapse them into one answer.

## 6. Proposed persistence model (not yet implemented)

Logical entities:
- `mt_sources`
- `mt_documents`
- `mt_chunks`
- `mt_claims`
- `mt_evidence`
- `mt_hypotheses`
- `mt_experiments`
- `mt_results`
- `mt_proposals`
- `mt_reviews`
- `mt_decisions`
- `mt_repo_snapshots`
- `mt_audit_runs`

Use relational PostgreSQL records as the source of truth. Add vector embeddings/search only when the initial corpus and retrieval use case justify it. Large source files can live in private object storage with metadata and hashes in Postgres.

No schema changes are authorised by this design document.

## 7. Supabase boundary

Supabase is the proposed persistence and backend platform, not the reasoning engine:
- Postgres: structured metadata, claims, evidence, hypotheses, decisions.
- Storage: private source documents and repository snapshots where appropriate.
- Edge Functions or another trusted server runtime: authenticated orchestration and model-provider calls.
- pgvector: optional semantic retrieval in a later increment.

Never place model-provider secrets or Supabase service-role credentials in browser code. Any exposed table must have an explicit access model and RLS policies. The existing learner-progress sync must remain separate from Meta-Teacher research records.

## 8. Model-provider boundary

The model is an interchangeable reasoning service. It receives only the minimum context required for a task and must return schema-validated structured output. All claims must link to retrieved evidence or be labelled as hypotheses. Model output is untrusted input and cannot execute code, SQL, migrations, or repository writes.

## 9. Supervised autonomy and approval gates

- Read and analyse: allowed.
- Discover and register candidate sources: allowed.
- Draft hypotheses and proposals: allowed.
- Run offline/static validation: allowed in an isolated environment.
- Promote sources to trusted status: human approval required.
- Change curriculum or pedagogy in production: human approval required.
- Modify application code or database schema: human approval and normal branch/PR review required.

Every decision records actor, timestamp, rationale, evidence, previous state, and resulting state.

## 10. Incremental implementation plan

1. This architecture baseline and explicit scope.
2. Read-only repository/curriculum inventory with a versioned report.
3. Learning-signal contract and privacy/minimisation rules.
4. Initial source registry and human review workflow.
5. First evidence-linked pedagogical auditor.
6. Developer-only reports and review artifacts; no Meta-Teacher UI inside the learner PWA.
7. Controlled experiment design and later supervised execution.

## 11. Acceptance criteria for the first demonstrator

Given the current repository snapshot, Meta-Teacher can:
- list the curriculum categories and exercise modes it actually finds;
- explain the relevant responsibilities of the inspected modules with file references;
- distinguish confirmed facts from assumptions and unknowns;
- identify at least one testable pedagogical question without presenting it as a proven defect;
- cite the evidence behind each finding;
- save the report and its repository version;
- make no changes to learner-facing engine behavior or learner progress.

## 12. First technical principle

Build the observer before the optimizer. First make Meta-Teacher accurately understand and describe Nippon Quest; only then allow it to judge teaching quality.