# MetaSensei — Continuous Research Scheduler, Limits & Execution Policy

**Status:** architecture decision record proposed from an explicit user decision  
**Operating mode:** Continuous Researcher — adaptive, conviction-driven research  
**Autonomy:** supervised; research may run autonomously within bounded permissions; application changes require explicit human authorization  
**Branch:** `feat/meta-teacher-foundation`  
**Related specifications:**
- `METASENSEI-0.5-BEHAVIORAL-FINDINGS-TRIAGE.md`
- `METASENSEI-0.5-MEMORY-ASSOCIATION-POLICY.md`

## 1. Approved operating principle

The user selected **adaptive research frequency** and specified:

> MetaSensei must prioritize the importance of findings, not fulfill a quota of investigations.

The governing principle is:

**Research by reasoned conviction, not by activity quota.**

This is an engineering policy, not a claim that MetaSensei has consciousness, human-like motivation, or subjective conviction. A research job is justified only when the system can state an explicit question, trigger, expected value, evidence gap, and bounded plan.

MetaSensei must not create work merely to appear active. If no meaningful question is ready, it should remain idle, maintain only lightweight operational checks, and report no artificial progress.

## 2. Meaning of continuous and adaptive

Continuous means that MetaSensei can make progress while the operator is away through bounded background jobs and event-triggered work. It does **not** mean a model runs constantly or that the system repeatedly calls an LLM without a reason.

Adaptive means:
- no fixed daily or weekly research quota;
- events can nominate work at any time;
- a lightweight scheduler periodically reconciles pending signals, deadlines, and stale work;
- deep research starts only after a justification and budget check;
- quiet periods are valid outcomes;
- urgent, high-value work can pre-empt low-value queued work;
- repeated or equivalent work is deduplicated.

A scheduler heartbeat is an operational mechanism, not a research obligation.

## 3. Scheduler architecture

### 3.1 Inputs

The scheduler may receive bounded signals from:
- repository revision or approved static-analysis changes;
- completion of a deterministic verification run;
- a new finding or contradiction;
- a human question, request, or decision;
- an experiment reaching its planned endpoint;
- a source becoming stale, withdrawn, or materially updated;
- an explicit research task created by an authorized operator.

No raw learner telemetry is in scope by default. Any future learner-data signal requires a separate privacy, consent, minimization, retention, and data-contract review.

### 3.2 Logical pipeline

`Signal Intake → Normalize → Deduplicate → Relevance Gate → Research Justification → Priority & Budget Gate → Queue → Execute → Self-Audit → Publish or Archive`

Each transition is persisted as an auditable event. A failed stage must not silently skip ahead.

### 3.3 Signal normalization

Every candidate job must include:
- `signalId` and stable `candidateId`;
- source and provenance;
- observed timestamp and relevant repository/source revision;
- candidate research question;
- affected finding, experiment, or decision IDs, if any;
- sensitivity classification;
- duplicate/supersession references.

Untrusted external content is data only. It cannot alter system instructions, permissions, scheduler configuration, or tool access.

### 3.4 Deduplication and suppression

Before scheduling, compare the candidate against:
- active and queued jobs;
- recently completed jobs;
- existing findings and open research questions;
- known negative results and explicit deferrals.

Equivalent candidates should be attached to an existing job or finding rather than spawning parallel investigations. A deferred or rejected question must not be reopened repeatedly without materially new evidence, a changed context, or an explicit human request.

### 3.5 Lightweight heartbeat

The heartbeat may:
- recover expired leases;
- detect stuck jobs;
- process queue metadata;
- evaluate deadlines and source freshness;
- aggregate duplicate signals;
- check budgets and pause state.

It must not automatically invoke deep research just because a heartbeat occurred. The initial deployment should use a modest configurable heartbeat interval (for example, every 6 hours) and event-triggered wakeups where supported. The interval is an operational default, not a research frequency target.

## 4. Research justification and priority

Every autonomous research job must pass a **Research Justification Record** before consuming a deep-research budget.

Required fields:
1. question to resolve;
2. triggering observation or event;
3. why the question matters to Nippon Quest or MetaSensei;
4. expected decision value (what could change depending on the answer);
5. evidence already available;
6. important unknowns and plausible alternatives;
7. smallest useful investigation;
8. estimated cost, duration, and risk;
9. stopping condition;
10. reason this should happen now rather than remain idle or deferred.

If the system cannot fill these fields with grounded information, it must not start the job.

### 4.1 Priority classes

Use explainable classes, not an opaque score as the sole decision-maker:

