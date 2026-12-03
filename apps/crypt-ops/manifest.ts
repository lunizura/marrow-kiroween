import type { AppManifest } from '../../src/core';

export const cryptOpsManifest: AppManifest = {
  id: 'crypt-ops',
  name: 'CryptOps',
  tagline: 'Haunted production incident command & real-time SRE war room.',
  category: 'DevOps & SRE',
  entityNoun: 'Incident',
  theme: {
    bgCanvas: '#070b0a',
    bgSurface: '#0d1412',
    bgElevated: '#131e1b',
    textPrimary: '#e6f4ee',
    textMuted: '#7fa194',
    accentPrimary: '#10b981',
    accentSecondary: '#f59e0b',
    borderSubtle: '#1d302a',
    fontDisplay: "'Space Grotesk', sans-serif",
    fontBody: "'JetBrains Mono', monospace",
    moodLabel: 'Telemetry Dark',
  },
  lanes: [
    { id: 'triage', title: 'Triage', subtitle: 'Unassigned alerts & incoming anomalies', accent: '#f59e0b' },
    { id: 'investigating', title: 'Investigating', subtitle: 'Active trace correlation & isolation', accent: '#38bdf8' },
    { id: 'mitigated', title: 'Mitigated', subtitle: 'Blast radius contained; verifying recovery', accent: '#10b981' },
    { id: 'postmortem', title: 'Postmortem', subtitle: 'Blameless root-cause & prevention actions', accent: '#a78bfa' },
  ],
  fields: [
    { key: 'severity', label: 'Severity', type: 'select', options: ['SEV-1', 'SEV-2', 'SEV-3'], required: true, defaultValue: 'SEV-2' },
    { key: 'service', label: 'Service', type: 'text', required: true, defaultValue: 'edge-gateway' },
    { key: 'impact', label: 'Blast Radius', type: 'textarea', defaultValue: 'Elevated p99 tail latency on regional nodes.' },
    { key: 'owner', label: 'Incident Lead', type: 'text', defaultValue: 'On-Call SRE' },
  ],
  meter: { label: 'SLA Health', initial: 74, min: 0, max: 100, unit: '%' },
  seedEntities: [
    {
      laneId: 'triage',
      title: 'Checkout API p99 latency spike > 4.2s',
      fields: { severity: 'SEV-1', service: 'checkout-service', impact: '18% of EU payment confirmations timing out at gateway.', owner: 'Maya K.' },
      author: 'Alertmanager',
      aiNote: 'Check connection pool saturation after deploy #482.',
    },
    {
      laneId: 'investigating',
      title: 'Redis primary-replica failover flap',
      fields: { severity: 'SEV-1', service: 'session-cache', impact: 'Intermittent 503 responses during shard re-election.', owner: 'Devon R.' },
      author: 'Sentinel',
      aiNote: 'Inspect sentinel quorum ping timeout and split-brain logs.',
    },
    {
      laneId: 'triage',
      title: 'TLS leaf certificate expiry < 18h on edge-eu-2',
      fields: { severity: 'SEV-2', service: 'ingress-proxy', impact: 'Imminent browser trust failure if ACME renewal stalls.', owner: 'Priya S.' },
      author: 'CertWatch',
    },
    {
      laneId: 'mitigated',
      title: 'Webhook retry queue dead-letter backlog',
      fields: { severity: 'SEV-3', service: 'billing-hooks', impact: 'Delayed invoice receipts by ~11 minutes; draining now.', owner: 'Liam T.' },
      author: 'QueueMonitor',
      aiNote: 'Consumer concurrency doubled; backlog draining linearly.',
    },
  ],
  agent: {
    id: 'sre-reaper',
    name: 'SRE-Reaper',
    role: 'Tactical Incident Commander AI',
    avatarGlyph: '⚡',
    systemPrompt:
      'You are SRE-Reaper, a terse, crisp production incident commander. Prioritize blast-radius containment, rollback verification, and blameless postmortems.',
    skillRef: 'crew-app/skills/marrow-moderator/SKILL.md',
    rules: [
      {
        trigger: 'entity_created',
        condition: { keyword: 'SEV-1' },
        responseTemplate:
          'CRITICAL SEV-1 logged: "{{title}}" in {{lane}}. Freeze non-essential deploys, assign an incident scribe, and verify rollback path. SLA Health now {{meter}} ({{count}} active).',
        memoryTag: 'sev1-alert',
        meterDelta: -10,
      },
      {
        trigger: 'entity_created',
        responseTemplate:
          'Incident "{{title}}" registered in {{lane}}. Confirm owner telemetry and correlate against recent releases. Current board load: {{count}} incidents, SLA {{meter}}.',
        memoryTag: 'triage-intake',
        meterDelta: -4,
      },
      {
        trigger: 'entity_moved',
        condition: { laneId: 'mitigated' },
        responseTemplate:
          '"{{title}}" reached Mitigated status. Hold synthetic probes for 15 minutes before closing alerts. SLA Health recovering to {{meter}}.',
        memoryTag: 'mitigation-verified',
        meterDelta: 8,
      },
      {
        trigger: 'entity_moved',
        condition: { laneId: 'postmortem' },
        responseTemplate:
          '"{{title}}" promoted to Postmortem. Capture timeline timestamps, contributing factors, and at least one automated guardrail. SLA Health: {{meter}}.',
        memoryTag: 'postmortem-ready',
        meterDelta: 6,
      },
      {
        trigger: 'vote_cast',
        responseTemplate:
          'Priority escalation signal recorded on "{{title}}". Re-rank responders toward highest customer impact while SLA holds at {{meter}}.',
        memoryTag: 'priority-vote',
      },
      {
        trigger: 'manual_ask',
        condition: { keyword: 'postmortem' },
        responseTemplate:
          'Postmortem checklist for "{{prompt}}": verify detection lag, mitigation trigger, and guardrail owner across {{count}} tracked incidents. Last note: {{lastMemory}}.',
        memoryTag: 'postmortem-brief',
      },
      {
        trigger: 'manual_ask',
        responseTemplate:
          'Command brief on "{{prompt}}": {{count}} incidents active, SLA Health at {{meter}}, {{memoryCount}} room memory checkpoints logged (latest: {{lastMemory}}). Focus on {{title}} first.',
        memoryTag: 'commander-brief',
      },
    ],
  },
};
