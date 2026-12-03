import { useEffect, useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AppManifest } from '../core';

interface CreateEntityModalProps {
  open: boolean;
  manifest: AppManifest;
  initialLaneId?: string;
  onClose: () => void;
  onCreate: (laneId: string, title: string, fields: Record<string, string | number>) => void;
}

function buildInitialValues(manifest: AppManifest): Record<string, string | number> {
  const vals: Record<string, string | number> = {};
  for (const field of manifest.fields) {
    if (field.defaultValue !== undefined) vals[field.key] = field.defaultValue;
    else if (field.type === 'select' && field.options?.[0]) vals[field.key] = field.options[0];
    else if (field.type === 'number') vals[field.key] = 0;
    else vals[field.key] = '';
  }
  return vals;
}

export function CreateEntityModal({
  open,
  manifest,
  initialLaneId,
  onClose,
  onCreate,
}: CreateEntityModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [title, setTitle] = useState('');
  const [laneId, setLaneId] = useState(initialLaneId ?? manifest.lanes[0]?.id ?? '');
  const [fieldValues, setFieldValues] = useState<Record<string, string | number>>(() => buildInitialValues(manifest));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setTitle('');
      setLaneId(initialLaneId && manifest.lanes.some((l) => l.id === initialLaneId) ? initialLaneId : manifest.lanes[0]?.id ?? '');
      setFieldValues(buildInitialValues(manifest));
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, initialLaneId, manifest]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => { pressedOutside = isOutside(e); };
    const onUp = (e: PointerEvent) => { if (pressedOutside && isOutside(e)) dialog.close(); };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate(laneId, title, fieldValues);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="create-entity-title"
      onClose={onClose}
      className="w-[min(94vw,520px)] rounded-2xl shadow-2xl"
    >
      <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <h1 id="create-entity-title" className="marrow-display text-base font-bold">
          New {manifest.entityNoun} in {manifest.name}
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="rounded-lg p-1.5"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
        <div>
          <label htmlFor="entity-title-input" className="mb-1 block text-xs font-medium">
            {manifest.entityNoun} Title <span aria-hidden="true" style={{ color: 'var(--accent-primary)' }}>*</span>
          </label>
          <input
            id="entity-title-input"
            name="title"
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Enter ${manifest.entityNoun.toLowerCase()} summary...`}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div>
          <label htmlFor="entity-lane-select" className="mb-1 block text-xs font-medium">
            Lane
          </label>
          <select
            id="entity-lane-select"
            name="laneId"
            value={laneId}
            onChange={(e) => setLaneId(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {manifest.lanes.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </div>

        {manifest.fields.map((field) => {
          const inputId = `field-${field.key}`;
          const val = fieldValues[field.key] ?? '';
          return (
            <div key={field.key}>
              <label htmlFor={inputId} className="mb-1 block text-xs font-medium">
                {field.label}
                {field.required && (
                  <span aria-hidden="true" style={{ color: 'var(--accent-primary)' }}> *</span>
                )}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  id={inputId}
                  name={field.key}
                  rows={3}
                  required={field.required}
                  value={String(val)}
                  onChange={(e) => setFieldValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              ) : (field.type === 'select' || field.type === 'badge') && field.options?.length ? (
                <select
                  id={inputId}
                  name={field.key}
                  required={field.required}
                  value={String(val)}
                  onChange={(e) => setFieldValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={inputId}
                  name={field.key}
                  type={field.type === 'number' ? 'number' : 'text'}
                  required={field.required}
                  value={val}
                  onChange={(e) =>
                    setFieldValues((prev) => ({
                      ...prev,
                      [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              )}
            </div>
          );
        })}

        <div className="flex items-center justify-end gap-2 border-t pt-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3.5 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: '#070b0a',
            }}
          >
            Create {manifest.entityNoun}
          </button>
        </div>
      </form>
    </dialog>
  );
}
