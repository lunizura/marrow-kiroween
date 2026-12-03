import { ArrowRight, Sparkles, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import type { FieldSchema, LaneDefinition, MarrowEntity } from '../core';

interface EntityCardProps {
  entity: MarrowEntity;
  fields: FieldSchema[];
  lanes: LaneDefinition[];
  isAgentThinking?: boolean;
  onMove: (entityId: string, toLaneId: string) => void;
  onVote: (entityId: string, delta: 1 | -1) => void;
  onDelete: (entityId: string) => void;
  onAskAgent: (entity: MarrowEntity) => void;
}

function formatAge(ts: number): string {
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  return `${hr}h ago`;
}

export function EntityCard({
  entity,
  fields,
  lanes,
  isAgentThinking = false,
  onMove,
  onVote,
  onDelete,
  onAskAgent,
}: EntityCardProps) {
  const badgeFields = fields.filter((f) => f.type === 'select' || f.type === 'badge');
  const metaFields = fields.filter((f) => f.type === 'text' || f.type === 'number');
  const bodyFields = fields.filter((f) => f.type === 'textarea');

  return (
    <article
      className="group rounded-xl border p-3.5 transition-transform duration-150 hover:-translate-y-0.5"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Badges & Delete */}
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {badgeFields.map((f) => {
            const val = entity.fields[f.key];
            if (val === undefined || val === '') return null;
            return (
              <span
                key={f.key}
                className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 18%, transparent)',
                  color: 'var(--accent-secondary)',
                  border: '1px solid color-mix(in srgb, var(--accent-secondary) 35%, transparent)',
                }}
              >
                {String(val)}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onDelete(entity.id)}
          aria-label={`Delete ${entity.title}`}
          title="Delete"
          className="rounded p-1 opacity-60 transition-opacity hover:opacity-100"
          style={{ color: 'var(--text-muted)' }}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Title */}
      <h3 className="marrow-display mb-1.5 text-sm font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
        {entity.title}
      </h3>

      {/* Textarea body fields */}
      {bodyFields.map((f) => {
        const val = entity.fields[f.key];
        if (!val) return null;
        return (
          <p
            key={f.key}
            className="mb-2 text-xs leading-relaxed"
            style={{ color: 'color-mix(in srgb, var(--text-primary) 76%, var(--text-muted))' }}
          >
            {String(val)}
          </p>
        );
      })}

      {/* Structured key/value metadata */}
      {metaFields.length > 0 && (
        <dl className="mb-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
          {metaFields.map((f) => {
            const val = entity.fields[f.key];
            if (val === undefined || val === '') return null;
            return (
              <div key={f.key} className="min-w-0">
                <dt className="inline font-medium" style={{ color: 'var(--text-muted)' }}>
                  {f.label}:{' '}
                </dt>
                <dd className="inline break-words font-mono" style={{ color: 'var(--text-primary)' }}>
                  {String(val)}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      {/* AI Note callout */}
      {entity.aiNote && (
        <div
          className="mb-2.5 flex items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--accent-primary) 10%, var(--bg-canvas))',
            borderColor: 'color-mix(in srgb, var(--accent-primary) 30%, var(--border-subtle))',
            color: 'var(--text-primary)',
          }}
        >
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <span>{entity.aiNote}</span>
        </div>
      )}

      {/* Author & timestamp */}
      <div className="mb-2.5 flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <span>by {entity.author}</span>
        <span className="font-mono">{formatAge(entity.createdAt)}</span>
      </div>

      {/* Footer actions */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onVote(entity.id, 1)}
            aria-label={`Upvote ${entity.title}`}
            className="inline-flex h-7 items-center gap-1 rounded border px-1.5 text-xs transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ThumbsUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <span className="min-w-[20px] text-center font-mono text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
            {entity.votes}
          </span>
          <button
            type="button"
            onClick={() => onVote(entity.id, -1)}
            aria-label={`Downvote ${entity.title}`}
            className="inline-flex h-7 items-center gap-1 rounded border px-1.5 text-xs transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <ThumbsDown className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-1.5">
          <button
            type="button"
            disabled={isAgentThinking}
            onClick={() => onAskAgent(entity)}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded border px-2 text-[11px] font-medium transition-colors disabled:opacity-50"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 14%, var(--bg-surface))',
              borderColor: 'color-mix(in srgb, var(--accent-primary) 38%, var(--border-subtle))',
              color: 'var(--accent-primary)',
            }}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Ask Agent</span>
          </button>

          <label htmlFor={`move-${entity.id}`} className="sr-only">
            Move {entity.title} to lane
          </label>
          <div className="relative inline-flex min-w-0 items-center">
            <ArrowRight
              className="pointer-events-none absolute left-1.5 h-3 w-3"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <select
              id={`move-${entity.id}`}
              value={entity.laneId}
              onChange={(e) => onMove(entity.id, e.target.value)}
              className="h-7 max-w-[144px] cursor-pointer rounded border pl-5 pr-1.5 text-[11px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {lanes.map((lane) => (
                <option key={lane.id} value={lane.id}>
                  {lane.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </article>
  );
}
