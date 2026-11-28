# NQ Repository Intelligence — MVP 0.1

## Purpose

The first implementation of Repository Intelligence is a local, read-only inventory tool. It gives Meta-Teacher a factual baseline of the current Nippon Quest repository before any AI-based critique is introduced.

It is deliberately not connected to the learner PWA and does not call an AI model.

## Implementation

Entry point: `tools/meta-teacher/inventory.mjs`

Runtime: Node.js (built-in modules only; no npm dependencies).

The tool:
1. Reads a fixed allowlist of application source files.
2. Imports the self-contained `js/data.js` source through a data URL to count the actual exported curriculum (`WORLDS` and `IT`).
3. Extracts the exercise modes declared in `js/ui.js`.
4. Records imports, exported symbols, byte sizes, and SHA-256 hashes for inspected files.
5. Locates selected engine functions and records the source line where each begins.
6. Produces a JSON report with the repository revision when Git metadata is available.

## Run

From the repository root:

```bash
node tools/meta-teacher/inventory.mjs
```

Save a report inside the repository:

```bash
node tools/meta-teacher/inventory.mjs --out reports/meta-teacher-inventory.json
```

Without `--out`, output is written to stdout. The tool does not create files by default.

## Report contract

Schema identifier: `nq-meta-teacher.repository-inventory.v1`

Top-level fields:
- `repository`: repository name and Git revision, if available.
- `scope`: explicit read-only guarantees.
- `curriculum`: world count, item count, unique IDs, per-world counts, and item-kind counts.
- `exerciseModes`: modes found in the UI source.
- `engine`: exported symbols, selected function locations, and observed rule descriptions with source locations.
- `modules`: hashes, sizes, imports, and exports for the inspected files.
- `limitations`: what the inventory cannot conclude.

## Privacy and safety boundaries

- Does not import or call `store.js` or `sync.js` at runtime.
- Does not read localStorage, Supabase, user_progress, account data, or learner history.
- Does not modify `engine.js`, `data.js`, `store.js`, or any learner state.
- Does not make network requests or invoke a model provider.
- Optional report output is constrained to a path inside the repository.

## Known limitations

- The curriculum count is derived from the real `data.js` exports.
- Exercise modes and engine behavior are inferred from source declarations and selected code locations, not from executing learner sessions.
- Static inspection does not prove that an exercise is pedagogically effective.
- The report is a technical inventory, not an expert Japanese-language audit.
- Source hashes make a report traceable to a particular snapshot; they do not validate the correctness of the code.

## Acceptance criteria

The first demonstrator is acceptable when it:
1. Runs with Node.js and no third-party dependencies.
2. Reports the actual worlds and curriculum items from `data.js`.
3. Lists the exercise modes declared by the UI.
4. Identifies relevant engine functions and source locations.
5. includes source hashes and Git revision when available.
6. clearly labels its limits and read-only scope.
7. does not read learner data or alter application behavior.

## Next increment

After the inventory is exercised locally and reviewed, add a versioned JSON Schema and a deterministic comparison step that highlights curriculum or engine changes between two reports. Only after that baseline is reliable should Meta-Teacher receive an AI reasoning layer.
