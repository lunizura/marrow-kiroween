import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  peerName: string;
  apiKey: string;
  lastAgentMode: 'live' | 'local-fallback';
  onSavePeerName: (name: string) => void;
  onSaveApiKey: (key: string) => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  peerName,
  apiKey,
  lastAgentMode,
  onSavePeerName,
  onSaveApiKey,
  onClose,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [nameDraft, setNameDraft] = useState(peerName);
  const [keyDraft, setKeyDraft] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setNameDraft(peerName);
      setKeyDraft(apiKey);
      setShowKey(false);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, peerName, apiKey]);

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
    onSavePeerName(nameDraft);
    onSaveApiKey(keyDraft);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="settings-modal-title"
      onClose={onClose}
      className="w-[min(94vw,480px)] rounded-2xl shadow-2xl"
    >
      <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
        <h1 id="settings-modal-title" className="marrow-display text-base font-bold">
          Session & Dual-Mode AI Settings
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Settings"
          className="rounded-lg p-1.5"
          style={{ color: 'var(--text-muted)' }}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 p-5">
        <div>
          <label htmlFor="settings-peer-name" className="mb-1 block text-xs font-medium">
            Peer Display Name
          </label>
          <input
            id="settings-peer-name"
            name="peerName"
            type="text"
            required
            maxLength={28}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div>
          <label htmlFor="settings-api-key" className="mb-1 flex items-center gap-1.5 text-xs font-medium">
            <KeyRound className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
            <span>
              Optional Session-Only API Key (Gemini <code className="font-mono">AIza...</code> or OpenAI <code className="font-mono">sk-...</code>)
            </span>
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="settings-api-key"
              name="apiKey"
              type={showKey ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Leave blank for deterministic local brain"
              className="min-w-0 flex-1 rounded-lg border px-3 py-2 font-mono text-xs"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="button"
              aria-pressed={showKey}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              onClick={() => setShowKey((s) => !s)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {showKey ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
            {keyDraft && (
              <button
                type="button"
                onClick={() => setKeyDraft('')}
                className="rounded-lg border px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                Clear
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Stored strictly in <span className="font-mono">sessionStorage</span> (never <span className="font-mono">localStorage</span>) and cleared when this tab closes.
          </p>
        </div>

        <div
          className="rounded-xl border p-3 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <div className="mb-1 flex items-center gap-1.5 font-semibold" style={{ color: 'var(--text-primary)' }}>
            <ShieldCheck className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <span>Dual-Mode Runtime Status: {lastAgentMode === 'live' ? 'Live AI' : 'Local Deterministic Fallback'}</span>
          </div>
          When deployed on Vercel with server env vars or a session key, <span className="font-mono">/api/agent</span> routes live LLM calls. Offline or without keys, Marrow runs 100% locally with zero errors.
        </div>

        <div className="flex items-center justify-end gap-2 border-t pt-3.5" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3.5 py-2 text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg px-4 py-2 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#070b0a' }}
          >
            Save Settings
          </button>
        </div>
      </form>
    </dialog>
  );
}
