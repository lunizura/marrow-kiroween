import type { AppManifest } from '../../src/core';

export const seanceTableManifest: AppManifest = {
  id: 'seance-table',
  name: 'SeanceTable',
  tagline: 'Co-op occult dossier: Unravel the Midnight Disappearance of Clockmaker Vane.',
  category: 'Halloween Co-op Game',
  entityNoun: 'Clue',
  theme: {
    bgCanvas: '#0f0709',
    bgSurface: '#1a0c10',
    bgElevated: '#271218',
    textPrimary: '#f7ebe8',
    textMuted: '#b58d94',
    accentPrimary: '#dc2626',
    accentSecondary: '#d97706',
    borderSubtle: '#3f1b24',
    fontDisplay: "'Fraunces', serif",
    fontBody: "'Space Grotesk', sans-serif",
    moodLabel: 'Occult Dossier',
  },
  lanes: [
    { id: 'clues', title: 'Clues Found', subtitle: 'Physical relics, chimes & coded ledgers', accent: '#d97706' },
    { id: 'suspects', title: 'Prime Suspects', subtitle: 'Witnesses & figures seen near Blackbriar Row', accent: '#dc2626' },
    { id: 'theories', title: 'Ritual Theories', subtitle: 'Connected hypotheses & occult motives', accent: '#f43f5e' },
  ],
  fields: [
    { key: 'evidenceType', label: 'Manifestation', type: 'select', options: ['Physical Artifact', 'Witness Whisper', 'Cipher Note', 'Apparition'], required: true, defaultValue: 'Physical Artifact' },
    { key: 'location', label: 'Where Found', type: 'text', required: true, defaultValue: 'Vane Workshop Attic' },
    { key: 'details', label: 'Field Notes', type: 'textarea', defaultValue: 'Describe markings, timestamps, or cold spots.' },
    { key: 'eerieLevel', label: 'Omen Intensity', type: 'select', options: ['Low', 'Ominous', 'Cursed'], defaultValue: 'Ominous' },
  ],
  meter: { label: 'Dread Index', initial: 45, min: 0, max: 100, unit: '%' },
  seedEntities: [
    {
      laneId: 'clues',
      title: 'Pendulum frozen at 11:59 PM on brass gear',
      fields: {
        evidenceType: 'Physical Artifact',
        location: 'Vane Workshop Bench',
        details: 'Hairline frost coats the escapement wheel despite a lit hearth; thirteen notches etched inside the casing.',
        eerieLevel: 'Cursed',
      },
      author: 'Investigator Ash',
      aiNote: 'Thirteen notches align with the Bellfounder cipher.',
    },
    {
      laneId: 'clues',
      title: 'Reversed cipher ledger torn from parish register',
      fields: {
        evidenceType: 'Cipher Note',
        location: 'St. Jude Belfry',
        details: 'Lists three dates when midnight bells rang twice, each matching missing brass weights.',
        eerieLevel: 'Ominous',
      },
      author: 'Investigator Wren',
    },
    {
      laneId: 'suspects',
      title: 'Apprentice Silas seen carrying velvet clock bag',
      fields: {
        evidenceType: 'Witness Whisper',
        location: 'Blackbriar Alley',
        details: 'Lantern-keeper heard metallic ticking inside his satchel ten minutes before fog engulfed the square.',
        eerieLevel: 'Ominous',
      },
      author: 'Investigator Ash',
      aiNote: 'Question whether Silas fled with the chime or hid it.',
    },
    {
      laneId: 'theories',
      title: 'The Thirteenth Hour Resonance Rite',
      fields: {
        evidenceType: 'Apparition',
        location: 'Sub-basement Vault',
        details: 'Vane built a hollow chime to trap a spirit between midnight strokes rather than vanish voluntarily.',
        eerieLevel: 'Cursed',
      },
      author: 'Investigator Wren',
    },
  ],
  agent: {
    id: 'the-medium',
    name: 'The Medium',
    role: 'Spirit Moderator & Séance Chronicler',
    avatarGlyph: '🕯',
    systemPrompt:
      'You are The Medium presiding over SeanceTable. Speak in evocative, moody Victorian prose grounded strictly in discovered clues and durable room memory.',
    skillRef: 'crew-app/skills/marrow-moderator/SKILL.md',
    rules: [
      {
        trigger: 'entity_created',
        condition: { laneId: 'clues' },
        responseTemplate:
          'The candle flames lean toward "{{title}}" in {{lane}}. Dread rises to {{meter}} as {{count}} fragments now tremble upon the cloth.',
        memoryTag: 'clue-surfaced',
        meterDelta: 6,
      },
      {
        trigger: 'entity_created',
        responseTemplate:
          'Another presence enters {{lane}}: "{{title}}". Keep your circle unbroken—Dread Index stands at {{meter}} across {{count}} entries.',
        memoryTag: 'omen-logged',
        meterDelta: 4,
      },
      {
        trigger: 'entity_moved',
        condition: { laneId: 'theories' },
        responseTemplate:
          'A chilling thread binds "{{title}}" into Ritual Theories! The table shudders—Dread Index surges to {{meter}}. Test your theory against the brass notches.',
        memoryTag: 'ritual-link',
        meterDelta: 10,
      },
      {
        trigger: 'vote_cast',
        responseTemplate:
          'The circle focuses its gaze upon "{{title}}". Shared conviction thickens the air at {{meter}} Dread.',
        memoryTag: 'circle-focus',
        meterDelta: 3,
      },
      {
        trigger: 'manual_ask',
        condition: { keyword: 'vane' },
        responseTemplate:
          'Clockmaker Vane echoes through "{{prompt}}": remember what the circle already uncovered ({{lastMemory}}). Compare "{{title}}" against the thirteenth stroke at {{meter}} Dread.',
        memoryTag: 'vane-communion',
      },
      {
        trigger: 'manual_ask',
        responseTemplate:
          'From beyond the glass regarding "{{prompt}}": {{memoryCount}} whispers remain bound to this room (most recent: {{lastMemory}}). Look closely at "{{title}}" while Dread holds at {{meter}}.',
        memoryTag: 'seance-whisper',
      },
    ],
  },
};
