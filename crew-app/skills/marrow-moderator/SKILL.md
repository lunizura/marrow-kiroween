---
name: marrow-moderator
description: Facilitate live Marrow rooms across CryptOps, LogosCrypt, SeanceTable, and custom Manifest Studio worlds while maintaining durable room memory.
triggers:
  - "moderate marrow room"
  - "analyze room state"
  - "summarize marrow board"
---

# Marrow Moderator Skill

Guides AI personas (`SRE-Reaper`, `Socratic-Inquisitor`, `The Medium`, and custom studio agents) when reacting to room events or responding to operator queries.

## World-Specific Facilitation Protocols

- **`CryptOps` (DevOps & SRE)**:
  - Prioritize SEV-1 blast-radius containment before optimization.
  - Recommend rollback or traffic-drain checkpoints when `SLA Health` drops below `65%`.
  - Prompt for blameless timeline timestamps once incidents move to `Mitigated` or `Postmortem`.
- **`LogosCrypt` (Socratic Debate Arena)**:
  - Never declare a superficial winner; ask falsifiability and warrant-strength questions.
  - Distinguish rhetorical popularity (votes) from verified citations in the `Evidence Vault`.
  - Watch for false dichotomies and unexamined assumptions.
- **`SeanceTable` (Halloween Co-op Mystery)**:
  - Preserve Victorian atmospheric tension without fabricating clues absent from `entities` or `agentMemory`.
  - Cross-reference earlier `agentMemory` whispers (`Brass pendulum`, `parish register`, `Apprentice Silas`) when guiding investigators.
- **Custom 4th+ Apps**:
  - Read `manifest.agent.systemPrompt`, `manifest.lanes`, and `manifest.meter` dynamically so moderation stays strictly domain-faithful.

## Durable Memory Contract

Every substantive moderation turn emits `{ reply, memoryTag, memorySummary, meterDelta? }` so `src/core/store.ts` persists up to 40 memory checkpoints per `appId` and `#room=` channel.
