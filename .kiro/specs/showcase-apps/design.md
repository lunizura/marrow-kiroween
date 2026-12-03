# Showcase Apps & UI Proof Surfaces — Design

## Declarative Manifest Architecture (`src/apps/`)

Each showcase world lives in its own manifest module (`cryptops.ts`, `logoscrypt.ts`, `seancetable.ts`) exported via `src/apps/index.ts`. A manifest specifies:
- **Identity & Theme**: `id`, `name`, `tagline`, palette tokens (`bg`, `surface`, `accent`, `text`, `border`), and display font family (`mono` -> `JetBrains Mono`, `sans` -> `Space Grotesk`, `serif` -> `Fraunces`).
- **Initial State**: Typed default keys matching the manifest's widgets (counters, lists, flags, status text).
- **Declarative Actions**: Named actions with human labels, optional input fields (text, select, number), and pure declarative mutations understood by `src/core/store.ts` (avoiding arbitrary code eval in JSON manifests so Studio manifests stay safe and serializable).
- **Declarative View Sections**: Ordered widget blocks (`metric-grid`, `checklist`, `feed`, `cipher-board`, `tarot-spread`, or generic `key-value` / `list` / `meter` cards) rendered uniformly by `src/ui/ManifestRenderer.tsx`.
- **Agent Persona**: System framing, tone, prompt suggestions, and deterministic fallback templates keyed to state fields.

## Distinct World Aesthetics

1. **`CryptOps`** — Phosphor-emerald / warning-amber on obsidian slate, crisp `JetBrains Mono` telemetry grids, dense status badges.
2. **`LogosCrypt`** — High-contrast bone/ivory & indigo-violet geometry, `Space Grotesk` typographic hierarchy, structured clue & deduction cards.
3. **`SeanceTable`** — Warm candlelight gold / crimson velvet on deep charcoal, `Fraunces` editorial serif headers, ritual resonance meter & omen spread.

## Proof Surfaces (`src/ui/`)

- **App Switcher & Room Bar**: Switches between the 3 built-in worlds + any Studio-registered 4th app, displays active `#room=` hash with copy/regenerate controls, Undo/Redo buttons with stack counters, X-Ray toggle, Split-Screen toggle, and Manifest Studio button.
- **`XRayPanel.tsx`**: Subscribes to the active `MarrowStore` and sync telemetry buffer, visualizing event log entries, JSON diff/snapshot, undo/redo depths, sync channel status, and durable agent memory.
- **`SplitScreenView.tsx`**: Instantiates two independent `MarrowStore` + `RoomSync` pairs (`player-1`, `player-2`) sharing the same `roomId` and `appId`, rendering two compact `ManifestRenderer` panes side-by-side so evaluators can test 2-player real-time sync in one browser window without opening a second tab.
- **`ManifestStudio.tsx`**: Provides a live JSON editor, template reset button, live validation feedback list powered by `validateManifest()`, and a `Boot 4th App` action that registers and activates the custom manifest.
