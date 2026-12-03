# Marrow Core — Implementation Tasks

- [x] 1. Define pure TypeScript domain contracts in `src/core/types.ts`
  - Defined `FieldType`, `FieldSchema`, `LaneDefinition`, `AgentRule`, `AgentPersonaConfig`, `ThemeTokens`, `MeterConfig`, `SeedEntity`, `AppManifest`, `MarrowEntity`, `AgentMemoryEntry`, `AgentMessage`, `PeerPresence`, `MarrowEvent`, `RoomState`, `SyncPacket`, `ValidationError`, and `ValidationResult`.
  - Free of React or UI-component references.

- [x] 2. Implement manifest registry and runtime validator in `src/core/registry.ts`
  - Implemented `validateManifest(input)` checking required fields, theme tokens, lane uniqueness, select field options, seed lane integrity, agent rules, and meter bounds.
  - Implemented `createManifestRegistry(initial)` exposing `register`, `get`, `list`, and `parseAndRegister`.

- [x] 3. Implement event-sourced store, undo/redo, and `localStorage` persistence in `src/core/store.ts`
  - Implemented `makeId`, `buildSeedEntities`, `reduceRoomState`, and `createMarrowStore`.
  - Supported `dispatch`, `applyRemoteEvent`, `hydrateRemoteState`, `setPeers`, `undo`, `redo`, `canUndo`, `canRedo`, `resetRoom`, and `subscribe` with `marrow:v1:<appId>:<roomId>` storage guards.

- [x] 4. Implement `#room=` routing and `BroadcastChannel` sync in `src/core/sync.ts`
  - Implemented `parseRoomFromHash`, `writeRoomToHash`, and `createSyncBridge` using `marrow-room:<appId>:<roomId>`.
  - Added self-echo suppression, `seenEventIds` deduplication, presence heartbeats, and snapshot sync.

- [x] 5. Implement dual-mode agent runtime in `src/core/agent.ts`
  - Implemented `synthesizeLocalReply` and `runAgentTurn` with `/api/agent` `AbortController` timeout and deterministic local fallback.

- [x] 6. Expose kernel barrel in `src/core/index.ts` and verify budget
  - Re-exported all public types and functions from `src/core/index.ts`.
  - Verified `npm run check:core` reports `< 500` LOC with `0` boundary violations.

- [x] 7. Add comprehensive Vitest suite (`tests/store.test.ts`, `tests/sync.test.ts`, `tests/agent.test.ts`, `tests/manifests.test.ts`)
  - Covered store actions, undo/redo, persistence & corrupt JSON recovery, BroadcastChannel sync, dual-mode agent fallback, and manifest validation.
