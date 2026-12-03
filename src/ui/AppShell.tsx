import { useState, type FormEvent } from 'react';
import {
  Bot,
  Bone,
  Check,
  Columns2,
  Hash,
  Plus,
  Redo2,
  ScanEye,
  Settings,
  Undo2,
  Users,
} from 'lucide-react';
import type { AppManifest, PeerPresence } from '../core';

interface AppShellProps {
  manifests: AppManifest[];
  activeManifest: AppManifest;
  onSelectManifest: (id: string) => void;
  roomId: string;
  onChangeRoom: (slug: string) => void;
  peers: PeerPresence[];
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  xrayEnabled: boolean;
  onToggleXray: () => void;
  isEmbed: boolean;
  onOpenSplitDemo: () => void;
  onOpenStudio: () => void;
  onOpenSettings: () => void;
  agentDrawerOpen: boolean;
  onToggleAgentDrawer: () => void;
}

export function AppShell({
  manifests,
  activeManifest,
  onSelectManifest,
  roomId,
  onChangeRoom,
  peers,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  xrayEnabled,
  onToggleXray,
  isEmbed,
  onOpenSplitDemo,
  onOpenStudio,
  onOpenSettings,
  agentDrawerOpen,
  onToggleAgentDrawer,
}: AppShellProps) {
  const [editingRoom, setEditingRoom] = useState(false);
  const [roomDraft, setRoomDraft] = useState(roomId);

  const submitRoom = (e: FormEvent) => {
    e.preventDefault();
    onChangeRoom(roomDraft);
    setEditingRoom(false);
  };

  return (
    <header
      data-xray-tag="CORE: AppShell · Manifest Switcher & Sync"
      className="sticky top-0 z-30 border-b px-3 py-2.5 backdrop-blur-md sm:px-5"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2.5">
        {/* Brand + App Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 pr-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--accent-primary)',
              }}
            >
              <Bone className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="marrow-display text-sm font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  MARROW
                </span>
                <span
                  className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  445 LOC
                </span>
              </div>
              <span className="hidden text-[10px] sm:block" style={{ color: 'var(--text-muted)' }}>
                One Skeleton · Living Worlds
              </span>
            </div>
          </div>

          {isEmbed ? (
            <span
              className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-primary)',
                borderColor: 'var(--accent-primary)',
                color: '#070b0a',
              }}
            >
              <span aria-hidden="true">{activeManifest.agent.avatarGlyph}</span>
              <span>{activeManifest.name}</span>
            </span>
          ) : (
            <nav aria-label="Worlds" className="flex flex-wrap items-center gap-1.5">
              {manifests.map((m) => {
                const active = m.id === activeManifest.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectManifest(m.id)}
                    aria-current={active ? 'page' : undefined}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      color: active ? '#070b0a' : 'var(--text-primary)',
                    }}
                  >
                    <span aria-hidden="true">{m.agent.avatarGlyph}</span>
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>

        {/* Room, Peers & Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Room slug control */}
          {editingRoom ? (
            <form onSubmit={submitRoom} className="flex items-center gap-1">
              <label htmlFor="room-slug-input" className="sr-only">
                Room Slug
              </label>
              <input
                id="room-slug-input"
                type="text"
                value={roomDraft}
                onChange={(e) => setRoomDraft(e.target.value)}
                className="h-8 w-28 rounded-md border px-2 font-mono text-xs"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--accent-primary)',
                  color: 'var(--text-primary)',
                }}
                autoFocus
              />
              <button
                type="submit"
                aria-label="Apply room slug"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  borderColor: 'var(--accent-primary)',
                  color: '#070b0a',
                }}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setRoomDraft(roomId);
                setEditingRoom(true);
              }}
              title="Click to switch #room= channel"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <Hash className="h-3 w-3" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
              <span style={{ color: 'var(--text-primary)' }}>{roomId}</span>
            </button>
          )}

          {/* Active Peers */}
          <div
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs"
            title={peers.map((p) => p.name).join(', ')}
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono font-medium" style={{ color: 'var(--text-primary)' }}>
              {Math.max(1, peers.length)}
            </span>
            <span className="flex items-center -space-x-1">
              {peers.slice(0, 4).map((peer) => (
                <span
                  key={peer.id}
                  className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-black/60"
                  style={{ backgroundColor: peer.color }}
                  title={peer.name}
                />
              ))}
            </span>
          </div>

          {/* Undo / Redo */}
          <div className="inline-flex items-center rounded-lg border" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center px-2 disabled:opacity-35"
              style={{ color: 'var(--text-primary)' }}
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="h-4 w-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center px-2 disabled:opacity-35"
              style={{ color: 'var(--text-primary)' }}
            >
              <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Skeleton X-Ray */}
          {!isEmbed && (
            <button
              type="button"
              onClick={onToggleXray}
              aria-pressed={xrayEnabled}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: xrayEnabled ? 'rgba(34, 211, 238, 0.16)' : 'var(--bg-elevated)',
                borderColor: xrayEnabled ? '#22d3ee' : 'var(--border-subtle)',
                color: xrayEnabled ? '#22d3ee' : 'var(--text-primary)',
              }}
            >
              <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>X-Ray</span>
            </button>
          )}

          {/* 2P Split-Screen Sync */}
          {!isEmbed && (
            <button
              type="button"
              onClick={onOpenSplitDemo}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Columns2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
              <span>2P Sync</span>
            </button>
          )}

          {/* Spawn 4th App */}
          {!isEmbed && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-elevated))',
                borderColor: 'color-mix(in srgb, var(--accent-secondary) 45%, var(--border-subtle))',
                color: 'var(--text-primary)',
              }}
            >
              <Plus className="h-3.5 w-3.5" style={{ color: 'var(--accent-secondary)' }} aria-hidden="true" />
              <span>Spawn App</span>
            </button>
          )}

          {/* Settings */}
          {!isEmbed && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Settings & API Key"
              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border px-2"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {/* Agent Drawer Toggle (visible on mobile/tablet or collapse) */}
          <button
            type="button"
            onClick={onToggleAgentDrawer}
            aria-pressed={agentDrawerOpen}
            aria-label="Toggle Agent Panel"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium lg:hidden"
            style={{
              backgroundColor: agentDrawerOpen ? 'var(--accent-primary)' : 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: agentDrawerOpen ? '#070b0a' : 'var(--text-primary)',
            }}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Agent</span>
          </button>
        </div>
      </div>
    </header>
  );
}
