import React, { useState } from 'react';

const BUILT_IN_WORLDS = [
  { id: 'crypt-ops', name: 'CryptOps', category: 'DevOps & SRE', agent: 'SRE-Reaper' },
  { id: 'logos-crypt', name: 'LogosCrypt', category: 'Student & Education', agent: 'Socratic-Inquisitor' },
  { id: 'seance-table', name: 'SeanceTable', category: 'Halloween Co-op Game', agent: 'The Medium' },
];

export function MarrowCrewWidget({ activeRoom = 'sanctum-01', onTriggerScaffold }) {
  const [selectedWorld, setSelectedWorld] = useState(BUILT_IN_WORLDS[0].id);
  const [digestNote, setDigestNote] = useState('');

  const active = BUILT_IN_WORLDS.find((w) => w.id === selectedWorld) ?? BUILT_IN_WORLDS[0];

  const handlePreviewDigest = () => {
    setDigestNote(
      `[daily-digest] Room #${activeRoom} (${active.name}) · Moderator: ${active.agent} · Core budget verified at 450/500 LOC.`
    );
  };

  return (
    <div
      style={{
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
        background: '#0d1412',
        color: '#e6f4ee',
        border: '1px solid #1d302a',
        borderRadius: '12px',
        padding: '16px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <strong style={{ fontSize: '14px' }}>Marrow Crew Bridge</strong>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '6px',
            background: 'rgba(16, 185, 129, 0.16)',
            color: '#10b981',
          }}
        >
          450 / 500 LOC Core
        </span>
      </div>

      <p style={{ fontSize: '12px', color: '#7fa194', margin: '0 0 12px 0' }}>
        One framework-agnostic real-time + AI-agent kernel powering 3 declarative worlds and live Manifest Studio spawns.
      </p>

      <label htmlFor="crew-world-select" style={{ display: 'block', fontSize: '11px', marginBottom: '4px' }}>
        Active World Manifest
      </label>
      <select
        id="crew-world-select"
        value={selectedWorld}
        onChange={(e) => setSelectedWorld(e.target.value)}
        style={{
          width: '100%',
          padding: '8px',
          borderRadius: '8px',
          background: '#070b0a',
          color: '#e6f4ee',
          border: '1px solid #1d302a',
          marginBottom: '12px',
        }}
      >
        {BUILT_IN_WORLDS.map((w) => (
          <option key={w.id} value={w.id}>
            {w.name} ({w.category}) — {w.agent}
          </option>
        ))}
      </select>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handlePreviewDigest}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: 'none',
            background: '#10b981',
            color: '#070b0a',
            fontWeight: 600,
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Generate Room Digest
        </button>
        <button
          type="button"
          onClick={() => onTriggerScaffold?.(selectedWorld)}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #1d302a',
            background: '#131e1b',
            color: '#e6f4ee',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          Scaffold 4th Manifest
        </button>
      </div>

      {digestNote && (
        <pre
          style={{
            marginTop: '12px',
            padding: '10px',
            borderRadius: '8px',
            background: '#070b0a',
            border: '1px solid #1d302a',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '11px',
            whiteSpace: 'pre-wrap',
          }}
        >
          {digestNote}
        </pre>
      )}
    </div>
  );
}

export default MarrowCrewWidget;
