# Kiro Crew Bridge — Implementation Tasks

- [x] 1. Create `crew-app/app.json`
  - Declared bundle metadata, relative references to agent, skills, cron workflow, and `ui/src/index.jsx`.

- [x] 2. Author `crew-app/agents/marrow-moderator.yaml`
  - Defined the `marrow-moderator` persona, workspace permissions, `<500 LOC` core architectural guardrails, and Marrow room-state moderation contract.

- [x] 3. Author `crew-app/skills/marrow-scaffold/SKILL.md`
  - Documented exact `AppManifest` JSON schema, validation constraints, and step-by-step scaffolding workflow for new worlds.

- [x] 4. Author `crew-app/skills/marrow-moderator/SKILL.md`
  - Documented app-aware moderation protocols for `CryptOps`, `LogosCrypt`, `SeanceTable`, and custom Manifest Studio worlds alongside the durable memory contract.

- [x] 5. Author `crew-app/cron/room-digest.yaml`
  - Configured weekday (`0 9 * * 1-5`) room event aggregation and `daily-digest` `AgentMemoryEntry` schema.

- [x] 6. Build `crew-app/ui/` bridge panel and verify bundle integrity
  - Created `crew-app/ui/package.json` and `crew-app/ui/src/index.jsx` (`MarrowCrewWidget`) exposing core budget readout, world selection, digest preview, and scaffold trigger.
