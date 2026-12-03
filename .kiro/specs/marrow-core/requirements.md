# Marrow Core — Requirements

## Introduction

`src/core/` is the framework-agnostic kernel ("the skeleton") shared by all Marrow applications. It must provide event-sourced state management, undo/redo, durable room persistence, zero-backend multi-tab synchronization, a dual-mode AI agent runtime with durable memory, and declarative manifest validation—all within a hard ceiling of 500 non-empty, non-comment lines of pure TypeScript.

---

## Requirements

### Requirement 1: Event-Sourced Store & Deterministic State Projection
1. **WHEN** an action is dispatched against a room store, **THE SYSTEM SHALL** append a timestamped, uniquely identified `MarrowEvent` to the room event log and project the next immutable `MarrowState` deterministically via the active manifest's state transition rules.
2. **WHEN** a subscriber registers with the store, **THE SYSTEM SHALL** notify the subscriber immediately upon state changes caused by local dispatches, undo/redo transitions, or remote room synchronization, and return an unsubscribe cleanup function.
3. **WHEN** a state snapshot is inspected by UI or diagnostics tooling, **THE SYSTEM SHALL** expose the current projected state, ordered event history, undo/redo cursor availability, and active room metadata without mutating internal store buffers.

### Requirement 2: Undo / Redo History Stack
1. **WHEN** `undo()` is invoked while at least one prior checkpoint exists in the undo stack, **THE SYSTEM SHALL** revert the projected state to the immediately preceding checkpoint, push the undone transition onto the redo stack, and emit a compensating or cursor-sync notification to subscribers.
2. **WHEN** `redo()` is invoked while the redo stack is non-empty, **THE SYSTEM SHALL** reapply the most recently undone state transition, restore it onto the undo stack, and notify subscribers.
3. **WHEN** a new domain action is dispatched while the redo stack contains entries, **THE SYSTEM SHALL** clear the redo stack before recording the new transition so history remains linear and consistent.

### Requirement 3: `localStorage` Room Persistence
1. **WHEN** a room store initializes for a given `appId` and `roomId`, **THE SYSTEM SHALL** attempt to hydrate the serialized snapshot, event tail, and durable agent memory from `localStorage` under a deterministic namespaced key (`marrow:v1:<appId>:<roomId>`).
2. **WHEN** stored JSON in `localStorage` is malformed, incompatible, or absent, **THE SYSTEM SHALL** fall back safely to the manifest's `initialState` and an empty durable memory log without throwing an uncaught exception.
3. **WHEN** `localStorage` throws a quota or security error (such as private browsing or non-browser test environments without storage), **THE SYSTEM SHALL** continue operating cleanly in memory.

### Requirement 4: Multi-Tab `BroadcastChannel` + URL `#room=` Synchronization
1. **WHEN** the browser URL contains a `#room=<roomId>` hash fragment (or `?room=` parameter fallback), **THE SYSTEM SHALL** parse and bind the active room identifier automatically; when absent, **THE SYSTEM SHALL** generate and synchronize a clean default `#room=` identifier.
2. **WHEN** a local state transition, undo/redo step, or agent memory turn commits, **THE SYSTEM SHALL** broadcast a lightweight sync packet containing `clientId`, `eventId`, `roomId`, `appId`, and state/event payload over `BroadcastChannel` (`marrow-room:<appId>:<roomId>`).
3. **WHEN** a remote sync packet arrives from another tab or split-screen instance sharing the same `appId` and `roomId`, **THE SYSTEM SHALL** ignore packets originating from its own `clientId` or already-seen `eventId`, apply unseen transitions deterministically, and update subscribers without re-broadcasting loops.
4. **WHEN** `BroadcastChannel` is unavailable in the runtime environment, **THE SYSTEM SHALL** degrade gracefully to local-only operation (or optional in-process bus / `storage` listener) without failing initialization.

### Requirement 5: Dual-Mode Agent Runtime with Durable Memory
1. **WHEN** a user or app triggers an agent turn with a prompt and current room context, **THE SYSTEM SHALL** append the prompt turn and resulting agent response into the room's durable `agentMemory` log persisted alongside room state.
2. **WHEN** `/api/agent` responds successfully with structured JSON within the configured timeout, **THE SYSTEM SHALL** record the live model reply tagged with `mode: "live"` and append any structured state suggestions or memory facts.
3. **WHEN** `/api/agent` is unreachable, returns a non-OK status, times out, or runs without configured server credentials, **THE SYSTEM SHALL** seamlessly invoke the deterministic local fallback generator keyed by `appId`, manifest `agentPersona`, current state metrics, and prior `agentMemory` turns, tagging the reply with `mode: "local-fallback"`.

### Requirement 6: Declarative Manifest Registry & Validator
1. **WHEN** an `AppManifest` (built-in or user-authored in Manifest Studio) is passed to the validator, **THE SYSTEM SHALL** verify required top-level fields (`id`, `name`, `tagline`, `theme`, `initialState`, `actions`, `views`, `agentPersona`) and return a structured `{ valid: boolean, errors: ValidationError[] }` report.
2. **WHEN** a valid manifest is registered with the registry, **THE SYSTEM SHALL** store it by unique `id`, reject or overwrite according to explicit registration flags, and make it immediately launchable by the generic shell without modifying `src/core/`.

### Requirement 7: Core Size & Boundary Enforcement
1. **WHEN** `npm run check:core` executes, **THE SYSTEM SHALL** verify that all `.ts` files inside `src/core/` total at most `500` non-empty, non-`//`-comment lines and contain zero imports matching `react` or `../apps` or `../ui`.
