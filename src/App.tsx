import { useMemo, useState, type CSSProperties } from 'react';
import { BUILT_IN_MANIFESTS, createDefaultRegistry } from './apps';
import type { AppManifest } from './core';
import { AgentDrawer } from './ui/AgentDrawer';
import { AppShell } from './ui/AppShell';
import { BoardCanvas } from './ui/BoardCanvas';
import { CreateEntityModal } from './ui/CreateEntityModal';
import { ManifestStudio } from './ui/ManifestStudio';
import { SettingsModal } from './ui/SettingsModal';
import { SplitDemoModal } from './ui/SplitDemoModal';
import { XRayOverlay } from './ui/XRayOverlay';
import { useMarrowRuntime } from './ui/useMarrowRuntime';

const CUSTOM_MANIFESTS_KEY = 'marrow:v1:custom-manifests';

function loadSavedCustomManifests(): AppManifest[] {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(CUSTOM_MANIFESTS_KEY) : null;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AppManifest[]) : [];
  } catch {
    return [];
  }
}

function saveCustomManifests(customs: AppManifest[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CUSTOM_MANIFESTS_KEY, JSON.stringify(customs));
    }
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const registry = useMemo(() => {
    const reg = createDefaultRegistry();
    for (const custom of loadSavedCustomManifests()) {
      reg.register(custom);
    }
    return reg;
  }, []);

  const [manifests, setManifests] = useState<AppManifest[]>(() => registry.list());
  const [activeAppId, setActiveAppId] = useState<string>(() => {
    const requested = new URLSearchParams(window.location.search).get('app')?.trim();
    if (requested && registry.get(requested)) return requested;
    return BUILT_IN_MANIFESTS[0].id;
  });

  const activeManifest = registry.get(activeAppId) ?? manifests[0] ?? BUILT_IN_MANIFESTS[0];

  const runtime = useMarrowRuntime(activeManifest);

  const [xrayEnabled, setXrayEnabled] = useState(false);
  const [agentDrawerOpen, setAgentDrawerOpen] = useState(false);
  const [createLaneId, setCreateLaneId] = useState<string | undefined>(undefined);
  const [createOpen, setCreateOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [splitOpen, setSplitOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const themeVars = useMemo(
    () =>
      ({
        '--bg-canvas': activeManifest.theme.bgCanvas,
        '--bg-surface': activeManifest.theme.bgSurface,
        '--bg-elevated': activeManifest.theme.bgElevated,
        '--text-primary': activeManifest.theme.textPrimary,
        '--text-muted': activeManifest.theme.textMuted,
        '--accent-primary': activeManifest.theme.accentPrimary,
        '--accent-secondary': activeManifest.theme.accentSecondary,
        '--border-subtle': activeManifest.theme.borderSubtle,
        '--font-display': activeManifest.theme.fontDisplay,
        '--font-body': activeManifest.theme.fontBody,
      }) as CSSProperties,
    [activeManifest]
  );

  const handleLaunchCustomApp = (jsonText: string) => {
    const res = registry.parseAndRegister(jsonText);
    if (res.ok) {
      const updated = registry.list();
      setManifests(updated);
      const builtInIds = new Set(BUILT_IN_MANIFESTS.map((m) => m.id));
      saveCustomManifests(updated.filter((m) => !builtInIds.has(m.id)));
      setActiveAppId(res.manifest.id);
    }
    return res;
  };

  return (
    <div
      style={themeVars}
      data-app={activeManifest.id}
      className={`marrow-shell flex flex-col ${xrayEnabled ? 'xray-active pb-44' : ''}`}
    >
      <AppShell
        manifests={manifests}
        activeManifest={activeManifest}
        onSelectManifest={setActiveAppId}
        roomId={runtime.roomId}
        onChangeRoom={runtime.changeRoom}
        peers={runtime.state.peers}
        canUndo={runtime.canUndo}
        canRedo={runtime.canRedo}
        onUndo={runtime.undo}
        onRedo={runtime.redo}
        xrayEnabled={xrayEnabled}
        onToggleXray={() => setXrayEnabled((v) => !v)}
        isEmbed={runtime.isEmbed}
        onOpenSplitDemo={() => setSplitOpen(true)}
        onOpenStudio={() => setStudioOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        agentDrawerOpen={agentDrawerOpen}
        onToggleAgentDrawer={() => setAgentDrawerOpen((v) => !v)}
      />

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col lg:flex-row">
        <BoardCanvas
          manifest={activeManifest}
          state={runtime.state}
          isAgentThinking={runtime.isAgentThinking}
          onOpenCreate={(laneId) => {
            setCreateLaneId(laneId);
            setCreateOpen(true);
          }}
          onMoveEntity={runtime.moveEntity}
          onVoteEntity={runtime.voteEntity}
          onDeleteEntity={runtime.deleteEntity}
          onAskAgentAboutEntity={runtime.askAgentAboutEntity}
          onResetRoom={runtime.resetRoom}
        />

        <AgentDrawer
          manifest={activeManifest}
          state={runtime.state}
          autoReact={runtime.autoReact}
          onToggleAutoReact={runtime.setAutoReact}
          isThinking={runtime.isAgentThinking}
          lastMode={runtime.lastAgentMode}
          onAskAgent={runtime.askAgent}
          openOnMobile={agentDrawerOpen}
        />
      </div>

      {xrayEnabled && (
        <XRayOverlay
          manifest={activeManifest}
          state={runtime.state}
          totalApps={manifests.length}
          onSpawnApp={() => setStudioOpen(true)}
          onClose={() => setXrayEnabled(false)}
        />
      )}

      <CreateEntityModal
        open={createOpen}
        manifest={activeManifest}
        initialLaneId={createLaneId}
        onClose={() => setCreateOpen(false)}
        onCreate={runtime.createEntity}
      />

      <ManifestStudio
        open={studioOpen}
        activeManifest={activeManifest}
        onClose={() => setStudioOpen(false)}
        onLaunch={handleLaunchCustomApp}
      />

      <SplitDemoModal
        open={splitOpen}
        manifest={activeManifest}
        roomId={runtime.roomId}
        onClose={() => setSplitOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        peerName={runtime.peerName}
        apiKey={runtime.apiKey}
        lastAgentMode={runtime.lastAgentMode}
        onSavePeerName={runtime.setPeerName}
        onSaveApiKey={runtime.setApiKey}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
