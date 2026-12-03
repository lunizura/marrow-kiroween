import { useEffect, useRef } from 'react';
import { Columns2, ExternalLink, X } from 'lucide-react';
import type { AppManifest } from '../core';

interface SplitDemoModalProps {
  open: boolean;
  manifest: AppManifest;
  roomId: string;
  onClose: () => void;
}

export function SplitDemoModal({ open, manifest, roomId, onClose }: SplitDemoModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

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

  const base = `${window.location.origin}${window.location.pathname}`;
  const appParam = encodeURIComponent(manifest.id);
  const roomParam = encodeURIComponent(roomId);
  const leftUrl = `${base}?app=${appParam}&embed=1&peer=Peer-Alpha#room=${roomParam}`;
  const rightUrl = `${base}?app=${appParam}&embed=1&peer=Peer-Beta#room=${roomParam}`;
  const standaloneUrl = `${base}?app=${appParam}#room=${roomParam}`;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="split-demo-title"
      onClose={onClose}
      className="w-[min(97vw,1440px)] rounded-2xl shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2">
          <Columns2 className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
          <h1 id="split-demo-title" className="marrow-display text-base font-bold">
            2-Player Split-Screen Sync ({manifest.name} · #{roomId})
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.open(standaloneUrl, '_blank', 'noopener')}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Full Browser Tab</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Split-Screen Demo"
            className="rounded-lg p-1.5"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="border-b px-5 py-2 text-xs"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--accent-primary) 10%, var(--bg-canvas))',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        Create, move, or vote on a card in either pane — watch real-time <span className="font-mono">BroadcastChannel</span> sync fire instantly across both players.
      </div>

      {open && (
        <div className="grid h-[74vh] grid-cols-1 gap-3 p-3.5 lg:grid-cols-2">
          <div className="flex flex-col overflow-hidden rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
            <div
              className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px]"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <span>Pane A · Peer-Alpha</span>
              <span style={{ color: 'var(--accent-primary)' }}>marrow-room:{manifest.id}:{roomId}</span>
            </div>
            <iframe
              title="Peer Alpha Live Session"
              src={leftUrl}
              className="h-full w-full border-0 bg-black"
            />
          </div>

          <div className="flex flex-col overflow-hidden rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
            <div
              className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px]"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <span>Pane B · Peer-Beta</span>
              <span style={{ color: 'var(--accent-secondary)' }}>marrow-room:{manifest.id}:{roomId}</span>
            </div>
            <iframe
              title="Peer Beta Live Session"
              src={rightUrl}
              className="h-full w-full border-0 bg-black"
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
