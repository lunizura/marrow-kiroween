import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createMarrowStore,
  createSyncBridge,
  makeId,
  parseRoomFromHash,
  runAgentTurn,
  writeRoomToHash,
  type AppManifest,
  type MarrowEntity,
  type MarrowEvent,
  type RoomState,
} from '../core';

const SESSION_KEY_API = 'marrow:session-api-key';
const SESSION_KEY_PEER = 'marrow:session-peer-name';
const PEER_COLORS = ['#10b981', '#e5a93c', '#38bdf8', '#f43f5e', '#a78bfa', '#f59e0b'];

function pickPeerColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PEER_COLORS[hash % PEER_COLORS.length];
}

function readSession(key: string): string {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) ?? '' : '';
  } catch {
    return '';
  }
}

function writeSession(key: string, val: string): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (val) sessionStorage.setItem(key, val);
    else sessionStorage.removeItem(key);
  } catch {
    // Ignore restricted sessionStorage environments
  }
}

function resolveInitialPeer(): string {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('peer')?.trim();
  if (fromUrl) return fromUrl.slice(0, 28);
  const saved = readSession(SESSION_KEY_PEER);
  if (saved) return saved;
  const generated = `Builder-${Math.floor(10 + Math.random() * 89)}`;
  writeSession(SESSION_KEY_PEER, generated);
  return generated;
}