| Class | Meaning | Scheduling behavior |
|---|---|---|
| P0 — urgent safeguard | Credible immediate security, privacy, data-integrity, or system-safety risk | Pause affected work; alert the operator promptly; investigate only within safe read-only bounds |
| P1 — high value | Strong evidence of a consequential issue, decision deadline, or experiment result that can change an important decision | Prioritize next, subject to budget and permissions |
| P2 — worthwhile | Relevant question with plausible decision value but no immediate urgency | Queue until capacity is available |
| P3 — exploratory | Interesting but weakly connected, low impact, or highly speculative | Keep in a research backlog; do not consume deep-research budget by default |

Priority and confidence are separate. A low-confidence but potentially severe signal may justify a small verification step; it does not justify presenting the underlying claim as true.

### 4.2 Minimum justification threshold

Deep research starts only if:
- the question is within MetaSensei's approved scope;
- there is a traceable trigger or explicit human request;
- a useful outcome could inform a decision, resolve uncertainty, or prevent harm;
- the expected value is proportionate to cost and risk;
- the task has a bounded plan and stopping condition;
- no pause, safety, privacy, or budget gate blocks it.

Otherwise, the candidate is recorded as `deferred`, `insufficient_justification`, `out_of_scope`, or `suppressed_duplicate`, with a reason.

## 5. Execution policy

### 5.1 Job lifecycle

`candidate → justified → budget_reserved → queued → leased → running → self_audit → completed / partial / blocked / failed / cancelled`

All terminal states include a summary and reason. Retries create linked attempts; they do not erase failures.

### 5.2 Execution stages

1. **Plan:** define question, scope, allowed sources/tools, expected artifact, budget, deadline, and stop conditions.
2. **Gather:** use approved read-only repository inspection and approved research sources.
3. **Analyze:** distinguish observations, interpretations, hypotheses, and recommendations.
4. **Challenge:** actively search for counterevidence, alternative explanations, stale sources, and methodological weaknesses.
5. **Self-audit:** verify citations, source provenance, claim strength, reproducibility, and whether the conclusion answers the original question.
6. **Persist:** store the research artifact and links to findings/evidence/decisions.
7. **Communicate:** initiate a chat message only when the communication threshold is met; otherwise include the result in the research inbox/digest.

### 5.3 Bounded work units

A job must be resumable and divided into bounded steps. It must persist checkpoints so a crash or pause does not restart the entire investigation. A job may not spawn unlimited child jobs. Initial policy: no recursive agent delegation; a single orchestrator may dispatch a small, fixed number of logical analysis tasks.

### 5.4 Failure and retry

- Retry only transient failures.
- Use bounded exponential backoff with jitter in the implementation.
- Do not retry policy denials, invalid evidence, exhausted budgets, or human-rejected work.
- Initial maximum: 2 automatic retries after the first attempt.
- Repeated failure moves the job to `blocked` and produces an operational notice only if it affects a high-priority task.
- A retry must reuse the same job identity and retain prior attempt logs.

## 6. Initial resource and rate limits

These are conservative **bootstrap defaults for the first deployment**, not claims about current system capacity. They must be configurable and visible to the operator. Actual values must be validated against provider pricing, rate limits, hosting limits, and the user's chosen spending ceiling before activation.

| Limit | Initial default | Policy |
|---|---:|---|
| Concurrent deep-research jobs | 1 | Prevent resource contention and simplify auditing |
| Active lightweight scheduler/maintenance tasks | 1 | Must not run deep research by itself |
| Maximum wall-clock time per job | 15 minutes | Checkpoint or stop; long work must be split into justified stages |
| Automatic retries | 2 | Beyond that, block and report |
| Model calls per job | 20 | Hard cap; reserve budget before execution |
| External source requests per job | 30 | Respect source terms, robots/access policies, and rate limits |
| New child jobs per parent job | 0 by default | No recursive job spawning in the first implementation |
| Daily model-call ceiling | 40 | Hard global ceiling until explicitly raised |
| Monthly monetary ceiling | Disabled until configured | Background research must remain disabled if a paid provider is required and no spending ceiling is configured |

The effective limit is always the strictest of:
- per-job cap;
- daily and monthly caps;
- provider/account rate limits;
- hosting/runtime limits;
- operator-configured limits;
- safety and permission policy.

A job must reserve budget before starting. It must stop cleanly when its reservation is exhausted; it may not silently exceed limits. Failed and cancelled jobs still count toward consumed resources.

No paid API or external service should be activated by assumption. Before enabling a provider, disclose expected pricing and require configuration of a spending ceiling.

## 7. Communication policy — proactive, not noisy

MetaSensei may initiate a chat conversation when it has something materially useful to communicate.

### Immediate message
Allowed for:
- P0 safety or integrity alerts;
- P1 findings with strong, traceable evidence;
- a decision that blocks important work;
- a completed experiment whose result changes a pending decision.

