# Showcase Apps & UI Proof Surfaces — Implementation Tasks

- [x] 1. Author the 3 declarative manifests and preset in `src/apps/`
  - Created `src/apps/crypt-ops.manifest.ts` (`CryptOps` incident command war room).
  - Created `src/apps/logos-crypt.manifest.ts` (`LogosCrypt` Socratic debate arena).
  - Created `src/apps/seance-table.manifest.ts` (`SeanceTable` co-op haunted mystery board).
  - Created `src/apps/presets.ts` (`STUDY_SPRINT_PRESET` & `STUDY_SPRINT_PRESET_JSON`) and exported `BUILT_IN_MANIFESTS` + `createDefaultRegistry()` from `src/apps/index.ts`.

- [x] 2. Build the Vercel `/api/agent` endpoint in `api/agent.ts`
  - Handled `POST` requests with optional `x-marrow-api-key` or `GEMINI_API_KEY` / `OPENAI_API_KEY` environment variables.
  - Returned structured `{ fallback: true, mode: 'local-fallback' }` cleanly whenever unconfigured or on upstream failures.

- [x] 3. Build React core runtime hook and adaptive manifest renderer in `src/ui/`
  - Built `src/ui/useMarrowRuntime.ts` binding `createMarrowStore`, `createSyncBridge`, and `runAgentTurn` with full cleanup and URL param support (`?app=`, `?embed=1`, `?peer=`, `#room=`).
  - Built `src/ui/AppShell.tsx`, `src/ui/BoardCanvas.tsx`, `src/ui/EntityCard.tsx`, `src/ui/CreateEntityModal.tsx`, `src/ui/AgentDrawer.tsx`, and `src/ui/SettingsModal.tsx`.

- [x] 4. Build Skeleton X-Ray Mode in `src/ui/XRayOverlay.tsx`
  - Displayed live core vs manifest LOC ratio (`445/500 LOC`), module map pills, blueprint CSS overlays (`.xray-active`), and reverse-chronological `MarrowEvent` stream.

- [x] 5. Build 1-Click Split-Screen 2-Player Sync Tester in `src/ui/SplitDemoModal.tsx`
  - Mounted dual side-by-side same-origin iframes (`Peer-Alpha` and `Peer-Beta`) sharing the active `appId` and `#room=` BroadcastChannel session.

- [x] 6. Build Live 4th-App Manifest Studio in `src/ui/ManifestStudio.tsx`
  - Preloaded `STUDY_SPRINT_PRESET_JSON`, added `Fork Current App`, live `validateManifest()` error diagnostics, `localStorage` custom app persistence, and instant app booting.

- [x] 7. Wire full shell in `src/App.tsx` and verify end-to-end
  - Wired CSS theme tokens, app switcher, `#room=` URL sync, X-Ray HUD, Split-Screen sync, and 4th-App Manifest Studio launching.
