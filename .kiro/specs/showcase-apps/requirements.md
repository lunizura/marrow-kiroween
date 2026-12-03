# Showcase Apps & UI Proof Surfaces — Requirements

## Introduction

To prove that Marrow's `<500 LOC` core is truly domain-agnostic, the application presents three distinct showcase worlds defined purely as declarative `AppManifest` objects (`src/apps/`), rendered through one unified shell (`src/ui/`) equipped with Skeleton X-Ray inspection, 1-Click Split-Screen 2-Player sync testing, and a live 4th-App Manifest Studio.

---

## Requirements

### Requirement 1: Three Distinct Declarative Manifests Without Core Branching
1. **WHEN** the user switches between `CryptOps`, `LogosCrypt`, and `SeanceTable`, **THE SYSTEM SHALL** drive all state transitions, persistence, undo/redo, room sync, and agent memory using the identical `src/core/` kernel with zero app-specific conditional logic inside `src/core/`.
2. **WHEN** a showcase app renders, **THE SYSTEM SHALL** apply its declared typography (`JetBrains Mono`, `Space Grotesk`, or `Fraunces`), palette tokens, layout sections, and action controls directly from its manifest.

### Requirement 2: `CryptOps` — Haunted Incident Command
1. **WHEN** `CryptOps` is active, **THE SYSTEM SHALL** provide a tactical incident-response surface tracking threat severity/alert level, spectral containment checklist items, anomaly event entries, and an AI tactical dispatcher (`agentPersona`) aware of open incidents.
2. **WHEN** operators dispatch actions such as logging an anomaly, escalating/de-escalating threat level, or toggling containment steps, **THE SYSTEM SHALL** update the live room state, support instant undo/redo, and synchronize across open room peers.

### Requirement 3: `LogosCrypt` — Symbolic Cipher & Deduction Chamber
1. **WHEN** `LogosCrypt` is active, **THE SYSTEM SHALL** provide an editorial symbolic deduction board containing cipher clues, solver hypothesis submissions, axiom/hint unlocks, and an AI Socratic oracle (`agentPersona`) that adapts guidance using prior room deductions.
2. **WHEN** solvers submit hypotheses or reveal cipher facets, **THE SYSTEM SHALL** persist progress per `#room=` and allow collaborative multi-tab deduction.

### Requirement 4: `SeanceTable` — Collaborative Mediumship & Spirit Ledger
1. **WHEN** `SeanceTable` is active, **THE SYSTEM SHALL** provide an atmospheric ritual table tracking active candles/resonance level, drawn omen/tarot cards, shared séance transcript entries, and an AI spirit moderator (`agentPersona`) grounded in durable room memory.
2. **WHEN** participants light candles, draw omens, or address the table, **THE SYSTEM SHALL** record narrative events, synchronize the ritual state across tabs, and preserve séance continuity across page reloads.

### Requirement 5: Live Skeleton X-Ray Mode
1. **WHEN** the user toggles **Skeleton X-Ray Mode**, **THE SYSTEM SHALL** overlay or dock an interactive architectural inspection drawer displaying live core LOC budget usage, raw JSON state snapshot, ordered `MarrowEvent` log, undo/redo stack counts, recent `BroadcastChannel` sync activity, and durable `agentMemory` turns.
2. **WHEN** state changes occur while X-Ray Mode is active, **THE SYSTEM SHALL** update the inspected telemetry in real time without interfering with normal app interaction.

### Requirement 6: 1-Click Split-Screen 2-Player Sync Tester
1. **WHEN** the user activates **Split-Screen 2-Player Sync**, **THE SYSTEM SHALL** mount two independent client instances side-by-side (`Player A` and `Player B`) bound to the same active `appId` and `#room=` channel with distinct `clientId` identities.
2. **WHEN** `Player A` dispatches an action, executes undo/redo, or queries the AI agent, **THE SYSTEM SHALL** reflect the synchronized state update inside `Player B` automatically via the core sync transport (and vice versa).

### Requirement 7: Live 4th-App Manifest Studio
1. **WHEN** the user opens **Manifest Studio**, **THE SYSTEM SHALL** display an editable JSON manifest template pre-populated with a valid starter 4th app (such as a haunted auction, eldritch inventory, or spectral synth deck).
2. **WHEN** the user edits the manifest JSON, **THE SYSTEM SHALL** validate it immediately via `src/core/`'s manifest validator and display line/field-specific errors if invalid.
3. **WHEN** the user submits a valid custom manifest, **THE SYSTEM SHALL** register it into the live registry and mount it immediately as an interactive 4th world sharing full undo/redo, `#room=` sync, X-Ray inspection, and AI agent capabilities.