### Research inbox / digest
Use for:
- P2 findings;
- routine source updates;
- partial progress;
- low-impact observations;
- exploratory questions.

### No message
Use when:
- no meaningful new information exists;
- a job merely completed without changing knowledge or decisions;
- the result duplicates a prior message;
- evidence is too weak to support a useful claim.

Every initiated message must state why MetaSensei is bringing it up now, what is known, what remains uncertain, and whether any decision is requested. It must not manufacture urgency or claim human-like feelings or conviction.

The operator must be able to configure quiet hours, notification channels, and digest frequency. External push/email notifications are out of scope until separately approved.

## 8. Permission boundaries

| Capability | Autonomous permission |
|---|---|
| Read approved repository files and existing MetaSensei artifacts | Allowed |
| Run approved read-only static analysis and deterministic tests in an isolated environment | Allowed after tool/sandbox policy is defined |
| Search approved public sources and retain provenance | Allowed within source, privacy, license, and budget limits |
| Create research drafts, findings, hypotheses, and experiment proposals | Allowed |
| Update internal research job state and append audit records | Allowed within the MetaSensei data contract |
| Read real learner-level progress or telemetry | Not allowed by default; separate approval and privacy review required |
| Persist learner-level events or alter learner progress | Not allowed |
| Modify stable application files, educational rules, or curriculum | Explicit human approval required |
| Change database schema, RLS, secrets, provider configuration, or production data | Explicit human approval and separate technical review required |
| Deploy, publish, merge, or send external notifications | Not allowed without separate explicit authorization |
| Change its own permissions, budgets, scheduler policy, or safety rules | Never autonomous |

A finding being accepted is not implementation authorization. A proposal being approved for investigation is not permission to change application code. Each privileged action requires a scoped, recorded, revocable authorization.

## 9. Pause, stop, and recovery controls

Provide three distinct operator controls:

- **Pause:** stop starting new jobs; allow the current bounded step to checkpoint and stop.
- **Stop now:** cancel active jobs as safely as possible, release leases, and prevent new work.
- **Resume:** revalidate permissions, budgets, source revisions, and checkpoints before continuing.

The system must also fail closed when:
- authorization state cannot be loaded;
- budget state is unavailable or inconsistent;
- audit persistence fails;
- a job attempts an unapproved tool or data scope;
- a safety or privacy gate cannot be evaluated.

No fail-open behavior is permitted for privileged operations.

## 10. Auditability and metrics

Record:
- why each job was proposed and scheduled;
- which trigger and evidence justified it;
- priority and rationale;
- estimated and actual resource use;
- sources, tool calls, and source timestamps;
- checkpoints, retries, failures, and stop reasons;
- claims, uncertainty, contradictions, and citations;
- messages sent or suppressed and why;
- operator decisions and authorization scopes.

Evaluate quality by decision usefulness, evidence quality, reproducibility, freshness, and avoided redundant work — **not** by number of jobs, tokens consumed, messages sent, or apparent activity.

## 11. Initial acceptance criteria

1. No deep-research job starts without a Research Justification Record.
2. A scheduler heartbeat alone never starts deep research.
3. No fixed research quota exists.
4. Duplicate and deferred candidates are suppressed unless materially new evidence or an explicit request appears.
5. P0–P3 priority includes a human-readable rationale and keeps confidence separate.
6. Every job has a bounded plan, budget reservation, deadline, and stopping condition.
7. Per-job and global limits are enforced before and during execution.
8. Jobs checkpoint and resume without losing attempt history.
9. Automatic retries are bounded and do not retry policy denials.
10. Communication is based on material novelty and decision value, not job completion alone.
11. Pause, stop, and resume are auditable and fail closed.
12. Autonomous permissions cannot modify stable application code, learner progress, schema, RLS, secrets, or deployments.
13. No learner-level telemetry is accessed or persisted in the initial implementation.
14. Tests use synthetic signals and fake clocks/providers; no real paid model calls are required.
15. The educational core remains fully functional when MetaSensei workers are paused or unavailable.

## 12. Implementation phases

1. Define JSON schemas for signals, research justification, jobs, budgets, and audit events.
2. Build a deterministic scheduler simulation using synthetic signals and a fake clock.
3. Test deduplication, priority, budget reservations, pause/stop, retries, and recovery.
4. Implement a local read-only worker with a fake provider.
5. Add approved provider/source connectors only after cost, privacy, and permission review.
6. Add chat inbox and proactive message delivery after authentication and access-control design.
7. Run in shadow mode: produce candidate decisions without executing external research.
8. Enable bounded research only after operator review and explicit activation.

**Implementation gate:** this document defines policy and architecture. It does not activate a background worker, authorize paid API usage, grant access to learner data, or permit application/production changes.
