import { Plus, RotateCcw } from 'lucide-react';
import type { AppManifest, MarrowEntity, RoomState } from '../core';
import { EntityCard } from './EntityCard';

interface BoardCanvasProps {
  manifest: AppManifest;
  state: RoomState;
  isAgentThinking?: boolean;
  onOpenCreate: (laneId?: string) => void;
  onMoveEntity: (entityId: string, toLaneId: string) => void;
  onVoteEntity: (entityId: string, delta: 1 | -1) => void;
  onDeleteEntity: (entityId: string) => void;
  onAskAgentAboutEntity: (entity: MarrowEntity) => void;
  onResetRoom: () => void;
}

export function BoardCanvas({
  manifest,
  state,
  isAgentThinking = false,
  onOpenCreate,
  onMoveEntity,
  onVoteEntity,
  onDeleteEntity,
  onAskAgentAboutEntity,
  onResetRoom,
}: BoardCanvasProps) {
  const meter = manifest.meter;
  const meterPct = meter
    ? Math.max(0, Math.min(100, ((state.meterValue - meter.min) / (meter.max - meter.min)) * 100))
    : 0;
  const laneGridClass =
    manifest.lanes.length >= 4
      ? 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4'
      : 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3';

  return (
    <main className="min-w-0 flex-1 px-3 py-4 sm:px-5">
      {/* World Hero Header */}
      <section
        data-xray-tag={`MANIFEST: ${manifest.id} · Theme & Meter`}
        className="mb-4 rounded-2xl border p-3.5 sm:p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium">
              <span
                className="rounded-full border px-2.5 py-0.5"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--accent-primary)',
                }}
              >
                {manifest.category}
              </span>
              <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                {manifest.theme.moodLabel}
              </span>
            </div>

            <h1
              className="marrow-display text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: 'var(--text-primary)' }}
            >
              {manifest.name}
            </h1>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {manifest.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCreate(manifest.lanes[0]?.id)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#070b0a',
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New {manifest.entityNoun}</span>
            </button>

            <button
              type="button"
              onClick={onResetRoom}
              title="Reset room to manifest seed state"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Manifest Meter */}
        {meter && (
          <div className="mt-3 border-t pt-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                {meter.label}
              </span>
              <span className="font-mono font-semibold" style={{ color: 'var(--accent-primary)' }}>
                {state.meterValue}
                {meter.unit}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={meter.label}
              aria-valuemin={meter.min}
              aria-valuemax={meter.max}
              aria-valuenow={state.meterValue}
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${meterPct}%`,
                  background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent-primary))',
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Responsive Declarative Lane Grid */}
      <section
        aria-label={`${manifest.name} Board Lanes`}
        data-xray-tag="CORE: reduceRoomState · Declarative Lanes"
        className={laneGridClass}
      >
        {manifest.lanes.map((lane) => {
          const laneEntities = state.entities.filter((e) => e.laneId === lane.id);
          return (
            <div
              key={lane.id}
              className="flex min-h-[260px] flex-col rounded-2xl border p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {/* Lane Header */}
              <div className="mb-3 flex items-start justify-between gap-2 border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: lane.accent }} />
                    <h2 className="marrow-display truncate text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {lane.title}
                    </h2>
                    <span
                      className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {laneEntities.length}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                    {lane.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenCreate(lane.id)}
                  aria-label={`Add ${manifest.entityNoun} to ${lane.title}`}
                  title={`Add to ${lane.title}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Cards or Empty State */}
              <div className="flex flex-1 flex-col gap-2.5">
                {laneEntities.length === 0 ? (
                  <div
                    className="flex min-h-[168px] flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <p className="mb-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      No {manifest.entityNoun.toLowerCase()}s in {lane.title}.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenCreate(lane.id)}
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>Add {manifest.entityNoun}</span>
                    </button>
                  </div>
                ) : (
                  laneEntities.map((entity) => (
                    <EntityCard
                      key={entity.id}
                      entity={entity}
                      fields={manifest.fields}
                      lanes={manifest.lanes}
                      isAgentThinking={isAgentThinking}
                      onMove={onMoveEntity}
                      onVote={onVoteEntity}
                      onDelete={onDeleteEntity}
                      onAskAgent={onAskAgentAboutEntity}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
