# Kiro Crew Bridge — Requirements

## Introduction

The Kiro Crew Bridge (`crew-app/`) packages Marrow's room moderation, manifest scaffolding automation, and periodic digest reporting into a portable Kiro Crew application bundle that integrates cleanly with Marrow's core manifest and room-state schemas.

---

## Requirements

### Requirement 1: Crew Application Descriptor (`crew-app/app.json`)
1. **WHEN** a Kiro Crew runtime loads `crew-app/app.json`, **THE SYSTEM SHALL** parse a valid JSON descriptor declaring the application name, version, entrypoint agent (`agents/marrow-moderator.yaml`), associated skills, scheduled cron workflows, and UI component path (`ui/`).

### Requirement 2: Moderator Agent Definition (`crew-app/agents/marrow-moderator.yaml`)
1. **WHEN** the `marrow-moderator` agent activates for a Marrow room, **THE SYSTEM SHALL** receive role instructions, core architectural boundary rules (`<500 LOC` pure TS kernel), and app-aware moderation behaviors covering `CryptOps`, `LogosCrypt`, `SeanceTable`, and custom Manifest Studio worlds.

### Requirement 3: Scaffolding Skill (`crew-app/skills/marrow-scaffold/SKILL.md`)
1. **WHEN** an agent invokes the `marrow-scaffold` skill, **THE SYSTEM SHALL** provide exact schema rules and step-by-step instructions to generate a valid declarative `AppManifest` (and optional `crew-app` configuration) that passes `validateManifest()` without altering `src/core/`.

### Requirement 4: Moderator Skill (`crew-app/skills/marrow-moderator/SKILL.md`)
1. **WHEN** an agent invokes the `marrow-moderator` skill during an active session, **THE SYSTEM SHALL** follow structured facilitation protocols: operational triage summaries in `CryptOps`, progressive non-spoiling hints in `LogosCrypt`, and memory-consistent ritual continuity in `SeanceTable`.

### Requirement 5: Scheduled Room Digest Workflow (`crew-app/cron/room-digest.yaml`)
1. **WHEN** the scheduled `room-digest` cron job triggers, **THE SYSTEM SHALL** summarize recent room events, highlight unresolved checklists or hypotheses, and emit a compact durable memory checkpoint compatible with Marrow's `AgentMemoryEntry` contract.

### Requirement 6: Crew Bridge UI Surface (`crew-app/ui/`)
1. **WHEN** the Crew Bridge UI panel loads, **THE SYSTEM SHALL** display the Kiro Crew bundle inventory (agent, skills, cron schedule), allow exporting or previewing a room digest payload, and remain free of hardcoded secrets or broken local dependencies.
