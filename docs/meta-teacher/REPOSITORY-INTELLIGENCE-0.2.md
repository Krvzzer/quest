# NQ Repository Intelligence — MVP 0.2

**Status:** implementation added; local execution and report review pending  
**Entry point:** `tools/meta-teacher/analyze.mjs`  
**Schema:** `nq-meta-teacher.repository-intelligence.v2`

## Purpose

Increment 0.2 expands the v0.1 inventory into a deterministic, read-only map of the repository's source-level dependencies and selected application callsites. It aims to explain how the PWA is wired before any AI reasoning layer is introduced.

## What it inspects

The analyzer uses a fixed allowlist covering:
- application entry point and HTML shell;
- curriculum, engine, UI, local store, radio, sync and Supabase configuration modules;
- service worker.

It records file hashes and sizes, static imports, exported symbols, top-level function declarations, local dependency edges, external imports, selected UI-to-engine callsites, engine-to-store callsites, startup callsites, and UI action-handler names.

The Supabase configuration file is read only for a content hash and byte count. Its contents and credential values are never copied into the report.

## What it deliberately does not do

- It does not import or execute application modules.
- It does not read localStorage, learner progress, account data, or Supabase records.
- It does not contact Supabase or any other network service.
- It does not call an AI provider.
- It does not modify the learning engine, curriculum, application files, or learner state.
- It does not infer pedagogical effectiveness from code structure.

## Run

From the repository root:

```powershell
node .\tools\meta-teacher\analyze.mjs
```

To save a report inside the repository:

```powershell
node .\tools\meta-teacher\analyze.mjs --out reports\meta-teacher-repository-intelligence.json
```

The output path must remain inside the repository. Without `--out`, JSON is printed to stdout.

## Report sections

- `repository`: repository revision and generation time.
- `scope`: explicit read-only and privacy guarantees.
- `coverage`: inspected files, missing allowlisted files, and unresolved local imports.
- `dependencyGraph`: local and external source-level imports with line references.
- `startup`: observed startup callsites in `js/main.js`.
- `learningTrace`: selected UI-to-engine and engine-to-store callsites plus a cautious source-guided flow.
- `ui`: detected action handler names and exercise-mode references.
- `modules`: per-file hashes, sizes, imports, exports, and declaration locations.
- `limitations`: boundaries of static analysis.

## Interpretation rules

1. A local import edge means the source declares a dependency; it does not prove successful runtime loading.
2. A callsite means a call expression appears in source; it does not prove that the path is reachable or executed.
3. A mode name found in UI source does not prove that the mode works in every world or state.
4. The learning trace is a source-guided explanation with medium confidence, not a dynamic trace.
5. Regex-based extraction is intentionally conservative and may miss aliases, computed calls, re-exports, or complex syntax. It is not a JavaScript AST.

## Acceptance criteria

The increment is ready for review when a local run:
- completes under the repository's supported Node.js runtime without third-party packages;
- identifies all existing allowlisted files;
- resolves the known relative imports between inspected modules;
- reports external imports separately;
- exposes the main UI → engine → store callsites;
- keeps the scope flags read-only;
- does not emit Supabase configuration values or learner data;
- produces deterministic structural fields for an unchanged source revision (excluding generation timestamp).

## Next step

Run the analyzer locally and inspect its JSON. Fix parser defects or inaccurate edges before treating the report as a trusted repository snapshot. Do not connect an AI provider yet.
