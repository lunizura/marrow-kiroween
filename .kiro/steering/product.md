---
inclusion: always
---

# Marrow — Product Steering

**Marrow** (Kiroween 2026 Skeleton Crew entry) proves that a single, tightly constrained `<500 LOC` framework-agnostic kernel ("the skeleton") can power radically different collaborative and AI-augmented worlds ("the flesh") without duplicating infrastructure code.

## Core Value Proposition

1. **One `<500 LOC` Pure TypeScript Core (`src/core/`)**
   - Event-sourced state store with deterministic snapshot projection.
   - Built-in undo/redo history stack.
   - Automatic `localStorage` persistence keyed by app and room.
   - Zero-backend multi-tab synchronization via `BroadcastChannel` and URL `#room=` hash routing.
   - Dual-mode AI agent runtime (`/api/agent` serverless endpoint with deterministic local fallback) backed by durable per-room memory.
   - Declarative app manifest registry and strict runtime validator.

2. **Three Living Showcase Worlds (`src/apps/`)**
   - **`CryptOps`**: A haunted incident-command and anomaly-triage war room where teams coordinate containment tasks, log telemetry anomalies, and consult a tactical AI dispatcher.
   - **`LogosCrypt`**: A symbolic cipher and deductive logic chamber where solvers test hypotheses, track deduced axioms, and query a Socratic AI oracle.
   - **`SeanceTable`**: An atmospheric collaborative mediumship and narrative ledger where participants draw omens, tend ritual state, and commune with an AI spirit moderator anchored by durable room memory.

3. **Architectural Proof Surfaces (`src/ui/`)**
   - **Live Skeleton X-Ray Mode**: Reveals the live underlying event stream, immutable state snapshots, undo/redo cursor depth, `BroadcastChannel` sync frames, durable agent memory, and core LOC budget inside any active world.
   - **1-Click Split-Screen 2-Player Sync Tester**: Mounts two independent client sessions side-by-side in the same `#room=` channel so real-time sync, conflict-free event replication, and undo/redo propagation are verifiable with a single click.
   - **4th-App Manifest Studio**: An in-browser JSON manifest editor and validator that boots user-authored 4th applications directly onto the shared core.

4. **Kiro Crew Bridge (`crew-app/`)**
   - Packages Marrow's room moderation, manifest scaffolding skills, scheduled room-digest cron workflow, and bridge UI into a portable Kiro Crew bundle (`app.json`, `agents/marrow-moderator.yaml`, `skills/`, `cron/`, `ui/`).
