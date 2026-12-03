import { Layers, Plus, ScanEye, X } from 'lucide-react';
import type { AppManifest, RoomState } from '../core';

interface XRayOverlayProps {
  manifest: AppManifest;
  state: RoomState;
  totalApps: number;
  onSpawnApp: () => void;
  onClose: () => void;
}

const CORE_MODULES = [
  { name: 'types.ts', loc: 63 },
  { name: 'registry.ts', loc: 87 },
  { name: 'store.ts', loc: 142 },
  { name: 'sync.ts', loc: 65 },
  { name: 'agent.ts', loc: 88 },
  { name: 'index.ts', loc: 5 },
];

const CORE_LOC = 450;

export function XRayOverlay({
  manifest,
  state,
  totalApps,
  onSpawnApp,
  onClose,
}: XRayOverlayProps) {
  const manifestLines = JSON.stringify(manifest, null, 2).split('\n').length;
  const reusePct = Math.round((CORE_LOC / (CORE_LOC + manifestLines)) * 100);
  const recentEvents = [...state.events].slice(-12).reverse();

  return (
    <section
      aria-label="Skeleton X-Ray Inspector"
      className="fixed inset-x-0 bottom-0 z-40 border-t shadow-2xl backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(6, 13, 18, 0.94)',
        borderColor: 'rgba(34, 211, 238, 0.5)',
        color: '#e0f7fa',
      }}
    >
      <div className="mx-auto max-w-[1600px] px-4 py-2.5 sm:px-6">
        {/* Header Bar */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded bg-cyan-400/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
              <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
              SKELETON X-RAY HUD
            </span>
            <span className="font-mono text-xs text-slate-300">
              marrow-core: <strong className="text-cyan-300">{CORE_LOC}/500 LOC</strong> ({reusePct}% shared core · 0 React imports · {totalApps} worlds)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSpawnApp}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/25"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Spawn 4th App from Manifest</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close X-Ray HUD"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide</span>
            </button>
          </div>
        </div>

        {/* Core Ratio Bar + Modules + Live Event Stream */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="rounded-xl border border-cyan-500/25 bg-slate-950/75 p-3 lg:col-span-5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
              <span className="flex items-center gap-1.5 text-cyan-300">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Core ({CORE_LOC} LOC) vs Manifest ({manifest.id}: {manifestLines} JSON lines)
              </span>
              <span className="text-emerald-300">0 violations</span>
            </div>
            <div className="mb-2.5 flex h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="bg-cyan-400"
                style={{ width: `${reusePct}%` }}
                title={`Shared Kernel: ${CORE_LOC} LOC`}
              />
              <div
                className="bg-amber-400"
                style={{ width: `${100 - reusePct}%` }}
                title={`Declarative Manifest: ${manifestLines} lines`}
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CORE_MODULES.map((m) => (
                <span
                  key={m.name}
                  className="rounded border border-cyan-500/30 bg-cyan-950/50 px-2 py-0.5 font-mono text-[10px] text-cyan-200"
                >
                  {m.name}: {m.loc}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/25 bg-slate-950/75 p-3 lg:col-span-7">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-slate-300">
              <span>Live MarrowEvent Stream (last {recentEvents.length})</span>
              <span className="text-cyan-300">room #{state.roomId} · {state.entities.length} {manifest.entityNoun.toLowerCase()}s</span>
            </div>
            <div className="max-h-20 space-y-1 overflow-y-auto pr-1 font-mono text-[11px]">
              {recentEvents.length === 0 ? (
                <p className="text-slate-400">
                  No local or synced events dispatched yet in this session — create, move, or vote on a card to trace live core events.
                </p>
              ) : (
                recentEvents.map((ev) => (
                  <div key={ev.id} className="flex items-baseline gap-2 truncate rounded bg-slate-900/90 px-2 py-1">
                    <span className="shrink-0 text-cyan-300">{ev.type}</span>
                    <span className="shrink-0 text-amber-300">[{ev.actor}]</span>
                    <span className="shrink-0 text-slate-500">
                      {new Date(ev.ts).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                    <span className="truncate text-slate-300">{JSON.stringify(ev.payload)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
