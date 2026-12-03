---
name: marrow-scaffold
description: Generate a valid declarative Marrow AppManifest JSON and matching .kiro spec directory without modifying the locked 450 LOC src/core/ skeleton.
triggers:
  - "spawn marrow app"
  - "scaffold 4th app"
  - "create marrow manifest"
  - "new marrow world"
---

# Marrow Scaffold Skill

Use this skill whenever asked to create a new collaborative AI world on top of Marrow's `<500 LOC` kernel.

## Architectural Rules

1. **Never edit `src/core/`**: All new worlds are 100% declarative `AppManifest` objects.
2. **Valid `AppManifest` Schema**:
   - `id`: lowercase slug matching `/^[a-z0-9-]+$/`
   - `name`, `tagline`, `category`, `entityNoun`: non-empty strings
   - `theme`: must include all 11 tokens (`bgCanvas`, `bgSurface`, `bgElevated`, `textPrimary`, `textMuted`, `accentPrimary`, `accentSecondary`, `borderSubtle`, `fontDisplay`, `fontBody`, `moodLabel`)
   - `lanes`: array of `>= 2` `{ id, title, subtitle, accent }` objects with unique `id`s
   - `fields`: array of `{ key, label, type, options?, required?, defaultValue? }` where `type` is one of `text | textarea | select | badge | number` (`select` requires non-empty `options`)
   - `seedEntities`: array of `{ laneId, title, fields, author, aiNote? }` where every `laneId` matches a lane in `lanes`
   - `agent`: `{ id, name, role, avatarGlyph, systemPrompt, skillRef, rules }` with `rules.length >= 1`
   - `meter` (optional): `{ label, initial, min, max, unit }` with `min < max`

## Step-by-Step Workflow

1. Gather domain noun, lane workflow (3-4 columns), card fields, meter concept, and AI persona tone.
2. Draft the `AppManifest` JSON and verify it against `validateManifest()` rules above.
3. For browser hot-loading, paste the JSON into **Manifest Studio** (`+ Spawn App`) and click **Launch Live App**.
4. For repo persistence, create `.kiro/specs/<app-id>/{requirements.md,design.md,tasks.md}` with EARS requirements and add the manifest module under `src/apps/`.
5. Run `npm run check:core && npm run typecheck && npm test` to confirm `src/core/` stays `<= 500` LOC with `0` boundary violations.
