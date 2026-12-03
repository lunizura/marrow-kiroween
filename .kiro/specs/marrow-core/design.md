# Marrow Core — Architecture & Design

## Overview

`src/core/` implements a compact, zero-dependency kernel split into focused modules designed to sit comfortably beneath the 500 LOC ceiling (target budget: ~340–440 non-empty, non-comment lines).

## Module Breakdown (`src/core/`)

| Module | Responsibility | Target LOC |
| --- | --- | --- |
| `types.ts` | Core domain contracts (`MarrowState`, `MarrowEvent`, `AppManifest`, `ActionOp`, `ActionDef`, `ViewDef`, `ThemeTokens`, `AgentPersona`, `AgentMemoryEntry`, `SyncPacket`, `StoreSnapshot`, `ValidationError`, `ValidationResult`). | ~90 |
| `registry.ts` | Manifest registry and structural validator returning field-level `ValidationError[]`. | ~65 |
| `store.ts` | Event-sourced store, deterministic action application, undo/redo history stacks, listener pub/sub, and safe `localStorage` persistence. | ~125 |
| `sync.ts` | `#room=` URL hash parser/writer, `BroadcastChannel` transport, `clientId` origin filtering, and `seenEventIds` deduplication. | ~70 |
| `agent.ts` | Dual-mode `/api/agent` client with `AbortController` timeout, deterministic local fallback synthesis, and durable `agentMemory` append pipeline. | ~80 |
| `index.ts` | Clean barrel export exposing the public kernel API. | ~15 |

## Key Data Contracts

### Event & State Model
- `MarrowState`: JSON-serializable record (`Record<string, unknown>`) owned declaratively by each `AppManifest`.
- `ActionDef`: Declarative transition definition supporting pure state operations (`set`, `increment`, `append`, `toggle`, `removeById`, or custom declarative transform descriptors) so manifests require zero imperative core hooks.
- `MarrowEvent`: `{ id: string; type: string; payload?: Record<string, unknown>; clientId: string; timestamp: number; seq: number }`.
- `UndoRedoFrame`: Captures `{ prevState, nextState, event }` enabling O(1) rollback/reapply without mutating archived logs.

### Synchronization Protocol
- Channel naming: `marrow-room:${appId}:${roomId}`.
- Every local mutation stamps a unique `eventId` and originating `clientId`.
- Receiving peers check `msg.clientId !== localClientId && !seenEventIds.has(msg.eventId)` before merging snapshot/event frames and notifying UI subscribers.
- `#room=<id>` parsing extracts alphanumeric/hyphen room slugs cleanly and defaults to a deterministic or generated slug (e.g., `sanctum-01`) when absent.

### Dual-Mode Agent Execution
1. Build compact payload `{ appId, roomId, persona, prompt, state, memory: recentTurns }`.
2. Attempt `POST /api/agent` with a bounded timeout (e.g., 4500ms).
3. On valid `{ reply, mode: 'live', suggestedAction?, memorySummary? }` response, append user + assistant `AgentMemoryEntry` records to room state and persist/sync.
4. On network failure, missing endpoint (e.g., static dev without Vercel dev), HTTP >= 400, or `{ fallback: true }`, synthesize a context-aware deterministic response using the manifest's `agentPersona`, live state counters/items, and recent memory turns, tagged `mode: 'local-fallback'`.

## Boundary Guarantees
- No React imports (`react`, `react-dom`, `react/jsx-runtime`).
- No imports from `../apps` or `../ui`.
- All browser globals (`window`, `localStorage`, `BroadcastChannel`, `fetch`) guarded via feature checks so unit tests run cleanly in Vitest `jsdom` or headless Node.
