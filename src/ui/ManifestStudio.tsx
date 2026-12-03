import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, Rocket, Sparkles, X } from 'lucide-react';
import { validateManifest, type AppManifest, type ValidationError } from '../core';
import { STUDY_SPRINT_PRESET_JSON } from '../apps';

interface ManifestStudioProps {
  open: boolean;
  activeManifest: AppManifest;
  onClose: () => void;
  onLaunch: (jsonText: string) => { ok: true; manifest: AppManifest } | { ok: false; errors: ValidationError[] };
}

export function ManifestStudio({
  open,
  activeManifest,
  onClose,
  onLaunch,
}: ManifestStudioProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [jsonText, setJsonText] = useState(STUDY_SPRINT_PRESET_JSON);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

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

  const inspection = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonText) as unknown;
      const res = validateManifest(parsed);
      return {
        parseError: null as string | null,
        validation: res,
        manifest: res.valid ? (parsed as AppManifest) : null,
      };
    } catch (err) {
      return {
        parseError: err instanceof Error ? err.message : 'Invalid JSON',
        validation: { valid: false, errors: [] as ValidationError[] },
        manifest: null,
      };
    }
  }, [jsonText]);

  const handleForkCurrent = () => {
    const forked: AppManifest = {
      ...activeManifest,
      id: `${activeManifest.id}-remix`,
      name: `${activeManifest.name} Remix`,
    };
    setJsonText(JSON.stringify(forked, null, 2));
  };

  const handleLaunch = () => {
    const res = onLaunch(jsonText);
    if (res.ok) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="manifest-studio-title"
      onClose={onClose}
      className="w-[min(96vw,1080px)] rounded-2xl shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
          <h1 id="manifest-studio-title" className="marrow-display text-base font-bold">
            Live 4th-App Manifest Studio
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setJsonText(STUDY_SPRINT_PRESET_JSON)}
            className="rounded-lg border px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            Load Study Sprint Template
          </button>
          <button
            type="button"
            onClick={handleForkCurrent}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <Copy className="h-3 w-3" aria-hidden="true" />
            <span>Fork Current App</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Manifest Studio"
            className="rounded-lg p-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
        {/* Left JSON Editor */}
        <div className="flex flex-col lg:col-span-7">
          <label htmlFor="manifest-json-editor" className="mb-1.5 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Declarative AppManifest JSON
          </label>
          <textarea
            id="manifest-json-editor"
            spellCheck={false}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            rows={20}
            className="min-h-[380px] w-full flex-1 rounded-xl border p-3 font-mono text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* Right Live Validation & Blueprint Preview */}
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: inspection.validation.valid ? '#10b981' : '#f43f5e',
            }}
          >
            {inspection.validation.valid && inspection.manifest ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Valid AppManifest — ready to boot onto 450 LOC core</span>
              </div>
            ) : (
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-rose-400">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{inspection.parseError ? 'JSON Syntax Error' : `${inspection.validation.errors.length} Validation Error(s)`}</span>
                </div>
                <ul className="max-h-40 space-y-1 overflow-y-auto font-mono text-[11px] text-rose-300">
                  {inspection.parseError ? (
                    <li>$: {inspection.parseError}</li>
                  ) : (
                    inspection.validation.errors.map((err, idx) => (
                      <li key={`${err.path}-${idx}`}>
                        <strong>{err.path || '$'}</strong>: {err.message}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>

          {inspection.manifest && (
            <div
              className="flex-1 space-y-3 rounded-xl border p-4 text-xs"
              style={{
                backgroundColor: inspection.manifest.theme.bgCanvas,
                borderColor: inspection.manifest.theme.borderSubtle,
                color: inspection.manifest.theme.textPrimary,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px]" style={{ color: inspection.manifest.theme.accentPrimary }}>
                  #{inspection.manifest.id}
                </span>
                <span className="rounded px-2 py-0.5 text-[10px]" style={{ backgroundColor: inspection.manifest.theme.bgElevated }}>
                  {inspection.manifest.theme.moodLabel}
                </span>
              </div>
              <div>
                <h2 className="text-base font-bold">{inspection.manifest.name}</h2>
                <p style={{ color: inspection.manifest.theme.textMuted }}>{inspection.manifest.tagline}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="rounded-lg p-2" style={{ backgroundColor: inspection.manifest.theme.bgSurface }}>
                  Lanes: {inspection.manifest.lanes.length}
                </div>
                <div className="rounded-lg p-2" style={{ backgroundColor: inspection.manifest.theme.bgSurface }}>
                  Fields: {inspection.manifest.fields.length}
                </div>
                <div className="rounded-lg p-2" style={{ backgroundColor: inspection.manifest.theme.bgSurface }}>
                  Seeds: {inspection.manifest.seedEntities.length}
                </div>
                <div className="rounded-lg p-2" style={{ backgroundColor: inspection.manifest.theme.bgSurface }}>
                  Agent Rules: {inspection.manifest.agent.rules.length}
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-base" aria-hidden="true">{inspection.manifest.agent.avatarGlyph}</span>
                <span>
                  Agent: <strong>{inspection.manifest.agent.name}</strong> ({inspection.manifest.agent.role})
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px]" style={{ color: inspection.manifest.theme.textMuted }}>Palette:</span>
                {[
                  inspection.manifest.theme.bgCanvas,
                  inspection.manifest.theme.bgSurface,
                  inspection.manifest.theme.accentPrimary,
                  inspection.manifest.theme.accentSecondary,
                ].map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    className="h-4 w-4 rounded-full border border-white/20"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t px-5 py-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border px-3.5 py-2 text-xs font-medium"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!inspection.validation.valid}
          onClick={handleLaunch}
          className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent-primary)', color: '#070b0a' }}
        >
          <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Launch Live App</span>
        </button>
      </div>
    </dialog>
  );
}
