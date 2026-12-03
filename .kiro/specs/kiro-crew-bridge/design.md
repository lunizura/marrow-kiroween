# Kiro Crew Bridge — Design

## Bundle Layout (`crew-app/`)

```text
crew-app/
├── app.json
├── agents/
│   └── marrow-moderator.yaml
├── skills/
│   ├── marrow-scaffold/
│   │   └── SKILL.md
│   └── marrow-moderator/
│       └── SKILL.md
├── cron/
│   └── room-digest.yaml
└── ui/
    └── index.html (and/or React bridge module)
```

## Interoperability Contract

1. **`app.json`**: References every bundle artifact via clean relative paths (`agents/marrow-moderator.yaml`, `skills/marrow-scaffold/SKILL.md`, `skills/marrow-moderator/SKILL.md`, `cron/room-digest.yaml`, `ui/index.html`) and declares supported Marrow manifest schema version `1.0`.
2. **`marrow-moderator.yaml`**: Declares agent metadata, model/tool expectations without hardcoded credentials, system instructions referencing `.kiro/steering/structure.md` invariants, and explicit response schemas matching Marrow's `/api/agent` contract (`{ reply, suggestedAction?, memorySummary? }`).
3. **Skills (`SKILL.md`)**: Written with valid YAML frontmatter (`name`, `description`) and actionable operational instructions so Kiro Crew agents can scaffold new declarative `AppManifest` JSON payloads or moderate live rooms deterministically.
4. **`room-digest.yaml`**: Defines cron cadence, target agent (`marrow-moderator`), input snapshot fields (`roomId`, `appId`, `events`, `agentMemory`), and output digest format.
5. **`crew-app/ui/`**: Provides a standalone or embeddable HTML/JS Crew Bridge inspector showing active bundle manifests, cron digest preview generation from pasted/exported Marrow room snapshots, and quick links back to the main Marrow app.
