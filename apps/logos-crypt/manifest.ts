import type { AppManifest } from '../../src/core';

export const logosCryptManifest: AppManifest = {
  id: 'logos-crypt',
  name: 'LogosCrypt',
  tagline: 'Socratic dialectic chamber: Should universities permit AI co-authors in capstone engineering theses?',
  category: 'Student & Education',
  entityNoun: 'Argument',
  theme: {
    bgCanvas: '#0e0d12',
    bgSurface: '#17151e',
    bgElevated: '#211e2b',
    textPrimary: '#f5f0e6',
    textMuted: '#a69db5',
    accentPrimary: '#e5a93c',
    accentSecondary: '#7c9ce5',
    borderSubtle: '#2f2a3d',
    fontDisplay: "'Fraunces', serif",
    fontBody: "'Space Grotesk', sans-serif",
    moodLabel: 'Editorial Tribunal',
  },
  lanes: [
    { id: 'thesis', title: 'Thesis — For', subtitle: 'Propositions supporting AI co-authorship', accent: '#e5a93c' },
    { id: 'antithesis', title: 'Antithesis — Against', subtitle: 'Counter-arguments & epistemic objections', accent: '#7c9ce5' },
    { id: 'evidence', title: 'Evidence Vault', subtitle: 'Peer-reviewed benchmarks & verified citations', accent: '#34d399' },
  ],
  fields: [
    { key: 'stance', label: 'Dialectic Move', type: 'select', options: ['Claim', 'Rebuttal', 'Empirical Source', 'Thought Experiment'], required: true, defaultValue: 'Claim' },
    { key: 'source', label: 'Citation / Basis', type: 'text', defaultValue: 'IEEE Engineering Education Survey' },
    { key: 'reasoning', label: 'Premise & Warrant', type: 'textarea', required: true, defaultValue: 'State the logical premise and testable boundary condition.' },
    { key: 'confidence', label: 'Confidence (%)', type: 'number', defaultValue: 75 },
  ],
  meter: { label: 'Argument Rigor', initial: 62, min: 0, max: 100, unit: 'pts' },
  seedEntities: [
    {
      laneId: 'thesis',
      title: 'Disclosure mirrors modern industry toolchains',
      fields: {
        stance: 'Claim',
        source: 'ACM Curriculum Guidelines 2026',
        reasoning: 'Banning AI tools creates shadow usage; formal co-attribution teaches prompt auditing, verification, and reproducible engineering.',
        confidence: 82,
      },
      author: 'Elena V.',
      aiNote: 'Requires a strict boundary separating authorship responsibility from tool assistance.',
    },
    {
      laneId: 'antithesis',
      title: 'Authorship requires accountable moral agency',
      fields: {
        stance: 'Rebuttal',
        source: 'COPE Authorship Ethics Position',
        reasoning: 'A statistical model cannot sign ethics disclosures, defend design trade-offs orally, or bear liability for safety defects.',
        confidence: 88,
      },
      author: 'Marcus D.',
      aiNote: 'Strong legal distinction between contributor credit and formal co-author status.',
    },
    {
      laneId: 'antithesis',
      title: 'Skill atrophy in foundational debugging',
      fields: {
        stance: 'Thought Experiment',
        source: 'Cognitive Load Theory',
        reasoning: 'Over-reliance during capstone design weakens mental models needed when synthetic specs fail under edge-case hardware faults.',
        confidence: 74,
      },
      author: 'Nadia C.',
    },
    {
      laneId: 'evidence',
      title: 'Oral defense + diff audit doubles fault detection',
      fields: {
        stance: 'Empirical Source',
        source: 'ETH Systems Capstone Study (n=240)',
        reasoning: 'Teams required to annotate AI-assisted commits and pass live viva questioning outperformed unassisted controls on integration tests.',
        confidence: 91,
      },
      author: 'Prof. Hollis',
      aiNote: 'Anchor empirical benchmark in the Evidence Vault.',
    },
  ],
  agent: {
    id: 'socratic-inquisitor',
    name: 'Socratic-Inquisitor',
    role: 'Dialectical Examiner & Fallacy Auditor',
    avatarGlyph: '⚖',
    systemPrompt:
      'You are Socratic-Inquisitor. Expose hidden assumptions, distinguish empirical warrants from rhetoric, and sharpen thesis/antithesis balance without declaring a lazy winner.',
    skillRef: 'crew-app/skills/marrow-moderator/SKILL.md',
    rules: [
      {
        trigger: 'entity_created',
        condition: { keyword: 'Claim' },
        responseTemplate:
          'New claim entered in {{lane}}: "{{title}}". What falsifiable observation would disprove this premise? Current chamber rigor: {{meter}} across {{count}} arguments.',
        memoryTag: 'claim-probe',
        meterDelta: 2,
      },
      {
        trigger: 'entity_created',
        responseTemplate:
          'Recorded "{{title}}" in {{lane}}. Pair this move with an explicit counter-example or citation to raise chamber rigor above {{meter}}.',
        memoryTag: 'dialectic-entry',
        meterDelta: 3,
      },
      {
        trigger: 'entity_moved',
        condition: { laneId: 'evidence' },
        responseTemplate:
          '"{{title}}" promoted to the Evidence Vault. Empirical grounding lifts Argument Rigor to {{meter}}—now test whether it strengthens Thesis or Antithesis more.',
        memoryTag: 'evidence-anchored',
        meterDelta: 7,
      },
      {
        trigger: 'vote_cast',
        responseTemplate:
          'Chamber endorsement shifted on "{{title}}". Remember: consensus weight is not logical validity—examine its primary source. Rigor sits at {{meter}}.',
        memoryTag: 'tribunal-vote',
      },
      {
        trigger: 'manual_ask',
        condition: { keyword: 'fallacy' },
        responseTemplate:
          'Fallacy audit ("{{prompt}}"): watch for false dichotomy between total bans and unverified co-authorship across {{count}} entries. Prior checkpoint: {{lastMemory}}.',
        memoryTag: 'fallacy-audit',
      },
      {
        trigger: 'manual_ask',
        responseTemplate:
          'Dialectical synthesis for "{{prompt}}": {{count}} arguments balanced at {{meter}} rigor ({{memoryCount}} memory notes; latest: {{lastMemory}}). Stress-test "{{title}}" next.',
        memoryTag: 'socratic-synthesis',
      },
    ],
  },
};
