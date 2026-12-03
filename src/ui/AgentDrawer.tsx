import { useState, type FormEvent } from 'react';
import { Brain, Cpu, MessageSquare, Send, Sparkles } from 'lucide-react';
import type { AppManifest, RoomState } from '../core';

interface AgentDrawerProps {
  manifest: AppManifest;
  state: RoomState;
  autoReact: boolean;
  onToggleAutoReact: (next: boolean) => void;
  isThinking: boolean;
  lastMode: 'live' | 'local-fallback';
  onAskAgent: (prompt: string) => void;
  openOnMobile: boolean;
}

const STARTER_PROMPTS: Record<string, string[]> = {
  'crypt-ops': [
    'Triage highest blast radius first',
    'Draft postmortem checklist for SEV-1',
    'What threatens SLA Health right now?',
  ],
  'logos-crypt': [
    'Audit active arguments for logical fallacy',
    'Which thesis claim needs stronger evidence?',
    'Summarize thesis vs antithesis balance',
  ],
  'seance-table': [
    'What did Vane hide before midnight?',
    'Connect the brass gear & parish ledger clues',
    'Who among the suspects has the weakest alibi?',
  ],
};

function articleFor(word: string): string {
  return /^[aeiou]/i.test(word.trim()) ? `an ${word}` : `a ${word}`;
}

export function AgentDrawer({
  manifest,
  state,
  autoReact,
  onToggleAutoReact,
  isThinking,
  lastMode,
  onAskAgent,
  openOnMobile,
}: AgentDrawerProps) {
  const [tab, setTab] = useState<'stream' | 'memory'>('stream');
  const [prompt, setPrompt] = useState('');

  const starterChips = STARTER_PROMPTS[manifest.id] ?? [
    `Summarize active ${manifest.entityNoun.toLowerCase()}s`,
    `What should move next on ${manifest.name}?`,
    `Check durable memory checkpoints`,
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onAskAgent(prompt);
    setPrompt('');
  };

  return (
    <aside
      data-xray-tag="CORE: AgentRuntime · Durable Memory"
      aria-label={`${manifest.agent.name} Agent Panel`}
      className={`${openOnMobile ? 'flex' : 'hidden'} w-full shrink-0 flex-col border-l lg:flex lg:w-[310px] xl:w-[330px]`}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Persona Header */}
      <div className="border-b p-4" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border text-lg"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
              }}
              aria-hidden="true"
            >
              {manifest.agent.avatarGlyph}
            </span>
            <div>
              <h2 className="marrow-display text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {manifest.agent.name}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {manifest.agent.role}
              </p>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold"
            style={{
              backgroundColor:
                lastMode === 'live'
                  ? 'rgba(16, 185, 129, 0.16)'
                  : 'color-mix(in srgb, var(--accent-secondary) 14%, var(--bg-elevated))',
              borderColor: lastMode === 'live' ? '#10b981' : 'var(--border-subtle)',
              color: lastMode === 'live' ? '#10b981' : 'var(--accent-secondary)',
            }}
          >
            <Cpu className="h-3 w-3" aria-hidden="true" />
            <span>{lastMode === 'live' ? 'Live AI' : 'Local Brain'}</span>
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="min-w-0 flex-1 break-all font-mono text-[10px] leading-tight" style={{ color: 'var(--text-muted)' }} title={manifest.agent.skillRef}>
            {manifest.agent.skillRef}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={autoReact}
            onClick={() => onToggleAutoReact(!autoReact)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: autoReact ? 'color-mix(in srgb, var(--accent-primary) 16%, var(--bg-elevated))' : 'var(--bg-elevated)',
              borderColor: autoReact ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: autoReact ? 'var(--accent-primary)' : 'var(--text-muted)',
            }}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Auto-React {autoReact ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Stream / Memory Tabs */}
        <div role="tablist" className="mt-3 grid grid-cols-2 gap-1 rounded-lg p-1" style={{ backgroundColor: 'var(--bg-canvas)' }}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stream'}
            onClick={() => setTab('stream')}
            className="inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: tab === 'stream' ? 'var(--bg-elevated)' : 'transparent',
              color: tab === 'stream' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stream ({state.agentMessages.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'memory'}
            onClick={() => setTab('memory')}
            className="inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: tab === 'memory' ? 'var(--bg-elevated)' : 'transparent',
              color: tab === 'memory' ? 'var(--text-primary)' : 'var(--text-muted)',
            }}
          >
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Memory ({state.agentMemory.length})</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      {tab === 'stream' ? (
        <div className="flex min-h-[320px] flex-1 flex-col">
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5" style={{ maxHeight: 'calc(100vh - 360px)' }}>
            {state.agentMessages.length === 0 ? (
              <div className="rounded-xl border border-dashed p-4 text-xs leading-relaxed" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                {manifest.agent.name} is observing <span className="font-mono" style={{ color: 'var(--text-primary)' }}>#{state.roomId}</span>. Create or move {articleFor(manifest.entityNoun.toLowerCase())}, or pick a prompt below.
              </div>
            ) : (
              state.agentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${msg.sender === 'user' ? 'ml-6' : 'mr-2'}`}
                  style={{
                    backgroundColor: msg.sender === 'user' ? 'var(--bg-elevated)' : 'var(--bg-canvas)',
                    borderColor:
                      msg.sender === 'user'
                        ? 'var(--border-subtle)'
                        : 'color-mix(in srgb, var(--accent-primary) 35%, var(--border-subtle))',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div className="mb-1 flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    <span className="font-semibold" style={{ color: msg.sender === 'agent' ? 'var(--accent-primary)' : 'var(--text-muted)' }}>
                      {msg.sender === 'agent' ? manifest.agent.name : 'Operator'}
                    </span>
                    {msg.sender === 'agent' && <span className="font-mono">{msg.mode}</span>}
                  </div>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              ))
            )}
            {isThinking && (
              <div className="px-1 font-mono text-[11px]" style={{ color: 'var(--accent-primary)' }}>
                {manifest.agent.name} is synthesizing…
              </div>
            )}
          </div>

          {/* Starter Prompt Chips */}
          <div className="border-t px-3.5 pt-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {starterChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onAskAgent(chip)}
                  className="rounded-lg border px-2 py-1 text-left text-[11px] transition-colors hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mb-3.5 flex items-center gap-1.5">
              <label htmlFor="agent-prompt-input" className="sr-only">
                Ask {manifest.agent.name}
              </label>
              <input
                id="agent-prompt-input"
                name="prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault();
                }}
                placeholder={`Ask ${manifest.agent.name}…`}
                className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                aria-label="Send prompt"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: '#070b0a',
                }}
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-2 overflow-y-auto p-3.5" style={{ maxHeight: 'calc(100vh - 230px)' }}>
          {state.agentMemory.length === 0 ? (
            <div className="rounded-xl border border-dashed p-4 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
              No durable room memory checkpoints yet. Agent turns persist automatically per app and `#room=`.
            </div>
          ) : (
            [...state.agentMemory].reverse().map((mem) => (
              <div
                key={mem.id}
                className="rounded-xl border p-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 16%, transparent)',
                      color: 'var(--accent-secondary)',
                    }}
                  >
                    {mem.tag}
                  </span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {new Date(mem.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="leading-snug" style={{ color: 'var(--text-primary)' }}>
                  {mem.summary}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </aside>
  );
}
