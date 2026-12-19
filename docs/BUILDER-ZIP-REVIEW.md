# Builder ZIP review — Nippon Quest React dashboard

Date: 2026-12-19
Source: user-provided `builder-agent-native-starter-642.zip`

## Finding

This archive contains the actual standalone React dashboard source that was absent from the previously inspected `Krvzzer/nippon-quest-builder` GitHub export. It contains 46 archive entries and a nested `react/` Vite application.

## Included UI source

- `react/src/NipponQuestApp.tsx`
- `react/src/components/AppShell.tsx`
- `react/src/components/AppHeader.tsx`
- `react/src/components/Sidebar.tsx`
- `react/src/pages/HomePage.tsx`
- `react/src/pages/SectionPlaceholder.tsx`
- `react/src/engine/adapter.ts` (contract only)
- `react/src/demo/dashboardSnapshot.ts` (fixture)
- Vite, TypeScript, Tailwind, PWA manifest, and icon files.

The UI includes responsive navigation, a home dashboard, profile editing/photo cropping, and notification/profile panels.

## Integration blockers

1. No original Nippon Quest engine files are included: no `js/engine.js`, `js/data.js`, `js/store.js`, or `js/sync.js`.
2. `NipponQuestApp` receives an optional engine adapter, but `main.tsx` mounts it without one. Therefore all training/practice actions currently show "engine not connected" notices.
3. Dashboard values in `HomePage.tsx` are hard-coded demonstration content (learning counts, progress, streak, goals, and recent activity).
4. `dashboardDesignPreview` is a fixture with sample XP/rank/world data; it is not backed by learner progress.
5. Aprender, Biblioteca, and Progreso render `SectionPlaceholder`, not finished sections.
6. Several image URLs reference Builder CDN/TEMP assets. These assets are not included in the archive, so they must be recovered or replaced with verified project assets before treating the export as self-contained.
7. The archive root also contains a Builder/Agent-Native-oriented root TypeScript configuration and Drizzle dependencies. Do not copy those root-level setup files into the original NQ repository. The nested `react/` app has its own Vite package and should be integrated independently.

## Safe integration plan

- Preserve the original vanilla JS engine and protected data/progress/sync files unchanged.
- Port the nested `react/` app as the UI layer only, without importing the archive's Agent-Native backend, auth, database, or sync framework.
- Replace the fixture and hard-coded dashboard content with read-only values from a real adapter over the existing engine/store.
- Wire training and practice actions through the existing engine contract.
- Implement the three placeholder sections against existing NQ capabilities.
- Recover/verify all visual assets and run typecheck/build before proposing a merge.

## Verification status

Source files were inspected directly from the uploaded ZIP. A build/typecheck has not been run in this environment because the archive does not include installed dependencies and pnpm is unavailable here. No engine integration or merge is claimed.
