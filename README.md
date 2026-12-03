# Marrow — One Skeleton. Three Living Worlds.

**Live Demo:** https://marrow-kiroween.vercel.app · **GitHub:** https://github.com/lunizura/marrow-kiroween

**Marrow** is a **Kiroween 2026** entry built for **Skeleton Crew**, **Best Kiro Crew App**, and **Best Student Project**.

Instead of rebuilding state management, undo/redo, persistence, real-time room sync, and AI memory for every collaborative app, Marrow proves that **one tightly constrained `450 / 500 LOC` pure TypeScript kernel (`src/core/`)**—with **zero React imports** and **zero app-specific branches**—can power radically different multi-user AI applications from separate declarative app folders (`apps/crypt-ops/`, `apps/logos-crypt/`, `apps/seance-table/`).

---

## Separate App Folders (Skeleton Crew Structure)

Each showcase application lives in its own isolated directory under `apps/` at the repository root while sharing the exact same `src/core/` kernel:

- `apps/crypt-ops/` — **CryptOps** (DevOps & SRE Incident War Room)
- `apps/logos-crypt/` — **LogosCrypt** (Student Socratic Debate Arena)
- `apps/seance-table/` — **SeanceTable** (Halloween Co-op Mystery Board)

---

## Live Capabilities & Showcase Worlds

1. **`CryptOps` (DevOps & SRE Incident War Room)**
   - Telemetry-dark monospace workspace tracking production anomalies across `Triage → Investigating → Mitigated → Postmortem`, governed by an `SLA Health` meter and **`SRE-Reaper`**.
2. **`LogosCrypt` (Student & Education Socratic Debate Arena)**
   - Editorial `Fraunces` tribunal investigating *"Should universities permit AI co-authors in capstone engineering theses?"* across `Thesis — For`, `Antithesis — Against`, and `Evidence Vault`, moderated by **`Socratic-Inquisitor`**.
3. **`SeanceTable` (Halloween Co-op Mystery Board)**
   - Candlelit Victorian dossier unraveling *"The Midnight Disappearance of Clockmaker Vane"* across `Clues Found`, `Prime Suspects`, and `Ritual Theories`, guided by **`The Medium`** using durable room memory.

### Judge Proof Surfaces
- **Skeleton X-Ray Mode (`X-Ray`):** Overlays live architectural tags directly onto the running UI (`CORE: AppShell`, `MANIFEST: <id>`, `CORE: reduceRoomState`, `CORE: AgentRuntime`) and opens the **Skeleton X-Ray HUD** displaying the `450 / 500 LOC` core budget breakdown and live `MarrowEvent` stream.
- **Live 4th-App Manifest Studio (`+ Spawn App`):** Preloaded with `STUDY_SPRINT_PRESET` (**Study Sprint Lab**), validates edits live via `validateManifest()`, persists custom manifests to `localStorage`, and boots new interactive worlds onto the shared kernel with zero core edits.
- **1-Click Split-Screen 2-Player Sync (`2P Sync`):** Opens two live side-by-side sessions (`Peer-Alpha` and `Peer-Beta`) sharing the same `#room=` channel so real-time `BroadcastChannel` replication and peer presence are verifiable in one click.
- **Zero-Failure Dual-Mode AI (`/api/agent` + Local Brain):** Routes live inference via Gemini (`AIza...`) or OpenAI (`sk-...`) when configured via Vercel env vars or session-only `sessionStorage` settings, and seamlessly falls back to deterministic rule + memory synthesis offline or without keys.

---

## Proof of Architecture (`450 / 500 LOC` Core)

Enforced automatically on every check via `npm run check:core` ([scripts/check-core-budget.mjs](scripts/check-core-budget.mjs)):

| Core Module | Responsibility | LOC |
| --- | --- | ---: |
| `src/core/types.ts` | Pure domain contracts, event union, manifest schema, sync packets | 63 |
| `src/core/registry.ts` | Structural manifest validator (`validateManifest`) & dynamic registry | 87 |
| `src/core/store.ts` | Event-sourced reducer, 30-frame undo/redo, safe `localStorage` persistence | 142 |
| `src/core/sync.ts` | `#room=` hash routing, `BroadcastChannel` transport, echo & ID deduplication | 65 |
| `src/core/agent.ts` | Dual-mode `/api/agent` runner with `AbortController` timeout & local fallback | 88 |
| `src/core/index.ts` | Public kernel barrel export | 5 |
| **Total** | **Zero React imports · Zero upward imports · Zero app branches** | **450 / 500** |

---

## Spec-Driven `.kiro/` & Native `crew-app/` Bundle

- **`.kiro/steering/`**: Always-included architectural guardrails (`product.md`, `tech.md`, `structure.md`).
- **`.kiro/specs/`**: EARS-style requirements, design docs, and completed task checklists across `marrow-core`, `showcase-apps`, and `kiro-crew-bridge`.
- **`.kiro/hooks/` & `.kiro/settings/mcp.json`**: Automated save/stop budget & typecheck guards (`core-loc-guard.json`, `typecheck-on-save.json`, `boundary-lint.json`).
- **`crew-app/`**: Portable Kiro Crew bundle featuring:
  - `crew-app/app.json`
  - `crew-app/agents/marrow-moderator.yaml`
  - `crew-app/skills/marrow-scaffold/SKILL.md` & `crew-app/skills/marrow-moderator/SKILL.md`
  - `crew-app/cron/room-digest.yaml`
  - `crew-app/ui/src/index.jsx` (`MarrowCrewWidget`)

---

## Quick Start & Verification

```bash
npm install
npm run check:core   # Enforces <= 500 LOC and 0 core boundary violations
npm run typecheck    # Strict TypeScript check across src/, tests/, api/
npm test             # Runs Vitest suite (store, sync, agent, manifests)
npm run dev          # Starts Vite dev server
npm run build        # Typecheck + production bundle into dist/
```

### Vercel Deployment
Deploy directly to Vercel (`vercel.json` handles SPA rewrites while preserving `/api/*`). Optionally set `GEMINI_API_KEY` or `OPENAI_API_KEY` in Vercel Environment Variables for server-side Live AI mode; without any keys, Marrow runs 100% locally via deterministic persona synthesis.