export function useMarrowRuntime(manifest: AppManifest) {
  const isEmbed = new URLSearchParams(window.location.search).get('embed') === '1';

  const [roomId, setRoomId] = useState<string>(() => parseRoomFromHash());
  const [peerName, setPeerNameState] = useState<string>(resolveInitialPeer);
  const [apiKey, setApiKeyState] = useState<string>(() => readSession(SESSION_KEY_API));
  const [autoReact, setAutoReact] = useState<boolean>(true);
  const [isAgentThinking, setIsAgentThinking] = useState<boolean>(false);
  const [lastAgentMode, setLastAgentMode] = useState<'live' | 'local-fallback'>('local-fallback');
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);

  const clientIdRef = useRef<string>(makeId('peer'));
  const storeRef = useRef<ReturnType<typeof createMarrowStore> | null>(null);
  const syncRef = useRef<ReturnType<typeof createSyncBridge> | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const thinkingRef = useRef<boolean>(false);
  const lastAskSigRef = useRef<{ sig: string; at: number }>({ sig: '', at: 0 });

  const [state, setState] = useState<RoomState>(() => ({
    roomId,
    appId: manifest.id,
    entities: [],
    meterValue: manifest.meter?.initial ?? 50,
    events: [],
    agentMessages: [],
    agentMemory: [],
    peers: [],
  }));

  useEffect(() => {
    const onHashChange = () => setRoomId(parseRoomFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const token = ++sessionTokenRef.current;
    writeRoomToHash(roomId);

    const store = createMarrowStore(manifest, roomId, {
      onLocalEvent: (ev) => syncRef.current?.broadcastEvent(ev),
    });
    storeRef.current = store;

    const syncStateFlags = (s: RoomState) => {
      setState(s);
      setCanUndo(store.canUndo());
      setCanRedo(store.canRedo());
      const latestAgent = [...s.agentMessages].reverse().find((m) => m.sender === 'agent');
      setLastAgentMode(latestAgent?.mode ?? 'local-fallback');
    };

    syncStateFlags(store.getState());
    const unsub = store.subscribe(syncStateFlags);

    const sync = createSyncBridge({
      appId: manifest.id,
      roomId,
      clientId: clientIdRef.current,
      peerName,
      peerColor: pickPeerColor(peerName),
      getState: () => store.getState(),
      onRemoteEvent: (ev) => store.applyRemoteEvent(ev),
      onRemoteSnapshot: (st) => store.hydrateRemoteState(st),
      onPeersChange: (peers) => store.setPeers(peers),
    });
    syncRef.current = sync;

    return () => {
      if (sessionTokenRef.current === token) {
        sessionTokenRef.current += 1;
      }
      unsub();
      sync.destroy();
      syncRef.current = null;
      storeRef.current = null;
    };
  }, [manifest, roomId, peerName]);

  const setApiKey = useCallback((next: string) => {
    const trimmed = next.trim();
    setApiKeyState(trimmed);
    writeSession(SESSION_KEY_API, trimmed);
  }, []);

  const setPeerName = useCallback((next: string) => {
    const clean = next.trim().slice(0, 28) || 'Builder';
    setPeerNameState(clean);
    writeSession(SESSION_KEY_PEER, clean);
  }, []);

  const triggerAgent = useCallback(
    async (
      trigger: 'entity_created' | 'entity_moved' | 'vote_cast' | 'manual_ask',
      context: { prompt?: string; entity?: MarrowEntity; toLaneId?: string },
      attachEntityNote = false
    ) => {
      const store = storeRef.current;
      if (!store) return;
      const activeToken = sessionTokenRef.current;
      thinkingRef.current = true;
      setIsAgentThinking(true);
      try {
        const result = await runAgentTurn(manifest, store.getState(), trigger, context, {
          endpoint: '/api/agent',
          apiKey: apiKey || undefined,
        });
        if (sessionTokenRef.current !== activeToken || storeRef.current !== store) return;
        setLastAgentMode(result.mode);
        store.dispatch({
          id: makeId('evt'),
          ts: Date.now(),
          actor: manifest.agent.name,
          type: 'AGENT_REPLY',
          payload: {
            text: result.text,
            mode: result.mode,
            memoryTag: result.memoryTag,
            memorySummary: result.memorySummary,
            meterDelta: result.meterDelta,
          },
        });
        if (attachEntityNote && context.entity) {
          const shortNote = result.text.length > 140 ? `${result.text.slice(0, 137)}...` : result.text;
          store.dispatch({
            id: makeId('evt'),
            ts: Date.now(),
            actor: manifest.agent.name,
            type: 'ENTITY_NOTE',
            payload: { entityId: context.entity.id, note: shortNote },
          });
        }
      } finally {
        if (sessionTokenRef.current === activeToken) {
          thinkingRef.current = false;
          setIsAgentThinking(false);
        }
      }
    },
    [manifest, apiKey]
  );

  const createEntity = useCallback(
    (laneId: string, title: string, fields: Record<string, string | number>) => {
      const store = storeRef.current;
      if (!store || !title.trim()) return;
      const entity: MarrowEntity = {
        id: makeId('ent'),
        laneId,
        title: title.trim(),
        fields,
        author: peerName,
        createdAt: Date.now(),
        votes: 0,
      };
      const ev: MarrowEvent = { id: makeId('evt'), ts: Date.now(), actor: peerName, type: 'ENTITY_CREATE', payload: entity };
      store.dispatch(ev);
      if (autoReact) void triggerAgent('entity_created', { entity });
    },
    [peerName, autoReact, triggerAgent]
  );

  const moveEntity = useCallback(
    (entityId: string, toLaneId: string) => {
      const store = storeRef.current;
      if (!store) return;
      const target = store.getState().entities.find((e) => e.id === entityId);
      if (!target || target.laneId === toLaneId) return;
      store.dispatch({ id: makeId('evt'), ts: Date.now(), actor: peerName, type: 'ENTITY_MOVE', payload: { entityId, toLaneId } });
      if (autoReact) void triggerAgent('entity_moved', { entity: { ...target, laneId: toLaneId }, toLaneId });
    },
    [peerName, autoReact, triggerAgent]
  );

  const voteEntity = useCallback(
    (entityId: string, delta: 1 | -1) => {
      const store = storeRef.current;
      if (!store) return;
      store.dispatch({ id: makeId('evt'), ts: Date.now(), actor: peerName, type: 'ENTITY_VOTE', payload: { entityId, delta } });
    },
    [peerName]
  );

  const deleteEntity = useCallback(
    (entityId: string) => {
      const store = storeRef.current;
      if (!store) return;
      store.dispatch({ id: makeId('evt'), ts: Date.now(), actor: peerName, type: 'ENTITY_DELETE', payload: { entityId } });
    },
    [peerName]
  );

  const askAgentAboutEntity = useCallback(
    (entity: MarrowEntity) => {
      const store = storeRef.current;
      if (!store || thinkingRef.current) return;
      const sig = `entity:${entity.id}`;
      const now = Date.now();
      if (lastAskSigRef.current.sig === sig && now - lastAskSigRef.current.at < 1500) return;
      lastAskSigRef.current = { sig, at: now };
      const prompt = `Analyze ${entity.title}`;
      store.dispatch({ id: makeId('evt'), ts: now, actor: peerName, type: 'USER_ASK', payload: { text: prompt } });
      void triggerAgent('manual_ask', { prompt, entity }, true);
    },
    [peerName, triggerAgent]
  );

  const askAgent = useCallback(
    (prompt: string) => {
      const store = storeRef.current;
      const clean = prompt.trim();
      if (!store || !clean || thinkingRef.current) return;
      const sig = `prompt:${clean}`;
      const now = Date.now();
      if (lastAskSigRef.current.sig === sig && now - lastAskSigRef.current.at < 1500) return;
      lastAskSigRef.current = { sig, at: now };
      store.dispatch({ id: makeId('evt'), ts: now, actor: peerName, type: 'USER_ASK', payload: { text: clean } });
      void triggerAgent('manual_ask', { prompt: clean });
    },
    [peerName, triggerAgent]
  );

  const setMeterValue = useCallback(
    (value: number) => {
      storeRef.current?.dispatch({ id: makeId('evt'), ts: Date.now(), actor: peerName, type: 'METER_SET', payload: { value } });
    },
    [peerName]
  );

  const undo = useCallback(() => {
    storeRef.current?.undo();
  }, []);

  const redo = useCallback(() => {
    storeRef.current?.redo();
  }, []);

  const resetRoom = useCallback(() => {
    storeRef.current?.resetRoom(peerName);
  }, [peerName]);

  const changeRoom = useCallback((rawSlug: string) => {
    const clean = rawSlug.trim().replace(/[^a-zA-Z0-9-]/g, '-').replace(/-+/g, '-').slice(0, 32);
    const next = clean.length >= 2 ? clean : 'sanctum-01';
    writeRoomToHash(next);
    setRoomId(next);
  }, []);

  return {
    state,
    canUndo,
    canRedo,
    roomId,
    peerName,
    apiKey,
    setApiKey,
    setPeerName,
    isEmbed,
    autoReact,
    setAutoReact,
    isAgentThinking,
    lastAgentMode,
    createEntity,
    moveEntity,
    voteEntity,
    deleteEntity,
    askAgentAboutEntity,
    askAgent,
    setMeterValue,
    undo,
    redo,
    resetRoom,
    changeRoom,
  };
}
