import type { AppManifest } from '../core';

export const STUDY_SPRINT_PRESET: AppManifest = {
  id: 'study-sprint',
  name: 'Study Sprint Lab',
  tagline: 'Collaborative exam prep & Pomodoro focus tracker built in Manifest Studio.',
  category: 'Productivity & Study',
  entityNoun: 'Topic',
  theme: {
    bgCanvas: '#090d16',
    bgSurface: '#111827',
    bgElevated: '#1a2438',
    textPrimary: '#f1f5f9',
    textMuted: '#94a3b8',
    accentPrimary: '#38bdf8',
    accentSecondary: '#a855f7',
    borderSubtle: '#26344d',
    fontDisplay: "'Space Grotesk', sans-serif",
    fontBody: "'Space Grotesk', sans-serif",
    moodLabel: 'Focus Cobalt',
  },
  lanes: [
    { id: 'backlog', title: 'Backlog', subtitle: 'Queued syllabus modules', accent: '#94a3b8' },
    { id: 'focus', title: 'Deep Focus', subtitle: 'Active 25-min sprint blocks', accent: '#38bdf8' },
    { id: 'mastered', title: 'Mastered', subtitle: 'Recall-verified concepts', accent: '#22c55e' },
  ],
  fields: [
    { key: 'difficulty', label: 'Difficulty', type: 'select', options: ['Core', 'Stretch', 'Exam Trap'], required: true, defaultValue: 'Core' },
    { key: 'minutes', label: 'Est. Minutes', type: 'number', defaultValue: 25 },
    { key: 'notes', label: 'Key Formula / Cue', type: 'textarea', defaultValue: 'Write one active-recall prompt.' },
  ],
  meter: { label: 'Sprint Mastery', initial: 35, min: 0, max: 100, unit: '%' },
  seedEntities: [
    {
      laneId: 'backlog',
      title: 'Distributed consensus (Raft leader election)',
      fields: { difficulty: 'Exam Trap', minutes: 40, notes: 'Compare split-vote randomized election timeouts vs term fencing.' },
      author: 'Alex',
    },
    {
      laneId: 'focus',
      title: 'Dynamic programming state compression',
      fields: { difficulty: 'Stretch', minutes: 30, notes: 'Bitmask DP transition invariants across DAGs.' },
      author: 'Sam',
    },
    {
      laneId: 'mastered',
      title: 'TCP congestion window slow-start',
      fields: { difficulty: 'Core', minutes: 20, notes: 'cwnd doubles per RTT until ssthresh.' },
      author: 'Alex',
    },
  ],
  agent: {
    id: 'exam-coach',
    name: 'Exam Coach',
    role: 'Active Recall & Pacing Coach',
    avatarGlyph: '🎯',
    systemPrompt: 'Guide students with concise active-recall checks and realistic sprint pacing.',
    skillRef: 'crew-app/skills/marrow-scaffold/SKILL.md',
    rules: [
      {
        trigger: 'entity_created',
        responseTemplate: 'Queued "{{title}}" in {{lane}}. Turn notes into 2 closed-book questions before starting the timer ({{meter}} mastery).',
        memoryTag: 'topic-added',
      },
      {
        trigger: 'entity_moved',
        condition: { laneId: 'mastered' },
        responseTemplate: 'Nice work mastering "{{title}}"! Mastery advances to {{meter}} across {{count}} study topics.',
        memoryTag: 'topic-mastered',
        meterDelta: 12,
      },
      {
        trigger: 'manual_ask',
        responseTemplate: 'Sprint check on "{{prompt}}": {{count}} topics tracked, mastery at {{meter}}, last checkpoint: {{lastMemory}}.',
        memoryTag: 'coach-check',
      },
    ],
  },
};

export const STUDY_SPRINT_PRESET_JSON = JSON.stringify(STUDY_SPRINT_PRESET, null, 2);
