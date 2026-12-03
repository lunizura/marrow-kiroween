---
inclusion: always
---

# Marrow — Repository Structure & Architectural Boundaries

## Directory Ownership

```text
marrow-kiroween/
├── .kiro/                 # Spec-driven development artifacts (steering, specs, hooks, mcp)
├── api/                   # Vercel serverless endpoints (e.g. /api/agent)
├── apps/                  # SEPARATE APP FOLDERS (Skeleton Crew rule)
│   ├── crypt-ops/         # App 1: Incident War Room manifest & docs
│   ├── logos-crypt/       # App 2: Socratic Debate Arena manifest & docs
│   └── seance-table/      # App 3: Co-op Haunted Mystery manifest & docs
├── crew-app/              # Portable Kiro Crew bundle (app.json, agents, skills, cron, ui)
├── scripts/               # Verification tooling (check-core-budget.mjs)
├── src/
│   ├── core/              # SKELETON: Framework-agnostic kernel (<500 LOC)
│   ├── apps/              # Registry wiring & manifest presets (imports ../../apps/*)
│   ├── ui/                # SKIN: React 19 shell, manifest renderer, X-Ray, Split-Screen, Studio
│   ├── App.tsx            # Root application mount
│   ├── index.css          # Tailwind v4 entry
│   └── main.tsx           # Vite browser entrypoint
├── LICENSE                # MIT Open Source License
└── tests/                 # Vitest suite (tests/**/*.test.ts)
```

## Hard Boundary Invariants (Enforced by `npm run check:core`)

1. **Core LOC Ceiling**: All `.ts` files under `src/core/` combined MUST contain **`<= 500` non-empty, non-single-line-comment (`//`) lines**.
2. **Zero Framework Coupling in Core**: Files in `src/core/` MUST NOT import `react`, `react-dom`, or any JSX runtime.
3. **Zero Upward Dependencies in Core**: Files in `src/core/` MUST NOT import from `src/apps/` (`../apps`) or `src/ui/` (`../ui`).
4. **Pure Declarative Apps**: `src/apps/` defines declarative manifests, state shapes, action descriptors, and persona metadata using types exported by `src/core/`, without importing React components from `src/ui/`.
5. **Thin Reactive Shell**: `src/ui/` renders arbitrary valid manifests via `src/core/` primitives rather than hardcoding business logic that belongs in manifests or core reducers.
6. **Git Tracking**: `.kiro/` MUST remain tracked in git and MUST NEVER be added to `.gitignore`.
